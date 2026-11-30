# Tasks

## 1. The workflow files

- [ ] 1.1 Add the `telemetry-token` line in `src/workflow-files.mts`. Test in `tests/workflow-files.test.ts`: `factoryWorkflow`'s output has the line after `claude-api-key`; `reviewWorkflow`'s output is unchanged. Lines 1 and 2.
- [ ] 1.2 Declare and pass it in `run.yml`, `run-default-branch.yml`, and `session.yml`. Test that reads the YAML, as `tests/release-workflow.test.ts` does, in `tests/workflows.test.ts`: which calls pass `telemetry-token`, and that `LUNAMILL_TELEMETRY_TOKEN` is in the `env` of exactly the two Publish steps and nowhere else in `session.yml`. Lines 3 and 4.
- [ ] 1.3 `node bin/lunamill.js sync`, and commit this repository's `lunamill.yml` with it.

## 2. The review's usage

- [ ] 2.1 Call `recordRun` from `record()` in `src/session-jobs.mts`. Test in `tests/session-jobs.test.ts` with a stubbed `recordRun`: it is called with `opened: false` and outcome `nothing` for a successful review and `failed` for a failed one, and `Usage not sent: ...` is printed when it returns a reason. Lines 6 and 8.
- [ ] 2.2 With `LUNAMILL_TELEMETRY_TOKEN` set to an empty string, `recordRun` sends nothing and writes no queue, in `tests/telemetry.test.ts` beside "a cloud run's events". Line 7.
- [ ] 2.3 A build's Publish with the key set sends usage, `pr.state`, and `stage.ended`, already covered by "a cloud run's events"; confirm it, or add the case it lacks. Line 5.
- [ ] 2.4 In `tests/session-publish.test.ts`, a Publish whose session asked for `pr open`, with a key in the environment and a stubbed `fetch`, sends exactly one `pr.state` `opened`, and it carries the run's ticket and stage. Line 9.

## 3. Verify

- [ ] 3.1 Map each Spec line, 1 to 9, to the test that exercises it, and write one for any line without.
- [ ] 3.2 Each new test seen failing first, by its red run or one mutation.
- [ ] 3.3 Run `lunamill-trace` on the change, and fix what holds up.

## 4. The gate

- [ ] 4.1 `lunamill gate` passes. There are no end-to-end specs in this repository.
