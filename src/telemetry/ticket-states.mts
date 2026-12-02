// Whether each ticket is done, as its ticket system says, and when each card
// moved to Ready, as `lunamill telemetry report` and `lunamill ticket ready`
// send them. Each event's ID is made from its fact, so the app stores each
// once however often it is sent.
import type { Emitted } from "./emit.mts";
import type { Key, TicketState } from "../tickets/types.mts";

type Ids = Pick<
  typeof import("@lunamill-ai/telemetry"),
  "ticketStateId" | "readyId"
>;

/** A move to Ready, as the board records it. */
export type Move = { key: Key; at: string };

const iso = (at: string) => new Date(at).toISOString();

/** One event for each state: the same ticket, state, and start give the
 * same ID whichever repository sends it. */
export function stateEvents(
  states: TicketState[],
  o: {
    /** The ticket system, as `tickets.type` names it. */
    type: string;
    /** The repository the command runs in. */
    repo: string;
    home: (key: Key) => string | null;
    ids: Ids;
  },
): Emitted<"ticket.state">[] {
  return states.map((s) => ({
    id: o.ids.ticketStateId(o.type, o.home(s.key), s.key, s.state, s.at),
    at: iso(s.at),
    type: "ticket.state",
    repo: o.repo,
    ticket: s.key,
    pr: null,
    stage: null,
    session: null,
    data: { state: s.state },
  }));
}

/** One `ticket.status` `ready` for each move, with the ID every run and
 * command gives that move. */
export function readyEvents(
  moves: Move[],
  o: { repo: string; ids: Ids },
): Emitted<"ticket.status">[] {
  return moves.map((m) => ({
    id: o.ids.readyId(o.repo, m.key, m.at),
    at: iso(m.at),
    type: "ticket.status",
    repo: o.repo,
    ticket: m.key,
    pr: null,
    stage: "refine",
    session: null,
    data: { from: null, to: "ready" },
  }));
}

/** The moves the board sync's job handed over, as `lunamill board
 * ready-moves` writes them, or null when the text is not that list. */
export function movesOf(text: string | undefined): Move[] | null {
  if (text === undefined) return null;
  let moves: unknown;
  try {
    moves = JSON.parse(text);
  } catch {
    return null;
  }
  if (
    !Array.isArray(moves) ||
    !moves.every(
      (m) =>
        typeof m?.key === "string" &&
        typeof m?.at === "string" &&
        !Number.isNaN(Date.parse(m.at)),
    )
  )
    return null;
  return moves.map((m: Move) => ({ key: m.key, at: m.at }));
}
