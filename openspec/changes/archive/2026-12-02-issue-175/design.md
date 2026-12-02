# Design

The first build is commit `bfcf893`, the tip of the owner's local branch `175` before this build replaced it. Read it for what "Proposed docs" lists under "What carries over", and start this build from the default branch, not from it.

#### Where it goes

In lunamill-ai/lunamill:

- `packages/telemetry/src/schema.mts`: `draft` and `reopened` in `PR_STATES`, an optional `draft` flag on `pr.state`, and the new `ci.run`. `SCHEMA_VERSION` stays 1.
- `packages/telemetry/src/`: a new module for the ID made from a fact, moved from branch `175`'s `src/telemetry/fact-id.mts` so lunamill.ai's copy has it. `src/telemetry/ticket-states.mts` makes `ticket.state`'s ID today, and uses the shared one after.
- `src/code-host/types.mts` and `src/code-host/github.mts`: a read of one pull request's history, a list of the pull requests updated since a time, a list of workflow runs, and one attempt of a run. Branch `175` has `draftHistory` and `closedPulls` to draw on. `tests/memory-code-host.ts` gains the same.
- `src/tickets/types.mts` and `src/tickets/github.mts`: `readyMoves`, as on branch `175`, and a check that the sign-in can read the board, as `lunamill board check` reads it.
- `src/telemetry/`: one module for the read of a pull request, and `lunamill telemetry report` in place of `tickets`, in `commands.mts` and `ticket-states.mts`. The hidden commands are listed in `src/commands-list.mts`.
- `src/pr.mts` (`open`, `ready`, `wait-checks`), `src/pr-watch.mts`, and `src/ticket.mts` (`ready`): each calls the read where it builds an event today. `wait-checks` sends on the two results it sends on today.
- `src/session-publish.mts` and `src/telemetry/publish.mts`: `recordRun` stops building `pr.state`, and `publish` runs the read after `settle`, or where `settle` would have run when there is a pull request and no pushed commit. `reviewCost` runs none.
- `src/board.mts`: `lunamill board ready-moves --out FILE`, as on branch `175`.
- `.github/workflows/run-tickets.yml`: the board job's "Read the moves to Ready" step and output, and the report job. It is edited where it is, since it has no source elsewhere.
- `.github/workflows/run.yml`: `actions: read` in the `tickets` job's `permissions`. A repository's `lunamill.yml` already grants it to `run.yml`.
- `src/doctor.mts`: the telemetry key's line, beside the secrets it already lists.
- `packages/telemetry/MODEL.md`: the facts under "Facts this adds to the model" in "Proposed docs", each with its source, and section 8's note on this ticket.
- `packages/telemetry/fixtures/`: the shared fixture, outside `src/` so it is not compiled into `dist`. Check with `npm run pack-check` that the published package leaves it out.
- OpenSpec: `lunamill specs new 175`, then the six capabilities of lunamill-ai/lunamill above.

In lunamill-ai/lunamill.ai, whose `specs` is `none`:

- `packages/telemetry`: synced with `scripts/sync-telemetry.sh` from Lunamill's merged pull request, never edited there. The script copies `src`, `package.json`, `tsconfig.json`, and `README.md` today: add `fixtures`.
- `packages/db/migrations/`: one migration with the tables for a pull request's states, CI runs, and Ready moves, with row-level security as the other tables have it.
- `packages/db/src/rollup.ts`: `apply` keeps the three kinds, and `ROLLUPS_VERSION` goes up so every workspace is rebuilt. Today it returns at `pr.state`.
- `packages/db/src/`: the queries of lines 41 to 46, run through `inWorkspace`.
- `tests/telemetry-fixture.ts` and the tests beside it: the shared fixture.

#### Contracts

- **IDs.** Each is a version 5 UUID of a name, in the namespace branch `175` uses. Keep `ticket.state`'s name as it is today, or every stored one is stored again.
  - `pr.state`: `pr:REPO#PR|STATE|AT`
  - `ci.run`: `ci.run:REPO|RUN|ATTEMPT`
  - `ticket.status` to `ready`: `ready:REPO#KEY|AT`, where REPO and KEY are the ticket's home, as `homeOf` in lunamill.ai's `packages/db/src/rollup.ts` reads it from the event's `repo` and `ticket`. Move `homeOf` into the shared ID module, so both sides make the ID from the event alone. Branch `175`'s `readyId` also took the ticket system's type, which no event carries: leave it out.
  - AT is the time as `new Date(at).toISOString()` writes it.
- **`ci.run` data:** `{ commit, workflow, start, result }`. `workflow` is GitHub's `workflow_id` as a string. RUN is the run's `id`, not its `run_number`.
- **`pr.state` data:** `{ state, draft? }`, with `draft` sent on `opened` only.
- **The handover in `run-tickets.yml`:** the board job's output `ready-moves`, the JSON `lunamill board ready-moves` writes, reaches the report job as `LUNAMILL_READY_MOVES`, and `needs.board.result` as `LUNAMILL_BOARD_SYNC`. The command takes the moves from there when `GITHUB_ACTIONS` is set.
- **The report job:** `permissions` of `contents: read`, `issues: read`, `pull-requests: read`, and `actions: read`. Its checkout has `ref: ${{ github.event.repository.default_branch }}`. Its `if` adds the `opened`, `reopened`, `ready_for_review`, and `converted_to_draft` actions to `closed`. `lunamill.yml` already starts a run on each.
- **GitHub's reads.** Pull requests through GraphQL: `repository.pullRequests` ordered by `UPDATED_AT`, and each one's `createdAt`, `isDraft`, `commits`, and `timelineItems` of `READY_FOR_REVIEW_EVENT`, `CONVERT_TO_DRAFT_EVENT`, `CLOSED_EVENT`, `REOPENED_EVENT`, and `MERGED_EVENT`. Workflow runs through REST: `actions/runs` with `event` and `created` for the window, or `branch` for one pull request, and `actions/runs/RUN/attempts/A` for each attempt before the newest.
- **The app's answer:** `{ accepted, duplicates, rejected }`. E in line 19 is `accepted`. Lunamill reads only `rejected` today.

#### States

- A pull request's states are a list ordered by time, not one current value. `opened` comes once, and `ready`, `draft`, `closed`, and `reopened` any number of times. `merged` is last.
- A CI attempt is sent only when its run's `status` is `completed`.

#### Edge cases

- A merge writes a "closed" entry at the same moment as its "merged" one (line 3).
- A pull request with more than 100 timeline entries of these kinds, or more than 30 commits, is read page by page.
- GitHub's list of a run's pull requests is often empty, so a run is matched by its `head_sha` to a pull request's commits. A commit on two pull requests gives its runs to whichever is read first: the ID has no pull request in it.
- Ten pull requests to a GraphQL request. Thirty in one request ran into GitHub's 10-second limit.
- A workflow's token has 1,000 GraphQL points and 1,000 REST requests an hour, shared with the repository's other jobs. The job's `timeout-minutes` is 10 today: raise it if the 07:00 read needs more on a large repository.
- GitHub deletes workflow runs after 90 days by default, so `--days 180` finds 90 days of CI.
- The read after `lunamill pr open` may come before GitHub shows the pull request. It sends what it reads, and the job sends the rest.
- A sign-in that can read the repository and not its secrets (line 38) is how most contributors run `lunamill doctor`.
- Publish sends twice: the run's usage before its wait for CI, as today, and the read's events after it.
- `LUNAMILL_READY_MOVES` set to `[]` is a board with no moves in 180 days, not a failed handover (line 32).
- Two events for one state, one from an older Lunamill with a random ID and its own clock, are both stored. Lines 40 and 46 keep the one whose ID its fact makes.

#### Risks and rollback

- **The read costs more than measured on a large repository.** It was measured with a person's sign-in on this one. First change: lower the 14 days in line 18.
- **A release before lunamill.ai is deployed.** The app rejects `ci.run` and the new states, and the job's line says how many. Nothing is lost: the next run after the deploy sends them again.
- **Rollback:** revert Lunamill's pull request. The app keeps what it stored, and nothing else reads it until lunamill-ai/lunamill.ai#45.

#### Dependencies

- **Owner's steps, in order:** merge Lunamill's pull request, merge and deploy lunamill-ai/lunamill.ai's, release Lunamill, then run `lunamill telemetry report --days 180` once in each repository that reports usage.
- **Waits on:** nothing.
- **Waited on by:** #181, recorded, and #171, recorded when #171 is refined.
- **The process trace.** This changes when a job of `run-tickets.yml` runs and what it may read, so `lunamill-trace` runs before the pull request is marked ready.
