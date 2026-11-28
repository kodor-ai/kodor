## MODIFIED Requirements

### Requirement: The organization's steps in full

Lunamill SHALL behave as this line says: When `lunamill init --org` ends, the line after `The steps in full:` is the address of "What each developer does next" in `docs/get-started/organization.md` at the installed release.

#### Scenario: The organization's steps in full

- **WHEN** `lunamill init --org` ends
- **THEN** The line after `The steps in full:` is the address of "What each developer does next" in `docs/get-started/organization.md` at the installed release.
