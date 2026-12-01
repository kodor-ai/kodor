// What a cloud run records, sent from Publish: the session job has no
// network and never holds the key, so Publish sends for it, from the cost
// its job counted, as it posts the cost note. With no
// LUNAMILL_TELEMETRY_TOKEN in Publish's environment, it sends nothing.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Outcome } from "@lunamill-ai/telemetry";
import type { RunFile } from "../handoff/index.mts";
import type { EmitDeps, Emitted } from "./emit.mts";
import { emit, notRecorded } from "./emit.mts";
import { recording } from "./record.mts";

type Env = Record<string, string | undefined>;

type Cost = {
  session?: unknown;
  turns?: unknown;
  ms?: unknown;
  models?: {
    model: string;
    input: number;
    output: number;
    cacheRead: number;
    cacheWrite: number;
    usd?: number;
  }[];
};

/** The events a finished run records: its usage by model, its end, and
 * the pull request it opened, stated to build the run's ticket. */
export function runEvents(
  run: Pick<RunFile, "kind" | "repository" | "ticket">,
  cost: Cost | null,
  o: { pull: number | null; opened: boolean; outcome: Outcome },
): Emitted[] {
  const place = {
    repo: run.repository,
    // Work on a pull request reaches a ticket through its pr.ticket alone.
    ticket: o.pull === null ? run.ticket : null,
    pr: o.pull,
    stage: run.kind,
    session:
      typeof cost?.session === "string" && cost.session ? cost.session : null,
  };
  const events: Emitted[] = [];
  for (const m of Array.isArray(cost?.models) ? cost.models : [])
    events.push({
      type: "session.usage",
      ...place,
      data: {
        model: m.model,
        input: m.input,
        // Claude Code reports cache writes as one count: the 5-minute kind
        // unless the session asked for the hour.
        cacheWrite5m: m.cacheWrite,
        cacheWrite1h: 0,
        cacheRead: m.cacheRead,
        output: m.output,
        ...(typeof m.usd === "number" ? { usd: m.usd } : {}),
      },
    });
  // A cloud session never waits on a person, and ends rather than wait on
  // checks or a review, so its whole run is working time.
  if (typeof cost?.ms === "number" && Number.isInteger(cost.ms) && cost.ms > 0)
    events.push({ type: "session.active", ...place, data: { ms: cost.ms } });
  if (o.opened && o.pull !== null)
    events.push(
      { type: "pr.ticket", ...place, ticket: run.ticket, data: {} },
      { type: "pr.state", ...place, data: { state: "opened" } },
    );
  events.push({
    type: "stage.ended",
    ...place,
    data: {
      outcome: o.outcome,
      ...(typeof cost?.ms === "number" ? { ms: cost.ms } : {}),
    },
  });
  return events;
}

/** Records and sends the run's events, and returns why they were not, or
 * null. Never throws. */
export async function recordRun(
  dir: string,
  run: Pick<RunFile, "kind" | "repository" | "ticket">,
  o: { pull: number | null; opened: boolean; outcome: Outcome },
  env: Env = process.env,
  deps: Partial<EmitDeps> = {},
): Promise<string | null> {
  try {
    if (!recording(env)) return null;
    const file = join(dir, "out/cost.json");
    const cost = existsSync(file)
      ? (JSON.parse(readFileSync(file, "utf8")) as Cost)
      : null;
    const sent = await emit(runEvents(run, cost, o), { env, ...deps });
    return sent?.state === "failed" ? sent.reason : null;
  } catch (error) {
    return notRecorded(error, env);
  }
}
