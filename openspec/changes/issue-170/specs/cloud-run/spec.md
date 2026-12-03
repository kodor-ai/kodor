## MODIFIED Requirements

### Requirement: The sandbox

Lunamill SHALL behave as this line says: When the session's job starts the agent, `session` runs the agent only in its sandbox: required, with no way for a command to leave it, the credential's variable withheld from commands, hooks off, `/proc` and `/sys` unreadable to the file tools, only the hosts `cloud.allowed-hosts` and the npm registry, and writes only to the work copy, the folder to hand over, and the package cache. When the sandbox cannot start, the job fails and no session runs. Docker is stopped before it starts, and a file Git LFS holds stays its pointer.

#### Scenario: The sandbox

- **WHEN** the session's job starts the agent
- **THEN** `session` runs the agent only in its sandbox: required, with no way for a command to leave it, the credential's variable withheld from commands, hooks off, `/proc` and `/sys` unreadable to the file tools, only the hosts `cloud.allowed-hosts` and the npm registry, and writes only to the work copy, the folder to hand over, and the package cache. When the sandbox cannot start, the job fails and no session runs. Docker is stopped before it starts, and a file Git LFS holds stays its pointer.

### Requirement: Setup before the session

Lunamill SHALL behave as this line says: When the session's job prepares the repository, `commands.before-cloud-session` is the default branch's, and `lunamill before-cloud-session` runs it in its copy before any step holds a credential. The work copy's own dependencies are installed by the session, in the sandbox.

#### Scenario: Setup before the session

- **WHEN** the session's job prepares the repository
- **THEN** `commands.before-cloud-session` is the default branch's, and `lunamill before-cloud-session` runs it in its copy before any step holds a credential. The work copy's own dependencies are installed by the session, in the sandbox.
