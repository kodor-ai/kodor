// Which copy of lunamill the `lunamill` command runs, decided from the
// folders, the repository's lock, and the environment alone, and how a
// version is downloaded from its release: the launchers, bin/lunamill.js
// and the single file's src/main.mts, only carry it out.
import { describe, expect, it } from "vitest";
import {
  chooseEntry,
  downloadRelease,
  exitCodeOf,
  releaseExists,
} from "../bin/launch.js";

const NAME = "@acme/factory";
const CACHE = "/home/sam/.cache/lunamill";

/** A file system holding only `files`, each path absolute, and the text of
 * those in `texts`. */
function fs(files: string[], texts: Record<string, string> = {}) {
  const all = [...files, ...Object.keys(texts)];
  const has = (path: string) =>
    all.some((f) => f === path || f.startsWith(`${path}/`));
  return {
    exists: has,
    readName: (path: string) => (has(path) ? NAME : null),
    read: (path: string) => texts[path] ?? null,
  };
}

const lock = (version: string) =>
  `# Written by \`lunamill sync\`.\nversion: ${version}\npresets: []\n`;

function choose(o: {
  cwd: string;
  files?: string[];
  texts?: Record<string, string>;
  env?: Record<string, string>;
  command?: string;
}) {
  return chooseEntry({
    cwd: o.cwd,
    name: NAME,
    version: "0.3.0",
    cache: CACHE,
    env: o.env ?? {},
    command: o.command ?? "status",
    ...fs(o.files ?? [], o.texts),
  });
}

const SELF = { self: true };
const cached = (version: string) => `${CACHE}/versions/${version}/lunamill`;

describe("chooseEntry", () => {
  it("runs Lunamill's own source in Lunamill's repository, from a global install", () => {
    expect(
      choose({
        cwd: "/repo/src",
        files: ["/repo/.git", "/repo/package.json", "/repo/src/cli.mts"],
        texts: { "/repo/.lunamill/config.lock": lock("0.0.0-development") },
      }),
    ).toEqual({ source: "/repo/src/cli.mts" });
  });

  it("runs a worktree's own source, not the clone's it sits in", () => {
    expect(
      choose({
        cwd: "/repo/.claude/worktrees/w/src",
        files: [
          "/repo/.git",
          "/repo/package.json",
          "/repo/src/cli.mts",
          "/repo/.claude/worktrees/w/.git",
          "/repo/.claude/worktrees/w/package.json",
          "/repo/.claude/worktrees/w/src/cli.mts",
        ],
      }),
    ).toEqual({ source: "/repo/.claude/worktrees/w/src/cli.mts" });
  });

  it("runs itself when the repository names the version installed on the machine", () => {
    expect(
      choose({
        cwd: "/repo/src",
        files: ["/repo/.git"],
        texts: { "/repo/.lunamill/config.lock": lock("0.3.0") },
      }),
    ).toEqual(SELF);
  });

  it("runs the cached single file of the version the repository names", () => {
    expect(
      choose({
        cwd: "/repo",
        files: ["/repo/.git", cached("0.2.0")],
        texts: { "/repo/.lunamill/config.lock": lock("0.2.0") },
      }),
    ).toEqual({ file: cached("0.2.0") });
  });

  it("asks for a download where only the copy npm installed is cached", () => {
    expect(
      choose({
        cwd: "/repo",
        files: [
          "/repo/.git",
          `${CACHE}/versions/0.2.0/node_modules/${NAME}/dist/cli.mjs`,
        ],
        texts: { "/repo/.lunamill/config.lock": lock("0.2.0") },
      }),
    ).toHaveProperty("download.entry", cached("0.2.0"));
  });

  it("asks for a download when the version the repository names is not cached", () => {
    expect(
      choose({
        cwd: "/repo",
        files: ["/repo/.git"],
        texts: { "/repo/.lunamill/config.lock": lock("0.2.0") },
      }),
    ).toEqual({
      download: {
        version: "0.2.0",
        dir: `${CACHE}/versions/0.2.0`,
        entry: cached("0.2.0"),
      },
    });
  });

  it("refuses a lock that names something that is not a release", () => {
    expect(
      choose({
        cwd: "/repo",
        files: ["/repo/.git"],
        texts: { "/repo/.lunamill/config.lock": lock("0.0.0-development") },
      }),
    ).toEqual({
      fault:
        "✗ .lunamill/config.lock names Lunamill 0.0.0-development, which is not a release. Run: lunamill update",
    });
  });

  it("runs the version an earlier release's lock under .claude/ names", () => {
    expect(
      choose({
        cwd: "/repo",
        files: ["/repo/.git", cached("0.1.32")],
        texts: { "/repo/.claude/lunamill.lock": lock("0.1.32") },
      }),
    ).toEqual({ file: cached("0.1.32") });
  });

  it("names the lock under .claude/ when it names no release", () => {
    expect(
      choose({
        cwd: "/repo",
        files: ["/repo/.git"],
        texts: { "/repo/.claude/lunamill.lock": lock("main") },
      }),
    ).toEqual({
      fault:
        "✗ .claude/lunamill.lock names Lunamill main, which is not a release. Run: lunamill update",
    });
  });

  it("reads .lunamill/config.lock over the one under .claude/", () => {
    expect(
      choose({
        cwd: "/repo",
        files: ["/repo/.git", cached("0.2.0")],
        texts: {
          "/repo/.lunamill/config.lock": lock("0.2.0"),
          "/repo/.claude/lunamill.lock": lock("0.1.32"),
        },
      }),
    ).toEqual({ file: cached("0.2.0") });
  });

  it("runs itself in a repository with no lock, as before it is set up", () => {
    expect(choose({ cwd: "/repo", files: ["/repo/.git"] })).toEqual(SELF);
  });

  it("runs itself outside any repository, as the poller's image does", () => {
    expect(choose({ cwd: "/app" })).toEqual(SELF);
  });

  it("starts lunamill update in the installed version, whatever the lock names", () => {
    expect(
      choose({
        cwd: "/repo",
        command: "update",
        files: ["/repo/.git"],
        texts: { "/repo/.lunamill/config.lock": lock("0.1.15") },
      }),
    ).toEqual(SELF);
  });

  it("takes the version from LUNAMILL_VERSION over the lock, as update's sync does", () => {
    expect(
      choose({
        cwd: "/repo",
        command: "sync",
        env: { LUNAMILL_VERSION: "0.4.0" },
        files: ["/repo/.git", cached("0.4.0")],
        texts: { "/repo/.lunamill/config.lock": lock("0.2.0") },
      }),
    ).toEqual({ file: cached("0.4.0") });
  });

  it("runs the checkout LUNAMILL_SOURCE names in any repository, ahead of its lock and LUNAMILL_VERSION", () => {
    expect(
      choose({
        cwd: "/repo",
        env: { LUNAMILL_SOURCE: "/code/lunamill", LUNAMILL_VERSION: "0.4.0" },
        files: [
          "/repo/.git",
          "/code/lunamill/package.json",
          "/code/lunamill/src/cli.mts",
        ],
        texts: { "/repo/.lunamill/config.lock": lock("0.2.0") },
      }),
    ).toEqual({ source: "/code/lunamill/src/cli.mts", by: "LUNAMILL_SOURCE" });
  });

  it("runs the checkout LUNAMILL_SOURCE names over the checkout it is run in", () => {
    expect(
      choose({
        cwd: "/repo",
        env: { LUNAMILL_SOURCE: "/code/lunamill" },
        files: [
          "/repo/.git",
          "/repo/package.json",
          "/repo/src/cli.mts",
          "/code/lunamill/package.json",
          "/code/lunamill/src/cli.mts",
        ],
      }),
    ).toHaveProperty("source", "/code/lunamill/src/cli.mts");
  });

  it.each([
    ["has no package.json naming Lunamill", ["/code/web/src/cli.mts"]],
    ["has no src/cli.mts", ["/code/web/package.json"]],
  ])("refuses a LUNAMILL_SOURCE that %s, as it was set", (_, files) => {
    expect(
      choose({
        cwd: "/repo",
        env: { LUNAMILL_SOURCE: "/code/web" },
        files: ["/repo/.git", ...files],
      }),
    ).toEqual({
      fault:
        "✗ LUNAMILL_SOURCE is /code/web, which is not a checkout of Lunamill. Point it at one, or unset it.",
    });
  });
});

describe("downloadRelease", () => {
  const download = {
    version: "0.2.0",
    dir: `${CACHE}/versions/0.2.0`,
    entry: cached("0.2.0"),
  };
  const BASE =
    "https://github.com/lunamill-ai/lunamill/releases/download/v0.2.0";
  const bytesOf = (text: string) => new TextEncoder().encode(text);
  const textOf = (bytes: Uint8Array) => new TextDecoder().decode(bytes);
  /** A stand-in for SHA-256: the text itself, which each test can read. */
  const sha256 = (bytes: Uint8Array) =>
    `hash-of-${textOf(bytes).replaceAll(" ", "-")}`;

  type Answer = { status: number; body?: string } | Error;

  /** A cache, and a release that answers each address as `answers` says. */
  function world(
    answers: Record<string, Answer>,
    o: {
      pid?: number;
      platform?: string;
      arch?: string;
      released?: boolean | Error;
      files?: Map<string, string>;
      calls?: string[];
    } = {},
  ) {
    const files = o.files ?? new Map<string, string>();
    const calls = o.calls ?? [];
    const deps = {
      pid: o.pid ?? 42,
      platform: o.platform ?? "linux",
      arch: o.arch ?? "x64",
      fetch: async (url: string) => {
        calls.push(`fetch ${url}`);
        const answer = answers[url] ?? { status: 404 };
        if (answer instanceof Error) throw answer;
        return {
          ok: answer.status === 200,
          status: answer.status,
          arrayBuffer: async () =>
            bytesOf(answer.body ?? "").buffer as ArrayBuffer,
          text: async () => answer.body ?? "",
        };
      },
      sha256: (bytes: Uint8Array) => {
        calls.push("sha256");
        return sha256(bytes);
      },
      releaseExists: async (version: string) => {
        calls.push(`releaseExists ${version}`);
        if (o.released instanceof Error) throw o.released;
        return o.released ?? false;
      },
      mkdir: (path: string) => void calls.push(`mkdir ${path}`),
      write: (path: string, bytes: Uint8Array) => {
        calls.push(`write ${path}`);
        files.set(path, textOf(bytes));
      },
      rename: (from: string, to: string) => {
        calls.push(`rename ${from} ${to}`);
        files.set(to, files.get(from)!);
        files.delete(from);
      },
      remove: (path: string) => {
        calls.push(`remove ${path}`);
        files.delete(path);
      },
      exists: (path: string) => files.has(path),
    };
    return { deps, files, calls };
  }

  const released = (name = "lunamill-linux-x64", body = "the file") => ({
    [`${BASE}/${name}`]: { status: 200, body },
    [`${BASE}/SHA256SUMS`]: {
      status: 200,
      body: `hash-of-other  install.sh\nhash-of-the-file  ${name}\n`,
    },
  });

  it("downloads the release's file for this system, checks it, and moves it into place whole", async () => {
    const { deps, files, calls } = world(released());

    expect(await downloadRelease(download, deps)).toBeNull();
    expect(calls).toEqual([
      `fetch ${BASE}/lunamill-linux-x64`,
      `fetch ${BASE}/SHA256SUMS`,
      "sha256",
      `mkdir ${download.dir}`,
      `write ${download.entry}.42`,
      `rename ${download.entry}.42 ${download.entry}`,
    ]);
    expect([...files]).toEqual([[download.entry, "the file"]]);
  });

  it.each([
    ["darwin", "arm64", "lunamill-darwin-arm64"],
    ["darwin", "x64", "lunamill-darwin-x64"],
    ["linux", "arm64", "lunamill-linux-arm64"],
    ["linux", "x64", "lunamill-linux-x64"],
  ])("downloads the file for %s on %s", async (platform, arch, name) => {
    const { deps, files } = world(released(name), { platform, arch });

    expect(await downloadRelease(download, deps)).toBeNull();
    expect(files.get(download.entry)).toBe("the file");
  });

  it("keeps nothing and says so when the file does not match SHA256SUMS", async () => {
    const { deps, files, calls } = world(
      released("lunamill-linux-x64", "another file"),
    );

    expect(await downloadRelease(download, deps)).toBe(
      "✗ Lunamill 0.2.0's download did not match its checksum, and was not run. Run the command again.",
    );
    expect([...files]).toEqual([]);
    expect(calls.some((c) => c.startsWith("write"))).toBe(false);
  });

  it("treats a SHA256SUMS that does not list the file as no match", async () => {
    const { deps, files } = world({
      ...released(),
      [`${BASE}/SHA256SUMS`]: {
        status: 200,
        body: "hash-of-the-file  lunamill-linux-arm64\n",
      },
    });

    expect(await downloadRelease(download, deps)).toMatch(
      /did not match its checksum/,
    );
    expect([...files]).toEqual([]);
  });

  it("names the host and its status when the download fails", async () => {
    const { deps, files } = world({
      [`${BASE}/lunamill-linux-x64`]: { status: 503 },
    });

    expect(await downloadRelease(download, deps)).toBe(
      "✗ This repository names Lunamill 0.2.0, and it could not be downloaded: github.com answered 503",
    );
    expect([...files]).toEqual([]);
  });

  it("names the host and its status when SHA256SUMS cannot be read", async () => {
    const { deps, calls } = world({
      ...released(),
      [`${BASE}/SHA256SUMS`]: { status: 404 },
    });

    expect(await downloadRelease(download, deps)).toBe(
      "✗ This repository names Lunamill 0.2.0, and it could not be downloaded: github.com answered 404",
    );
    expect(calls.some((c) => c.startsWith("releaseExists"))).toBe(false);
  });

  it("gives the error's own message when there is no answer", async () => {
    const { deps } = world({
      [`${BASE}/lunamill-linux-x64`]: new Error("fetch failed", {
        cause: new Error("getaddrinfo ENOTFOUND github.com"),
      }),
    });

    expect(await downloadRelease(download, deps)).toBe(
      "✗ This repository names Lunamill 0.2.0, and it could not be downloaded: getaddrinfo ENOTFOUND github.com",
    );
  });

  it("says a version with no release is not released", async () => {
    const { deps, calls } = world({}, { released: false });

    expect(await downloadRelease(download, deps)).toBe(
      "✗ This repository names Lunamill 0.2.0, which is not released. Run: lunamill update",
    );
    expect(calls).toContain("releaseExists 0.2.0");
  });

  it("says a release with no file for it is from before the single file", async () => {
    const { deps } = world({}, { released: true });

    expect(await downloadRelease(download, deps)).toBe(
      "✗ This repository names Lunamill 0.2.0, from before Lunamill shipped as one file. Run: lunamill update",
    );
  });

  it("gives the download's own 404 when the code host cannot say whether the release exists", async () => {
    const { deps } = world({}, { released: new Error("rate limited") });

    expect(await downloadRelease(download, deps)).toBe(
      "✗ This repository names Lunamill 0.2.0, and it could not be downloaded: github.com answered 404",
    );
  });

  it("says there is no build for a system the releases do not hold", async () => {
    const { deps, calls } = world(released(), { platform: "win32" });

    expect(await downloadRelease(download, deps)).toBe(
      "✗ This repository names Lunamill 0.2.0, and it could not be downloaded: Lunamill has no build for win32 on x64",
    );
    expect(calls).toEqual([]);
  });

  it("never writes the file's own path when two commands download it at once, and both find it whole", async () => {
    const files = new Map<string, string>();
    const calls: string[] = [];
    const first = world(released(), { pid: 41, files, calls });
    const second = world(released(), { pid: 42, files, calls });

    expect(
      await Promise.all([
        downloadRelease(download, first.deps),
        downloadRelease(download, second.deps),
      ]),
    ).toEqual([null, null]);
    expect(calls.filter((c) => c.startsWith("write")).sort()).toEqual([
      `write ${download.entry}.41`,
      `write ${download.entry}.42`,
    ]);
    expect([...files]).toEqual([[download.entry, "the file"]]);
  });

  it("uses the file another command put there when its own move fails", async () => {
    const { deps, files } = world(released());
    deps.rename = () => {
      files.set(download.entry, "the file");
      throw new Error("EBUSY");
    };

    expect(await downloadRelease(download, deps)).toBeNull();
    expect([...files]).toEqual([[download.entry, "the file"]]);
  });
});

describe("releaseExists", () => {
  const asked: string[] = [];
  const answering = (status: number) => async (url: string) => {
    asked.push(url);
    return { ok: status === 200, status };
  };

  it("asks the code host for the release of the version's tag", async () => {
    expect(await releaseExists("0.2.0", answering(200))).toBe(true);
    expect(asked.at(-1)).toBe(
      "https://api.github.com/repos/lunamill-ai/lunamill/releases/tags/v0.2.0",
    );
  });

  it("is false when the code host has no such release", async () => {
    expect(await releaseExists("0.9.9", answering(404))).toBe(false);
  });

  it("throws when the code host answers anything else", async () => {
    await expect(releaseExists("0.2.0", answering(403))).rejects.toThrow(
      "api.github.com answered 403",
    );
  });
});

describe("exitCodeOf", () => {
  it.each([
    [3, null, 3],
    [0, null, 0],
    [null, "SIGTERM", 143],
    [null, "SIGINT", 130],
    [null, null, 1],
  ])("is %s and %s as %i", (code, signal, expected) => {
    expect(exitCodeOf(code, signal)).toBe(expected);
  });
});
