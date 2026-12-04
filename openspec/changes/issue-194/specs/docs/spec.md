## MODIFIED Requirements

### Requirement: The configuration page

Lunamill SHALL behave as this line says: `docs/reference/config/builds.md` gives `builds.poll-minutes` with its values and default, and drops the Planned mark and the refusal from `builds.trigger`'s `github-action`.

#### Scenario: The configuration page

- **WHEN** a reader opens `docs/reference/config/builds.md`
- **THEN** `docs/reference/config/builds.md` gives `builds.poll-minutes` with its values and default, and drops the Planned mark and the refusal from `builds.trigger`'s `github-action`.

### Requirement: The configuration page for version 2

Lunamill SHALL behave as this line says: the pages under `docs/reference/config/` documents `commands` and each key under it, `specs.check` with its default, and `plugins` by phase, saying for each role whether it takes a skill or an agent, one or a list, `files` or `labels`, and what is used when it is left out. Its example settings files are version 1.

#### Scenario: The configuration page for version 2

- **WHEN** the docs are read
- **THEN** the pages under `docs/reference/config/` documents `commands` and each key under it, `specs.check` with its default, and `plugins` by phase, saying for each role whether it takes a skill or an agent, one or a list, `files` or `labels`, and what is used when it is left out. Its example settings files are version 1.

### Requirement: The presets docs

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: The presets docs

- **WHEN** this ships
- **THEN** the pages under `docs/reference/config/` has a `presets` entry and says under "How the file works" that every command reads the lock, `docs/reference/cli.md` lists `lunamill preset add`, `remove`, `choices`, `choose`, `check`, and `changes`, `docs/maintain/updating.md` points preset updates to `docs/concepts/presets.md`, and `docs/reference/glossary.md` has "Preset". the pages under `docs/reference/config/` stops saying `plugins` needs no sync.

### Requirement: No approvers setting in the docs

Lunamill SHALL behave as this line says: When a reader opens the pages under `docs/reference/config/`, it has no `approvers` section, and "What is built" in `docs/developing.md` has no row for it.

#### Scenario: No approvers setting in the docs

- **WHEN** a reader opens the pages under `docs/reference/config/`
- **THEN** it has no `approvers` section, and "What is built" in `docs/developing.md` has no row for it.

### Requirement: Label settings and the shortest file in the docs

Lunamill SHALL behave as this line says: When the docs are read, the pages under `docs/reference/config/` document `tickets.labels` and `code-host.labels`, and "The shortest file" shows `version`, `repository`, `code-host.branch-name`, and `commands.gate`, and, with a board, `tickets.board` and all six `tickets.columns`.

#### Scenario: Label settings and the shortest file in the docs

- **WHEN** the docs are read
- **THEN** The pages under `docs/reference/config/` document `tickets.labels` and `code-host.labels`, and "The shortest file" shows `version`, `repository`, `code-host.branch-name`, and `commands.gate`, and, with a board, `tickets.board` and all six `tickets.columns`.

### Requirement: The docs on an organization's branch names

Lunamill SHALL behave as this line says: When this ships, `docs/get-started/organization.md` says that `lunamill init --org` asks how a build names its branch and that the preset holds the answer, and the `branch-name` entry in the pages under `docs/reference/config/` says the same beside `lunamill init`.

#### Scenario: The docs on an organization's branch names

- **WHEN** this ships
- **THEN** `docs/get-started/organization.md` says that `lunamill init --org` asks how a build names its branch and that the preset holds the answer, and the `branch-name` entry in the pages under `docs/reference/config/` says the same beside `lunamill init`.

### Requirement: The credentials policy docs

Lunamill SHALL behave as this line says: When the docs are read, The `merge.approval-policies` entry under `docs/reference/config/` says Lunamill adds one policy of its own, `credentials`, which `off: true` turns off, and `docs/reviews/credentials-policy.md` gives the widened rule's measured counts.

#### Scenario: The credentials policy docs

- **WHEN** the docs are read
- **THEN** The `merge.approval-policies` entry under `docs/reference/config/` says Lunamill adds one policy of its own, `credentials`, which `off: true` turns off, and `docs/reviews/credentials-policy.md` gives the widened rule's measured counts.

## ADDED Requirements

### Requirement: No old paths in the docs

Lunamill SHALL behave as this line says: When a page under `docs/` or `README.md` names one of Lunamill's files, it names the `.lunamill/` path; an old `.claude/` path appears only in the section "Lunamill's files moved in 0.2.0" of `docs/maintain/updating.md`, which names each beside its new path, and inside a quoted line an older Lunamill prints in that page's "When something goes wrong" table.

#### Scenario: No old paths in the docs

- **WHEN** a page under `docs/` or `README.md` names one of Lunamill's files
- **THEN** It names the `.lunamill/` path; an old `.claude/` path appears only in the section "Lunamill's files moved in 0.2.0" of `docs/maintain/updating.md`, which names each beside its new path, and inside a quoted line an older Lunamill prints in that page's "When something goes wrong" table.

### Requirement: The config reference

Lunamill SHALL behave as this line says: When a page links the reference of Lunamill's keys, it links a page under `docs/reference/config/`, and the docs tests and the `docs-writing` skill name `docs/reference/config/`.

#### Scenario: The config reference

- **WHEN** a page links the reference of Lunamill's keys
- **THEN** It links a page under `docs/reference/config/`, and the docs tests and the `docs-writing` skill name `docs/reference/config/`.

### Requirement: The pages on the move

Lunamill SHALL behave as this line says: When a reader opens `docs/maintain/updating.md`, it has the section "Lunamill's files moved in 0.2.0" and the two rows for an older Lunamill's messages, and `docs/concepts/README.md` has "Where Lunamill's files are".

#### Scenario: The pages on the move

- **WHEN** a reader opens `docs/maintain/updating.md`
- **THEN** It has the section "Lunamill's files moved in 0.2.0" and the two rows for an older Lunamill's messages, and `docs/concepts/README.md` has "Where Lunamill's files are".
