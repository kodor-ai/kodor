## MODIFIED Requirements

### Requirement: Policies in the settings

Lunamill SHALL behave as this line says: When `.claude/lunamill.yaml` or a preset sets `merge.approval-policies`, it is a list of policies, each with a `name`, `run`, `agent`, or both, and `in`, `files`, or both; `lunamill config check` fails, naming the item and what it lacks, on an item without a `name`, without `run` or `agent`, or without `in` or `files`, on two items of one name in one file, and on an `agent` with no file in `.claude/agents/`.

#### Scenario: Policies in the settings

- **WHEN** `.claude/lunamill.yaml` or a preset sets `merge.approval-policies`
- **THEN** it is a list of policies, each with a `name`, `run`, `agent`, or both, and `in`, `files`, or both; `lunamill config check` fails, naming the item and what it lacks, on an item without a `name`, without `run` or `agent`, or without `in` or `files`, on two items of one name in one file, and on an `agent` with no file in `.claude/agents/`.

### Requirement: Checking locally

Lunamill SHALL behave as this line says: When `lunamill approval-policies check` runs, it reads the policies from the working folder's settings and files, runs them against the working folder's changes, committed or not, untracked files included, since its merge base with the default branch on `origin`, with `pull` null, `base` that merge base, `head` the checked-out commit, `ticket` the one the branch is named for or null, and the person's own sign-in for an agent, posts nothing, and prints `merge.approval-policies: N apply, for the N files changed since origin/BRANCH`, then a `✓ NAME: nothing to approve` or `? NAME: N waiting for approval` line for each policy, each finding under its policy as `FILE[:LINE]  TITLE`.

#### Scenario: Checking locally

- **WHEN** `lunamill approval-policies check` runs
- **THEN** it reads the policies from the working folder's settings and files, runs them against the working folder's changes, committed or not, untracked files included, since its merge base with the default branch on `origin`, with `pull` null, `base` that merge base, `head` the checked-out commit, `ticket` the one the branch is named for or null, and the person's own sign-in for an agent, posts nothing, and prints `merge.approval-policies: N apply, for the N files changed since origin/BRANCH`, then a `✓ NAME: nothing to approve` or `? NAME: N waiting for approval` line for each policy, each finding under its policy as `FILE[:LINE]  TITLE`.
