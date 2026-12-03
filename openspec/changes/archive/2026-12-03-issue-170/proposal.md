# Proposal

From [lunamill-ai/lunamill#170](https://github.com/lunamill-ai/lunamill/issues/170).

## Why

Three settings are named for builds but govern every session in the cloud: `builds.runner`, `builds.hosts`, and `commands.build-setup`. `session.yml` runs `lunamill build-setup` for every kind of session (build, conflicts, review, and dependencies), and `builds.hosts` is what any cloud session may reach. A reader setting up conflict or review sessions has no reason to look under `builds`.

The file has no rule for where a setting goes, so this will keep happening. The rule this ticket adopts:

- **Facts about the repository**, which only the developer knows and which any part of Lunamill reads, stay at the top level, grouped by what they describe: `tickets`, `code-host`, `specs`, `commands`, and `site`. None of them goes under a part: `commands.gate`, for example, is read by builds, review answers, conflict fixes, and dependency updates, and `specs` by refinement, builds, and the gate.
- **Choices about how one part behaves** are grouped by that part: `builds`, `cloud`, `plugins`, `pr-review`, and `merge`.
- **A choice that differs by part** puts the topic first and the part inside it, as `plugins.build` and `cloud.max-minutes.build` do, so adding a part adds a key and never moves one.

## What Changes

| Old key                              | New key                                                                                                         |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| `builds.runner`                      | `cloud.runner`                                                                                                  |
| `builds.hosts`                       | `cloud.allowed-hosts`                                                                                           |
| `session-minutes`                    | `cloud.max-minutes`                                                                                             |
| `commands.build-setup`               | `commands.before-cloud-session`                                                                                 |
| `lunamill build-setup` (the command) | `lunamill before-cloud-session`                                                                                 |
| `pr-review: true`                    | `pr-review.enabled`, with `pr-review: true` kept as its one-line form, as `specs: openspec` is for `specs.type` |
| `rules.review-rounds`                | `pr-review.rounds`                                                                                              |
| `auto-merge`                         | `merge.automatic`                                                                                               |
| `approval-policies`                  | `merge.approval-policies`                                                                                       |

`merge` is a neutral parent rather than one key under the other: an approval policy holds a pull request whether or not it may merge itself, including those the owner merges by hand.

Ticket 170's body holds the whole settings file, the command transcripts, and the docs pages, under "Proposed docs".

## Capabilities

### New Capabilities

- `pr-review-setting`

### Modified Capabilities

- `approval-policies`
- `cloud-run`
- `commands`
- `commands-by-path`
- `config-explain`
- `docs`
- `init-repository`
- `merge-policy`
- `presets`
- `rounds`
- `rules-setting`
- `settings`
- `terminal-color`
- `tool-setup`
- `workflow-files`

## Decisions

- **What Proposed docs shows stands as written,** with the owner's agreement: the names (§2), `pr-review`'s forms (§3), the outputs (§4), the by-hand move and the release's notes (§5), and the order of the two repositories, merged in one sitting (§6).
- **Kept names:** the setup parts, the command `lunamill approval-policies`, the folder `.claude/approval-policies/`, the labels, `LUNAMILL_AUTOMERGE_TOKEN`, `builds.trigger`'s values, and the workflow inputs `cloud.max-minutes` writes, such as `build-minutes`. Each names a feature or an interface, not a key.
- **"`pr-review` is set" in the current specs means the review is on.** Spec line 6 says so once, rather than rewriting six specs.
- **The settings type in the code follows the file,** and `lunamill config explain` and the lock print the file's order, with `pr-review` always a block.
- **#153's `telemetry`** goes after `merge`. Neither ticket waits on the other: they touch the same list of keys, which is a merge conflict, not a blocker.
- **Both parts are built on the owner's machine,** since they change workflow files.
- **The trace runs** before Lunamill's pull request is marked ready: `session.yml`, `merge-policy.mts`, the rules, and the skills change, and a repository's update job now fails until it is moved.
- **The site's menu** lists `cloud.md` after `builds.md` and `merge.md` after `pr-review.md`.
