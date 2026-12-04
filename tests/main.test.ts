// The single file's entry, src/main.mts: what it does with the launcher's
// choice. The choice itself is bin/launch.js's, and carrying another copy
// out is bin/carry.js's, each with tests of its own.
import { describe, expect, it } from "vitest";
import { PackageFault } from "../src/lib/package-root.mts";
import { main, type MainDeps } from "../src/main.mts";

function entry(over: Partial<MainDeps> = {}) {
  const did: string[] = [];
  const carried: { choice: unknown; argv: string[]; installed: string }[] = [];
  const deps: MainDeps = {
    version: () => "0.3.0",
    choose: (command) => {
      did.push(`choose ${command}`);
      return { self: true };
    },
    unpack: () => void did.push("unpack"),
    cli: async () => void did.push("cli"),
    carry: async (choice, argv, installed) => {
      carried.push({ choice, argv, installed });
      return 0;
    },
    print: (text) => void did.push(`print ${text}`),
    report: (line) => void did.push(`report ${line}`),
    ...over,
  };
  return { deps, did, carried };
}

describe("the single file's entry", () => {
  it("prints its own version for --version and nothing else, whatever a repository names", async () => {
    const { deps, did } = entry();
    expect(await main(["--version"], deps)).toBe(0);
    expect(did).toEqual(["print 0.3.0"]);
  });

  it("takes --version for the flag only as the first argument", async () => {
    const { deps, did } = entry();
    await main(["status", "--version"], deps);
    expect(did).toEqual(["choose status", "unpack", "cli"]);
  });

  it("runs the command in this process when the choice is itself, once its files are written, and leaves the exit to the command", async () => {
    const { deps, did } = entry();
    expect(await main(["doctor"], deps)).toBeNull();
    expect(did).toEqual(["choose doctor", "unpack", "cli"]);
  });

  it("prints why its files could not be written, exits 1, and runs no command", async () => {
    const { deps, did } = entry({
      unpack: () => {
        throw new PackageFault("✗ Lunamill could not write its files.");
      },
    });
    expect(await main(["doctor"], deps)).toBe(1);
    expect(did).toEqual([
      "choose doctor",
      "report ✗ Lunamill could not write its files.",
    ]);
  });

  it("lets any other error through, as the defect it is", async () => {
    const { deps } = entry({
      unpack: () => {
        throw new TypeError("not that fault");
      },
    });
    await expect(main(["doctor"], deps)).rejects.toThrow("not that fault");
  });

  it("hands any other choice on with the arguments and its own version, and exits as that copy did", async () => {
    const choice = { file: "/cache/versions/0.2.0/lunamill" };
    const { deps, did, carried } = entry({
      choose: () => choice,
      carry: async (c, argv, installed) => {
        carried.push({ choice: c, argv, installed });
        return 3;
      },
    });
    expect(await main(["status", "--watch"], deps)).toBe(3);
    expect(carried).toEqual([
      { choice, argv: ["status", "--watch"], installed: "0.3.0" },
    ]);
    expect(did).toEqual([]);
  });
});
