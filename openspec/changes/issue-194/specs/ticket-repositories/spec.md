## MODIFIED Requirements

### Requirement: A repository set up

Lunamill SHALL behave as this line says: When a repository's default branch has a `.lunamill/config.lock` whose `settings.tickets.fields` has a `repositories` key, its line is `✓ acme/api   set up`, the names padded to one width.

#### Scenario: A repository set up

- **WHEN** a repository's default branch has a `.lunamill/config.lock` whose `settings.tickets.fields` has a `repositories` key
- **THEN** its line is `✓ acme/api   set up`, the names padded to one width.
