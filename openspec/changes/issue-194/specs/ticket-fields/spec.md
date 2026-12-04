## MODIFIED Requirements

### Requirement: Two keys name one ticket field

Lunamill SHALL behave as this line says: When two ticket-side keys name the same ticket field, other than `spec` and `acceptance-criteria`, `lunamill config check` fails with `.lunamill/config.yaml: tickets.fields.<key>: names the same field as <other key>`.

#### Scenario: Two keys name one ticket field

- **WHEN** two ticket-side keys name the same ticket field, other than `spec` and `acceptance-criteria`
- **THEN** `lunamill config check` fails with `.lunamill/config.yaml: tickets.fields.<key>: names the same field as <other key>`.

### Requirement: A key of the repository's own heading

Lunamill SHALL behave as this line says: A key under `tickets.fields` other than the eight Lunamill knows is the repository's own heading. When it isn't lowercase words joined by hyphens, `lunamill config check` fails with `.lunamill/config.yaml: tickets.fields.<key>: must be a heading in lowercase, with hyphens for spaces`.

#### Scenario: A key of the repository's own heading

- **WHEN** `tickets.fields` has a key other than the eight Lunamill knows
- **THEN** A key under `tickets.fields` other than the eight Lunamill knows is the repository's own heading. When it isn't lowercase words joined by hyphens, `lunamill config check` fails with `.lunamill/config.yaml: tickets.fields.<key>: must be a heading in lowercase, with hyphens for spaces`.
