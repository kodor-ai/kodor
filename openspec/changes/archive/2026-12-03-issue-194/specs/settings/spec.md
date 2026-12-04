## MODIFIED Requirements

### Requirement: A moved key at the top level

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: A moved key at the top level

- **WHEN** .lunamill/config.yaml has an old name (`builds.runner`, `builds.hosts`, `session-minutes`, `commands.build-setup`, `before-commit` or `build-setup` at the top level, `rules.review-rounds`, `auto-merge`, or `approval-policies` at the top level)
- **THEN** `lunamill config check` prints one line for each old name in the file, `.lunamill/config.yaml: OLD: moved to NEW`, in the file's order, NEW being `cloud.runner`, `cloud.allowed-hosts`, `cloud.max-minutes`, `commands.before-cloud-session`, `commands.before-commit`, `pr-review.rounds`, `merge.automatic`, or `merge.approval-policies` in turn, and exits 1.

### Requirement: Plugins written as a list

Lunamill SHALL behave as this line says: When `plugins` is written as a list, `lunamill config check` fails with `.lunamill/config.yaml: plugins: must be grouped by phase: refine, build, test, conflicts`.

#### Scenario: Plugins written as a list

- **WHEN** `plugins` is written as a list
- **THEN** `lunamill config check` fails with `.lunamill/config.yaml: plugins: must be grouped by phase: refine, build, test, conflicts`.

### Requirement: A spec check without specs

Lunamill SHALL behave as this line says: When `specs.check` is set and `specs.type` is not `openspec`, `lunamill config check` fails with `.lunamill/config.yaml: specs.check needs specs.type: openspec`.

#### Scenario: A spec check without specs

- **WHEN** `specs.check` is set and `specs.type` is not `openspec`
- **THEN** `lunamill config check` fails with `.lunamill/config.yaml: specs.check needs specs.type: openspec`.

### Requirement: The hosts a session may reach

Lunamill SHALL behave as this line says: When `.lunamill/config.yaml` sets `cloud.allowed-hosts`, `cloud.allowed-hosts` is a list of host names, empty by default, and `github.com` or a host under it is refused: `.lunamill/config.yaml: cloud.allowed-hosts can't name GitHub: a session in the cloud has no GitHub access`. A host is a name with a dot in it.

#### Scenario: The hosts a session may reach

- **WHEN** `.lunamill/config.yaml` sets `cloud.allowed-hosts`
- **THEN** `cloud.allowed-hosts` is a list of host names, empty by default, and `github.com` or a host under it is refused: `.lunamill/config.yaml: cloud.allowed-hosts can't name GitHub: a session in the cloud has no GitHub access`. A host is a name with a dot in it.

### Requirement: GitHub as a host is named with its file

Lunamill SHALL behave as this line says: When `cloud.allowed-hosts` names GitHub in `.lunamill/config.yaml`, `lunamill sync`, `lunamill config check`, and `lunamill init` print `.lunamill/config.yaml: cloud.allowed-hosts can't name GitHub: a session in the cloud has no GitHub access`.

#### Scenario: GitHub as a host is named with its file

- **WHEN** `cloud.allowed-hosts` names GitHub in `.lunamill/config.yaml`
- **THEN** `lunamill sync`, `lunamill config check`, and `lunamill init` print `.lunamill/config.yaml: cloud.allowed-hosts can't name GitHub: a session in the cloud has no GitHub access`.

### Requirement: The settings files

Lunamill SHALL behave as this line says: When Lunamill reads or writes a repository's settings, they are `.lunamill/config.yaml`, `.lunamill/config.lock`, and `.lunamill/choices.yaml`.

#### Scenario: The settings files

- **WHEN** Lunamill reads or writes a repository's settings
- **THEN** they are `.lunamill/config.yaml`, `.lunamill/config.lock`, and `.lunamill/choices.yaml`.

### Requirement: Version 1 is accepted

Lunamill SHALL behave as this line says: When `lunamill config check` reads `version: 1` in `.lunamill/config.yaml`, it accepts it.

#### Scenario: Version 1 is accepted

- **WHEN** `lunamill config check` reads `version: 1` in `.lunamill/config.yaml`
- **THEN** it accepts it.

### Requirement: Any other version is refused

Lunamill SHALL behave as this line says: When it reads any other version, it fails with `.lunamill/config.yaml: version: must be 1`.

#### Scenario: Any other version is refused

- **WHEN** `lunamill config check` reads any other version
- **THEN** it fails with `.lunamill/config.yaml: version: must be 1`.

### Requirement: Version 2 is refused

Lunamill SHALL behave as this line says: When `lunamill config check` reads `version: 2`, it fails with `.lunamill/config.yaml: version: must be 1`, with no address.

#### Scenario: Version 2 is refused

- **WHEN** `lunamill config check` reads `version: 2`
- **THEN** It fails with `.lunamill/config.yaml: version: must be 1`, with no address.

### Requirement: Config get of an old name

Lunamill SHALL behave as this line says: When `lunamill config get OLD` runs for an old name, it prints `.lunamill/config.yaml: OLD: moved to NEW` and exits 1.

#### Scenario: Config get of an old name

- **WHEN** `lunamill config get OLD` runs for an old name
- **THEN** it prints `.lunamill/config.yaml: OLD: moved to NEW` and exits 1.
