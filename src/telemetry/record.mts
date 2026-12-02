// The events Lunamill's own commands record, each from what the command
// already knows. Each returns quietly when telemetry is off or there is no
// key, before reading anything.
import type { Stage } from "@lunamill-ai/telemetry";
import { activeMs } from "../lib/active-time.mts";
import {
  projectsDir,
  sessionTranscripts,
  usageByModel,
  type ModelUsage,
} from "../lib/usage.mts";
import { readFileSync } from "node:fs";
import type { CodeHost } from "../code-host/types.mts";
import type { Tickets, Key } from "../tickets/types.mts";
import {
  emit,
  loadTelemetry,
  notRecorded,
  type EmitDeps,
  type Emitted,
} from "./emit.mts";
import { pullEvents, readPull } from "./pulls.mts";
import { readyEvents } from "./ticket-states.mts";
import { telemetryKey, turnedOff } from "./settings.mts";

type Env = Record<string, string | undefined>;

/** Whether an event would be recorded at all: the cheap check before
 * reading transcripts. The process's own environment can turn it off too,
 * as the test runner's does. */
export function recording(env: Env): boolean {
  return (
    !turnedOff(process.env) && !turnedOff(env) && telemetryKey(env) !== null
  );
}

/** Where an event belongs. */
export type Place = {
  repo: string | null;
  ticket?: string | null;
  pr?: number | null;
  stage?: Stage | null;
};

/** session.usage events, one per model. */
export function usageEvents(
  rows: ModelUsage[],
  place: Place,
  session: string | null = null,
): Emitted<"session.usage">[] {
  return rows.map((row) => ({
    type: "session.usage",
    ...place,
    ...(session ? { session } : {}),
    data: {
      model: row.model,
      ...row.tokens,
      ...(row.dollars === null
        ? {}
        : { usd: Math.round(row.dollars * 1e6) / 1e6 }),
    },
  }));
}

/** What this session spent from `since` up to `until`, by model, and how
 * long it worked, as a cost note does. */
export async function recordUsage(
  o: Place & {
    env: Env;
    session: string;
    since: string | null;
    until: string | null;
  },
  {
    read = (path: string) => readFileSync(path, "utf8"),
    ...deps
  }: Partial<EmitDeps> & { read?: (path: string) => string } = {},
): Promise<void> {
  try {
    if (!o.session || !recording(o.env)) return;
    const paths = sessionTranscripts(projectsDir(o.env), o.session);
    if (!paths) return;
    const texts = paths.map(read);
    const events: Emitted[] = usageEvents(
      usageByModel(texts, o.since, o.until),
      o,
    );
    const ms = activeMs(texts, o.since, o.until);
    if (ms > 0)
      events.push({
        type: "session.active",
        ...o,
        data: { ms: Math.round(ms) },
      });
    if (events.length === 0) return;
    await emit(events, { env: o.env, ...deps });
  } catch (error) {
    notRecorded(error, o.env);
  }
}

/** One event about the ticket or pull request in front of a command. */
export async function record(
  event: Emitted,
  env: Env,
  deps: Partial<EmitDeps> = {},
): Promise<void> {
  try {
    if (!recording(env)) return;
    await emit(event, { env, ...deps });
  } catch (error) {
    notRecorded(error, env);
  }
}

/** Reads pull request `n` as the code host records it, with the person's
 * sign-in, and queues its states and CI runs. A command calls it after it
 * acts on the pull request, in place of an event from its own clock. A
 * read that fails is kept for `lunamill telemetry status`, and never
 * printed or thrown. */
export async function recordPull(
  host: CodeHost,
  repo: string,
  n: number,
  env: Env,
  deps: Partial<EmitDeps> = {},
): Promise<void> {
  try {
    if (!recording(env)) return;
    const ids = await (deps.load ?? loadTelemetry)();
    const events = pullEvents(await readPull(host, n), { repo, ids });
    await emit(events, { env, ...deps });
  } catch (error) {
    notRecorded(error, env);
  }
}

/** Reads ticket `key`'s moves to the board's Ready columns, with the
 * person's sign-in, and queues one move to Ready for each. Returns false
 * where the ticket system keeps no record of board moves, for the command
 * to send as it did before. */
export async function recordReadyMoves(
  tickets: Tickets,
  o: {
    repo: string;
    key: Key;
    label: string;
    columns: readonly string[];
    since: Date;
    env: Env;
  },
  deps: Partial<EmitDeps> = {},
): Promise<boolean> {
  if (!tickets.readyMoves) return false;
  try {
    if (!recording(o.env)) return true;
    const ids = await (deps.load ?? loadTelemetry)();
    const moves = await tickets.readyMoves({
      label: o.label,
      since: o.since,
      columns: o.columns,
      keys: [o.key],
    });
    if (moves.length > 0)
      await emit(readyEvents(moves, { repo: o.repo, ids }), {
        env: o.env,
        ...deps,
      });
  } catch (error) {
    notRecorded(error, o.env);
  }
  return true;
}
