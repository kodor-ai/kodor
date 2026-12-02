# skill-end Specification

## Purpose

`lunamill skill end NAME`: the command a skill runs to mark where its work ends, what it prints, and its exit.

## Requirements

### Requirement: Marking a skill's end

Lunamill SHALL behave as this line says: When `lunamill skill end NAME` runs, it prints `ended NAME`, exits 0, and reads and writes no file, with telemetry on or off.

#### Scenario: Marking a skill's end

- **WHEN** `lunamill skill end NAME` runs
- **THEN** It prints `ended NAME`, exits 0, and reads and writes no file, with telemetry on or off.

### Requirement: No name, or more than one

Lunamill SHALL behave as this line says: When `lunamill skill end` runs with no NAME, or with more than one, it prints `Usage: lunamill skill end NAME` and exits 2.

#### Scenario: No name, or more than one

- **WHEN** `lunamill skill end` runs with no NAME, or with more than one
- **THEN** It prints `Usage: lunamill skill end NAME` and exits 2.

### Requirement: Hidden from help

Lunamill SHALL behave as this line says: When `lunamill --help` runs, it does not list `lunamill skill end`.

#### Scenario: Hidden from help

- **WHEN** `lunamill --help` runs
- **THEN** It does not list `lunamill skill end`.
