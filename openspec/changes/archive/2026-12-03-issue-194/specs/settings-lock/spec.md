## MODIFIED Requirements

### Requirement: Commands read the lock

Lunamill SHALL behave as this line says: When any command reads the settings, it reads the lock's `settings`, never `.lunamill/config.yaml` or a preset's file. `lunamill init`, `sync`, `config check`, `remove`, `doctor`, and the `preset` commands are the exceptions: they read the files the lock is made from. Two more read others: a command that looks up the default branch reads the `repository` line from `.lunamill/config.yaml`, and the organization's poller reads what org-poller says it reads.

#### Scenario: Commands read the lock

- **WHEN** any command reads the settings
- **THEN** it reads the lock's `settings`, never `.lunamill/config.yaml` or a preset's file. `lunamill init`, `sync`, `config check`, `remove`, `doctor`, and the `preset` commands are the exceptions: they read the files the lock is made from. Two more read others: a command that looks up the default branch reads the `repository` line from `.lunamill/config.yaml`, and the organization's poller reads what org-poller says it reads.

### Requirement: A changed settings file stops a command

Lunamill SHALL behave as this line says: When `.lunamill/config.yaml` has changed since the lock's `settings-hash` was written, every command that reads the settings prints `.lunamill/config.yaml changed since the last sync. Run: lunamill sync` on standard error and exits 1. A change to `.lunamill/choices.yaml` names that file instead. The permission and ticket-text hooks read no settings, so a stale lock never stops them.

#### Scenario: A changed settings file stops a command

- **WHEN** `.lunamill/config.yaml` has changed since the lock's `settings-hash` was written
- **THEN** every command that reads the settings prints `.lunamill/config.yaml changed since the last sync. Run: lunamill sync` on standard error and exits 1. A change to `.lunamill/choices.yaml` names that file instead. The permission and ticket-text hooks read no settings, so a stale lock never stops them.

### Requirement: An unreadable lock

Lunamill SHALL behave as this line says: When `.lunamill/config.lock` can't be read as YAML, as a merge conflict leaves it, those commands print `.lunamill/config.lock can't be read. Run: lunamill sync` and exit 1, and `lunamill sync` reads the files each side lists.

#### Scenario: An unreadable lock

- **WHEN** `.lunamill/config.lock` can't be read as YAML, as a merge conflict leaves it
- **THEN** those commands print `.lunamill/config.lock can't be read. Run: lunamill sync` and exit 1, and `lunamill sync` reads the files each side lists.

### Requirement: A lock from an earlier release

Lunamill SHALL behave as this line says: When `.lunamill/config.lock` has no `settings`, as a lock from an earlier release has none, those commands print `.lunamill/config.lock is from an earlier version of Lunamill. Run: lunamill sync` and exit 1.

#### Scenario: A lock from an earlier release

- **WHEN** `.lunamill/config.lock` has no `settings`
- **THEN** as a lock from an earlier release has none, those commands print `.lunamill/config.lock is from an earlier version of Lunamill. Run: lunamill sync` and exit 1.

### Requirement: A missing lock

Lunamill SHALL behave as this line says: When `.lunamill/config.lock` doesn't exist, the commands of line 4 print `.lunamill/config.lock is missing. Run: lunamill sync` and exit 1.

#### Scenario: A missing lock

- **WHEN** `.lunamill/config.lock` doesn't exist
- **THEN** the commands of line 4 print `.lunamill/config.lock is missing. Run: lunamill sync` and exit 1.

### Requirement: The lock's presets and version

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: The lock's presets and version

- **WHEN** `lunamill sync` writes `.lunamill/config.lock`
- **THEN** The lock's `presets` holds, for each: `name`, `commit` in full, `poller`, which is `true` when its repository holds `.github/workflows/lunamill-poller.yml` at that commit and `false` otherwise, `settings` as its file had them, and `files`, each path with `sha256:` and its hash. `version` is the version every command there runs.

### Requirement: LUNAMILL_SETTINGS with presets

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: LUNAMILL_SETTINGS with presets

- **WHEN** `LUNAMILL_CONFIG` names a file that lists presets
- **THEN** With `LUNAMILL_CONFIG`, a file that lists presets stops the command: `LUNAMILL_CONFIG: presets are read through the lock. Use LUNAMILL_LOCK`.

### Requirement: The lock records a preset's poller

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: The lock records a preset's poller

- **WHEN** `lunamill sync` writes `.lunamill/config.lock`
- **THEN** The lock records, for each preset, whether its repository holds `.github/workflows/lunamill-poller.yml` at the pinned commit.
