// The read of a pull request: its states and its CI runs, as GitHub
// records them, each sent with the time GitHub gives and an ID made from
// the fact, so a machine and the job that send the same fact store it once.
import type { CiResult, PrState } from "@lunamill-ai/telemetry";
import type {
  CodeHost,
  PullHistory,
  WorkflowRun,
} from "../code-host/types.mts";
import type { Emitted } from "./emit.mts";

type Ids = Pick<
  typeof import("@lunamill-ai/telemetry"),
  "pullStateId" | "ciRunId"
>;

/** A pull request's history, and every attempt of the runs on its
 * commits. */
export type PullRead = { history: PullHistory; runs: WorkflowRun[] };

/** The events that started the runs `lunamill pr wait-checks` waits on. */
const COUNTED = new Set(["push", "pull_request"]);

const iso = (at: string) => new Date(at).toISOString();

/** Whether it opened as a draft: its first move either way says, and with
 * none it is what it is now. */
export function openedAsDraft(h: PullHistory): boolean {
  const first = h.timeline.find(
    (e) => e.kind === "ready" || e.kind === "draft",
  );
  return first ? first.kind === "ready" : h.isDraft;
}

function resultOf(conclusion: string | null): CiResult {
  switch (conclusion) {
    case "success":
    case "neutral":
      return "passed";
    case "skipped":
      return "skipped";
    case "cancelled":
      return "canceled";
    default:
      return "failed";
  }
}

export function pullEvents(
  read: PullRead,
  o: { repo: string; ids: Ids },
): Emitted[] {
  const { history: h } = read;
  const place = {
    repo: o.repo,
    pr: h.number,
    ticket: null,
    stage: null,
    session: null,
  };
  const state = (
    s: PrState,
    at: string,
    draft?: boolean,
  ): Emitted<"pr.state"> => ({
    ...place,
    id: o.ids.pullStateId(o.repo, h.number, s, at),
    at: iso(at),
    type: "pr.state",
    data: draft === undefined ? { state: s } : { state: s, draft },
  });
  const merged = h.timeline.find((e) => e.kind === "merged");
  const events: Emitted[] = [state("opened", h.createdAt, openedAsDraft(h))];
  for (const e of h.timeline)
    if (!(
      e.kind === "closed" &&
      merged &&
      Date.parse(e.at) >= Date.parse(merged.at)
    ))
      events.push(state(e.kind, e.at));
  for (const r of read.runs)
    if (r.status === "completed")
      events.push({
        ...place,
        id: o.ids.ciRunId(o.repo, r.id, r.attempt),
        at: iso(r.updatedAt),
        type: "ci.run",
        data: {
          commit: r.sha,
          workflow: String(r.workflow),
          start: iso(r.startedAt),
          result: resultOf(r.conclusion),
        },
      } satisfies Emitted<"ci.run">);
  return events;
}

/** Every attempt of the runs a push or a pull request started on each
 * pull request's commits, by pull request. A run on a commit two pull
 * requests share goes to the first. */
export async function readRuns(
  host: CodeHost,
  of: { since: string } | { branch: string },
  histories: PullHistory[],
): Promise<Map<number, WorkflowRun[]>> {
  const runs = (await host.workflowRuns(of)).filter((r) =>
    COUNTED.has(r.event),
  );
  const taken = new Set<number>();
  const by = new Map<number, WorkflowRun[]>();
  for (const h of histories) {
    const commits = new Set(h.commits);
    const mine: WorkflowRun[] = [];
    for (const r of runs) {
      if (taken.has(r.id) || !commits.has(r.sha)) continue;
      taken.add(r.id);
      for (let a = 1; a < r.attempt; a++)
        mine.push(await host.runAttempt(r.id, a));
      mine.push(r);
    }
    by.set(h.number, mine);
  }
  return by;
}

/** One pull request's history, then the runs on its branch. */
export async function readPull(host: CodeHost, n: number): Promise<PullRead> {
  const history = await host.pullHistory(n);
  const runs = await readRuns(host, { branch: history.branch }, [history]);
  return { history, runs: runs.get(n) ?? [] };
}

/** Every pull request updated since `since`, and the runs created since. */
export async function readPulls(
  host: CodeHost,
  since: string,
): Promise<{ histories: PullHistory[]; runs: Map<number, WorkflowRun[]> }> {
  const histories = await host.pullHistories(since);
  return { histories, runs: await readRuns(host, { since }, histories) };
}
