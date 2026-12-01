# Design

## Where it goes

lunamill-ai/lunamill:

- `src/tickets/types.mts`: a `TicketState` type,
  `{ key: Key; state: "open" | "completed" | "not planned"; at: string }`,
  and a `Tickets.states(o: { label: string; since: Date })` method: the
  state of each ticket with the label that closed at or after `since`, and
  of each open one that was reopened, with when that state began.
- `src/tickets/github.mts`: `states` pages through two GraphQL queries,
  in the style of `ISSUES_QUERY`, asking for nothing but what it needs:
  - closed issues with the label and `filterBy: {since}`, which GitHub
    filters by last update, a superset of those closed since; keep
    `closedAt >= since`. `stateReason` `COMPLETED` or null maps to
    `completed`, `NOT_PLANNED` and `DUPLICATE` to `not planned`, and `at`
    is `closedAt`.
  - open issues with the label whose `stateReason` is `REOPENED`, with
    `timelineItems(itemTypes: [REOPENED_EVENT], last: 1)`; `at` is that
    event's `createdAt`.
- `tests/memory-tickets.ts`: the in-memory adapter implements `states`.
- `packages/telemetry/src/schema.mts`: `ticket.state` in `TYPES` and
  `EventData`, `data: { state: oneOf(TICKET_STATES) }`, with
  `TICKET_STATES = ["open", "completed", "not planned"]` exported.
- `src/telemetry/commands.mts`: `case "tickets"`. With telemetry off or no
  key it prints Spec 5's line. Otherwise it opens the ticket system with
  `openTickets` (`src/tickets/index.mts`), reads `states` with the
  lunamill label's configured name (as `lunamill ticket open` resolves it
  with `labelOf`) and `since` 180 days before now, builds one event each,
  checks each with `validateEvent`, and sends them at once with
  `send(..., true)` and a 30-second budget, as `flush` does, through a
  `Spool` in a new temporary directory that it removes afterward, whether
  the send succeeded or not. It never uses the machine's own spool, so it
  neither leaves its events for a later command nor sends another
  command's. `send` (`src/telemetry/send.mts`) reads the 202 answer's
  `rejected` array and returns its length beside `events`; `flush` keeps
  its output.
- The ID: a UUIDv5 (SHA-1, RFC 9562) of
  `TYPE:HOME#KEY|STATE|AT`, with TYPE the settings' `tickets.type`
  (`github`), HOME the ticket's home repository (`Tickets.home`, empty for
  a system with none), and AT normalized with `toISOString()`. A small
  function over `node:crypto`; no new dependency. The namespace is a fixed
  UUID constant beside it.
- `src/commands-list.mts`: the `telemetry` entry's args become
  `status|show|flush|tickets`, still hidden.
- `.github/workflows/run-tickets.yml`: a `report` job, "Report ticket
  states", with `needs: [board]` and
  `if: !cancelled() && (...)` over the same events as the board job's,
  except `pull_request_target` only for `closed`, so it runs whether the
  board ran, was skipped, or failed. Permissions `contents: read`,
  `issues: read`. Steps: check out the default branch, set up Node, the
  `*install` step, then `lunamill telemetry tickets` with
  `LUNAMILL_TELEMETRY_TOKEN: ${{ secrets.telemetry-token }}` and
  `GH_TOKEN: ${{ github.token }}`. The file declares the
  `telemetry-token` secret, `required: false`.
- `.github/workflows/run.yml`: the Tickets job passes
  `telemetry-token: ${{ secrets.telemetry-token }}`. Its `if` is
  unchanged.
- `openspec/specs/telemetry-ticket-state/` through `lunamill specs new 36`
  and `lunamill specs finish 36`.

lunamill-ai/lunamill.ai:

- `packages/telemetry`: `scripts/sync-telemetry.sh` from lunamill-ai/lunamill
  once its pull request has merged. Never edited here.
- `packages/db/migrations/003_ticket_states.sql`: `ticket_states`
  (`workspace_id`, `repo`, `ticket`, `state`, `state_at timestamptz`,
  primary key on the first three), with row-level security and the
  `workspace_only` policy as 001 sets them, and the grants the other
  rollup tables have; drops `ticket_costs.merged_at` and
  `pr_costs.merged_at`.
- `packages/db/src/rollup.ts`: `apply` handles `ticket.state` with one
  upsert whose `DO UPDATE ... WHERE` keeps the stored row when it began
  later, or at the same time with a state of equal or higher rank (open 0,
  not planned 1, completed 2). The ticket's key goes through `homeOf`, as
  every other ticket event does. The `pr.state merged` branch goes.
  `ticket_states` joins `ROLLUPS`, and `ROLLUPS_VERSION` becomes 3.
- `packages/db/src/metrics.ts`: the `merges` CTE goes; the `tickets` CTE
  left joins `ticket_states` for `state` and `state_at`.
  `costPerMergedTicket` becomes `costPerCompletedTicket`, grouping by the
  week of `state_at` where `state = 'completed'`. `totals` counts
  `completed` and takes the median active time over the completed.
  `TicketRow` and `TicketDetail` carry `state` and `state_at` in place of
  `merged_at`, and `TicketDetail.pulls` drops `merged_at`. The header
  comment says a ticket is done when its ticket system says so.
- `apps/app/src/server.ts` and `apps/app/src/charts.ts`: the words in
  Spec 16 to 18 and 22, and the pull request list without dates.

## Contracts

- Event: `{ type: "ticket.state", at: STATE_BEGAN, repo: "owner/name",
ticket: "36", pr: null, stage: null, where: "cloud", data: { state } }`,
  schema version 1, unchanged.
- `ticket_states.state` holds exactly `open`, `completed`, or
  `not planned`.
- The job's environment: `LUNAMILL_TELEMETRY_TOKEN`, from the
  organization's or repository's secret of that name, which `lunamill.yml`
  already passes to `run.yml` as `telemetry-token`.

## States

A ticket in the app has no state, `open`, `completed`, or `not planned`.
Only a `ticket.state` event that began later, or at the same time with a
higher rank, moves it. With no state, or `open`, the dashboard shows "–"
and the page "Open".

## Edge cases

- A ticket closed, reopened, and closed again between two runs: only the
  last close is sent, which began latest, so it wins.
- A reopened ticket that stays open is sent every run with the same `at`,
  so the same ID: stored once.
- A ticket keyed `owner/name#N` in another repository's events rolls up
  under its home through `homeOf`; its state comes from its home
  repository's report.
- A ticket across repositories closes when its last pull request merges
  (`lunamill across`), which starts the home repository's board sync by
  hand, so the report runs then; the nightly run covers it otherwise.
- An issue the workflow's own token closes starts no run; the nightly run
  covers it.
- Over 180 days: a ticket that closed earlier is never re-sent, but its
  state already stored stays.

## Risks and rollback

- The job runs Lunamill's own code at the pinned version on
  `pull_request_target` and never checks out the pull request, so the
  telemetry token is not reachable from a pull request's code.
- If the rebuild or the new numbers go wrong, revert the app's pull
  request: the stored `ticket.state` events stay in `raw_events`, and the
  older app answers the CLI's later sends with them rejected (Spec 7),
  which the next deploy of the newer app picks up again.
- A refused send fails the job each run until fixed (Decision 10).

## Dependencies

- lunamill-ai/lunamill's pull request merges, and the owner tags a
  release, before lunamill.ai's pull request syncs the schema.
- After the release, the owner merges lunamill.ai's Lunamill update pull
  request, which moves its `run.yml` pin to the release with the new job.
  The two lunamill.ai pull requests can merge in either order: before the
  app knows `ticket.state`, it answers 202 with the events rejected, the
  job passes (Spec 7), and the next nightly run sends them again.
- No new secret: `LUNAMILL_TELEMETRY_TOKEN` is an organization secret
  available to every repository.
- #27 is blocked by this ticket (Decision 12). This ticket waits on none.
