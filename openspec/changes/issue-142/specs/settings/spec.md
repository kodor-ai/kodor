## ADDED Requirements

### Requirement: Version 2 is refused

Lunamill SHALL behave as this line says: When `lunamill config check` reads `version: 2`, it fails with `.claude/lunamill.yaml: version: must be 1`, with no address.

#### Scenario: Version 2 is refused

- **WHEN** `lunamill config check` reads `version: 2`
- **THEN** It fails with `.claude/lunamill.yaml: version: must be 1`, with no address.

## REMOVED Requirements

### Requirement: Version 2 is told to move

**Reason**: Ticket 142 removes the upgrade note the error linked to.

**Migration**: None.
