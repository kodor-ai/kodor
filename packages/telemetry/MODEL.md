# The telemetry model

**Draft for the owner's review, 2026-12-02. Nothing in it is built.**
Sections 1 to 4 say what is true today, each claim with where it comes
from. Section 5 proposes rules. Section 6 lists the decisions still open,
each with a recommendation, and section 7 the checks run for them.

A claim marked **doc** quotes the page linked under Sources. One marked
**live** was run on the date given. One marked **code** names the file. A
claim with none of the three does not belong here.

## 1. What telemetry is for

app.lunamill.ai answers four questions for a team:

1. **What did each ticket cost, and what in it cost the money?** By stage,
   skill, agent, and model (lunamill.ai#23, #45, #46).
2. **How long did agents work on it?**
3. **Is it done, and which pull requests built it?** (lunamill.ai#36, #37)
4. **Where did the time from spec to merge go?** Agents working, CI,
   waiting on the owner, and waiting to start (lunamill.ai#45, #47).

It has to hold whether a session runs on a person's machine or in the
cloud, for GitHub today and Jira later. An event holds IDs, numbers,
times, and the names of models, stages, skills, and agents. It never holds
code, diffs, prompts, transcripts, ticket or pull request text, file
paths, or branch names. With no key, nothing is read and nothing is sent.

## 2. The facts, and who holds each

Three parties keep a record. Every fact telemetry needs is in one of them.

### Claude Code holds what a session did

| Fact                                                  | Where it is recorded                                                                                         | Kept                 | Sent today                                                                         | Read by the app today |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | -------------------- | ---------------------------------------------------------------------------------- | --------------------- |
| Each model request: model, tokens by kind, cost, time | The session's transcripts; Claude Code's own telemetry export; a headless run's final result, as totals only | 30 days, transcripts | `session.usage`: totals for a window, when a cost-note command runs, or by Publish | Yes                   |
| Working time                                          | Worked out from the transcripts' entry times, by Lunamill's own rule; Claude Code's `active_time` counter    | 30 days              | `session.active`, with the same commands                                           | Yes                   |
| Which skill or agent made a request                   | The transcripts; the export's `skill.name` and `agent.name`                                                  | 30 days              | Not sent (#171)                                                                    | No                    |

### Lunamill holds what the work was for

| Fact                                                             | Where it is recorded                                                                            | Kept            | Sent today                                                | Read by the app today             |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | --------------- | --------------------------------------------------------- | --------------------------------- |
| Which ticket, pull request, and stage a session works, from when | The command that says so; the ticket's marker comments; the session's clock file on the machine | No stated limit | The envelope of every event; `ticket.status`; `pr.ticket` | The envelope and `pr.ticket`: yes |
| A cloud run's kind, start, and end                               | The Session job and Publish                                                                     | The run's logs  | `stage.ended`; its start is not sent                      | No                                |

### GitHub holds what happened to the ticket and the pull request

| Fact                                                | Where it is recorded                       | Kept                    | Sent today                                                 | Read by the app today |
| --------------------------------------------------- | ------------------------------------------ | ----------------------- | ---------------------------------------------------------- | --------------------- |
| A ticket closed or reopened                         | The issue                                  | No stated limit         | `ticket.state`, by a job that re-reads 180 days            | Yes                   |
| A pull request opened, ready, draft, merged, closed | The pull request and its timeline          | No stated limit         | `pr.state`, only when a session runs the command           | No: discarded         |
| Checks and statuses, with their times               | Check runs, workflow runs, commit statuses | 90 days by default (A7) | `ci.result`, only when a session waits on the checks       | No                    |
| A card's moves on the board                         | The issue's timeline, in GraphQL only      | No stated limit         | `ticket.status` `ready`, only from `lunamill ticket ready` | No                    |
| Reviews                                             | The pull request's reviews                 | No stated limit         | Not sent                                                   | No                    |

## 3. The constraints

### Sessions

- **S1. The transcript format is not a supported interface.** "The entry
  format is internal to Claude Code and changes between versions, so
  scripts that parse these files directly can break on any release."
  (**doc**, sessions) Every spend and working-time number Lunamill sends
  is read from those files (**code**, `src/lib/usage.mts`,
  `src/lib/active-time.mts`).
- **S2. Transcripts are deleted after 30 days by default** (**doc**, data
  usage).
- **S3. On a machine, Lunamill runs only when a session runs one of its
  commands.** Nothing of Lunamill's runs when a session just ends. Claude
  Code has hooks for it: `Stop` after each turn, though not after an
  interrupt, and `SessionEnd`, with 1.5 seconds to finish. Both get the
  session's ID and its transcript's path (**doc**, hooks). `SessionEnd`
  ran when a headless session, busy in a command, was stopped by SIGTERM,
  SIGINT, or SIGHUP, and did not run on SIGKILL. Only the SIGINT run
  printed a result (**live**, 2026-12-02). A cloud session runs with every
  hook off (**code**, `src/agent/claude-code-session.mts`).
- **S4. In the cloud, the session has no network and no key.** The
  Session job reads what it left, and Publish sends (**code**,
  `src/session-run.mts`, `src/telemetry/publish.mts`). A run stopped with
  SIGTERM "records no result" (**doc**, headless).
- **S5. Claude Code exports each request itself.** With its telemetry on,
  a headless run on Claude Code 2.1.310 sent one `api_request` event per
  request, with the request's ID, model, cost, and token counts, cache
  writes split into five-minute and one-hour kinds, and `skill.name` on
  the request a skill made. It also sent an `active_time` counter
  (**live**, 2026-12-02). Its limits:
  - An agent a repository defines is named `"custom"` (**live**,
    2026-12-02), and the docs say a third-party plugin's skill is named
    `"third-party"` (**doc**, monitoring). With `OTEL_LOG_TOOL_DETAILS=1`
    the agent's own name is sent, and so is each tool's input, such as a
    command or a file path (**live**, 2026-12-02).
  - It sends to an HTTP endpoint. The console exporter printed nothing in
    a headless run (**live**, 2026-12-02).
  - It carries account fields, and a prompt's text arrives as
    `<REDACTED>` (**live**, 2026-12-02). Whatever receives it forwards
    only what the schema lists.
  - It ran with a cloud session's own flags and settings, under the
    session ID Lunamill passes, with the sandbox itself left out: the
    machine it ran on has no bubblewrap. The sandbox confines the commands
    a session runs, not Claude Code's own process (**live**, 2026-12-02;
    **code**, `src/agent/claude-code-session.mts`). Whether a sandboxed
    command can reach the receiver, and so forge usage, is **not tried.**
- **S6. A headless run's own totals are estimates.** "`total_cost_usd`
  and `costUSD` fields are client-side estimates, not authoritative
  billing data." (**doc**, cost tracking)

### GitHub Actions, in the customer's repository

- **A1. No workflow starts when GitHub Actions' own checks finish.** "To
  prevent recursive workflows, this event does not trigger workflows if
  the check suite was created by GitHub Actions." (**doc**, workflow
  events)
- **A2. No workflow starts when a card moves.** `projects_v2_item` is not
  among the events that trigger workflows (**doc**, workflow events).
- **A3. The workflow's own token cannot see a board.** "`GITHUB_TOKEN` is
  scoped to the repository level and cannot access projects." (**doc**,
  automating projects) A workflow's token got no moves back for an issue
  on an organization's board, where an owner's token got both (**live**,
  2026-12-02).
- **A4. That token gets 1,000 requests an hour for the repository,**
  shared with every other job, the verdict and the merge policy among
  them (**doc**, rate limits).
- **A5. On a review, a checkout with no `ref` takes the pull request's
  code,** `refs/pull/N/merge` (**doc**, workflow events). A job that
  holds a key pins its checkout to the default branch.
- **A6. Every run is the customer's runner time, and every new trigger or
  job changes the workflow file in every repository** (**code**,
  `src/workflow-files.mts`, `.github/workflows/run.yml`).
- **A7. Checks, workflow runs, and commit statuses are deleted after 90
  days by default,** since 2026-10-01, and a repository may set less
  (**doc**, Actions settings). A fact read from them is read within that
  time or lost.

### GitHub Apps and webhooks

- **W1. An App can subscribe to pull requests, reviews, issues, check
  runs, check suites, and workflow runs** (**doc**, webhook events). It
  receives `check_suite` `completed` for a suite GitHub Actions created:
  in a scratch repository, 2 seconds after the suite finished (**live**,
  2026-12-02).
- **W2. Card moves on an organization's board reach an App, in public
  preview.** An App subscribed to `projects_v2_item` received each Status
  change about a second after it, with the old and the new option's name
  and ID in `changes.field_value.from` and `to`. The payload names the
  issue by its node ID, not its number (**live**, 2026-12-02). A board a
  user owns sends no webhook, and the REST API refuses an App's token for
  it (**doc**, webhook events, projects).
- **W3. A webhook can be lost.** "GitHub does not automatically redeliver
  failed webhook deliveries." A delivery can be asked for again for 3
  days, order is not kept, and a server has 10 seconds to answer (**doc**,
  failed deliveries, troubleshooting). So a webhook can say that
  something changed. It cannot be the record. In the scratch repository a
  merge's `pull_request` `closed` arrived 2 seconds after it, carrying
  the pull request's title and body (**live**, 2026-12-02).
- **W4. An installation's token gets at least 5,000 requests an hour**
  (**doc**, rate limits). In one GraphQL query that cost 1 point, it read
  an organization's board and a card's Status, an issue's card moves with
  their times, and a pull request's ready, draft, and merged events. Over
  REST it read a commit's check runs with their times (**live**,
  2026-12-02).
- **W5. lunamill.ai reaches GitHub for sign-in alone,** and asks for no
  scope (**code**, lunamill.ai `apps/app/src/github.ts`).

### lunamill.ai

- **L1. An event of a type the app's copy lacks is rejected. A field it
  lacks is dropped, and no rebuild brings it back** (**code**,
  `src/schema.mts`, lunamill.ai `packages/db/src/ingest.ts`).
- **L2. An event is stored once for its ID.** The same fact under another
  ID counts twice (**code**, `ingest.ts`).
- **L3. The app reads 4 of the 11 event types:** `session.usage`,
  `session.active`, `ticket.state`, and `pr.ticket`. It discards
  `pr.state`, and reads nothing inside `stage.started`, `stage.ended`,
  `ticket.status`, `ci.result`, `reviewer.run`, or `review.round`
  (**code**, lunamill.ai `packages/db/src/rollup.ts`).
- **L4. The app takes `at` as when the thing happened.** All of a
  window's spend lands on the UTC day of its event's `at` (**code**,
  `rollup.ts`).
- **L5. Every rollup can be rebuilt from the stored events,** which are
  never changed or deleted (**code**, `rollup.ts`, migration 001).
- **L6. Nothing compares the app's numbers with another source**
  (**code**: no such test or job in either repository).
- **L7. The app deploys its copy of the schema before a Lunamill release
  that sends something new** (**code**, lunamill.ai
  `scripts/sync-telemetry.sh`).

## 4. What is wrong today

1. **A fact GitHub holds is sent only if a session's command runs near
   it.** A merge is sent by `lunamill pr watch`, a move to Ready by
   `lunamill ticket ready`, and CI's result by `lunamill pr wait-checks`.
   With no session there, the fact is never sent. lunamill.ai#36,
   lunamill.ai#37, and #175 are this one defect.
2. **Most events get a random ID.** A fact sent twice, by a second run or
   a second sender, counts twice (L2). Only `ticket.state` has an ID made
   from its fact.
3. **`at` means "sent" on most events and "happened" on one,** and the
   app reads every one as "happened" (L4).
4. **Usage is sent as a window's totals, at a checkpoint.**
   - What a session does after its last checkpoint is never sent.
   - Which ticket, pull request, and stage the spend belongs to is fixed
     when it is sent. Getting it wrong meant SQL against production
     (lunamill.ai#37).
5. **The session half stands on an internal file format** (S1), with
   nothing checking its numbers against Claude Code's own.
6. **There is no audit** (L6). Every defect so far was found by a person
   looking at the dashboard.
7. **Seven event types are sent that nothing reads** (L3), while the
   app's open tickets wait on Lunamill tickets, and those on the app's.

## 5. Proposed rules

- **R1. One record for each fact.** Section 2 names it. A fact is sent by
  reading its record, never because a command happened to run. A command
  that knows a fact may send it at once, as the same fact.
- **R2. An event's ID is made from its fact.** The same fact has the same
  ID whoever sends it and however often.
- **R3. `at` is when it happened.** A fact that spans time carries its
  start and its end.
- **R4. Every sender can run again and lose nothing.** Each says how far
  back it re-reads, inside what its record keeps (S2, A7).
- **R5. What work was for is its own fact.** Usage is sent with its
  session and its time. "This session worked this ticket, pull request,
  and stage, from this time" is sent beside it, and the app joins them.
  Changing what work was for is then one corrected fact, not surgery.
  This rule rests on decision D3.
- **R6. A new source's fields are dropped unless the schema lists them,**
  as today.
- **R7. An audit exists.** For a repository and a period, it reads the
  records again and compares them with what the app holds.
- **R8. No event without a reader.** An event type ships with the rollup
  that reads it, and one fixture tests both.
- **R9. A ticket rests on no platform fact that is not in section 3,**
  with its source.

## 6. Decisions still open

### D1. Where GitHub's record is read

W3 means a re-read of GitHub is needed whichever way is chosen. The
decision is where that re-read runs, and with whose token.

|                           | A. A job in the customer's Actions                                  | B. lunamill.ai, through a GitHub App                                                                         |
| ------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| What a customer does      | Nothing new                                                         | Installs lunamill.ai's App on the organization or account                                                    |
| What lunamill.ai may read | Nothing                                                             | Issues, pull requests, checks, and boards. A payload carries titles and text, which it drops on arrival (W3) |
| How soon a fact shows     | At the job's next run: a pull request event, or a schedule (A1, A2) | Within seconds (W1, W2, W3), and at its next re-read for a delivery that was lost                            |
| Cost to the customer      | Runner time and the repository's 1,000 requests an hour (A4, A6)    | None                                                                                                         |
| An organization's board   | Needs the board's token in the job (A3)                             | Readable, with each card's moves (W2, W4)                                                                    |
| A board a user owns       | Needs the board's token in the job                                  | No webhook, and no App token over REST (W2)                                                                  |
| A new fact later          | A workflow change in every repository, and a release (A6)           | A deploy of lunamill.ai                                                                                      |
| Jira                      | The same job, through the ticket adapter                            | A second integration                                                                                         |
| Without lunamill.ai's App | Works                                                               | No GitHub-held facts                                                                                         |

A third place, a person's machine with their own sign-in, can run the
same re-read beside either, as `lunamill ticket ready` would for its own
move.

**Recommended: B.** Every fact section 2 lists under GitHub reached an App
within 2 seconds and was readable again with its token, at no cost to the
customer, and a new fact needs no change in anyone's repository. What it
costs is the owner's to weigh: lunamill.ai holds read access to its
customers' issues, pull requests, checks, and boards; a customer has one
more thing to install; a customer who does not install it has no
GitHub-held facts; and Jira is a second integration. It is work in
lunamill.ai: an endpoint that checks each delivery's signature, a token
for each installation, and the re-read.

### D2. How a session's usage is read

- **Keep the transcripts,** and add a check that fails when Claude Code
  changes their format: a real, small session whose parsed totals must
  equal Claude Code's own (S5, S6). They hold every agent's name and need
  nothing running beside the session.
- **Take Claude Code's export.** It is supported and per request (S5). It
  needs something listening on the machine or in the Session job, and
  names a repository's own agent only with tool details on, which also
  sends each tool's input to that listener.
- **Both:** the transcripts as the record, the export as the check.

**Recommended: keep the transcripts as the record, and check them against
Claude Code's own numbers.** On a machine nothing listens for an export,
and a transcript is still there after a session is killed (S3). A cloud
run already has both a transcript and Claude Code's own totals, so each
run can compare them and say when they part. Two additions close what is
lost today: a `SessionEnd` hook that sends what a session did after its
last checkpoint, and a sweep, at the next Lunamill command, of sessions
that ended with no hook, inside the 30 days a transcript lasts (S2).

### D3. What a usage event is

- **A window's totals,** as today, with an ID made from the session and
  the window.
- **One event for each request,** with the request's own ID, and what the
  work was for sent apart (R5). A session that never reaches a checkpoint
  still has its spend, shown as not yet placed.

**Recommended: one event for each request.** It is what makes a second
send harmless (R2) and a sweep possible (R4), and what lets a correction
to what work was for be one fact (R5). Of 17 recent sessions on one
machine, the median made 71 requests and the largest 504, so a session is
a handful of batches of 100 (**live**, 2026-12-02).

### D4. A board a user owns

GitHub sends no webhook for it and refuses an App's token over REST (W2).
Either its moves need a person's token, or they are not shown.

**Recommended: not shown,** but for the move `lunamill ticket ready`
makes itself, which a person's own sign-in can read back.

## 7. The checks run for these decisions

Run on 2026-12-02, the first four with a scratch GitHub App installed on
one scratch repository, its webhook pointed at an address that does not
exist, and its deliveries read from GitHub's own log.

| Check                                                                               | Result                                                                                                                               |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Does an App receive `check_suite` `completed` for a run GitHub Actions made? (W1)   | Yes, 2 seconds after the suite finished                                                                                              |
| Does an App receive `projects_v2_item`, and what do `from` and `to` hold? (W2)      | Yes, about a second after each move. Each holds the option's ID, name, color, and description, or null                               |
| Can an installation's token read an issue's card moves? (W4)                        | Yes, with the board, a pull request's timeline, and a commit's check runs                                                            |
| How long after a merge does `pull_request` `closed` arrive? (W3)                    | 2 seconds                                                                                                                            |
| Does Claude Code's export work in a cloud run, and what does it name an agent? (S5) | With a cloud session's flags and settings, yes. Under the sandbox itself: not run. An agent is `"custom"` unless tool details are on |
| Does `SessionEnd` run when a session is stopped? (S3)                               | On SIGTERM, SIGINT, and SIGHUP, yes. On SIGKILL, no                                                                                  |

Not checked: a real cloud run under its sandbox, a webhook's delay under
load, and an interactive session whose terminal window closes, which
SIGHUP to a headless one stands in for.

## 8. What this means for open work

- **#175** is parked on its branch, unpushed. Its window starts and stage
  starts fit R3. Its job that re-reads pull requests and its board read
  are option A of D1, built before D1 was decided.
- **#171** would read skills and agents from the transcripts, and add a
  command to mark where a skill ends. Claude Code names the skill on each
  request itself (S5). D2 and D3 decide what #171 still has to build.
- **#153**, the setting that turns telemetry off, stands apart from every
  decision here.
- **lunamill.ai#45, #46, and #47** each wait on facts section 2 shows as
  unread or unsent. Each is cut again once D1 to D3 are decided, with its
  reader (R8).

## Sources

- sessions: https://code.claude.com/docs/en/sessions.md
- data usage: https://code.claude.com/docs/en/data-usage.md
- hooks: https://code.claude.com/docs/en/hooks.md
- headless: https://code.claude.com/docs/en/headless.md
- monitoring: https://code.claude.com/docs/en/monitoring-usage.md
- cost tracking: https://code.claude.com/docs/en/agent-sdk/cost-tracking.md
- workflow events: https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows
- automating projects: https://docs.github.com/en/issues/planning-and-tracking-with-projects/automating-your-project/automating-projects-using-actions
- rate limits: https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api
- Actions settings: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository
- webhook events: https://docs.github.com/en/webhooks/webhook-events-and-payloads
- projects: https://docs.github.com/en/rest/projects/items
- failed deliveries: https://docs.github.com/en/webhooks/using-webhooks/handling-failed-webhook-deliveries
- troubleshooting: https://docs.github.com/en/webhooks/testing-and-troubleshooting-webhooks/troubleshooting-webhooks
