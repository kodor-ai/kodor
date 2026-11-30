## ADDED Requirements

### Requirement: A run's usage sent from Publish

Lunamill SHALL behave as this line says: When `LUNAMILL_TELEMETRY_TOKEN` is set and a build, answer, conflict, or dependency run's Publish ends, it sends that run's `session.usage`, one per model, `pr.state` `opened` when the run opened a pull request, and `stage.ended` with the run's outcome, each with the run's kind as its stage.

#### Scenario: A run's usage sent from Publish

- **WHEN** `LUNAMILL_TELEMETRY_TOKEN` is set and a build, answer, conflict, or dependency run's Publish ends
- **THEN** it sends that run's `session.usage`, one per model, `pr.state` `opened` when the run opened a pull request, and `stage.ended` with the run's outcome, each with the run's kind as its stage.

### Requirement: A review's usage sent from Publish

Lunamill SHALL behave as this line says: When `LUNAMILL_TELEMETRY_TOKEN` is set and a review run's Publish records the review, it sends that run's `session.usage`, one per model, and `stage.ended`, each with stage `review` and the pull request's number. The outcome is `failed` when the session job did not succeed, and `nothing` otherwise.

#### Scenario: A review's usage sent from Publish

- **WHEN** `LUNAMILL_TELEMETRY_TOKEN` is set and a review run's Publish records the review
- **THEN** it sends that run's `session.usage`, one per model, and `stage.ended`, each with stage `review` and the pull request's number. The outcome is `failed` when the session job did not succeed, and `nothing` otherwise.

### Requirement: Publish with no telemetry key

Lunamill SHALL behave as this line says: When `LUNAMILL_TELEMETRY_TOKEN` is not set, or empty, a run's Publish, a review's included, sends nothing, writes no queue, and prints nothing it does not print today.

#### Scenario: Publish with no telemetry key

- **WHEN** `LUNAMILL_TELEMETRY_TOKEN` is not set, or empty
- **THEN** a run's Publish, a review's included, sends nothing, writes no queue, and prints nothing it does not print today.

### Requirement: A review's failed send

Lunamill SHALL behave as this line says: When a review run's send fails, Publish prints `Usage not sent: REASON.`, as a build's does, and the run's result is what it would have been.

#### Scenario: A review's failed send

- **WHEN** a review run's send fails
- **THEN** Publish prints `Usage not sent: REASON.`, as a build's does, and the run's result is what it would have been.

### Requirement: The session's asked commands record nothing

Lunamill SHALL behave as this line says: When Publish runs the `lunamill pr` and `lunamill ticket` commands a session asked for, with `LUNAMILL_TELEMETRY_TOKEN` set, they record no event, so a build that opens a pull request sends exactly one `pr.state` `opened`.

#### Scenario: The session's asked commands record nothing

- **WHEN** Publish runs the `lunamill pr` and `lunamill ticket` commands a session asked for, with `LUNAMILL_TELEMETRY_TOKEN` set
- **THEN** they record no event, so a build that opens a pull request sends exactly one `pr.state` `opened`.
