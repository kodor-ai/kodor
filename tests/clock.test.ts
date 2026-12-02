import { describe, expect, it } from "vitest";
import { parseClock } from "../src/lib/clock.mts";

const START = "2026-11-22T12:00:00Z";

describe("the cost clock's file", () => {
  it("reads the ticket's key", () => {
    expect(
      parseClock(JSON.stringify({ issue: "PROJ-12", start: START })),
    ).toEqual({ issue: "PROJ-12", start: START });
  });

  it("reads a clock written before tickets had keys, its number as the key", () => {
    expect(parseClock(JSON.stringify({ issue: 12, start: START }))).toEqual({
      issue: "12",
      start: START,
    });
  });

  it("reads a clock on no ticket", () => {
    expect(parseClock(JSON.stringify({ issue: null, start: START }))).toEqual({
      issue: null,
      start: START,
    });
  });

  it("reads the pull request and the stage it holds, and neither from a clock written before it held them", () => {
    expect(
      parseClock(
        JSON.stringify({ issue: "12", pr: 34, stage: "answer", start: START }),
      ),
    ).toEqual({ issue: "12", pr: 34, stage: "answer", start: START });
    expect(parseClock(JSON.stringify({ issue: "12", start: START }))).toEqual({
      issue: "12",
      start: START,
    });
  });

  it("reads where the next cost note measures from, and none when it is no time", () => {
    expect(
      parseClock(
        JSON.stringify({ issue: "12", start: START, costFrom: START }),
      ),
    ).toEqual({ issue: "12", start: START, costFrom: START });
    expect(
      parseClock(
        JSON.stringify({ issue: "12", start: START, costFrom: "soon" }),
      ),
    ).toEqual({ issue: "12", start: START });
  });

  it.each([
    ["a start that is no time", JSON.stringify({ issue: "12", start: "soon" })],
    ["a ticket that is neither", JSON.stringify({ issue: [12], start: START })],
    ["text that is not JSON", "{"],
  ])("is null for %s", (_what, text) => {
    expect(parseClock(text)).toBeNull();
  });
});
