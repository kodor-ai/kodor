## ADDED Requirements

### Requirement: Kept cloud runs sent by the report

Lunamill SHALL behave as this line says: `lunamill telemetry report` with no `--pr`, in GitHub Actions, also sends the events of every file line 60 kept on a run of the last 14 days, or of the last D days with `--days D`. Its line gains `K kept from R cloud runs` as the last kind in its list, written `1 kept from 1 cloud run` for one.

#### Scenario: Kept cloud runs sent by the report

- **WHEN** `lunamill telemetry report` runs with no `--pr`, in GitHub Actions
- **THEN** `lunamill telemetry report` with no `--pr`, in GitHub Actions, also sends the events of every file line 60 kept on a run of the last 14 days, or of the last D days with `--days D`. Its line gains `K kept from R cloud runs` as the last kind in its list, written `1 kept from 1 cloud run` for one.

### Requirement: Kept cloud runs that cannot be read

Lunamill SHALL behave as this line says: When those files cannot be read, it prints `✗ Could not read the kept cloud runs: REASON.` and goes on as the report's other failed reads do. With `--pr N`, and outside GitHub Actions, it reads none and prints no line about them.

#### Scenario: Kept cloud runs that cannot be read

- **WHEN** those files cannot be read
- **THEN** It prints `✗ Could not read the kept cloud runs: REASON.` and goes on as the report's other failed reads do. With `--pr N`, and outside GitHub Actions, it reads none and prints no line about them.
