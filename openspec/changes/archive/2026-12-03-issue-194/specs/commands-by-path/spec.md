## MODIFIED Requirements

### Requirement: A change to the settings runs every command

Lunamill SHALL behave as this line says: When the change includes `.lunamill/config.yaml`, `.lunamill/config.lock`, or `.lunamill/choices.yaml`, every command of the gate, before-commit, relock, and site runs.

#### Scenario: A change to the settings runs every command

- **WHEN** When the change includes `.lunamill/config.yaml`
- **THEN** `.lunamill/config.lock`, or `.lunamill/choices.yaml`, every command of the gate, before-commit, relock, and site runs.

### Requirement: A folder that does not exist

Lunamill SHALL behave as this line says: When an `in` without a `*` is not a folder, `lunamill config check` fails with `.lunamill/config.yaml: commands.KEY[N].in: PATH is not a folder`.

#### Scenario: A folder that does not exist

- **WHEN** When an `in` without a `*` is not a folder
- **THEN** `lunamill config check` fails with `.lunamill/config.yaml: commands.KEY[N].in: PATH is not a folder`.

### Requirement: Text before an item

Lunamill SHALL behave as this line says: When text comes before an item in `commands.test-one` or `commands.end-to-end`, `lunamill config check` fails with `.lunamill/config.yaml: commands.KEY[N]: text at [M] covers every file first, so this is never run. Put text last`.

#### Scenario: Text before an item

- **WHEN** When text comes before an item in `commands.test-one` or `commands.end-to-end`
- **THEN** `lunamill config check` fails with `.lunamill/config.yaml: commands.KEY[N]: text at [M] covers every file first, so this is never run. Put text last`.

### Requirement: A root pattern inside every folder

Lunamill SHALL behave as this line says: When a root pattern in an item's `files` names a path inside each of its folders, such as `packages/*/src/**` on `in: packages/*`, `lunamill config check` warns with `? .lunamill/config.yaml: commands.KEY[N].files: PATTERN is in every folder of IN, so a change in one runs all of them; write ./REST for each folder's own`.

#### Scenario: A root pattern inside every folder

- **WHEN** When a root pattern in an item's `files` names a path inside each of its folders
- **THEN** such as `packages/*/src/**` on `in: packages/*`, `lunamill config check` warns with `? .lunamill/config.yaml: commands.KEY[N].files: PATTERN is in every folder of IN, so a change in one runs all of them; write ./REST for each folder's own`.

### Requirement: A coverage report in every folder

Lunamill SHALL behave as this line says: When a coverage item with several folders has a `report` without `./`, `lunamill config check` warns with `? .lunamill/config.yaml: commands.coverage[N].report: PATH is the same file in every folder of IN; write ./PATH`.

#### Scenario: A coverage report in every folder

- **WHEN** When a coverage item with several folders has a `report` without `./`
- **THEN** `lunamill config check` warns with `? .lunamill/config.yaml: commands.coverage[N].report: PATH is the same file in every folder of IN; write ./PATH`.

### Requirement: Files on before-cloud-session

Lunamill SHALL behave as this line says: When an item of `commands.before-cloud-session` has `files`, `lunamill config check` fails with `.lunamill/config.yaml: commands.before-cloud-session[N].files: it runs before there is a change, so every command runs. Leave files out`.

#### Scenario: Files on before-cloud-session

- **WHEN** an item of `commands.before-cloud-session` has `files`
- **THEN** `lunamill config check` fails with `.lunamill/config.yaml: commands.before-cloud-session[N].files: it runs before there is a change, so every command runs. Leave files out`.
