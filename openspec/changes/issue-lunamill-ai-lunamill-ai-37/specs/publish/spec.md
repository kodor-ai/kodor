## MODIFIED Requirements

### Requirement: A run's usage sent from Publish

Lunamill SHALL behave as this line says: When `LUNAMILL_TELEMETRY_TOKEN` is set and a build, answer, conflict, or dependency run's Publish ends, it sends that run's `session.usage`, one per model, `pr.state` `opened` and one `pr.ticket` naming the run's ticket when the run opened a pull request, and `stage.ended` with the run's outcome, each with the run's kind as its stage.

#### Scenario: A run's usage sent from Publish

- **WHEN** `LUNAMILL_TELEMETRY_TOKEN` is set and a build, answer, conflict, or dependency run's Publish ends
- **THEN** it sends that run's `session.usage`, one per model, `pr.state` `opened` and one `pr.ticket` naming the run's ticket when the run opened a pull request, and `stage.ended` with the run's outcome, each with the run's kind as its stage.

## ADDED Requirements

### Requirement: A run's events with a pull request name no ticket

Lunamill SHALL behave as this line says: When the run has a pull request, every event in "A run's usage sent from Publish" other than `pr.ticket` names no ticket; a run with none names its ticket, as today.

#### Scenario: A run's events with a pull request name no ticket

- **WHEN** the run has a pull request
- **THEN** every event in "A run's usage sent from Publish" other than `pr.ticket` names no ticket; a run with none names its ticket, as today.

### Requirement: A session's --ticket on pr open

Lunamill SHALL behave as this line says: When a build session asks for `lunamill pr open` with `--ticket KEY`, Publish accepts it, ignores KEY, and opens the pull request without the flag: the run's ticket is the one stated, so a session cannot state another. The `pr open` Publish runs records no event, as "The session's asked commands record nothing" already says, so the run sends one statement.

#### Scenario: A session's --ticket on pr open

- **WHEN** a build session asks for `lunamill pr open` with `--ticket KEY`
- **THEN** Publish accepts it, ignores KEY, and opens the pull request without the flag, and the run sends one statement, naming the run's ticket.

### Requirement: A session cannot state a pull request's ticket

Lunamill SHALL behave as this line says: When a cloud session asks for `lunamill pr ticket`, Publish refuses it as "a session can't ask for this", like any command not in "What it may be asked".

#### Scenario: A session cannot state a pull request's ticket

- **WHEN** a cloud session asks for `lunamill pr ticket`
- **THEN** Publish refuses it as "a session can't ask for this", like any command not in "What it may be asked".
