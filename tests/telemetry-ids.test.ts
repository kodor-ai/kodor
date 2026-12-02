import { describe, expect, it } from "vitest";
import {
  ciRunId,
  homeOf,
  pullStateId,
  readyId,
  ticketStateId,
  uuidV5,
} from "@lunamill-ai/telemetry";
import { stateEvents } from "../src/telemetry/ticket-states.mts";

describe("an ID made from a fact", () => {
  it("is a version 5 UUID, as RFC 9562 makes it", () => {
    expect(
      uuidV5("6ba7b810-9dad-11d1-80b4-00c04fd430c8", "www.example.com"),
    ).toBe("2ed6657d-e927-568b-95e1-2665a8aea6a2");
  });

  it("keeps a ticket state's ID as every stored one has it", () => {
    expect(
      ticketStateId(
        "github",
        "acme/widgets",
        "4",
        "completed",
        "2026-11-02T09:00:00Z",
      ),
    ).toBe("04dbea0c-1a46-58f2-bedb-49f7cfd2e744");
  });

  it("gives a pull request's state one ID for its repository, pull request, state, and time, and another when any differs", () => {
    const id = pullStateId("acme/app", 31, "ready", "2026-11-02T09:00:00Z");
    expect(
      pullStateId("acme/app", 31, "ready", "2026-11-02T09:00:00.000Z"),
    ).toBe(id);
    for (const other of [
      pullStateId("acme/other", 31, "ready", "2026-11-02T09:00:00Z"),
      pullStateId("acme/app", 32, "ready", "2026-11-02T09:00:00Z"),
      pullStateId("acme/app", 31, "draft", "2026-11-02T09:00:00Z"),
      pullStateId("acme/app", 31, "ready", "2026-11-02T09:00:01Z"),
    ])
      expect(other).not.toBe(id);
  });

  it("gives a CI attempt one ID for its repository, run, and attempt, and another when any differs", () => {
    const id = ciRunId("acme/app", 9001, 1);
    expect(ciRunId("acme/app", 9001, 1)).toBe(id);
    for (const other of [
      ciRunId("acme/other", 9001, 1),
      ciRunId("acme/app", 9002, 1),
      ciRunId("acme/app", 9001, 2),
    ])
      expect(other).not.toBe(id);
  });

  it("gives a move to Ready one ID for its ticket's home, key, and time, whichever repository sends it", () => {
    const at = "2026-11-02T09:00:00Z";
    const id = readyId("acme/app", "12", at);
    expect(readyId("acme/api", "acme/app#12", at)).toBe(id);
    expect(readyId("acme/app", "12", "2026-11-02T09:00:00.000Z")).toBe(id);
    for (const other of [
      readyId("acme/api", "12", at),
      readyId("acme/app", "13", at),
      readyId("acme/app", "12", "2026-11-02T09:00:01Z"),
    ])
      expect(other).not.toBe(id);
  });

  it("reads a ticket's home from its repository and key", () => {
    expect(homeOf("acme/api", "acme/app#12")).toEqual({
      repo: "acme/app",
      ticket: "12",
    });
    expect(homeOf("acme/api", "PROJ-12")).toEqual({
      repo: "acme/api",
      ticket: "PROJ-12",
    });
  });
});

describe("a ticket state's event", () => {
  const idsOf = (
    states: {
      key: string;
      state: "open" | "completed" | "not planned";
      at: string;
    }[],
    repo = "acme/widgets",
  ) =>
    stateEvents(states, {
      type: "github",
      repo,
      home: () => "acme/widgets",
      ids: { ticketStateId, readyId },
    }).map((e) => e.id);
  const one = {
    key: "4",
    state: "completed" as const,
    at: "2026-11-02T09:00:00Z",
  };

  it("has one ID for its ticket's home, state, and start, whichever repository sends it", () => {
    const [id] = idsOf([one]);
    expect(idsOf([{ ...one, at: "2026-11-02T09:00:00.000Z" }])).toEqual([id]);
    expect(idsOf([one], "acme/other")).toEqual([id]);
  });

  it("has another ID when the ticket, state, or start differs", () => {
    const [id] = idsOf([one]);
    expect(idsOf([{ ...one, key: "5" }])[0]).not.toBe(id);
    expect(idsOf([{ ...one, state: "not planned" }])[0]).not.toBe(id);
    expect(idsOf([{ ...one, at: "2026-11-02T09:00:01Z" }])[0]).not.toBe(id);
  });
});
