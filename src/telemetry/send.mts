// Sends the spool to the API in batches, within one short time budget, and
// keeps whatever was not accepted for the next command to send. A failed
// send backs off, so an outage costs a command at most one timeout.
import { gzipSync } from "node:zlib";
import type { TelemetryEvent } from "@lunamill-ai/telemetry";
import type { Spool, SendState } from "./spool.mts";

/** The whole send's budget, however many batches it takes. */
export const TIMEOUT_MS = 3000;
const BATCH = 100;
const BATCH_BYTES = 900_000;
const FIRST_BACKOFF_MS = 30_000;
const MOST_BACKOFF_MS = 6 * 60 * 60 * 1000;

export type SendDeps = {
  spool: Spool;
  url: string;
  key: string;
  version: string;
  now: () => number;
  fetch: typeof fetch;
  timeoutMs?: number;
  /** Told the events of each batch the app answered for and did not
   * reject. */
  taken?: (events: TelemetryEvent[]) => void;
};

export type Sent =
  | { state: "sent"; events: number; rejected: number; accepted: number }
  | { state: "nothing" }
  | { state: "waiting"; until: number }
  | { state: "failed"; reason: string; sent: number };

/** How long to wait after `failures` sends in a row failed. */
export const backoff = (failures: number) =>
  Math.min(FIRST_BACKOFF_MS * 2 ** Math.max(0, failures - 1), MOST_BACKOFF_MS);

/** Sends what waits. Unless `force`, it waits out a backoff first. */
export async function send(d: SendDeps, force = false): Promise<Sent> {
  const state = d.spool.state();
  const start = d.now();
  if (!force && state.next > start)
    return { state: "waiting", until: state.next };
  d.spool.prune(start);
  const queued = d.spool.list();
  if (queued.length === 0) return { state: "nothing" };
  const budget = d.timeoutMs ?? TIMEOUT_MS;
  let sent = 0;
  let rejected = 0;
  let accepted = 0;
  for (let i = 0; i < queued.length;) {
    const batch = [];
    let bytes = 0;
    while (
      i < queued.length &&
      batch.length < BATCH &&
      (batch.length === 0 || bytes + queued[i]!.bytes < BATCH_BYTES)
    ) {
      bytes += queued[i]!.bytes;
      batch.push(queued[i++]!);
    }
    const left = budget - (d.now() - start);
    const failed = (reason: string, retryAfter?: number): Sent => {
      const failures = state.failures + 1;
      const wait = Math.max(backoff(failures), retryAfter ?? 0);
      d.spool.saveState({
        ...state,
        failures,
        next: d.now() + wait,
        lastError: reason,
        lastSent: sent > 0 ? new Date(d.now()).toISOString() : state.lastSent,
      });
      return { state: "failed", reason, sent };
    };
    if (left <= 0) return failed("timed out");
    let response: Response;
    try {
      response = await d.fetch(`${d.url}/v1/events`, {
        method: "POST",
        headers: {
          authorization: `Bearer ${d.key}`,
          "content-type": "application/json",
          "content-encoding": "gzip",
          "user-agent": `lunamill/${d.version}`,
        },
        body: gzipSync(JSON.stringify({ events: batch.map((q) => q.event) })),
        signal: AbortSignal.timeout(left),
      });
    } catch (error) {
      const name = (error as Error).name;
      return failed(
        name === "TimeoutError" || name === "AbortError"
          ? "timed out"
          : `could not reach ${d.url}: ${(error as Error).message}`,
      );
    }
    if (response.status !== 202 && response.status !== 200) {
      const after = Number(response.headers.get("retry-after"));
      return failed(
        `${d.url} answered ${response.status}`,
        Number.isFinite(after) && after > 0 ? after * 1000 : undefined,
      );
    }
    d.spool.remove(batch.map((q) => q.file));
    sent += batch.length;
    const answer = await answerOf(response);
    rejected += answer.count;
    accepted += answer.accepted;
    try {
      // An answer that does not say which it rejected marks none taken.
      if (answer.sure)
        d.taken?.(
          batch.filter((_, i) => !answer.rejected.has(i)).map((q) => q.event),
        );
    } catch {
      // A record that cannot be written sends the events again.
    }
  }
  const done: SendState = {
    ...state,
    failures: 0,
    next: 0,
    lastError: null,
    lastSent: new Date(d.now()).toISOString(),
  };
  d.spool.saveState(done);
  return { state: "sent", events: sent, rejected, accepted };
}

/** Which of the batch's events the answer lists as rejected, by their
 * place in it, those the API does not know, such as a type newer than
 * itself; how many; whether it said which of them; and how many it stored
 * that it did not already have. */
async function answerOf(response: Response): Promise<{
  rejected: Set<number>;
  count: number;
  sure: boolean;
  accepted: number;
}> {
  try {
    const body = (await response.json()) as {
      rejected?: unknown;
      accepted?: unknown;
    };
    const list = Array.isArray(body.rejected) ? body.rejected : [];
    const indexes = list
      .map((r) => (r as { index?: unknown })?.index)
      .filter((i): i is number => typeof i === "number");
    return {
      rejected: new Set(indexes),
      count: list.length,
      sure: indexes.length === list.length,
      accepted: typeof body.accepted === "number" ? body.accepted : 0,
    };
  } catch {
    return { rejected: new Set(), count: 0, sure: false, accepted: 0 };
  }
}
