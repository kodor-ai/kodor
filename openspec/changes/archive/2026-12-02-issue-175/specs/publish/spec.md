## MODIFIED Requirements

### Requirement: A run's usage sent from Publish

Lunamill SHALL behave as this line says: When `LUNAMILL_TELEMETRY_TOKEN` is set and a build, answer, conflict, or dependency run's Publish ends, it sends that run's `session.usage`, one per model, one `pr.ticket` naming the run's ticket when the run opened a pull request, and `stage.ended` with the run's outcome, each with the run's kind as its stage. It builds no `pr.state` from its own clock.

#### Scenario: A run's usage sent from Publish

- **WHEN** `LUNAMILL_TELEMETRY_TOKEN` is set and a build, answer, conflict, or dependency run's Publish ends
- **THEN** it sends that run's `session.usage`, one per model, one `pr.ticket` naming the run's ticket when the run opened a pull request, and `stage.ended` with the run's outcome, each with the run's kind as its stage. It builds no `pr.state` from its own clock.

### Requirement: The session's asked commands record nothing

Lunamill SHALL behave as this line says: When Publish runs the `lunamill pr` and `lunamill ticket` commands a session asked for, with `LUNAMILL_TELEMETRY_TOKEN` set, they record no event. A build that opens a pull request sends the states Publish's read of it finds.

#### Scenario: The session's asked commands record nothing

- **WHEN** Publish runs the `lunamill pr` and `lunamill ticket` commands a session asked for, with `LUNAMILL_TELEMETRY_TOKEN` set
- **THEN** they record no event. A build that opens a pull request sends the states Publish's read of it finds.

## ADDED Requirements

### Requirement: Publish reads its pull request

Lunamill SHALL behave as this line says: When `LUNAMILL_TELEMETRY_TOKEN` is set and a build, answer, conflict, or dependency run's Publish has a pull request, the one it opened or the one the run was for, it runs the read of that pull request once, after it has waited for CI on the pushed commit or had no commit to wait for, and sends the read's events in a send of their own. It builds no `pr.state` from its own clock. A run with no pull request, and a review run, run no read.

#### Scenario: Publish reads its pull request

- **WHEN** `LUNAMILL_TELEMETRY_TOKEN` is set and a build, answer, conflict, or dependency run's Publish has a pull request, the one it opened or the one the run was for
- **THEN** it runs the read of that pull request once, after it has waited for CI on the pushed commit or had no commit to wait for, and sends the read's events in a send of their own. It builds no `pr.state` from its own clock. A run with no pull request, and a review run, run no read.

### Requirement: Publish's read that fails

Lunamill SHALL behave as this line says: When Publish's read of its pull request, or its send, fails, Publish prints `Pull request history not sent: REASON.`, and the run's result is what it would have been.

#### Scenario: Publish's read that fails

- **WHEN** Publish's read of its pull request, or its send, fails
- **THEN** Publish prints `Pull request history not sent: REASON.`, and the run's result is what it would have been.

### Requirement: The pull request's ticket from Publish

Lunamill SHALL behave as this line says: When the run opened a pull request, Publish still sends one `pr.ticket` naming the run's ticket, with the run's usage, as before.

#### Scenario: The pull request's ticket from Publish

- **WHEN** the run opened a pull request
- **THEN** Publish still sends one `pr.ticket` naming the run's ticket, with the run's usage, as before.
