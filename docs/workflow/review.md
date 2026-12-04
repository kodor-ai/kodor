# Review and answer

Read the pull request a build opened, and comment as you would on any
other. The answers happen on their own: a session fixes each comment or
rejects it with evidence, resolves its thread, and settles any conflict
with your default branch.

## Who answers

- **A pull request built on your machine:** the session that built it
  watches it, and works each review and conflict as it lands.
- **A pull request built in the cloud:** an
  [Answer run](../security/cloud-runs.md#what-a-cloud-run-is) works a
  review you submit, failing CI, or the
  [automated review](../reviews/automated-review.md), at most four times
  for one pull request. A Conflict run merges your default branch in after
  each push to it, and nightly.

Either way, the session works threads from you, your team, and the
automated review, failed checks, and untested lines when
[`commands.coverage`](../reference/settings/commands.md#commandscoverage) is
set:

- A finding is confirmed by a repro, not by reading.
- Every thread gets a reply before it is resolved, and a rejection cites
  evidence: a quoted source or a failing repro.
- It never resolves a thread it neither fixed nor disproved, calls a
  failing test flaky without reproducing it, or merges.

After two rounds ([`pr-review.rounds`](../reference/settings/pr-review.md#pr-review)),
whatever is still in dispute goes to you.

A conflict is settled by merging your default branch in, never by
rebasing or force pushing. A lock file is rebuilt with
[`commands.relock`](../reference/settings/commands.md#commandsrelock), and a
file a [`resolver` plugin](../concepts/plugins.md#resolver) of yours owns,
by that skill. When the two sides contradict each other, nothing is
pushed: a comment says why, and a ticket is opened, since which side wins
is yours to decide.

## To do it yourself

When the session that built a pull request has closed, start one.

### `lunamill-address-review`

```agent
/lunamill-address-review 15
```

Here 15 is the pull request's number. It works everything above, and calls
`lunamill-resolve-conflicts` when the pull request conflicts.

### `lunamill-resolve-conflicts`

```agent
/lunamill-resolve-conflicts 280
```

It merges your default branch into that pull request, runs the gate, and
pushes.
