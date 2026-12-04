# config-location Specification

## Purpose

Where Lunamill keeps its config, lock, rules, and approval policies in a repository, and how a checkout an earlier release set up under `.claude/` is read and moved to `.lunamill/`.

## Requirements

### Requirement: A new repository's files

Lunamill SHALL behave as this line says: When `lunamill init` sets a repository up, it writes the config to `.lunamill/config.yaml`, the lock to `.lunamill/config.lock`, the rules to `.lunamill/rules.md`, and the line `@.lunamill/rules.md` to `CLAUDE.md`, and writes nothing under `.claude/` but the skills, the agents, and `.claude/settings.json`.

#### Scenario: A new repository's files

- **WHEN** `lunamill init` sets a repository up
- **THEN** It writes the config to `.lunamill/config.yaml`, the lock to `.lunamill/config.lock`, the rules to `.lunamill/rules.md`, and the line `@.lunamill/rules.md` to `CLAUDE.md`, and writes nothing under `.claude/` but the skills, the agents, and `.claude/settings.json`.

### Requirement: Where the approval policies are copied

Lunamill SHALL behave as this line says: When `lunamill sync` copies the approval policies Lunamill ships, it writes them under `.lunamill/approval-policies/`, and the skills and agents under `.claude/skills/lunamill-*/` and `.claude/agents/lunamill-*.md` as today.

#### Scenario: Where the approval policies are copied

- **WHEN** `lunamill sync` copies the approval policies Lunamill ships
- **THEN** It writes them under `.lunamill/approval-policies/`, and the skills and agents under `.claude/skills/lunamill-*/` and `.claude/agents/lunamill-*.md` as today.

### Requirement: Where a choice is recorded

Lunamill SHALL behave as this line says: When a preset command records a choice, it writes `.lunamill/choices.yaml`.

#### Scenario: Where a choice is recorded

- **WHEN** a preset command records a choice
- **THEN** It writes `.lunamill/choices.yaml`.

### Requirement: The sync moves the old files

Lunamill SHALL move a repository's old files into `.lunamill/` when `lunamill sync` runs where `.claude/lunamill.yaml` exists and `.lunamill/config.yaml` does not, as the scenario below says.

#### Scenario: The sync moves the old files

- **WHEN** `lunamill sync` runs where `.claude/lunamill.yaml` exists and `.lunamill/config.yaml` does not
- **THEN** Before anything else it moves each of `.claude/lunamill.yaml`, `.claude/lunamill.lock`, `.claude/lunamill.choices.yaml`, `.claude/lunamill/rules.md`, `.claude/change-types.md`, and `.claude/approval-policies/` that exists to `.lunamill/config.yaml`, `.lunamill/config.lock`, `.lunamill/choices.yaml`, `.lunamill/rules.md`, `.lunamill/change-types.md`, and `.lunamill/approval-policies/`, printing `moved OLD → NEW` for each, then syncs as it does today.

### Requirement: The move rewrites the import line

Lunamill SHALL behave as this line says: When the sync moves them, the line `@.claude/lunamill/rules.md` in `CLAUDE.md` becomes `@.lunamill/rules.md`, every other line stays, and the sync prints `wrote CLAUDE.md`. Where `CLAUDE.md` is missing or has no such line, the sync adds `@.lunamill/rules.md` as it adds its import line today.

#### Scenario: The move rewrites the import line

- **WHEN** the sync moves them
- **THEN** The line `@.claude/lunamill/rules.md` in `CLAUDE.md` becomes `@.lunamill/rules.md`, every other line stays, and the sync prints `wrote CLAUDE.md`. Where `CLAUDE.md` is missing or has no such line, the sync adds `@.lunamill/rules.md` as it adds its import line today.

### Requirement: The move rewrites the approval policies' paths

Lunamill SHALL behave as this line says: When the sync moves them and `.lunamill/config.yaml` names `.claude/approval-policies/`, each becomes `.lunamill/approval-policies/`, no other byte of the file changes, its comments included, and the sync prints `wrote .lunamill/config.yaml`; with no such line it prints nothing for the file.

#### Scenario: The move rewrites the approval policies' paths

- **WHEN** the sync moves them and `.lunamill/config.yaml` names `.claude/approval-policies/`
- **THEN** Each becomes `.lunamill/approval-policies/`, no other byte of the file changes, its comments included, and the sync prints `wrote .lunamill/config.yaml`; with no such line it prints nothing for the file.

### Requirement: The move leaves the rest of .claude

Lunamill SHALL behave as this line says: When the sync moves them, every other file under `.claude/` stays, and `.claude/lunamill/` is deleted once empty.

#### Scenario: The move leaves the rest of .claude

- **WHEN** the sync moves them
- **THEN** Every other file under `.claude/` stays, and `.claude/lunamill/` is deleted once empty.

### Requirement: Both layouts

Lunamill SHALL behave as this line says: When the sync runs where both `.claude/lunamill.yaml` and `.lunamill/config.yaml` exist, it moves nothing and syncs from `.lunamill/`.

#### Scenario: Both layouts

- **WHEN** the sync runs where both `.claude/lunamill.yaml` and `.lunamill/config.yaml` exist
- **THEN** It moves nothing and syncs from `.lunamill/`.

### Requirement: The old layout stops a command

Lunamill SHALL behave as this line says: When a command that reads the config, `init`, `doctor`, and `sync --check` included but not `sync` or `update`, runs in a checkout that has `.claude/lunamill.yaml` and no `.lunamill/config.yaml`, in place of saying the config is missing it writes nothing and prints `✗ Lunamill's files are in .claude/, and Lunamill VERSION reads them from .lunamill/. Run: lunamill sync` on standard error and exits 1, VERSION being its own.

#### Scenario: The old layout stops a command

- **WHEN** a command that reads the config, `init`, `doctor`, and `sync --check` included but not `sync` or `update`, runs in a checkout that has `.claude/lunamill.yaml` and no `.lunamill/config.yaml`
- **THEN** In place of saying the config is missing it writes nothing and prints `✗ Lunamill's files are in .claude/, and Lunamill VERSION reads them from .lunamill/. Run: lunamill sync` on standard error and exits 1, VERSION being its own.

### Requirement: LUNAMILL_CONFIG

Lunamill SHALL behave as this line says: When `LUNAMILL_CONFIG` is set, a command reads the config from the file it names, as `LUNAMILL_SETTINGS` did; `LUNAMILL_SETTINGS` is no longer read.

#### Scenario: LUNAMILL_CONFIG

- **WHEN** `LUNAMILL_CONFIG` is set
- **THEN** A command reads the config from the file it names, as `LUNAMILL_SETTINGS` did; `LUNAMILL_SETTINGS` is no longer read.

### Requirement: The workflows' install step reads either lock

Lunamill SHALL behave as this line says: When a shared workflow's step that installs Lunamill runs, it reads `version:` from `.lunamill/config.lock` in its checkout, or where that file is missing, from `.claude/lunamill.lock`; when neither names a release it fails with `::error::.lunamill/config.lock names no release of Lunamill. Run lunamill sync, and commit what it writes.`

#### Scenario: The workflows' install step reads either lock

- **WHEN** a shared workflow's step that installs Lunamill runs
- **THEN** It reads `version:` from `.lunamill/config.lock` in its checkout, or where that file is missing, from `.claude/lunamill.lock`; when neither names a release it fails with `::error::.lunamill/config.lock names no release of Lunamill. Run lunamill sync, and commit what it writes.`

### Requirement: Another commit's lock or config

Lunamill SHALL behave as this line says: When a command reads the lock or the config at another commit, such as the base commit a pull request's copies are compared with, it reads the `.lunamill/` file there, or where that is missing, the `.claude/` one.

#### Scenario: Another commit's lock or config

- **WHEN** a command reads the lock or the config at another commit, such as the base commit a pull request's copies are compared with
- **THEN** It reads the `.lunamill/` file there, or where that is missing, the `.claude/` one.

### Requirement: The update reads the old layout

Lunamill SHALL behave as this line says: When `lunamill update` runs in a checkout that has `.claude/lunamill.yaml` and no `.lunamill/config.yaml`, it reads the version, the presets, and the repository from the `.claude/` files, as it did before, and the sync it runs at the newest version moves them.

#### Scenario: The update reads the old layout

- **WHEN** `lunamill update` runs in a checkout that has `.claude/lunamill.yaml` and no `.lunamill/config.yaml`
- **THEN** It reads the version, the presets, and the repository from the `.claude/` files, as it did before, and the sync it runs at the newest version moves them.

### Requirement: A preset's policy under the old folder

Lunamill SHALL behave as this line says: When a preset's approval policy has a `run:` line that names `.claude/approval-policies/`, the policy runs it from `.lunamill/approval-policies/`, where the sync wrote the preset's files.

#### Scenario: A preset's policy under the old folder

- **WHEN** a preset's approval policy has a `run:` line that names `.claude/approval-policies/`
- **THEN** The policy runs it from `.lunamill/approval-policies/`, where the sync wrote the preset's files.
