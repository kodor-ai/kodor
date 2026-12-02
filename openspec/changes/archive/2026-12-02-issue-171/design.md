# Design

Build this after #175 has merged: its `lunamill telemetry report`, its shared ID module in `packages/telemetry/src/`, and its `packages/telemetry/fixtures/` folder are what lines 61 and 62, every ID below, and the shared fixture build on.

#### Where it goes

In lunamill-ai/lunamill:

- **`packages/telemetry/src/schema.mts`:** five types. `session.request`: `model`, the five token counts, optional `usd`, and `agent` (nullable text 80). `session.working` and `session.work`: `start`, an ISO time checked as `at` is, and not after `at`. `run.started`: `run` (text 80), `kind`, `name` (optional text 80), `source`, `parent` (nullable text 80). `run.ended`: `run`, `ended`. Remove `reviewer.run` and `review.round` from `TYPES` and `EventData`. `session.usage` and `session.active` stay. `SCHEMA_VERSION` stays 1: the server takes new types under the same version, as `ticket.state` did.
- **The shared ID module** #175 put in `packages/telemetry/src/`: the five names under "Contracts".
- **`src/lib/usage.mts`:** `requestsIn` already counts a request once by its request ID, from its last copy, and keys one without an ID `anonymous-N`. Give each request its own ID as line 4 says, its last entry's time, and whether an entry follows it. `sessionTranscripts` also returns each subagent's `.meta.json` beside its transcript.
- **`src/lib/active-time.mts`:** export the merged intervals `activeMs` sums, as stretches.
- **`src/lib/runs.mts`, new, Node built-ins only like `usage.mts`:** `runsIn(files, where)`, a pure function. `files` is each transcript's path, text, and, for an agent, its parsed `.meta.json`. `where` holds the repository's root, the names of Lunamill's own skills and agents, the repository's agent names, the marketplaces line 38 names, and the coding agent's bundled skills folder. It reads every entry of every file from the start and returns each run's start and each of its ends.
- **Where each value is read:** the `Skill` `tool_use` block's `id` and `input.skill`. The `isMeta` user entry starting `Base directory for this skill: PATH`, which gives the folder. The `<command-name>` user entry for a typed skill. `agent-ID.meta.json`'s `agentType`, `isBuiltIn`, and `toolUseId`. The `Bash` `tool_use` block's `input.command` and its `tool_result` text for lines 42 and 44. Lunamill's own names come from the package's `skills/` and `agents/` folders, as `lunamill sync` lists them.
- **`src/lib/clock.mts`:** `Clock` gains `pr`, `stage`, and `costFrom`, where its next cost note measures from, left out while that is its start. A clock file an older Lunamill wrote, with neither, reads as none of each.
- **A new module for the session's record,** in Lunamill's state folder, beside the queue `spoolDir` in `src/telemetry/settings.mts` names: one file for each session, holding its ID, its transcript's path, the repository's root, first seen, where its clock is, and the `id` of each event the app took. Its lock is a file made with the `wx` flag, removed when the closer is done, and taken over when it is older than 10 minutes.
- **`src/telemetry/record.mts`:** `recordUsage` becomes the send: the requests, the stretches, the runs, and the window it was handed, less what the record marks taken. `src/telemetry/send.mts` reads the answer's `rejected`, a list of `{ index, reason }` into the batch it posted, and marks every other event of the batch taken in its session's record. A send reads the `id` of every event waiting in the queue once, and adds none that is already there. The queue's file names and their order stay as they are.
- **`src/ticket.mts` and `src/pr.mts`:** `startClock` and `takeCost` as lines 13 to 15 say, each under the lock, and line 28's check before a note is taken.
- **`src/session-start.mts`:** makes the record. The hook's input, on standard input, is JSON with `transcript_path`, and the session's ID is that file's name without `.jsonl`. With no input it reads `CLAUDE_CODE_SESSION_ID` and finds the transcript as `sessionTranscripts` does.
- **`src/session-end.mts`, new,** listed in `src/commands-list.mts` as `session-start` is, and hidden: the command of line 24, with the sweep of line 25 in a module both it and the commands call.
- **`src/sync.mts`:** `factoryHooks` gains `SessionEnd`. Its command reads the hook's input, starts `lunamill session-end` with it in the background with its output thrown away, and exits 0. Where Lunamill is not installed it exits 0 and prints nothing.
- **`src/skill-end.mts`, new:** `lunamill skill end NAME`, a command in `src/commands-list.mts`, `reads: "machine"`, `hidden: true`, that prints `ended NAME` and does nothing else.
- **The cloud:** in `src/session-run.mts`, after the session ends, the Session job reads the requests and the runs from the transcripts it finds by the session's ID, and writes them, with when it started the agent, when it ended, and Claude Code's own totals for the run, to `clean/usage.json`, which Publish reads as `out/usage.json`, as it reads `out/cost.json`. `clean/cost.json` stays as it is, for the cost note. The start time is the clock's time just before `runSession` calls `d.agent`, read through a `now` added to `SessionDeps`, so a test sets it. `src/telemetry/publish.mts`'s `runEvents` builds the events of line 57 from `out/usage.json`, or line 58's from its `claude` totals when it holds no request, with every cache write as `cacheWrite5m`, as `costIn` falls back today. `src/session-publish.mts` prints lines 58 and 59, and on a failed send writes the events to a file a new step of `.github/workflows/session.yml` uploads.
- **`.github/workflows/session.yml`:** one step in the Publish job, `actions/upload-artifact` at the version the file's other steps use, with `if-no-files-found: ignore` and `retention-days: 14`, naming the artifact `lunamill-unsent-${{ inputs.kind }}`. It is edited where it is, since it has no source elsewhere.
- **`src/telemetry/`, the report command #175 built:** the code host lists the repository's artifacts of that name made in the window, and fetches each with `gh run download RUN --name NAME --dir DIR`, which the runner has. It needs the `actions: read` #175 gave the job.
- **`.github/workflows/usage-check.yml`, new, this repository's own:** `schedule` once a day and `workflow_dispatch`. It installs Claude Code with npm, as `session.yml`'s "Install Claude Code" step does, at `@latest` where that step names a version, runs `claude -p` with a one-line prompt and `--output-format json`, and runs a script under `scripts/` that reads the session's transcript with `requestsIn` and compares the sums with the answer's `modelUsage`, never its `usage` field, which leaves an agent's requests out. It signs in with the `CLAUDE_CODE_OAUTH_TOKEN` secret, as this repository's `lunamill.yml` does.
- **Lunamill's skills,** at their source in `skills/*/SKILL.md`, then `node bin/lunamill.js sync`:
  - each of the nine gets `lunamill skill end NAME && ` ahead of the last command it runs, a `lunamill` one or not, and ahead of the last command before each place it says to stop. Where it ends or stops with no command, the mark is a command of its own;
  - where one calls a plugin's skill (builder, refiner, mockups, prover, resolver), the step after the call puts `lunamill skill end PLUGIN && ` ahead of its first command, PLUGIN being the name `lunamill plugins ROLE` printed;
  - `lunamill-build` moves `lunamill pr cost PR`, which sits before `lunamill pr wait-checks PR` today, to right after `lunamill pr ready PR`, as `lunamill skill end lunamill-build && lunamill pr cost PR`. In each of the three cases where it leaves the pull request a draft for the owner, the same line runs there in place of `lunamill pr ready`. In the cloud the skill's text is the same, and line 51 ends the skill with the session.
- **This repository's own skills,** edited in place: `.claude/skills/dx-first/SKILL.md` (on `lunamill ticket edit` when it saves, and `lunamill ticket comment` when it posts a draft and waits) and `.claude/skills/ticket-order/SKILL.md` (on `node .claude/skills/ticket-order/order.mts` in step 4, and on its own at its two early stops).
- **`packages/telemetry/MODEL.md`:** the facts under "Facts this adds to the model", each with its source, and section 8's note on this ticket.
- **`packages/telemetry/fixtures/session/`,** beside #175's fixture: one recorded session that used a skill and an agent. `transcripts/` holds its `.jsonl` and its `subagents/` folder as Claude Code lays them out, `claude.json` is the answer `claude -p --output-format json` printed for it, with its `modelUsage`, and `events.json` is the events they must produce. Record it headless, in a scratch folder, so it holds nothing of anyone's. lunamill.ai's tests read `events.json` and `claude.json` as they read #175's fixture.
- **Docs:** `docs/reference/cli-internal.md`, a row each for `lunamill skill end NAME` and `lunamill session-end`, where `tests/cli.test.ts` and `tests/docs.test.ts` ask for one. #147 writes every other page.
- **OpenSpec:** `lunamill specs new 171`, then the capabilities of lunamill-ai/lunamill above. `telemetry-report` is the one #175 added.

In lunamill-ai/lunamill.ai, whose `specs` is `none`:

- **`packages/telemetry`:** synced with `scripts/sync-telemetry.sh` from Lunamill's merged pull request, never edited there.
- **`packages/db/migrations/`:** one migration with a table each for requests, working stretches, windows, and runs, with row-level security as the other tables have it. Each holds its rows as sent, not sums: line 70 needs placement worked out when it is read, not when an event arrives.
- **`packages/db/src/rollup.ts`:** `apply` keeps the five kinds, a `run.ended` only moving its run's end later, and `ROLLUPS_VERSION` goes up so every workspace is rebuilt. `priceOf` prices a request.
- **`packages/db/src/metrics.ts`:** `spendByWeek`, `activeByWeek`, `totals`, `costPerCompletedTicket`, `recentTickets`, and `ticketDetail` add the placed requests and working time to what `spend_daily`, `active_daily`, `ticket_stages`, and `pr_stages` hold. New queries give a session's not-placed usage and a stage's runs, for lunamill-ai/lunamill.ai#45.
- **`tests/telemetry-fixture.ts` and `packages/db/tests/db.test.ts`:** the shared fixture.

#### Contracts

- **IDs.** Each is a version 5 UUID of a name, in the namespace #175's module holds. AT is a time as `new Date(at).toISOString()` writes it.
  - `session.request`: `request:REQUEST`, where REQUEST is the entry's `requestId`, or `message:` and its `message.id`, or `entry:` and its `uuid`
  - `session.working`: `working:SESSION|START|AT`
  - `session.work`: `work:SESSION|START`
  - `run.started`: `run:RUN`
  - `run.ended`: `run.ended:RUN|AT`
- **`clean/usage.json`:** `{ started, ended, requests: [{ id, at, agent, model, ...tokens, usd? }], runs: [{ run, kind, name?, source, parent, at, ends: [{ at, ended }] }], claude: [{ model, input, cacheWrite, cacheRead, output, usd? }] }`. `claude` is the `modelUsage` of the session's last word: its `inputTokens`, `cacheCreationInputTokens`, `cacheReadInputTokens`, `outputTokens`, and `costUSD`. It is empty when the session left no last word, and then line 59 compares nothing.
- **The kept file:** the JSON list of the events Publish made, `id` included, in an artifact named `lunamill-unsent-KIND`.
- **The app's answer:** `{ accepted, duplicates, rejected }`, with `rejected` a list of `{ index, reason }`.
- **`lunamill skill end NAME`** prints `ended NAME`.

#### States

- A session's clock is none or running. A window is closed once, by the first closer to hold the lock.
- An event is unsent or taken. Only the app's answer moves it (line 27).
- A run is open or ended, and an ended run can gain a later end.

#### Edge cases

- A background agent outlives its parent skill: it keeps its `parent`, and its requests stay its own.
- A forked agent's transcript starts with copies of its parent's requests: line 3 keeps them the parent's.
- A forked session inherits skills that were open before it began. They started before first seen, so the fork sends neither their start nor an end, and its requests in them belong to no run.
- Two runs of one skill open at once: an end mark closes the innermost (line 43).
- Context compaction: skills come back as an `invoked_skills` attachment, not a `Skill` call, so no run starts again.
- A transcript line that isn't JSON is skipped. A `.meta.json` missing or unreadable: the agent's run is sent with `source` `personal` and no `name`, its `run` is `agent:` and the ID in its transcript's file name, and its requests name that.
- A marked skill whose end mark never runs, in a session that goes on to other work with no `lunamill ticket claim` or `refining` and no new run of the same skill, stays open until the session ends, and what the model starts next nests under it. Lunamill's own skills put an end mark at every stop, so this needs a stop path that misses one.
- With `telemetry.detail: stages`, a run's events are dropped and so never marked taken: each send makes them again, and `emit` drops them again.
- `runsIn` throws: no run event is sent, the requests, the working time, and the window still are, each with `agent` as read, and the reason is kept as `notRecorded` for `lunamill telemetry status`.
- A swept session that was only idle goes on: its next window starts at the entry the sweep closed at, and a skill the sweep ended gains a later end.
- A clock whose start is before first seen, in a session begun under an older Lunamill: the cost note measures from the clock's start, and the window sent starts at first seen (line 16).
- The app is down when `session-end` runs: its events wait in the queue, unmarked, and the next send or `lunamill telemetry flush` sends them. The queue's 30 days and 10 MB still apply, and what they drop is made again from the transcript while it lasts.
- The hook's command must not wait for `lunamill session-end`: Claude Code cut a 4-second hook off about 2 seconds in.

#### Risks and rollback

- **The transcript format is Claude Code's own,** not a documented contract, as `usage.mts` already says. The daily check fails within a day of a change, each cloud run compares, and line 28 says so on a machine.
- **Every dollar on the dashboard moves to the new events.** Line 76's test, on the recorded session, is the proof the two counts agree, and line 71 keeps the old totals counted.
- **A release before lunamill.ai is deployed.** The app rejects the new types. Nothing is lost: line 27 leaves them unmarked, and a later send makes them again.
- **One event for each request** is about 70 a session and 500 for the largest. The queue's batches already split by size.
- **Rollback:** revert Lunamill's pull request. A session's work after the revert is sent as totals again, and the app counts both.

#### Dependencies

- **Waits on #175,** recorded (Decision 27). #174, which this waited on, is closed.
- **Owner's steps, in order:** merge Lunamill's pull request, run "Usage check" once by hand, merge and deploy lunamill-ai/lunamill.ai's, release Lunamill with no session open (Decision 32).
- **#153** builds `telemetry.detail`, and checks it in `emit`. Either can be built first (line 53).
- **The process trace.** This adds a hook to every session, a step to every skill, and moves `lunamill pr cost` in `lunamill-build`, so `lunamill-trace` runs before the pull request is marked ready.
