## MODIFIED Requirements

### Requirement: The wrong kind in a role

Lunamill SHALL behave as this line says: When a role that takes a skill names an `agent`, or one that takes an agent names a `skill`, `lunamill config check` fails with `.lunamill/config.yaml: KEY: names a skill` or `KEY: names an agent`, KEY being the role's path, such as `plugins.build.reviewers[0]`.

#### Scenario: The wrong kind in a role

- **WHEN** a role that takes a skill names an `agent`, or one that takes an agent names a `skill`
- **THEN** `lunamill config check` fails with `.lunamill/config.yaml: KEY: names a skill` or `KEY: names an agent`, KEY being the role's path, such as `plugins.build.reviewers[0]`.

### Requirement: Missing labels or files

Lunamill SHALL behave as this line says: When a builder has no `labels`, or a build reviewer or a resolver has no `files`, `lunamill config check` fails with `.lunamill/config.yaml: KEY.labels: is required` or `KEY.files: is required`.

#### Scenario: Missing labels or files

- **WHEN** a builder has no `labels`, or a build reviewer or a resolver has no `files`
- **THEN** `lunamill config check` fails with `.lunamill/config.yaml: KEY.labels: is required` or `KEY.files: is required`.

### Requirement: A pattern that matches nothing

Lunamill SHALL behave as this line says: When a `files` pattern of any role matches no file in the repository, `lunamill config check` prints `? .lunamill/config.yaml:` with the role's path and the pattern, as its other warnings read, and still exits 0.

#### Scenario: A pattern that matches nothing

- **WHEN** a `files` pattern of any role matches no file in the repository
- **THEN** `lunamill config check` prints `? .lunamill/config.yaml:` with the role's path and the pattern, as its other warnings read, and still exits 0.

### Requirement: The end-to-end reviewer needs the command

Lunamill SHALL behave as this line says: When `plugins.test.reviewers` lists `lunamill-e2e-reviewer` and `commands.end-to-end` is not set, `lunamill config check` fails with `.lunamill/config.yaml: commands.end-to-end: is required to list lunamill-e2e-reviewer`.

#### Scenario: The end-to-end reviewer needs the command

- **WHEN** `plugins.test.reviewers` lists `lunamill-e2e-reviewer` and `commands.end-to-end` is not set
- **THEN** `lunamill config check` fails with `.lunamill/config.yaml: commands.end-to-end: is required to list lunamill-e2e-reviewer`.
