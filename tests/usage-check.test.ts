import { spawnSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { load } from "js-yaml";
import { afterEach, describe, expect, it } from "vitest";
import { check } from "../scripts/usage-check.mts";
import type { TranscriptFile } from "../src/lib/usage.mts";

const text = (path: string) =>
  readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

/** A session of two requests: 4 in, 78 out, 61,269 read from the cache,
 * and 16,209 written to it, 9 of them for an hour. */
const transcript = (): TranscriptFile[] => [
  {
    path: "/p/s1.jsonl",
    agent: null,
    meta: null,
    text: [
      { input_tokens: 3, output_tokens: 70, cache_read_input_tokens: 61_269 },
      {
        input_tokens: 1,
        output_tokens: 8,
        cache_creation_input_tokens: 16_209,
        cache_creation: {
          ephemeral_5m_input_tokens: 16_200,
          ephemeral_1h_input_tokens: 9,
        },
      },
    ]
      .map((usage, i) =>
        JSON.stringify({
          type: "assistant",
          timestamp: `2026-12-02T12:0${i}:00.000Z`,
          requestId: `req_${i}`,
          message: { model: "claude-opus-5-5", usage },
        }),
      )
      .join("\n"),
  },
];
const answer = (over: object = {}) =>
  JSON.stringify({
    type: "result",
    session_id: "s1",
    total_cost_usd: 0.14,
    // Claude Code's `usage` leaves an agent's requests out.
    usage: { input_tokens: 0, output_tokens: 0 },
    modelUsage: {
      "claude-opus-5-5": {
        inputTokens: 3,
        outputTokens: 70,
        cacheReadInputTokens: 61_269,
        cacheCreationInputTokens: 16_209,
        costUSD: 0.13,
      },
      "claude-haiku-5-5": {
        inputTokens: 1,
        outputTokens: 8,
        cacheReadInputTokens: 0,
        cacheCreationInputTokens: 0,
        costUSD: 0.01,
        ...over,
      },
    },
  });

describe("the usage check's comparison", () => {
  it("passes when each of the four counts is Claude Code's own, over every model, whatever the dollars", () => {
    expect(check(answer(), () => transcript())).toEqual({
      ok: true,
      lines: [
        "Session s1: 2 requests in its transcript.",
        "✓ in: 4",
        "✓ out: 78",
        "✓ read from the cache: 61,269",
        "✓ written to the cache: 16,209",
      ],
    });
  });

  it.each([
    ["inputTokens", "✗ in: 4 in the transcript, 5 by Claude Code"],
    ["outputTokens", "✗ out: 78 in the transcript, 79 by Claude Code"],
    [
      "cacheReadInputTokens",
      "✗ read from the cache: 61,269 in the transcript, 61,270 by Claude Code",
    ],
    [
      "cacheCreationInputTokens",
      "✗ written to the cache: 16,209 in the transcript, 16,210 by Claude Code",
    ],
  ])("fails when %s differs, and says by how much", (count, line) => {
    const base = count === "outputTokens" ? 8 : count === "inputTokens" ? 1 : 0;
    const checked = check(answer({ [count]: base + 1 }), () => transcript());

    expect(checked.ok).toBe(false);
    expect(checked.lines).toContain(line);
    expect(checked.lines.filter((l) => l.startsWith("✗"))).toHaveLength(1);
  });

  it("fails when the session's transcript is not found", () => {
    expect(check(answer(), () => null)).toEqual({
      ok: false,
      lines: ["✗ No transcript of session s1 was found."],
    });
  });

  it("fails when the transcript holds no request it can read, even against totals of nothing", () => {
    const nothing = JSON.stringify({
      session_id: "s1",
      modelUsage: { "claude-opus-5-5": { inputTokens: 0, outputTokens: 0 } },
    });
    expect(
      check(nothing, () => [{ ...transcript()[0]!, text: "" }]),
    ).toMatchObject({ ok: false });
  });

  it("fails when Claude Code's answer names no session or no totals", () => {
    expect(check("{}", () => transcript())).toEqual({
      ok: false,
      lines: ["✗ Claude Code's answer holds no session and totals to compare."],
    });
  });
});

describe("the usage check, run as the workflow runs it", () => {
  let dir = "";
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  const run = (given: string) => {
    dir = mkdtempSync(join(tmpdir(), "usage-check-"));
    mkdirSync(join(dir, "claude", "projects", "p"), { recursive: true });
    writeFileSync(
      join(dir, "claude", "projects", "p", "s1.jsonl"),
      transcript()[0]!.text,
    );
    writeFileSync(join(dir, "answer.json"), given);
    return spawnSync(
      process.execPath,
      [
        fileURLToPath(new URL("../scripts/usage-check.mts", import.meta.url)),
        join(dir, "answer.json"),
      ],
      {
        env: { ...process.env, CLAUDE_CONFIG_DIR: join(dir, "claude") },
        encoding: "utf8",
      },
    );
  };

  it("exits 0 and prints each count when they are Claude Code's own", () => {
    const r = run(answer());

    expect(r.stdout.trim().split("\n")).toEqual([
      "Session s1: 2 requests in its transcript.",
      "✓ in: 4",
      "✓ out: 78",
      "✓ read from the cache: 61,269",
      "✓ written to the cache: 16,209",
    ]);
    expect(r.status).toBe(0);
  });

  it("exits 1 when a count differs", () => {
    expect(run(answer({ outputTokens: 9 })).status).toBe(1);
  });
});

describe("usage-check.yml", () => {
  type Step = { name?: string; run?: string; env?: Record<string, string> };
  const workflow = load(text(".github/workflows/usage-check.yml")) as {
    name: string;
    on: { schedule: { cron: string }[]; workflow_dispatch: unknown };
    permissions: Record<string, string>;
    jobs: Record<string, { steps: Step[] }>;
  };
  const steps = Object.values(workflow.jobs).flatMap((j) => j.steps);
  const runs = steps.map((s) => s.run ?? "").join("\n");

  it("is Usage check, run once a day and by hand, reading the repository alone", () => {
    expect(workflow.name).toBe("Usage check");
    expect(Object.keys(workflow.on).sort()).toEqual([
      "schedule",
      "workflow_dispatch",
    ]);
    expect(workflow.on.schedule).toHaveLength(1);
    // Minute and hour fixed, every day.
    expect(workflow.on.schedule[0]!.cron).toMatch(/^\d+ \d+ \* \* \*$/);
    expect(workflow.permissions).toEqual({ contents: "read" });
  });

  it("installs the newest Claude Code, runs one headless session, and checks its transcript with the script", () => {
    expect(runs).toContain("@anthropic-ai/claude-code@latest");
    expect(runs).toMatch(/claude -p .*--output-format json/s);
    expect(runs).toMatch(/node scripts\/usage-check\.mts /);
    const session = steps.find((s) => s.run?.includes("claude -p"))!;
    expect(session.env).toEqual({
      CLAUDE_CODE_OAUTH_TOKEN: "${{ secrets.CLAUDE_CODE_OAUTH_TOKEN }}",
    });
  });

  it("gives the job that starts the session nothing to sign in to the code host with, and no cache another workflow reads", () => {
    const job = Object.values(workflow.jobs)[0]! as unknown as {
      permissions?: unknown;
      steps: (Step & { uses?: string; with?: Record<string, unknown> })[];
    };
    expect(Object.keys(workflow.jobs)).toHaveLength(1);
    expect(job.permissions).toBeUndefined();
    const checkout = job.steps.find((s) =>
      s.uses?.startsWith("actions/checkout@"),
    )!;
    expect(checkout.with).toEqual({ "persist-credentials": false });
    for (const s of job.steps) {
      expect(JSON.stringify(s), s.name).not.toMatch(
        /github\.token|GITHUB_TOKEN|GH_TOKEN|cache/,
      );
      expect(s.run ?? "", s.name).not.toMatch(
        /\bnpm (?:ci|install)\b(?! --global)/,
      );
    }
    expect(
      job.steps
        .filter((s) => JSON.stringify(s).includes("secrets."))
        .map((s) => s.name),
    ).toEqual(["Run a small session"]);
    // The session may run the one command, and nothing else.
    expect(runs).toContain(`--allowedTools "Bash(echo ok)"`);
  });

  it("is in no file a repository that uses Lunamill gets", () => {
    expect(text("src/workflow-files.mts")).not.toMatch(/usage.check/i);
    expect(text("src/sync.mts")).not.toMatch(/usage.check/i);
  });
});
