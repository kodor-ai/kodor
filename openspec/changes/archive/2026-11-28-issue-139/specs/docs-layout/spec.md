## MODIFIED Requirements

### Requirement: The docs folders

Lunamill SHALL behave as this line says: When a reader lists `docs/`, it holds `developing.md` and the ten folders `get-started`, `workflow`, `customize`, `reviews`, `cloud`, `security`, `integrations`, `maintain`, `reference`, and `about`, one for each section of the docs site, each holding the pages "The sections, in order" in ticket 139 names, and no other page.

#### Scenario: The docs folders

- **WHEN** a reader lists `docs/`
- **THEN** It holds `developing.md` and the ten folders `get-started`, `workflow`, `customize`, `reviews`, `cloud`, `security`, `integrations`, `maintain`, `reference`, and `about`, one for each section of the docs site, each holding the pages "The sections, in order" in ticket 139 names, and no other page.

### Requirement: The quick start in an organization

Lunamill SHALL behave as this line says: When a reader opens `docs/get-started/quick-start.md`, its first lines say that nothing on the page changes when the repository belongs to an organization, and to ask an owner before turning on a feature that runs in the cloud, linking `docs/get-started/where-to-start.md`.

#### Scenario: The quick start in an organization

- **WHEN** a reader opens `docs/get-started/quick-start.md`
- **THEN** Its first lines say that nothing on the page changes when the repository belongs to an organization, and to ask an owner before turning on a feature that runs in the cloud, linking `docs/get-started/where-to-start.md`.

### Requirement: What each developer does next

Lunamill SHALL behave as this line says: When a reader opens `docs/get-started/organization.md`, it has a heading "What each developer does next".

#### Scenario: What each developer does next

- **WHEN** a reader opens `docs/get-started/organization.md`
- **THEN** It has a heading "What each developer does next".

### Requirement: A feature page ends on its tools

Lunamill SHALL behave as this line says: When a reader opens a page under `docs/reviews/` or `docs/cloud/` other than an overview, or `docs/workflow/board.md` or `docs/customize/specs.md`, its last heading is "On your tools", with one link to each page under `docs/integrations/` the feature depends on.

#### Scenario: A feature page ends on its tools

- **WHEN** a reader opens a page under `docs/reviews/` or `docs/cloud/` other than an overview, or `docs/workflow/board.md` or `docs/customize/specs.md`
- **THEN** Its last heading is "On your tools", with one link to each page under `docs/integrations/` the feature depends on.

## ADDED Requirements

### Requirement: Where the old overviews went

Lunamill SHALL behave as this line says: When a reader opens `docs/get-started/where-to-start.md`, "Where to start", it reads as `docs/setup/README.md` did, and each row of the old `docs/features/README.md` is on the overview of the section its page joined: `docs/workflow/README.md`, `docs/customize/README.md`, `docs/reviews/README.md`, or, for Builds in the cloud, a list of the section's pages near the top of `docs/cloud/cloud-builds.md`.

#### Scenario: Where the old overviews went

- **WHEN** a reader opens `docs/get-started/where-to-start.md`, "Where to start"
- **THEN** it reads as `docs/setup/README.md` did, and each row of the old `docs/features/README.md` is on the overview of the section its page joined: `docs/workflow/README.md`, `docs/customize/README.md`, `docs/reviews/README.md`, or, for Builds in the cloud, a list of the section's pages near the top of `docs/cloud/cloud-builds.md`.

### Requirement: The Customize overview

Lunamill SHALL behave as this line says: When a reader opens `docs/customize/README.md`, "How Lunamill fits your repository", it says what the settings file is, what `lunamill sync` copies in, what the rules are and how a repository changes them, through its own `CLAUDE.md` and the numbers under `rules`, introduces plugins, presets, and specs, and has one line for each page of the section.

#### Scenario: The Customize overview

- **WHEN** a reader opens `docs/customize/README.md`, "How Lunamill fits your repository"
- **THEN** it says what the settings file is, what `lunamill sync` copies in, what the rules are and how a repository changes them, through its own `CLAUDE.md` and the numbers under `rules`, introduces plugins, presets, and specs, and has one line for each page of the section.

### Requirement: The Reviews and approvals overview

Lunamill SHALL behave as this line says: When a reader opens `docs/reviews/README.md`, "What decides whether a PR merges", it says what the automated review and its verdict decide, what approval policies decide, with the credentials approval policy as the one Lunamill ships, what the merge policy decides, the order they apply in, and has one line for each page of the section.

#### Scenario: The Reviews and approvals overview

- **WHEN** a reader opens `docs/reviews/README.md`, "What decides whether a PR merges"
- **THEN** it says what the automated review and its verdict decide, what approval policies decide, with the credentials approval policy as the one Lunamill ships, what the merge policy decides, the order they apply in, and has one line for each page of the section.

### Requirement: The titles

Lunamill SHALL behave as this line says: When a reader opens a page "The sections, in order" in ticket 139 gives a title, its first heading is that title: named for the thing it covers, with "PR" in place of "pull request", and no colon and explanation after it.

#### Scenario: The titles

- **WHEN** a reader opens a page "The sections, in order" in ticket 139 gives a title
- **THEN** its first heading is that title: named for the thing it covers, with "PR" in place of "pull request", and no colon and explanation after it.

### Requirement: The rules in the glossary

Lunamill SHALL behave as this line says: When a reader opens `docs/reference/glossary.md`, it has an entry for rules, and "Presets" and "The rules Lunamill follows" open on their task and link the Customize overview for the idea.

#### Scenario: The rules in the glossary

- **WHEN** a reader opens `docs/reference/glossary.md`
- **THEN** it has an entry for rules, and "Presets" and "The rules Lunamill follows" open on their task and link the Customize overview for the idea.

## REMOVED Requirements

### Requirement: The three overview pages

**Reason**: `docs/setup/README.md` became `docs/get-started/where-to-start.md`, and `docs/features/README.md` is gone, its section split ("Where the old overviews went"). `docs/integrations/README.md` is unchanged.

**Migration**: None.
