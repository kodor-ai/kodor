// Lunamill's files before 0.2.0, under `.claude/`: the sync's move of them
// into `.lunamill/`, and the reads that fall back to them.
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  isOldLayout,
  moveOldLayout,
  readEither,
} from "../src/lib/old-layout.mts";
import { readLock } from "../src/preset.mts";

const dirs: string[] = [];
afterEach(() => {
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

function repo(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), "old-layout-"));
  dirs.push(root);
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

const read = (root: string, path: string) =>
  existsSync(join(root, path)) ? readFileSync(join(root, path), "utf8") : null;

const CONFIG = [
  "version: 1",
  "# the licenses we allow",
  "merge:",
  "  approval-policies:",
  "    - name: licenses",
  "      run: node .claude/approval-policies/licenses/check.mts # the check",
  "",
].join("\n");

const OLD = {
  ".claude/lunamill.yaml": CONFIG,
  ".claude/lunamill.lock": "version: 0.1.32\n",
  ".claude/lunamill.choices.yaml": 'rules.small-change-lines: "acme/x"\n',
  ".claude/lunamill/rules.md": "# Lunamill's rules\n",
  ".claude/change-types.md": "# Kinds\n",
  ".claude/approval-policies/licenses/check.mts": "// check\n",
  ".claude/settings.json": "{}\n",
  ".claude/skills/lunamill-build/SKILL.md": "skill\n",
  "CLAUDE.md": "# Ours\n\n@.claude/lunamill/rules.md\n",
};

describe("the sync's move", () => {
  it("moves each old file to its place under .lunamill/, and says so", () => {
    const root = repo(OLD);
    const lines = moveOldLayout(root);
    expect(lines.slice(0, 6)).toEqual([
      "moved .claude/lunamill.yaml → .lunamill/config.yaml",
      "moved .claude/lunamill.lock → .lunamill/config.lock",
      "moved .claude/lunamill.choices.yaml → .lunamill/choices.yaml",
      "moved .claude/lunamill/rules.md → .lunamill/rules.md",
      "moved .claude/change-types.md → .lunamill/change-types.md",
      "moved .claude/approval-policies/ → .lunamill/approval-policies/",
    ]);
    expect(read(root, ".lunamill/config.lock")).toBe("version: 0.1.32\n");
    expect(read(root, ".lunamill/choices.yaml")).toBe(
      'rules.small-change-lines: "acme/x"\n',
    );
    expect(read(root, ".lunamill/rules.md")).toBe("# Lunamill's rules\n");
    expect(read(root, ".lunamill/change-types.md")).toBe("# Kinds\n");
    expect(read(root, ".lunamill/approval-policies/licenses/check.mts")).toBe(
      "// check\n",
    );
    for (const old of Object.keys(OLD).filter(
      (p) => p.startsWith(".claude/lunamill") || p.includes("change-types"),
    ))
      expect(existsSync(join(root, old))).toBe(false);
    expect(existsSync(join(root, ".claude/approval-policies"))).toBe(false);
  });

  it("rewrites the import line in CLAUDE.md, and keeps every other line", () => {
    const root = repo(OLD);
    expect(moveOldLayout(root)).toContain("wrote CLAUDE.md");
    expect(read(root, "CLAUDE.md")).toBe("# Ours\n\n@.lunamill/rules.md\n");
  });

  it("rewrites the approval policies' paths in the config, and no other byte", () => {
    const root = repo(OLD);
    expect(moveOldLayout(root)).toContain("wrote .lunamill/config.yaml");
    expect(read(root, ".lunamill/config.yaml")).toBe(
      CONFIG.replace(
        ".claude/approval-policies/",
        ".lunamill/approval-policies/",
      ),
    );
  });

  it("says nothing of the config when it names no approval policy", () => {
    const root = repo({
      ".claude/lunamill.yaml": "version: 1\n",
      ".claude/lunamill.lock": "version: 0.1.32\n",
    });
    expect(moveOldLayout(root)).toEqual([
      "moved .claude/lunamill.yaml → .lunamill/config.yaml",
      "moved .claude/lunamill.lock → .lunamill/config.lock",
    ]);
    expect(read(root, ".lunamill/config.yaml")).toBe("version: 1\n");
  });

  it("keeps the rest of .claude/, and deletes the emptied .claude/lunamill/", () => {
    const root = repo(OLD);
    moveOldLayout(root);
    expect(read(root, ".claude/settings.json")).toBe("{}\n");
    expect(read(root, ".claude/skills/lunamill-build/SKILL.md")).toBe(
      "skill\n",
    );
    expect(existsSync(join(root, ".claude/lunamill"))).toBe(false);
  });

  it("keeps .claude/lunamill/ while it holds a file of the repository's own", () => {
    const root = repo({ ...OLD, ".claude/lunamill/notes.md": "ours\n" });
    moveOldLayout(root);
    expect(read(root, ".claude/lunamill/notes.md")).toBe("ours\n");
    expect(read(root, ".lunamill/rules.md")).toBe("# Lunamill's rules\n");
  });

  it("moves nothing where both layouts are there", () => {
    const root = repo({ ...OLD, ".lunamill/config.yaml": "version: 1\n" });
    expect(moveOldLayout(root)).toEqual([]);
    expect(read(root, ".claude/lunamill.yaml")).toBe(CONFIG);
  });

  it("moves nothing in a repository with no old config", () => {
    const root = repo({ "CLAUDE.md": "# Ours\n" });
    expect(moveOldLayout(root)).toEqual([]);
    expect(existsSync(join(root, ".lunamill"))).toBe(false);
  });
});

describe("which layout a checkout has", () => {
  it("is old with only the .claude/ config", () => {
    expect(isOldLayout(repo(OLD))).toBe(true);
  });
  it("is not old once .lunamill/config.yaml is there", () => {
    expect(
      isOldLayout(repo({ ...OLD, ".lunamill/config.yaml": "version: 1\n" })),
    ).toBe(false);
  });
  it("is not old with neither", () => {
    expect(isOldLayout(repo({}))).toBe(false);
  });
});

describe("a read that falls back to the old place", () => {
  const files = (map: Record<string, string>) => (path: string) =>
    map[path] ?? null;

  it("reads the new file where it is there", () => {
    expect(
      readEither(
        files({
          ".lunamill/config.lock": "new",
          ".claude/lunamill.lock": "old",
        }),
        ".lunamill/config.lock",
      ),
    ).toEqual({ path: ".lunamill/config.lock", text: "new" });
  });

  it("reads the old file where the new one is missing", () => {
    expect(
      readEither(
        files({ ".claude/lunamill.lock": "old" }),
        ".lunamill/config.lock",
      ),
    ).toEqual({ path: ".claude/lunamill.lock", text: "old" });
  });

  it("is null where neither is there", () => {
    expect(readEither(files({}), ".lunamill/config.yaml")).toBeNull();
  });
});

describe("a lock an earlier release wrote", () => {
  it("names a preset's approval policies, and the files it wrote, where they are now", async () => {
    const { load } = await import("js-yaml");
    const lock = readLock(
      [
        "version: 0.1.32",
        "presets:",
        "  - name: acme/lunamill-config",
        "    commit: c0a92bd",
        "    files:",
        "      .claude/approval-policies/licenses/check.mts: h1",
        "      .claude/skills/acme-review/SKILL.md: h2",
        "files:",
        "  - .claude/approval-policies/credentials/find.mts",
        "  - .claude/lunamill/rules.md",
        "  - .claude/skills/lunamill-build/SKILL.md",
        "",
      ].join("\n"),
      load,
    );
    expect(Object.keys(lock.presets[0]!.files)).toEqual([
      ".lunamill/approval-policies/licenses/check.mts",
      ".claude/skills/acme-review/SKILL.md",
    ]);
    expect(lock.files).toEqual([
      ".lunamill/approval-policies/credentials/find.mts",
      ".lunamill/rules.md",
      ".claude/skills/lunamill-build/SKILL.md",
    ]);
  });
});
