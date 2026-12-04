// What the build puts in a single file, and beside the four of them.
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { embeddedFiles, finish } from "../scripts/build-binary.mts";
import { packageRoot } from "../src/lib/package-root.mts";
import { axePath } from "../src/site/capture.mts";

describe("embeddedFiles", () => {
  let files: Record<string, string> = {};
  beforeAll(() => {
    files = embeddedFiles("1.2.3");
  });

  it("holds the manifest under the version the build was given", () => {
    const manifest = JSON.parse(files["package.json"]!);
    expect(manifest.version).toBe("1.2.3");
    expect(manifest.name).toBe("@lunamill-ai/lunamill");
  });

  it("holds a packaged file as it is in the checkout, by its path in the package", () => {
    expect(files["rules.md"]).toBe(readFileSync("rules.md", "utf8"));
    expect(files["skills/lunamill-build/SKILL.md"]).toBe(
      readFileSync("skills/lunamill-build/SKILL.md", "utf8"),
    );
  });

  it("holds something of every entry the manifest's files lists, but the Node launcher", () => {
    const manifest = JSON.parse(readFileSync("package.json", "utf8"));
    const missing = (manifest.files as string[]).filter(
      (entry) =>
        !Object.keys(files).some(
          (path) => path === entry || path.startsWith(`${entry}/`),
        ),
    );
    expect(missing).toEqual(["bin"]);
  });

  it("holds axe-core's script where a single file's site compare reads it", () => {
    expect(Object.keys(files)).toContain(
      relative(packageRoot(), axePath(true)),
    );
  });
});

describe("finish", () => {
  let dir = "";
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  it("writes each built file's checksum as sha256sum does, and the install script at the version", () => {
    dir = mkdtempSync(join(tmpdir(), "lunamill-finish-"));
    writeFileSync(join(dir, "lunamill-linux-x64"), "linux");
    writeFileSync(join(dir, "lunamill-darwin-arm64"), "mac");
    writeFileSync(join(dir, "embedded.mts"), "not a built file");

    finish("1.2.3", dir);

    const sum = (text: string) =>
      createHash("sha256").update(text).digest("hex");
    expect(readFileSync(join(dir, "SHA256SUMS"), "utf8")).toBe(
      `${sum("mac")}  lunamill-darwin-arm64\n${sum("linux")}  lunamill-linux-x64\n`,
    );
    const script = readFileSync(join(dir, "install.sh"), "utf8");
    expect(script).toMatch(/^VERSION=1\.2\.3$/m);
    expect(script).not.toContain("__VERSION__");
  });
});
