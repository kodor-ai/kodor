## MODIFIED Requirements

### Requirement: A missing branch name

Lunamill SHALL behave as this line says: When the settings in effect have no `code-host.branch-name`, from the file or a preset, `lunamill config check` exits 1 and prints `.lunamill/config.yaml: code-host.branch-name: is required. Run lunamill init to set it, or add it, such as branch-name: "{ticket}"`.

#### Scenario: A missing branch name

- **WHEN** the settings in effect have no `code-host.branch-name`, from the file or a preset
- **THEN** `lunamill config check` exits 1 and prints `.lunamill/config.yaml: code-host.branch-name: is required. Run lunamill init to set it, or add it, such as branch-name: "{ticket}"`.

### Requirement: Code host on one line

Lunamill SHALL behave as this line says: When `.lunamill/config.yaml` writes `code-host: github` on one line and no preset in effect supplies `branch-name`, `lunamill config check` fails with line 1's message.

#### Scenario: Code host on one line

- **WHEN** `.lunamill/config.yaml` writes `code-host: github` on one line and no preset in effect supplies `branch-name`
- **THEN** `lunamill config check` fails with line 1's message.

### Requirement: A branch name that is a map

Lunamill SHALL behave as this line says: When `code-host.branch-name` is a YAML map, as an unquoted `branch-name: {ticket}` is, `lunamill config check` exits 1 and prints `.lunamill/config.yaml: code-host.branch-name: is a map, not a pattern. Quote it: branch-name: "{ticket}"`.

#### Scenario: A branch name that is a map

- **WHEN** `code-host.branch-name` is a YAML map, as an unquoted `branch-name: {ticket}` is
- **THEN** `lunamill config check` exits 1 and prints `.lunamill/config.yaml: code-host.branch-name: is a map, not a pattern. Quote it: branch-name: "{ticket}"`.

### Requirement: A branch name that is not text

Lunamill SHALL behave as this line says: When `code-host.branch-name` is any other value that is not text, such as a number or a list, `lunamill config check` exits 1 and prints `.lunamill/config.yaml: code-host.branch-name: must be a pattern, such as branch-name: "{ticket}"`.

#### Scenario: A branch name that is not text

- **WHEN** `code-host.branch-name` is any other value that is not text, such as a number or a list
- **THEN** `lunamill config check` exits 1 and prints `.lunamill/config.yaml: code-host.branch-name: must be a pattern, such as branch-name: "{ticket}"`.

### Requirement: An unknown placeholder

Lunamill SHALL behave as this line says: When the pattern holds `{NAME}` for any NAME other than `ticket` and `user`, `lunamill config check` exits 1 and prints `.lunamill/config.yaml: code-host.branch-name: {NAME} is not a placeholder. The placeholders are {ticket} and {user}`, naming the first such placeholder.

#### Scenario: An unknown placeholder

- **WHEN** the pattern holds `{NAME}` for any NAME other than `ticket` and `user`
- **THEN** `lunamill config check` exits 1 and prints `.lunamill/config.yaml: code-host.branch-name: {NAME} is not a placeholder. The placeholders are {ticket} and {user}`, naming the first such placeholder.

### Requirement: A pattern without the ticket

Lunamill SHALL behave as this line says: When the pattern has no `{ticket}`, `lunamill config check` exits 1 and prints `.lunamill/config.yaml: code-host.branch-name: needs {ticket}, or every build gets the same branch`.

#### Scenario: A pattern without the ticket

- **WHEN** the pattern has no `{ticket}`
- **THEN** `lunamill config check` exits 1 and prints `.lunamill/config.yaml: code-host.branch-name: needs {ticket}, or every build gets the same branch`.

### Requirement: A pattern git refuses

Lunamill SHALL behave as this line says: When the pattern, with its placeholders filled, breaks any of git's rules for a branch name (`git check-ref-format --branch`), `lunamill config check` exits 1, names the pattern as written, and gives the first rule it breaks, in the order the scenario lists.

#### Scenario: A pattern git refuses

- **WHEN** the pattern, with its placeholders filled, breaks any of git's rules for a branch name (`git check-ref-format --branch`)
- **THEN** `lunamill config check` exits 1 and prints `.lunamill/config.yaml: code-host.branch-name: PATTERN can't be a git branch name: REASON`, with PATTERN as written and REASON the first that applies, in this order: `it has a space`, `it has a control character`, `it has X` for X the first of `..`, `//`, `@{`, `~`, `^`, `:`, `?`, `*`, `[`, or `\`; `it starts with -` or `it starts with /`; `it ends with /`, `it ends with .lock`, or `it ends with .`; or `a part starts with .` or `a part ends with .lock`, for a part between slashes.

### Requirement: A valid pattern

Lunamill SHALL behave as this line says: When the pattern has `{ticket}`, only known placeholders, and passes line 8, `lunamill config check` passes as it does today, printing `✓ The config is valid.`.

#### Scenario: A valid pattern

- **WHEN** the pattern has `{ticket}`, only known placeholders, and passes line 8
- **THEN** `lunamill config check` passes as it does today, printing `✓ The config is valid.`.
