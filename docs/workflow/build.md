# Build a ticket

Building takes an approved ticket to a reviewed pull request, on your
machine. [Builds in the cloud](../cloud/cloud-builds.md) do the same with
nobody at the keyboard.

```text
/lunamill-build 12
```

Running it is your approval, as moving the ticket to Ready is.

## `lunamill-build`

1. Claims the ticket, so no other session builds it, and makes a branch
   for it.
2. Builds to the acceptance criteria, test first where there is a defect
   to reproduce or a behavior to add. A ticket with a label of one of your
   [`builder` plugins](../concepts/plugins.md#builder) is built by that
   skill.
3. Proves each new test can fail, with the
   [prover](../concepts/plugins.md#prover), then has the
   [test reviewers](../concepts/plugins.md#test-reviewer) and your
   [reviewers](../concepts/plugins.md#reviewer) read the change, and fixes
   what they find.
4. Runs `lunamill gate`: the commands under
   [`commands.gate`](../reference/settings/commands.md#commandsgate).
5. Opens a draft pull request that closes the ticket, saying what changed,
   how it was checked, what each reviewer found, and any
   [follow-ups](follow-ups.md).
6. Marks it ready once CI passes, then [works the review](review.md).

**It worked when** the pull request is open and `lunamill status` lists
the ticket under In review.

**When it stops,** on a question only you can answer, an open blocker, or
a gate that won't pass, it says why, and the ticket waits on you in In
progress. Answer or fix what it names, then run `/lunamill-build 12` again
([Troubleshooting](../maintain/troubleshooting.md#the-session-stops-and-says-it-needs-you)).

A build never commits on your default branch, merges, turns auto-merge on,
overrides a verdict, or guesses at an open decision.

## Sizing the work to the change

A change under 30 lines outside tests
([`rules.small-change-lines`](../reference/settings/rules.md#rules)) that
adds no new component, and no new state for something to be in, is small.
It skips writing a design and tasks, the readiness agent's read of the
ticket, and the test reviewers, except on a change to tests or to what is
sent to an outside service. The session's first message says
which path it takes, so you can overrule it.
