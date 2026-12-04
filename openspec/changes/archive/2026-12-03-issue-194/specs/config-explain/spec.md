## MODIFIED Requirements

### Requirement: Explain prints the settings filled in

Lunamill SHALL behave as this line says: When `lunamill config explain` runs, it prints the settings as YAML, in `.lunamill/config.yaml`'s key order, with every default filled in, and exits 0.

#### Scenario: Explain prints the settings filled in

- **WHEN** `lunamill config explain` runs
- **THEN** it prints the settings as YAML, in `.lunamill/config.yaml`'s key order, with every default filled in, and exits 0.

### Requirement: A value that replaces a preset's is marked

Lunamill SHALL behave as this line says: When a value in `.lunamill/config.yaml` replaces a preset's, its line ends with `# over NAME`. A value only `.lunamill/config.yaml` sets has no comment, as today.

#### Scenario: A value that replaces a preset's is marked

- **WHEN** a value in `.lunamill/config.yaml` replaces a preset's
- **THEN** its line ends with `# over NAME`. A value only `.lunamill/config.yaml` sets has no comment, as today.

### Requirement: Explain prints the file's order

Lunamill SHALL behave as this line says: When `lunamill config explain` runs, it prints `version`, `repository`, `presets`, `tickets`, `code-host`, `specs`, `commands`, `site`, `builds`, `cloud`, `plugins`, `pr-review`, `merge`, and `rules`, in that order, with `cloud`, `merge.automatic`, and `merge.approval-policies` as blocks, and `pr-review` always as a block of `enabled` and `rounds`, each default marked `# default`. `.lunamill/config.lock` holds the same.

#### Scenario: Explain prints the file's order

- **WHEN** `lunamill config explain` runs
- **THEN** it prints `version`, `repository`, `presets`, `tickets`, `code-host`, `specs`, `commands`, `site`, `builds`, `cloud`, `plugins`, `pr-review`, `merge`, and `rules`, in that order, with `cloud`, `merge.automatic`, and `merge.approval-policies` as blocks, and `pr-review` always as a block of `enabled` and `rounds`, each default marked `# default`. `.lunamill/config.lock` holds the same.
