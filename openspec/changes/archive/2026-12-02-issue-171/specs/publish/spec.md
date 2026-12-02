## ADDED Requirements

### Requirement: Transcripts that could not be read

Lunamill SHALL behave as this line says: When the Session job read no request from the transcripts, Publish sends one `session.usage` for each model from Claude Code's own totals for the run, as today, sends no `session.request`, and prints `? This run's transcripts could not be read: its usage is sent as one total for each model.`

#### Scenario: Transcripts that could not be read

- **WHEN** the Session job read no request from the transcripts
- **THEN** Publish sends one `session.usage` for each model from Claude Code's own totals for the run, as today, sends no `session.request`, and prints `? This run's transcripts could not be read: its usage is sent as one total for each model.`

### Requirement: Transcripts that differ from Claude Code's totals

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: Transcripts that differ from Claude Code's totals

- **WHEN** the transcripts' token counts, added up, differ from Claude Code's own totals for the run
- **THEN** Publish prints `? This run's transcripts and Claude Code's own totals differ: A tokens against B. Its usage on app.lunamill.ai may be wrong.`, and sends the usage as the transcripts have it. A is every token of the transcripts' requests, in, out, read from the cache, and written to it, and B is the same four counts of Claude Code's totals, over every model.

### Requirement: A failed send is kept

Lunamill SHALL behave as this line says: When Publish's send fails, it prints `Usage not sent: REASON.` as today, and the run keeps the events, exactly as Publish made them, as a file on the run for 14 days.

#### Scenario: A failed send is kept

- **WHEN** Publish's send fails
- **THEN** It prints `Usage not sent: REASON.` as today, and the run keeps the events, exactly as Publish made them, as a file on the run for 14 days.

## MODIFIED Requirements

### Requirement: A run's usage sent from Publish

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: A run's usage sent from Publish

- **WHEN** `LUNAMILL_TELEMETRY_TOKEN` is set and a build, answer, conflict, dependency, or review run's Publish sends the run's events
- **THEN** It sends one `session.request` for each request the Session job read from the session's transcripts (lines 1 to 4, for the whole session), the `session.working` of line 11, one `session.work` from when the Session job started the agent to when it ended, with the run's kind as its stage, its pull request when it has one, and otherwise its ticket, and the run's `run.started` and `run.ended` events. `stage.ended`, and `pr.ticket` when the run opened a pull request, are sent as today.

## REMOVED Requirements

### Requirement: A review's usage sent from Publish

**Reason**: A review run's Publish sends its events as the requirement "A run's usage sent from Publish" says.

**Migration**: None.
