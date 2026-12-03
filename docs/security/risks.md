# Risks that remain

What a session could still do once Lunamill's limits hold depends on
where it runs. This page says what each place leaves open, and what your
repository's settings have to close.

## In the cloud

A [session](../reference/glossary.md#session) in the cloud holds no sign-in, reaches only the npm registry
and the hosts under [`cloud.allowed-hosts`](../reference/settings/cloud.md#cloudallowed-hosts),
and a job with no AI checks what it left
([How a cloud run is contained](cloud-runs.md)). It reads tickets,
comments, changelogs, and code, and any of them could hold text meant to
take it over. A hijacked session could still:

- **Write bad code,** which your CI and your read of it catch.
- **Talk the automated review into "ready",** when the session is the
  review's. A pull request merges itself only where you allowed it, with
  [`merge.automatic`](../reference/settings/merge.md#mergeautomatic) patterns, or as a dependency
  bot's [minor or patch update](../cloud/dependency-updates.md), so one of
  those could merge.
- **Post on its own ticket and pull request,** open a new ticket from a
  Conflict or Dependency run, and resolve its own threads.
- **Use up session minutes,** up to
  [`cloud.max-minutes`](../reference/settings/cloud.md#cloudmax-minutes).
- **Close another ticket** through words hidden in a commit, when you
  merge its pull request. Publish refuses the usual wordings and asks the
  code host what the pull request would close, but the merge's own
  message, written when you merge, can hold words neither reads. You'd
  reopen that ticket.
- **Give away what it read,** three ways: by publishing a package to npm
  with a token planted in what it reads, through a host under
  `cloud.allowed-hosts`, or in its own comments and commits, which nothing
  scrubs. What it read can be a secret handed to the session, the code
  of the ticket's other repositories, or a private
  [preset](../concepts/presets.md), and in a public repository its
  comments are public.

Nobody has been asked to break the agent's sandbox, which
[its vendor](https://code.claude.com/docs/en/sandboxing) calls "not a
complete isolation boundary". A session that got out would still find no
key to your code host.

## On your machine

A session has your sign-in and your network, and acts as you. Lunamill's
[guards](../reference/glossary.md#guard) are tripwires, not locks: they stop the ordinary ways of doing
these, not a script written to get around them.

- Committing or pushing to your default branch, and force pushing.
- Committing while
  [`commands.before-commit`](../reference/settings/commands.md#commandsbefore-commit)
  fails.
- Adding the `verdict-override` or `policy-override` label.
- Reading Lunamill's [credentials file](credentials.md#the-file-on-your-machine).
- Posting a bare HTML tag in a ticket's or a pull request's text.

Nothing stops the rest of what your account can do, merging a pull
request whose required checks pass included. Your coding agent's
permission prompts, which you approve, are the control, and so is your
read of what a session did before you merge.

## Your repository's settings

- **Make your CI's own token read-only.** The verdict is trusted from its
  account, and an older repository's token may still write
  ([GitHub Actions](../integrations/github-actions.md#limits-that-come-from-github)).
  `lunamill doctor` checks it.
- **Give CI no secret you wouldn't give a session.** A build's commits
  run in your CI like anyone's. Make each secret a session's commands
  read, such as your registry's, read-only.
- **Require your review on every workflow change,** with a `CODEOWNERS`
  rule ([GitHub](../integrations/github.md#waiting-for-you-on-every-change-to-a-workflow)
  has the steps). A workflow a pull request adds from a branch can pass
  "Review verdict" and "Approval policies" itself, and one from a fork
  for a few seconds after each push.
- **Give write access carefully.** A session takes instructions from
  anyone your code host says can write to the repository.
- **Read update pull requests as carefully as code.** An update delivers
  instructions that run with your tokens.
- **Keep your tests strong.** Weak tests make for confident, wrong pull
  requests.
