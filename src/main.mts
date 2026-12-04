// The `lunamill` command a person installs: the entry of the single file
// `scripts/build-binary.mts` builds, which carries out what `chooseEntry`
// in bin/launch.js decides. It runs itself in this process, another
// version from that version's own file, and a checkout's source on Node.
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { carryOut, print, read, readName, report } from "../bin/carry.js";
import { cacheRoot, chooseEntry } from "../bin/launch.js";
import {
  PackageFault,
  packageRoot,
  packageVersion,
} from "./lib/package-root.mts";

const NAME = "@lunamill-ai/lunamill";

type Choice = ReturnType<typeof chooseEntry>;

export type MainDeps = {
  /** This copy's own version. */
  version: () => string;
  choose: (command: string | undefined) => Choice;
  /** Writes this copy's files where its commands read them. */
  unpack: () => unknown;
  /** Runs the command in this process. */
  cli: () => Promise<unknown>;
  carry: (
    choice: Exclude<Choice, { self: true }>,
    argv: string[],
    installed: string,
  ) => Promise<number>;
  print: (text: string) => void;
  report: (line: string) => void;
};

/** Gives what to exit with, or null where the command, run in this
 * process, says. */
export async function main(
  argv: string[],
  d: MainDeps,
): Promise<number | null> {
  if (argv[0] === "--version") {
    d.print(d.version());
    return 0;
  }
  const choice = d.choose(argv[0]);
  if (!("self" in choice)) return d.carry(choice, argv, d.version());
  try {
    d.unpack();
  } catch (e) {
    if (!(e instanceof PackageFault)) throw e;
    d.report(e.message);
    return 1;
  }
  await d.cli();
  return null;
}

/** The entry, with the process's own arguments and environment. */
export async function start(): Promise<void> {
  const code = await main(process.argv.slice(2), {
    version: packageVersion,
    choose: (command) =>
      chooseEntry({
        cwd: process.cwd(),
        name: NAME,
        version: packageVersion(),
        cache: cacheRoot(process.env, homedir()),
        env: process.env,
        command,
        exists: existsSync,
        readName,
        read,
      }),
    unpack: packageRoot,
    cli: () => import("./cli.mts"),
    carry: (choice, argv, installed) =>
      carryOut(choice, argv, { env: process.env, installed }),
    print,
    report,
  });
  if (code !== null) process.exitCode = code;
}
