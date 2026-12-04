# actions-install Specification

## Purpose

How a job of the workflows a repository calls gets the `lunamill` command: the version the repository's lock names, as that release's single file, with no npm and no Node set up for Lunamill's sake.

## Requirements

### Requirement: A job installs the single file

Lunamill SHALL behave as this line says: When a job of the workflows a repository's two files call installs Lunamill outside Lunamill's own repository, it installs the version `.lunamill/config.lock` names with that version's `install.sh`, into `$HOME/.local/bin`, which it adds to `$GITHUB_PATH`, with no `npm`.

#### Scenario: A job installs the single file

- **WHEN** a job of the workflows a repository's two files call installs Lunamill outside Lunamill's own repository
- **THEN** it installs the version `.lunamill/config.lock` names with that version's `install.sh`, into `$HOME/.local/bin`, which it adds to `$GITHUB_PATH`, with no `npm`.

### Requirement: A lock from before the single file

Lunamill SHALL behave as this line says: When the lock names a version from before the single file, the version's own workflows run, as they do today, since a repository's two files call the workflows at the version the lock names.

#### Scenario: A lock from before the single file

- **WHEN** the lock names a version from before the single file
- **THEN** the version's own workflows run, as they do today, since a repository's two files call the workflows at the version the lock names.

### Requirement: No Node where a job runs none

Lunamill SHALL behave as this line says: A job whose steps run nothing with `node`, `npm`, or `npx` has no `actions/setup-node` step; a job that runs one, such as the session job's install of Claude Code, keeps it.

#### Scenario: No Node where a job runs none

- **WHEN** a job of the workflows a repository's two files call is read
- **THEN** A job whose steps run nothing with `node`, `npm`, or `npx` has no `actions/setup-node` step; a job that runs one, such as the session job's install of Claude Code, keeps it.

### Requirement: Lunamill's own repository runs its source

Lunamill SHALL behave as this line says: In Lunamill's own repository, the jobs still run its source after `npm ci` and `npm link`, as today.

#### Scenario: Lunamill's own repository runs its source

- **WHEN** a job runs in Lunamill's own repository
- **THEN** In Lunamill's own repository, the jobs still run its source after `npm ci` and `npm link`, as today.

### Requirement: The sandbox's lunamill is the lock's version

Lunamill SHALL behave as this line says: In a session's sandbox, the `lunamill` on the `PATH` is the version the default branch's lock names. When the session's branch names another, the run downloads it to the session's cache before the sandbox starts, so no command there downloads a version, and when it cannot, the session does not start and the run prints why.

#### Scenario: The sandbox's lunamill is the lock's version

- **WHEN** a session's sandbox starts
- **THEN** In a session's sandbox, the `lunamill` on the `PATH` is the version the default branch's lock names. When the session's branch names another, the run downloads it to the session's cache before the sandbox starts, so no command there downloads a version, and when it cannot, the session does not start and the run prints why.
