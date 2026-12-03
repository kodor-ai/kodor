## MODIFIED Requirements

### Requirement: A marked skill

Lunamill SHALL behave as this line says: When a skill's `source` is `lunamill`, or its instructions hold the text `lunamill skill end`, it is marked: it stays open until an end mark names it, another run of the same skill starts, or line 49 ends it.

#### Scenario: A marked skill

- **WHEN** a skill's `source` is `lunamill`, or its instructions hold the text `lunamill skill end`
- **THEN** It is marked: it stays open until an end mark names it, another run of the same skill starts, or line 49 ends it.
