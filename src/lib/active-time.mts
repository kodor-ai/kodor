// How long a Claude Code session worked, read from the same transcripts as
// its spend: the time between consecutive entries that ends in the model's
// reply or a tool's result. A gap that ends in anything else, such as a
// message a person typed or a background task's notification, is waiting.
// Node built-ins only, like usage.mts.

/** A gap longer than this is idle when a reply ends it, and counts this
 * long when a tool's result does: Claude Code stops a foreground command
 * at 10 minutes, so a longer one waited on a person's approval. */
const LIMIT = 10 * 60_000;

/** Commands that wait on CI, a review, or the clock, not on work. */
const WAIT =
  /\blunamill pr (wait-checks|watch)\b|(^|[;&|(]\s*|\b(do|then|else)\s+)sleep\b/m;

type Block = {
  type?: string;
  id?: string;
  name?: string;
  input?: { command?: unknown };
  tool_use_id?: string;
};

type Entry = {
  type?: string;
  timestamp?: string;
  message?: { content?: unknown };
};

type Read = { at: number; type: "assistant" | "user"; blocks: Block[] | null };

const blocksOf = (e: Entry): Block[] | null =>
  Array.isArray(e.message?.content) ? (e.message.content as Block[]) : null;

/** The `user` and `assistant` entries with a time, in time order. */
function entriesOf(text: string): Read[] {
  const read: Read[] = [];
  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    let e: Entry;
    try {
      e = JSON.parse(line) as Entry;
    } catch {
      continue;
    }
    if (e.type !== "user" && e.type !== "assistant") continue;
    const at = e.timestamp ? Date.parse(e.timestamp) : NaN;
    if (Number.isNaN(at)) continue;
    read.push({ at, type: e.type, blocks: blocksOf(e) });
  }
  return read.sort((a, b) => a.at - b.at);
}

/** The ids of shell commands that wait. */
function waitsIn(entries: Read[]): Set<string> {
  const waits = new Set<string>();
  for (const e of entries)
    for (const b of e.type === "assistant" ? (e.blocks ?? []) : [])
      if (
        b.type === "tool_use" &&
        b.id &&
        typeof b.input?.command === "string" &&
        WAIT.test(b.input.command)
      )
        waits.add(b.id);
  return waits;
}

const isResult = (e: Read) =>
  e.type === "user" &&
  e.blocks !== null &&
  e.blocks.length > 0 &&
  e.blocks.every((b) => b.type === "tool_result");

/** One transcript's working time, as intervals. */
function intervalsIn(text: string): [number, number][] {
  const entries = entriesOf(text);
  const waits = waitsIn(entries);
  const out: [number, number][] = [];
  for (let i = 1; i < entries.length; i++) {
    const from = entries[i - 1]!.at;
    const to = entries[i]!;
    const gap = to.at - from;
    if (gap <= 0) continue;
    if (to.type === "assistant") {
      if (gap <= LIMIT) out.push([from, to.at]);
    } else if (
      isResult(to) &&
      !to.blocks!.some((b) => b.tool_use_id && waits.has(b.tool_use_id))
    )
      out.push([from, from + Math.min(gap, LIMIT)]);
  }
  return out;
}

/** A session's working time, its main transcript's and its subagents',
 * as stretches with no idle time inside them, in time order. Time two of
 * them worked at once is in one stretch. */
export function stretchesIn(texts: string[]): [number, number][] {
  const intervals = texts.flatMap(intervalsIn).sort((x, y) => x[0] - y[0]);
  const merged: [number, number][] = [];
  for (const [a, b] of intervals) {
    const last = merged.at(-1);
    if (last && a <= last[1]) last[1] = Math.max(last[1], b);
    else merged.push([a, b]);
  }
  return merged;
}

/** The milliseconds a session's transcripts, the main one and its
 * subagents', spent working from `since` up to `until`. Time two of them
 * worked at once counts once. */
export function activeMs(
  texts: string[],
  since: string | null = null,
  until: string | null = null,
): number {
  const start = since === null ? -Infinity : Date.parse(since);
  const stop = until === null ? Infinity : Date.parse(until);
  let total = 0;
  for (const [a, b] of stretchesIn(texts))
    total += Math.max(0, Math.min(b, stop) - Math.max(a, start));
  return total;
}
