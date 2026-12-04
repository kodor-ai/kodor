# machine-version Specification

## Purpose

What `lunamill doctor` and `lunamill init` say about the copy of Lunamill installed on the machine, apart from the version a repository names, so a person knows when to run the install again.

## Requirements

### Requirement: The machine's copy is behind

Lunamill SHALL behave as this line says: When `lunamill doctor` runs from a single file and the newest release is newer than the copy installed on the machine, it prints under `Config and files`, after the line about the repository's version, `? This machine's lunamill is A, and B is released. Run: curl -fsSL https://github.com/lunamill-ai/lunamill/releases/latest/download/install.sh | sh`, with A the installed copy's version and B the newest release's.

#### Scenario: The machine's copy is behind

- **WHEN** `lunamill doctor` runs from a single file and the newest release is newer than the copy installed on the machine
- **THEN** it prints under `Config and files`, after the line about the repository's version, `? This machine's lunamill is A, and B is released. Run: curl -fsSL https://github.com/lunamill-ai/lunamill/releases/latest/download/install.sh | sh`, with A the installed copy's version and B the newest release's.

### Requirement: The machine's copy is the newest

Lunamill SHALL behave as this line says: When the installed copy is the newest release, that line is `✓ This machine's lunamill is B, the newest release`.

#### Scenario: The machine's copy is the newest

- **WHEN** the installed copy is the newest release
- **THEN** that line is `✓ This machine's lunamill is B, the newest release`.

### Requirement: The newest release cannot be read

Lunamill SHALL behave as this line says: When the newest release cannot be read, that line is `? This machine's lunamill is A. The newest release could not be read: REASON`.

#### Scenario: The newest release cannot be read

- **WHEN** the newest release cannot be read
- **THEN** that line is `? This machine's lunamill is A. The newest release could not be read: REASON`.

### Requirement: No line about the machine's copy from source

Lunamill SHALL behave as this line says: When `lunamill` runs from source, in Lunamill's own checkout or by `LUNAMILL_SOURCE`, `doctor` prints no line about the machine's copy.

#### Scenario: No line about the machine's copy from source

- **WHEN** `lunamill` runs from source, in Lunamill's own checkout or by `LUNAMILL_SOURCE`
- **THEN** `doctor` prints no line about the machine's copy.

### Requirement: Doctor's line under LUNAMILL_SOURCE

Lunamill SHALL behave as this line says: When `lunamill` runs by `LUNAMILL_SOURCE`, `doctor`'s line about the repository's version is `✓ Lunamill runs from the source in PATH, by LUNAMILL_SOURCE`, and its check of Lunamill's files treats the source's version as it treats a `LUNAMILL_VERSION` override (#144).

#### Scenario: Doctor's line under LUNAMILL_SOURCE

- **WHEN** `lunamill` runs by `LUNAMILL_SOURCE`
- **THEN** `doctor`'s line about the repository's version is `✓ Lunamill runs from the source in PATH, by LUNAMILL_SOURCE`, and its check of Lunamill's files treats the source's version as it treats a `LUNAMILL_VERSION` override (#144).

### Requirement: Init says the machine's copy is behind

Lunamill SHALL behave as this line says: When the machine's copy is older than the newest release, `lunamill init` prints line 15's line before anything else, and carries on as it does today; when it is the newest, or the newest cannot be read, `init` prints nothing about it.

#### Scenario: Init says the machine's copy is behind

- **WHEN** the machine's copy is older than the newest release
- **THEN** `lunamill init` prints line 15's line before anything else, and carries on as it does today; when it is the newest, or the newest cannot be read, `init` prints nothing about it.

### Requirement: The machine's line changes no exit code

Lunamill SHALL behave as this line says: The lines of 15 to 17 never change `doctor`'s exit code, and the command they name is cyan, as every command to run is.

#### Scenario: The machine's line changes no exit code

- **WHEN** `lunamill doctor` prints one of the lines of 15 to 17
- **THEN** The lines of 15 to 17 never change `doctor`'s exit code, and the command they name is cyan, as every command to run is.
