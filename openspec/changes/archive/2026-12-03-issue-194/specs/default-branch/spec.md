## MODIFIED Requirements

### Requirement: From origin/HEAD

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: From origin/HEAD

- **WHEN** `lunamill default-branch` runs outside a workflow and `REMOTE/HEAD` is set
- **THEN** it prints the branch `REMOTE/HEAD` points to, without `REMOTE/`, and exits 0. REMOTE is the remote whose address is the repository the `repository` line of `.lunamill/config.yaml` names, whatever that remote is called and whether its address is an SSH or an HTTPS one, and `origin` where two remotes have that repository's address and one of them is `origin`. Where no remote has that repository's address, REMOTE is `origin` when the address of `origin` names no repository on a code host Lunamill supports, as an SSH host alias such as `git@github-work:acme/web.git` or a proxy's address does not; an `origin` whose address names another repository, or no `origin`, stops the command with the line `init-repository` gives for no such remote. In a checkout with no `.lunamill/config.yaml`, REMOTE is `origin`.

### Requirement: The guard cannot tell

Lunamill SHALL behave as this line says: When the commit guard cannot tell the default branch in a checkout that has `.lunamill/config.yaml`, it blocks the git command with the line `lunamill default-branch` fails with there: the message of "Nobody answers", or the line `init-repository` gives for no such remote.

#### Scenario: The guard cannot tell

- **WHEN** the commit guard cannot tell the default branch in a checkout that has `.lunamill/config.yaml`
- **THEN** it blocks the git command with the line `lunamill default-branch` fails with there: the message of "Nobody answers", or the line `init-repository` gives for no such remote.

### Requirement: No origin remote

Lunamill SHALL behave as this line says: When the checkout has no `.lunamill/config.yaml` and no `origin` remote, `lunamill default-branch` prints the branch `git config init.defaultBranch` names, or `main` when that is not set, and exits 0.

#### Scenario: No origin remote

- **WHEN** the checkout has no `.lunamill/config.yaml` and no `origin` remote
- **THEN** `lunamill default-branch` prints the branch `git config init.defaultBranch` names, or `main` when that is not set, and exits 0.

### Requirement: A checkout without settings

Lunamill SHALL behave as this line says: When a session runs a git command in a checkout that has no `.lunamill/config.yaml`, the commit guard takes the default branch from `origin/HEAD` alone, asks no code host, and lets the command through when `origin/HEAD` is not set.

#### Scenario: A checkout without settings

- **WHEN** a session runs a git command in a checkout that has no `.lunamill/config.yaml`
- **THEN** the commit guard takes the default branch from `origin/HEAD` alone, asks no code host, and lets the command through when `origin/HEAD` is not set.
