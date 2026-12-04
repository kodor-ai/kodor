// What the launchers do with the copy `chooseEntry` picked: download it,
// run it to its end, and exit as it did.
import { mkdtempSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { carryOut, commandFor, liveDownload, run } from "../bin/carry.js";

const FILE = "/home/sam/.cache/lunamill/versions/0.2.0/lunamill";
const download = {
  version: "0.2.0",
  dir: "/home/sam/.cache/lunamill/versions/0.2.0",
  entry: FILE,
};

describe("commandFor", () => {
  it("runs a version's single file with the same arguments, and tells it the machine's version", () => {
    expect(
      commandFor({ file: FILE }, ["status", "--watch"], { A: "1" }, "0.3.0"),
    ).toMatchObject({
      command: FILE,
      args: ["status", "--watch"],
      env: { A: "1", LUNAMILL_INSTALLED_VERSION: "0.3.0" },
    });
  });

  it("keeps the machine's version a launcher before it handed over", () => {
    expect(
      commandFor(
        { file: FILE },
        [],
        { LUNAMILL_INSTALLED_VERSION: "0.1.0" },
        "0.3.0",
      ).env,
    ).toEqual({ LUNAMILL_INSTALLED_VERSION: "0.1.0" });
  });

  it("runs the file a download puts in place", () => {
    expect(commandFor({ download }, ["doctor"], {}, "0.3.0").command).toBe(
      FILE,
    );
  });

  it("runs a checkout's source on Node, and says Node is needed where it is missing", () => {
    expect(
      commandFor(
        { source: "/code/lunamill/src/cli.mts", by: "LUNAMILL_SOURCE" },
        ["doctor"],
        { A: "1" },
        "0.3.0",
      ),
    ).toEqual({
      command: "node",
      args: ["/code/lunamill/src/cli.mts", "doctor"],
      env: { A: "1" },
      missing:
        "✗ LUNAMILL_SOURCE runs Lunamill's source, which needs Node 22.18 or later.",
    });
  });

  it("names Lunamill's own repository as what needs Node, where nothing named the source", () => {
    expect(
      commandFor({ source: "/code/lunamill/src/cli.mts" }, [], {}, "0.3.0")
        .missing,
    ).toBe(
      "✗ Lunamill's own repository runs Lunamill's source, which needs Node 22.18 or later.",
    );
  });
});

describe("carryOut", () => {
  function carry(
    choice: Parameters<typeof carryOut>[0],
    o: { why?: string | null; result?: number | "missing" | Error } = {},
  ) {
    const calls: string[] = [];
    const code = carryOut(choice, ["status"], {
      env: {},
      installed: "0.3.0",
      report: (line: string, kind?: string) =>
        void calls.push(`${kind ?? "fault"}: ${line}`),
      download: async (d: { version: string }) => {
        calls.push(`download ${d.version}`);
        return o.why ?? null;
      },
      run: async (command: string, args: string[]) => {
        calls.push(`run ${command} ${args.join(" ")}`);
        return o.result ?? 0;
      },
    });
    return code.then((c) => ({ code: c, calls }));
  }

  it("prints a fault and exits 1, running nothing", async () => {
    expect(await carry({ fault: "✗ No." })).toEqual({
      code: 1,
      calls: ["fault: ✗ No."],
    });
  });

  it("says it is downloading, on a dim line, then downloads, then runs the file", async () => {
    expect(await carry({ download })).toEqual({
      code: 0,
      calls: [
        "note: Downloading Lunamill 0.2.0, which this repository names. This happens once.",
        "download 0.2.0",
        `run ${FILE} status`,
      ],
    });
  });

  it("prints why a download failed and exits 1, running nothing", async () => {
    const { code, calls } = await carry({ download }, { why: "✗ Not there." });

    expect(code).toBe(1);
    expect(calls.at(-1)).toBe("fault: ✗ Not there.");
    expect(calls.some((c) => c.startsWith("run"))).toBe(false);
  });

  it("exits as the copy it ran did", async () => {
    expect((await carry({ file: FILE }, { result: 143 })).code).toBe(143);
  });

  it("says Node is needed when LUNAMILL_SOURCE names a checkout and there is no node", async () => {
    expect(
      await carry(
        { source: "/code/lunamill/src/cli.mts", by: "LUNAMILL_SOURCE" },
        { result: "missing" },
      ),
    ).toEqual({
      code: 1,
      calls: [
        "run node /code/lunamill/src/cli.mts status",
        "fault: ✗ LUNAMILL_SOURCE runs Lunamill's source, which needs Node 22.18 or later.",
      ],
    });
  });

  it("says why a file could not be run", async () => {
    const { code, calls } = await carry(
      { file: FILE },
      { result: new Error("EACCES") },
    );

    expect(code).toBe(1);
    expect(calls.at(-1)).toBe(`fault: ✗ ${FILE} could not be run: EACCES`);
  });
});

describe("run", () => {
  const node = process.execPath;

  it("gives the command's own exit code", async () => {
    expect(await run(node, ["-e", "process.exit(3)"], process.env)).toBe(3);
  });

  it("gives 128 plus the signal's number when a signal ended it", async () => {
    expect(
      await run(
        node,
        ["-e", "process.kill(process.pid, 'SIGTERM')"],
        process.env,
      ),
    ).toBe(143);
  });

  it("hands the command its arguments and environment", async () => {
    expect(
      await run(node, ["-e", "process.exit(Number(process.env.CODE) + 1)"], {
        ...process.env,
        CODE: "6",
      }),
    ).toBe(7);
  });

  it("is missing when there is no such command", async () => {
    expect(await run("/no/such/lunamill", [], process.env)).toBe("missing");
  });

  it("gives the error, not missing, for a file that is there and cannot be run", async () => {
    const dir = mkdtempSync(join(tmpdir(), "lunamill-carry-"));
    try {
      writeFileSync(join(dir, "lunamill"), "#!/bin/sh\n", { mode: 0o644 });

      expect(await run(join(dir, "lunamill"), [], process.env)).toMatchObject({
        code: "EACCES",
      });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("leaves no signal handler behind", async () => {
    const before = process.listenerCount("SIGTERM");
    await run(node, ["-e", ""], process.env);
    expect(process.listenerCount("SIGTERM")).toBe(before);
  });
});

describe("liveDownload", () => {
  let dir = "";
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "lunamill-carry-"));
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  it("hashes with SHA-256", () => {
    expect(liveDownload().sha256(new TextEncoder().encode("abc"))).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
  });

  it("writes a file that can be run, in a folder it makes, and moves it into place", () => {
    const d = liveDownload();
    d.mkdir(join(dir, "a", "b"));
    d.write(join(dir, "a", "b", "file"), new Uint8Array([1]));
    d.rename(join(dir, "a", "b", "file"), join(dir, "a", "b", "lunamill"));

    expect(d.exists(join(dir, "a", "b", "file"))).toBe(false);
    expect(statSync(join(dir, "a", "b", "lunamill")).mode & 0o111).toBe(0o111);
  });

  it("removes a file, and does not mind one that is gone", () => {
    const d = liveDownload();
    d.write(join(dir, "file"), new Uint8Array([1]));
    d.remove(join(dir, "file"));
    d.remove(join(dir, "file"));

    expect(d.exists(join(dir, "file"))).toBe(false);
  });
});
