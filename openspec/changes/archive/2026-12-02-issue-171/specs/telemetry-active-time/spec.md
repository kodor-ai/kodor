## ADDED Requirements

### Requirement: Stretches of working time

Lunamill SHALL behave as this line says: With telemetry on, a send sends one `session.working` for each stretch of the session's active time that ends at or after first seen. A stretch is the active time with no idle time inside it, across the session's transcripts. Its `data.start` is the stretch's start, or first seen when that is later, and its `at` is its end. Its `ticket`, `pr`, and `stage` are null.

#### Scenario: Stretches of working time

- **WHEN** a send is made with telemetry on
- **THEN** With telemetry on, a send sends one `session.working` for each stretch of the session's active time that ends at or after first seen. A stretch is the active time with no idle time inside it, across the session's transcripts. Its `data.start` is the stretch's start, or first seen when that is later, and its `at` is its end. Its `ticket`, `pr`, and `stage` are null.

### Requirement: One ID for a stretch

Lunamill SHALL behave as this line says: A `session.working`'s `id` is the same for the same session, start, and end, and differs when any differs. A stretch that has grown since it was sent is sent again with its new end.

#### Scenario: One ID for a stretch

- **WHEN** a `session.working` is made
- **THEN** A `session.working`'s `id` is the same for the same session, start, and end, and differs when any differs. A stretch that has grown since it was sent is sent again with its new end.

### Requirement: The stretch event's schema

Lunamill SHALL behave as this line says: `validateEvent` accepts a `session.working` whose `data.start` is a time not after its `at`, and refuses any other.

#### Scenario: The stretch event's schema

- **WHEN** `validateEvent` checks a `session.working`
- **THEN** `validateEvent` accepts a `session.working` whose `data.start` is a time not after its `at`, and refuses any other.

### Requirement: A cloud run's working time

Lunamill SHALL behave as this line says: A cloud run's Publish sends one `session.working` from when the Session job started the agent to when it ended.

#### Scenario: A cloud run's working time

- **WHEN** a cloud run's Publish sends its events
- **THEN** A cloud run's Publish sends one `session.working` from when the Session job started the agent to when it ended.

## REMOVED Requirements

### Requirement: Active time sent with a cost note

**Reason**: A send sends the session's stretches of working time as `session.working`, as line 8 says, in place of a total on each cost note.

**Migration**: None.

### Requirement: No event for no work

**Reason**: No `session.active` is sent with a cost note, so there is no total of 0 to leave out.

**Migration**: None.

### Requirement: Only time after the last note

**Reason**: A stretch is sent whole, from first seen on (line 8); lunamill.ai places it by the session's windows.

**Migration**: None.

### Requirement: A cloud run's active time

**Reason**: Publish sends one `session.working` for the run, as line 11 says.

**Migration**: None.

### Requirement: A review run's active time

**Reason**: A review run's Publish sends its events as `publish` says, with no `session.usage` or `session.active`.

**Migration**: None.

### Requirement: The stage of pr cost

**Reason**: `--stage answer` names the stage of the window `lunamill pr cost` closes, as `telemetry-windows` says.

**Migration**: None.
