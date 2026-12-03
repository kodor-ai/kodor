## MODIFIED Requirements

### Requirement: Parts that are off and empty defaults print as comments

Lunamill SHALL behave as this line says: When the site is off, or a setting's default is no value (`tickets.board`, `site.pages`, `site.design-guide`, `commands.test-one`, `commands.end-to-end`, `commands.coverage`, or a mockups plugin where there is none), it prints a comment line in its place: `# site: off`, `# board: none (default)`, `# pages: found by Lunamill (default)`, `# design-guide: none (default)`, `# test-one: none (default)`, `# end-to-end: none (default)`, `# coverage: none (default)`, or `# mockups: none (default)`.

#### Scenario: Parts that are off and empty defaults print as comments

- **WHEN** the site is off, or a setting's default is no value (`tickets.board`, `site.pages`, `site.design-guide`, `commands.test-one`, `commands.end-to-end`, `commands.coverage`, or a mockups plugin where there is none)
- **THEN** it prints a comment line in its place: `# site: off`, `# board: none (default)`, `# pages: found by Lunamill (default)`, `# design-guide: none (default)`, `# test-one: none (default)`, `# end-to-end: none (default)`, `# coverage: none (default)`, or `# mockups: none (default)`.

### Requirement: Explain prints commands

Lunamill SHALL behave as this line says: When `lunamill config explain` runs, it prints a `commands` block holding `before-cloud-session`, `before-commit`, `gate`, and `relock`, and a comment line in place of each of `test-one`, `end-to-end`, and `coverage` that is not set: `# test-one: none (default)`, `# end-to-end: none (default)`, `# coverage: none (default)`.

#### Scenario: Explain prints commands

- **WHEN** `lunamill config explain` runs
- **THEN** it prints a `commands` block holding `before-cloud-session`, `before-commit`, `gate`, and `relock`, and a comment line in place of each of `test-one`, `end-to-end`, and `coverage` that is not set: `# test-one: none (default)`, `# end-to-end: none (default)`, `# coverage: none (default)`.

### Requirement: Explain prints approval policies

Lunamill SHALL behave as this line says: When the settings have `merge.approval-policies`, `lunamill config explain` prints each policy, under `merge`, with each item's line marked with the layer it came from.

#### Scenario: Explain prints approval policies

- **WHEN** the settings have `merge.approval-policies`
- **THEN** `lunamill config explain` prints each policy, under `merge`, with each item's line marked with the layer it came from.

## ADDED Requirements

### Requirement: Explain prints the file's order

Lunamill SHALL behave as this line says: When `lunamill config explain` runs, it prints `version`, `repository`, `presets`, `tickets`, `code-host`, `specs`, `commands`, `site`, `builds`, `cloud`, `plugins`, `pr-review`, `merge`, and `rules`, in that order, with `cloud`, `merge.automatic`, and `merge.approval-policies` as blocks, and `pr-review` always as a block of `enabled` and `rounds`, each default marked `# default`. `.claude/lunamill.lock` holds the same.

#### Scenario: Explain prints the file's order

- **WHEN** `lunamill config explain` runs
- **THEN** it prints `version`, `repository`, `presets`, `tickets`, `code-host`, `specs`, `commands`, `site`, `builds`, `cloud`, `plugins`, `pr-review`, `merge`, and `rules`, in that order, with `cloud`, `merge.automatic`, and `merge.approval-policies` as blocks, and `pr-review` always as a block of `enabled` and `rounds`, each default marked `# default`. `.claude/lunamill.lock` holds the same.
