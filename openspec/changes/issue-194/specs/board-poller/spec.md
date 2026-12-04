## MODIFIED Requirements

### Requirement: What a pass reads

Lunamill SHALL behave as this line says: When `lunamill poller --once` runs without `--preset`, it reads the repository, `tickets.board`, and the Ready column from `.lunamill/config.yaml`, and the token from `LUNAMILL_BOARD_TOKEN`. With `--preset FILE` it reads the board and the Ready column from FILE and the board's owner from `GITHUB_REPOSITORY`, as `org-poller` says, and the token the same way.

#### Scenario: What a pass reads

- **WHEN** `lunamill poller --once` runs without `--preset`
- **THEN** it reads the repository, `tickets.board`, and the Ready column from `.lunamill/config.yaml`, and the token from `LUNAMILL_BOARD_TOKEN`. With `--preset FILE` it reads the board and the Ready column from FILE and the board's owner from `GITHUB_REPOSITORY`, as `org-poller` says, and the token the same way.

### Requirement: The cap's setting is checked

Lunamill SHALL behave as this line says: When `builds.max-per-hour` is not a whole number of 1 or more, `lunamill config check` fails with `.lunamill/config.yaml: builds.max-per-hour: must be a whole number, 1 or more`. It is accepted with any trigger.

#### Scenario: The cap's setting is checked

- **WHEN** `builds.max-per-hour` is not a whole number of 1 or more
- **THEN** `lunamill config check` fails with `.lunamill/config.yaml: builds.max-per-hour: must be a whole number, 1 or more`. It is accepted with any trigger.

### Requirement: The hosted poller reads the settings

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: The hosted poller reads the settings

- **WHEN** the hosted poller (`lunamill poller`, without `--once`) makes a pass
- **THEN** it reads `.lunamill/config.lock` from the repository's default branch through GitHub, with `LUNAMILL_BOARD_TOKEN`, and takes the board, the ready column, the lunamill label, `builds.max-per-hour`, `builds.trigger`, and the ticket system from the settings recorded there, as `lunamill poller --once` takes them from a checkout; every other column keeps its default, as with `--once`. It reads the file again at every pass, and the board's owner is the repository's owner.

### Requirement: The hosted poller logs the settings it read

Lunamill SHALL behave as this line says: When the hosted poller first reads the settings, and at each pass where the board, the ready column, the label, or the cap differ from the last it logged, it logs `config from FILE on BRANCH: board N, ready column "COLUMN", label "LABEL", MAX builds an hour`, BRANCH being the default branch.

#### Scenario: The hosted poller logs the settings it read

- **WHEN** the hosted poller first reads the settings, and at each pass where the board, the ready column, the label, or the cap differ from the last it logged
- **THEN** it logs `config from FILE on BRANCH: board N, ready column "COLUMN", label "LABEL", MAX builds an hour`, BRANCH being the default branch.

### Requirement: No lock on the default branch

Lunamill SHALL behave as this line says: When the default branch has no `.lunamill/config.lock`, the hosted poller starts nothing and its reason is `no .lunamill/config.lock on BRANCH yet. Merge the pull request that sets Lunamill up.`

#### Scenario: No lock on the default branch

- **WHEN** the default branch has no `.lunamill/config.lock`
- **THEN** the hosted poller starts nothing and its reason is `no .lunamill/config.lock on BRANCH yet. Merge the pull request that sets Lunamill up.`

### Requirement: A setting the hosted poller cannot read

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: A setting the hosted poller cannot read

- **WHEN** a setting the hosted poller uses can't be read, a ready column of `none` included
- **THEN** it starts nothing and its reason is `.lunamill/config.lock on BRANCH: ` and the fault as `lunamill config check` words it after the file's name, such as `builds.max-per-hour: must be a whole number, 1 or more`. When the lock's `version:` differs from the poller's own version, the reason ends ` (written by Lunamill LOCK, and this poller is OWN: run ghcr.io/lunamill-ai/lunamill-poller:LOCK)`.

### Requirement: A failed read of the lock

Lunamill SHALL behave as this line says: When reading `.lunamill/config.lock` fails, other than the file not being there, the hosted poller logs `read failed (N in a row): ERROR`, starts nothing, and counts it toward the slower retry, as a failed read of the board does.

#### Scenario: A failed read of the lock

- **WHEN** reading `.lunamill/config.lock` fails, other than the file not being there
- **THEN** the hosted poller logs `read failed (N in a row): ERROR`, starts nothing, and counts it toward the slower retry, as a failed read of the board does.

### Requirement: The hosted poller names variables it no longer reads

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: The hosted poller names variables it no longer reads

- **WHEN** the hosted poller starts with any of `LUNAMILL_BOARD_OWNER`, `LUNAMILL_BOARD_NUMBER`, `LUNAMILL_READY_COLUMN`, `LUNAMILL_LABEL`, and `LUNAMILL_MAX_PER_HOUR` set to more than spaces
- **THEN** it reads none of them, and logs once, before its first `settings from` line, `NAMES are no longer read: the config on BRANCH is. Take them out of the poller's environment.`, NAMES being those set, in that order, joined by `, `, and `is` in place of `are` and `it` in place of `them` for one.

### Requirement: Init prints the poller's two variables

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: Init prints the poller's two variables

- **WHEN** `lunamill init` ends a run with builds from the board on and `builds.trigger: own-server`
- **THEN** the poller's step under "Left to do" lists `LUNAMILL_REPOSITORY=OWNER/NAME` and `LUNAMILL_BOARD_TOKEN=the access token you just made`, and no other variable, then the line `It reads the rest from your config once this pull request merges.` when init opened its pull request, and `It reads the rest from your config once they are on BRANCH.` when it did not.

## ADDED Requirements

### Requirement: The hosted poller reads the old lock

Lunamill SHALL behave as this line says: When the hosted poller reads a repository's settings and the default branch has no `.lunamill/config.lock`, it reads `.claude/lunamill.lock` there instead, and FILE in its log line and its faults is the file it read.

#### Scenario: The hosted poller reads the old lock

- **WHEN** the hosted poller reads a repository's settings and the default branch has no `.lunamill/config.lock`
- **THEN** It reads `.claude/lunamill.lock` there instead, and FILE in its log line and its faults is the file it read.
