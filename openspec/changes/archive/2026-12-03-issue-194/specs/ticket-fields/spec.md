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

### Requirement: Doctor checks the ticket fields

Lunamill SHALL behave as this line says: When the settings name at least one ticket field, `lunamill doctor` and init's closing checks print `✓ <repository>'s tickets have every field the config names` when each exists and holds text. The scenario gives the whole behavior.

#### Scenario: Doctor checks the ticket fields

- **WHEN** the settings name at least one ticket field
- **THEN** `lunamill doctor` and init's closing checks print `✓ <repository>'s tickets have every field the config names` when each exists and holds text. Otherwise they print a `✗` line for each that fails: `<repository>'s tickets have no field called <field>, which tickets.fields.<key> names`, or `<field>, which tickets.fields.<key> names, doesn't hold text`. With none named, neither prints a line about ticket fields.
