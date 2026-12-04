## MODIFIED Requirements

### Requirement: A stale repository line

Lunamill SHALL behave as this line says: When `lunamill sync --check` runs on a pull request and the line names another repository than the one it is in, it prints `✗ repository: .lunamill/config.yaml says acme/web, and this pull request is in acme/website. Change the line and run lunamill sync.` and exits 1.

#### Scenario: A stale repository line

- **WHEN** `lunamill sync --check` runs on a pull request and the line names another repository than the one it is in
- **THEN** it prints `✗ repository: .lunamill/config.yaml says acme/web, and this pull request is in acme/website. Change the line and run lunamill sync.` and exits 1.
