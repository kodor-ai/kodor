# pr-review-setting Specification

## Purpose

Whether the automated review of a pull request runs, and how many of its rounds a session answers before what is left waits for the owner: `pr-review` in `.claude/lunamill.yaml`, as `true` or `false`, or as a block of `enabled` and `rounds`.

## Requirements

### Requirement: The one-line forms

Lunamill SHALL behave as this line says: When the settings have `pr-review: true` or `pr-review: false`, `true` is read as `enabled: true`, and `false` as `enabled: false`.

#### Scenario: The one-line forms

- **WHEN** the settings have `pr-review: true` or `pr-review: false`
- **THEN** `true` is read as `enabled: true`, and `false` as `enabled: false`.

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

### Requirement: Presets and pr-review

Lunamill SHALL behave as this line says: When a preset sets `pr-review: true` and the repository `pr-review: { rounds: 3 }`, the settings in effect have `enabled: true` and `rounds: 3`, and when the repository sets `pr-review: false`, the review is off.

#### Scenario: Presets and pr-review

- **WHEN** a preset sets `pr-review: true` and the repository `pr-review: { rounds: 3 }`
- **THEN** the settings in effect have `enabled: true` and `rounds: 3`, and when the repository sets `pr-review: false`, the review is off.

### Requirement: Config get of pr-review

Lunamill SHALL behave as this line says: When `lunamill config get` runs for `pr-review`, `pr-review.enabled`, or `pr-review.rounds`, `pr-review` prints `on` or `off`, `pr-review.enabled` prints `true` or `false`, and `pr-review.rounds` prints the number.

#### Scenario: Config get of pr-review

- **WHEN** `lunamill config get` runs for `pr-review`, `pr-review.enabled`, or `pr-review.rounds`
- **THEN** `pr-review` prints `on` or `off`, `pr-review.enabled` prints `true` or `false`, and `pr-review.rounds` prints the number.

### Requirement: Init and pr-review

Lunamill SHALL behave as this line says: When `lunamill init` turns the review on and no preset does, or turns it off, turning it on writes `pr-review: true` where no `pr-review` is written, and `enabled: true` into a written block, before its `rounds`; turning it off deletes `pr-review: true`, or `enabled: true` from a block, keeping `rounds`, and keeps a written `false`.

#### Scenario: Init and pr-review

- **WHEN** `lunamill init` turns the review on and no preset does, or turns it off
- **THEN** turning it on writes `pr-review: true` where no `pr-review` is written, and `enabled: true` into a written block, before its `rounds`; turning it off deletes `pr-review: true`, or `enabled: true` from a block, keeping `rounds`, and keeps a written `false`.
