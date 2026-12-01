# Proposal

From [lunamill-ai/lunamill.ai#36](https://github.com/lunamill-ai/lunamill.ai/issues/36). This repository builds its `telemetry-ticket-state` capability; the rollups, the dashboard, and the ticket page are built in lunamill-ai/lunamill.ai.

### What and why

app.lunamill.ai counts a ticket as done when a pull request linked to it
merges, and only a local session running `lunamill pr watch` records a
merge. A merge in the cloud, or with no watching session, is never
recorded, so finished tickets show "Not merged" and drop out of every
per-ticket number: #23 did, until its data was fixed by hand.

A merge was only a stand-in for "done". The ticket system already says
when a ticket is done, for GitHub issues today and for Jira and Linear
later, and Lunamill already marks a ticket finished there when the pull
request that closes it merges (`src/board.mts:803-806` in
lunamill-ai/lunamill).

### Decisions

1. **A ticket is done when its ticket system marks it completed,** not when
   a pull request merges. Every "merged" on the dashboard and the ticket
   page becomes "completed". The owner chose it after asking what "merged"
   gave a user: it was a stand-in for done.
2. **A ticket closed as not planned, or as a duplicate, never counts as
   done.** It shows "Not planned" in the Tickets table and on its page, and
   its cost stays in "Spend, last 30 days". It gets no tile of its own: the
   spend tile already counts it, and such tickets are mostly closed before
   any work (the owner dropped a proposed "Spent on tickets not planned"
   tile).
3. **The CLI's pull request merges first,** because the app copies the
   event schema from lunamill-ai/lunamill's code
   (`scripts/sync-telemetry.sh`). The owner then tags a Lunamill release,
   and merges lunamill.ai's Lunamill update pull request, which brings the
   new job into its workflow.
4. **A ticket closed or reopened by hand shows by the next morning:** the
   nightly run at 07:00 UTC picks it up, or the next pull request that
   closes in its repository, sooner. No trigger on issue events is added,
   so a repository's `lunamill.yml` does not change. The owner chose it
   over a run in the Actions tab for every issue closed or reopened.
5. **The ticket page lists pull requests without merge dates.** Only a
   watching session recorded them, so they were often missing, and each
   link shows the pull request's state on GitHub.
6. **The states are sent by a job of their own,** "Report ticket states" in
   `run-tickets.yml`, not by the board sync, so a repository with no board
   still reports.
7. **Every run sends the state of every lunamill-labeled ticket closed in
   the last 180 days,** with an ID made from the fact, which the app stores
   once. One mechanism covers a failed send, an app too old to know the
   event, and the first backfill: telemetry started less than 180 days ago,
   so the first run fills in every past ticket, #23 included, with no hand
   fix.
8. **States are stored in a table of their own,** not in `ticket_costs`,
   because every `ticket_costs` row puts a ticket into the dashboard's
   numbers: a ticket closed with no work recorded counts nowhere.
9. **The command is `lunamill telemetry tickets`, hidden** like the rest of
   `lunamill telemetry` (`docs/developing.md`, "Telemetry is hidden for
   now"). It adds no docs page and changes no file Lunamill writes into a
   repository, so lunamill-ai/lunamill's draft-the-docs-first step does not
   apply.
10. **A send the app refuses, or cannot be reached for, fails the job,** so
    a lasting outage shows in the Actions tab; the next run sends the same
    states again.
11. **Ticket systems map their own close reasons** behind one method of the
    ticket interface: GitHub's completed, not planned, and duplicate today;
    Linear's completed and canceled state types, and Jira's resolutions
    through a setting, when those adapters are built.
12. **#27 waits on this ticket.** #27 moves the dashboard's weeks to the
    viewer's time zone, and this ticket changes which date the cost chart
    groups by, from a merge to a completion; built first, #27 would
    convert a `merged_at` grouping this ticket then removes. Recorded as #27
    blocked by #36.
13. **Out of scope: which ticket a piece of work is charged to.** Work on
    #31 and #33 was charged to #23 because a session's claim on a ticket
    never ends; that is #37.
