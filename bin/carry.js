// Carries out what `chooseEntry` in launch.js decides, for both launchers:
// prints a fault, downloads a version's single file, and runs that file, or
// a checkout's source on Node, to its end. Plain JavaScript, as launch.js
// is, with the machine behind `deps` where a test stands in for it.
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { styleText } from "node:util";
import {
  colorFor,
  downloadRelease,
  exitCodeOf,
  releaseExists,
} from "./launch.js";

const MINUTE = 60_000;

/** Prints a line on standard error, dim for a note and with a red mark for
 * a fault, as `src/lib/output.mts` would: a launcher loads nothing of it. */
export function report(line, kind) {
  const on = colorFor(process.stderr, process.env);
  const color = (look, text) =>
    on ? styleText(look, text, { validateStream: false }) : text;
  console.error(
    kind === "note"
      ? color("dim", line)
      : line.replace(/^✗/, (mark) => color("red", mark)),
  );
}

/** Prints a line on standard output: the version, and nothing else. */
export function print(line) {
  console.log(line);
}

/** A file's text, or null when it cannot be read. */
export function read(path) {
  try {
    return readFileSync(path, "utf8");
  } catch {
    return null;
  }
}

/** The package name a manifest declares, or null when there is none. */
export function readName(manifest) {
  try {
    return JSON.parse(readFileSync(manifest, "utf8")).name ?? null;
  } catch {
    return null;
  }
}

/**
 * What to run for a choice that is not this copy itself, and the line to
 * print when the command is not on the machine.
 *
 * @param {{ source: string, by?: string } | { file: string }
 *   | { download: { entry: string } }} choice
 * @param {string[]} argv
 * @param {Record<string, string | undefined>} env
 * @param {string} installed The version of the copy on the machine.
 */
export function commandFor(choice, argv, env, installed) {
  if ("source" in choice)
    return {
      command: "node",
      args: [choice.source, ...argv],
      env,
      missing: `✗ ${choice.by ?? "Lunamill's own repository"} runs Lunamill's source, which needs Node 22.18 or later.`,
    };
  const file = "file" in choice ? choice.file : choice.download.entry;
  return {
    command: file,
    args: argv,
    // The version it hands over to says what the machine's own copy is.
    env: {
      ...env,
      LUNAMILL_INSTALLED_VERSION: env.LUNAMILL_INSTALLED_VERSION || installed,
    },
    missing: `✗ ${file} is gone. Run the command again.`,
  };
}

/** Runs a command to its end with this terminal, and gives what to exit
 * with, or "missing" when there is no such command. */
export function run(command, args, env) {
  return new Promise((done) => {
    const child = spawn(command, args, { stdio: "inherit", env });
    // The terminal interrupts both, and this one waits for the copy it ran.
    const wait = () => {};
    const pass = (signal) => () => child.kill(signal);
    const term = pass("SIGTERM");
    const hup = pass("SIGHUP");
    process.on("SIGINT", wait).on("SIGTERM", term).on("SIGHUP", hup);
    const end = (result) => {
      process.off("SIGINT", wait).off("SIGTERM", term).off("SIGHUP", hup);
      done(result);
    };
    child.on("error", (e) => end(e.code === "ENOENT" ? "missing" : e));
    child.on("exit", (code, signal) => end(exitCodeOf(code, signal)));
  });
}

/** What `downloadRelease` needs of this machine and the network. */
export function liveDownload() {
  const get = (url, ms) =>
    fetch(url, {
      headers: { "user-agent": "lunamill" },
      signal: AbortSignal.timeout(ms),
    });
  return {
    pid: process.pid,
    platform: process.platform,
    arch: process.arch,
    fetch: (url) => get(url, 10 * MINUTE),
    sha256: (bytes) => createHash("sha256").update(bytes).digest("hex"),
    releaseExists: (version) =>
      releaseExists(version, (url) => get(url, MINUTE / 2)),
    mkdir: (path) => mkdirSync(path, { recursive: true }),
    write: (path, bytes) => writeFileSync(path, bytes, { mode: 0o755 }),
    rename: renameSync,
    remove: (path) => rmSync(path, { force: true }),
    exists: existsSync,
  };
}

/**
 * Carries out a choice that is not this copy itself, and gives what to exit
 * with.
 *
 * @param {Parameters<typeof commandFor>[0] | { fault: string }} choice
 * @param {string[]} argv
 * @param {{
 *   env: Record<string, string | undefined>,
 *   installed: string,
 *   report?: typeof report,
 *   download?: (download: { version: string, dir: string, entry: string }) => Promise<string | null>,
 *   run?: typeof run,
 * }} o
 * @returns {Promise<number>}
 */
export async function carryOut(choice, argv, o) {
  const say = o.report ?? report;
  if ("fault" in choice) {
    say(choice.fault);
    return 1;
  }
  if ("download" in choice) {
    say(
      `Downloading Lunamill ${choice.download.version}, which this repository names. This happens once.`,
      "note",
    );
    const why = await (
      o.download ?? ((d) => downloadRelease(d, liveDownload()))
    )(choice.download);
    if (why !== null) {
      say(why);
      return 1;
    }
  }
  const { command, args, env, missing } = commandFor(
    choice,
    argv,
    o.env,
    o.installed,
  );
  const result = await (o.run ?? run)(command, args, env);
  if (typeof result === "number") return result;
  say(
    result === "missing"
      ? missing
      : `✗ ${command} could not be run: ${result.message}`,
  );
  return 1;
}
