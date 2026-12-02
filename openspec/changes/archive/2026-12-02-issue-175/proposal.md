# Proposal

From [lunamill-ai/lunamill#175](https://github.com/lunamill-ai/lunamill/issues/175).

### The problem

lunamill.ai can show what each stage of a ticket cost, but not when it
ran. Its timeline (lunamill-ai/lunamill.ai#45) draws each stage from its
start to its end, CI's waits between them, and the merge, and no event
Lunamill sends today carries most of those times:

- `session.usage` and `session.active` are stamped with when they were
  sent. The `since` they were measured from is known to the command
  (`recordUsage` in `src/telemetry/record.mts`) and not sent.
- `stage.started` is in the schema and never sent. Only `ticket.status`
  (`refining`, `claimed`) gives a stage a start, and only for the local
  stages.
- `ci.result` says whether CI passed, not how long it took.
- `pr.state` `merged` is sent only by a local `lunamill pr watch`, so a
  pull request nobody watches, such as one a cloud build opened, has no
  merge time.

### What to send

- The start of the window each `session.usage` and `session.active`
  measures.
- `stage.started`, for each stage, local and in the cloud.
- CI's duration on `ci.result`.
- A merge or close time for every pull request, whoever watched it. The
  "Report ticket states" job already runs when a pull request closes, and
  could send it.

**For the waits on the owner,** which lunamill-ai/lunamill.ai#47 shows
from a ticket's spec to its merge:

- `ticket.status` `ready` whenever a card moves to Ready, however it
  moved. Today only `lunamill ticket ready` sends it, so a card the
  owner drags on the board has no Ready time.
- When a pull request starts waiting on the owner, and when that wait
  ends. It waits on the owner for a review when a build leaves it a
  draft for the owner to mark ready, and for a merge once its checks
  pass and it does not merge itself. Today no event says either.

### Notes

- Split out of lunamill-ai/lunamill#171, which sends each skill's and
  agent's runs inside a stage. Neither waits on the other: a run carries
  its own start and end.
- lunamill-ai/lunamill.ai keeps a copy of `packages/telemetry`, synced by
  its `scripts/sync-telemetry.sh`, and its API rejects an event a copy
  doesn't allow. A machine drops what was rejected, so a new field or
  event type is synced and deployed there before the Lunamill release that
  sends it.

### Decisions

- **Track: `spec`.** Every repository that uses Lunamill sends these events, and the change is not small.
- **Cut again against the telemetry model (owner, 2026-12-02).** `packages/telemetry/MODEL.md` was approved after this ticket's first build stopped, and "Proposed docs" above is the design against it. The Spec and the builder's notes below replace the ones the first build worked from. Of "What to send" above, this ticket keeps the pull request's times, CI's times, and the moves to Ready.
- **The waits on the owner moved to #181 (owner, 2026-12-02),** with `lunamill pr leave-draft`. #181 waits on this ticket.
- **Window starts and stage starts moved to #171 (owner, 2026-12-02),** which sends what a session worked on, and from when to when.
- **The job runs only where the model's decision D1 allows (owner, 2026-12-02):** a pull request opened, reopened, marked ready, made a draft, or closed, the 07:00 UTC run, and by hand. No push, no review, and no other schedule starts it.
- **One way to send a fact.** Every sender reads GitHub's record and sends what it says, with an ID made from the fact. A command no longer builds an event from what it just did and its own clock (the model's rules R1, R2, and R3).
- **CI is one fact for each attempt of each workflow run,** the new `ci.run`. One result for a commit's CI had no single definition once a second workflow or a re-run existed. `ci.result` is no longer sent.
- **This ticket names both repositories (owner, 2026-12-02).** lunamill-ai/lunamill.ai keeps each pull request's history and CI runs, tested from the same recorded pull request as Lunamill's read, and lunamill-ai/lunamill.ai#45 draws them (rule R8).
- **`lunamill doctor` says when GitHub Actions has no telemetry key (owner, 2026-12-02).**
- **The board sync reads the moves to Ready (owner, during the first build).** A workflow's own token gets an empty list for a card's moves on an organization's board, with no error. So the board sync's job reads them with the board's token it already holds, and hands them to the report job. No job gets a token it does not have today.
- **Which ticket a pull request builds stays Lunamill's own statement,** `pr.ticket`, as the `pr-ticket` spec has it. A pull request opened by hand shows on no ticket's page until someone runs `lunamill pr ticket`.
- **`dx-first` was run:** "Proposed docs" above. Neither command it shows is in the docs: `lunamill telemetry report` is hidden, and `lunamill doctor`'s lines are listed on no page.
- **The order of merges and the release (owner's steps):** Lunamill's pull request merges first. lunamill-ai/lunamill.ai's then syncs the schema with its `scripts/sync-telemetry.sh`, builds the history, and is deployed. Only then does the owner release Lunamill, since an app that does not know `ci.run` rejects it.
- **Built on a person's machine.** It changes `.github/workflows/run-tickets.yml`, which a cloud session's commit may not.
- **Build order:** nothing open blocks this. #181 and #171 wait on it: #181 works its waits out from these events, and #171 sends a cloud run's unsent events with the command and the access to workflow runs this ticket adds.
