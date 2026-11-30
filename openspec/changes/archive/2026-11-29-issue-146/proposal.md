# Proposal

From [lunamill-ai/lunamill#146](https://github.com/lunamill-ai/lunamill/issues/146).

### What and why

`docs/reference/settings/plugins.md` says to list `lunamill-e2e-reviewer` under `plugins.test.reviewers`, beside `lunamill-test-reviewer`, once `commands.end-to-end` is set. Written that way in one edit, the settings can't be applied: `lunamill config check` and `lunamill sync` both refuse them, because the reviewer's file doesn't exist yet, and only the sync writes it. `lunamill-ui-reviewer` and the `lunamill-design` skill, which `site` turns on, are refused the same way.

### Decisions

- **Small change, no `spec` label.** It is a bug fix of a few lines in `src/config.mts`. It makes one line of the `plugins` spec false, so that line changes here.
- **The design skill is included.** `NEEDS` in `src/sync.mts` writes `lunamill-e2e-reviewer`, `lunamill-ui-reviewer`, and `lunamill-design` from a setting, so all three are covered.
- **Only the parts a setting turns on are covered.** `lunamill-deps` is turned on by a file, and the credentials reader's own check in `approval-policies` already lets it through. Lunamill's core agents and skills are written to every repository.
- **The exception keys on the exact names, not a prefix,** and only once the existing checks have confirmed the setting is set.
- **No docs change.** The settings pages already describe the behavior this restores.
