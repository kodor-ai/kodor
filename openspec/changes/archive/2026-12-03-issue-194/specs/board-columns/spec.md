## MODIFIED Requirements

### Requirement: Ready takes one column

Lunamill SHALL behave as this line says: When `ready` is a list, `lunamill config check` fails with `.lunamill/config.yaml: tickets.columns.ready: must be one column, or none: only a ticket you approved goes there`.

#### Scenario: Ready takes one column

- **WHEN** `ready` is a list
- **THEN** `lunamill config check` fails with `.lunamill/config.yaml: tickets.columns.ready: must be one column, or none: only a ticket you approved goes there`.

### Requirement: A list names at least one column

Lunamill SHALL behave as this line says: When a state's list is empty, `lunamill config check` fails with `.lunamill/config.yaml: tickets.columns.<key>: must name at least one column`.

#### Scenario: A list names at least one column

- **WHEN** a state's list is empty
- **THEN** `lunamill config check` fails with `.lunamill/config.yaml: tickets.columns.<key>: must name at least one column`.

### Requirement: A column is named once

Lunamill SHALL behave as this line says: When a name appears in two states, `lunamill config check` fails with `.lunamill/config.yaml: tickets.columns.<key>: names the same column as <other key>`, as it does for single names today. When a name appears twice in one list, the message is `names <name> twice`.

#### Scenario: A column is named once

- **WHEN** a name appears in two states, or twice in one list
- **THEN** `lunamill config check` fails with `.lunamill/config.yaml: tickets.columns.<key>: names the same column as <other key>`, as it does for single names today. When a name appears twice in one list, the message is `names <name> twice`.

### Requirement: A board needs tickets.columns

Lunamill SHALL behave as this line says: When `tickets.board` is set and the settings in effect have no `tickets.columns`, or an empty or null one, every command that reads the settings, `lunamill config check` included, exits 1 with `.lunamill/config.yaml: tickets.columns: is required with tickets.board: run lunamill init to choose which of board N's columns shows each state`.

#### Scenario: A board needs tickets.columns

- **WHEN** `tickets.board` is set and the settings in effect have no `tickets.columns`, or an empty or null one
- **THEN** every command that reads the settings, `lunamill config check` included, exits 1 with `.lunamill/config.yaml: tickets.columns: is required with tickets.board: run lunamill init to choose which of board N's columns shows each state`.

### Requirement: Every state left out is named

Lunamill SHALL behave as this line says: When `tickets.board` is set and `tickets.columns` leaves out two or more of the six states, every command that reads the settings exits 1 with one message naming each state left out, worded as the scenario gives it.

#### Scenario: Every state left out is named

- **WHEN** `tickets.board` is set and `tickets.columns` leaves out two or more of the six states
- **THEN** every command that reads the settings exits 1 with `.lunamill/config.yaml: tickets.columns: STATES have no column: give each a column, a list of columns, or none, or run lunamill init to choose them`. STATES names each state left out in the order backlog, refining, ready, building, review, done, joined with the Oxford comma: `building and done`, `refining, building, and done`.

### Requirement: One state left out

Lunamill SHALL behave as this line says: When `tickets.columns` leaves out exactly one state, the message is `.lunamill/config.yaml: tickets.columns: STATE has no column: give it a column, a list of columns, or none, or run lunamill init to choose it`.

#### Scenario: One state left out

- **WHEN** `tickets.columns` leaves out exactly one state
- **THEN** the message is `.lunamill/config.yaml: tickets.columns: STATE has no column: give it a column, a list of columns, or none, or run lunamill init to choose it`.

### Requirement: Statuses need tickets.columns

Lunamill SHALL behave as this line says: When the ticket system's adapter has statuses of its own and the settings in effect have no `tickets.columns`, every command that reads the settings exits 1 with `.lunamill/config.yaml: tickets.columns: is required with tickets.type: TYPE: run lunamill init to choose which status shows each state`. GitHub Issues has none, so on GitHub "A board needs tickets.columns" stays as it is.

#### Scenario: Statuses need tickets.columns

- **WHEN** the ticket system's adapter has statuses of its own and the settings in effect have no `tickets.columns`
- **THEN** every command that reads the settings exits 1 with `.lunamill/config.yaml: tickets.columns: is required with tickets.type: TYPE: run lunamill init to choose which status shows each state`. GitHub Issues has none, so on GitHub "A board needs tickets.columns" stays as it is.

### Requirement: The board check needs every listed name

Lunamill SHALL behave as this line says: `lunamill doctor`'s and init's `Board N has every column the config names` passes only when the board has every listed name.

#### Scenario: The board check needs every listed name

- **WHEN** `lunamill doctor` or init checks the board with a state given a list
- **THEN** `Board N has every column the config names` passes only when the board has every listed name.
