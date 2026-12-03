## MODIFIED Requirements

### Requirement: Installing the repository's own dependencies

Lunamill SHALL behave as this line says: When a job that runs a session starts, A job that runs a session, the review's among them, runs `npm ci` in its copy of the default branch only when that copy's root has a `package-lock.json`, and takes Node's version from its `package.json` when that sets `engines.node`, and 22 otherwise. `commands.before-cloud-session` runs after, as today.

#### Scenario: Installing the repository's own dependencies

- **WHEN** a job that runs a session starts
- **THEN** A job that runs a session, the review's among them, runs `npm ci` in its copy of the default branch only when that copy's root has a `package-lock.json`, and takes Node's version from its `package.json` when that sets `engines.node`, and 22 otherwise. `commands.before-cloud-session` runs after, as today.

## ADDED Requirements

### Requirement: Minutes from cloud.max-minutes

Lunamill SHALL behave as this line says: When `lunamill sync` writes `.github/workflows/lunamill.yml`, the minutes it writes come from `cloud.max-minutes`, under today's input names.

#### Scenario: Minutes from cloud.max-minutes

- **WHEN** `lunamill sync` writes `.github/workflows/lunamill.yml`
- **THEN** the minutes it writes come from `cloud.max-minutes`, under today's input names.
