## MODIFIED Requirements

### Requirement: The questions it asks

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: The questions it asks

- **WHEN** `lunamill init --org ADDRESS` asks its questions
- **THEN** It asks which board: a new one first, then each of ORG's Projects. When it will write the preset, because `lunamill-config` does not exist or holds no `lunamill-preset.yaml`, it then prints `Every repository that follows the preset names its branches this way, unless its own config says otherwise.` and `{user} is the developer's account in a build on their machine, and the app's name in a build in the cloud.`, and asks `How should a build name its branch? Use {ticket}, and {user} for the GitHub account:` with `{ticket}` as the answer Enter gives, after the questions about an existing board's columns and before what pays for sessions in the cloud. It asks what pays for sessions in the cloud, as the coding agent's own setup step does today. When `lunamill-config` will be private, it asks how often the poller reads the board, with today's intervals and 30 first.
