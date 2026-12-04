## MODIFIED Requirements

### Requirement: A new release reaches lunamill-poller.yml

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: A new release reaches lunamill-poller.yml

- **WHEN** `poller.yml` runs on its `0 1 * * *` schedule or by hand
- **THEN** On its `0 1 * * *` schedule and by hand, `poller.yml` runs `lunamill update --pull-requests`, which in a checkout with `.github/workflows/lunamill-poller.yml` and no `.lunamill/config.yaml` does only this: when that file names a release older than the newest, it opens one pull request that rewrites the version after `poller.yml@v`, with the branch, title, description, and `is still open` and `was closed` lines an update of Lunamill has today. `lunamill update` there prints `Lunamill OLD → NEW` and rewrites the file.

### Requirement: A repository that sets its own trigger

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: A repository that sets its own trigger

- **WHEN** `lunamill poller --once --preset FILE` comes to a repository with a ticket in the ready column
- **THEN** before that repository's pass it reads the repository's `.lunamill/config.yaml` on its default branch and, when the file sets no `builds.trigger` of its own, its `.lunamill/config.lock` there, whose settings in effect give the trigger from the presets it pins, with the choices where two disagree, else `manual`. When the trigger is a value other than `github-action`, it starts none of the repository's tickets and logs `OWNER/NAME: builds.trigger is VALUE there, so its tickets are left`, with no warning mark. A repository is polled, and gets today's comment when its build cannot start, when its settings file is missing or cannot be read, or when the file sets no trigger and its lock is missing, cannot be read, records no settings, or does not pin a preset the file lists.

## ADDED Requirements

### Requirement: The organization's poller reads the old layout

Lunamill SHALL behave as this line says: When `lunamill poller --once --preset FILE` reads a repository's own trigger and its default branch has no `.lunamill/config.yaml`, it reads `.claude/lunamill.yaml` and `.claude/lunamill.lock` there instead, and otherwise behaves as it does for `.lunamill/`.

#### Scenario: The organization's poller reads the old layout

- **WHEN** `lunamill poller --once --preset FILE` reads a repository's own trigger and its default branch has no `.lunamill/config.yaml`
- **THEN** It reads `.claude/lunamill.yaml` and `.claude/lunamill.lock` there instead, and otherwise behaves as it does for `.lunamill/`.
