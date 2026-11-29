# Glossary

The words these docs use, in plain terms. The docs name the kind of tool,
not the product, and each tool's entry says which one it is today.

## The tools

**Code host.** Where your repository and its pull requests live. Today: [GitHub](../integrations/github.md).

**Ticket system.** Where your tickets live. Today:
[GitHub Issues](../integrations/github-issues.md).

**Board.** One column per state, which Lunamill keeps up to date, if you
use one. Today:
[GitHub Projects](../integrations/github-projects.md).

**Cloud runner.** Where work runs with no one at a keyboard. Today:
[GitHub Actions](../integrations/github-actions.md).

**Coding agent.** The AI tool that writes the change.
Today: [Claude Code](../integrations/claude-code.md).

**Spec tool.** Keeps each ticket's Spec in your repository too, if you
use one. Today: [OpenSpec](../integrations/openspec.md).

## The words

**Acceptance criteria.** The checkable list in a ticket that says what
"done" means.

**Agent (reviewer).** A separate reviewer a session launches, which reads,
reports, and changes nothing.

**Answer.** A [cloud run](../security/cloud-runs.md#what-a-cloud-run-is)
that works what stands between a pull request and its merge.

**Approver.** A person whose account can write to the repository, whose
words a session treats as instructions. Who can approve a ticket for
building is whoever your board lets move it to Ready.

**Automated review.** The coding agent's review of a pull request marked
ready, in a cloud run. Optional.

**Board sync.** The job that sets each ticket's column and fields, and the
only thing that writes to the board.

**Build.** One session taking one approved ticket to a pull request. A
cloud build runs on the cloud runner instead of your machine.

**Claim.** A session's comment on a ticket, so no other session builds
it.

**Cloud run.** One of the five kinds of run that use the coding agent in
the cloud: Build, Review, Answer, Conflict, and Dependency. Each is three
jobs: Prepare, Session, and Publish.

**Copied files.** The skills, agents, and rules `lunamill sync` writes into
your repository, which you don't edit.

**Default branch.** The branch your pull requests merge into, often
`main`. Lunamill reads its name and assumes none.

**Dependency bot.** A tool that opens dependency update pull requests.
Today: [Dependabot](../integrations/github.md#dependabot).

**Follow-up.** Something a session noticed, listed in its pull request for
you to [decide about](../workflow/follow-ups.md).

**Gate.** The commands, such as your tests and linter, that must pass
before a session calls a task done, under
[`commands.gate`](settings/commands.md#commandsgate).

**Hook.** A command the coding agent runs at a set moment, on your machine
only. Lunamill's hooks block risky commits.

**Local session.** A session on your machine.

**Lock.** `.claude/lunamill.lock`, the version, presets, and settings in
effect, which `lunamill sync` writes and every command reads. Commit
it; never edit it.

**Marker.** A hidden line in Lunamill's comment on a ticket, from which the
board is worked out.

**Plugin.** One of your own skills or agents, given a role in the work.

**Poller.** What starts a cloud build for each ticket moved to Ready.

**Prepare.** A cloud run's first job, with the sign-in and no AI, which
hands the session its files.

**Preset.** A folder of settings, with any agents and skills they name,
that several repositories share ([Presets](../concepts/presets.md)).

**Publish.** A cloud run's last job, with the sign-in and no AI, which
checks what the session left and does it.

**Refine.** To turn a ticket into acceptance criteria, with you.

**Review verdict.** The status that says whether the automated review
found a pull request's newest commit ready.

**Role.** One of seven jobs a plugin of yours can take on, such as
`reviewer` or `refiner` ([The roles](../concepts/plugins.md#the-roles)).

**Rules.** The process every session follows, whatever the ticket, which
`lunamill sync` writes into `.claude/lunamill/rules.md`. Your own
instructions for the coding agent, such as `CLAUDE.md`, win over them.

**Session.** One conversation with the coding agent in your repository, on
your machine or in the cloud, where it has no sign-in to the code host.

**Skill.** A set of instructions a session follows, which you call as a
slash command, such as `/lunamill-refine 12`.

**Spec.** What a change must do: a change your users will see gets a Spec
section of "When this, then that" lines in its ticket, and every other
ticket has acceptance criteria. A [spec tool](#the-tools) also keeps it in
the repository.

**Ticket.** One piece of work in the ticket system.
