## MODIFIED Requirements

### Requirement: A section that cannot be read

Lunamill SHALL behave as this line says: When a line of the section is not `- owner/name` with any `, after owner/name`, every command that reads the section prints `✗ #12's Repositories section: can't read "- acme web"`, with that line, and exits 1. `--set` doesn't read it: it replaces the section with the list it was given, as for a ticket with none.

#### Scenario: A section that cannot be read

- **WHEN** a line of the section is not `- owner/name` with any `, after owner/name`
- **THEN** every command that reads the section prints `✗ #12's Repositories section: can't read "- acme web"`, with that line, and exits 1. `--set` doesn't read it: it replaces the section with the list it was given, as for a ticket with none.

### Requirement: An edit keeps the section

Lunamill SHALL behave as this line says: When `lunamill ticket edit N --body-file` is given a body without the section and the ticket has one that can be read, the edited body keeps the ticket's section; a section that can't be read is dropped. From a cloud session, it keeps the ticket's whatever the body has, and adds none.

#### Scenario: An edit keeps the section

- **WHEN** `lunamill ticket edit N --body-file` is given a body without the section and the ticket has one that can be read
- **THEN** the edited body keeps the ticket's section; a section that can't be read is dropped. From a cloud session, it keeps the ticket's whatever the body has, and adds none.

## ADDED Requirements

### Requirement: A body whose section cannot be read

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: A body whose section cannot be read

- **WHEN** `lunamill ticket open --body-file FILE` or `lunamill ticket edit N --body-file FILE` is given a body whose own section has a line that "A section that cannot be read" refuses
- **THEN** it writes nothing, prints `✗ FILE's Repositories section: can't read "LINE". ## Repositories holds the list of repositories a ticket builds in, one "- owner/name" line each: give that section another heading.`, with FILE as it was given and the line it refused, and exits 1. A cloud session is refused the same way.
