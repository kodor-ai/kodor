# telemetry-pull-requests Specification

## Purpose

What Lunamill sends lunamill.ai about a pull request's states, read from GitHub's record of it, and which commands read it.

## Requirements

### Requirement: A pull request's opening

Lunamill SHALL behave as this line says: When the read of a pull request runs with telemetry on, it sends one `pr.state` `opened` whose `at` is when GitHub records the pull request was created. Its `data.draft` is true when the pull request opened as a draft: when the first "marked ready" or "made a draft" entry in its timeline is "marked ready", or, with neither entry, when it is a draft now. Otherwise it is false.

#### Scenario: A pull request's opening

- **WHEN** the read of a pull request runs with telemetry on
- **THEN** it sends one `pr.state` `opened` whose `at` is when GitHub records the pull request was created. Its `data.draft` is true when the pull request opened as a draft: when the first "marked ready" or "made a draft" entry in its timeline is "marked ready", or, with neither entry, when it is a draft now. Otherwise it is false.

### Requirement: Every state in the timeline

Lunamill SHALL behave as this line says: When the read of a pull request runs with telemetry on, it sends one `pr.state` for every "marked ready", "made a draft", "closed", "reopened", and "merged" entry in the pull request's timeline, as `ready`, `draft`, `closed`, `reopened`, and `merged`, each with the entry's own time as `at`.

#### Scenario: Every state in the timeline

- **WHEN** the read of a pull request runs with telemetry on
- **THEN** it sends one `pr.state` for every "marked ready", "made a draft", "closed", "reopened", and "merged" entry in the pull request's timeline, as `ready`, `draft`, `closed`, `reopened`, and `merged`, each with the entry's own time as `at`.

### Requirement: No closed for a merge

Lunamill SHALL behave as this line says: When the read covers a merged pull request, it sends no `closed` for the "closed" entry at or after the time of its "merged" entry.

#### Scenario: No closed for a merge

- **WHEN** the read covers a merged pull request
- **THEN** it sends no `closed` for the "closed" entry at or after the time of its "merged" entry.

### Requirement: One ID for a pull request's state

Lunamill SHALL behave as this line says: When a `pr.state` is sent, its `id` is the same for the same repository, pull request, state, and `at`, whoever sends it, and differs when any of the four differs. Its `ticket` and `stage` are null.

#### Scenario: One ID for a pull request's state

- **WHEN** a `pr.state` is sent
- **THEN** its `id` is the same for the same repository, pull request, state, and `at`, whoever sends it, and differs when any of the four differs. Its `ticket` and `stage` are null.

### Requirement: The pr.state event

Lunamill SHALL behave as this line says: When `validateEvent` checks a `pr.state`, it accepts one whose `data.state` is `opened`, `ready`, `draft`, `merged`, `closed`, or `reopened`, with `data.draft` true, false, or absent, and refuses any other state and any other `draft`.

#### Scenario: The pr.state event

- **WHEN** `validateEvent` checks a `pr.state`
- **THEN** it accepts one whose `data.state` is `opened`, `ready`, `draft`, `merged`, `closed`, or `reopened`, with `data.draft` true, false, or absent, and refuses any other state and any other `draft`.

### Requirement: A read that is refused

Lunamill SHALL behave as this line says: When the token or sign-in cannot read the pull request, the read fails with GitHub's error. It never lists pull requests by search, where a token without access gets an empty list.

#### Scenario: A read that is refused

- **WHEN** the token or sign-in cannot read the pull request
- **THEN** the read fails with GitHub's error. It never lists pull requests by search, where a token without access gets an empty list.

### Requirement: The commands that read their own pull request

Lunamill SHALL behave as this line says: When telemetry is on and `lunamill pr open` opens a pull request, `lunamill pr ready N` marks one ready, `lunamill pr wait-checks N`'s wait ends with `success` or with a failed check (exit 3), or `lunamill pr watch N` sees a merge or a close, each runs the read of that pull request with the person's sign-in, and puts its events in the machine's queue. None builds a `pr.state` or a `ci.result` from its own clock.

#### Scenario: The commands that read their own pull request

- **WHEN** telemetry is on and `lunamill pr open` opens a pull request, `lunamill pr ready N` marks one ready, `lunamill pr wait-checks N`'s wait ends with `success` or with a failed check (exit 3), or `lunamill pr watch N` sees a merge or a close
- **THEN** each runs the read of that pull request with the person's sign-in, and puts its events in the machine's queue. None builds a `pr.state` or a `ci.result` from its own clock.

### Requirement: A command's read that fails

Lunamill SHALL behave as this line says: When the read run by `lunamill pr open`, `ready`, `wait-checks`, or `watch` fails, the command prints nothing about it, and its output and exit code are what they would be without telemetry.

#### Scenario: A command's read that fails

- **WHEN** the read run by `lunamill pr open`, `ready`, `wait-checks`, or `watch` fails
- **THEN** the command prints nothing about it, and its output and exit code are what they would be without telemetry.

### Requirement: No read from a cloud session's commands

Lunamill SHALL behave as this line says: When a cloud session runs `lunamill pr open`, `ready`, `wait-checks`, or `watch`, which only asks, or Publish runs one for a session, it runs no read and records no event. Publish's own read sends that pull request's events.

#### Scenario: No read from a cloud session's commands

- **WHEN** a cloud session runs `lunamill pr open`, `ready`, `wait-checks`, or `watch`, which only asks, or Publish runs one for a session
- **THEN** it runs no read and records no event. Publish's own read sends that pull request's events.
