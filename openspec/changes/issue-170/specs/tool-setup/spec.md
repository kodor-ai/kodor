## MODIFIED Requirements

### Requirement: Choosing among tools

Lunamill SHALL behave as this line says: When more than one ticket system or runner is available, `init` asks which, after `Found` and the presets it follows, with the one the settings name chosen by default, and writes its name to `tickets.type` or `cloud.runner`. It asks nothing for one a preset names. With one available, it asks nothing and names it under `Found`, as today, where a run that chooses presets has no `Tickets` row.

#### Scenario: Choosing among tools

- **WHEN** more than one ticket system or runner is available
- **THEN** `init` asks which, after `Found` and the presets it follows, with the one the settings name chosen by default, and writes its name to `tickets.type` or `cloud.runner`. It asks nothing for one a preset names. With one available, it asks nothing and names it under `Found`, as today, where a run that chooses presets has no `Tickets` row.

### Requirement: The names of tools

Lunamill SHALL behave as this line says: When `lunamill config check` reads `tickets.type`, `code-host.type`, or `cloud.runner`, it accepts exactly the names of that kind's available tools, and refuses any other with today's message, naming those that are built.

#### Scenario: The names of tools

- **WHEN** `lunamill config check` reads `tickets.type`, `code-host.type`, or `cloud.runner`
- **THEN** it accepts exactly the names of that kind's available tools, and refuses any other with today's message, naming those that are built.
