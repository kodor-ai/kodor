## MODIFIED Requirements

### Requirement: The docs folders

Lunamill SHALL behave as this line says: When a reader lists `docs/`, it holds `developing.md` and the ten folders `get-started`, `workflow`, `concepts`, `reviews`, `cloud`, `security`, `integrations`, `maintain`, `reference`, and `about`, each holding the pages "The sections, in order" in ticket 142 names, and no other page.

#### Scenario: The docs folders

- **WHEN** a reader lists `docs/`
- **THEN** It holds `developing.md` and the ten folders `get-started`, `workflow`, `concepts`, `reviews`, `cloud`, `security`, `integrations`, `maintain`, `reference`, and `about`, each holding the pages "The sections, in order" in ticket 142 names, and no other page.

### Requirement: The titles

Lunamill SHALL behave as this line says: When a reader opens a page "The sections, in order" in ticket 142 names, its first heading is the title it gives there.

#### Scenario: The titles

- **WHEN** a reader opens a page "The sections, in order" in ticket 142 names
- **THEN** Its first heading is the title it gives there.

### Requirement: The README is short

Lunamill SHALL behave as this line says: When a reader opens `README.md`, it holds, in order, who Lunamill is for and what it does, the early-use warning, "Install" with how to tell it worked, "Next" with links to https://www.lunamill.ai, its quick start, and "Developing", and "License", in 200 to 300 words, as `wc -w` counts the whole file.

#### Scenario: The README is short

- **WHEN** a reader opens `README.md`
- **THEN** It holds, in order, who Lunamill is for and what it does, the early-use warning, "Install" with how to tell it worked, "Next" with links to https://www.lunamill.ai, its quick start, and "Developing", and "License", in 200 to 300 words, as `wc -w` counts the whole file.

### Requirement: A feature page ends on its tools

Lunamill SHALL behave as this line says: When a reader opens a page under `docs/reviews/` or `docs/cloud/`, or `docs/workflow/board.md` or `docs/concepts/specs.md`, and the feature depends on a page under `docs/integrations/`, its last heading is "On your tools", with one link to each such page.

#### Scenario: A feature page ends on its tools

- **WHEN** a reader opens a page under `docs/reviews/` or `docs/cloud/`, or `docs/workflow/board.md` or `docs/concepts/specs.md`, and the feature depends on a page under `docs/integrations/`
- **THEN** Its last heading is "On your tools", with one link to each such page.

### Requirement: The rules in the glossary

Lunamill SHALL behave as this line says: When a reader opens `docs/reference/glossary.md`, it has an entry for rules.

#### Scenario: The rules in the glossary

- **WHEN** a reader opens `docs/reference/glossary.md`
- **THEN** It has an entry for rules.

### Requirement: The rules for a page

Lunamill SHALL behave as this line says: When a reader opens `.claude/skills/docs-writing/SKILL.md`, it holds rules 2 and 5 of "Rules that keep it tidy" in ticket 125, with the rest of the rules for a page.

#### Scenario: The rules for a page

- **WHEN** a reader opens `.claude/skills/docs-writing/SKILL.md`
- **THEN** It holds rules 2 and 5 of "Rules that keep it tidy" in ticket 125, with the rest of the rules for a page.

## ADDED Requirements

### Requirement: The workflow page

Lunamill SHALL behave as this line says: When a reader opens `docs/workflow/README.md`, it reads as "Proposed docs" shows it: a three-sentence opening, the diagram from "You write a ticket" to "You merge it", one paragraph on where a ticket is built, the table of what each step gives, and a closing paragraph on what waits for you.

#### Scenario: The workflow page

- **WHEN** a reader opens `docs/workflow/README.md`
- **THEN** It reads as "Proposed docs" shows it: a three-sentence opening, the diagram from "You write a ticket" to "You merge it", one paragraph on where a ticket is built, the table of what each step gives, and a closing paragraph on what waits for you.

### Requirement: The six states on Board

Lunamill SHALL behave as this line says: When a reader opens `docs/workflow/board.md`, "What you get" opens with "The six states", as "Proposed docs" shows it, and every link to the six states goes there.

#### Scenario: The six states on Board

- **WHEN** a reader opens `docs/workflow/board.md`
- **THEN** "What you get" opens with "The six states", as "Proposed docs" shows it, and every link to the six states goes there.

### Requirement: The Concepts overview

Lunamill SHALL behave as this line says: When a reader opens `docs/concepts/README.md`, "How Lunamill fits your repository", it says what the settings file is, what `lunamill sync` copies in, what the rules are and how a repository changes them, through the numbers under `rules` and its own `CLAUDE.md` under a heading such as "Small changes: this repository", and introduces plugins, presets, and specs, with no list of the section's pages.

#### Scenario: The Concepts overview

- **WHEN** a reader opens `docs/concepts/README.md`, "How Lunamill fits your repository"
- **THEN** It says what the settings file is, what `lunamill sync` copies in, what the rules are and how a repository changes them, through the numbers under `rules` and its own `CLAUDE.md` under a heading such as "Small changes: this repository", and introduces plugins, presets, and specs, with no list of the section's pages.

### Requirement: Your commands

Lunamill SHALL behave as this line says: When a reader opens `docs/get-started/commands.md`, "Your commands", it shows `gate` and `test-one` with a row for each of JavaScript, Python, Go, PHP, and Rust, and one line for each other key under `commands`, linking its settings entry.

#### Scenario: Your commands

- **WHEN** a reader opens `docs/get-started/commands.md`, "Your commands"
- **THEN** It shows `gate` and `test-one` with a row for each of JavaScript, Python, Go, PHP, and Rust, and one line for each other key under `commands`, linking its settings entry.

### Requirement: The limitations page

Lunamill SHALL behave as this line says: When a reader opens `docs/about/limitations.md`, it holds the 15 items "Limitations: 15 items, under three headings" lists, under the headings "Everywhere", "In the cloud", and "Website review", and nothing else.

#### Scenario: The limitations page

- **WHEN** a reader opens `docs/about/limitations.md`
- **THEN** It holds the 15 items "Limitations: 15 items, under three headings" lists, under the headings "Everywhere", "In the cloud", and "Website review", and nothing else.

### Requirement: The risks page

Lunamill SHALL behave as this line says: When a reader opens `docs/security/risks.md`, it holds the three parts "Risks that remain: three parts" lists, headed "In the cloud", "On your machine", and "Your repository's settings", and none of the five items it cuts.

#### Scenario: The risks page

- **WHEN** a reader opens `docs/security/risks.md`
- **THEN** It holds the three parts "Risks that remain: three parts" lists, headed "In the cloud", "On your machine", and "Your repository's settings", and none of the five items it cuts.

### Requirement: The maintain folder

Lunamill SHALL behave as this line says: When a reader lists `docs/maintain/`, it holds `updating.md`, `troubleshooting.md`, and `removing.md`.

#### Scenario: The maintain folder

- **WHEN** a reader lists `docs/maintain/`
- **THEN** It holds `updating.md`, `troubleshooting.md`, and `removing.md`.

### Requirement: A page's opening

Lunamill SHALL behave as this line says: When a page under `docs/` other than `docs/developing.md`, or `README.md`, opens with a paragraph of more than three sentences, or one that starts "For someone" or "For anyone", the docs tests fail and name the page.

#### Scenario: A page's opening

- **WHEN** a page under `docs/` other than `docs/developing.md`, or `README.md`, opens with a paragraph of more than three sentences, or one that starts "For someone" or "For anyone"
- **THEN** The docs tests fail and name the page.

### Requirement: A paragraph's length

Lunamill SHALL behave as this line says: When a paragraph on such a page, outside a list, a table, or a code block, has more than three sentences, the docs tests fail and name the page and the paragraph's first words.

#### Scenario: A paragraph's length

- **WHEN** a paragraph on such a page, outside a list, a table, or a code block, has more than three sentences
- **THEN** The docs tests fail and name the page and the paragraph's first words.

### Requirement: Diagrams follow the conventions

Lunamill SHALL behave as this line says: When a Mermaid block on such a page is anything but a `flowchart`; has a class other than `yours`, or `yours` on a box whose words don't start with "You"; has `style`, `linkStyle`, `subgraph`, or a diamond; or has a label that starts with anything but a capital letter or `/`, the docs tests fail and name the page and the line.

#### Scenario: Diagrams follow the conventions

- **WHEN** a Mermaid block on such a page is anything but a `flowchart`; has a class other than `yours`, or `yours` on a box whose words don't start with "You"; has `style`, `linkStyle`, `subgraph`, or a diamond; or has a label that starts with anything but a capital letter or `/`
- **THEN** The docs tests fail and name the page and the line.

### Requirement: How long the docs are

Lunamill SHALL behave as this line says: When the words outside fenced code blocks, across every page under `docs/` but `docs/developing.md`, pass 40,000, the docs tests fail with the count. Headings and tables count; today's count, the same way, is about 81,000.

#### Scenario: How long the docs are

- **WHEN** the words outside fenced code blocks, across every page under `docs/` but `docs/developing.md`, pass 40,000
- **THEN** The docs tests fail with the count. Headings and tables count; today's count, the same way, is about 81,000.

### Requirement: A heading with nothing under it

Lunamill SHALL behave as this line says: When a feature or integration page has nothing for one of its fixed headings, it leaves the heading out, and the headings it has keep their order.

#### Scenario: A heading with nothing under it

- **WHEN** a feature or integration page has nothing for one of its fixed headings
- **THEN** It leaves the heading out, and the headings it has keep their order.

## REMOVED Requirements

### Requirement: Nothing in today's docs is lost

**Reason**: Ticket 142 cuts pages and items on purpose, as its body lists.

**Migration**: None.

### Requirement: Upgrade notes

**Reason**: Ticket 142 removes the page: every note on it was software-factory's.

**Migration**: None.

### Requirement: Where the old overviews went

**Reason**: The Reviews overview is gone, and the workflow overview no longer lists pages.

**Migration**: None.

### Requirement: The Customize overview

**Reason**: Replaced by "The Concepts overview".

**Migration**: None.

### Requirement: The Reviews and approvals overview

**Reason**: Ticket 142 removes the page; its one unique part, the order the checks apply in, moved to Merge.

**Migration**: None.
