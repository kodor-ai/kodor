## MODIFIED Requirements

### Requirement: What lunamill update prints last

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: What lunamill update prints last

- **WHEN** `lunamill update` ends
- **THEN** It ends `✓ Wrote N files. Commit them on a branch and open a pull request.`, adding ` and deleted M` after `files` when it deleted any; and `1 file` for one. With nothing to do it prints `✓ Nothing to update: lunamill is VERSION, the newest release`, then `.` with no preset, `, and NAME is at its newest commit.` with one, `, and both presets are at their newest commits.` with two, and `, and all N presets ...` with more. It exits 0. In Lunamill's own repository it moves presets only, and with no settings file it prints `.lunamill/config.yaml is missing. Run: lunamill init` and exits 1, unless the checkout has `.github/workflows/lunamill-poller.yml`, where it does what `org-poller` says.
