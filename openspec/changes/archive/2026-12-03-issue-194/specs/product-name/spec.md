## MODIFIED Requirements

### Requirement: Old settings are not read

Lunamill SHALL behave as this line says: When `lunamill` runs in a repository that has `.claude/factory.yaml` and no `.lunamill/config.yaml`, it treats the repository as not set up, as it treats any repository without `.lunamill/config.yaml`.

#### Scenario: Old settings are not read

- **WHEN** `lunamill` runs in a repository that has `.claude/factory.yaml` and no `.lunamill/config.yaml`
- **THEN** it treats the repository as not set up, as it treats any repository without `.lunamill/config.yaml`.
