## ADDED Requirements

### Requirement: A held file names merge.automatic

Lunamill SHALL behave as this line says: When a file holds a pull request, the "Who merges" status reads `PATH: held by merge.automatic.deny` or `PATH: not in merge.automatic.allow`.

#### Scenario: A held file names merge.automatic

- **WHEN** a file holds a pull request
- **THEN** the "Who merges" status reads `PATH: held by merge.automatic.deny` or `PATH: not in merge.automatic.allow`.
