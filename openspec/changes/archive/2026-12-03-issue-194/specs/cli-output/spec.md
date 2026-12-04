## MODIFIED Requirements

### Requirement: Sync says when nothing changed

Lunamill SHALL behave as this line says: When a person's `lunamill sync` writes and deletes nothing, it prints `Lunamill's files already match the config. Nothing changed.`

#### Scenario: Sync says when nothing changed

- **WHEN** a person's `lunamill sync` writes and deletes nothing
- **THEN** it prints `Lunamill's files already match the config. Nothing changed.`

### Requirement: Sync check passes in a line

Lunamill SHALL behave as this line says: When `lunamill sync --check` finds every file matches, it prints `✓ Lunamill's files match the config.` and exits 0.

#### Scenario: Sync check passes in a line

- **WHEN** `lunamill sync --check` finds every file matches
- **THEN** it prints `✓ Lunamill's files match the config.` and exits 0.

### Requirement: Sync check names the files that differ

Lunamill SHALL behave as this line says: When `lunamill sync --check` finds files that differ, it prints on standard error `✗ N of Lunamill's files don't match the config:`, with `doesn't` when N is 1, each path on its own line indented two spaces, then `Run lunamill sync and commit what it writes.`, and exits 1.

#### Scenario: Sync check names the files that differ

- **WHEN** `lunamill sync --check` finds files that differ
- **THEN** it prints on standard error `✗ N of Lunamill's files don't match the config:`, with `doesn't` when N is 1, each path on its own line indented two spaces, then `Run lunamill sync and commit what it writes.`, and exits 1.

### Requirement: Config check passes in a line

Lunamill SHALL behave as this line says: When `lunamill config check` finds the settings valid, it prints `✓ The config is valid.` after any warning, and exits 0.

#### Scenario: Config check passes in a line

- **WHEN** `lunamill config check` finds the settings valid
- **THEN** it prints `✓ The config is valid.` after any warning, and exits 0.

### Requirement: Config explain's header

Lunamill SHALL behave as this line says: When `lunamill config explain` runs, it prints first `# The config in effect. "# default" marks lunamill's own value,` and `# a preset's name marks that preset's, and an unmarked line is yours.`; the lock does not hold these two lines, and in color they are dim, as comment lines are.

#### Scenario: Config explain's header

- **WHEN** `lunamill config explain` runs
- **THEN** it prints first `# The config in effect. "# default" marks lunamill's own value,` and `# a preset's name marks that preset's, and an unmarked line is yours.`; the lock does not hold these two lines, and in color they are dim, as comment lines are.
