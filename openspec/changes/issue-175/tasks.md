# Tasks

## 1. Schema and IDs

- [ ] 1.1 Add `draft` and `reopened` to `PR_STATES`, the optional `draft` flag, and `ci.run` to `packages/telemetry/src/schema.mts`. Tests in `tests/telemetry.test.ts` for lines 5 and 15, each seen failing first.
- [ ] 1.2 Move the ID module into `packages/telemetry/src/`, with `ticket.state`'s name unchanged: a test pins one known `ticket.state` ID from today's code. Tests for lines 4, 14, and 31.

## 2. Reading GitHub

- [ ] 2.1 The code host's reads of a pull request's history, the pull requests updated since a time, the workflow runs, and one attempt, in `src/code-host/github.mts`, tested in `tests/code-host-github.test.ts` against recorded answers, with a refused read failing (line 6). Mirror them in `tests/memory-code-host.ts`.
- [ ] 2.2 `readyMoves` and the board check in `src/tickets/github.mts`, tested in `tests/tickets-github.test.ts`.
- [ ] 2.3 Record one real pull request's answers as the fixture: opened as a draft, closed, reopened, CI failed and run again, merged. Put the answers and the events they must produce in `packages/telemetry/fixtures/`, which lunamill.ai's copy gets once its sync script copies the folder (9.1).

## 3. The read of a pull request

- [ ] 3.1 The module that turns those answers into `pr.state` and `ci.run` events. Tests for lines 1 to 3 and 10 to 13 in a new `tests/telemetry-pulls.test.ts`, and one that the fixture's answers give exactly the fixture's events.

## 4. The command

- [ ] 4.1 `lunamill telemetry report`, with `--pr` and `--days`, in place of `tickets`. Tests for lines 17 to 25, 29, and 30 to 33 in `tests/telemetry.test.ts` and `tests/cli.test.ts`.
- [ ] 4.2 `lunamill board ready-moves --out FILE`, tested in `tests/board.test.ts`.

## 5. The commands that send at once

- [ ] 5.1 `lunamill pr open`, `ready`, `wait-checks`, and `watch` call the read, and stop building `pr.state` and `ci.result`. Tests for lines 7, 8, and 16 in `tests/pr.test.ts` and `tests/pr-watch.test.ts`.
- [ ] 5.2 Publish calls the read after its wait for CI, and `recordRun` stops building `pr.state`. Tests for lines 9 and 48 to 50 in `tests/session-publish.test.ts`.
- [ ] 5.3 `lunamill ticket ready` reads the moves. Tests for line 35 in `tests/ticket.test.ts`.

## 6. The job

- [ ] 6.1 Change the board job and the report job in `.github/workflows/run-tickets.yml`, and add `actions: read` to the `tickets` job in `.github/workflows/run.yml`. Tests for lines 26, 27, 28, and 34 in `tests/workflows.test.ts`, which read the YAML of both files.
- [ ] 6.2 Run `lunamill-trace`, and fix what holds up.

## 7. Doctor

- [ ] 7.1 The telemetry key's line in `src/doctor.mts`. Tests for lines 36 to 38 beside doctor's other tests.

## 8. The model and the docs

- [ ] 8.1 Add the facts to `packages/telemetry/MODEL.md`. No page under `docs/` or `README.md` names `telemetry tickets` or lists doctor's lines today: search both again before the pull request, and change any that does by then. `src/commands-list.mts` holds the hidden command's usage line (line 25).

## 9. lunamill.ai

- [ ] 9.1 After Lunamill's pull request merges, make `scripts/sync-telemetry.sh` copy `fixtures` too, and run it. A test in `apps/api` for line 39.
- [ ] 9.2 The migration, `apply`, and the queries. Tests in `packages/db/tests` for lines 40 to 46, on PGlite, each seen failing first, and one that the fixture's events give the history the fixture names.
- [ ] 9.3 Raise `ROLLUPS_VERSION`. A test for line 47.

## 10. Verify

- [ ] 10.1 Map every Spec line to the test that exercises it, in each pull request's body, and write any that is missing.
- [ ] 10.2 Put `lunamill telemetry report`'s and `lunamill doctor`'s real output beside the transcripts in "Proposed docs", in the pull request.
- [ ] 10.3 Run `lunamill gate` in lunamill-ai/lunamill, and `npm run check` in lunamill-ai/lunamill.ai.
