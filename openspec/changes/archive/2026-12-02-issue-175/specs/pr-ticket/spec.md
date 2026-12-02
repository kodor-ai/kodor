## MODIFIED Requirements

### Requirement: Other pull request events name no ticket

Lunamill SHALL behave as this line says: When a command sends an event that names a pull request, other than `pr.ticket`, it names no ticket: `pr.state` and `ci.run` from the read of a pull request, and the `session.usage` and `session.active` of `lunamill pr cost`.

#### Scenario: Other pull request events name no ticket

- **WHEN** a command sends an event that names a pull request, other than `pr.ticket`
- **THEN** it names no ticket: `pr.state` and `ci.run` from the read of a pull request, and the `session.usage` and `session.active` of `lunamill pr cost`.
