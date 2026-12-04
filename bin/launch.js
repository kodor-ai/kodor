// Which copy of lunamill the `lunamill` command runs, and how a version is
// downloaded. Plain JavaScript, shared by the two launchers, `lunamill.js`
// beside it under Node and `src/main.mts` in a single file, and free of the
// file system and the network, which `deps` stands in for, so it can be
// tested alone. In order:
//
//   1. The source of the checkout LUNAMILL_SOURCE names, in any folder.
//   2. The source in the repository it was run from: the first folder at or
//      above `cwd` that has `.git`, when it is this package's own repository,
//      its `package.json` carrying this package's name. So a git worktree
//      runs its own copy, where LUNAMILL_SOURCE is not set.
//   3. The version that repository names, in `version:` of its
//      `.lunamill/config.lock`, or of `.claude/lunamill.lock`, where
//      releases before 0.2.0 kept it, or LUNAMILL_VERSION when that is set: this
//      copy when it is that version, and otherwise that version's single
//      file in the cache, which the caller downloads the first time.
//   4. Itself, where no version is named: a repository not set up yet,
//      outside any repository, as in the poller's image, and for `update`,
//      the command that changes the version a repository names.

import { dirname, join } from "node:path";

const RELEASE = /^\d+\.\d+\.\d+$/;
const DOWNLOADS = "https://github.com/lunamill-ai/lunamill/releases/download";
const RELEASES =
  "https://api.github.com/repos/lunamill-ai/lunamill/releases/tags";
/** The systems and processors a release holds a file for, as Node names
 * them. */
const BUILT = { darwin: ["arm64", "x64"], linux: ["arm64", "x64"] };

/**
 * @param {{
 *   cwd: string,
 *   name: string,
 *   version: string,
 *   cache: string,
 *   env: Record<string, string | undefined>,
 *   command: string | undefined,
 *   exists: (path: string) => boolean,
 *   readName: (manifest: string) => string | null,
 *   read: (path: string) => string | null,
 * }} deps
 * @returns {{ source: string, by?: "LUNAMILL_SOURCE" }
 *   | { self: true }
 *   | { file: string }
 *   | { download: { version: string, dir: string, entry: string } }
 *   | { fault: string }}
 *   `source` is a checkout's `src/cli.mts`, which Node runs, and `file` a
 *   version's single file.
 */
export function chooseEntry(deps) {
  const { cwd, name, exists, readName } = deps;
  const checkout = (dir) => {
    const cli = join(dir, "src", "cli.mts");
    return exists(cli) && readName(join(dir, "package.json")) === name
      ? cli
      : null;
  };

  const named = deps.env.LUNAMILL_SOURCE;
  if (named) {
    const cli = checkout(named);
    return cli
      ? { source: cli, by: "LUNAMILL_SOURCE" }
      : {
          fault: `✗ LUNAMILL_SOURCE is ${named}, which is not a checkout of Lunamill. Point it at one, or unset it.`,
        };
  }

  const root = repositoryRoot(cwd, exists);
  const own = root && checkout(root);
  if (own) return { source: own };

  const locked =
    deps.command === "update" || !root ? null : lockVersion(root, deps.read);
  const wanted = deps.env.LUNAMILL_VERSION || locked?.version;
  if (!wanted || wanted === deps.version) return { self: true };
  if (!RELEASE.test(wanted))
    return {
      fault: `✗ ${locked?.file ?? "LUNAMILL_VERSION"} names Lunamill ${wanted}, which is not a release. Run: lunamill update`,
    };

  const dir = join(deps.cache, "versions", wanted);
  const entry = join(dir, "lunamill");
  return exists(entry)
    ? { file: entry }
    : { download: { version: wanted, dir, entry } };
}

/** The version a repository's lock names, and the lock, or null when it
 * has no lock or the lock names none. Read with a pattern, since the
 * launcher loads no package to parse YAML with. */
function lockVersion(root, read) {
  for (const file of [".lunamill/config.lock", ".claude/lunamill.lock"]) {
    const text = read(join(root, file));
    if (text === null) continue;
    const version = text.match(/^version: *(\S+) *$/m)?.[1];
    return version ? { file, version } : null;
  }
  return null;
}

/** Where lunamill keeps what it downloads: each version of itself, and
 * each commit of a preset. `src/lib/cache.mts` gives the same folder. */
export function cacheRoot(env, home) {
  return join(env.XDG_CACHE_HOME || join(home, ".cache"), "lunamill");
}

/** Whether the code host has a release of `version`. Asked without a
 * sign-in, and it throws when the answer is neither yes nor no.
 *
 * @param {string} version
 * @param {(url: string, init?: object) => Promise<{ ok: boolean, status: number }>} fetch
 */
export async function releaseExists(version, fetch) {
  const answer = await fetch(`${RELEASES}/v${version}`, {
    headers: { "user-agent": "lunamill" },
  });
  if (answer.ok) return true;
  if (answer.status === 404) return false;
  throw new Error(`api.github.com answered ${answer.status}`);
}

/**
 * Downloads one version's single file from its release into the cache,
 * checks it against the release's SHA256SUMS, and only then moves it into
 * place whole, so two commands that start at once never run a file that is
 * half written or unchecked. Returns null, or the line that says why not.
 *
 * It is written beside where it goes, not as a folder moved into place: the
 * version's own files may already be unpacked under `dir`.
 *
 * @param {{ version: string, dir: string, entry: string }} download
 * @param {{
 *   pid: number,
 *   platform: string,
 *   arch: string,
 *   fetch: (url: string) => Promise<{
 *     ok: boolean,
 *     status: number,
 *     arrayBuffer: () => Promise<ArrayBuffer>,
 *     text: () => Promise<string>,
 *   }>,
 *   sha256: (bytes: Uint8Array) => string,
 *   releaseExists: (version: string) => Promise<boolean>,
 *   mkdir: (path: string) => void,
 *   write: (path: string, bytes: Uint8Array) => void,
 *   rename: (from: string, to: string) => void,
 *   remove: (path: string) => void,
 *   exists: (path: string) => boolean,
 * }} deps
 * @returns {Promise<string | null>}
 */
export async function downloadRelease(download, deps) {
  const { version, dir, entry } = download;
  const notDownloaded = (why) =>
    `✗ This repository names Lunamill ${version}, and it could not be downloaded: ${why}`;
  if (!BUILT[deps.platform]?.includes(deps.arch))
    return notDownloaded(
      `Lunamill has no build for ${deps.platform} on ${deps.arch}`,
    );
  const name = `lunamill-${deps.platform}-${deps.arch}`;
  const base = `${DOWNLOADS}/v${version}`;
  const answered = (status) => `${new URL(base).host} answered ${status}`;

  let bytes;
  let sums;
  try {
    const file = await deps.fetch(`${base}/${name}`);
    if (file.status === 404) {
      let released;
      try {
        released = await deps.releaseExists(version);
      } catch {
        return notDownloaded(answered(404));
      }
      return released
        ? `✗ This repository names Lunamill ${version}, from before Lunamill shipped as one file. Run: lunamill update`
        : `✗ This repository names Lunamill ${version}, which is not released. Run: lunamill update`;
    }
    if (!file.ok) return notDownloaded(answered(file.status));
    bytes = new Uint8Array(await file.arrayBuffer());
    const list = await deps.fetch(`${base}/SHA256SUMS`);
    if (!list.ok) return notDownloaded(answered(list.status));
    sums = await list.text();
  } catch (e) {
    // fetch's own message is "fetch failed", and its cause says why.
    return notDownloaded(e?.cause?.message ?? e?.message ?? String(e));
  }

  const listed = sums
    .split("\n")
    .map((line) => /^(\S+) [ *](\S+)$/.exec(line))
    .find((m) => m?.[2] === name)?.[1];
  if (!listed || deps.sha256(bytes) !== listed)
    return `✗ Lunamill ${version}'s download did not match its checksum, and was not run. Run the command again.`;

  const staging = `${entry}.${deps.pid}`;
  deps.mkdir(dir);
  try {
    deps.write(staging, bytes);
    deps.rename(staging, entry);
  } catch (e) {
    deps.remove(staging);
    // Another command put it there first.
    if (!deps.exists(entry)) return notDownloaded(e?.message ?? String(e));
  }
  return null;
}

/** Whether output to `stream` is colored, by the rule Node's `styleText`
 * follows and Bun's does not: wherever FORCE_COLOR says, and otherwise on a
 * terminal that reports colors, unless NO_COLOR, NODE_DISABLE_COLORS, or
 * TERM=dumb.
 *
 * @param {unknown} stream
 * @param {Record<string, string | undefined>} env
 */
export function colorFor(stream, env) {
  const force = env.FORCE_COLOR;
  if (force !== undefined) return ["", "1", "true", "2", "3"].includes(force);
  if (env.NODE_DISABLE_COLORS || env.NO_COLOR || env.TERM === "dumb")
    return false;
  const terminal =
    /** @type {{ isTTY?: boolean, getColorDepth?: () => number } | undefined} */ (
      stream
    );
  if (!terminal?.isTTY) return false;
  return typeof terminal.getColorDepth === "function"
    ? terminal.getColorDepth() > 2
    : true;
}

/** What a launcher exits with for the copy it ran: its code, or 128 plus
 * the number of the signal that ended it.
 *
 * @param {number | null} code
 * @param {string | null} signal
 * @param {Record<string, number>} [signals]
 */
export function exitCodeOf(code, signal, signals = SIGNALS) {
  if (code !== null) return code;
  return signal && signals[signal] ? 128 + signals[signal] : 1;
}

const SIGNALS = { SIGHUP: 1, SIGINT: 2, SIGQUIT: 3, SIGKILL: 9, SIGTERM: 15 };

/** The first folder at or above `dir` that has `.git`, or null. */
function repositoryRoot(dir, exists) {
  for (;;) {
    if (exists(join(dir, ".git"))) return dir;
    if (dirname(dir) === dir) return null;
    dir = dirname(dir);
  }
}
