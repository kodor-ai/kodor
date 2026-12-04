## MODIFIED Requirements

### Requirement: Default label names

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: Default label names

- **WHEN** `.lunamill/config.yaml` has no `tickets.labels` and no `code-host.labels`
- **THEN** Lunamill uses the names `spec`, `lunamill`, `merge-automatic`, `merge-manual`, `verdict-override`, and `policy-override`, and `lunamill config explain` shows each under `tickets.labels` or `code-host.labels` marked `# default`, such as `factory: factory  # default`.

### Requirement: Unknown label keys

Lunamill SHALL behave as this line says: When `tickets.labels` or `code-host.labels` has a key other than its own (`spec` and `lunamill`; `merge-automatic`, `merge-manual`, and `verdict-override`), `lunamill config check` fails naming the key, as it does for any unknown key, such as `.lunamill/config.yaml: tickets.labels.follow-up: unknown key`.

#### Scenario: Unknown label keys

- **WHEN** `tickets.labels` or `code-host.labels` has a key other than its own (`spec` and `lunamill`; `merge-automatic`, `merge-manual`, and `verdict-override`)
- **THEN** `lunamill config check` fails naming the key, as it does for any unknown key, such as `.lunamill/config.yaml: tickets.labels.follow-up: unknown key`.

### Requirement: An empty label name

Lunamill SHALL behave as this line says: When a configured name is empty or only spaces, `lunamill config check` fails with `.lunamill/config.yaml: KEY: must not be empty`, where KEY is the full key, such as `tickets.labels.spec`.

#### Scenario: An empty label name

- **WHEN** a configured name is empty or only spaces
- **THEN** `lunamill config check` fails with `.lunamill/config.yaml: KEY: must not be empty`, where KEY is the full key, such as `tickets.labels.spec`.

### Requirement: Two labels with one name

Lunamill SHALL refuse two label keys whose names are equal ignoring case, naming the key the file sets, as the scenario says.

#### Scenario: Two labels with one name

- **WHEN** two keys give names equal ignoring case
- **THEN** `lunamill config check` fails with `.lunamill/config.yaml: KEY: "NAME" is already OTHER. Give each label its own name`, such as `code-host.labels.merge-manual: "Spec" is already tickets.labels.spec`. A default name counts. KEY is a key the file sets: of two set keys, the later in the order `spec`, `lunamill`, `merge-automatic`, `merge-manual`, `verdict-override`; of a set key and a default, the set one. So `tickets.labels.lunamill: spec` alone fails as `tickets.labels.lunamill: "spec" is already tickets.labels.spec`.

### Requirement: A name the adapter refuses

Lunamill SHALL behave as this line says: When a tool's adapter refuses a name, `lunamill config check` fails with `.lunamill/config.yaml: KEY: ` followed by the adapter's reason. The GitHub adapters refuse only an empty name (line 4).

#### Scenario: A name the adapter refuses

- **WHEN** a tool's adapter refuses a name
- **THEN** `lunamill config check` fails with `.lunamill/config.yaml: KEY: ` followed by the adapter's reason. The GitHub adapters refuse only an empty name (line 4).

### Requirement: Init writes no labels

Lunamill SHALL behave as this line says: When a `lunamill init` run writes `.lunamill/config.yaml`, it writes no `labels` key under `tickets` or `code-host`, and asks no question about labels.

#### Scenario: Init writes no labels

- **WHEN** a `lunamill init` run writes `.lunamill/config.yaml`
- **THEN** it writes no `labels` key under `tickets` or `code-host`, and asks no question about labels.

### Requirement: A name that needs quotes

Lunamill SHALL say a label value with an unquoted `: ` needs quotes, in place of js-yaml's error, as the scenario says.

#### Scenario: A name that needs quotes

- **WHEN** `.lunamill/config.yaml` can't be read because a line `KEY: VALUE` has an unquoted `: ` in VALUE
- **THEN** the settings reader in `src/config.mts`, which `lunamill config check`, `lunamill sync`, `lunamill config explain`, and every other command reading `.lunamill/config.yaml` call, prints `.lunamill/config.yaml: line N: KEY: VALUE needs quotes around the name, such as KEY: "VALUE"` in place of js-yaml's `bad indentation of a mapping entry`. Any other YAML error is reported as today.
