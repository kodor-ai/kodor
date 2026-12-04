## MODIFIED Requirements

### Requirement: Lunamill's own credentials policy

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: Lunamill's own credentials policy

- **WHEN** the settings have no policy named `credentials`
- **THEN** Lunamill's own layer, before any preset, gives one: `run: node .lunamill/approval-policies/credentials/find.mts`, `agent: lunamill-credentials-reader`, and `files: ["**"]`, which `lunamill config explain` marks `# default`.

### Requirement: Turning the credentials policy off

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: Turning the credentials policy off

- **WHEN** `.lunamill/config.yaml` lists `{ name: credentials, off: true }`
- **THEN** the repository has no `credentials` policy, and `lunamill config check` passes; a preset's or the repository's own policy named `credentials` replaces Lunamill's.

### Requirement: Writing the policy's files

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: Writing the policy's files

- **WHEN** the `credentials` policy is on
- **THEN** `lunamill sync` writes `.lunamill/approval-policies/credentials/find.mts` and `.claude/agents/lunamill-credentials-reader.md` from the package, and when it is off, writes neither.
