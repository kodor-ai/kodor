## MODIFIED Requirements

### Requirement: The version a repository names

Lunamill SHALL behave as this line says: When `lunamill` runs in a repository whose `.lunamill/config.lock` names a version, it runs that version: its own code when that is the one installed on the machine, and otherwise a copy under `~/.cache/lunamill/`.

#### Scenario: The version a repository names

- **WHEN** `lunamill` runs in a repository whose `.lunamill/config.lock` names a version
- **THEN** it runs that version: its own code when that is the one installed on the machine, and otherwise a copy under `~/.cache/lunamill/`.

### Requirement: A version is downloaded once

Lunamill SHALL behave as this line says: When a repository's `.lunamill/config.lock` names a version not downloaded yet, `lunamill` downloads `@lunamill-ai/lunamill` at that version into `$XDG_CACHE_HOME/lunamill/`, or `~/.cache/lunamill/` when it is not set, and prints `Downloading Lunamill VERSION, which this repository names. This happens once.`

#### Scenario: A version is downloaded once

- **WHEN** a repository's `.lunamill/config.lock` names a version not downloaded yet
- **THEN** `lunamill` downloads `@lunamill-ai/lunamill` at that version into `$XDG_CACHE_HOME/lunamill/`, or `~/.cache/lunamill/` when it is not set, and prints `Downloading Lunamill VERSION, which this repository names. This happens once.`

## ADDED Requirements

### Requirement: The launcher reads the old lock

Lunamill SHALL behave as this line says: When `lunamill` runs in a repository with no `.lunamill/config.lock`, it runs the version `.claude/lunamill.lock` names, as it runs the one `.lunamill/config.lock` names, and its fault for a version that is not a release names the file it read: `✗ FILE names Lunamill VERSION, which is not a release. Run: lunamill update`.

#### Scenario: The launcher reads the old lock

- **WHEN** `lunamill` runs in a repository with no `.lunamill/config.lock`
- **THEN** It runs the version `.claude/lunamill.lock` names, as it runs the one `.lunamill/config.lock` names, and its fault for a version that is not a release names the file it read: `✗ FILE names Lunamill VERSION, which is not a release. Run: lunamill update`.
