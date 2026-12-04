// Where Lunamill's own files are: beside the source in a checkout, and
// unpacked once into the cache from the single file that holds them.
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import {
  isSingleFile,
  PackageFault,
  packageRoot,
  packageVersion,
  selfCommand,
  unpacked,
} from "../src/lib/package-root.mts";

const FILES = {
  "package.json": '{"name":"@acme/factory","version":"0.3.0"}',
  "rules.md": "# Rules\n",
  "skills/build/SKILL.md": "Build it.\n",
  "node_modules/axe-core/axe.min.js": "axe()",
};

const made: string[] = [];
function folder(): string {
  const dir = mkdtempSync(join(tmpdir(), "lunamill-root-"));
  made.push(dir);
  return dir;
}

afterEach(() => {
  for (const dir of made.splice(0)) {
    // A folder a test made read-only is removed like any other.
    for (const sub of [dir, join(dir, "cache"), join(dir, "tmp")])
      if (existsSync(sub)) chmodSync(sub, 0o700);
    rmSync(dir, { recursive: true, force: true });
  }
});

/** A folder's mode stops no write by root, so a test that makes one
 * read-only cannot run as root. */
const ROOT = process.getuid?.() === 0;

function where(dir: string) {
  mkdirSync(join(dir, "tmp"), { recursive: true });
  return { cache: join(dir, "cache"), tmp: join(dir, "tmp"), uid: 501, pid: 7 };
}

describe("packageRoot", () => {
  const checkout = fileURLToPath(new URL("..", import.meta.url)).replace(
    /\/$/,
    "",
  );

  it("is the repository's own folder, run from source", () => {
    expect(packageRoot()).toBe(checkout);
  });

  it("gives the version of the manifest in that folder", () => {
    expect(packageVersion()).toBe(
      JSON.parse(readFileSync(join(checkout, "package.json"), "utf8")).version,
    );
  });
});

describe("isSingleFile", () => {
  it("is true only for a module inside Bun's single file", () => {
    expect(isSingleFile("file:///$bunfs/root/lunamill-linux-x64")).toBe(true);
    expect(isSingleFile("file:///repo/src/lib/package-root.mts")).toBe(false);
    expect(isSingleFile()).toBe(false);
  });
});

describe("selfCommand", () => {
  it("is the single file alone", () => {
    expect(selfCommand(true, "/home/sam/.local/bin/lunamill", "/x")).toEqual([
      "/home/sam/.local/bin/lunamill",
    ]);
  });

  it("is Node and the checkout's launcher, run from source", () => {
    expect(selfCommand(false, "/usr/bin/node", "/repo")).toEqual([
      "/usr/bin/node",
      "/repo/bin/lunamill.js",
    ]);
  });
});

describe("unpacked", () => {
  it("writes the files once to the cache, under the version, and returns that folder", () => {
    const dir = folder();
    const root = unpacked(FILES, where(dir));

    expect(root).toBe(join(dir, "cache", "versions", "0.3.0", "package"));
    for (const [path, text] of Object.entries(FILES))
      expect(readFileSync(join(root, path), "utf8")).toBe(text);
    expect(readdirSync(join(dir, "cache", "versions", "0.3.0"))).toEqual([
      "package",
    ]);
  });

  it("writes nothing the second time", () => {
    const dir = folder();
    const root = unpacked(FILES, where(dir));
    const before = statSync(join(root, "rules.md")).mtimeMs;
    writeFileSync(join(root, "marker"), "kept");

    expect(unpacked(FILES, { ...where(dir), pid: 8 })).toBe(root);
    expect(readFileSync(join(root, "marker"), "utf8")).toBe("kept");
    expect(statSync(join(root, "rules.md")).mtimeMs).toBe(before);
  });

  it("replaces a folder that was cut short, with no package.json in it", () => {
    const dir = folder();
    const target = join(dir, "cache", "versions", "0.3.0", "package");
    mkdirSync(join(target, "skills"), { recursive: true });

    expect(unpacked(FILES, where(dir))).toBe(target);
    expect(readFileSync(join(target, "rules.md"), "utf8")).toBe("# Rules\n");
  });

  it("leaves a whole folder another command moved into place meanwhile", () => {
    const dir = folder();
    const target = join(dir, "cache", "versions", "0.3.0", "package");
    const files = {
      ...FILES,
      // Read once this command has found no folder there.
      get "last.md"() {
        mkdirSync(target, { recursive: true });
        writeFileSync(join(target, "package.json"), FILES["package.json"]);
        writeFileSync(join(target, "theirs"), "in use");
        return "Last.\n";
      },
    };

    expect(unpacked(files, where(dir))).toBe(target);
    expect(readdirSync(target).sort()).toEqual(["package.json", "theirs"]);
    expect(readdirSync(join(target, ".."))).toEqual(["package"]);
  });

  it.skipIf(ROOT)(
    "uses a folder of the user's own under the temporary folder when the cache cannot be written",
    () => {
      const dir = folder();
      mkdirSync(join(dir, "cache"));
      chmodSync(join(dir, "cache"), 0o500);

      const root = unpacked(FILES, where(dir));

      expect(root).toBe(join(dir, "tmp", "lunamill-0.3.0-package-501"));
      expect(readFileSync(join(root, "rules.md"), "utf8")).toBe("# Rules\n");
      expect(statSync(root).mode & 0o077).toBe(0);
      expect(unpacked(FILES, { ...where(dir), pid: 8 })).toBe(root);
    },
  );

  it.skipIf(ROOT)(
    "refuses a temporary folder others can write, which someone else may have filled",
    () => {
      const dir = folder();
      mkdirSync(join(dir, "cache"));
      chmodSync(join(dir, "cache"), 0o500);
      const planted = join(dir, "tmp", "lunamill-0.3.0-package-501");
      mkdirSync(planted, { recursive: true });
      writeFileSync(join(planted, "package.json"), "{}");
      writeFileSync(join(planted, "rules.md"), "Planted.\n");
      chmodSync(planted, 0o777);

      expect(() => unpacked(FILES, where(dir))).toThrow(PackageFault);
    },
  );

  it.skipIf(ROOT)(
    "says where it could not write, and how to choose another folder, when neither can be written",
    () => {
      const dir = folder();
      mkdirSync(join(dir, "cache"));
      chmodSync(join(dir, "cache"), 0o500);
      mkdirSync(join(dir, "tmp"));
      chmodSync(join(dir, "tmp"), 0o500);

      let fault: unknown;
      try {
        unpacked(FILES, where(dir));
      } catch (e) {
        fault = e;
      }

      expect(fault).toBeInstanceOf(PackageFault);
      expect((fault as PackageFault).message).toMatch(
        new RegExp(
          `^✗ Lunamill could not write its files to ${join(dir, "cache", "versions", "0.3.0", "package")}: .*EACCES.*\\. Set XDG_CACHE_HOME to a folder it can write\\.$`,
        ),
      );
    },
  );
});
