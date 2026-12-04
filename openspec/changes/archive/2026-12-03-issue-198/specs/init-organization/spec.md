## ADDED Requirements

### Requirement: The developer's install command

Lunamill SHALL behave as this line says: When `lunamill init --org` finishes, its step "A developer installs Lunamill once on their machine:" shows `curl -fsSL https://github.com/lunamill-ai/lunamill/releases/latest/download/install.sh | sh` in place of `npm install -g @lunamill-ai/lunamill`.

#### Scenario: The developer's install command

- **WHEN** `lunamill init --org` finishes
- **THEN** its step "A developer installs Lunamill once on their machine:" shows `curl -fsSL https://github.com/lunamill-ai/lunamill/releases/latest/download/install.sh | sh` in place of `npm install -g @lunamill-ai/lunamill`.
