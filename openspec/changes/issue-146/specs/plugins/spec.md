## MODIFIED Requirements

### Requirement: A plugin whose file is missing

Lunamill SHALL behave as this line says: When a plugin names a skill or an agent whose file does not exist, `lunamill config check` fails, naming the role's path and the missing file, unless it is one `lunamill sync` writes from a setting that is set: `lunamill-e2e-reviewer` with `commands.end-to-end`, and `lunamill-ui-reviewer` and the skill `lunamill-design` with `site`.

#### Scenario: A plugin whose file is missing

- **WHEN** a plugin names a skill or an agent whose file does not exist
- **THEN** `lunamill config check` fails, naming the role's path and the missing file, unless it is one `lunamill sync` writes from a setting that is set: `lunamill-e2e-reviewer` with `commands.end-to-end`, and `lunamill-ui-reviewer` and the skill `lunamill-design` with `site`.
