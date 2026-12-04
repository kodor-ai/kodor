# Proposal

From [lunamill-ai/lunamill#194](https://github.com/lunamill-ai/lunamill/issues/194).

## Why

Lunamill keeps its own files in `.claude/`, Claude Code's folder, though Claude Code never reads them as its configuration. They should move to a `.lunamill/` folder at the root of the repository, so the settings no longer depend on one coding agent, and a second one, such as Codex, would not look for Lunamill's settings in another tool's folder.

### Why

Nothing recorded chose `.claude/`. The settings arrived in the first commit as `.claude/factory.yaml`, beside the Claude Code skills, agents, and hooks the package wrote there, and the renames to kodor and then Lunamill kept the path.

The location already costs code. Claude Code protects `.claude/`, and an unattended `claude -p` run denies any write there that nothing approves. `src/guard-permission.mts` exists to approve those writes in a build, and "A session in the cloud" in `rules.md` has to say that a file under `.claude/` is written by a command, since the file tools refuse it.

Moving is cheapest now, while two repositories use Lunamill.

### What moves, and what stays

Move to `.lunamill/`, the files only Lunamill reads:

- `.claude/lunamill.yaml`
- `.claude/lunamill.lock`
- `.claude/lunamill.choices.yaml`
- `.claude/lunamill/rules.md`, with `CLAUDE.md`'s import changed to match
- `.claude/change-types.md`
- `.claude/approval-policies/`

Stay in `.claude/`, since Claude Code reads them there: `skills/`, `agents/`, and `settings.json`. A later adapter for another coding agent would write its own copies where that agent reads them; that adapter is not part of this ticket.

### Everywhere the old paths appear

The owner asked that the move reach all of these, not just this repository's code:

- **The docs here:** every page under `docs/` and `README.md` that names an old path, including each command transcript that prints one, such as `wrote .claude/lunamill.lock`. The docs on lunamill.ai are built from this repository's `docs/` on `main` (`apps/site/docs-build/build.ts` in `lunamill-ai/lunamill.ai`), so those pages change once these do.
- **What lunamill.ai's site hard-codes,** in `lunamill-ai/lunamill.ai`: the settings file's caption on the home page, `apps/site/app/routes/home.tsx` (`<figcaption>.claude/lunamill.yaml</figcaption>`), and the tests that assert the old paths: `apps/site/tests/home.test.ts` ("names the settings file .claude/lunamill.yaml"), `apps/site/tests/e2e/pages/HomePage.ts`, `apps/site/tests/compile.test.ts`, and `apps/site/tests/doc-page.test.tsx`.
- **`lunamill-ai/lunamill.ai` as a repository that uses Lunamill:** its `.claude/lunamill.yaml`, `.claude/lunamill.lock`, and `.claude/lunamill/rules.md` move in the pull request of its update to 0.2.0, as every repository's do, its `CLAUDE.md` import (`@.claude/lunamill/rules.md`) changes, and `lunamill sync` rewrites its skills, agents, and two workflow files. That can only happen once a release has the new paths, so its pull request merges after this repository's and that release.
- **This repository as a user of Lunamill:** its own `.claude/lunamill.yaml`, `.claude/lunamill.lock`, `.claude/lunamill/rules.md`, `.claude/change-types.md`, and `CLAUDE.md`'s import, which run from source and so move in the same pull request.

`lunamill-ai/lunamill-config`, the organization's preset repository, names none of the old paths.

### Size

The paths appear about 970 times across `src/`, `skills/`, `agents/`, `rules.md`, `docs/`, `tests/`, `.github/`, and `openspec/` (57 files there). In the code most go through a few constants: `SETTINGS_FILE` in `src/config.mts`, `CHOICES_FILE` and `LOCK_FILE` in `src/preset.mts`, `LOCK` in `src/sync.mts`, and the list in `src/lib/plan.mts`. It changes which files Lunamill writes into a user's repository and where, so it is spec-tracked, and `dx-first` drafts it before refinement.

## What Changes

- Lunamill's config, lock, rules, change types, and approval policies move from `.claude/` to `.lunamill/`, as `config.yaml`, `config.lock`, `choices.yaml`, `rules.md`, `change-types.md`, and `approval-policies/`.
- `lunamill sync` moves a repository's old files, so the update to this release moves them in its pull request.
- What reads another version's files reads `.lunamill/` first and `.claude/` after.
- "config" replaces "settings" for Lunamill's file wherever a person reads it, and `LUNAMILL_CONFIG` replaces `LUNAMILL_SETTINGS`.

## Capabilities

### New Capabilities

- `config-location`

### Modified Capabilities

- `approval-policies`
- `board-columns`
- `board-poller`
- `branch-name`
- `column-suggestion`
- `commands`
- `commands-by-path`
- `config-explain`
- `credentials-policy`
- `default-branch`
- `docs`
- `docs-layout`
- `field-suggestion`
- `init-repository`
- `labels-setting`
- `machine-install`
- `merge-policy`
- `org-poller`
- `plugins`
- `pr-review-setting`
- `pr-uncovered`
- `presets`
- `product-name`
- `remove`
- `repository-line`
- `rules-setting`
- `settings`
- `settings-lock`
- `ticket-adopt`
- `ticket-fields`
- `ticket-repositories`
- `tool-setup`
- `trace-skill`
- `updates`
