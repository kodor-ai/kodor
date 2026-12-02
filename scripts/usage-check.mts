// The "Usage check" workflow's comparison: a headless session's transcript,
// read as Lunamill reads every session's, against Claude Code's own totals
// for the run. It fails on any token count that differs, which is how a
// change to the transcript's format is caught within a day.
//
//   node scripts/usage-check.mts ANSWER.json
//
// ANSWER.json is what `claude -p --output-format json` printed.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import {
  projectsDir,
  readSession,
  requestsOf,
  type TranscriptFile,
} from "../src/lib/usage.mts";

type Answer = {
  session_id?: unknown;
  modelUsage?: Record<
    string,
    {
      inputTokens?: number;
      outputTokens?: number;
      cacheReadInputTokens?: number;
      cacheCreationInputTokens?: number;
    }
  >;
};

const COUNTS = [
  "in",
  "out",
  "read from the cache",
  "written to the cache",
] as const;

/** Compares the session's transcript with the answer's `modelUsage`, never
 * its `usage`, which leaves an agent's requests out. Dollars are Claude
 * Code's own estimate, and are not compared. */
export function check(
  answer: string,
  read: (session: string) => TranscriptFile[] | null,
): { ok: boolean; lines: string[] } {
  const failed = (line: string) => ({ ok: false, lines: [`✗ ${line}`] });
  let parsed: Answer = {};
  try {
    parsed = JSON.parse(answer) as Answer;
  } catch {
    // Reported below.
  }
  const session = parsed.session_id;
  const models = Object.values(parsed.modelUsage ?? {});
  if (typeof session !== "string" || !session || models.length === 0)
    return failed(
      "Claude Code's answer holds no session and totals to compare.",
    );
  const files = read(session);
  if (!files) return failed(`No transcript of session ${session} was found.`);
  const requests = requestsOf(files);
  const ours = [0, 0, 0, 0];
  for (const { tokens: t } of requests) {
    ours[0]! += t.input;
    ours[1]! += t.output;
    ours[2]! += t.cacheRead;
    ours[3]! += t.cacheWrite5m + t.cacheWrite1h;
  }
  const theirs = [0, 0, 0, 0];
  for (const m of models) {
    theirs[0]! += m.inputTokens ?? 0;
    theirs[1]! += m.outputTokens ?? 0;
    theirs[2]! += m.cacheReadInputTokens ?? 0;
    theirs[3]! += m.cacheCreationInputTokens ?? 0;
  }
  const n = (count: number) => count.toLocaleString("en-US");
  const lines = [
    `Session ${session}: ${n(requests.length)} ${requests.length === 1 ? "request" : "requests"} in its transcript.`,
    ...COUNTS.map((name, i) =>
      ours[i] === theirs[i]
        ? `✓ ${name}: ${n(ours[i]!)}`
        : `✗ ${name}: ${n(ours[i]!)} in the transcript, ${n(theirs[i]!)} by Claude Code`,
    ),
  ];
  return {
    ok: requests.length > 0 && lines.every((l) => !l.startsWith("✗")),
    lines,
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const file = process.argv[2];
  if (!file) {
    console.error("Usage: node scripts/usage-check.mts ANSWER.json");
    process.exit(2);
  }
  const { ok, lines } = check(readFileSync(file, "utf8"), (session) =>
    readSession(projectsDir(process.env), session),
  );
  for (const line of lines) console.log(line);
  process.exit(ok ? 0 : 1);
}
