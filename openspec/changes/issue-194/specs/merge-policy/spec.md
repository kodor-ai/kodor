## ADDED Requirements

### Requirement: Lunamill's own folder

Lunamill SHALL behave as this line says: When the merge policy sorts a pull request's files, a file under `.lunamill/` is one of Lunamill's files, as one under `.claude/` or `.github/` is, so the pull request waits for the owner.

#### Scenario: Lunamill's own folder

- **WHEN** the merge policy sorts a pull request's files
- **THEN** A file under `.lunamill/` is one of Lunamill's files, as one under `.claude/` or `.github/` is, so the pull request waits for the owner.
