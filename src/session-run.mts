// The middle job of a run that starts a session in the cloud: it lays out
// what Prepare handed over, starts the agent confined to it, and keeps only
// what the session may hand on. It has no sign-in to the code host.
//
//   lunamill session run     # with LUNAMILL_SESSION naming the folder
//
//   in/     from Prepare, read-only to the session
//   home/   the default branch, where the session starts, read-only to it
//   work/   the branch it changes
//   out/    what it leaves
//   clean/  what is handed on: named files, if ordinary and not too large
//
// After the agent ends, nothing here runs or opens anything under work/.
import {
  chmodSync,
  copyFileSync,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { randomUUID } from "node:crypto";
import { homedir } from "node:os";
import { join } from "node:path";
import { liveDownload, read, readName } from "../bin/carry.js";
import { cacheRoot, chooseEntry, downloadRelease } from "../bin/launch.js";
import type { CloudSession, SessionCommand } from "./agent/types.mts";
import {
  AUTHOR,
  BUNDLE_LIMIT,
  HANDOFF,
  type RunFile,
} from "./handoff/index.mts";
import { packageVersion } from "./lib/package-root.mts";
import { runsIn, type Run } from "./lib/runs.mts";
import {
  projectsDir,
  readSession,
  requestsOf,
  sessionTranscripts,
  usageByModel,
  type TranscriptFile,
} from "./lib/usage.mts";
import { loadTelemetry } from "./telemetry/emit.mts";
import type { CloudUsage } from "./telemetry/publish.mts";
import { requestUsd, whereFor } from "./telemetry/session-send.mts";

type Env = Record<string, string | undefined>;

export type SessionDeps = {
  dir: string;
  env: Env;
  hosts: string[];
  prompt: string;
  model?: string;
  minutes: number;
  schema?: object;
  git(cwd: string, args: string[]): void;
  untar(file: string, to: string): void;
  /** Lunamill's own install, which the session's commands run. */
  install: string[];
  /** `fetchVersion`, for the branch in `work` and the session's `env`. */
  fetchVersion(work: string, env: Env): Promise<string | null>;
  settings(s: CloudSession): object;
  command(s: CloudSession, file: string): SessionCommand;
  /** Runs the agent to its end, a line to `line` for each it prints. */
  agent(o: {
    command: SessionCommand;
    cwd: string;
    env: Env;
    minutes: number;
    line(text: string): void;
  }): Promise<number>;
  out(line: string): void;
  now?: () => Date;
};

const MAX_TURNS = 1000;

/** The skill a run's prompt starts, which lasts as long as its session. A
 * review starts none. */
const CLOUD_SKILL: Partial<Record<RunFile["kind"], string>> = {
  build: "lunamill-build",
  answer: "lunamill-address-review",
  conflict: "lunamill-resolve-conflicts",
  dependency: "lunamill-deps",
};

/** The environment without anything the session has no use for: the
 * runner's own tokens and paths, and any sign-in to the code host. */
export function sessionEnv(env: Env, run: RunFile, dir: string): Env {
  const kept = Object.entries(env).filter(
    ([name]) =>
      !/^(?:ACTIONS_|GITHUB_|RUNNER_|GH_|LUNAMILL_)/.test(name) &&
      !/PRIVATE_KEY/.test(name),
  );
  return {
    ...Object.fromEntries(kept),
    [HANDOFF]: dir,
    LUNAMILL_VERSION: env.LUNAMILL_VERSION,
    LUNAMILL_LOCK: env.LUNAMILL_LOCK,
    npm_config_cache: join(dir, "cache"),
    XDG_CACHE_HOME: join(dir, "cache"),
    // The browsers a setup command installed are in the cache it had.
    PLAYWRIGHT_BROWSERS_PATH:
      env.PLAYWRIGHT_BROWSERS_PATH ??
      join(env.HOME ?? homedir(), ".cache/ms-playwright"),
    GIT_AUTHOR_NAME: AUTHOR.name,
    GIT_AUTHOR_EMAIL: AUTHOR.email,
    GIT_COMMITTER_NAME: run.committer.name,
    GIT_COMMITTER_EMAIL: run.committer.email,
    GIT_CONFIG_NOSYSTEM: "1",
    GIT_TERMINAL_PROMPT: "0",
  };
}

type Download = { version: string; dir: string; entry: string };

/** Puts the version of Lunamill the branch in `work` names where the
 * session's commands look for it, when it is neither this copy nor there
 * already: the sandbox cannot reach the code host to download one. Gives
 * null, or the line a command there would stop with. */
export async function fetchVersion(
  work: string,
  env: Env,
  download: (d: Download) => Promise<string | null> = (d) =>
    downloadRelease(d, liveDownload()),
): Promise<string | null> {
  const choice = chooseEntry({
    cwd: work,
    name: "@lunamill-ai/lunamill",
    version: packageVersion(),
    cache: cacheRoot(env, homedir()),
    env,
    command: undefined,
    exists: existsSync,
    readName,
    read,
  });
  if ("fault" in choice) return choice.fault;
  return "download" in choice ? download(choice.download) : null;
}

/** Copies a file the session left, only if it is an ordinary one: a link
 * would be followed by whatever reads it next, outside the sandbox. Gives
 * the names of those it left behind. */
export function collect(
  from: string,
  to: string,
  names: string[],
  out: (line: string) => void,
): string[] {
  const dropped: string[] = [];
  mkdirSync(to, { recursive: true });
  for (const name of names) {
    const path = join(from, name);
    const found = lstatSync(path, { throwIfNoEntry: false });
    if (!found) continue;
    if (!found.isFile()) {
      out(`Left ${name} behind: it is not an ordinary file.`);
      dropped.push(name);
      continue;
    }
    if (found.size > BUNDLE_LIMIT) {
      out(`Left ${name} behind: it is larger than 20 MB.`);
      dropped.push(name);
      continue;
    }
    copyFileSync(path, join(to, name));
    chmodSync(join(to, name), 0o600);
  }
  return dropped;
}

/** Lays out the other repositories the session may read, as plain files
 * with no history, from archives git made of them. */
function layOthers(run: RunFile, d: SessionDeps): void {
  for (const { folder } of run.others ?? []) {
    if (folder === null) continue;
    const to = join(d.dir, "others", folder);
    mkdirSync(to, { recursive: true });
    d.untar(join(d.dir, "in/others", `${folder}.tar`), to);
  }
}

export async function runSession(d: SessionDeps): Promise<number> {
  const at = (...path: string[]) => join(d.dir, ...path);
  const run = JSON.parse(readFileSync(at("in/run.json"), "utf8")) as RunFile;
  for (const name of ["out", "cache"]) mkdirSync(at(name), { recursive: true });
  // Prepare's bundles hold no branch, so each is fetched into an empty
  // repository.
  if (!existsSync(at("home"))) {
    d.git(d.dir, ["init", "-q", at("home")]);
    d.git(at("home"), [
      "fetch",
      "-q",
      at("in/home.bundle"),
      "refs/handoff/home:refs/handoff/home",
    ]);
    d.git(at("home"), [
      "checkout",
      "-q",
      "-B",
      run.defaultBranch,
      "refs/handoff/home",
    ]);
  }
  d.git(d.dir, ["init", "-q", at("work")]);
  d.git(at("work"), [
    "fetch",
    "-q",
    at("in/work.bundle"),
    `refs/handoff/home:refs/remotes/origin/${run.defaultBranch}`,
    "refs/handoff/work:refs/handoff/work",
  ]);
  // Commands tell the repository by its remote. Nothing can be read from it
  // here.
  for (const copy of ["home", "work"])
    d.git(at(copy), ["remote", "add", "origin", run.remote]);
  d.git(at("work"), [
    "symbolic-ref",
    "refs/remotes/origin/HEAD",
    `refs/remotes/origin/${run.defaultBranch}`,
  ]);
  d.git(at("work"), ["checkout", "-q", "-B", run.branch, "refs/handoff/work"]);

  // The default branch's dependencies, to start from: the session installs
  // its own where they differ.
  if (
    existsSync(at("home/node_modules")) &&
    !existsSync(at("work/node_modules"))
  )
    cpSync(at("home/node_modules"), at("work/node_modules"), {
      recursive: true,
      verbatimSymlinks: true,
    });

  layOthers(run, d);

  const env = sessionEnv(d.env, run, d.dir);
  const fault = await d.fetchVersion(at("work"), env);
  if (fault) {
    d.out(
      "The session did not start: the version of Lunamill its branch names could not be fetched.",
    );
    d.out(fault);
    return 1;
  }

  const s: CloudSession = {
    prompt: d.prompt,
    work: at("work"),
    out: at("out"),
    cache: at("cache"),
    readOnly: [at("in"), at("home"), at("others"), ...d.install],
    hosts: d.hosts,
    maxTurns: MAX_TURNS,
    id: randomUUID(),
    ...(d.model ? { model: d.model } : {}),
    ...(d.schema ? { schema: d.schema } : {}),
  };
  const file = at("settings.json");
  writeFileSync(file, JSON.stringify(d.settings(s), null, 2));

  const lines: string[] = [];
  const now = d.now ?? (() => new Date());
  const started = now().toISOString();
  const code = await d.agent({
    command: d.command(s, file),
    cwd: at("home"),
    env,
    minutes: d.minutes,
    line: (text) => lines.push(text),
  });
  // Claude Code writes them outside the sandbox, where the session cannot.
  const transcripts = sessionTranscripts(projectsDir(d.env), s.id)?.map((p) =>
    readFileSync(p, "utf8"),
  );
  const cost = costIn(lines, transcripts ?? [], s.id);
  mkdirSync(at("clean"), { recursive: true });
  if (cost) writeFileSync(at("clean/cost.json"), JSON.stringify(cost));
  const usage = await usageIn({
    files: readSession(projectsDir(d.env), s.id),
    lines,
    session: s.id,
    started,
    ended: now().toISOString(),
    runs: (files) =>
      runsIn(files, {
        ...whereFor(at("home"), d.env),
        cloudSkill: CLOUD_SKILL[run.kind],
        final: true,
      }),
  }).catch(() => null);
  if (usage) writeFileSync(at("clean/usage.json"), JSON.stringify(usage));
  const dropped = collect(
    at("out"),
    at("clean"),
    ["build.bundle", "request.json"],
    d.out,
  );
  // There whatever the session did, so Publish can tell nothing left from
  // nothing that arrived.
  writeFileSync(at("clean/ended.json"), JSON.stringify({ dropped }));
  const answer = d.schema ? answerIn(lines) : undefined;
  if (d.schema && answer === undefined) {
    d.out("The session gave no answer in the shape it was asked for.");
    return 1;
  }
  if (answer !== undefined)
    writeFileSync(at("clean/answer.json"), JSON.stringify(answer));
  return code;
}

type Result = {
  type?: string;
  is_error?: boolean;
  structured_output?: unknown;
  total_cost_usd?: number;
  num_turns?: number;
  duration_ms?: number;
  modelUsage?: Record<
    string,
    {
      inputTokens?: number;
      outputTokens?: number;
      cacheReadInputTokens?: number;
      cacheCreationInputTokens?: number;
      costUSD?: number;
    }
  >;
};

/** The agent's own last word in what it printed, which no command of the
 * session can write. */
function resultIn(lines: string[]): Result | undefined {
  for (const line of lines.toReversed())
    try {
      const read = JSON.parse(line) as Result;
      if (read.type === "result") return read;
    } catch {
      continue;
    }
  return undefined;
}

function answerIn(lines: string[]): unknown {
  const result = resultIn(lines);
  return result?.is_error ? undefined : result?.structured_output;
}

/** What Publish sends of the session: each request and each skill's and
 * agent's run its transcripts hold, when the agent started and ended, and
 * the totals of its own last word, to compare. */
export async function usageIn(o: {
  files: TranscriptFile[] | null;
  lines: string[];
  session: string;
  started: string;
  ended: string;
  runs: (files: TranscriptFile[]) => Run[];
}): Promise<CloudUsage> {
  const ids = await loadTelemetry();
  const count = (n: unknown) =>
    typeof n === "number" && Number.isInteger(n) && n >= 0 ? n : 0;
  let runs: Run[] = [];
  try {
    runs = o.files ? o.runs(o.files) : [];
  } catch {
    // The requests are sent without the runs.
  }
  return {
    session: o.session,
    started: o.started,
    ended: o.ended,
    requests: (o.files ? requestsOf(o.files) : []).map((r) => {
      const usd = requestUsd(r.model, r.tokens);
      return {
        id: ids.requestId(r.ids),
        at: r.at,
        agent: r.agent,
        model: r.model,
        ...r.tokens,
        ...(usd === null ? {} : { usd }),
      };
    }),
    runs,
    claude: Object.entries(resultIn(o.lines)?.modelUsage ?? {}).map(
      ([model, u]) => ({
        model,
        input: count(u.inputTokens),
        cacheWrite: count(u.cacheCreationInputTokens),
        cacheRead: count(u.cacheReadInputTokens),
        output: count(u.outputTokens),
        ...(typeof u.costUSD === "number" ? { usd: u.costUSD } : {}),
      }),
    ),
  };
}

/** What the session cost: its tokens by model for telemetry, from its
 * transcripts, which keep each kind of cache write, or else from its own
 * last word, which counts them as one; and its dollars, turns, and time
 * from its last word alone. Undefined when neither has any. */
export function costIn(
  lines: string[],
  transcripts: string[],
  session: string,
) {
  const result = resultIn(lines);
  const ended = result?.total_cost_usd !== undefined ? result : undefined;
  const count = (n: unknown) =>
    typeof n === "number" && Number.isInteger(n) && n >= 0 ? n : 0;
  const counted = usageByModel(transcripts).map((row) => ({
    model: row.model,
    ...row.tokens,
    ...(row.dollars === null
      ? {}
      : { usd: Math.round(row.dollars * 1e6) / 1e6 }),
  }));
  const models =
    counted.length > 0
      ? counted
      : Object.entries(ended?.modelUsage ?? {}).map(([model, u]) => ({
          model,
          input: count(u.inputTokens),
          cacheWrite5m: count(u.cacheCreationInputTokens),
          cacheWrite1h: 0,
          cacheRead: count(u.cacheReadInputTokens),
          output: count(u.outputTokens),
          ...(typeof u.costUSD === "number" ? { usd: u.costUSD } : {}),
        }));
  if (!ended && models.length === 0) return undefined;
  return {
    session,
    ...(ended
      ? {
          dollars: ended.total_cost_usd,
          turns: count(ended.num_turns),
          ms: count(ended.duration_ms),
        }
      : {}),
    models,
  };
}
