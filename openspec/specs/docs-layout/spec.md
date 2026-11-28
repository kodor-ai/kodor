# docs-layout Specification

## Purpose

How the docs are laid out: the README as a router, ten sections under `docs/`, and what the new pages hold.

## Requirements

### Requirement: The docs folders

Lunamill SHALL behave as this line says: When a reader lists `docs/`, it holds `developing.md` and the ten folders `get-started`, `workflow`, `customize`, `reviews`, `cloud`, `security`, `integrations`, `maintain`, `reference`, and `about`, one for each section of the docs site, each holding the pages "The sections, in order" in ticket 139 names, and no other page.

#### Scenario: The docs folders

- **WHEN** a reader lists `docs/`
- **THEN** It holds `developing.md` and the ten folders `get-started`, `workflow`, `customize`, `reviews`, `cloud`, `security`, `integrations`, `maintain`, `reference`, and `about`, one for each section of the docs site, each holding the pages "The sections, in order" in ticket 139 names, and no other page.

### Requirement: Nothing in today's docs is lost

Lunamill SHALL behave as this line says: When a section of today's docs is looked for, its text is on the page "Where today's pages go" names, so no fact in today's docs is missing from the new pages.

#### Scenario: Nothing in today's docs is lost

- **WHEN** a section of today's docs is looked for
- **THEN** Its text is on the page "Where today's pages go" names, so no fact in today's docs is missing from the new pages.

### Requirement: How it works

Lunamill SHALL behave as this line says: When a reader opens `docs/get-started/how-it-works.md`, it holds one diagram of a ticket's path, the two steps that are the reader's, what runs on their machine and what in the cloud, and the kinds of tool Lunamill works through, in one screen.

#### Scenario: How it works

- **WHEN** a reader opens `docs/get-started/how-it-works.md`
- **THEN** It holds one diagram of a ticket's path, the two steps that are the reader's, what runs on their machine and what in the cloud, and the kinds of tool Lunamill works through, in one screen.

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

### Requirement: Troubleshooting

Lunamill SHALL behave as this line says: When a reader opens `docs/maintain/troubleshooting.md`, it starts with reading `lunamill doctor`, then has one heading per symptom in the reader's words, each linking to the page that owns the fix.

#### Scenario: Troubleshooting

- **WHEN** a reader opens `docs/maintain/troubleshooting.md`
- **THEN** It starts with reading `lunamill doctor`, then has one heading per symptom in the reader's words, each linking to the page that owns the fix.

### Requirement: Upgrade notes

Lunamill SHALL behave as this line says: When a reader opens `docs/maintain/upgrade-notes.md`, it holds the by-hand steps of each release, newest first, one heading per change, from "Moving to one install on your machine" to "Grouped checks" in today's `docs/updating.md`.

#### Scenario: Upgrade notes

- **WHEN** a reader opens `docs/maintain/upgrade-notes.md`
- **THEN** It holds the by-hand steps of each release, newest first, one heading per change, from "Moving to one install on your machine" to "Grouped checks" in today's `docs/updating.md`.

### Requirement: A setting links to its page

Lunamill SHALL behave as this line says: When a page first names a setting, it links to the setting's entry on its page under `docs/reference/settings/`, such as `reference/settings/tickets.md#ticketsfields`.

#### Scenario: A setting links to its page

- **WHEN** a page first names a setting
- **THEN** It links to the setting's entry on its page under `docs/reference/settings/`, such as `reference/settings/tickets.md#ticketsfields`.

### Requirement: The rules for a page

Lunamill SHALL behave as this line says: When a reader opens "A page a reader follows" in `docs/developing.md`, it holds rules 2 and 5 of "Rules that keep it tidy".

#### Scenario: The rules for a page

- **WHEN** a reader opens "A page a reader follows" in `docs/developing.md`
- **THEN** It holds rules 2 and 5 of "Rules that keep it tidy".

### Requirement: The README is short

Lunamill SHALL behave as this line says: When a reader opens `README.md`, it holds, in order, who Lunamill is for and what it does, the early-use warning, "Install" with how to tell it worked, "Next" with links to https://www.lunamill.ai, its quick start, "Moving to Lunamill", and "Developing", and "License", in 200 to 300 words, as `wc -w` counts the whole file.

#### Scenario: The README is short

- **WHEN** a reader opens `README.md`
- **THEN** it holds, in order, who Lunamill is for and what it does, the early-use warning, "Install" with how to tell it worked, "Next" with links to https://www.lunamill.ai, its quick start, "Moving to Lunamill", and "Developing", and "License", in 200 to 300 words, as `wc -w` counts the whole file.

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
