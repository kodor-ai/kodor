# telemetry-ticket-state Specification

## Purpose

Whether each ticket is done, as its ticket system says, and when its card moved to Ready: the `ticket.state` events `lunamill telemetry report` sends to lunamill.ai, and the job in `run-tickets.yml` that runs it.

## Requirements

### Requirement: Which tickets are sent

Lunamill SHALL behave as this line says: When `lunamill telemetry report` runs with telemetry on, it sends one `ticket.state` event for each ticket with the lunamill label that its ticket system shows closed in the last 180 days, and one for each ticket with the label that is open after being reopened, however long ago it was reopened. Each one's state, time, and `id` are as before.

#### Scenario: Which tickets are sent

- **WHEN** `lunamill telemetry report` runs with telemetry on
- **THEN** it sends one `ticket.state` event for each ticket with the lunamill label that its ticket system shows closed in the last 180 days, and one for each ticket with the label that is open after being reopened, however long ago it was reopened. Each one's state, time, and `id` are as before.

### Requirement: A ticket's state

Lunamill SHALL behave as this line says: A ticket closed as completed is sent as `completed`; one closed as not planned or as a duplicate as `not planned`; a closed GitHub issue with no reason as `completed`; a reopened ticket that is open as `open`.

#### Scenario: A ticket's state

- **WHEN** a ticket's state is sent
- **THEN** a ticket closed as completed is sent as `completed`; one closed as not planned or as a duplicate as `not planned`; a closed GitHub issue with no reason as `completed`; a reopened ticket that is open as `open`.

### Requirement: When the state began, and where

Lunamill SHALL behave as this line says: The event's `at` is when the ticket system says the state began: when the ticket closed, or when it was last reopened. Its `ticket` is the ticket's key, its `repo` the repository the command runs in, and its `pr` and `stage` are null.

#### Scenario: When the state began, and where

- **WHEN** a ticket's state is sent
- **THEN** the event's `at` is when the ticket system says the state began: when the ticket closed, or when it was last reopened. Its `ticket` is the ticket's key, its `repo` the repository the command runs in, and its `pr` and `stage` are null.

### Requirement: One ID for one fact

Lunamill SHALL behave as this line says: The event's `id` is the same every time for the same ticket, state, and `at`, whichever repository sends it, and differs when any of the three differs.

#### Scenario: One ID for one fact

- **WHEN** a ticket's state is sent
- **THEN** the event's `id` is the same every time for the same ticket, state, and `at`, whichever repository sends it, and differs when any of the three differs.

### Requirement: Nothing read with telemetry off

Lunamill SHALL behave as this line says: When telemetry is off or there is no key, it reads no tickets, sends nothing, prints `Telemetry is off: sent nothing.`, and exits 0.

#### Scenario: Nothing read with telemetry off

- **WHEN** telemetry is off or there is no key
- **THEN** it reads no tickets, sends nothing, prints `Telemetry is off: sent nothing.`, and exits 0.

### Requirement: Sent now, and on their own

Lunamill SHALL behave as this line says: It sends the events in the same run and keeps none for a later one, and it neither sends nor removes any other event waiting to be sent from the machine. When the app cannot be reached or refuses the request, it prints the reason and exits 1.

#### Scenario: Sent now, and on their own

- **WHEN** the app cannot be reached or refuses the request
- **THEN** it prints the reason and exits 1, keeps none of the events for a later run, and neither sends nor removes any other event waiting to be sent from the machine.

### Requirement: The ticket.state event

Lunamill SHALL behave as this line says: `validateEvent` accepts a `ticket.state` event whose `data.state` is `open`, `completed`, or `not planned`, and refuses any other.

#### Scenario: The ticket.state event

- **WHEN** `validateEvent` checks a `ticket.state` event
- **THEN** it accepts one whose `data.state` is `open`, `completed`, or `not planned`, and refuses any other.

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
