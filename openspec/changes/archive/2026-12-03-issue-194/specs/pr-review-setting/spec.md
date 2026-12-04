## MODIFIED Requirements

### Requirement: The block

Lunamill SHALL behave as this line says: When `pr-review` is a block, it takes `enabled`, `true` or `false` with `false` the default, and `rounds`, a whole number above zero with 2 the default. Any other value fails with `.lunamill/config.yaml: pr-review.KEY: ...`, as other keys' faults read.

#### Scenario: The block

- **WHEN** `pr-review` is a block
- **THEN** it takes `enabled`, `true` or `false` with `false` the default, and `rounds`, a whole number above zero with 2 the default. Any other value fails with `.lunamill/config.yaml: pr-review.KEY: ...`, as other keys' faults read.

### Requirement: An empty block

Lunamill SHALL behave as this line says: When `pr-review:` has nothing after it, or is `{}`, `lunamill config check` fails with `.lunamill/config.yaml: pr-review: must be true or false: write pr-review: true to turn the review on`.

#### Scenario: An empty block

- **WHEN** `pr-review:` has nothing after it, or is `{}`
- **THEN** `lunamill config check` fails with `.lunamill/config.yaml: pr-review: must be true or false: write pr-review: true to turn the review on`.
