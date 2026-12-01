# telemetry-ticket-state Specification

## Purpose

Whether each ticket is done, as its ticket system says: the `ticket.state` event `lunamill telemetry tickets` sends to lunamill.ai, and the job in `run-tickets.yml` that runs it.

## Requirements

### Requirement: Which tickets are sent

Lunamill SHALL behave as this line says: When `lunamill telemetry tickets` runs with telemetry on, it sends one `ticket.state` event for each ticket with the lunamill label that its ticket system shows closed in the last 180 days, and one for each ticket with the label that is open after being reopened, however long ago it was reopened.

#### Scenario: Which tickets are sent

- **WHEN** `lunamill telemetry tickets` runs with telemetry on
- **THEN** it sends one `ticket.state` event for each ticket with the lunamill label that its ticket system shows closed in the last 180 days, and one for each ticket with the label that is open after being reopened, however long ago it was reopened.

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

### Requirement: What a send prints

Lunamill SHALL behave as this line says: When the app accepts the request, it prints `Sent N ticket states.`, or `No ticket states to send.` when there were none, and exits 0. When the app lists some of them as rejected, as an app that does not know `ticket.state` yet does, it prints `Sent N ticket states; the app rejected M.` and exits 0.

#### Scenario: What a send prints

- **WHEN** the app accepts the request
- **THEN** it prints `Sent N ticket states.`, or `No ticket states to send.` when there were none, and exits 0; when the app lists some of them as rejected, it prints `Sent N ticket states; the app rejected M.` and exits 0.

### Requirement: The job that reports ticket states

Lunamill SHALL behave as this line says: A job named "Report ticket states" in `run-tickets.yml` runs it when a pull request from the repository itself, not Dependabot's, closes; at the nightly 07:00 UTC run; and when the board sync is started by hand. It runs after "Sync the board" when that runs, and whether or not the repository has the board part on.

#### Scenario: The job that reports ticket states

- **WHEN** a pull request from the repository itself, not Dependabot's, closes; the nightly 07:00 UTC run starts; or the board sync is started by hand
- **THEN** a job named "Report ticket states" in `run-tickets.yml` runs it, after "Sync the board" when that runs, and whether or not the repository has the board part on.

### Requirement: The job's token and permissions

Lunamill SHALL behave as this line says: Only that job gets the telemetry token, and it may only read the repository's contents and issues.

#### Scenario: The job's token and permissions

- **WHEN** `run-tickets.yml` runs
- **THEN** only the "Report ticket states" job gets the telemetry token, and it may only read the repository's contents and issues.

### Requirement: The ticket.state event

Lunamill SHALL behave as this line says: `validateEvent` accepts a `ticket.state` event whose `data.state` is `open`, `completed`, or `not planned`, and refuses any other.

#### Scenario: The ticket.state event

- **WHEN** `validateEvent` checks a `ticket.state` event
- **THEN** it accepts one whose `data.state` is `open`, `completed`, or `not planned`, and refuses any other.

### Requirement: The command is hidden

Lunamill SHALL behave as this line says: `lunamill --help` and the docs do not show `lunamill telemetry tickets`, as for the rest of `lunamill telemetry`.

#### Scenario: The command is hidden

- **WHEN** a person reads `lunamill --help` or the docs
- **THEN** neither shows `lunamill telemetry tickets`, as for the rest of `lunamill telemetry`.
