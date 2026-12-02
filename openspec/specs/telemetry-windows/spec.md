# telemetry-windows Specification

## Purpose

The `session.work` event: the session's clock, the window each command and a session's end closes, and what the window names.

## Requirements

### Requirement: What a clock holds

Lunamill SHALL behave as this line says: A session's clock holds a ticket or none, a pull request or none, a stage or none, its start, and where its next cost note measures from, which is its start until a session's end or a sweep restarts it.

#### Scenario: What a clock holds

- **WHEN** a session's clock is written
- **THEN** A session's clock holds a ticket or none, a pull request or none, a stage or none, its start, and where its next cost note measures from, which is its start until a session's end or a sweep restarts it.

### Requirement: A clock started

Lunamill SHALL behave as this line says: When `lunamill ticket claim N` or `lunamill ticket refining N` runs in a session with no clock, the clock starts at first seen, with ticket N and stage `build` for `claim` or `refine` for `refining`. No window is closed.

#### Scenario: A clock started

- **WHEN** `lunamill ticket claim N` or `lunamill ticket refining N` runs in a session with no clock
- **THEN** The clock starts at first seen, with ticket N and stage `build` for `claim` or `refine` for `refining`. No window is closed.

### Requirement: A clock moved to new work

Lunamill SHALL behave as this line says: When either runs in a session whose clock is running, it closes the window from the clock's start to now with what the clock held, and starts the clock at now with ticket N and its stage, and no pull request.

#### Scenario: A clock moved to new work

- **WHEN** either runs in a session whose clock is running
- **THEN** It closes the window from the clock's start to now with what the clock held, and starts the clock at now with ticket N and its stage, and no pull request.

### Requirement: A cost note closes a window

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: A cost note closes a window

- **WHEN** a cost-note command runs
- **THEN** A cost-note command closes the window from the clock's start, or from first seen with no clock, to now, and restarts the clock at now. `lunamill ticket refined N` and `waiting N` name ticket N and stage `refine`. `stop N` names ticket N and stage `build`. `lunamill ticket cost N` names ticket N and the stage the clock held, or none. `lunamill pr cost P` names pull request P and stage `build`, or `answer` with `--stage answer`. The clock keeps what the command named: a `lunamill ticket` command leaves it with no pull request, and `lunamill pr cost` leaves its ticket as it was. The cost note itself is measured from where the clock says its next cost note measures from, or as it is today with no clock, and the next one measures from now.

### Requirement: One event for each window

Lunamill SHALL behave as this line says: With telemetry on, each closed window sends one `session.work`. Its `data.start` is the window's start, or first seen when that is later, its `at` is the window's end, and its `ticket`, `pr`, and `stage` are the window's. A window with a pull request names no ticket. A window that ends at or before its start sends nothing.

#### Scenario: One event for each window

- **WHEN** a window is closed with telemetry on
- **THEN** With telemetry on, each closed window sends one `session.work`. Its `data.start` is the window's start, or first seen when that is later, its `at` is the window's end, and its `ticket`, `pr`, and `stage` are the window's. A window with a pull request names no ticket. A window that ends at or before its start sends nothing.

### Requirement: One ID for a window

Lunamill SHALL behave as this line says: A `session.work`'s `id` is the same for the same session and start, and differs when either differs.

#### Scenario: One ID for a window

- **WHEN** a `session.work` is made
- **THEN** A `session.work`'s `id` is the same for the same session and start, and differs when either differs.

### Requirement: A session's end closes its window

Lunamill SHALL behave as this line says: `lunamill session-end` and the sweep close the window from the clock's start to the time of the session's last transcript entry, with what the clock held, and restart the clock there, keeping where its next cost note measures from. With no clock they close none, and still send.

#### Scenario: A session's end closes its window

- **WHEN** `lunamill session-end` or the sweep runs for a session
- **THEN** `lunamill session-end` and the sweep close the window from the clock's start to the time of the session's last transcript entry, with what the clock held, and restart the clock there, keeping where its next cost note measures from. With no clock they close none, and still send.

### Requirement: One closer at a time

Lunamill SHALL behave as this line says: One closer at a time holds a session's lock. A closer that finds the clock already restarted at or after the end it would close closes nothing, so a session's windows never overlap.

#### Scenario: One closer at a time

- **WHEN** two closers reach the same session
- **THEN** One closer at a time holds a session's lock. A closer that finds the clock already restarted at or after the end it would close closes nothing, so a session's windows never overlap.

### Requirement: The window event's schema

Lunamill SHALL behave as this line says: `validateEvent` accepts a `session.work` whose `data.start` is a time not after its `at`, and refuses any other.

#### Scenario: The window event's schema

- **WHEN** `validateEvent` checks a `session.work`
- **THEN** `validateEvent` accepts a `session.work` whose `data.start` is a time not after its `at`, and refuses any other.
