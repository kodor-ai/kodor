## ADDED Requirements

### Requirement: Init writes merge.automatic

Lunamill SHALL behave as this line says: When `lunamill init` turns on "Pull requests that merge themselves", or turns it off, turning it on writes the patterns to `merge.automatic.allow`, and turning it off removes `merge.automatic.allow`, and `merge.automatic` and `merge` when left empty.

#### Scenario: Init writes merge.automatic

- **WHEN** `lunamill init` turns on "Pull requests that merge themselves", or turns it off
- **THEN** turning it on writes the patterns to `merge.automatic.allow`, and turning it off removes `merge.automatic.allow`, and `merge.automatic` and `merge` when left empty.
