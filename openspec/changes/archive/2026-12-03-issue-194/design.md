# Design

## Where it goes

- **Paths.** One constant each, every other use going through it: `SETTINGS_FILE` in `src/config.mts` (rename it `CONFIG_FILE`), `CHOICES_FILE` and `LOCK_FILE` in `src/preset.mts`, `LOCK` and `IMPORT_LINE` in `src/sync.mts`, and `copies()` there, which writes `approval-policies` and `rules.md`. Replace each hard-coded string `grep -rn "\.claude/lunamill\|\.claude/change-types\|\.claude/approval-policies" src bin` finds with the constant: today in `src/columns-suggest.mts`, `src/config.mts` (around lines 2074–2099), `src/explain.mts`, `src/guard-commit.mts`, `src/lib/default-branch.mts`, `src/lib/plan.mts`, `src/merge-policy.mts`, `src/preset.mts`, `src/preset-commands.mts`, `src/remove.mts` (`".claude/lunamill"`, the folder), `src/site.mts`, `src/sync.mts`, `src/ticket-fields.mts`, `src/update.mts` (`changed()` and the two "is missing" lines), and `src/workflow-files.mts` (the header). `src/telemetry/emit.mts`'s `skillsHash` builds the rules file's path from `join(cwd, ".claude")`, and changes to a constant for `.lunamill/rules.md`, added in `src/sync.mts` beside `LOCK`.
- **The old paths,** in one module of their own, `src/lib/old-layout.mts`, with the moves of Spec 4 as a list of `[old, new]` pairs, a function that moves them in a checkout (Spec 4–8), and a function that, given a reader of a path, tries the new path and then the old (Spec 11–15 and 18). Every fallback reader imports it, so removing it later is one delete and the compile errors it leaves.
- **The move** runs at the start of `lunamill sync` (`src/sync.mts`), before it reads the config, so the older `lunamill update` that runs 0.2.0's sync gets it. It uses `fs.renameSync`, not git, as the sync writes files today; the update's pull request then lists the old files as deleted and `.lunamill/` as new.
- **The error of Spec 9** goes where the config loader finds no config file (`src/config.mts`, the loader behind `SETTINGS_FILE`'s readers), before today's "is missing" or "changed since the last sync" messages, and not in `sync`, `init`, or `update`.
- **The launcher,** `bin/launch.js`: `lockVersion` reads `.lunamill/config.lock`, then `.claude/lunamill.lock`, and the fault names the file it read. It stays plain JavaScript, with no import of `src/`.
- **The workflows:** the install step in `.github/workflows/run.yml`, `run-pull-request.yml`, `run-tickets.yml`, `run-default-branch.yml`, `session.yml` (twice), and `review.yml` becomes `lock=.lunamill/config.lock; [ -f "$lock" ] || lock=.claude/lunamill.lock`, then the same `sed` on `$lock`, and the error names `.lunamill/config.lock`. These are edited where they are ("Changing the process: this repository" in `CLAUDE.md`).
- **Reads of another commit:** `src/sync.mts` (the base lock, around line 847), `src/session-jobs.mts` (`fileAt(..., LOCK_FILE)`), `src/preset-commands.mts` (`d.show(ref, LOCK_FILE)`), and `src/init.mts` (`cat-file -e` of the config at a commit) each use the fallback reader.
- **The pollers,** `src/poller.mts`: the organization's reads (around lines 297 and 307) and the hosted one's (around line 656) use the fallback reader and name the file they read in the log line and in a fault.
- **The merge policy:** `LUNAMILL_FILES` in `src/merge-policy.mts` adds `.lunamill/`.
- **The environment variable:** `LUNAMILL_SETTINGS` becomes `LUNAMILL_CONFIG` in `src/config.mts`, `src/lib/default-branch.mts`, and `docs/developing.md`.
- **The text Lunamill ships:** `skills/`, `agents/`, `rules.md`, `review.md`, and the copies `node bin/lunamill.js sync` writes from them. This repository's own files, edited in place: `.claude/skills/dx-first/`, `.claude/skills/docs-writing/`, `.claude/skills/ticket-order/`, `.claude/agents/docs-reader.md`, `CLAUDE.md`, and `.claude/change-types.md`, which the sync moves.
- **This repository's own files move** when the build runs `node bin/lunamill.js sync` from source, which exercises Spec 4–7 on a real repository.
- **The docs:** `git mv docs/reference/settings docs/reference/config`, then every page by the rules under "The other pages that change"; the two pages in Proposed docs as written there. The docs tests that name `docs/reference/settings/` (the setting-link test, `tests/docs.test.ts`, and any other `grep -rln "reference/settings" tests` finds) name the new folder.
- **The specs:** `lunamill specs new 194`, a new `config-location`, and a delta for each modified capability; Spec 26's lines are the same lines with the new names.
- **lunamill.ai:** `apps/site/app/routes/home.tsx` (the `figcaption`, the link text, and both uses of `docs.settings`), `apps/site/app/site.ts` (`settings: "/docs/reference/settings"` becomes `config: "/docs/reference/config"`), `apps/site/app/components/SiteHeader.tsx` (`docs.settings`), `apps/site/docs-build/contents.ts` (the fourteen `reference/settings/` pages and the label "All settings"), and the tests that assert the old text: `apps/site/tests/home.test.ts`, `apps/site/tests/e2e/pages/HomePage.ts`, `apps/site/tests/compile.test.ts`, `apps/site/tests/doc-page.test.tsx`, and `apps/site/tests/contents.test.ts`. Run its checks with `DOCS_REF` set to lunamill's branch (`apps/site/docs-build/build.ts`) until lunamill's pull request merges.
- **`.github/ISSUE_TEMPLATE/bug.yml`** names `.claude/lunamill.lock`.
- **`changed()` in `src/update.mts`** leaves out both `.lunamill/config.lock` and `.claude/lunamill.lock`, so an update's list reads as the older update's does.
- **`lunamill update`'s reads** (`hasSettings`, `settingsNow`, `lockText`, and `checkoutKind`) use the fallback reader (Spec 13).
- **The poller's log line** (`src/poller.mts`, around line 684, `settings from ${LOCK_FILE} on ${branch}`) becomes `config from FILE on BRANCH` (Spec 15, Decision 2).
- **`sync --check`,** what CI's "Lunamill files in step" runs, moves nothing: in an old-layout checkout it prints Spec 9's error. An update's pull request runs it on the moved head, and reads the base through Spec 12.
- **Names that stay:** the capabilities `settings`, `settings-lock`, and `rules-setting`, which a person never types, and `LUNAMILL_LOCK`, since the lock is still the lock. The doctor heading `Settings and files` (`src/doctor.mts`) is a message, so it becomes `Config and files`.
- **The word:** `grep -rn "settings" src skills agents rules.md review.md` and change each string a person reads that means Lunamill's file or its keys (Decision 2), such as `The settings are valid.` in `src/config.mts` and `The settings name no board.` in `src/ticket.mts`. Each spec line that quotes a message whose word changes changes with it, in whichever capability it is, such as `cli-output`, `merge-policy`, or `workflow-files`, beside those Spec 26 names.
- **Built on a person's machine:** the change edits `.github/workflows/`, which a session in the cloud cannot hand over ("A session in the cloud" in `.claude/lunamill/rules.md`).

## Contracts

- Paths: `.lunamill/config.yaml`, `.lunamill/config.lock`, `.lunamill/choices.yaml`, `.lunamill/rules.md`, `.lunamill/change-types.md`, `.lunamill/approval-policies/`. Import line: `@.lunamill/rules.md`.
- Environment: `LUNAMILL_CONFIG`.
- Docs folder and site route: `docs/reference/config/`, `/docs/reference/config`.
- The sync's line for a move: `moved OLD → NEW`, OLD and NEW as Spec 4 names them, a folder with its trailing `/`.

## States

A checkout is in one of three: **new** (`.lunamill/config.yaml`), **old** (`.claude/lunamill.yaml`, no `.lunamill/config.yaml`), or **none**. `sync` moves old to new. Every other command errors on old (Spec 9) and behaves as today on none. A reader of another commit or repository treats old as new, from the old paths.

## Edge cases

- **Both exist,** as after a bad merge: the sync moves nothing (Spec 8), and the old files stay for the person to delete.
- **A preset's own repository** has `lunamill-preset.yaml` and no config: none, unchanged.
- **`.claude/approval-policies/` with a policy of the person's own**, such as `licenses/`: the whole folder moves, and its `run:` lines are rewritten.
- **A run of the update job in the cloud,** where a file under `.claude/` is written by a command: the move is a command's.
- **This repository's own `.claude/change-types.md`** moves, and `skills/lunamill-trace/SKILL.md` names the new path.

## Risks and rollback

- **The update job's pull request in a repository that has not updated** runs the older `lunamill update`, then 0.2.0's sync. Read that update's code in the last release (`src/update.mts`, `byHand` and `asPullRequests`) to confirm nothing after the sync reads `.claude/lunamill.lock`; today `changed()` only filters it out of the list.
- **The update's pull request's own checks** read the default branch through the install step's fallback; if a check fails there, look first for a reader of the default branch that does not use the fallback.
- **Rollback:** revert the pull request and release again. A repository already moved is moved back by hand: the moves of Spec 4 in reverse.

## Dependencies

- Waits on nothing open.
- #153 waits on this ticket: recorded.
- **Owner-only, after the build merges, none of which the build waits on:** run Release; put the two steps of Decision 7 at the top of the release notes; merge the poller's update in `lunamill-ai/lunamill-config`; merge lunamill.ai's own update to 0.2.0, which moves its files; and install 0.2.0 on each machine.
