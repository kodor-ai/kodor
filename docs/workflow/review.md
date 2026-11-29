# Review and answer

Read the pull request a build opened, and comment as you would on any
other. A session answers every comment, fixed or rejected with evidence,
and resolves its thread.

```text
/lunamill-address-review 15
```

Here 15 is the pull request's number. The session that built it runs
this after every push without being asked.

**It worked when** every thread has a reply and is resolved, and the
checks pass.

## `lunamill-address-review`

It works everything between a pull request and its merge: threads from
you, your team, and the [automated review](../reviews/automated-review.md),
failed checks, conflicts, and untested lines when
[`commands.coverage`](../reference/settings/commands.md#commandscoverage) is
set.

- A finding is confirmed by a repro, not by reading.
- Every thread gets a reply before it is resolved, and a rejection cites
  evidence: a quoted source or a failing repro.
- It never resolves a thread it neither fixed nor disproved, calls a
  failing test flaky without reproducing it, or merges.

After two rounds ([`rules.review-rounds`](../reference/settings/rules.md#rules)),
whatever is still in dispute goes to you. In the cloud, an
[Answer run](../cloud/cloud-builds.md#what-a-build-in-the-cloud-does) does
the same for a review you submit, or for CI or the automated review, at
most four times for one pull request.

## `lunamill-resolve-conflicts`

It merges your default branch into a pull request that conflicts with it,
runs the gate, and pushes, never rebasing or force pushing. A lock file is
rebuilt with
[`commands.relock`](../reference/settings/commands.md#commandsrelock), and a
file a [`resolver` plugin](../concepts/plugins.md#resolver) of yours owns,
by that skill. When the two sides contradict each other, it pushes
nothing, comments why, and opens a ticket, since which side wins is yours
to decide.

`lunamill-address-review` calls it, or you run it for one pull request:

```text
/lunamill-resolve-conflicts 280
```

**It worked when** the pull request no longer conflicts and its checks
pass. In the cloud, a run looks for conflicts after each push to your
default branch, and nightly.
