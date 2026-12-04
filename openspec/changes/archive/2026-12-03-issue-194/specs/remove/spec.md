## MODIFIED Requirements

### Requirement: Lunamill's files are deleted

`lunamill remove` SHALL delete Lunamill's files when told to go ahead.

#### Scenario: Lunamill's files are deleted

- **WHEN** going ahead
- **THEN** it deletes `.lunamill/config.yaml`, `.lunamill/config.lock`, `.lunamill/rules.md`, every `.claude/skills/lunamill-*/` and `.claude/agents/lunamill-*.md`, `.github/workflows/lunamill.yml` and every `.github/workflows/lunamill-*.yml`, and `.github/lunamill-review.md`.

### Requirement: Settings that cannot be read

`lunamill remove` SHALL read the config before deleting anything, and
fall back to today's tools when it cannot.

#### Scenario: Settings that cannot be read

- **WHEN** `.lunamill/config.yaml` is missing or cannot be read when `remove` reads it, before deleting anything
- **THEN** it prints one line saying so, with the reason, and names what today's tools (GitHub, GitHub Issues, GitHub Actions, and Claude Code) leave behind.

### Requirement: Remove deletes what presets shipped

Lunamill SHALL behave as this line says: When `lunamill remove` goes ahead, it also deletes `.lunamill/choices.yaml` and every agent and skill a preset shipped, as the lock lists them.

#### Scenario: Remove deletes what presets shipped

- **WHEN** `lunamill remove` goes ahead
- **THEN** it also deletes `.lunamill/choices.yaml` and every agent and skill a preset shipped, as the lock lists them.

## ADDED Requirements

### Requirement: Remove leaves the rest of .lunamill

Lunamill SHALL behave as this line says: When `lunamill remove` goes ahead, it leaves every file under `.lunamill/` it does not delete, such as `change-types.md` and the approval policies, and deletes `.lunamill/` when that leaves it empty.

#### Scenario: Remove leaves the rest of .lunamill

- **WHEN** `lunamill remove` goes ahead
- **THEN** It leaves every file under `.lunamill/` it does not delete, such as `change-types.md` and the approval policies, and deletes `.lunamill/` when that leaves it empty.
