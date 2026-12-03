# Proposal

From [lunamill-ai/lunamill#185](https://github.com/lunamill-ai/lunamill/issues/185).

## Why

A run of one of Lunamill's own skills is sent as ending within seconds of its start when the copy of the skill that loaded has no `lunamill skill end` in its text. Every copy older than 0.1.30 is one.

On app.lunamill.ai, a refinement of 23 minutes and $12.75 showed its `lunamill-refine` run at under a minute and $0.70. About $11.19 and 20 minutes of the stage belonged to no run.

What happened in that session:

- Its worktree held the 0.1.30 skills, but Claude Code loads a repository's skills from the main checkout, which was still at 0.1.29.
- `runsIn` in `src/lib/runs.mts` decides a skill is marked from the loaded text alone, so it read `lunamill-refine` as unmarked.
- An unmarked skill ends at the next `lunamill` command, and each of Lunamill's skills runs one as its first step. The run ended there, 3 seconds after it started, with `ended` `rule`.

A repository meets this whenever its main checkout holds skills older than 0.1.30 and the `lunamill` on its path is 0.1.30 or later, such as between upgrading Lunamill and pulling the update's pull request.

## What Changes

- A skill whose `source` is `lunamill` is marked, whatever the text of the copy that loaded.

## Capabilities

### Modified Capabilities

- `telemetry-runs`

## Decisions

- What makes a skill marked: its `source` being `lunamill`, or its text holding the mark. Lunamill knows its own skills by name, and each has run its end mark since 0.1.30, so the text of one copy does not decide it.
- Where such a run ends when its copy never runs the end mark: where any marked skill's does, at the next run of the same skill, at new work, or at the session's last entry.
- Sessions already sent are not sent again by this change. The app keeps a run's latest end, so sending one again is a step on the machine that holds its transcript, and the owner's to ask for.
