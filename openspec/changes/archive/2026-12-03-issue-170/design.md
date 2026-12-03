# Design

## Where it goes

- **One table of moved names,** `MOVED_KEYS` in `src/config.mts`, from old path to new, replacing the `before-commit` and `build-setup` check in `parseSettings`. Before any other key is read, `parseSettings` collects every old path the raw settings have and throws one `MovedKeysError`, a `SettingsError` carrying the list, whose message is one worded line for each. `sharedFault` in `src/preset.mts` returns one `PresetFault` for each, and `config get` consults the table before `lookup`. Every reader takes the lines from that one error: `config check`, `sync`, `settingsNow` in `src/update.mts`, `preset check`, `preset add`, and `config get`.
- **The layout:** `SETTINGS_KEYS`, `parseSettings`, the `Settings` type, `lookup`'s names, `COMMAND_KEYS`, and `settings.schema.json`. `explain.mts` prints the new order, which the lock stores. `pr-review`'s scalar is read as `enabled`, as `TYPED` in `preset.mts` reads `specs: openspec` as `type`, so presets combine it key by key.
- **The readers:** `preset.mts` (`OWN_ONLY`, `STEPS`, `VALUES`, `NAMED`), `preset-commands.mts` (`RUNS`, its list of values), `parts.mts`, `workflow-files.mts` (the minutes), `merge-policy.mts`, `approval-job.mts`'s first line, `sync.mts`'s `RULE_PHRASES`, `session-jobs.mts` and `session-publish.mts` (`reviewRounds`), `runner/index.mts`, `doctor.mts`, `init.mts`, `commands.mts`, `commands-list.mts`, and `cli.mts`.
- **The process files:** `.github/workflows/session.yml`; `skills/lunamill-design` and `skills/lunamill-build`; `rules.md` ("lists no file under `auto-merge.allow`"); this repository's `CLAUDE.md` ("There is no `auto-merge`"). Then `node bin/lunamill.js sync`, and commit both.
- **The specs:** `lunamill specs new 170`, the lines above folded into the capabilities they name, and `lunamill specs finish 170`.

## Risks and rollback

A repository still on the old names gets no update pull request until it is moved, and its update job fails three times a day. Nothing else in it stops, since it runs the version its lock names. Rollback is reverting Lunamill's pull request before a release.

## Dependencies

- Owner-only: run **Release** once Lunamill's pull request merges; put Proposed docs §5's text first in its GitHub Release; and `npm install -g @lunamill-ai/lunamill@latest` on the machine that builds the site's part.
- The site's part starts after that release. No open ticket blocks this one, and none waits on it.
