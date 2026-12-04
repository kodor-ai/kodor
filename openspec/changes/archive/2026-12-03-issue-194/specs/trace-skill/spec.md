## MODIFIED Requirements

### Requirement: The trace starts one fresh agent

Lunamill SHALL behave as this line says: When the skill runs on a branch, it starts one fresh agent, giving it only the branch, its base, and `.lunamill/change-types.md`, to trace each kind of change in that file through the rules, skills, and agents as the branch leaves them.

#### Scenario: The trace starts one fresh agent

- **WHEN** the skill runs on a branch
- **THEN** it starts one fresh agent, giving it only the branch, its base, and `.lunamill/change-types.md`, to trace each kind of change in that file through the rules, skills, and agents as the branch leaves them.

### Requirement: No change-types file

Lunamill SHALL behave as this line says: When `.lunamill/change-types.md` is missing, it starts no agent, says so, and shows the file's shape: a table of kinds, each with a real example.

#### Scenario: No change-types file

- **WHEN** `.lunamill/change-types.md` is missing
- **THEN** it starts no agent, says so, and shows the file's shape: a table of kinds, each with a real example.
