// The events Lunamill's own commands record, each from what the command
// already knows. Each returns quietly when telemetry is off or there is no
// key, before reading anything.
import type { Stage } from "@lunamill-ai/telemetry";
import { activeMs } from "../lib/active-time.mts";
import { readClock } from "../lib/clock.mts";
import {
  projectsDir,
  sessionTranscripts,
  usageByModel,
  type ModelUsage,
} from "../lib/usage.mts";
import { readFileSync } from "node:fs";
import { emit, notRecorded, type EmitDeps, type Emitted } from "./emit.mts";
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

/** What this session spent since `since`, by model, and how long it
 * worked, as a cost note does. */
export async function recordUsage(
  o: Place & { env: Env; session: string; since: string | null },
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
    const events: Emitted[] = usageEvents(usageByModel(texts, o.since), o);
    const ms = activeMs(texts, o.since);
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

/** The ticket this session's cost clock is on, or null. */
export function clockTicket(env: Env): string | null {
  try {
    const session = env.CLAUDE_CODE_SESSION_ID;
    return session ? (readClock(session)?.issue ?? null) : null;
  } catch {
    return null;
  }
}
