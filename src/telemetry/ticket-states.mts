// `lunamill telemetry tickets`: sends lunamill.ai whether each ticket is
// done, as its ticket system says. Every run sends every state from the last
// 180 days again, each with an ID made from the fact, so the app stores each
// once, and a failed send, an app too old to know the event, and the first
// run's backfill need nothing more.
import { createHash } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { TelemetryEvent } from "@lunamill-ai/telemetry";
import { installedVersion } from "../lib/docs-page.mts";
import type { Key, Tickets, TicketState } from "../tickets/types.mts";
import { loadTelemetry } from "./emit.mts";
import { send } from "./send.mts";
import { apiUrl, telemetryKey, turnedOff } from "./settings.mts";
import { Spool } from "./spool.mts";

type Env = Record<string, string | undefined>;

const WINDOW_MS = 180 * 24 * 60 * 60 * 1000;

/** The namespace of every ticket state's ID. Never changed: a new one
 * would store every state again. */
const NAMESPACE = "3f1c8a52-7d4e-4b9a-a6c2-5e0d9b7f2c14";

/** A name-based UUID, version 5 (SHA-1), as RFC 9562 makes it. */
export function uuidV5(namespace: string, name: string): string {
  const hash = createHash("sha1")
    .update(Buffer.from(namespace.replaceAll("-", ""), "hex"))
    .update(name, "utf8")
    .digest();
  hash[6] = (hash[6]! & 0x0f) | 0x50;
  hash[8] = (hash[8]! & 0x3f) | 0x80;
  const hex = hash.subarray(0, 16).toString("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** One event for each state, each with its fact's ID: the same ticket,
 * state, and start give the same ID whichever repository sends it. */
export function stateEvents(
  states: TicketState[],
  o: {
    /** The ticket system, as `tickets.type` names it. */
    type: string;
    /** The repository the command runs in. */
    repo: string;
    home: (key: Key) => string | null;
    where?: "local" | "cloud";
    version?: string | null;
  },
): TelemetryEvent<"ticket.state">[] {
  return states.map((s) => {
    const at = new Date(s.at).toISOString();
    return {
      id: uuidV5(
        NAMESPACE,
        `${o.type}:${o.home(s.key) ?? ""}#${s.key}|${s.state}|${at}`,
      ),
      v: 1,
      type: "ticket.state",
      at,
      where: o.where ?? "local",
      repo: o.repo,
      ticket: s.key,
      pr: null,
      stage: null,
      session: null,
      lunamill: o.version ?? null,
      skills: null,
      data: { state: s.state },
    };
  });
}

export type Opened = {
  tickets: Tickets;
  repository: string;
  type: string;
  /** The lunamill label's name in this repository. */
  label: string;
};

export type StatesDeps = {
  env: Env;
  fetch: typeof fetch;
  now: () => number;
  out: (line: string) => void;
  err: (line: string) => void;
  tickets: () => Promise<Opened>;
};

/** The repository's ticket system, as its settings name it. */
export async function openFromSettings(): Promise<Opened> {
  const { loadSettings } = await import("../config.mts");
  const { openTickets } = await import("../tickets/index.mts");
  const settings = await loadSettings();
  const { tickets } = await openTickets(settings, {
    repository: settings.repository,
    board: null,
  });
  return {
    tickets,
    repository: settings.repository,
    type: settings.tickets.type,
    label: settings.tickets.labels.lunamill,
  };
}

export async function reportStates(d: StatesDeps): Promise<number> {
  const key = telemetryKey(d.env);
  if (turnedOff(process.env) || turnedOff(d.env) || !key) {
    d.out("Telemetry is off: sent nothing.");
    return 0;
  }
  const { SCHEMA_VERSION, validateEvent } = await loadTelemetry();
  const opened = await d.tickets();
  const states = await opened.tickets.states({
    label: opened.label,
    since: new Date(d.now() - WINDOW_MS),
  });
  const version = installedVersion();
  const events = stateEvents(states, {
    type: opened.type,
    repo: opened.repository,
    home: (k) => opened.tickets.home(k),
    where: d.env.GITHUB_ACTIONS === "true" ? "cloud" : "local",
    version,
  });
  // A spool of its own, removed after, so nothing is left for a later
  // command and nothing waiting on the machine goes with it.
  const dir = mkdtempSync(join(tmpdir(), "lunamill-ticket-states-"));
  try {
    const spool = new Spool(dir);
    for (const e of events) {
      const checked = validateEvent({ ...e, v: SCHEMA_VERSION });
      if (!checked.ok) throw new Error(`ticket.state: ${checked.reason}`);
      spool.add(checked.event, d.now());
    }
    const sent = await send(
      {
        spool,
        url: apiUrl(d.env),
        key: key.key,
        version,
        now: d.now,
        fetch: d.fetch,
        timeoutMs: 30_000,
      },
      true,
    );
    switch (sent.state) {
      case "failed":
        d.err(`✗ ${sent.reason}. Sent ${sent.sent} ticket states before it.`);
        return 1;
      case "sent":
        d.out(
          sent.rejected > 0
            ? `Sent ${sent.events} ticket states; the app rejected ${sent.rejected}.`
            : `Sent ${sent.events} ticket states.`,
        );
        return 0;
      default:
        d.out("No ticket states to send.");
        return 0;
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
