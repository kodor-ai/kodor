## MODIFIED Requirements

### Requirement: A ticket system's value

`init` SHALL ask for a value the ticket system in use declares, unless the
settings or a preset give it, and write it under `tickets` in
`.lunamill/config.yaml`.

#### Scenario: A ticket system's value

- **WHEN** the ticket system in use declares a value it needs, such as a site address, and neither the settings nor a preset gives it
- **THEN** `init` asks for it after the parts are chosen and writes it under `tickets` in `.lunamill/config.yaml`. The plan's `settings` row names the settings file, `Write .lunamill/config.yaml`, with any other settings file it writes listed after it.

### Requirement: Left to do names the gate

Lunamill SHALL behave as this line says: When `commands.gate` is empty and `init`'s question for the gate was left empty, `init`'s "Left to do" includes `Add the commands that check a change, under commands.gate in .lunamill/config.yaml`.

#### Scenario: Left to do names the gate

- **WHEN** `commands.gate` is empty and `init`'s question for the gate was left empty
- **THEN** `init`'s "Left to do" includes `Add the commands that check a change, under commands.gate in .lunamill/config.yaml`.

### Requirement: Init writes the branch name

Lunamill SHALL behave as this line says: When the person answers, `lunamill init` writes a `code-host` block to `.lunamill/config.yaml` holding `type: github` and `branch-name:` with the answer in double quotes.

#### Scenario: Init writes the branch name

- **WHEN** the person answers
- **THEN** `lunamill init` writes a `code-host` block to `.lunamill/config.yaml` holding `type: github` and `branch-name:` with the answer in double quotes.

### Requirement: Init writes no spec tool

Lunamill SHALL behave as this line says: When the person chooses None, `lunamill init` writes `specs: none` to `.lunamill/config.yaml`.

#### Scenario: Init writes no spec tool

- **WHEN** the person chooses None
- **THEN** `lunamill init` writes `specs: none` to `.lunamill/config.yaml`.

### Requirement: Init writes OpenSpec

Lunamill SHALL behave as this line says: When the person chooses OpenSpec, `lunamill init` writes `specs: openspec` to `.lunamill/config.yaml`.

#### Scenario: Init writes OpenSpec

- **WHEN** the person chooses OpenSpec
- **THEN** `lunamill init` writes `specs: openspec` to `.lunamill/config.yaml`.

### Requirement: This machine's row

Lunamill SHALL behave as this line says: When `.lunamill/config.yaml` exists and the ticket system in use keeps a credential on the machine, `Found` has a `This machine` row reading `LABEL credential for SITE`, `no LABEL credential for SITE`, or `LABEL refused the credential for SITE`. It is the last row of `Found`, but for the tokens' `This machine` row, which follows it in a repository a person owns.

#### Scenario: This machine's row

- **WHEN** `.lunamill/config.yaml` exists and the ticket system in use keeps a credential on the machine
- **THEN** `Found` has a `This machine` row reading `LABEL credential for SITE`, `no LABEL credential for SITE`, or `LABEL refused the credential for SITE`. It is the last row of `Found`, but for the tokens' `This machine` row, which follows it in a repository a person owns.

### Requirement: A re-run names the settings file once

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: A re-run names the settings file once

- **WHEN** `lunamill init` runs where `.lunamill/config.yaml` has a value that is not valid
- **THEN** it prints the line `lunamill config check` prints, with the file named once, then `Fix it, then run init again.`, and exits 1. What lets init fill in a missing branch name or columns is unchanged.

### Requirement: A re-run on a file that is not YAML

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: A re-run on a file that is not YAML

- **WHEN** `.lunamill/config.yaml` is not YAML
- **THEN** `lunamill init` prints what `lunamill sync` prints for it, then `Fix it, then run init again.`, exits 1, and looks at nothing else first.

### Requirement: A re-run where a pinned preset is not valid

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: A re-run where a pinned preset is not valid

- **WHEN** a preset that `.lunamill/config.yaml` lists is pinned, and the preset or the settings combined with it are not valid
- **THEN** `lunamill init` prints the line `lunamill config check` prints, then `Fix it, then run init again.`, and exits 1. A preset that is listed and not pinned is handled as today.
