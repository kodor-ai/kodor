## MODIFIED Requirements

### Requirement: A command that is not text

Lunamill SHALL behave as this line says: When `commands.test-one`, `commands.end-to-end`, or `commands.relock` is neither text that is not empty nor a list of text and items, `lunamill config check` fails with `.lunamill/config.yaml: commands.KEY: must be text`.

#### Scenario: A command that is not text

- **WHEN** When `commands.test-one`, `commands.end-to-end`, or `commands.relock` is neither text that is not empty nor a list of text and items
- **THEN** `lunamill config check` fails with `.lunamill/config.yaml: commands.KEY: must be text`.

### Requirement: Coverage needs both keys

Lunamill SHALL behave as this line says: When `commands.coverage` is one map written without `run` or without `report`, or a list holds an item without `report`, `lunamill config check` fails with `.lunamill/config.yaml: commands.coverage.KEY: is required when commands.coverage is written`, or for the list `.lunamill/config.yaml: commands.coverage[N].report: is required in a list`.

#### Scenario: Coverage needs both keys

- **WHEN** When `commands.coverage` is one map written without `run` or without `report`, or a list holds an item without `report`
- **THEN** `lunamill config check` fails with `.lunamill/config.yaml: commands.coverage.KEY: is required when commands.coverage is written`, or for the list `.lunamill/config.yaml: commands.coverage[N].report: is required in a list`.

### Requirement: No gate is set

Lunamill SHALL behave as this line says: When `lunamill gate` runs and `commands.gate` is empty, it prints `commands.gate is not set: add the commands that check a change to .lunamill/config.yaml` on standard error and exits 1.

#### Scenario: No gate is set

- **WHEN** `lunamill gate` runs and `commands.gate` is empty
- **THEN** it prints `commands.gate is not set: add the commands that check a change to .lunamill/config.yaml` on standard error and exits 1.

### Requirement: No command covers the test file

Lunamill SHALL behave as this line says: When no command in the list covers FILE, `lunamill test-one` prints `✗ No commands.test-one command covers FILE: add one whose files cover it to .lunamill/config.yaml` on standard error and exits 1. `lunamill end-to-end` does the same for `commands.end-to-end`, `--times` included.

#### Scenario: No command covers the test file

- **WHEN** When no command in the list covers FILE
- **THEN** `lunamill test-one` prints `✗ No commands.test-one command covers FILE: add one whose files cover it to .lunamill/config.yaml` on standard error and exits 1. `lunamill end-to-end` does the same for `commands.end-to-end`, `--times` included.
