## MODIFIED Requirements

### Requirement: The configuration page's commands for some folders

Lunamill SHALL behave as this line says: When the docs are read, `docs/reference/cli.md` lists `lunamill coverage`, `lunamill relock`, and `lunamill before-cloud-session`.

#### Scenario: The configuration page's commands for some folders

- **WHEN** the docs are read
- **THEN** `docs/reference/cli.md` lists `lunamill coverage`, `lunamill relock`, and `lunamill before-cloud-session`.

### Requirement: The credentials policy docs

Lunamill SHALL behave as this line says: When the docs are read, The `merge.approval-policies` entry under `docs/reference/settings/` says Lunamill adds one policy of its own, `credentials`, which `off: true` turns off, and `docs/reviews/credentials-policy.md` gives the widened rule's measured counts.

#### Scenario: The credentials policy docs

- **WHEN** the docs are read
- **THEN** The `merge.approval-policies` entry under `docs/reference/settings/` says Lunamill adds one policy of its own, `credentials`, which `off: true` turns off, and `docs/reviews/credentials-policy.md` gives the widened rule's measured counts.

## ADDED Requirements

### Requirement: The settings pages follow the keys

Lunamill SHALL behave as this line says: When the docs are read, the settings pages are as ticket 170's Proposed docs §7 gives them, `auto-merge.md`, `approval-policies.md`, and `session-minutes.md` are gone, and every other page changes by the rules in its §8.

#### Scenario: The settings pages follow the keys

- **WHEN** the docs are read
- **THEN** the settings pages are as ticket 170's Proposed docs §7 gives them, `auto-merge.md`, `approval-policies.md`, and `session-minutes.md` are gone, and every other page changes by the rules in its §8.

### Requirement: No page names an old name

Lunamill SHALL behave as this line says: When a page under `docs/`, `docs/developing.md` included, or `README.md` has an old name in backticks, alone or before a `.` or `[`, or as a YAML key at a line's start, or has `lunamill build-setup`, a docs test fails. The words §8 keeps never match.

#### Scenario: No page names an old name

- **WHEN** a page under `docs/`, `docs/developing.md` included, or `README.md` has an old name in backticks, alone or before a `.` or `[`, or as a YAML key at a line's start, or has `lunamill build-setup`
- **THEN** a docs test fails. The words §8 keeps never match.

### Requirement: Where a setting goes

Lunamill SHALL behave as this line says: When `docs/developing.md` is read, "Writing for Lunamill" has the rule for where a setting goes.

#### Scenario: Where a setting goes

- **WHEN** `docs/developing.md` is read
- **THEN** "Writing for Lunamill" has the rule for where a setting goes.
