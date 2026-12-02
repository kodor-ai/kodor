import { execFileSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  allowedPlugins,
  mainCheckout,
  whereFor,
} from "../src/telemetry/session-send.mts";

let dir: string;
let env: Record<string, string | undefined>;

beforeEach(() => {
  dir = realpathSync(mkdtempSync(join(tmpdir(), "where-")));
  env = { CLAUDE_CONFIG_DIR: join(dir, "claude") };
  mkdirSync(join(dir, "claude", "plugins"), { recursive: true });
  mkdirSync(join(dir, "repo", ".claude", "agents"), { recursive: true });
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const repo = () => join(dir, "repo");
const json = (path: string, value: unknown) =>
  writeFileSync(path, JSON.stringify(value));

describe("the plugins whose names a machine may send", () => {
  beforeEach(() => {
    json(join(dir, "claude", "plugins", "known_marketplaces.json"), {
      official: {
        source: {
          source: "github",
          repo: "anthropics/claude-plugins-official",
        },
      },
      team: { source: { source: "github", repo: "acme/plugins" } },
      other: { source: { source: "github", repo: "someone/plugins" } },
    });
    json(join(dir, "claude", "plugins", "installed_plugins.json"), {
      plugins: {
        "dataviz@official": [{ installPath: "/p/official/dataviz/1.0.0" }],
        "deploy@team": [{ installPath: "/p/team/deploy/2.0.0" }],
        "secret@other": [{ installPath: "/p/other/secret/1.0.0" }],
      },
    });
  });

  it("are those installed from Anthropic's official marketplace, and from one the repository's settings list", () => {
    json(join(repo(), ".claude", "settings.json"), {
      extraKnownMarketplaces: { team: { source: { repo: "acme/plugins" } } },
    });

    expect(allowedPlugins(repo(), env)).toEqual([
      {
        plugin: "dataviz",
        marketplace: "official",
        installPath: "/p/official/dataviz/1.0.0",
      },
      {
        plugin: "deploy",
        marketplace: "team",
        installPath: "/p/team/deploy/2.0.0",
      },
    ]);
  });

  it("are the official marketplace's alone where the repository's settings list none", () => {
    expect(allowedPlugins(repo(), env).map((p) => p.plugin)).toEqual([
      "dataviz",
    ]);
  });

  it("are none where the coding agent has no record of installed plugins", () => {
    rmSync(join(dir, "claude", "plugins"), { recursive: true });

    expect(allowedPlugins(repo(), env)).toEqual([]);
  });
});

describe("what a send knows of where a run came from", () => {
  it("is Lunamill's own skills and agents, and the agents the repository defines, by the name each file gives", () => {
    writeFileSync(
      join(repo(), ".claude", "agents", "reader.md"),
      "---\nname: docs-reader\ndescription: Reads.\n---\nRead.\n",
    );
    writeFileSync(join(repo(), ".claude", "agents", "plain.md"), "Read.\n");

    const where = whereFor(repo(), env);

    expect(where.repo).toBe(repo());
    expect([...where.repoAgents].sort()).toEqual(["docs-reader", "plain"]);
    expect(where.lunamillSkills.has("lunamill-build")).toBe(true);
    expect(where.lunamillAgents.has("lunamill-test-reviewer")).toBe(true);
    expect(where.lunamillAgents.has("docs-reader")).toBe(false);
  });
});

describe("the repository's main checkout", () => {
  const git = (cwd: string, ...args: string[]) =>
    execFileSync("git", args, {
      cwd,
      stdio: "ignore",
      env: {
        ...process.env,
        GIT_AUTHOR_NAME: "t",
        GIT_AUTHOR_EMAIL: "t@example.com",
        GIT_COMMITTER_NAME: "t",
        GIT_COMMITTER_EMAIL: "t@example.com",
      },
    });

  it("is the checkout itself, and for a worktree the checkout it was made from", () => {
    git(repo(), "init", "-q");
    git(
      repo(),
      "-c",
      "commit.gpgsign=false",
      "commit",
      "-q",
      "--allow-empty",
      "-m",
      "first",
    );
    const tree = join(dir, "tree");
    git(repo(), "worktree", "add", "-q", tree);

    expect(mainCheckout(repo())).toBe(repo());
    expect(mainCheckout(tree)).toBe(repo());
  });

  it("is the folder itself outside a repository", () => {
    const plain = join(dir, "plain");
    mkdirSync(plain);

    expect(mainCheckout(plain)).toBe(plain);
  });
});
