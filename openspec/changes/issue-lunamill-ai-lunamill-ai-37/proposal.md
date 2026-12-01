# Proposal

From [lunamill-ai/lunamill.ai#37](https://github.com/lunamill-ai/lunamill.ai/issues/37). This repository builds its `pr-ticket` and `publish` capabilities; the link the app keeps, and what it charges through it, are built in lunamill-ai/lunamill.ai.

### Problem

app.lunamill.ai charged the work on #31 and #33 to #23, a ticket that had
already merged, and the only way to correct it was SQL against the
production database.

The cause, in lunamill-ai/lunamill at `7e4f511`: every pull request event a
local session sends (`lunamill pr open`, `ready`, `cost`, `wait-checks`, and
`watch`) carries the ticket the session last claimed or refined
(`clockTicket`, `src/pr.mts:301-312`), and nothing ever ends that claim. In
the cloud, every run but a build reads the ticket from the pull request's
body (`src/session-prepare.mts:357-362`). In the app, any event with both a
ticket and a pull request overwrites that pull request's link
(`packages/db/src/rollup.ts`), and cost with a ticket is charged straight to
the ticket, so relinking a pull request never moves it.

### Repositories

- lunamill-ai/lunamill.ai, after lunamill-ai/lunamill
- lunamill-ai/lunamill

### Decisions

1. The fix is deterministic and permanent, with no guessing from text
   anyone can edit, and works for Jira and Linear as well as GitHub issues.
2. Which ticket a pull request builds is stated explicitly, and can be
   corrected later by sending an event, never by editing stored events or
   by SQL.
3. Not in this ticket: when a ticket counts as done, which is #36.

### For the refiner

An inventory of every sender and reader of these links, and eleven rules a
design must keep, was written in the session that opened this ticket. The
rules that apply here:

1. **Stated, not guessed.** A pull request's ticket is stated by whatever
   opens it or by a person correcting it, never taken from a session's
   earlier claim, from text anyone can edit, or from another event about
   the pull request.
2. **Correctable by appending.** A link can be changed or removed later by
   adding an event, and the correction survives every rebuild and every
   later event from an older CLI.
3. **One place for each piece of work.** Work on a pull request is charged
   to the pull request, and reaches a ticket only through its current link,
   so relinking moves it. Work on no pull request, such as refining, is
   charged to the ticket stated for it.
4. **Saying a fact twice changes nothing.**
5. **When it happened decides, not when it arrived.**
6. **Older senders can't override newer ones.** Events from a CLI older
   than the fix neither undo what a newer CLI or a person stated, nor need
   the app to know the CLI's version to stay safe.

Start by asking what the link is for: it exists so a ticket's page and
numbers include the work on its pull requests. A design that needs less
machinery for that is better than one that hardens today's.

### Decisions

Decisions 1 to 3 above are the owner's. These follow from them and from
the rules under "For the refiner".

4. **What the link is for.** It exists so a ticket's page and numbers
   include the work on its pull requests. So the app keeps one link per
   pull request, set only by a statement, and charges every piece of work
   on a pull request to the pull request, reaching a ticket only through
   that link. One new event type and three new columns on the existing
   link table; no new job, no new table, nothing kept on the machine.
5. **How a pull request's ticket is stated: a `--ticket` flag** on
   `lunamill pr open`, which `lunamill-build` passes. A pull request opened
   without it builds no ticket until someone links it. Nothing is read from
   the body. A cloud build states its run's ticket when Publish opens its
   pull request. (Owner's choice over reading the body's `Closes` line.)
6. **How it is corrected: `lunamill pr ticket N KEY`,** or
   `lunamill pr ticket N --none`, which sends a statement timed now. It
   checks that N is a pull request and KEY a ticket before it sends.
7. **Pull requests opened before the fix keep their links until
   replaced.** One that no statement names keeps the ticket its earliest
   event named; any statement replaces it, and an old CLI can never undo a
   statement. (Owner's choice over dropping every old link.) #31 and #33
   stay on #23 until the owner runs the two commands under "Before it
   counts".
8. **Every other event with a pull request names no ticket,** so a
   session's claim never travels with a pull request again, locally or in
   the cloud. The session's clock keeps its ticket for what it records on
   the ticket itself: its cost notes and its reviewer runs.
9. **One ticket per pull request,** as today. A pull request that resolves
   two tickets is charged to the one stated.
10. **Order.** lunamill-ai/lunamill merges first: the event's schema lives
    there and the app copies it with `scripts/sync-telemetry.sh`. An app
    that doesn't know `pr.ticket` turns it away and the CLI does not resend
    it, so a pull request opened with the new CLI before the app's change
    is deployed is linked to nothing; "Before it counts" says how to catch
    those.
11. **Not blocked by #36,** which changes when a ticket counts as done in
    the same two files of the app (`rollup.ts`, `metrics.ts`) and also
    raises `ROLLUPS_VERSION`. Neither breaks the other or redoes its work:
    whichever merges second resolves a conflict. Spec line 19 here is moot
    once #36 replaces merges with the ticket system's done.

#### Before it counts

- After lunamill-ai/lunamill's pull request merges, don't pull its
  `main` into the checkout `lunamill` runs from on this machine until the
  app's change is deployed; or, for a pull request opened in between, run
  `lunamill pr ticket N KEY` once it is.
- Once both are deployed: `lunamill pr ticket 31 --none` and
  `lunamill pr ticket 33 --none`, from a checkout of
  lunamill-ai/lunamill.ai. #23's page then lists neither, and its cost
  drops by their spend. That is how you will know it works.
