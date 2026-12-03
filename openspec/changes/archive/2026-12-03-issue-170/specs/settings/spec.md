## MODIFIED Requirements

### Requirement: A moved key at the top level

Lunamill SHALL behave as this line says: When .claude/lunamill.yaml has an old name (`builds.runner`, `builds.hosts`, `session-minutes`, `commands.build-setup`, `before-commit` or `build-setup` at the top level, `rules.review-rounds`, `auto-merge`, or `approval-policies` at the top level), `lunamill config check` prints one line for each old name in the file, `.claude/lunamill.yaml: OLD: moved to NEW`, in the file's order, NEW being `cloud.runner`, `cloud.allowed-hosts`, `cloud.max-minutes`, `commands.before-cloud-session`, `commands.before-commit`, `pr-review.rounds`, `merge.automatic`, or `merge.approval-policies` in turn, and exits 1.

#### Scenario: A moved key at the top level

- **WHEN** .claude/lunamill.yaml has an old name (`builds.runner`, `builds.hosts`, `session-minutes`, `commands.build-setup`, `before-commit` or `build-setup` at the top level, `rules.review-rounds`, `auto-merge`, or `approval-policies` at the top level)
- **THEN** `lunamill config check` prints one line for each old name in the file, `.claude/lunamill.yaml: OLD: moved to NEW`, in the file's order, NEW being `cloud.runner`, `cloud.allowed-hosts`, `cloud.max-minutes`, `commands.before-cloud-session`, `commands.before-commit`, `pr-review.rounds`, `merge.automatic`, or `merge.approval-policies` in turn, and exits 1.

### Requirement: The hosts a session may reach

Lunamill SHALL behave as this line says: When `.claude/lunamill.yaml` sets `cloud.allowed-hosts`, `cloud.allowed-hosts` is a list of host names, empty by default, and `github.com` or a host under it is refused: `.claude/lunamill.yaml: cloud.allowed-hosts can't name GitHub: a session in the cloud has no GitHub access`. A host is a name with a dot in it.

#### Scenario: The hosts a session may reach

- **WHEN** `.claude/lunamill.yaml` sets `cloud.allowed-hosts`
- **THEN** `cloud.allowed-hosts` is a list of host names, empty by default, and `github.com` or a host under it is refused: `.claude/lunamill.yaml: cloud.allowed-hosts can't name GitHub: a session in the cloud has no GitHub access`. A host is a name with a dot in it.

### Requirement: GitHub as a host is named with its file

Lunamill SHALL behave as this line says: When `cloud.allowed-hosts` names GitHub in `.claude/lunamill.yaml`, `lunamill sync`, `lunamill config check`, and `lunamill init` print `.claude/lunamill.yaml: cloud.allowed-hosts can't name GitHub: a session in the cloud has no GitHub access`.

#### Scenario: GitHub as a host is named with its file

- **WHEN** `cloud.allowed-hosts` names GitHub in `.claude/lunamill.yaml`
- **THEN** `lunamill sync`, `lunamill config check`, and `lunamill init` print `.claude/lunamill.yaml: cloud.allowed-hosts can't name GitHub: a session in the cloud has no GitHub access`.

## ADDED Requirements

### Requirement: Old names stop sync and update

Lunamill SHALL behave as this line says: When `lunamill sync` or `lunamill update` reads settings with an old name, it prints the same lines `lunamill config check` prints for them and stops with exit 1, before writing any file.

#### Scenario: Old names stop sync and update

- **WHEN** `lunamill sync` or `lunamill update` reads settings with an old name
- **THEN** it prints the same lines `lunamill config check` prints for them and stops with exit 1, before writing any file.

### Requirement: Config get of an old name

Lunamill SHALL behave as this line says: When `lunamill config get OLD` runs for an old name, it prints `.claude/lunamill.yaml: OLD: moved to NEW` and exits 1.

#### Scenario: Config get of an old name

- **WHEN** `lunamill config get OLD` runs for an old name
- **THEN** it prints `.claude/lunamill.yaml: OLD: moved to NEW` and exits 1.

### Requirement: The renamed keys keep their values

Lunamill SHALL behave as this line says: When the settings set `cloud.runner`, `cloud.allowed-hosts`, `cloud.max-minutes.KIND`, `merge.automatic.allow`, `deny`, or `commands`, or `merge.approval-policies`, each takes the values, has the default, and fails on the values its old name did, the fault naming the new key.

#### Scenario: The renamed keys keep their values

- **WHEN** the settings set `cloud.runner`, `cloud.allowed-hosts`, `cloud.max-minutes.KIND`, `merge.automatic.allow`, `deny`, or `commands`, or `merge.approval-policies`
- **THEN** each takes the values, has the default, and fails on the values its old name did, the fault naming the new key.

### Requirement: What pr-review set means

Lunamill SHALL behave as this line says: When a spec says `pr-review` is set or on, it means `pr-review.enabled` is true in the settings in effect; not set, or off, means it is not.

#### Scenario: What pr-review set means

- **WHEN** a spec says `pr-review` is set or on
- **THEN** it means `pr-review.enabled` is true in the settings in effect; not set, or off, means it is not.

### Requirement: The schema lists the keys

Lunamill SHALL behave as this line says: When `settings.schema.json` is read, it lists the same keys the code takes, and none of the old names.

#### Scenario: The schema lists the keys

- **WHEN** `settings.schema.json` is read
- **THEN** it lists the same keys the code takes, and none of the old names.
