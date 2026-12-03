## MODIFIED Requirements

### Requirement: A list of commands

Lunamill SHALL behave as this line says: When two layers set a key under `commands`, a preset for some folders adds its commands after the list that applies without it, and among the other layers `commands.gate`, `commands.before-commit`, and `commands.before-cloud-session` take one layer's whole list, chosen as line 16 chooses a single value.

#### Scenario: A list of commands

- **WHEN** two layers set a key under `commands`
- **THEN** a preset for some folders adds its commands after the list that applies without it, and among the other layers `commands.gate`, `commands.before-commit`, and `commands.before-cloud-session` take one layer's whole list, chosen as line 16 chooses a single value.

### Requirement: A list of values

Lunamill SHALL behave as this line says: When layers set `cloud.allowed-hosts`, `merge.automatic.deny`, `site.pages`, `site.widths`, `site.checks`, or `site.hide`, every value from every layer applies, each once, in layer order.

#### Scenario: A list of values

- **WHEN** layers set `cloud.allowed-hosts`, `merge.automatic.deny`, `site.pages`, `site.widths`, `site.checks`, or `site.hide`
- **THEN** every value from every layer applies, each once, in layer order.

### Requirement: Keys of one block

Lunamill SHALL behave as this line says: When two layers set different keys of the same block, such as `tickets.columns`, `cloud.max-minutes`, or `pr-review`, both apply, each key chosen as line 16 chooses a single value.

#### Scenario: Keys of one block

- **WHEN** two layers set different keys of the same block
- **THEN** such as `tickets.columns`, `cloud.max-minutes`, or `pr-review`, both apply, each key chosen as line 16 chooses a single value.

### Requirement: Settings a preset can't set

Lunamill SHALL behave as this line says: When a preset sets `repository`, `merge.automatic.allow`, or `merge.automatic.commands`, `lunamill sync` and `lunamill config check` print `NAME: KEY: a preset can't set this`.

#### Scenario: Settings a preset can't set

- **WHEN** a preset sets `repository`, `merge.automatic.allow`, or `merge.automatic.commands`
- **THEN** `lunamill sync` and `lunamill config check` print `NAME: KEY: a preset can't set this`.

### Requirement: The summary's runs lines

Lunamill SHALL behave as this line says: When a command in effect after the add has this preset as its source, After `writes`, the summary has one `runs` line for it: the command, a comma, and when it runs, `at the gate` for `commands.gate`, `before each commit` for `commands.before-commit`, `before a session in the cloud` for `commands.before-cloud-session`, and `as ` and the setting's key for any other. For a preset for some folders, `, in` and its folders follow.

#### Scenario: The summary's runs lines

- **WHEN** a command in effect after the add has this preset as its source
- **THEN** After `writes`, the summary has one `runs` line for it: the command, a comma, and when it runs, `at the gate` for `commands.gate`, `before each commit` for `commands.before-commit`, `before a session in the cloud` for `commands.before-cloud-session`, and `as ` and the setting's key for any other. For a preset for some folders, `, in` and its folders follow.

## ADDED Requirements

### Requirement: Approval policies combine by name

Lunamill SHALL behave as this line says: When layers set `merge.approval-policies`, they combine by `name`, as `approval-policies` did.

#### Scenario: Approval policies combine by name

- **WHEN** layers set `merge.approval-policies`
- **THEN** they combine by `name`, as `approval-policies` did.

### Requirement: A preset's old names

Lunamill SHALL behave as this line says: When a preset's file has an old name, `lunamill preset check` prints `FILE: OLD: moved to NEW` for each, and `lunamill sync` and `lunamill preset add` print the same for a preset the repository follows.

#### Scenario: A preset's old names

- **WHEN** a preset's file has an old name
- **THEN** `lunamill preset check` prints `FILE: OLD: moved to NEW` for each, and `lunamill sync` and `lunamill preset add` print the same for a preset the repository follows.
