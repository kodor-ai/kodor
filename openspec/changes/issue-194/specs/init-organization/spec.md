## MODIFIED Requirements

### Requirement: The organization's setup

Lunamill SHALL behave as this line says: When `lunamill init --org ORG` runs, it creates the repository `ORG/lunamill-config`, described as "Lunamill's config for every ORG repository", the board "Lunamill", and the custom property `lunamill`, and registers the GitHub App `lunamill-ORG`, lowercase, whose install address is `https://github.com/apps/lunamill-ORG/installations/new`.

#### Scenario: The organization's setup

- **WHEN** `lunamill init --org ORG` runs
- **THEN** it creates the repository `ORG/lunamill-config`, described as "Lunamill's config for every ORG repository", the board "Lunamill", and the custom property `lunamill`, and registers the GitHub App `lunamill-ORG`, lowercase, whose install address is `https://github.com/apps/lunamill-ORG/installations/new`.
