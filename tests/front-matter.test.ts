// Every skill's and agent's front matter is YAML that parses, since GitHub
// shows a file whose front matter does not as an error, and Claude Code
// reads its name and description from it.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";

const files = ["skills", ".claude/skills"]
  .flatMap((dir) => readdirSync(dir).map((name) => join(dir, name, "SKILL.md")))
  .concat(
    ["agents", ".claude/agents"].flatMap((dir) =>
      readdirSync(dir)
        .filter((name) => name.endsWith(".md"))
        .map((name) => join(dir, name)),
    ),
  )
  .filter((file) => existsSync(file));

describe("front matter", () => {
  it.each(files)("%s parses as YAML, with a name and a description", (file) => {
    const block = /^---\n([\s\S]*?)\n---\n/.exec(readFileSync(file, "utf8"));
    expect(block, "no front matter").not.toBeNull();
    const fields = parse(block![1]);
    expect(typeof fields.name).toBe("string");
    expect(typeof fields.description).toBe("string");
  });
});
