## MODIFIED Requirements

### Requirement: A field answer that can't be used

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: A field answer that can't be used

- **WHEN** the answer can't be used
- **THEN** Init does not stop: it prints `<label>'s answer could not be used: <reason>.`, with the reason worded as today, then `Choose where each of Lunamill's fields goes yourself.` It does not print `Run lunamill init again, or write tickets.fields in .lunamill/config.yaml yourself.` or `Nothing changed.`, and it does not ask the agent again.
