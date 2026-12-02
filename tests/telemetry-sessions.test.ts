import { existsSync, mkdtempSync, rmSync, utimesSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { recordsDir, withLock } from "../src/telemetry/sessions.mts";

let dir: string;
let env: Record<string, string | undefined>;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "sessions-"));
  env = { LUNAMILL_TELEMETRY_SPOOL: join(dir, "spool") };
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const lockOf = (session: string) => join(recordsDir(env), `${session}.lock`);

describe("a session's lock", () => {
  it("makes a second closer wait until the first lets go", async () => {
    const order: string[] = [];
    let release = () => {};
    const first = withLock(env, "s1", async () => {
      order.push("first in");
      await new Promise<void>((r) => (release = r));
      order.push("first out");
    });
    const second = withLock(env, "s1", () => order.push("second in"), {
      waitMs: 5000,
    });
    release();
    await Promise.all([first, second]);

    expect(order).toEqual(["first in", "first out", "second in"]);
    expect(existsSync(lockOf("s1"))).toBe(false);
  });

  it("returns null, and runs nothing, when the lock is not let go in time", async () => {
    let ran = false;
    let release = () => {};
    const first = withLock(
      env,
      "s1",
      () => new Promise<void>((r) => (release = r)),
    );

    expect(await withLock(env, "s1", () => (ran = true))).toBeNull();
    expect(ran).toBe(false);
    expect(existsSync(lockOf("s1"))).toBe(true);

    release();
    await first;
  });

  it("holds one session's lock without holding another's", async () => {
    let release = () => {};
    const first = withLock(
      env,
      "s1",
      () => new Promise<void>((r) => (release = r)),
    );

    expect(await withLock(env, "s2", () => "ran")).toBe("ran");

    release();
    await first;
  });

  it("takes over a lock a closer left over 10 minutes ago, and leaves a newer one", async () => {
    let release = () => {};
    const dead = withLock(
      env,
      "s1",
      () => new Promise<void>((r) => (release = r)),
    );
    const age = (minutes: number) => {
      const t = (Date.now() - minutes * 60_000) / 1000;
      utimesSync(lockOf("s1"), t, t);
    };

    age(9);
    expect(await withLock(env, "s1", () => "ran")).toBeNull();
    age(11);
    expect(await withLock(env, "s1", () => "ran")).toBe("ran");

    release();
    await dead;
  });
});
