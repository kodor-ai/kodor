# machine-install Specification

## Purpose

The one install of Lunamill on a machine: how the `lunamill` command runs the version each repository names, downloading it once, and how Lunamill's hooks, skills, rules, and messages name the command.

## Requirements

### Requirement: The version a repository names

Lunamill SHALL behave as this line says: When `lunamill` runs in a repository whose `.lunamill/config.lock` names a version other than its own, it runs that version's single file from `versions/VERSION/lunamill` under `$XDG_CACHE_HOME/lunamill/`, or `~/.cache/lunamill/` when it is not set, downloading it the first time and printing `Downloading Lunamill VERSION, which this repository names. This happens once.` on stderr.

#### Scenario: The version a repository names

- **WHEN** `lunamill` runs in a repository whose `.lunamill/config.lock` names a version other than its own
- **THEN** it runs that version's single file from `versions/VERSION/lunamill` under `$XDG_CACHE_HOME/lunamill/`, or `~/.cache/lunamill/` when it is not set, downloading it the first time and printing `Downloading Lunamill VERSION, which this repository names. This happens once.` on stderr.

### Requirement: A version that cannot be downloaded

Lunamill SHALL behave as this line says: When the download fails for any other reason, it exits 1 and prints `✗ This repository names Lunamill VERSION, and it could not be downloaded: ` and the reason: `HOST answered STATUS` for an HTTP error, such as `github.com answered 503`, and the error's message otherwise.

#### Scenario: A version that cannot be downloaded

- **WHEN** the download fails for any other reason
- **THEN** it exits 1 and prints `✗ This repository names Lunamill VERSION, and it could not be downloaded: ` and the reason: `HOST answered STATUS` for an HTTP error, such as `github.com answered 503`, and the error's message otherwise.

### Requirement: No lock, or no repository

Lunamill SHALL behave as this line says: When the repository has no lock, or there is no repository, it runs the installed version; in Lunamill's own repository, the source, as today. `lunamill update` starts in the installed version everywhere else.

#### Scenario: No lock, or no repository

- **WHEN** the repository has no lock, or there is no repository
- **THEN** it runs the installed version; in Lunamill's own repository, the source, as today. `lunamill update` starts in the installed version everywhere else.

### Requirement: The hooks run the machine's lunamill

Lunamill SHALL behave as this line says: When `lunamill sync` writes `.claude/settings.json` outside Lunamill's own repository, each hook runs `lunamill` from the machine's `PATH`. Where it is not there, the hook before a command and the hook before a file read block the call, and they and the session-start hook print the line that says how to install it. The other hooks do nothing there.

#### Scenario: The hooks run the machine's lunamill

- **WHEN** `lunamill sync` writes `.claude/settings.json` outside Lunamill's own repository
- **THEN** each hook runs `lunamill` from the machine's `PATH`. Where it is not there, the hook before a command and the hook before a file read block the call, and they and the session-start hook print the line that says how to install it. The other hooks do nothing there.

### Requirement: The command's name

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: The command's name

- **WHEN** a skill, an agent, a rule, a workflow, or a message of Lunamill's names the command
- **THEN** Every skill, agent, rule, workflow, and message of Lunamill's names the command as `lunamill`, never `npx --no-install lunamill`.

### Requirement: LUNAMILL_VERSION runs a release

Lunamill SHALL behave as this line says: When `LUNAMILL_VERSION` is set to a release, that release runs for the one command, downloaded as line 1 says, whatever the lock names.

#### Scenario: LUNAMILL_VERSION runs a release

- **WHEN** `LUNAMILL_VERSION` is set to a release
- **THEN** that release runs for the one command, downloaded as line 1 says, whatever the lock names.

### Requirement: A hook on a machine without Lunamill

Lunamill SHALL behave as this line says: When a session's hook runs on a machine without `lunamill`, it prints `lunamill is not installed on this machine. Install it once: curl -fsSL https://github.com/lunamill-ai/lunamill/releases/latest/download/install.sh | sh`, and the hooks that block today still block.

#### Scenario: A hook on a machine without Lunamill

- **WHEN** a session's hook runs on a machine without `lunamill`
- **THEN** it prints `lunamill is not installed on this machine. Install it once: curl -fsSL https://github.com/lunamill-ai/lunamill/releases/latest/download/install.sh | sh`, and the hooks that block today still block.

### Requirement: The launcher reads the old lock

Lunamill SHALL behave as this line says: When `lunamill` runs in a repository with no `.lunamill/config.lock`, it runs the version `.claude/lunamill.lock` names, as it runs the one `.lunamill/config.lock` names, and its fault for a version that is not a release names the file it read: `✗ FILE names Lunamill VERSION, which is not a release. Run: lunamill update`.

#### Scenario: The launcher reads the old lock

- **WHEN** `lunamill` runs in a repository with no `.lunamill/config.lock`
- **THEN** It runs the version `.claude/lunamill.lock` names, as it runs the one `.lunamill/config.lock` names, and its fault for a version that is not a release names the file it read: `✗ FILE names Lunamill VERSION, which is not a release. Run: lunamill update`.

### Requirement: Where a version is downloaded from

Lunamill SHALL behave as this line says: When it downloads a version, it downloads that release's `lunamill-OS-ARCH` (`darwin` or `linux`, `x64` or `arm64`) from `https://github.com/lunamill-ai/lunamill/releases/download/vVERSION/`, and checks it against the same release's `SHA256SUMS` before it runs it.

#### Scenario: Where a version is downloaded from

- **WHEN** it downloads a version
- **THEN** it downloads that release's `lunamill-OS-ARCH` (`darwin` or `linux`, `x64` or `arm64`) from `https://github.com/lunamill-ai/lunamill/releases/download/vVERSION/`, and checks it against the same release's `SHA256SUMS` before it runs it.

### Requirement: A download that does not match its checksum

Lunamill SHALL behave as this line says: When the downloaded file does not match `SHA256SUMS`, it keeps nothing, runs nothing, exits 1, and prints `✗ Lunamill VERSION's download did not match its checksum, and was not run. Run the command again.`

#### Scenario: A download that does not match its checksum

- **WHEN** the downloaded file does not match `SHA256SUMS`
- **THEN** it keeps nothing, runs nothing, exits 1, and prints `✗ Lunamill VERSION's download did not match its checksum, and was not run. Run the command again.`

### Requirement: A version that is not released

Lunamill SHALL behave as this line says: When the download answers 404 and the code host has no release `vVERSION`, it exits 1 and prints `✗ This repository names Lunamill VERSION, which is not released. Run: lunamill update`.

#### Scenario: A version that is not released

- **WHEN** the download answers 404 and the code host has no release `vVERSION`
- **THEN** it exits 1 and prints `✗ This repository names Lunamill VERSION, which is not released. Run: lunamill update`.

### Requirement: A version from before the single file

Lunamill SHALL behave as this line says: When the download answers 404 and the release `vVERSION` exists, it exits 1 and prints `✗ This repository names Lunamill VERSION, from before Lunamill shipped as one file. Run: lunamill update`. When asking the code host fails, it prints line 4's line with the download's own reason, `github.com answered 404`.

#### Scenario: A version from before the single file

- **WHEN** the download answers 404 and the release `vVERSION` exists
- **THEN** it exits 1 and prints `✗ This repository names Lunamill VERSION, from before Lunamill shipped as one file. Run: lunamill update`. When asking the code host fails, it prints line 4's line with the download's own reason, `github.com answered 404`.

### Requirement: Two downloads of one version at once

Lunamill SHALL behave as this line says: When two commands download the same version at once, neither runs a partly written file, and both run the version once it is in place.

#### Scenario: Two downloads of one version at once

- **WHEN** two commands download the same version at once
- **THEN** neither runs a partly written file, and both run the version once it is in place.

### Requirement: LUNAMILL_SOURCE runs a checkout

Lunamill SHALL behave as this line says: When `LUNAMILL_SOURCE` is set to a checkout of Lunamill, `lunamill` runs that checkout's `src/cli.mts` with `node`, in any folder, ahead of the version the lock or `LUNAMILL_VERSION` names.

#### Scenario: LUNAMILL_SOURCE runs a checkout

- **WHEN** `LUNAMILL_SOURCE` is set to a checkout of Lunamill
- **THEN** `lunamill` runs that checkout's `src/cli.mts` with `node`, in any folder, ahead of the version the lock or `LUNAMILL_VERSION` names.

### Requirement: LUNAMILL_SOURCE that is not a checkout

Lunamill SHALL behave as this line says: When `LUNAMILL_SOURCE` is set to a folder that is not a checkout of Lunamill (no `package.json` naming `@lunamill-ai/lunamill` with a `src/cli.mts` beside it), `lunamill` exits 1 and prints `✗ LUNAMILL_SOURCE is PATH, which is not a checkout of Lunamill. Point it at one, or unset it.`, with PATH as it was set.

#### Scenario: LUNAMILL_SOURCE that is not a checkout

- **WHEN** `LUNAMILL_SOURCE` is set to a folder that is not a checkout of Lunamill (no `package.json` naming `@lunamill-ai/lunamill` with a `src/cli.mts` beside it)
- **THEN** `lunamill` exits 1 and prints `✗ LUNAMILL_SOURCE is PATH, which is not a checkout of Lunamill. Point it at one, or unset it.`, with PATH as it was set.

### Requirement: LUNAMILL_SOURCE without Node

Lunamill SHALL behave as this line says: When `LUNAMILL_SOURCE` names a checkout and `node` is not on the `PATH`, `lunamill` exits 1 and prints `✗ LUNAMILL_SOURCE runs Lunamill's source, which needs Node 22.18 or later.`

#### Scenario: LUNAMILL_SOURCE without Node

- **WHEN** `LUNAMILL_SOURCE` names a checkout and `node` is not on the `PATH`
- **THEN** `lunamill` exits 1 and prints `✗ LUNAMILL_SOURCE runs Lunamill's source, which needs Node 22.18 or later.`

### Requirement: The version flag

Lunamill SHALL behave as this line says: When `lunamill --version` runs, in any folder, it prints the version of the copy installed on the machine and nothing else, and exits 0, whatever the lock or `LUNAMILL_VERSION` names. From a source checkout it prints that checkout's `package.json` version.

#### Scenario: The version flag

- **WHEN** `lunamill --version` runs, in any folder
- **THEN** it prints the version of the copy installed on the machine and nothing else, and exits 0, whatever the lock or `LUNAMILL_VERSION` names. From a source checkout it prints that checkout's `package.json` version.

### Requirement: Where a single file unpacks its files

Lunamill SHALL behave as this line says: When a single file runs and its files are not yet unpacked, it writes them to `versions/VERSION/package/` in the cache folder line 1 names; when that cannot be written, it uses `lunamill-VERSION-package-UID` under the system's temporary folder; and when neither can be written, it exits 1 and prints `✗ Lunamill could not write its files to CACHE: REASON. Set XDG_CACHE_HOME to a folder it can write.`, with CACHE the first folder it tried.

#### Scenario: Where a single file unpacks its files

- **WHEN** a single file runs and its files are not yet unpacked
- **THEN** it writes them to `versions/VERSION/package/` in the cache folder line 1 names; when that cannot be written, it uses `lunamill-VERSION-package-UID` under the system's temporary folder; and when neither can be written, it exits 1 and prints `✗ Lunamill could not write its files to CACHE: REASON. Set XDG_CACHE_HOME to a folder it can write.`, with CACHE the first folder it tried.

### Requirement: The update's sync runs the single file

Lunamill SHALL behave as this line says: When `lunamill update` raises the version, the `lunamill sync` it runs at the new version is that version's single file, downloaded as line 1 says.

#### Scenario: The update's sync runs the single file

- **WHEN** `lunamill update` raises the version
- **THEN** the `lunamill sync` it runs at the new version is that version's single file, downloaded as line 1 says.
