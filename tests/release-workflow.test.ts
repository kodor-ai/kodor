// The release workflow is a button: run by hand on main with a level, it
// works out the next version from the tags, runs CI, builds and checks the
// version's single files, and tags last, so a run that stops partway can be
// finished by re-running it.
import { execFileSync, spawnSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { load } from "js-yaml";
import { afterEach, describe, expect, it } from "vitest";

type Step = {
  name?: string;
  id?: string;
  if?: string;
  uses?: string;
  run?: string;
  with?: Record<string, unknown>;
};
type Job = {
  uses?: string;
  needs?: string | string[];
  "runs-on"?: string;
  strategy?: { matrix?: { include?: Record<string, string>[] } };
  permissions?: Record<string, string>;
  steps?: Step[];
};
type Workflow = {
  on: Record<string, unknown>;
  concurrency?: { group?: string; "cancel-in-progress"?: boolean };
  permissions?: Record<string, string>;
  jobs: Record<string, Job>;
};
const read = (name: string) =>
  load(
    readFileSync(
      new URL(`../.github/workflows/${name}`, import.meta.url),
      "utf8",
    ),
  ) as Workflow;
const text = readFileSync(
  new URL("../.github/workflows/release.yml", import.meta.url),
  "utf8",
);
const workflow = read("release.yml");
const { jobs } = workflow;
const needs = (job: string) => [jobs[job]?.needs ?? []].flat();
/** Every job that has to pass before `job` starts. */
const before = (job: string): string[] => [
  ...new Set(needs(job).flatMap((n) => [n, ...before(n)])),
];
const at = (job: string, find: (s: Step) => boolean | undefined) =>
  (jobs[job]?.steps ?? []).findIndex((s) => find(s) ?? false);
const script = (job: string) =>
  (jobs[job]?.steps ?? []).map((s) => s.run ?? "").join("\n");
const step = (job: string, id: string) =>
  jobs[job]?.steps?.find((s) => s.id === id) ?? {};

let dir = "";
afterEach(() => rmSync(dir, { recursive: true, force: true }));

// No GIT_DIR or GIT_INDEX_FILE from a hook running the suite reaches the
// repositories made here.
const clean = Object.fromEntries(
  Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_")),
);

function run(body: string | undefined, env: Record<string, string>) {
  return spawnSync("bash", ["-eo", "pipefail", "-c", body ?? "exit 99"], {
    cwd: dir,
    env: { ...clean, ...env },
    encoding: "utf8",
  });
}

describe("starting a release", () => {
  it("is only by hand, with a required choice of patch, minor, or major", () => {
    expect(Object.keys(workflow.on)).toEqual(["workflow_dispatch"]);
    const dispatch = workflow.on.workflow_dispatch as {
      inputs?: Record<string, Record<string, unknown>>;
    } | null;
    expect(dispatch?.inputs?.level).toMatchObject({
      required: true,
      type: "choice",
      options: ["patch", "minor", "major"],
    });
  });

  it("waits for a run already going rather than cancelling it", () => {
    expect(workflow.concurrency?.group).toBeTruthy();
    expect(workflow.concurrency?.["cancel-in-progress"]).not.toBe(true);
  });

  describe("on a branch", () => {
    const onBranch = (branch: string) => {
      dir = mkdtempSync(join(tmpdir(), "release-"));
      return run(step("version", "branch").run, { GITHUB_REF_NAME: branch });
    };

    it("other than main, fails naming it", () => {
      const r = onBranch("issue-19");
      expect(r.status).toBe(1);
      expect(r.stdout).toContain(
        "Release runs only on main, not issue-19. Nothing was published.",
      );
    });

    it("main, goes on", () => {
      expect(onBranch("main").status).toBe(0);
    });
  });
});

describe("the next version", () => {
  /** Runs the step in a repository holding these tags, and returns what
   * it wrote to the step's outputs. */
  function next(level: string, tags: string[]) {
    dir = mkdtempSync(join(tmpdir(), "release-"));
    const git = (...args: string[]) =>
      execFileSync("git", args, { cwd: dir, stdio: "pipe", env: clean });
    const commit = () =>
      git(
        ...["-c", "user.name=t", "-c", "user.email=t@t"],
        ...["-c", "commit.gpgsign=false", "commit", "-q", "--allow-empty"],
        ...["-m", "c"],
      );
    git("init", "-q");
    // The highest version is on the older commit, and the newest commit
    // holds lower and malformed tags.
    commit();
    for (const t of tags.slice(0, 1)) git("-c", "tag.gpgSign=false", "tag", t);
    commit();
    for (const t of tags.slice(1)) git("-c", "tag.gpgSign=false", "tag", t);
    const out = join(dir, "output");
    writeFileSync(out, "");
    const r = run(step("version", "next").run, {
      LEVEL: level,
      GITHUB_OUTPUT: out,
    });
    return { ...r, outputs: readFileSync(out, "utf8") };
  }
  const tags = ["v0.1.10", "v0.1.9", "v0.1.1", "vnext", "v0.2.0-rc.1"];

  it.each([
    ["patch", "0.1.11"],
    ["minor", "0.2.0"],
    ["major", "1.0.0"],
  ])(
    "raises the highest vX.Y.Z tag by version, not by date, for %s",
    (level, version) => {
      const r = next(level, tags);
      expect(r.status).toBe(0);
      expect(r.outputs).toContain(`version=${version}\n`);
      expect(r.outputs).toContain("previous=0.1.10\n");
    },
  );

  it("fails when there is no version tag to raise", () => {
    const r = next("patch", ["vnext", "v1"]);
    expect(r.status).toBe(1);
    expect(r.stdout).toContain(
      "No vX.Y.Z tag to raise. Nothing was published.",
    );
  });
});

describe("the order of a release", () => {
  it("chooses the version, then runs the whole CI on the commit", () => {
    expect(jobs.ci?.uses).toBe("./.github/workflows/ci.yml");
    expect(needs("ci")).toContain("version");
    expect(read("ci.yml").on).toHaveProperty("workflow_call");
  });

  it.each([
    ["build-linux", "linux-x64,linux-arm64"],
    ["build-macos", "darwin-arm64,darwin-x64"],
  ])(
    "%s builds its two files at the version only once CI passes, with the Bun the repository pins",
    (job, targets) => {
      expect(needs(job)).toEqual(expect.arrayContaining(["version", "ci"]));
      expect(script(job)).toContain(
        `node scripts/build-binary.mts --version "$VERSION" --targets ${targets}`,
      );
      const bun = jobs[job]?.steps?.find((s) =>
        s.uses?.startsWith("oven-sh/setup-bun@"),
      );
      expect(bun?.with).toEqual({ "bun-version-file": ".bun-version" });
    },
  );

  it("signs the macOS files where they are built, before they are handed on", () => {
    expect(jobs["build-macos"]?.["runs-on"]).toBe("macos-latest");
    const sign = at("build-macos", (s) =>
      s.run?.includes('codesign --force --sign - "$file"'),
    );
    const upload = at("build-macos", (s) =>
      s.uses?.startsWith("actions/upload-artifact@"),
    );
    expect(sign).toBeGreaterThan(-1);
    expect(sign).toBeLessThan(upload);
  });

  it("writes the checksums and the install script over the four final files, after signing", () => {
    expect(needs("collect")).toEqual(
      expect.arrayContaining(["build-linux", "build-macos"]),
    );
    expect(script("collect")).toContain(
      'node scripts/build-binary.mts --finish --version "$VERSION"',
    );
    const upload = jobs.collect?.steps?.find((s) =>
      s.uses?.startsWith("actions/upload-artifact@"),
    );
    expect(String(upload?.with?.path).trim().split("\n").sort()).toEqual([
      "build/SHA256SUMS",
      "build/install.sh",
      "build/lunamill-darwin-arm64",
      "build/lunamill-darwin-x64",
      "build/lunamill-linux-arm64",
      "build/lunamill-linux-x64",
    ]);
  });

  it("commits and pushes nothing", () => {
    const all = Object.keys(jobs).map(script).join("\n");
    expect(all).not.toMatch(/git (commit|push)/);
  });

  it("tags and creates the GitHub Release last, so a file that fails its check leaves no tag and no release", () => {
    expect(before("release").sort()).toEqual(
      Object.keys(jobs)
        .filter((j) => j !== "release")
        .sort(),
    );
  });

  it("attaches every file the run built to the release it creates", () => {
    dir = mkdtempSync(join(tmpdir(), "release-"));
    const bin = join(dir, "bin");
    mkdirSync(bin);
    mkdirSync(join(dir, "build"));
    const files = [
      "SHA256SUMS",
      "install.sh",
      "lunamill-darwin-arm64",
      "lunamill-darwin-x64",
      "lunamill-linux-arm64",
      "lunamill-linux-x64",
    ];
    for (const file of files) writeFileSync(join(dir, "build", file), "");
    writeFileSync(
      join(bin, "gh"),
      `#!/bin/sh\nprintf '%s\\n' "$@" > "${join(dir, "gh.log")}"\n`,
      { mode: 0o755 },
    );
    const download = at("release", (s) =>
      s.uses?.startsWith("actions/download-artifact@"),
    );
    expect(jobs.release?.steps?.[download]?.with).toEqual({
      name: "release-files",
      path: "build",
    });

    const r = run(step("release", "release").run, {
      VERSION: "0.3.0",
      PREVIOUS: "0.2.1",
      GITHUB_SHA: "abc123",
      PATH: `${bin}:${clean.PATH}`,
    });

    expect(r.status).toBe(0);
    const asked = readFileSync(join(dir, "gh.log"), "utf8").trim().split("\n");
    expect(asked.slice(0, 3)).toEqual(["release", "create", "v0.3.0"]);
    expect(asked.slice(-6)).toEqual(files.map((f) => `build/${f}`));
  });

  it("tags the commit the run started on, with notes generated from the previous version's tag", () => {
    const release = script("release");
    expect(release).toContain('gh release create "v$VERSION"');
    expect(release).toContain('--target "$GITHUB_SHA"');
    expect(release).toContain("--generate-notes");
    expect(release).toContain('--notes-start-tag "v$PREVIOUS"');
  });

  it("gives contents: write only to the job that tags", () => {
    const writers = Object.entries(jobs)
      .filter(([, j]) => j.permissions?.contents === "write")
      .map(([name]) => name);
    expect(writers).toEqual(["release"]);
    expect(workflow.permissions?.contents).toBe("read");
  });
});

describe("what a release publishes", () => {
  it("is nothing on npm, and it asks for no id-token", () => {
    expect(text).not.toMatch(/npm publish|registry\.npmjs\.org|NPM_TOKEN/);
    expect(text).not.toContain("id-token");
  });
});

describe("the check of each file", () => {
  const targets = jobs.check?.strategy?.matrix?.include ?? [];

  it("runs on a runner of the file's own system and processor", () => {
    expect(jobs.check?.["runs-on"]).toBe("${{ matrix.runner }}");
    expect(targets).toEqual([
      { runner: "ubuntu-latest", target: "linux-x64" },
      { runner: "ubuntu-24.04-arm", target: "linux-arm64" },
      { runner: "macos-latest", target: "darwin-arm64" },
      { runner: "macos-15-intel", target: "darwin-x64" },
    ]);
  });

  it("takes the files as they will ship, checksums and install script with them", () => {
    expect(needs("check")).toContain("collect");
  });

  it("installs the runner's file with the release's install script, then runs it in an empty repository at the version", () => {
    const install = at("check", (s) =>
      s.run?.includes(
        'LUNAMILL_DOWNLOAD_URL="file://$PWD/build" LUNAMILL_INSTALL_DIR="$RUNNER_TEMP/bin" sh build/install.sh',
      ),
    );
    const check = at("check", (s) =>
      s.run?.includes(
        'node tests/binary-check.mts --file "$RUNNER_TEMP/bin/lunamill" --version "$VERSION"',
      ),
    );
    expect(install).toBeGreaterThan(-1);
    expect(check).toBeGreaterThan(install);
  });

  it("verifies the signature on macOS", () => {
    const verify = jobs.check?.steps?.find((s) =>
      s.run?.includes('codesign --verify "build/lunamill-$TARGET"'),
    );
    expect(verify?.if).toBe("runner.os == 'macOS'");
  });
});

describe("the poller's image", () => {
  const steps = script("image");

  it("is built from the files the run built, once each has passed its check", () => {
    expect(needs("image")).toContain("check");
    expect(
      jobs.image?.steps?.find((s) =>
        s.uses?.startsWith("actions/download-artifact@"),
      )?.with,
    ).toEqual({ name: "release-files", path: "build" });
    expect(steps).toContain("docker build -f poller.Dockerfile");
    expect(steps).not.toContain("--build-arg");
  });

  it("may write packages, and logs in to GitHub's container registry with the run's own token", () => {
    expect(jobs.image?.permissions).toEqual({
      contents: "read",
      packages: "write",
    });
    expect(steps).toContain("docker login ghcr.io");
  });

  it("pushes the version's tag and latest", () => {
    expect(steps).toContain(
      'docker push "ghcr.io/lunamill-ai/lunamill-poller:$VERSION"',
    );
    expect(steps).toContain(
      'docker push "ghcr.io/lunamill-ai/lunamill-poller:latest"',
    );
  });
});
