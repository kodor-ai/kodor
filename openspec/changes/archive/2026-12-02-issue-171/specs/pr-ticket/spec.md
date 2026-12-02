## MODIFIED Requirements

### Requirement: Other pull request events name no ticket

Lunamill SHALL behave as this line says: Every event that names a pull request, other than `pr.ticket`, names no ticket, the `session.work` of `lunamill pr cost` included.

#### Scenario: Other pull request events name no ticket

- **WHEN** a command sends an event that names a pull request, other than `pr.ticket`
- **THEN** Every event that names a pull request, other than `pr.ticket`, names no ticket, the `session.work` of `lunamill pr cost` included.
