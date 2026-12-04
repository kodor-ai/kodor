// scripts/install.sh, run with sh against a stand-in for a release: a
// server on this machine, a `uname` that answers as each system does, and a
// PATH that holds only the tools a test gives it.
import { execFile, execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

const VERSION = "0.3.0";
const NAMES = [
  "lunamill-darwin-arm64",
  "lunamill-darwin-x64",
  "lunamill-linux-arm64",
  "lunamill-linux-x64",
];
/** A stand-in for a release's file: it answers `--version` as one does. */
const fileOf = (version: string, name = "") =>
  `#!/bin/sh\n# ${name}\necho ${version}\n`;
const sha = (text: string) => createHash("sha256").update(text).digest("hex");
const SUMS = NAMES.map((n) => `${sha(fileOf(VERSION, n))}  ${n}\n`).join("");

/** What sh finds a tool at, or null where the machine has none. */
function found(tool: string): string | null {
  try {
    return execFileSync("/bin/sh", ["-c", `command -v ${tool}`], {
      encoding: "utf8",
    }).trim();
  } catch {
    return null;
  }
}
/** What every POSIX system has, which the script may use freely. */
const BASICS = [
  "cat",
  "chmod",
  "cut",
  "mkdir",
  "mv",
  "rm",
  "rmdir",
  "sed",
  "tail",
];
const FETCHERS = ["curl", "wget"].filter(found);
const SUMMERS = ["sha256sum", "shasum"].filter(found);
/** `script`, which runs a command on a terminal of its own. */
const SCRIPT = found("script");
/** The command that runs a shell script there, as each system's takes it. */
const onTerminal = (file: string): [string, string[]] =>
  process.platform === "darwin"
    ? [SCRIPT!, ["-q", "/dev/null", "/bin/sh", file]]
    : [SCRIPT!, ["-qec", `/bin/sh '${file}'`, "/dev/null"]];

type Answer = { status?: number; body?: string; stop?: boolean };
let server: Server;
let base = "";
/** What the release answers for a file, in place of the file itself. */
let answers: Record<string, Answer> = {};
let asked: string[] = [];
const made: string[] = [];

beforeAll(async () => {
  server = createServer((request, response) => {
    const name = request.url!.split("/").pop()!;
    asked.push(request.url!);
    const answer = answers[name] ?? {};
    const body =
      answer.body ??
      (name === "SHA256SUMS"
        ? SUMS
        : NAMES.includes(name)
          ? fileOf(VERSION, name)
          : null);
    if (body === null || (answer.status ?? 200) !== 200) {
      response.writeHead(answer.status ?? 404).end();
      return;
    }
    response.writeHead(200, { "content-length": Buffer.byteLength(body) });
    if (answer.stop) {
      // Half the file, and then the connection goes.
      response.write(body.slice(0, body.length / 2), () =>
        request.socket.destroy(),
      );
      return;
    }
    response.end(body);
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/v${VERSION}`;
});
afterAll(() => new Promise((done) => server.close(done)));
afterEach(() => {
  answers = {};
  asked = [];
  for (const dir of made.splice(0))
    rmSync(dir, { recursive: true, force: true });
});

type Setup = {
  /** What `uname -s` and `uname -m` print; Linux on x86_64 unless given. */
  uname?: [system: string, machine: string];
  /** The download and checksum tools on the PATH; every one the machine
   * has unless given. */
  tools?: string[];
  /** A `lunamill` already in the folder, by the version it prints. */
  holds?: string;
  /** A tool on the PATH that is this script, in place of the machine's. */
  fake?: Record<string, string>;
  /** Whether the folder is on the PATH, or how the PATH writes it. */
  onPath?: boolean | ((dir: string) => string);
  /** Run on a terminal, which gives both outputs as one, in `stdout`. */
  terminal?: boolean;
  env?: Record<string, string | undefined>;
};

/** Runs the script as a release ships it, in a home folder of its own. */
async function install(o: Setup = {}) {
  const root = mkdtempSync(join(tmpdir(), "lunamill-install-"));
  made.push(root);
  const home = join(root, "home");
  const bin = join(root, "bin");
  mkdirSync(home);
  mkdirSync(bin);
  for (const tool of [...BASICS, ...(o.tools ?? [...FETCHERS, ...SUMMERS])])
    symlinkSync(found(tool)!, join(bin, tool));
  const [system, machine] = o.uname ?? ["Linux", "x86_64"];
  const fakes = {
    uname: `case "$1" in -s) echo ${system} ;; -m) echo ${machine} ;; esac`,
    ...o.fake,
  };
  for (const [tool, script] of Object.entries(fakes)) {
    rmSync(join(bin, tool), { force: true });
    writeFileSync(join(bin, tool), `#!/bin/sh\n${script}\n`);
    chmodSync(join(bin, tool), 0o755);
  }
  const script = join(root, "install.sh");
  writeFileSync(
    script,
    readFileSync("scripts/install.sh", "utf8").replace(
      "VERSION=__VERSION__",
      `VERSION=${VERSION}`,
    ),
  );
  const dir = o.env?.LUNAMILL_INSTALL_DIR ?? join(home, ".local/bin");
  if (o.holds) {
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "lunamill"), fileOf(o.holds));
    chmodSync(join(dir, "lunamill"), 0o755);
  }
  const entry =
    typeof o.onPath === "function"
      ? o.onPath(dir)
      : o.onPath === false
        ? null
        : dir;
  const env: Record<string, string | undefined> = {
    PATH: [bin, ...(entry ? [entry] : [])].join(":"),
    HOME: home,
    SHELL: "/bin/bash",
    LUNAMILL_DOWNLOAD_URL: base,
    ...o.env,
  };
  for (const [name, value] of Object.entries(env))
    if (value === undefined) delete env[name];
  const [command, args] = o.terminal
    ? onTerminal(script)
    : ["/bin/sh", [script]];
  const result = await new Promise<{
    code: number;
    stdout: string;
    stderr: string;
  }>((done) =>
    execFile(
      command,
      args,
      { env: env as NodeJS.ProcessEnv, encoding: "utf8" },
      (error, stdout, stderr) =>
        done({
          code: error ? ((error.code as number | undefined) ?? 1) : 0,
          stdout: stdout.replaceAll("\r\n", "\n"),
          stderr,
        }),
    ),
  );
  return {
    ...result,
    lines: result.stdout.split("\n").filter(Boolean),
    home,
    dir,
    target: join(dir, "lunamill"),
    /** What the `lunamill` in the folder answers to `--version`. */
    version: () =>
      execFileSync(join(dir, "lunamill"), ["--version"], {
        encoding: "utf8",
      }).trim(),
  };
}

describe("install.sh", () => {
  it("downloads its release's file for the machine, checks it, and puts it in ~/.local/bin, which it creates", async () => {
    const r = await install();

    expect(r).toMatchObject({ code: 0, stderr: "" });
    expect(r.lines).toEqual([
      "Downloading Lunamill 0.3.0 for Linux on x64",
      "✓ Installed Lunamill 0.3.0 at ~/.local/bin/lunamill",
    ]);
    expect(readFileSync(r.target, "utf8")).toBe(
      fileOf(VERSION, "lunamill-linux-x64"),
    );
    expect(statSync(r.target).mode & 0o111).toBe(0o111);
    expect(readdirSync(r.dir)).toEqual(["lunamill"]);
    expect(asked.sort()).toEqual([
      `/v${VERSION}/SHA256SUMS`,
      `/v${VERSION}/lunamill-linux-x64`,
    ]);
  });

  it.each([
    ["Darwin", "arm64", "macOS on arm64", "lunamill-darwin-arm64"],
    ["Darwin", "x86_64", "macOS on x64", "lunamill-darwin-x64"],
    ["Linux", "aarch64", "Linux on arm64", "lunamill-linux-arm64"],
    ["Linux", "amd64", "Linux on x64", "lunamill-linux-x64"],
  ])(
    "on %s, where uname gives %s, says %s and downloads %s",
    async (system, machine, says, name) => {
      const r = await install({ uname: [system, machine] });

      expect(r.lines[0]).toBe(`Downloading Lunamill 0.3.0 for ${says}`);
      expect(readFileSync(r.target, "utf8")).toBe(fileOf(VERSION, name));
    },
  );

  it("puts it in the folder LUNAMILL_INSTALL_DIR names, written as it was given", async () => {
    const dir = join(mkdtempSync(join(tmpdir(), "lunamill-dir-")), "bin");
    made.push(join(dir, ".."));
    const r = await install({ env: { LUNAMILL_INSTALL_DIR: dir } });

    expect(r.lines[1]).toBe(`✓ Installed Lunamill 0.3.0 at ${dir}/lunamill`);
    expect(r.version()).toBe(VERSION);
    expect(existsSync(join(r.home, ".local"))).toBe(false);
  });

  it("says what it replaced, where the folder held an older one", async () => {
    const r = await install({ holds: "0.2.0" });

    expect(r.lines).toEqual([
      "Downloading Lunamill 0.3.0 for Linux on x64",
      "✓ Updated Lunamill 0.2.0 → 0.3.0 at ~/.local/bin/lunamill",
    ]);
    expect(r.version()).toBe(VERSION);
  });

  it("downloads nothing where the folder holds its own version already", async () => {
    const r = await install({ holds: VERSION });

    expect(r.code).toBe(0);
    expect(r.lines).toEqual([
      "✓ Lunamill 0.3.0, the newest release, is already at ~/.local/bin/lunamill",
    ]);
    expect(asked).toEqual([]);
  });

  describe("where the folder is not on the PATH", () => {
    const NOTE =
      "? ~/.local/bin is not on your PATH. Add it, then open a new terminal:";

    it.each([
      [
        "/bin/zsh",
        `    echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.zshrc`,
      ],
      [
        "/usr/bin/bash",
        `    echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.bashrc`,
      ],
      [
        "/usr/bin/fish",
        "    echo 'fish_add_path $HOME/.local/bin' >> ~/.config/fish/config.fish",
      ],
      [
        "/bin/dash",
        `    echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.profile`,
      ],
    ])("says how to add it for %s, and edits no file", async (shell, line) => {
      const r = await install({ onPath: false, env: { SHELL: shell } });

      expect(r.code).toBe(0);
      expect(r.stdout.split("\n").slice(2, 4)).toEqual([NOTE, line]);
      expect(readdirSync(r.home)).toEqual([".local"]);
    });

    it("names the folder it installed into, where that is another", async () => {
      const dir = mkdtempSync(join(tmpdir(), "lunamill-dir-"));
      made.push(dir);
      const r = await install({
        onPath: false,
        env: { LUNAMILL_INSTALL_DIR: dir, SHELL: "/bin/zsh" },
      });

      expect(r.stdout.split("\n").slice(2, 4)).toEqual([
        `? ${dir} is not on your PATH. Add it, then open a new terminal:`,
        `    echo 'export PATH="${dir}:$PATH"' >> ~/.zshrc`,
      ]);
    });

    it("says so after finding its own version there already", async () => {
      const r = await install({ holds: VERSION, onPath: false });

      expect(r.lines[1]).toBe(NOTE);
    });

    it.each([
      ["with a slash at its end", (dir: string) => `${dir}/`],
      ["written with a ~", () => "~/.local/bin"],
    ])("counts a PATH entry %s as the folder", async (_, entry) => {
      const r = await install({ onPath: entry });

      expect(r.lines).toHaveLength(2);
    });
  });

  describe.skipIf(!SCRIPT)("on a terminal", () => {
    const green = "\x1b[32m✓\x1b[39m";
    const yellow = "\x1b[33m?\x1b[39m";
    const command = `echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.bashrc`;

    it("colors each mark, and the line to copy", async () => {
      const r = await install({ terminal: true, onPath: false });

      expect(r.lines).toEqual([
        "Downloading Lunamill 0.3.0 for Linux on x64",
        `${green} Installed Lunamill 0.3.0 at ~/.local/bin/lunamill`,
        `${yellow} ~/.local/bin is not on your PATH. Add it, then open a new terminal:`,
        `    \x1b[36m${command}\x1b[39m`,
      ]);
    });

    it("colors the mark of what stopped it", async () => {
      const r = await install({ terminal: true, uname: ["FreeBSD", "amd64"] });

      expect(r.stdout).toBe(
        "\x1b[31m✗\x1b[39m Lunamill has no build for FreeBSD on x64. It runs on macOS and Linux, on x64 and arm64.\n",
      );
    });

    it.each([{ NO_COLOR: "1" }, { TERM: "dumb" }])(
      "colors nothing with %o",
      async (env) => {
        const r = await install({ terminal: true, onPath: false, env });

        expect(r.lines.slice(1)).toEqual([
          "✓ Installed Lunamill 0.3.0 at ~/.local/bin/lunamill",
          "? ~/.local/bin is not on your PATH. Add it, then open a new terminal:",
          `    ${command}`,
        ]);
      },
    );
  });

  it.each([
    ["FreeBSD", "amd64", "FreeBSD on x64"],
    ["Linux", "riscv64", "Linux on riscv64"],
  ])(
    "writes and downloads nothing on %s with %s, which has no build",
    async (system, machine, says) => {
      const r = await install({ uname: [system, machine] });

      expect(r).toMatchObject({
        code: 1,
        stdout: "",
        stderr: `✗ Lunamill has no build for ${says}. It runs on macOS and Linux, on x64 and arm64.\n`,
      });
      expect(readdirSync(r.home)).toEqual([]);
      expect(asked).toEqual([]);
    },
  );

  it("installs nothing, and leaves the folder as it was, when the file does not match its checksum", async () => {
    answers = { "lunamill-linux-x64": { body: "not the release's file" } };
    const r = await install({ holds: "0.2.0" });

    expect(r.code).toBe(1);
    expect(r.stderr).toBe(
      "✗ The download of Lunamill 0.3.0 did not match its checksum, so nothing was installed. Run the install again.\n",
    );
    expect(readdirSync(r.dir)).toEqual(["lunamill"]);
    expect(r.version()).toBe("0.2.0");
  });

  it("installs nothing when the release's checksums do not list the file", async () => {
    answers = { SHA256SUMS: { body: `${sha("x")}  install.sh\n` } };
    const r = await install();

    expect(r.stderr).toContain("did not match its checksum");
    expect(existsSync(r.dir)).toBe(false);
  });

  it("takes two empty checksums for no match: one the release does not list, and one the tool could not work out", async () => {
    answers = { SHA256SUMS: { body: `${sha("x")}  install.sh\n` } };
    const r = await install({
      tools: [FETCHERS[0]!],
      fake: { sha256sum: "exit 1" },
    });

    expect(r.stderr).toContain("did not match its checksum");
    expect(existsSync(r.dir)).toBe(false);
  });

  it("says it installed, where what was in the folder does not print a version", async () => {
    const r = await install({ holds: "Usage: lunamill COMMAND" });

    expect(r.lines[1]).toBe(
      "✓ Installed Lunamill 0.3.0 at ~/.local/bin/lunamill",
    );
  });

  it.skipIf(!FETCHERS.includes("curl"))(
    "says what the host answered when a download fails, and leaves the folder as it was",
    async () => {
      answers = { "lunamill-linux-x64": { status: 503 } };
      const r = await install({ holds: "0.2.0", tools: ["curl", SUMMERS[0]!] });

      expect(r.code).toBe(1);
      expect(r.stderr).toBe(
        "✗ Lunamill 0.3.0 could not be downloaded: 127.0.0.1 answered 503. Run the install again.\n",
      );
      expect(readdirSync(r.dir)).toEqual(["lunamill"]);
      expect(r.version()).toBe("0.2.0");
    },
  );

  it.skipIf(!FETCHERS.includes("curl"))(
    "gives the download tool's own reason when no host answered",
    async () => {
      const r = await install({
        tools: ["curl", SUMMERS[0]!],
        env: { LUNAMILL_DOWNLOAD_URL: "http://127.0.0.1:1/v0.3.0" },
      });

      expect(r.code).toBe(1);
      expect(r.stderr).toMatch(
        /^✗ Lunamill 0\.3\.0 could not be downloaded: [^\n]*connect[^\n]*\. Run the install again\.\n$/i,
      );
      expect(r.stderr).not.toContain("answered");
      expect(existsSync(r.dir)).toBe(false);
    },
  );

  it("leaves the old one working when a download stops partway", async () => {
    answers = { "lunamill-linux-x64": { stop: true } };
    const r = await install({ holds: "0.2.0" });

    expect(r.code).toBe(1);
    expect(r.stderr).toMatch(/^✗ Lunamill 0\.3\.0 could not be downloaded: /);
    expect(readdirSync(r.dir)).toEqual(["lunamill"]);
    expect(r.version()).toBe("0.2.0");
  });

  it.each(FETCHERS.flatMap((f) => SUMMERS.map((s) => [f, s])))(
    "installs with only %s and %s on the machine",
    async (fetcher, summer) => {
      const r = await install({ tools: [fetcher!, summer!] });

      expect(r.lines[1]).toBe(
        "✓ Installed Lunamill 0.3.0 at ~/.local/bin/lunamill",
      );
      expect(r.version()).toBe(VERSION);
    },
  );

  it.skipIf(!FETCHERS.includes("wget"))(
    "says what the host answered with wget too",
    async () => {
      answers = { SHA256SUMS: { status: 503 } };
      const r = await install({ tools: ["wget", SUMMERS[0]!] });

      expect(r.stderr).toBe(
        "✗ Lunamill 0.3.0 could not be downloaded: 127.0.0.1 answered 503. Run the install again.\n",
      );
    },
  );

  it.each([
    [[SUMMERS[0]!], "✗ The install needs curl or wget.\n"],
    [[FETCHERS[0]!], "✗ The install needs sha256sum or shasum.\n"],
  ])("stops where a tool it needs is missing", async (tools, line) => {
    const r = await install({ tools });

    expect(r).toMatchObject({ code: 1, stdout: "", stderr: line });
    expect(readdirSync(r.home)).toEqual([]);
  });

  it("stops where there is no HOME and no folder was named", async () => {
    const r = await install({ env: { HOME: undefined } });

    expect(r).toMatchObject({
      code: 1,
      stdout: "",
      stderr: "✗ The install needs HOME, or LUNAMILL_INSTALL_DIR.\n",
    });
  });

  it("installs with no HOME into the folder that was named", async () => {
    const dir = mkdtempSync(join(tmpdir(), "lunamill-dir-"));
    made.push(dir);
    const r = await install({
      env: { HOME: undefined, LUNAMILL_INSTALL_DIR: dir },
    });

    expect(r.lines[1]).toBe(`✓ Installed Lunamill 0.3.0 at ${dir}/lunamill`);
  });
});
