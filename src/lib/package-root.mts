// Where Lunamill's own files are: its `package.json`, and the skills,
// agents, rules, and docs `lunamill sync` copies. Run from source, they are
// in the folder above. A single file, built by `scripts/build-binary.mts`,
// holds them, and writes them once into the cache, so the rest of the code
// reads them as files either way.
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { homedir, tmpdir, userInfo } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { cacheRoot } from "./cache.mts";

/** Each packaged file's text, by its path from the package's folder. */
export type Files = Record<string, string>;

let embedded: Files | null = null;
let root: string | undefined;

/** Hands over the files a single file holds. Its entry calls this before
 * it loads anything that reads one. */
export function embed(files: Files): void {
  embedded = files;
  root = undefined;
}

/** Whether this code runs inside a single file: Bun gives every module in
 * one an address under `$bunfs`. */
export function isSingleFile(url: string = import.meta.url): boolean {
  return url.startsWith("file:///$bunfs/");
}

/** The files could not be written anywhere. Its message is the line to
 * print. */
export class PackageFault extends Error {}

type Where = { cache: string; tmp: string; uid: number | string; pid: number };

/** Writes `files` into `dir` whole: into a folder of its own, moved into
 * place, so a command that starts meanwhile never reads half of them. */
function writeInto(dir: string, files: Files, pid: number): void {
  if (existsSync(join(dir, "package.json"))) return;
  const staging = `${dir}.${pid}`;
  rmSync(staging, { recursive: true, force: true });
  mkdirSync(staging, { recursive: true, mode: 0o700 });
  try {
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(dirname(join(staging, path)), { recursive: true });
      writeFileSync(join(staging, path), text);
    }
    // A folder with no package.json in it was cut short, and would refuse
    // the move. A whole one is another command's, which may be reading it.
    if (!existsSync(join(dir, "package.json")))
      rmSync(dir, { recursive: true, force: true });
    try {
      renameSync(staging, dir);
    } catch (e) {
      // Another command put it there first.
      if (!existsSync(join(dir, "package.json"))) throw e;
    }
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }
}

/** The folder `files` are unpacked in, writing them the first time:
 * `versions/VERSION/package` in the cache, or a folder of the user's own
 * under the temporary folder where the cache cannot be written. */
export function unpacked(files: Files, where: Where): string {
  const { version } = JSON.parse(files["package.json"]!) as {
    version: string;
  };
  const first = join(where.cache, "versions", version, "package");
  let why: unknown;
  try {
    writeInto(first, files, where.pid);
    return first;
  } catch (e) {
    why = e;
  }
  const second = join(where.tmp, `lunamill-${version}-package-${where.uid}`);
  try {
    writeInto(second, files, where.pid);
    // Anyone can make a folder of this name there first, so only one that
    // is this user's alone is read.
    const found = lstatSync(second);
    const me = process.getuid?.();
    const mine = me === undefined || found.uid === me;
    if (found.isDirectory() && mine && (found.mode & 0o022) === 0)
      return second;
  } catch {
    // The first folder's reason is the one to give.
  }
  const reason = why instanceof Error ? why.message : String(why);
  throw new PackageFault(
    `✗ Lunamill could not write its files to ${first}: ${reason}. Set XDG_CACHE_HOME to a folder it can write.`,
  );
}

/** The package's own folder. Throws a `PackageFault` where a single file
 * cannot write its files. */
export function packageRoot(): string {
  if (root !== undefined) return root;
  root = embedded
    ? unpacked(embedded, {
        cache: cacheRoot(process.env, homedir()),
        tmp: tmpdir(),
        uid: process.getuid?.() ?? userInfo().username,
        pid: process.pid,
      })
    : join(dirname(fileURLToPath(import.meta.url)), "..", "..");
  return root;
}

/** The version in the package's own `package.json`, read without writing
 * anything. */
export function packageVersion(): string {
  const text =
    embedded?.["package.json"] ??
    readFileSync(join(packageRoot(), "package.json"), "utf8");
  return (JSON.parse(text) as { version: string }).version;
}

/** The command that runs this copy of Lunamill again: the single file
 * itself, or Node and the launcher beside the source. */
export function selfCommand(
  single: boolean = isSingleFile(),
  exec: string = process.execPath,
  pkg?: string,
): string[] {
  return single
    ? [exec]
    : [exec, join(pkg ?? packageRoot(), "bin", "lunamill.js")];
}
