# Design

## Where it goes

lunamill-ai/lunamill, at `d7894c5`:

- `packages/telemetry/src/schema.mts`: `"pr.ticket": {}` in `TYPES`, and
  `"pr.ticket": Record<string, never>` in `EventData`.
- `src/pr.mts`: `prEvent` and `case "cost"` send `ticket: null`. `case
"open"` reads `--ticket KEY`, checks it with the ticket system before
  `p.create`, then sends `pr.ticket` and `pr.state` `opened`, both naming
  the new number. A new `case "ticket"`: `p.get(N)` first, as `pr cost`
  does, then the ticket system's read of KEY, then `emit` with the
  `pr.ticket`, checking telemetry the way `telemetry flush` does
  (`src/telemetry/commands.mts`) so it can exit 1 rather than stay quiet.
  Add both to `USAGE`.
- `src/pr-watch.mts`: the `pr.state` it sends names `ticket: null`.
- `src/telemetry/record.mts`: remove `clockTicket`, which then has no
  caller. `readClock` stays; the reviewer-run hooks use it.
- `src/telemetry/publish.mts` `runEvents`: `ticket` is `run.ticket` only
  when `o.pull` is null; when `o.opened`, push a `pr.ticket` with
  `ticket: run.ticket` and `pr: o.pull` before `pr.state`.
- `src/handoff/requests.mts`, `RULES["pr open"]`: accept `--ticket`
  with a value and drop it from the argv Publish runs, a new flag kind
  beside `"file"`, `"title"`, and `"alone"`, since Publish states
  `run.ticket` itself (lines 11 and 13). `pr ticket` gets no rule,
  so `allow` refuses it (line 14).
- `skills/lunamill-build/SKILL.md`, step 6 and the `--draft` line near
  line 169: `lunamill pr open --title "..." --body-file pr-N.md --ticket
N`, with N the same key the skill passes to `lunamill ticket link N`;
  then `node bin/lunamill.js sync`. No trace: accepting an ignored flag
  and naming one in a command line change no trigger, runner, or timing.
- `docs/reference/cli-internal.md`: the `pr open` row gains `--ticket
KEY`; a new row, `lunamill pr ticket N KEY|--none`, "States which
  ticket N builds, or that it builds none, for app.lunamill.ai".
- `openspec`: `lunamill specs new 37`, the new `pr-ticket` spec, and in
  `publish` line 11 replacing "A run's usage sent from Publish" and lines
  12 to 14 added beside "What it may be asked", `lunamill specs finish 37`. The
  `telemetry-active-time` line about `pr cost` stays true as written: its
  `session.active` still names the same ticket as its `session.usage`,
  now null.

lunamill-ai/lunamill.ai, at `2cc060f`:

- `packages/telemetry`: `scripts/sync-telemetry.sh` from a checkout of
  lunamill-ai/lunamill's `main` once its pull request has merged. Never
  edited by hand.
- `packages/db/migrations/003_pr_links.sql`: on `pr_tickets`, `ticket`
  drops `NOT NULL`, and it gains `at timestamptz`, `event_id uuid`, and
  `stated boolean NOT NULL DEFAULT false`. Row-level security and grants
  are already on the table. Existing rows keep a null `at` until the
  version-3 rebuild, which empties `pr_tickets` (it is in `ROLLUPS`) and
  refills it, so no row with a null `at` survives startup.
- `packages/db/src/rollup.ts` `apply`:
  - Remove the block that upserts `pr_tickets` from any event with a
    ticket and a pull request.
  - `pr.ticket` with a repo and a pull request: upsert `pr_tickets` with
    `homeOf(repo, ticket)` (or both null for none), `at = e.at`,
    `event_id = e.id`, `stated = true`, updating only when the stored row
    is not stated or `(excluded.at, excluded.event_id) > (pr_tickets.at,
pr_tickets.event_id)`.
  - Any other event with a repo, a ticket, and a pull request: upsert with
    `stated = false`, updating only when the stored row is not stated and
    `(excluded.at, excluded.event_id) < (pr_tickets.at,
pr_tickets.event_id)`.
  - `session.usage`: a pull request wins over a ticket: `pr_costs` when
    `repo && e.pr !== null`, else `ticket_costs` when `home`.
    `addToStage` likewise: `pr_stages` first, else `ticket_stages`.
  - `pr.state` `merged`: write `pr_costs.merged_at` only; drop the
    `ticket_costs.merged_at` write. `metrics.ts`'s `merges` CTE already
    reaches a ticket through `links`.
  - `ROLLUPS_VERSION` 2 to 3, so `rebuildIfStale` replays every event.
- `packages/db/src/metrics.ts`: add `WHERE pt.ticket IS NOT NULL` to
  the `links` CTE, which has none today, or a pull request stated to
  none becomes a ticket with a null key in every per-ticket number; `ticketDetail`'s pull list is unchanged, since its equality on
  `ticket` already leaves null out. The header comment's "it counts as
  merged once any of them merged" stays true.
- Comments on `pr_tickets` and `pr_stages` in the migrations describe the
  old rule; the new migration's comment says the new one.

## Contracts

- Event: `type: "pr.ticket"`, `data: {}`, envelope `repo` the pull
  request's repository, `pr` its number, `ticket` the key
  `tickets.key(KEY)` returns for what was typed (`37`, `#37`,
  `owner/name#37`, or a Jira or Linear key, whatever `lunamill ticket
view` takes), checked by reading the ticket as `lunamill ticket view`
  does, or null,
  `stage` null, `id` a random UUID as `emit` makes, `at` when it was
  stated.
- Command: `lunamill pr ticket N KEY | --none`; `lunamill pr open
--ticket KEY`.

## States

A pull request's link is one of: none recorded; earliest-named (from an
event that names both, `stated = false`); stated to a ticket; stated to
none. Earliest-named moves only to an earlier earliest-named or to
stated. Stated moves only to a stated with a later `(at, id)`.

## Edge cases

- A `pr.ticket` with no repo or no pull request changes nothing.
- A statement that arrives before any other event of its pull request
  still links it; the cost arrives in `pr_costs` later and is read through
  the link.
- A foreign key, `owner/name#N`, links to that repository's ticket, by
  `homeOf`.
- `pr ticket` run twice with the same KEY: two events, the later wins,
  same result.
- An old CLI's events after the fix: they never touch a stated link, and
  their cost goes to the pull request (line 20).

## Risks and rollback

- Statements sent between the CLI's merge and the app's deploy are turned
  away ("Before it counts").
- A bug in `apply` leaves events queued, never lost; after a fix, raise
  `ROLLUPS_VERSION` again. Reverting the app's pull request and raising
  the version once more restores today's numbers, since no stored event
  changes.

## Dependencies

- lunamill-ai/lunamill.ai's part needs lunamill-ai/lunamill's merged, for
  the schema it copies.
- No open issue waits on this one, and this one waits on none (Decision
  11).
