# Tasks

## 1. The schema and the IDs

- [x] 1.1 Add the five types to `packages/telemetry/src/schema.mts` and remove `reviewer.run` and `review.round`. Tests in `tests/telemetry.test.ts` for lines 6, 10, 20, and 52, each seen failing first.
- [x] 1.2 The five IDs in the shared module. Tests for lines 4, 9, 17, 34, and 35.

## 2. Reading a session

- [x] 2.1 `requestsIn` gives each request its ID, its time, its agent, and whether an entry follows it. Tests in `tests/usage.test.ts` for lines 1 to 3 and 5, a forked agent's copied requests included.
- [x] 2.2 The stretches from `src/lib/active-time.mts`. Tests for line 8 beside the active-time tests.
- [x] 2.3 `src/lib/runs.mts` with `runsIn`, tested in a new `tests/runs.test.ts` on transcripts built in the test. Starts: lines 30 to 33. Sources: lines 36 to 40, a worktree's repository included. Ends: lines 41 to 45 and 48 to 50, the `grep` of line 42 included. Parents: lines 46 and 47, a background agent outliving its skill included.
- [ ] 2.4 Record the fixture session into `packages/telemetry/fixtures/`, with the events it must produce, and a test that the transcripts give exactly those events.

## 3. The record, the clock, and the windows

- [ ] 3.1 The record and its lock, and `lunamill session-start` making it. Tests for lines 21 and 22.
- [ ] 3.2 The clock's new fields, and `claim`, `refining`, and the cost-note commands closing windows. Tests in `tests/ticket.test.ts` and `tests/pr.test.ts` for lines 12 to 17, 19, and 63.
- [ ] 3.3 Line 28, tested on a transcript with `assistant` entries and no readable request.

## 4. Sending

- [ ] 4.1 The send, and the marking from the app's answer. Tests in `tests/telemetry.test.ts` with a stubbed `fetch`: one send holds the requests, the stretches, the window, and the runs (lines 1, 8, 16, and 29), nothing is read with telemetry off (line 7), a grown stretch is sent again (line 9), and an event the app rejected, and one the queue dropped, are made again, with none added twice (line 27).
- [ ] 4.2 `lunamill session-end` and the sweep. Tests for lines 18, 24 to 26, and 50 in a new `tests/session-end.test.ts`, under a temporary `HOME`.
- [ ] 4.3 The `SessionEnd` hook in `src/sync.mts`, then `node bin/lunamill.js sync`. A test for line 23 beside the tests of the other hooks.

## 5. `lunamill skill end`

- [ ] 5.1 The command, tested in `tests/commands.test.ts` through its output: lines 54 to 56.

## 6. The cloud

- [ ] 6.1 The Session job writes `clean/usage.json`, tested in `tests/session-run.test.ts` with a transcript laid out under a temporary `HOME`. Line 51.
- [ ] 6.2 Publish sends from it. Tests in `tests/session-publish.test.ts` for lines 11 and 57 to 60.
- [ ] 6.3 The upload step in `.github/workflows/session.yml`, with a test in `tests/workflows.test.ts` that reads the YAML (line 60).
- [ ] 6.4 The report command sends the kept files. Tests for lines 61 and 62 beside #175's tests of the command.

## 7. The check

- [ ] 7.1 `.github/workflows/usage-check.yml` and its script. A test that reads the YAML for lines 64 and 65, and a unit test of the script's comparison, seen failing on a count that differs. GitHub runs a workflow by hand only once it is on the default branch, so run the script on the builder's own machine against a fresh headless session, and put its output in the pull request. Its first run as a workflow is by hand after the merge.

## 8. The skills

- [ ] 8.1 End marks in `skills/*/SKILL.md`, and `lunamill-build`'s `pr cost` moved, then `node bin/lunamill.js sync`. A test reads each skill under `skills/` and fails when one has no `lunamill skill end` with its own name.
- [ ] 8.2 End marks in `.claude/skills/dx-first/SKILL.md` and `.claude/skills/ticket-order/SKILL.md`.
- [ ] 8.3 Line 53: a test that an event `emit` is stubbed to drop reaches neither the queue nor the file a cloud run keeps.

## 9. The model and the docs

- [ ] 9.1 Add the facts to `packages/telemetry/MODEL.md`. Add the rows `docs/reference/cli-internal.md` needs.
- [ ] 9.2 Run the `lunamill-trace` skill before the pull request is marked ready, and fix what holds up.

## 10. lunamill.ai

- [ ] 10.1 After Lunamill's pull request merges, run `scripts/sync-telemetry.sh`. A test in `apps/api` for line 66.
- [ ] 10.2 The migration, `apply`, and the placement. Tests in `packages/db/tests` for lines 67 to 70 and 72 to 74, on PGlite, each seen failing first, with a window that arrives after its requests.
- [ ] 10.3 The totals in `packages/db/src/metrics.ts`. Tests for line 71: each query gives the same number for a session sent as totals and the same session sent as requests.
- [ ] 10.4 Raise `ROLLUPS_VERSION`. Tests for lines 75 and 76, the second from the shared fixture.

## 11. Verify

- [ ] 11.1 Map every Spec line to the test that exercises it, in each pull request's body, and write any that is missing.
- [ ] 11.2 Put the real output of lines 28, 58, 59, 61, and 62 beside the transcripts in "Proposed docs", in the pull request.
- [ ] 11.3 Run `lunamill gate` in lunamill-ai/lunamill, and `npm run check` in lunamill-ai/lunamill.ai.
