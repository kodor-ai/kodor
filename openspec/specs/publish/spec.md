# publish Specification

## Purpose

What the last job of a run in the cloud checks, refuses, and does on the code host for the session.

## Requirements

### Requirement: Running nothing

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: Running nothing

- **WHEN** Publish reads what a session left
- **THEN** `lunamill session publish` never checks out or runs anything from the bundle, and reads git with hooks and the machine's git settings off.

### Requirement: A bundle it refuses

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: A bundle it refuses

- **WHEN** Publish checks a bundle
- **THEN** It refuses a bundle that is not one branch, does not start from the commit Prepare handed over, or adds a commit with a symbolic link, a submodule, a change under `.github/workflows/`, or a merge of anything but the default branch; and one whose `.github/workflows/` differs from its merge base with the default branch. Nor does it push a commit in another's name, or whose message links another ticket in a wording the code host documents; a build that asks for no pull request, one it may not open, or one that links another ticket; or commits for a pull request that is closed or has moved on. Nothing the session asked for is done then but a stop and an end, and a conflict's is marked as stopped. It prints and comments the "Not pushed" lines, each as one short line with no marker of the session's.

### Requirement: What it pushes

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: What it pushes

- **WHEN** Publish pushes
- **THEN** It pushes only this run's branch, forward only, and never the default branch.

### Requirement: The pull request it opens

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: The pull request it opens

- **WHEN** a build asked for a pull request
- **THEN** It opens at most one pull request: a draft, into the default branch, that closes only this run's ticket, with the title cut to 200 characters and the body to 20,000. It records the run's ticket on it.

### Requirement: Marking ready

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: Marking ready

- **WHEN** CI has finished on what Publish pushed
- **THEN** It marks a pull request a build opened ready only when every check finished on its newest commit and none failed. One opened with `lunamill pr open --draft` stays a draft for its owner to mark ready. When no check has started after ten minutes, or CI has not finished after an hour, it says so there. It asks the code host what a build's pull request would close once it is opened and again before it is marked ready, and where that is another ticket it says so and does nothing more with it.

### Requirement: What it may be asked

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: What it may be asked

- **WHEN** a session asked for writes
- **THEN** It replies to and resolves only threads of this run's pull request, and comments on, edits, stops, or ends only this run's ticket and pull request. It also lists a follow-up in the pull request this run opened or answers, as `lunamill follow-up` does, every box unticked, and refuses one from a build that opened none, or from any other run, naming it in the run's log. It opens a ticket from a Conflict or a Dependency run, and asks for the review again. When what the session left did not arrive, when a build left nothing, or when the session did not finish and left no commits, it says so there, with the run's address.

### Requirement: Markers

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: Markers

- **WHEN** Publish posts what a session wrote
- **THEN** Everything it posts carries the agent's mark, and any other marker of Lunamill's in it is removed, except the one the request itself is for.

### Requirement: What it never does

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: What it never does

- **WHEN** a session asks for something else
- **THEN** It merges, approves, tags, releases, and starts nothing on request. A request it does not know is refused and named in the run's log.

### Requirement: Its token

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: Its token

- **WHEN** Publish waits for CI
- **THEN** It makes its token again every 45 minutes while it waits for CI, and a read that fails is made again.

### Requirement: A run's usage sent from Publish

Lunamill SHALL behave as this line says: When `LUNAMILL_TELEMETRY_TOKEN` is set and a build, answer, conflict, or dependency run's Publish ends, it sends that run's `session.usage`, one per model, one `pr.ticket` naming the run's ticket when the run opened a pull request, and `stage.ended` with the run's outcome, each with the run's kind as its stage. It builds no `pr.state` from its own clock.

#### Scenario: A run's usage sent from Publish

- **WHEN** `LUNAMILL_TELEMETRY_TOKEN` is set and a build, answer, conflict, or dependency run's Publish ends
- **THEN** it sends that run's `session.usage`, one per model, one `pr.ticket` naming the run's ticket when the run opened a pull request, and `stage.ended` with the run's outcome, each with the run's kind as its stage. It builds no `pr.state` from its own clock.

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

Lunamill SHALL behave as this line says: When Publish runs the `lunamill pr` and `lunamill ticket` commands a session asked for, with `LUNAMILL_TELEMETRY_TOKEN` set, they record no event. A build that opens a pull request sends the states Publish's read of it finds.

#### Scenario: The session's asked commands record nothing

- **WHEN** Publish runs the `lunamill pr` and `lunamill ticket` commands a session asked for, with `LUNAMILL_TELEMETRY_TOKEN` set
- **THEN** they record no event. A build that opens a pull request sends the states Publish's read of it finds.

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
