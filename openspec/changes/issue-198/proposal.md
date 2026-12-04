# Proposal

From [lunamill-ai/lunamill#198](https://github.com/lunamill-ai/lunamill/issues/198).

## Why

Ship `lunamill` as a standalone executable built with Bun, so installing Lunamill no longer needs Node, and say nothing anywhere about needing Node to use it.

Today Lunamill is an npm package: the quick start asks for Node 22.18 or later and `npm install -g @lunamill-ai/lunamill`. Claude Code itself installs as a native binary, so someone with a Python, Go, or Rust repository may have no Node at all, and Node becomes the first thing they must install for Lunamill alone.

A spike on 0.1.32 (`bun build --compile dist/cli.mjs`, Bun 1.4.4) showed it is feasible:

- It compiles in about 1.4 s into one 110 MB file, and `config get` answers as the Node build does.
- Playwright works from a compiled binary: loading it from the repository's own `node_modules` with `createRequire`, as `src/site/capture.mts` does, launched Chromium, read a page, and took a screenshot.
- What failed is everything that reads the package's own files: `package.json` (no-argument usage, `installedVersion`), and the skills, agents, rules, and docs `sync` copies. They are not in the bundle.
- Startup is no faster: `lunamill guard` took about 150 ms from the binary and 105 to 160 ms on Node. The gain is the install, not speed.

## What Changes

#### The binary

- `src/` builds into one executable per platform with `bun build --compile`: Linux x64 and arm64, and macOS x64 and arm64. Windows runs the Linux file through WSL; a native Windows build is a ticket of its own.
- Everything the package reads from its own folder is embedded in the binary: `package.json`, `skills/`, `agents/`, `approval-policies/`, `rules.md`, `review.md`, `docs/`, `settings.schema.json`, `.claude-plugin/`, and `axe-core`'s `axe.min.js`. The code that finds them beside `dist/` reads them from one place that works both from source and from the binary.
- `lunamill update`'s sync runs the single file itself, in place of `node bin/lunamill.js` (`src/update.mts`). The commit guard's `node` call stays, since it only runs inside a checkout of Lunamill.
- Node stays where a repository's own tools need it, and Lunamill does not install it: OpenSpec runs through `npx`, the default `relock` is `npm install`, and `site compare` loads the repository's own Playwright.

#### Running the version a repository names

The launcher's choice stays as `bin/launch.js` describes it, with the lock read from `.lunamill/config.lock` after #194:

1. Inside Lunamill's own repository, it runs that checkout's source on Node.
2. Where a repository names a version, it runs that version from the cache, downloading it the first time from the version's GitHub Release (`releases/download/vX.Y.Z/`) in place of `npm install`, and checking it against the release's `SHA256SUMS` before it runs.
3. Otherwise it runs itself.

#### Developing Lunamill

A developer keeps Node, and runs the source, never a binary they rebuild:

- In a checkout of this repository, `lunamill` runs that checkout's `src/cli.mts` on Node, as today.
- New: with `LUNAMILL_SOURCE` set to a checkout's folder, `lunamill` runs that checkout's source in any repository, ahead of the version the lock names. Claude Code's hooks inherit it from the shell they start in.
- `lunamill doctor` says which copy runs: the binary, a cached version, or a checkout's source.
- The tests stay on Vitest and Node. CI also builds the Linux binary and runs it against a set of commands, `sync --check`, `config check`, and `guard` among them, so what ships is what is tested.

#### Publishing

The Release workflow (`.github/workflows/release.yml`), after CI passes on main's commit:

- builds the Linux files on a Linux runner and the macOS files on a macOS runner, which signs them,
- writes `SHA256SUMS` once all four are built and signed,
- attaches them, and an `install.sh` that names its own version, to the GitHub Release it already creates for `vX.Y.Z`,
- and no longer publishes to npm. The versions already there stay.

The quick start's install command always gets the newest release with nothing changed per release, through GitHub's `releases/latest/download/` address, which points at the newest release:

```console
$ curl -fsSL https://github.com/lunamill-ai/lunamill/releases/latest/download/install.sh | sh
```

The script picks the file for the machine's system and processor, checks it against `SHA256SUMS`, puts it in `~/.local/bin` (or `LUNAMILL_INSTALL_DIR`), and says how to add that folder to `PATH` when it is not there. Running it again upgrades.

#### Builds in GitHub Actions and the poller

The reusable workflows (`run.yml`, `run-default-branch.yml`, `run-pull-request.yml`, `run-tickets.yml`, `review.yml`, `session.yml`, `usage-check.yml`, `poller.yml`) install Lunamill by downloading the version's binary in place of `setup-node` and `npm install --global`, keeping `setup-node` only in a job that runs the repository's own commands. The poller's image (`poller.Dockerfile`) is built from the binary, with no Node. Since this changes files under `.github/workflows/`, it is built on a person's machine, not in the cloud.

#### What tells a person to install

- `notInstalled` in `src/sync.mts`, which the hooks `sync` writes into `.claude/settings.json` print, and the line `src/init-org.mts` prints, give the new install command.
- Repositories get the new hook text in the pull request of their update to the release that has it.

### Docs and the website say nothing about Node

#### In this repository

Every page that asks for Node or gives the npm install gives the binary's install instead, and drops Node from what you need:

- `README.md`
- `docs/get-started/install.md`, which also says how to upgrade (run the install again) and how to remove it
- `docs/get-started/quick-start.md`
- `docs/get-started/repository.md` ("What you need")
- `docs/get-started/team.md`
- `docs/get-started/organization.md`
- `docs/get-started/how-it-works.md`
- `docs/about/limitations.md`, whose "It needs Node 22.18 or later" goes
- `docs/integrations/claude-code.md`, whose cloud environment setup script installs the binary
- `docs/developing.md`, which keeps Node, for developing Lunamill, and gains `LUNAMILL_SOURCE` and how a release is published

Where a page documents OpenSpec or `site compare`, it says those need Node and Playwright in the repository, as a need of that tool, not of Lunamill. The docs on lunamill.ai are built from this repository's `docs/`, so they change with these pages.

#### In lunamill-ai/lunamill.ai

What the site hard-codes:

- `INSTALL_COMMAND` in `apps/site/app/site.ts`, shown by the home page's Get started steps
- the walkthrough's install line in `apps/site/app/components/Walkthrough.tsx`
- "You need Node 22.18 or later, a GitHub repository, and Claude Code." in `apps/site/app/routes/home.tsx`, which drops Node and its nodejs.org link
- the footer's "npm" link, `NPM_URL` in `packages/brand/src/index.ts`, shared by the site and the app
- the tests that assert them: `apps/site/tests/home.test.ts` and `apps/site/tests/e2e/walkthrough.spec.ts`

`apps/site/tests/compile.test.ts` uses a nodejs.org link only as a fixture for the docs compiler, and stays.

The site changes only once a release with the binaries is out, so its pull request merges after this repository's and that release.

What a person types and sees is under "Proposed docs" in the ticket.

## Capabilities

### New Capabilities

- `machine-version`: what `doctor` and `init` say about the copy installed on the machine.
- `install-script`: the release's `install.sh`.
- `release-files`: the files a release holds, and how they are checked.
- `actions-install`: how the workflows a repository's two files call install Lunamill.

### Modified Capabilities

- `machine-install`: a version is one file, downloaded from its release and checked; `LUNAMILL_SOURCE` and `--version` are new.
- `poller-image`: the image is built from the release's Linux file.
- `init-organization`: the developer's install command.
- `docs`: the install page, and no page asking for Node.

The `home-page` and `brand-footer` lines (51 to 54) are built in lunamill-ai/lunamill.ai.

## Decisions

1. **Platforms:** macOS and Linux, on x64 and arm64, and Windows through WSL. A native Windows build is a ticket of its own, marked _Planned_: the hooks are shell commands, and nothing is tested on Windows today.
2. **The install address:** the release's own `install.sh`, at `https://github.com/lunamill-ai/lunamill/releases/latest/download/install.sh`, which always points at the newest release, not a copy on lunamill.ai.
3. **Where it installs:** `~/.local/bin`, or `LUNAMILL_INSTALL_DIR`, with no `sudo`; the script prints the line that adds the folder to `PATH` and never edits the shell's files.
4. **A version from before the single file:** the launcher refuses it and says to run `lunamill update`; old releases are not rebuilt.
5. **`init` on an old copy:** prints the nudge and goes on.
6. **npm:** no longer published, from the first single-file release on (the owner changed the default, which kept publishing). The versions already on npm stay. A machine that installed with npm stops working in a repository once it merges its update to that release, until it installs the new way, which that release's notes say first.
7. **Deprecating the npm package:** an owner-only step, once, by hand, after the first single-file release, with the `npm deprecate` line under Proposed docs.
8. **The footer's link:** "npm" becomes "Releases", to `https://github.com/lunamill-ai/lunamill/releases`.
9. **Updating the machine's copy:** run the install again. `lunamill doctor` and `lunamill init` print a nudge when a newer release is out; there is no `lunamill upgrade`, which is more to build and test.
10. **`lunamill --version`:** new, printing the version alone, so the install can say what it replaced.
11. **Blocked by #194,** recorded: #194 moves the lock the launcher reads to `.lunamill/config.lock`, and rewrites the install pages this ticket rewrites.

## Not doing

- A native Windows build, or `install.ps1`: a ticket of its own.
- A `lunamill upgrade` command, or any update of the machine's copy by Lunamill itself.
- Rebuilding single files for releases from before this one.
- Homebrew, apt, or any package manager but the install script.
- Apple notarization: a file `curl` downloads is not quarantined.
- Making commands faster: the single file starts about as fast as Node does.
- Pruning old versions from the cache.
- Removing Node from a job that uses it for another tool, such as the session job's install of Claude Code.
- Any further npm release, a stub package on npm, or a launcher installed with npm that learns of single files.
- The `npm deprecate` itself, which is the owner's step (Decision 7).

**Checked by review, not by a test:** each command's output matches Proposed docs, by the builder's "Mockup and result" comparison in the pull request (`lunamill-build` step 6), on macOS and Linux; on lunamill.ai, the home page's Get started and the walkthrough's first frame at phone and desktop widths, in light and dark, by the UI reviewer, as unchanged apart from the text.
