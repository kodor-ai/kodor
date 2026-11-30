# Design

## Where it goes

lunamill-ai/lunamill (read its `CLAUDE.md`; its specs are OpenSpec, started with `lunamill specs new 23` there):

- `packages/telemetry/src/schema.mts`: the `session.active` type, `{ ms: count() }`, and its `EventData` entry. `SCHEMA_VERSION` stays 1: no existing type changes.
- `src/lib/usage.mts`: `activeMs(texts: string[], since: string | null): number`, beside `requestsIn`, which already parses the same JSONL.
- `src/telemetry/record.mts`: `recordUsage` reads the transcripts once and emits `usageEvents(...)` plus one `session.active` when `activeMs > 0`. It takes `deps.read?: (path: string) => string`, defaulting to `readFileSync(path, "utf8")`, so a test can pass a reader that throws.
- `src/telemetry/publish.mts`: `runEvents` adds `session.active` when `cost.ms` is a positive integer.
- `src/session-jobs.mts`: `record` (the review run's Publish) calls `recordRun(d.dir, d.run, { pull: d.run.pull, opened: false, outcome })` after `postCost`, with outcome `"nothing"` when `env.CONCLUSION === "success"` and `"failed"` otherwise.
- `src/pr.mts`: `pr cost PR [--stage STAGE]`, checked against `STAGES`.
- The `lunamill-address-review` skill's source: `lunamill pr cost PR --stage answer`, then `lunamill sync`. This changes a skill, so run `lunamill-trace` before the pull request is marked ready.
- `packages/telemetry/README.md` stays as it is: it lists no event types.

## Contracts

- Event: `{ type: "session.active", repo, ticket, pr, stage, session, data: { ms: <integer ≥ 0> } }`, with the envelope filled as `emit` fills it for any event.
- Tables (all with `workspace_id uuid NOT NULL REFERENCES workspaces(id)`):
  - `active_daily (day date, stage text, repo text NOT NULL DEFAULT '', ms bigint NOT NULL DEFAULT 0)`, primary key `(workspace_id, day, stage, repo)`. `repo` is the event's repository, `''` when it has none. The day is `at` in UTC, as `spend_daily` does it.
  - `ticket_stages (repo text, ticket text, stage text, work_repo text NOT NULL DEFAULT '', ms bigint NOT NULL DEFAULT 0, usd numeric(14,6) NOT NULL DEFAULT 0, last_at timestamptz)`, primary key `(workspace_id, repo, ticket, stage, work_repo)`. `repo` and `ticket` are `homeOf`'s result; `work_repo` is the event's own repository, `''` when it has none.
  - `pr_stages (repo text, pr int, stage text, ms bigint NOT NULL DEFAULT 0, usd numeric(14,6) NOT NULL DEFAULT 0, last_at timestamptz)`, primary key `(workspace_id, repo, pr, stage)`.
  - `pr_stages.repo` is the event's repository, which is both the pull request's and the one the work ran in, so it needs no `work_repo`.
  - Every query this ticket adds sums across `repo` in `active_daily` and `work_repo` in `ticket_stages`.
  - `last_at` is `greatest` of the events' `at`. "Most recently worked" orders by a ticket's latest `last_at` across its own rows and those of its pull requests.
- `homeOf(repo, ticket)`: when `ticket` matches `^([\w.-]+/[\w.-]+)#([1-9]\d*)$`, returns `{ repo: $1, ticket: $2 }`, else `{ repo, ticket }`. `ticket_costs` and `ticket_stages` key on its result. In `pr_tickets`, `repo` stays the pull request's own repository and `pr` its number, and `ticket_repo` and `ticket` take `homeOf`'s result. `apply` writes `ticket_repo` on every upsert; the worker's rebuild fills it for existing rows.
- Rollups version: `platform_settings` row `rollups_version`, value a JSON number. `ROLLUPS_VERSION = 2` in `rollup.ts`. A missing row counts as 1.
- `rebuildIfStale(db, rebuildOne = rebuildWorkspace)`: runs in one `db.tx`, as the owner role. Its first statement is `SELECT pg_advisory_xact_lock(hashtext('lunamill.rollups'))`, then it reads `rollups_version` from `platform_settings`, which `lunamill_app` has no grant on, and returns if it is current (Spec 23). Otherwise, for each workspace from `rollup_workspaces()`, it runs `SET LOCAL ROLE lunamill_app` and sets the workspace as `inWorkspace` does, calls `rebuildOne(query, workspaceId)`, then `RESET ROLE`. Last it stores the version. `rebuild(db, ws)` stays as the public entry, calling `rebuildWorkspace(query, ws)` through `inWorkspace`. The `rebuildOne` parameter is the tests' seam for counting calls.
- `rebuildWorkspace(query, ws)` starts with `LOCK TABLE event_queue IN EXCLUSIVE MODE`. That holds back ingest's queue inserts and every claim until the transaction commits, so no event is applied twice or missed (Spec 24). It holds back ingest for every workspace while the rebuild runs, which today's volume makes seconds, and the API's 503 and the CLI's retry cover a longer one.
- Route: `/tickets/OWNER/NAME/KEY`, where `OWNER/NAME` matches the schema's repository pattern `^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$` and `KEY` matches `^[A-Za-z0-9_.-]{1,140}$`. Anything else is 404. The dashboard links with each part through `encodeURIComponent`.
- Ticket link: `https://github.com/${repo}/issues/${key}` only when `key` matches `^[1-9]\d*$`. Pull request link: `https://github.com/${prRepo}/pull/${pr}`, where `prRepo` is the `pr_tickets` row's repository.
- Duration format: under 60 000 ms `<1m`; under an hour `Nm`; otherwise `Hh MMm` (`2h 04m`). The axis is Spec 28's.
- Links that open a new tab: `target="_blank" rel="noopener noreferrer"`, with ` (opens in a new tab)` in a visually hidden span.

## States

- A ticket: worked, with rows in `ticket_stages` or in `pr_stages` through `pr_tickets`; merged once `merged_at` is set from a `pr.state` merged event, as today. A ticket with cost but no active time, from events sent before this change, shows `–` for its active time and its cost as usual.
- The rollups: current, or stale until the worker's first start after the deploy rebuilds them.
- The dashboard sections: empty (no rows) or filled.

## Edge cases

- A local session that refines and then builds one ticket sends two slices, `refine` then `build`, since each cost note restarts the clock.
- A slice whose transcript has no entries since `since` sends nothing.
- A transcript line that is not JSON, or has no `timestamp`, is skipped.
- Older transcripts have no `origin` on user entries: a user entry counts as a tool's result only when its `message.content` is an array of `tool_result` blocks only. Anything else is idle.
- To find a wait command, match the `tool_result`'s `tool_use_id` to the `tool_use` block of an earlier assistant entry with name `Bash`, and test its `input.command` with `/\blunamill pr (wait-checks|watch)\b|(^|[;&|]\s*)sleep\b/`. The command is read on the machine only; nothing but `ms` is sent.
- A permission prompt waiting on a person counts as active for up to 10 minutes, and a command run in the background counts as idle while it runs. Those are the rule's known limits (Decision 1).
- Transcript order: entries are sorted by `timestamp` within each file before gaps are taken. Real transcripts hold entries out of time order and many entry types between a tool's result and the next reply; the types other than `user` and `assistant` are dropped first (Spec 4).
- The same ticket built from a session in another repository, keyed `owner/name#N`, appears once in the Tickets table (Spec 19).
- A pull request with no ticket in any event has no ticket page and is not in the Tickets table. Its time still counts in the weekly chart.
- A Jira-style key (`FOO-123`) gets a page and no link.
- A path segment with `%2F` or `@` fails the patterns and answers 404. A segment of `..` passes the repository pattern and answers 404 for want of data; the dashboard shows such a ticket without a link, since a browser rewrites `..` in a link (Spec 30).

## Risks and rollback

- **Events dropped in a release gap.** A CLI released before lunamill.ai deploys sends `session.active` to an API that rejects it, and the spool drops it. The owner-only step below prevents it. The first thing to check if active time stays empty is the API's deployed schema.
- **The rebuild at the worker's start** runs every raw event through `apply` again. The volume today is small. If it takes too long, the worker logs it and finishes before applying new events. Nothing is lost, since the queue keeps them.
- **The old worker during the deploy** fails every pass from the migration on, since its queue function is gone, and logs it until App Platform replaces it. That is expected, and nothing is lost: the events wait in the queue.
- **Rollback:** revert the lunamill.ai pull request, and first run `ALTER FUNCTION pending_workspaces() RENAME TO queued_workspaces();` against the database, since the reverted worker calls the old name and its migration list no longer holds `002`. The new tables stay, unused, and `raw_events` keeps every `session.active` event for a later rebuild.

## Dependencies

- #21 has merged, so nothing blocks the build.
- lunamill-ai/lunamill's pull request merges before lunamill.ai's (the Repositories section).
- **Owner-only step:** don't release the CLI between the two merges. Release it after the lunamill.ai pull request has deployed.
- Cloud runs' events reach lunamill.ai only after lunamill-ai/lunamill#148 (Decision 12).
