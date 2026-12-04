## 1. The paths

- [ ] 1.1 Rename the constants and route every hard-coded old path in `src/` and `bin/` through them (Where it goes, "Paths"); `grep -rn "\.claude/lunamill\|\.claude/change-types\|\.claude/approval-policies" src bin` then finds only `src/lib/old-layout.mts` and `bin/launch.js`'s fallback.
- [ ] 1.2 `LUNAMILL_CONFIG` replaces `LUNAMILL_SETTINGS` (Spec 10), with its test in `tests/config.test.ts` setting the variable and reading the file it names.
- [ ] 1.3 `init` writes the new layout (Spec 1, 2, 3): update the init and sync tests' expected file lists (`tests/init*.test.ts`, `tests/sync*.test.ts`).
- [ ] 1.4 The merge policy counts `.lunamill/` (Spec 20), one case added to `tests/merge-policy.test.ts`.
- [ ] 1.5 `remove` (Spec 21, 22), its cases in `tests/remove.test.ts`, including one where `change-types.md` keeps `.lunamill/`.

## 2. The move

- [ ] 2.1 `src/lib/old-layout.mts` with the pairs and the move, and `tests/old-layout.test.ts`, red first: one test per Spec line 4 to 8, in a temporary folder holding each old file, one holding only some of them, and one holding both layouts; Spec 6's test has a comment and a `run:` line in the config and checks every other byte.
- [ ] 2.2 `lunamill sync` runs the move first, and prints its lines; one test in the sync tests from an old-layout fixture.
- [ ] 2.3 Spec 9's error, with a test running a command that reads the config, `init`, and `doctor` in an old-layout fixture.
- [ ] 2.4 `lunamill update` in an old-layout fixture (Spec 13), in `tests/update.test.ts`: it reads the old lock's version and pins, and asks the sync for the newest version.

## 3. Readers of another version

- [ ] 3.1 `bin/launch.js` (Spec 14), cases in `tests/launch.test.ts` for the new lock, the old lock alone, and the fault naming each.
- [ ] 3.2 The workflows' install step (Spec 11), with a test that reads the YAML of each workflow, as `tests/release-workflow.test.ts` does, and runs its install step's shell against a folder with each lock.
- [ ] 3.3 Reads of another commit (Spec 12), one test per reader with a base commit in the old layout.
- [ ] 3.4 The pollers (Spec 15 to 19), cases in `tests/poller.test.ts` for each layout and for neither.

## 4. The text and the docs

- [ ] 4.1 `skills/`, `agents/`, `rules.md`, and `review.md` name the new paths and say "config" (Decision 2); run `node bin/lunamill.js sync`, which also moves this repository's own files, and commit both.
- [ ] 4.2 This repository's own skills, agent, `CLAUDE.md`, and `.claude/change-types.md` (Where it goes).
- [ ] 4.3 `git mv docs/reference/settings docs/reference/config`, then every page by the rules under "The other pages that change", and the two pages as Proposed docs has them (Spec 23 to 25). A test in `tests/docs.test.ts`, red first, fails on an old path anywhere in `docs/` or `README.md` outside the updating page's table.
- [ ] 4.4 The docs tests and the `docs-writing` skill name `docs/reference/config/`.
- [ ] 4.5 Run the `docs-reader` agent on `docs/maintain/updating.md` and `docs/concepts/README.md`, and fix its findings.

## 5. The specs

- [ ] 5.1 `lunamill specs new 194`, the new `config-location`, and each modified capability's lines (Spec 14 to 26); `lunamill specs check` passes.

## 6. lunamill.ai

- [ ] 6.1 In `lunamill-ai/lunamill.ai`, the home page, the header, the table of contents, and `site.ts`'s route (Spec 27 to 29), and the five tests that assert the old text; its gate passes with `DOCS_REF` set to lunamill's branch, and again on `main` once lunamill's pull request merges. Its pull request says it merges right after lunamill's.

## 7. Verify

- [ ] 7.1 Map every Spec line to the test that exercises it, in the pull request, and write a test for any without one.
- [ ] 7.2 In an empty repository holding a copy of this repository's old-layout `.claude/lunamill.yaml` and lock, run the packed build's `lunamill sync` (`npm run pack-check`'s install, with `LUNAMILL_VERSION` set to the packed version) and compare its output and the files it leaves with Proposed docs.
- [ ] 7.3 Compare each transcript the build changed with Proposed docs, side by side, in the pull request.
- [ ] 7.4 `lunamill gate`, `npm run pack-check`, and `npm run site-check`.
