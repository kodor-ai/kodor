## MODIFIED Requirements

### Requirement: The update labels open tickets once

Lunamill SHALL behave as this line says: When `lunamill-deps` finishes an update pull request, it runs `lunamill ticket adopt --all-open --since-lock` with the base branch's `.lunamill/config.lock`, and when that labels tickets, puts in its comment, in the same comment as the files the sync changed, `Labeled COUNT open tickets NAME.`, the sentence Proposed docs shows, and the tickets it labeled. On any other update it labels nothing.

#### Scenario: The update labels open tickets once

- **WHEN** `lunamill-deps` finishes an update pull request
- **THEN** it runs `lunamill ticket adopt --all-open --since-lock` with the base branch's `.lunamill/config.lock`, and when that labels tickets, puts in its comment, in the same comment as the files the sync changed, `Labeled COUNT open tickets NAME.`, the sentence Proposed docs shows, and the tickets it labeled. On any other update it labels nothing.
