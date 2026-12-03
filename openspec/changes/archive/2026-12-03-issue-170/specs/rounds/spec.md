## MODIFIED Requirements

### Requirement: The next answer

Lunamill SHALL behave as this line says: When CI failed, or the review asked for changes, When CI fails after Publish pushed, or the review asks for changes, Publish starts an answer run for that pull request when a build in the cloud opened it, up to `pr-review.rounds` reviews that asked for changes and four answers in all, counted from the runner's runs for that pull request. At the limit it comments what is open, and starts none.

#### Scenario: The next answer

- **WHEN** CI failed, or the review asked for changes
- **THEN** When CI fails after Publish pushed, or the review asks for changes, Publish starts an answer run for that pull request when a build in the cloud opened it, up to `pr-review.rounds` reviews that asked for changes and four answers in all, counted from the runner's runs for that pull request. At the limit it comments what is open, and starts none.
