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
const argv = process.argv.slice(2);

if (argv[0] === "--version") {
  print(packageVersion());
} else {
  const choice = chooseEntry({
    cwd: process.cwd(),
    name: NAME,
    version: packageVersion(),
    cache: cacheRoot(process.env, homedir()),
    env: process.env,
    command: argv[0],
    exists: existsSync,
    readName,
    read,
  });
  if ("self" in choice) {
    let fault: string | null = null;
    try {
      packageRoot();
    } catch (e) {
      if (!(e instanceof PackageFault)) throw e;
      fault = e.message;
    }
    if (fault === null) await import("./cli.mts");
    else {
      report(fault);
      process.exitCode = 1;
    }
  } else {
    process.exitCode = await carryOut(choice, argv, {
      env: process.env,
      installed: packageVersion(),
    });
  }
}
