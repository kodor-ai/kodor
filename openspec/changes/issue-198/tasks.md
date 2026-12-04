## 1. The package's files and the build

- [ ] 1.1 Add `src/lib/package-root.mts` with `packageRoot()`, `isSingleFile()`, and `selfCommand()`, and route the package-folder derivations through it, `ownVersion` in `src/poller.mts` (line 616) included. Line 14a's fallbacks and fault are tested here, with a cache folder made unwritable. Test in `tests/package-root.test.ts`: from source it returns the repository's folder; with an embedded map it writes the files once to a temporary cache and returns that folder, and a second call writes nothing.
- [ ] 1.2 Add `scripts/build-binary.mts` and the pinned Bun version; it writes the four files, `SHA256SUMS`, and `install.sh`. Verify by running it and `build/lunamill-linux-x64 --version`.
- [ ] 1.3 Make `@lunamill-ai/telemetry` and every other computed `import()` load in the single file. Verify with `binary-check` (5.3) running a command that loads telemetry.

## 2. The launcher

- [ ] 2.1 `chooseEntry` in `bin/launch.js`: the `LUNAMILL_SOURCE` rule, the `.lunamill/config.lock` path, and the single-file cache entry. Tests in `tests/launch.test.ts`, stubbing `exists` and `read`, for lines 1, 8, 9, and 10.
- [ ] 2.2 `downloadRelease` with stubbed `fetch`, `sha256`, and `releaseExists`: lines 2 to 7, each a test, including two calls racing on one version.
- [ ] 2.3 `src/main.mts`: `--version` (line 12), in-process run, spawning a version with `LUNAMILL_INSTALLED_VERSION`, spawning a source checkout, and line 11. Test the decision function apart from the spawning, as `launch.js` is tested.
- [ ] 2.4 `bin/lunamill.js` uses `downloadRelease`; remove `install()` and `lastNpmError`. Its tests move with it.
- [ ] 2.5 `src/update.mts`'s `sync` through `selfCommand()` (line 14). Test the command it builds in each mode.

## 3. The nudge

- [ ] 3.1 `src/lib/machine-version.mts`, with tests for lines 15 to 18 and 21 through `tests/printed.ts`'s `into`.
- [ ] 3.2 `doctor`: the machine line after the repository's version line, and line 19's source-run line. Extend `doctor`'s existing tests.
- [ ] 3.3 `init`: line 20, tested where `init`'s first lines are tested, with `newestRelease` stubbed newer, equal, and failing.

## 4. The install script

- [ ] 4.1 `scripts/install.sh` for lines 22 to 32 and the `HOME` edge case.
- [ ] 4.2 `tests/install-script.test.ts`: run the script with `sh`, `LUNAMILL_DOWNLOAD_URL` pointing at a local HTTP server serving fixture files, a fake `uname` on the `PATH` for each system and processor, and a temporary DIR; one test per line, including a stopped download leaving the old file (line 32).

## 5. Release, image, and CI

- [ ] 5.1 `release.yml` as Design says. Extend `tests/release-workflow.test.ts` to read its YAML for lines 33, 35, 36, and 37: the jobs, their order, the runners of the check matrix, `codesign`, and no npm publish or `id-token`.
- [ ] 5.2 `poller.Dockerfile` and the image job (line 40). Test that the Dockerfile has no `npm` and no `node` image, and its `CMD`; build it once locally with `docker build`.
- [ ] 5.3 `tests/binary-check.mts` replacing `pack-check`, `npm run binary-check`, and `ci.yml`'s job (lines 38 and 39). Remove `pack-check` and its script.

## 6. The workflows a repository calls

- [ ] 6.1 Each "Install Lunamill" step as Design says (lines 41, 42, and 44), and the `setup-node` steps line 43 removes. Update the assertions of `npm install --global … @lunamill-ai/lunamill@X` in `tests/workflows.test.ts` (around lines 1102 and 3299). A test reads each workflow's YAML: no `npm install --global "@lunamill-ai/lunamill`, the install step's command, and no `setup-node` in a job with no `node`, `npm`, or `npx`.
- [ ] 6.2 Line 45: the session job puts the lock's version on the `PATH` before the sandbox starts. Covered by 6.1's test of the install step's version.

## 7. Messages and specs

- [ ] 7.1 `INSTALL_COMMAND` in `src/sync.mts`, used by `notInstalled` and `src/init-org.mts` (lines 13 and 46). Update the tests that assert the old line.
- [ ] 7.2 `lunamill specs new 198`, write each capability above into it, and `lunamill specs finish 198`; `lunamill specs check` passes.

## 8. Docs

- [ ] 8.1 `docs/get-started/install.md` as Proposed docs gives it, and each page in "The other pages that change" (line 47), following the `docs-writing` skill, with the `docs-reader` agent's read and its findings fixed.
- [ ] 8.2 A docs test for lines 48 and 49, beside the docs tests the gate already runs.
- [ ] 8.3 `docs/developing.md` and `docs/about/limitations.md` (line 50), and `CLAUDE.md`'s lines that name npm releases or `pack-check`.

## 9. lunamill.ai (its own pull request, after the first single-file release)

- [ ] 9.1 `INSTALL_COMMAND`, the walkthrough's first frame from it, and the Get started sentence (lines 51 and 52); update `apps/site/tests/home.test.ts` and `apps/site/tests/e2e/walkthrough.spec.ts`.
- [ ] 9.2 `RELEASES_URL` and the footer's "Releases" link (line 54), with an assertion in the existing footer test.
- [ ] 9.3 The UI reviewer's read of the home page's Get started and the walkthrough's first frame at phone and desktop widths, in light and dark (line 53).

## 10. Verify

- [ ] 10.1 Map every Spec line to the test that exercises it, in the pull request body, and name any line with none so it gets one.
- [ ] 10.2 The builder's "Mockup and result" comparison of each command's output against Proposed docs, on macOS and Linux.
- [ ] 10.3 `lunamill gate` in each repository, and `lunamill end-to-end apps/site/tests/e2e/walkthrough.spec.ts --times 10` in lunamill.ai.
