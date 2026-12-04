## MODIFIED Requirements

### Requirement: Policies in the settings

Lunamill SHALL behave as this line says: When `.lunamill/config.yaml` or a preset sets `merge.approval-policies`, it is a list of policies, each with a `name`, `run`, `agent`, or both, and `in`, `files`, or both; `lunamill config check` fails, naming the item and what it lacks, on an item without a `name`, without `run` or `agent`, or without `in` or `files`, on two items of one name in one file, and on an `agent` with no file in `.claude/agents/`.

#### Scenario: Policies in the settings

- **WHEN** `.lunamill/config.yaml` or a preset sets `merge.approval-policies`
- **THEN** it is a list of policies, each with a `name`, `run`, `agent`, or both, and `in`, `files`, or both; `lunamill config check` fails, naming the item and what it lacks, on an item without a `name`, without `run` or `agent`, or without `in` or `files`, on two items of one name in one file, and on an `agent` with no file in `.claude/agents/`.
