#!/usr/bin/env node
// The `lunamill` command in a checkout of Lunamill, under Node: plain
// JavaScript, which only carries out what `chooseEntry` in launch.js
// decides, as `src/main.mts` does in the single file a person installs. It
// runs a checkout's source in this process, and the version another
// repository names from that version's single file.
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { carryOut, print, read, readName } from "./carry.js";
import { cacheRoot, chooseEntry } from "./launch.js";

const here = dirname(dirname(fileURLToPath(import.meta.url)));
const manifest = JSON.parse(readFileSync(join(here, "package.json"), "utf8"));
const argv = process.argv.slice(2);

if (argv[0] === "--version") {
  print(manifest.version);
} else {
  const choice = chooseEntry({
    cwd: process.cwd(),
    name: manifest.name,
    version: manifest.version,
    cache: cacheRoot(process.env, homedir()),
    env: process.env,
    command: argv[0],
    exists: existsSync,
    readName,
    read,
  });
  if ("self" in choice || "source" in choice)
    await import(
      pathToFileURL(
        "source" in choice ? choice.source : join(here, "src", "cli.mts"),
      ).href
    );
  else
    process.exitCode = await carryOut(choice, argv, {
      env: process.env,
      installed: manifest.version,
    });
}
