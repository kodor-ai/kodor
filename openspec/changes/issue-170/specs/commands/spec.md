## MODIFIED Requirements

### Requirement: The commands' defaults

Lunamill SHALL behave as this line says: When `commands` is not written, `commands.before-cloud-session`, `commands.before-commit`, and `commands.gate` are empty lists, `commands.test-one`, `commands.end-to-end`, and `commands.coverage` are not set, and `commands.relock` is `npm install`.

#### Scenario: The commands' defaults

- **WHEN** `commands` is not written
- **THEN** `commands.before-cloud-session`, `commands.before-commit`, and `commands.gate` are empty lists, `commands.test-one`, `commands.end-to-end`, and `commands.coverage` are not set, and `commands.relock` is `npm install`.

### Requirement: A command list that is not a list

Lunamill SHALL behave as this line says: When `commands.before-cloud-session`, `commands.before-commit`, or `commands.gate` is anything but a list of text and items, `lunamill config check` fails, naming the key.

#### Scenario: A command list that is not a list

- **WHEN** `commands.before-cloud-session`, `commands.before-commit`, or `commands.gate` is anything but a list of text and items
- **THEN** `lunamill config check` fails, naming the key.

### Requirement: Config get a command

Lunamill SHALL behave as this line says: When `lunamill config get commands.KEY` runs for `before-cloud-session`, `before-commit`, `gate`, `test-one`, `end-to-end`, `relock`, `coverage.run`, or `coverage.report`, it prints the value, one line per command for a list, an item as `cd FOLDER && COMMAND` once for each of its folders, nothing for an empty list, and `none` for a key that is not set; `coverage.run` and `coverage.report` fail on a list, naming `lunamill coverage`.

#### Scenario: Config get a command

- **WHEN** `lunamill config get commands.KEY` runs for `before-cloud-session`, `before-commit`, `gate`, `test-one`, `end-to-end`, `relock`, `coverage.run`, or `coverage.report`
- **THEN** it prints the value, one line per command for a list, an item as `cd FOLDER && COMMAND` once for each of its folders, nothing for an empty list, and `none` for a key that is not set; `coverage.run` and `coverage.report` fail on a list, naming `lunamill coverage`.

### Requirement: Dry run on the new commands

Lunamill SHALL behave as this line says: When `lunamill coverage`, `lunamill relock`, or `lunamill before-cloud-session` runs with `--dry-run`, it prints its plan as line 36 does and runs nothing; `--all` exists on `lunamill gate` and `lunamill relock` only.

#### Scenario: Dry run on the new commands

- **WHEN** `lunamill coverage`, `lunamill relock`, or `lunamill before-cloud-session` runs with `--dry-run`
- **THEN** it prints its plan as line 36 does and runs nothing; `--all` exists on `lunamill gate` and `lunamill relock` only.

## REMOVED Requirements

### Requirement: The build action runs build-setup

**Reason**: The command is `lunamill before-cloud-session` now.

**Migration**: None: `session.yml` runs the new command from the same release.

### Requirement: Factory build-setup

**Reason**: The command is `lunamill before-cloud-session` now.

**Migration**: A script of a person's own that runs `lunamill build-setup` runs `lunamill before-cloud-session`.

## ADDED Requirements

### Requirement: The session's job runs before-cloud-session

Lunamill SHALL behave as this line says: When an unattended session starts, the session's job runs `lunamill before-cloud-session` before the session, which runs each `commands.before-cloud-session` command in order, text from the root and an item in each of its folders, and the run stops after the first that fails.

#### Scenario: The session's job runs before-cloud-session

- **WHEN** an unattended session starts
- **THEN** the session's job runs `lunamill before-cloud-session` before the session, which runs each `commands.before-cloud-session` command in order, text from the root and an item in each of its folders, and the run stops after the first that fails.

### Requirement: Lunamill before-cloud-session

Lunamill SHALL behave as this line says: When `lunamill before-cloud-session` runs, it runs every `commands.before-cloud-session` command, each in its folders, prints `$ cd FOLDER && COMMAND` before each, stops after the first command that fails (an item finishing its other folders), and exits with its status.

#### Scenario: Lunamill before-cloud-session

- **WHEN** `lunamill before-cloud-session` runs
- **THEN** it runs every `commands.before-cloud-session` command, each in its folders, prints `$ cd FOLDER && COMMAND` before each, stops after the first command that fails (an item finishing its other folders), and exits with its status.

### Requirement: Before-cloud-session with nothing set

Lunamill SHALL behave as this line says: When `commands.before-cloud-session` is not set and `lunamill before-cloud-session` runs, it prints `- No before-cloud-session command (commands.before-cloud-session is not set).` and exits 0.

#### Scenario: Before-cloud-session with nothing set

- **WHEN** `commands.before-cloud-session` is not set and `lunamill before-cloud-session` runs
- **THEN** it prints `- No before-cloud-session command (commands.before-cloud-session is not set).` and exits 0.

### Requirement: Before-cloud-session fails

Lunamill SHALL behave as this line says: When one of the `commands.before-cloud-session` commands fails, it prints `✗ commands.before-cloud-session failed on: COMMAND`.

#### Scenario: Before-cloud-session fails

- **WHEN** one of the `commands.before-cloud-session` commands fails
- **THEN** it prints `✗ commands.before-cloud-session failed on: COMMAND`.

### Requirement: Build-setup is unknown

Lunamill SHALL behave as this line says: When `lunamill build-setup` is typed, it prints what any unknown command prints, `Lunamill has no command "build-setup".` and the list, and exits 2.

#### Scenario: Build-setup is unknown

- **WHEN** `lunamill build-setup` is typed
- **THEN** it prints what any unknown command prints, `Lunamill has no command "build-setup".` and the list, and exits 2.

### Requirement: The list names before-cloud-session

Lunamill SHALL behave as this line says: When `lunamill` prints its list of commands, "Your repository's commands" has `before-cloud-session Run the commands under commands.before-cloud-session` where `build-setup` was.

#### Scenario: The list names before-cloud-session

- **WHEN** `lunamill` prints its list of commands
- **THEN** "Your repository's commands" has `before-cloud-session Run the commands under commands.before-cloud-session` where `build-setup` was.
