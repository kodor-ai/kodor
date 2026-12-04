## MODIFIED Requirements

### Requirement: Valid rules values are accepted

Lunamill SHALL behave as this line says: When `.lunamill/config.yaml` sets `rules.small-change-lines` or `pr-review.rounds` to a whole number above zero, `lunamill config check` accepts it.

#### Scenario: Valid rules values are accepted

- **WHEN** `.lunamill/config.yaml` sets `rules.small-change-lines` or `pr-review.rounds` to a whole number above zero
- **THEN** `lunamill config check` accepts it.

### Requirement: Invalid rules values are refused

Lunamill SHALL behave as this line says: When either is set to anything else, `lunamill config check` fails with `.lunamill/config.yaml: rules.KEY: must be a whole number above zero`.

#### Scenario: Invalid rules values are refused

- **WHEN** either is set to anything else
- **THEN** `lunamill config check` fails with `.lunamill/config.yaml: rules.KEY: must be a whole number above zero`.

### Requirement: The small-change number reaches the rules

Lunamill SHALL behave as this line says: When `rules.small-change-lines` is set, `lunamill sync` writes `.lunamill/rules.md` with that number in place of 30 in "under about 30 lines".

#### Scenario: The small-change number reaches the rules

- **WHEN** `rules.small-change-lines` is set
- **THEN** `lunamill sync` writes `.lunamill/rules.md` with that number in place of 30 in "under about 30 lines".

### Requirement: The files sync writes

Lunamill SHALL behave as this line says: When `lunamill sync` writes a repository's files, it writes the rules to `.lunamill/rules.md`, adds the line `@.lunamill/rules.md` to `CLAUDE.md` when it is missing, writes each skill to `.claude/skills/lunamill-NAME/SKILL.md` and each agent to `.claude/agents/lunamill-NAME.md`, and the review instructions to `.github/lunamill-review.md`.

#### Scenario: The files sync writes

- **WHEN** `lunamill sync` writes a repository's files
- **THEN** it writes the rules to `.lunamill/rules.md`, adds the line `@.lunamill/rules.md` to `CLAUDE.md` when it is missing, writes each skill to `.claude/skills/lunamill-NAME/SKILL.md` and each agent to `.claude/agents/lunamill-NAME.md`, and the review instructions to `.github/lunamill-review.md`.
