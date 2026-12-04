## MODIFIED Requirements

### Requirement: Init names the board's columns

Lunamill SHALL behave as this line says: When `lunamill init` will use an existing board that lacks a column for one of the six states, and neither the settings nor a preset has `tickets.columns`, init names the board's columns in board order and suggests a column for each state, after the poller question and before the plan.

#### Scenario: Init names the board's columns

- **WHEN** `lunamill init` will use a board that already exists, the board has at least one column, its Status field lacks a column for at least one of the six states, matched by Lunamill's own names ignoring capitals, and neither `.lunamill/config.yaml` nor a preset the repository follows has `tickets.columns`
- **THEN** init prints `Board N has the columns A, B, C, and D.`, with the names in board order. Then it suggests a column for each state. This comes after the question of where the poller runs and before the plan.

### Requirement: Init reads a file missing only states

Lunamill SHALL behave as this line says: When `.lunamill/config.yaml` fails only by lines 1 to 3, `lunamill init` reads it rather than stopping with `Fix it, then run init again.`. A file with any other fault still stops it so.

#### Scenario: Init reads a file missing only states

- **WHEN** `.lunamill/config.yaml` fails only by lines 1 to 3
- **THEN** `lunamill init` reads it rather than stopping with `Fix it, then run init again.`. A file with any other fault still stops it so.

### Requirement: A ready column when builds from the board turn on

Lunamill SHALL behave as this line says: When a re-run of `lunamill init` turns on builds from the board, and the settings have `tickets.columns.ready: none`, init says so and asks which column shows ready, without asking the agent and without offering "No column". When a re-run that turns on builds from the board answers `Which column shows ready?` with `Add a column called "Ready"`, init writes `ready: Ready`, and adds the column.

#### Scenario: A ready column when builds from the board turn on

- **WHEN** a re-run of `lunamill init` turns on "Builds that start when you move a card to Ready", and the settings have `tickets.columns.ready: none`
- **THEN** init prints `Builds from the board start when a ticket moves to the ready column,` and `and your config gives ready no column.`, after the question of where the poller runs. Then it asks `Which column shows ready?`, without asking the agent. It offers the board's columns in board order and, when the board has no Ready column, `Add a column called "Ready"`, but no "No column". A column that already shows another state gets line 11's message, and the question is asked again. Add writes `ready: Ready`, and init adds the column. A board column writes `ready: <its name>`.

### Requirement: A re-run that asks nothing

Lunamill SHALL behave as this line says: When line 14 fills in every missing state, init asks nothing. It prints `Your config gives no column to STATES.`, STATES joined as in line 2 but with `or` (`building or done`), then `Board N has a column of Lunamill's name for each:`, a blank line, and the `State      Column` table of all six states as they will be written, and writes them.

#### Scenario: A re-run that asks nothing

- **WHEN** line 14 fills in every missing state
- **THEN** init asks nothing. It prints `Your config gives no column to STATES.`, STATES joined as in line 2 but with `or` (`building or done`), then `Board N has a column of Lunamill's name for each:`, a blank line, and the `State      Column` table of all six states as they will be written, and writes them.

### Requirement: A re-run asks for a state it cannot fill

Lunamill SHALL behave as this line says: When a missing state has no column of Lunamill's name on the board, or one a written state already names, init says why and asks which column shows it, as `Change some` does, then confirms the table, as the scenario gives it.

#### Scenario: A re-run asks for a state it cannot fill

- **WHEN** a missing state has no column of Lunamill's name on the board
- **THEN** init prints `Your config gives no column to STATE, and board N has no NAME column.`; when the board has it but a written state names it, `Your config gives no column to STATE, and NAME already shows OTHER.`. Either way it asks `Which column shows STATE?`, offering what `Change some` offers for that state, with the same rule for one column for two states. It does so once for each such state, in table order, and prints no line for the missing states line 14 filled in. Then it shows the table of all six states and asks `Use these columns?`, as after `Change some`.
