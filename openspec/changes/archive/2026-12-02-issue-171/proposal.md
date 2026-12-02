# Proposal

From [lunamill-ai/lunamill#171](https://github.com/lunamill-ai/lunamill/issues/171).

### The problem

Lunamill's telemetry stops at the stage. A command at a checkpoint, such as
`lunamill ticket refined` or `lunamill pr cost`, sends what the session spent
and how long it worked since the last checkpoint, as totals. Nothing says
which skills and agents did that work, or when each ran.

lunamill-ai/lunamill.ai#45 shows a stage's spend by skill and agent, and a
ticket's timeline of stages with the skills and agents under them, each from
start to end, with its cost. It has nothing to draw until Lunamill sends
these. Its mockups show what the events have to support.

### What to send

**A run of each skill and agent**, inside a stage: its name, whether it is a
skill or an agent, its source (the repository's own, a plugin's, Lunamill's,
or built in), what called it, its start and end, how its end was found, its
cost by model, and its active time.

- **Agents** are exact. An agent has its own transcript, so its cost, time,
  start, and end are its own. That holds for any agent: a repository's own in
  `.claude/agents/`, a plugin's, Claude Code's built-in ones, and Lunamill's
  reviewers.
- **A skill's start** is exact: the `Skill` call is in the transcript, and a
  plugin's skill names its plugin as `plugin:skill`.
- **A skill's end** is not in the transcript. Invoking a skill pastes its
  instructions into the conversation, and nothing marks where they stop
  applying. Its end comes from, best first:
  1. **A skill Lunamill calls**, such as a repository's builder, refiner,
     reviewer, mockups, or prover plugin: Lunamill marks the start and end
     around the step that calls it.
  2. **A marker the skill runs**, such as a last step of `lunamill skill end`,
     in Lunamill's own skills and in any custom skill whose author adds it.
  3. **Otherwise a rule:** it ends when the next skill starts, at the next
     Lunamill checkpoint, or when the turn ends.

  The event says which of the three its end rests on.

- **Nesting** is a tree: a skill or agent opened inside another is its
  child, so a consumer can show each run's own cost and its cost including
  what it called. A child can outlive its parent: an agent run in the
  background goes on while the skill that launched it carries on, and may
  end after it.

**Start times, CI's duration, and merge times** are #175's (Decision 1).

**Events the schema has and nothing sends:** `reviewer.run` and
`review.round`. Send them, or replace them with the run events above.

**Cloud runs:** Publish sends the totals the run's job counted, by model. A
cloud build or review would split them by skill and agent the same way.

### Privacy

A custom skill's or agent's name is text a person wrote, and could name a
client or a project. The schema sends no such text today. A repository
setting chooses between sending names, sending a hash in place of each name,
and sending nothing below the stage. It belongs with the telemetry setting
in #153.

### Notes

- lunamill-ai/lunamill.ai keeps a copy of `packages/telemetry`, synced by its
  `scripts/sync-telemetry.sh`, and its ingest checks events against that copy.
  A new event type is refused there until the copy is synced and deployed.
- A session run from a checkout of this repository checks its events against
  a compiled schema that a pull does not rebuild, which refuses any new event
  type until it is rebuilt: #169.

### Repositories

- lunamill-ai/lunamill
- lunamill-ai/lunamill.ai, after lunamill-ai/lunamill

### Decisions

**Track: `spec`.** Every repository that uses Lunamill sends these events, and the change is not small.

Settled with the owner, 2026-12-01, in the dx-first draft and two
reviews of it.

1. **The start times went to #175, and what a session worked on came back
   (owner, 2026-12-02).** #175 sends a pull request's history, CI's runs,
   and the moves to Ready. What a session worked on, and from when to
   when, is sent here, as `session.work` (Decision 26). This ticket waits
   on #175 (Decision 27).
2. **`run.started` and `run.ended` are new event types** (Decision 35), and `reviewer.run`
   and `review.round` leave the schema. Nothing sends either one, a
   reviewer is an agent, and nothing draws review rounds.
3. **A run's cost is its own,** leaving out the skills and agents it
   called. The dashboard adds them back through `parent`. The app works
   the cost out from the requests (Decision 25).
4. **A run is named only when its name is already public or the
   repository's:** Lunamill's own, the repository's own, built into
   Claude Code, or a plugin from Anthropic's official marketplace or from
   a marketplace the repository's own settings name, at whatever scope
   the person installed it. Anything else is `personal` and carries no
   name. Claude Code records each marketplace's source repository but not
   whether it is public, and a company's private marketplace names its
   plugins as freely as a public one, so a marketplace a person added for
   themselves counts as theirs. The limit: a public community
   marketplace a person added goes unnamed too.
5. **An agent's end is exact,** from its own transcript. **A skill's end
   comes from an end mark,** `lunamill skill end NAME`, **or a rule.** The
   rule never uses the end of a turn, since people answer questions in
   the middle of a skill and it goes on. On four days of sessions, ending
   a skill at the next typed message left 38% of spend in no skill.
6. **Only a marked skill has skills nested under it.** From the
   transcript alone, a skill started while another is open could be a
   step of it or the next piece of work. An end mark says it is still open.
7. **An unmarked skill ends at the next `lunamill` command.** A
   third-party skill runs none, so one means the skill that called it has
   gone on. A skill that runs `lunamill` commands itself is cut short by
   this, so it takes an end mark. Cutting a skill short sends its tail as
   its parent's, which is the smaller mistake: the other way, a skill
   takes all of its parent's remaining work.
8. **The transcript is read by what ran, not by what a command's text
   mentions.** An end mark counts when `lunamill skill end` is a command of
   its own in the shell line and its output holds `ended NAME`. A
   `lunamill` command counts where it is a command, not where the word
   is in a path or a quoted string.
9. **An end mark shares a command the skill already runs,** such as
   `lunamill skill end lunamill-refine && lunamill ticket refined 12`. On
   its own it is one more request, which re-reads the whole conversation
   from cache: about $0.08 at Opus's list price, by the median request of
   #14's build.
10. **`lunamill-build` sends its cost when it is done.** It runs `lunamill
pr cost` today before it waits on checks and marks the pull request
    ready, so the end of every build would be sent with the Answer stage.
    `pr cost` moves to after `lunamill pr ready`, or to where the build
    leaves the draft for the owner, and carries the build's end mark.
11. **A new piece of work closes what is still open.** The skill that
    runs `lunamill ticket claim` or `lunamill ticket refining` starts new
    work: it is the innermost skill open when the command runs, it has no
    parent, and every skill that was open before it started is closed at
    its start, as `rule`. So a skill whose end mark never ran
    doesn't hold later work nested under it, across tickets, and the
    skill running the command, which is usually `lunamill-build` or
    `lunamill-refine`, stays open.
12. **The setting has two values,** `skills` and `stages`, not a third
    that sends a hash of each name. Anyone who guesses a short name can
    hash it and match, and a team can't read the hashes in its own
    dashboard either.
13. **The setting is `telemetry.detail`, and #153 builds it** (owner, 2026-12-01), in the block form its `telemetry` key gains, with `telemetry: false` as the short form of `enabled: false`. With `detail: stages`, no `run.started` and no `run.ended` is sent, and a request names no agent. #153's Spec says so in the new names, and its check is in `emit`, so neither ticket waits on the other (Spec line 53).
14. **Counting today's spend right was a ticket of its own, #174, and is
    built.** A cloud run's 1-hour cache writes are priced as such, the
    Session job finds the session's transcripts by its ID, and a cost
    note's window has one end. This plan reads the same transcripts, and
    sends each request where #174 sent totals (Decision 25).
15. **A review run in the cloud sends no run of its own.** It starts no
    skill, so its spend is the Review stage's alone, apart from any skill
    it calls. #45's mockup row "Claude review" goes.
16. **This repository's own `dx-first` and `ticket-order` get end marks in
    the same change.** Both run `lunamill` commands, so the rule would cut
    them short at their first step.
17. **lunamill.ai takes the new event types before Lunamill sends
    them.** The API rejects an event type its schema copy lacks, and a
    machine drops what was rejected, so a release that sends them first
    loses them for good.

Settled from the readiness read, 2026-12-01, as the builder's calls, which the owner can overrule:

18. **An end mark counts from its call.** The command it shares a line with reads the transcript while that command runs, when the call is there and its result is not yet: a probe in this session found a running command's own call already in the transcript. A result, once there, has to hold `ended NAME`.
19. **A marked skill also ends when the same skill starts again.** What is left open is in Edge cases.
20. **In the cloud, the kind's skill ends with the session,** even when its end mark ran first, and the repository is the folder the session starts in.
21. **The coding agent's own agents are `built-in` by name** when their `.meta.json` has no `isBuiltIn`, which six `general-purpose` runs here lacked.
22. **A request belongs to the transcript that has it earliest,** not the first file read, so a forked agent's copied requests stay their parent's whatever order the files list in.

Settled with the owner, 2026-12-02, when the ticket was cut again against the telemetry model (`packages/telemetry/MODEL.md`), in a second dx-first draft and two fresh reads of it:

23. **One ticket, in two parts (owner).** How usage is counted, and which skill or agent did the work, both stay here. The first changes how every dollar is counted, and the second is what the ticket was opened for.
24. **This ticket names both repositories (owner).** lunamill-ai/lunamill.ai counts the new events, tested from the same recorded session as Lunamill's read (the model's rule R8), and lunamill-ai/lunamill.ai#45 draws them.
25. **Each request is sent once, as its own event** (the model's decision D3). A window's totals sent twice counted twice, and nothing sent the work after a session's last command. `run.usage` and a run's `ms` go with the totals: the app works a run's cost and working time out from the requests and the working time it holds. `session.usage` and `session.active` stay in the schema for an older Lunamill, and for the one cloud case in "In the cloud".
26. **What a session worked on is its own fact, `session.work`** (rule R5), named by what closes the window. No request carries a ticket, a pull request, or a stage, so a wrong window is one event to fix, not every event in it. No command corrects one.
27. **This ticket waits on #175.** A cloud run's unsent events are sent again by `lunamill telemetry report`, which #175 builds, with the read access to workflow runs #175 gives its job. Built first, this ticket would add to a command that does not exist yet.
28. **A session's first requests count toward the first stage it names (owner).** Its cost note includes them.
29. **Work after a session's last command counts toward the ticket and stage it last named (owner).** The dashboard's total for that stage can be higher than the cost note, which was written when the command ran.
30. **A cloud run whose send fails is sent again (owner).** Publish keeps the run's events as a file on the run, and the 07:00 UTC report sends the files of the last 14 days.
31. **The check against Claude Code's own totals runs once a day (owner),** in this repository's own workflow, with the newest Claude Code.
32. **Update with no session open (owner).** What a session open across the update did between its last cost note and the update is not counted. The release's notes say so, and no code handles it.
33. **Sent means taken by the app.** A request, a stretch, a window, or a run is marked sent only when app.lunamill.ai has answered for it. Marking it when it was put in the queue would lose whatever the queue drops or the app turns down.
34. **A request's ID is made from the request's own ID, not its session, and a session's work is sent only from when Lunamill first saw the session.** A forked session's transcript repeats the earlier session's requests under a new session ID, and a session begun under an older Lunamill has already sent its earlier work as totals.
35. **A run is two events, `run.started` and `run.ended`.** A stored event never changes (the model's constraint L5), so one event could not gain an end later. A run can end more than once, and the latest end counts. This replaces `continues`.
36. **A killed session's newest request waits until its transcript has been quiet for an hour.** The hour is chosen, not measured.
37. **`dx-first` was run again:** "Proposed docs" above. No docs page changes here but `docs/reference/cli-internal.md`, for the two hidden commands.
38. **Built on a person's machine.** It adds a workflow, and a step to `.github/workflows/session.yml`, which a cloud session's commit may not change. `lunamill-trace` runs before the pull request is marked ready.
39. **The order of merges and the release (owner's steps):** #175 first. Then Lunamill's pull request for this ticket merges, lunamill-ai/lunamill.ai's syncs the schema with its `scripts/sync-telemetry.sh`, builds the counting, and is deployed, and only then does the owner release Lunamill (Decision 17).
