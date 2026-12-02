# usage-check Specification

## Purpose

The "Usage check" workflow in Lunamill's own repository: a small daily session whose transcript must add up to Claude Code's own totals.

## Requirements

### Requirement: The daily usage check

Lunamill SHALL behave as this line says: A workflow in this repository, "Usage check", runs once a day and by hand. It installs the newest Claude Code, runs one small headless session, reads the session's transcript with the code line 1 uses, and fails when the transcript's input, output, cache read, or cache write count differs from Claude Code's own total for the run. It compares no dollar amount.

#### Scenario: The daily usage check

- **WHEN** the "Usage check" workflow runs, once a day or by hand
- **THEN** A workflow in this repository, "Usage check", runs once a day and by hand. It installs the newest Claude Code, runs one small headless session, reads the session's transcript with the code line 1 uses, and fails when the transcript's input, output, cache read, or cache write count differs from Claude Code's own total for the run. It compares no dollar amount.

### Requirement: No repository runs the check

Lunamill SHALL behave as this line says: `src/workflow-files.mts` and the files a repository gets are unchanged: no repository that uses Lunamill runs the check.

#### Scenario: No repository runs the check

- **WHEN** a repository's files are written from `src/workflow-files.mts`
- **THEN** `src/workflow-files.mts` and the files a repository gets are unchanged: no repository that uses Lunamill runs the check.
