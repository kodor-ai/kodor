## MODIFIED Requirements

### Requirement: Which tickets are sent

Lunamill SHALL behave as this line says: When `lunamill telemetry report` runs with telemetry on, it sends one `ticket.state` event for each ticket with the lunamill label that its ticket system shows closed in the last 180 days, and one for each ticket with the label that is open after being reopened, however long ago it was reopened. Each one's state, time, and `id` are as before.

#### Scenario: Which tickets are sent

- **WHEN** `lunamill telemetry report` runs with telemetry on
- **THEN** it sends one `ticket.state` event for each ticket with the lunamill label that its ticket system shows closed in the last 180 days, and one for each ticket with the label that is open after being reopened, however long ago it was reopened. Each one's state, time, and `id` are as before.

## ADDED Requirements

### Requirement: Moves to Ready from the board sync

Lunamill SHALL behave as this line says: When the board sync succeeded in the same workflow run, `lunamill telemetry report` also sends one `ticket.status` with `to` `ready`, `from` null, and stage `refine` for each move of a ticket with the lunamill label to the board's Ready column in the last 180 days, as the board sync's job read them, with the move's time as `at`.

#### Scenario: Moves to Ready from the board sync

- **WHEN** the board sync succeeded in the same workflow run
- **THEN** `lunamill telemetry report` also sends one `ticket.status` with `to` `ready`, `from` null, and stage `refine` for each move of a ticket with the lunamill label to the board's Ready column in the last 180 days, as the board sync's job read them, with the move's time as `at`.

### Requirement: One ID for a move to Ready

Lunamill SHALL behave as this line says: When a `ticket.status` to `ready` read from the board's record is sent, its `id` is made from the ticket's home repository, its key there, and `at`, so it is the same whoever sends it. The home is read from the event's own `repo` and `ticket`: a `ticket` written `owner/name#N` is ticket N of `owner/name`, and any other is that key in `repo`.

#### Scenario: One ID for a move to Ready

- **WHEN** a `ticket.status` to `ready` read from the board's record is sent
- **THEN** its `id` is made from the ticket's home repository, its key there, and `at`, so it is the same whoever sends it. The home is read from the event's own `repo` and `ticket`: a `ticket` written `owner/name#N` is ticket N of `owner/name`, and any other is that key in `repo`.

### Requirement: Moves that were not handed over

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: Moves that were not handed over

- **WHEN** the board sync failed, or it succeeded and `LUNAMILL_READY_MOVES` is not set or is not the list the board job writes
- **THEN** the command prints `✗ Could not read the board's moves: the board sync failed.` for a failed sync, and `✗ Could not read the board's moves: the board sync did not hand them over.` otherwise, and goes on as a failed read does. An empty list is no moves to send, and prints no line. When the board sync was skipped or canceled, there are no moves to send and no line about them.

### Requirement: Moves read outside GitHub Actions

Lunamill SHALL behave as this line says: When the command runs outside GitHub Actions, it reads the board with the person's sign-in, then the moves. When that sign-in cannot read the board, it prints `✗ Could not read the board's moves: your sign-in can't see board B.`, with the board's number, and goes on as a failed read does. With the board part off it reads no moves and prints no line about them.

#### Scenario: Moves read outside GitHub Actions

- **WHEN** the command runs outside GitHub Actions
- **THEN** it reads the board with the person's sign-in, then the moves. When that sign-in cannot read the board, it prints `✗ Could not read the board's moves: your sign-in can't see board B.`, with the board's number, and goes on as a failed read does. With the board part off it reads no moves and prints no line about them.

### Requirement: The board job reads the moves

Lunamill SHALL behave as this line says: When the board sync's job runs, it reads the moves in a step of its own after "Write the board", with the token that step holds. A failure of that step does not fail the board sync.

#### Scenario: The board job reads the moves

- **WHEN** the board sync's job runs
- **THEN** it reads the moves in a step of its own after "Write the board", with the token that step holds. A failure of that step does not fail the board sync.

### Requirement: A move to Ready from ticket ready

Lunamill SHALL behave as this line says: When telemetry is on and `lunamill ticket ready N` has moved the card, it reads ticket N's moves with the person's sign-in and puts one `ticket.status` for each in the machine's queue, as the board sync's moves are sent. It builds none from its own clock. Where the ticket system keeps no record of board moves, it sends as it does today.

#### Scenario: A move to Ready from ticket ready

- **WHEN** telemetry is on and `lunamill ticket ready N` has moved the card
- **THEN** it reads ticket N's moves with the person's sign-in and puts one `ticket.status` for each in the machine's queue, as the board sync's moves are sent. It builds none from its own clock. Where the ticket system keeps no record of board moves, it sends as it does today.

## REMOVED Requirements

### Requirement: What a send prints

**Reason**: `lunamill telemetry report` prints one line for every kind of event it sends, as `telemetry-report` says.

**Migration**: None: the command is hidden.

### Requirement: The job that reports ticket states

**Reason**: The job is named "Report", and runs on a pull request's opening, reopening, marking ready, conversion to a draft, and closing, as `telemetry-report` says.

**Migration**: None.

### Requirement: The job's token and permissions

**Reason**: The Report job may also read pull requests and workflow runs, as `telemetry-report` says.

**Migration**: None.

### Requirement: The command is hidden

**Reason**: The command is `lunamill telemetry report`, hidden as `telemetry-report` says; `lunamill telemetry tickets` is gone.

**Migration**: Run `lunamill telemetry report` in place of `lunamill telemetry tickets`.
