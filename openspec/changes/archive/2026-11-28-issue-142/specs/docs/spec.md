## MODIFIED Requirements

### Requirement: The builds page

Lunamill SHALL behave as this line says: When a reader opens `docs/cloud/builds-from-the-board.md`, "A scheduled poller" has no Planned mark and gives the cost per interval on a private repository and the 5 to 15 minute pickup, and `docs/cloud/hosting-the-poller.md` shows the image, its variables, and the optional one-line Dockerfile with the `.github/dependabot.yml` entry that keeps its version current.

#### Scenario: The builds page

- **WHEN** a reader opens `docs/cloud/builds-from-the-board.md`
- **THEN** "A scheduled poller" has no Planned mark and gives the cost per interval on a private repository and the 5 to 15 minute pickup, and `docs/cloud/hosting-the-poller.md` shows the image, its variables, and the optional one-line Dockerfile with the `.github/dependabot.yml` entry that keeps its version current.

### Requirement: The setup page's spec tool question

Lunamill SHALL behave as this line says: When a reader opens `docs/get-started/repository.md`, "Run `lunamill init`" shows the spec tool question and says init skips either question the settings or a preset answer.

#### Scenario: The setup page's spec tool question

- **WHEN** a reader opens `docs/get-started/repository.md`
- **THEN** "Run `lunamill init`" shows the spec tool question and says init skips either question the settings or a preset answer.

### Requirement: Label settings and the shortest file in the docs

Lunamill SHALL behave as this line says: When the docs are read, the pages under `docs/reference/settings/` document `tickets.labels` and `code-host.labels`, and "The shortest file" shows `version`, `repository`, `code-host.branch-name`, and `commands.gate`, and, with a board, `tickets.board` and all six `tickets.columns`.

#### Scenario: Label settings and the shortest file in the docs

- **WHEN** the docs are read
- **THEN** The pages under `docs/reference/settings/` document `tickets.labels` and `code-host.labels`, and "The shortest file" shows `version`, `repository`, `code-host.branch-name`, and `commands.gate`, and, with a board, `tickets.board` and all six `tickets.columns`.

### Requirement: The other pages and one install

Lunamill SHALL behave as this line says: When a reader opens the docs, no page tells a reader to install Lunamill in a repository or to run `npm ci` for it.

#### Scenario: The other pages and one install

- **WHEN** a reader opens the docs
- **THEN** No page tells a reader to install Lunamill in a repository or to run `npm ci` for it.

### Requirement: The other pages and the App

Lunamill SHALL behave as this line says: When a reader opens the docs, no page tells a reader to install Claude's GitHub App, or says a token from a GitHub App is not supported.

#### Scenario: The other pages and the App

- **WHEN** a reader opens the docs
- **THEN** No page tells a reader to install Claude's GitHub App, or says a token from a GitHub App is not supported.

### Requirement: The pages on a run in the cloud

Lunamill SHALL behave as this line says: When a reader opens the docs, `docs/security/cloud-runs.md` says what a run in the cloud is, its three jobs and what each holds, with a diagram of it.

#### Scenario: The pages on a run in the cloud

- **WHEN** a reader opens the docs
- **THEN** `docs/security/cloud-runs.md` says what a run in the cloud is, its three jobs and what each holds, with a diagram of it.

### Requirement: The docs on an organization's branch names

Lunamill SHALL behave as this line says: When this ships, `docs/get-started/organization.md` says that `lunamill init --org` asks how a build names its branch and that the preset holds the answer, and the `branch-name` entry in the pages under `docs/reference/settings/` says the same beside `lunamill init`.

#### Scenario: The docs on an organization's branch names

- **WHEN** this ships
- **THEN** `docs/get-started/organization.md` says that `lunamill init --org` asks how a build names its branch and that the preset holds the answer, and the `branch-name` entry in the pages under `docs/reference/settings/` says the same beside `lunamill init`.

### Requirement: The existing-repo page's ticket fields

Lunamill SHALL behave as this line says: When a reader opens "Your tickets already have fields" in `docs/workflow/board.md`, no page says init stops when it can't use the coding agent's answer about ticket fields.

#### Scenario: The existing-repo page's ticket fields

- **WHEN** a reader opens "Your tickets already have fields" in `docs/workflow/board.md`
- **THEN** No page says init stops when it can't use the coding agent's answer about ticket fields.

### Requirement: The existing-repo page's monorepo section

Lunamill SHALL behave as this line says: When the docs are read, `docs/get-started/monorepo.md` is the page for several packages in one repository, and its first sentence names them.

#### Scenario: The existing-repo page's monorepo section

- **WHEN** the docs are read
- **THEN** `docs/get-started/monorepo.md` is the page for several packages in one repository, and its first sentence names them.

### Requirement: The credentials policy docs

Lunamill SHALL behave as this line says: When the docs are read, the `approval-policies` entry under `docs/reference/settings/` says Lunamill adds one policy of its own, `credentials`, which `off: true` turns off, and `docs/reviews/credentials-policy.md` gives the widened rule's measured counts.

#### Scenario: The credentials policy docs

- **WHEN** the docs are read
- **THEN** The `approval-policies` entry under `docs/reference/settings/` says Lunamill adds one policy of its own, `credentials`, which `off: true` turns off, and `docs/reviews/credentials-policy.md` gives the widened rule's measured counts.

### Requirement: The example settings files

Lunamill SHALL behave as this line says: When the docs are read, every example settings file under `docs/` says `version: 1`.

#### Scenario: The example settings files

- **WHEN** the docs are read
- **THEN** Every example settings file under `docs/` says `version: 1`.

### Requirement: The updating and presets pages

Lunamill SHALL behave as this line says: When a reader opens `docs/concepts/writing-a-preset.md`, it names `code-host.branch-name` as a setting a preset can share.

#### Scenario: The updating and presets pages

- **WHEN** a reader opens `docs/concepts/writing-a-preset.md`
- **THEN** It names `code-host.branch-name` as a setting a preset can share.

### Requirement: The private npm docs

Lunamill SHALL behave as this line says: When this ships, `docs/integrations/private-npm.md` has the section "Private npm packages", and no page marks a private preset's workflows _Planned_.

#### Scenario: The private npm docs

- **WHEN** this ships
- **THEN** `docs/integrations/private-npm.md` has the section "Private npm packages", and no page marks a private preset's workflows _Planned_.

### Requirement: The configuration page's commands for some folders

Lunamill SHALL behave as this line says: When the docs are read, `docs/reference/cli.md` lists `lunamill coverage`, `lunamill relock`, and `lunamill build-setup`.

#### Scenario: The configuration page's commands for some folders

- **WHEN** the docs are read
- **THEN** `docs/reference/cli.md` lists `lunamill coverage`, `lunamill relock`, and `lunamill build-setup`.

## REMOVED Requirements

### Requirement: The updating page

**Reason**: It named the upgrade notes, which ticket 142 removes.

**Migration**: None.

### Requirement: The docs require every column

**Reason**: It asked a page to read as an earlier ticket's draft, which ticket 142 rewrites; the facts a user needs are kept, shorter.

**Migration**: None.

### Requirement: The configuration page's code-host

**Reason**: It asked a page to read as an earlier ticket's draft, which ticket 142 rewrites; the facts a user needs are kept, shorter. "Label settings and the shortest file in the docs" keeps what the shortest file holds.

**Migration**: None.

### Requirement: The configuration page's specs sections

**Reason**: It asked a page to read as an earlier ticket's draft, which ticket 142 rewrites; the facts a user needs are kept, shorter.

**Migration**: None.

### Requirement: The workflow page's spec section

**Reason**: It asked a page to read as an earlier ticket's draft, which ticket 142 rewrites; the facts a user needs are kept, shorter.

**Migration**: None.

### Requirement: The glossary's Spec entry

**Reason**: It asked a page to read as an earlier ticket's draft, which ticket 142 rewrites; the facts a user needs are kept, shorter.

**Migration**: None.

### Requirement: The presets and updating pages as drafted

**Reason**: It asked a page to read as an earlier ticket's draft, which ticket 142 rewrites; the facts a user needs are kept, shorter. It named the upgrade notes, which ticket 142 removes.

**Migration**: None.

### Requirement: The GitHub setup and credentials pages as drafted

**Reason**: It asked a page to read as an earlier ticket's draft, which ticket 142 rewrites; the facts a user needs are kept, shorter.

**Migration**: None.

### Requirement: The docs on tickets across repositories

**Reason**: It asked a page to read as an earlier ticket's draft, which ticket 142 rewrites; the facts a user needs are kept, shorter.

**Migration**: None.

### Requirement: The approval policies docs

**Reason**: It asked a page to read as an earlier ticket's draft, which ticket 142 rewrites; the facts a user needs are kept, shorter.

**Migration**: None.

### Requirement: The docs on the poller reading the settings

**Reason**: It asked a page to read as an earlier ticket's draft, which ticket 142 rewrites; the facts a user needs are kept, shorter. It named the upgrade notes, which ticket 142 removes.

**Migration**: None.

### Requirement: The README and Moving to Lunamill

**Reason**: It named the upgrade notes, which ticket 142 removes.

**Migration**: None.
