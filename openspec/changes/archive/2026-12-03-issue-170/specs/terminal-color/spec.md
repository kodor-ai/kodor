## MODIFIED Requirements

### Requirement: Config explain dims its defaults

Lunamill SHALL behave as this line says: When `lunamill config explain` prints in color, a line whose mark is `# default` is dim from its first character to its last, a line that is only a comment, such as `# board: none (default)` or `# site: off`, is dim, a line whose mark names a preset has only its mark dim, and a line with no mark is not colored, even when its value is quoted text containing ` #`.

#### Scenario: Config explain dims its defaults

- **WHEN** `lunamill config explain` prints in color
- **THEN** a line whose mark is `# default` is dim from its first character to its last, a line that is only a comment, such as `# board: none (default)` or `# site: off`, is dim, a line whose mark names a preset has only its mark dim, and a line with no mark is not colored, even when its value is quoted text containing ` #`.
