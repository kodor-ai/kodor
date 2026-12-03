## REMOVED Requirements

### Requirement: Files on build-setup

**Reason**: The setting is `commands.before-cloud-session` now.

**Migration**: None.

## ADDED Requirements

### Requirement: Files on before-cloud-session

Lunamill SHALL behave as this line says: When an item of `commands.before-cloud-session` has `files`, `lunamill config check` fails with `.claude/lunamill.yaml: commands.before-cloud-session[N].files: it runs before there is a change, so every command runs. Leave files out`.

#### Scenario: Files on before-cloud-session

- **WHEN** an item of `commands.before-cloud-session` has `files`
- **THEN** `lunamill config check` fails with `.claude/lunamill.yaml: commands.before-cloud-session[N].files: it runs before there is a change, so every command runs. Leave files out`.
