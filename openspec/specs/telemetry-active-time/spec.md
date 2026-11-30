# telemetry-active-time Specification

## Purpose

How long a session worked, as Lunamill measures it from a session's transcripts or a cloud run's duration, and the `session.active` event it sends to lunamill.ai beside the session's usage.

## Requirements

### Requirement: Active time sent with a cost note

Lunamill SHALL behave as this line says: When a session's cost note is recorded (`lunamill ticket` with a cost, or `lunamill pr cost`) and telemetry is on, one `session.active` event is sent with the active time since the last note, in milliseconds, and the same `repo`, `ticket`, `pr`, `stage`, and `session` as that note's `session.usage` events.

#### Scenario: Active time sent with a cost note

- **WHEN** a session's cost note is recorded (`lunamill ticket` with a cost, or `lunamill pr cost`) and telemetry is on
- **THEN** one `session.active` event is sent with the active time since the last note, in milliseconds, and the same `repo`, `ticket`, `pr`, `stage`, and `session` as that note's `session.usage` events.

### Requirement: No event for no work

Lunamill SHALL behave as this line says: When the active time since the last note is 0, no `session.active` event is sent.

#### Scenario: No event for no work

- **WHEN** the active time since the last note is 0
- **THEN** no `session.active` event is sent.

### Requirement: Nothing read with telemetry off

Lunamill SHALL behave as this line says: When telemetry is off or there is no key, no transcript is read for active time and nothing is sent.

#### Scenario: Nothing read with telemetry off

- **WHEN** telemetry is off or there is no key
- **THEN** no transcript is read for active time and nothing is sent.

### Requirement: Which transcript entries are read

Lunamill SHALL behave as this line says: Only `user` and `assistant` transcript entries with a timestamp are read, in timestamp order within each transcript file. Every other entry type (`system`, `attachment`, `api-request`, `queue-operation`, and the rest) is skipped and does not end a gap.

#### Scenario: Which transcript entries are read

- **WHEN** a session's transcripts are read for active time
- **THEN** only `user` and `assistant` transcript entries with a timestamp are read, in timestamp order within each transcript file. Every other entry type (`system`, `attachment`, `api-request`, `queue-operation`, and the rest) is skipped and does not end a gap.

### Requirement: What counts as working

Lunamill SHALL behave as this line says: Active time is the sum of the gaps between consecutive read entries, from the last note on, where the later entry is a model reply (`assistant`) or a tool's result (a `user` entry whose content is only `tool_result` blocks).

#### Scenario: What counts as working

- **WHEN** a session's transcripts are read for active time
- **THEN** active time is the sum of the gaps between consecutive read entries, from the last note on, where the later entry is a model reply (`assistant`) or a tool's result (a `user` entry whose content is only `tool_result` blocks).

### Requirement: Waiting on a person or a task

Lunamill SHALL behave as this line says: When the later entry is any other `user` entry, such as a message a person typed, a background task's notification, or a meta entry, the gap counts as idle.

#### Scenario: Waiting on a person or a task

- **WHEN** the later entry is any other `user` entry, such as a message a person typed, a background task's notification, or a meta entry
- **THEN** the gap counts as idle.

### Requirement: Long gaps

Lunamill SHALL behave as this line says: When a gap that ends in a model reply is longer than 10 minutes, it counts as idle. When a gap that ends in a tool's result is longer than 10 minutes, its first 10 minutes count, from the entry before it.

#### Scenario: Long gaps

- **WHEN** a gap longer than 10 minutes ends in a model reply, or in a tool's result
- **THEN** the first counts as idle, and the second counts its first 10 minutes, from the entry before it.

### Requirement: Waiting on checks, a watch, or a sleep

Lunamill SHALL behave as this line says: When the later entry is the result of a shell command that runs `lunamill pr wait-checks`, `lunamill pr watch`, or `sleep`, the gap counts as idle.

#### Scenario: Waiting on checks, a watch, or a sleep

- **WHEN** the later entry is the result of a shell command that runs `lunamill pr wait-checks`, `lunamill pr watch`, or `sleep`
- **THEN** the gap counts as idle.

### Requirement: Subagents counted once

Lunamill SHALL behave as this line says: Each transcript file's active gaps become time intervals, and the intervals of the main transcript and its subagents' are merged before summing, so time where they overlap counts once.

#### Scenario: Subagents counted once

- **WHEN** a session's transcripts are read for active time
- **THEN** each transcript file's active gaps become time intervals, and the intervals of the main transcript and its subagents' are merged before summing, so time where they overlap counts once.

### Requirement: Only time after the last note

Lunamill SHALL behave as this line says: When only part of a gap falls after the last note, only that part counts.

#### Scenario: Only time after the last note

- **WHEN** only part of a gap falls after the last note
- **THEN** only that part counts.

### Requirement: A cloud run's active time

Lunamill SHALL behave as this line says: When a cloud run finishes, Publish sends one `session.active` event with the run's `ms` from `out/cost.json`, the run's kind as its stage, and its ticket and pull request.

#### Scenario: A cloud run's active time

- **WHEN** a cloud run finishes
- **THEN** Publish sends one `session.active` event with the run's `ms` from `out/cost.json`, the run's kind as its stage, and its ticket and pull request.

### Requirement: A review run's active time

Lunamill SHALL behave as this line says: When a cloud review run finishes, Publish sends its `session.usage`, `session.active`, and `stage.ended` events with stage `review`, as it does for the other kinds.

#### Scenario: A review run's active time

- **WHEN** a cloud review run finishes
- **THEN** Publish sends its `session.usage`, `session.active`, and `stage.ended` events with stage `review`, as it does for the other kinds.

### Requirement: The stage of pr cost

Lunamill SHALL behave as this line says: When `lunamill pr cost PR --stage answer` runs, its `session.usage` and `session.active` events carry stage `answer`. Without `--stage`, the stage is `build`, as it is today.

#### Scenario: The stage of pr cost

- **WHEN** `lunamill pr cost PR` runs with `--stage answer`, or without `--stage`
- **THEN** its `session.usage` and `session.active` events carry stage `answer`, or `build` without the flag.

### Requirement: An unknown stage

Lunamill SHALL behave as this line says: When `--stage` names anything other than `build` or `answer`, `lunamill pr cost` prints its usage and exits 1, and posts no note.

#### Scenario: An unknown stage

- **WHEN** `--stage` names anything other than `build` or `answer`
- **THEN** `lunamill pr cost` prints its usage and exits 1, and posts no note.

### Requirement: Answering a review is answer

Lunamill SHALL behave as this line says: When `lunamill-address-review` records its cost, it runs `lunamill pr cost PR --stage answer`.

#### Scenario: Answering a review is answer

- **WHEN** `lunamill-address-review` records its cost
- **THEN** it runs `lunamill pr cost PR --stage answer`.

### Requirement: The event's schema

Lunamill SHALL behave as this line says: When a `session.active` event's `data.ms` is missing, negative, or not an integer, `validateEvent` refuses it. A field other than `ms` in its data is dropped.

#### Scenario: The event's schema

- **WHEN** a `session.active` event's `data.ms` is missing, negative, or not an integer, or its data has another field
- **THEN** `validateEvent` refuses it in the first case, and drops the other field in the second.
