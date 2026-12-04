## MODIFIED Requirements

### Requirement: The order of the layers

Lunamill SHALL behave as this line says: When `.lunamill/config.yaml` lists `presets`, the settings in effect are Lunamill's defaults, then each preset in the order listed, then `.lunamill/config.yaml`, each applied on top of the ones before it.

#### Scenario: The order of the layers

- **WHEN** `.lunamill/config.yaml` lists `presets`
- **THEN** the settings in effect are Lunamill's defaults, then each preset in the order listed, then `.lunamill/config.yaml`, each applied on top of the ones before it.

### Requirement: A single value

Lunamill SHALL behave as this line says: When two layers set the same single value, the later one applies, unless `.lunamill/choices.yaml` names an earlier preset for that setting. A value set in `.lunamill/config.yaml` applies over every preset's.

#### Scenario: A single value

- **WHEN** two layers set the same single value
- **THEN** the later one applies, unless `.lunamill/choices.yaml` names an earlier preset for that setting. A value set in `.lunamill/config.yaml` applies over every preset's.

### Requirement: Leaving a plugin out

Lunamill SHALL behave as this line says: When `.lunamill/config.yaml` names a plugin with `off: true`, that plugin does not apply, and `lunamill plugins` does not list it.

#### Scenario: Leaving a plugin out

- **WHEN** `.lunamill/config.yaml` names a plugin with `off: true`
- **THEN** that plugin does not apply, and `lunamill plugins` does not list it.

### Requirement: Two presets ship the same file

Lunamill SHALL behave as this line says: When two presets ship an agent or a skill of the same name, the later preset's file is written, unless `.lunamill/choices.yaml` names the earlier one for that file's path.

#### Scenario: Two presets ship the same file

- **WHEN** two presets ship an agent or a skill of the same name
- **THEN** the later preset's file is written, unless `.lunamill/choices.yaml` names the earlier one for that file's path.

### Requirement: Off in a preset

Lunamill SHALL behave as this line says: When a preset writes `off: true` on a plugin, they print `NAME: KEY: off: only .lunamill/config.yaml can leave a plugin out`.

#### Scenario: Off in a preset

- **WHEN** a preset writes `off: true` on a plugin
- **THEN** they print `NAME: KEY: off: only .lunamill/config.yaml can leave a plugin out`.

### Requirement: An unknown key or version in a preset

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: An unknown key or version in a preset

- **WHEN** a preset has a key Lunamill doesn't know, in effect or as the first fault of the preset by itself
- **THEN** `lunamill sync` and `lunamill config check` print the message `lunamill config check` prints for the same fault in `.lunamill/config.yaml`, prefixed with `NAME: `. A preset with a `version` other than 2 is refused the same way when it is added or updated.

### Requirement: Off on a plugin no preset names

Lunamill SHALL behave as this line says: When `.lunamill/config.yaml` writes `off: true` on a plugin that no preset names, they print `KEY: NAME: off, but no preset names it`.

#### Scenario: Off on a plugin no preset names

- **WHEN** `.lunamill/config.yaml` writes `off: true` on a plugin that no preset names
- **THEN** they print `KEY: NAME: off, but no preset names it`.

### Requirement: Preset add shows a summary

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: Preset add shows a summary

- **WHEN** `lunamill preset add NAME` runs in a terminal
- **THEN** it downloads the newest commit of NAME's repository, then prints the summary of Proposed docs: changes grouped as `added`, `replaces the default`, `disagrees with PRESET`, and `replaced by your .lunamill/config.yaml`, then `writes PATH` for each agent and skill. It changes nothing else before `Apply? [y/N]` is answered `y`. A value the preset sets equal to the one in effect is not listed.

### Requirement: Preset add asks where presets disagree

Lunamill SHALL behave as this line says: When the summary has a value two presets set differently, `preset add` asks which to follow, as Proposed docs shows, and records the answer in `.lunamill/choices.yaml`.

#### Scenario: Preset add asks where presets disagree

- **WHEN** the summary has a value two presets set differently
- **THEN** `preset add` asks which to follow, as Proposed docs shows, and records the answer in `.lunamill/choices.yaml`.

### Requirement: Preset add asks about the repository's own value

Lunamill SHALL behave as this line says: When the summary has a value `.lunamill/config.yaml` sets, `preset add` asks `keep` or `drop`. `drop` deletes that key from `.lunamill/config.yaml`, and `keep` changes nothing.

#### Scenario: Preset add asks about the repository's own value

- **WHEN** the summary has a value `.lunamill/config.yaml` sets
- **THEN** `preset add` asks `keep` or `drop`. `drop` deletes that key from `.lunamill/config.yaml`, and `keep` changes nothing.

### Requirement: Preset add with yes

Lunamill SHALL behave as this line says: When `preset add` runs with `--yes`, it applies the summary without asking or recording a choice: where presets disagree the later applies, and `.lunamill/config.yaml` keeps its own values.

#### Scenario: Preset add with yes

- **WHEN** `preset add` runs with `--yes`
- **THEN** it applies the summary without asking or recording a choice: where presets disagree the later applies, and `.lunamill/config.yaml` keeps its own values.

### Requirement: Keeping a value on remove

Lunamill SHALL behave as this line says: When a value would go back to one the repository chose against and the answer is to keep the current one, `preset remove` writes that value into `.lunamill/config.yaml`.

#### Scenario: Keeping a value on remove

- **WHEN** a value would go back to one the repository chose against and the answer is to keep the current one
- **THEN** `preset remove` writes that value into `.lunamill/config.yaml`.

### Requirement: Preset remove declined, outside a terminal, dry run, or yes

Lunamill SHALL behave as this line says: When `preset remove` is answered no, run outside a terminal, or run with `--dry-run`, it behaves as lines 35, 36, and 38 say for `preset add`, with nothing changed on a no. With `--yes`, a value that goes back to one the repository chose against takes that value, and nothing is written into `.lunamill/config.yaml`.

#### Scenario: Preset remove declined, outside a terminal, dry run, or yes

- **WHEN** `preset remove` is answered no, run outside a terminal, or run with `--dry-run`
- **THEN** it behaves as lines 35, 36, and 38 say for `preset add`, with nothing changed on a no. With `--yes`, a value that goes back to one the repository chose against takes that value, and nothing is written into `.lunamill/config.yaml`.

### Requirement: The choices file

Lunamill SHALL behave as this line says: When `.lunamill/choices.yaml` holds a choice, the choice is one line, `SETTING: "PRESET"` for a setting or `PATH: "PRESET"` for a file, under the comment Proposed docs shows. The `preset` commands write the file, create it with its first choice, and delete it when its last choice goes.

#### Scenario: The choices file

- **WHEN** `.lunamill/choices.yaml` holds a choice
- **THEN** the choice is one line, `SETTING: "PRESET"` for a setting or `PATH: "PRESET"` for a file, under the comment Proposed docs shows. The `preset` commands write the file, create it with its first choice, and delete it when its last choice goes.

### Requirement: A preset's name

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: A preset's name

- **WHEN** `.lunamill/config.yaml` lists a name under `presets`
- **THEN** A name under `presets` is `OWNER/NAME` or `OWNER/NAME//FOLDER`, where OWNER may hold more `/`. A name that starts with `@` gets the line the draft shows under Q2, and any other shape `presets: "X" is not a preset's name. Write its repository, as OWNER/NAME or OWNER/NAME//FOLDER`.

### Requirement: What preset add prints when applied

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: What preset add prints when applied

- **WHEN** `Apply?` is answered `y`
- **THEN** On `y` it prints `✓ Added NAME to .lunamill/config.yaml, pinned at COMMIT in .lunamill/config.lock.`, then `✓ Wrote FILE.` for the choices file when a choice was made and for each agent and skill.

### Requirement: What preset remove prints

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: What preset remove prints

- **WHEN** `lunamill preset remove NAME` is applied
- **THEN** `lunamill preset remove NAME` reads only the repository's own files. It prints `✓ Removed NAME from .lunamill/config.yaml and .lunamill/config.lock.`, `✓ Removed N choices from .lunamill/choices.yaml.` when it dropped any, and `✓ Deleted FILE.` for each.

### Requirement: Preset check refuses a value that is not valid

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: Preset check refuses a value that is not valid

- **WHEN** a preset's file has a value `lunamill config check` would refuse in `.lunamill/config.yaml`
- **THEN** `lunamill preset check` prints it in the same words after the preset's file, as `FILE: KEY: MESSAGE`, and exits 1. A message with no `KEY: `, such as `builds.poll-minutes needs builds.trigger: github-action`, follows `FILE: ` as it is.

### Requirement: A preset's file that is not YAML

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: A preset's file that is not YAML

- **WHEN** a preset's file is not YAML
- **THEN** `lunamill preset check` and the poller print `FILE: ` and the words `lunamill sync` prints for `.lunamill/config.yaml`, its hint to quote a value included, and `lunamill preset add` prints them after `NAME: `. Each exits 1.

### Requirement: A preset and a repository valid alone and not together

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: A preset and a repository valid alone and not together

- **WHEN** `.lunamill/config.yaml` and a preset are each valid alone and not together, such as a preset that lists `lunamill-ui-reviewer` in a repository with no `site`
- **THEN** `lunamill config check` fails as today.

### Requirement: The same preset for different folders

Lunamill SHALL behave as this line says: When the same preset is listed twice with different `in`, or once with `in` and once without, both apply, sharing its one pin in `.lunamill/config.lock`.

#### Scenario: The same preset for different folders

- **WHEN** When the same preset is listed twice with different `in`
- **THEN** or once with `in` and once without, both apply, sharing its one pin in `.lunamill/config.lock`.

### Requirement: A preset's approval policies are copied

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: A preset's approval policies are copied

- **WHEN** a preset has `approval-policies/NAME/` beside `lunamill-preset.yaml`
- **THEN** `lunamill sync` copies it to `.lunamill/approval-policies/NAME/`, as it copies `agents/`.

### Requirement: The summary's heading

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: The summary's heading

- **WHEN** `lunamill preset add` prints its summary
- **THEN** Its summary is headed `NAME at COMMIT, from MONTH DAY, would change this config here:`, from the commit's committer date in UTC, as `November 20`, or `November 20, 2025` when it is not this year.
