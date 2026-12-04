## MODIFIED Requirements

### Requirement: The repository line is used

Lunamill SHALL behave as this line says: When `.lunamill/config.yaml` has a `repository` line, `lunamill init` uses it and reads no remote.

#### Scenario: The repository line is used

- **WHEN** `.lunamill/config.yaml` has a `repository` line
- **THEN** `lunamill init` uses it and reads no remote.

### Requirement: The remotes are a proposal

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: The remotes are a proposal

- **WHEN** `.lunamill/config.yaml` has no `repository` line
- **THEN** Otherwise it reads every remote, counts two addresses of one repository as one, and asks the code host whether each is a fork. One repository that is not a fork is used. A fork, several repositories, or a code host that cannot say gets the question the draft shows, with a repository that is not a fork first, and a fork's parent offered whether or not it is a remote.

### Requirement: A settings change's pull request

Lunamill SHALL behave as this line says: When `lunamill init` changes a repository's settings, its pull request is titled "Change Lunamill's config".

#### Scenario: A settings change's pull request

- **WHEN** `lunamill init` changes a repository's settings
- **THEN** its pull request is titled "Change Lunamill's config".
