## MODIFIED Requirements

### Requirement: Valid rules values are accepted

Lunamill SHALL behave as this line says: When `.claude/lunamill.yaml` sets `rules.small-change-lines` or `pr-review.rounds` to a whole number above zero, `lunamill config check` accepts it.

#### Scenario: Valid rules values are accepted

- **WHEN** `.claude/lunamill.yaml` sets `rules.small-change-lines` or `pr-review.rounds` to a whole number above zero
- **THEN** `lunamill config check` accepts it.

## REMOVED Requirements

### Requirement: The review-rounds number reaches the rules and the review skill

**Reason**: The number is `pr-review.rounds` now.

**Migration**: `rules.review-rounds` moves to `pr-review.rounds`, which `lunamill config check` names.

## ADDED Requirements

### Requirement: The rounds number reaches the rules and the review skill

Lunamill SHALL behave as this line says: When `pr-review.rounds` is set, `lunamill sync` writes that number of rounds into `rules.md`'s review rule ("After two rounds") and into `lunamill-address-review`'s "Two rounds, then escalate" section ("at most two rounds", "the third review"), with the review after the last round numbered to match.

#### Scenario: The rounds number reaches the rules and the review skill

- **WHEN** `pr-review.rounds` is set
- **THEN** `lunamill sync` writes that number of rounds into `rules.md`'s review rule ("After two rounds") and into `lunamill-address-review`'s "Two rounds, then escalate" section ("at most two rounds", "the third review"), with the review after the last round numbered to match.

### Requirement: Rules holds one number

Lunamill SHALL behave as this line says: When `rules` is written, it takes `small-change-lines` alone.

#### Scenario: Rules holds one number

- **WHEN** `rules` is written
- **THEN** it takes `small-change-lines` alone.
