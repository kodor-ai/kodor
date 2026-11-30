## ADDED Requirements

### Requirement: The telemetry secret in lunamill.yml

Lunamill SHALL behave as this line says: When `lunamill sync` writes `.github/workflows/lunamill.yml`, its call to `run.yml` passes `telemetry-token: ${{ secrets.LUNAMILL_TELEMETRY_TOKEN }}` on the line after `claude-api-key`, whether or not the secret is set.

#### Scenario: The telemetry secret in lunamill.yml

- **WHEN** `lunamill sync` writes `.github/workflows/lunamill.yml`
- **THEN** its call to `run.yml` passes `telemetry-token: ${{ secrets.LUNAMILL_TELEMETRY_TOKEN }}` on the line after `claude-api-key`, whether or not the secret is set.

### Requirement: No telemetry secret in lunamill-review.yml

Lunamill SHALL behave as this line says: When `lunamill sync` writes `.github/workflows/lunamill-review.yml`, it is unchanged.

#### Scenario: No telemetry secret in lunamill-review.yml

- **WHEN** `lunamill sync` writes `.github/workflows/lunamill-review.yml`
- **THEN** it is unchanged.

### Requirement: The calls the telemetry secret is passed to

Lunamill SHALL behave as this line says: When `run.yml` is called, it passes `telemetry-token` to its review and answer jobs' calls of `session.yml` and to `run-default-branch.yml`, which passes it to its build, conflict, and dependency calls of `session.yml`. `run-pull-request.yml` and `run-tickets.yml` are not passed it.

#### Scenario: The calls the telemetry secret is passed to

- **WHEN** `run.yml` is called
- **THEN** it passes `telemetry-token` to its review and answer jobs' calls of `session.yml` and to `run-default-branch.yml`, which passes it to its build, conflict, and dependency calls of `session.yml`. `run-pull-request.yml` and `run-tickets.yml` are not passed it.

### Requirement: The steps that get the telemetry secret

Lunamill SHALL behave as this line says: When `session.yml` runs, `LUNAMILL_TELEMETRY_TOKEN` is set from `telemetry-token` in the environment of the Publish job's "Record the review" and "Publish what the session left" steps, and of no other step of any job.

#### Scenario: The steps that get the telemetry secret

- **WHEN** `session.yml` runs
- **THEN** `LUNAMILL_TELEMETRY_TOKEN` is set from `telemetry-token` in the environment of the Publish job's "Record the review" and "Publish what the session left" steps, and of no other step of any job.
