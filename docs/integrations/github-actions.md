# GitHub Actions

The cloud runner: the workflows that run the automated review, the board
sync, builds in the cloud, and Lunamill's other jobs. They run on GitHub's
own runners, so there is nothing to install.

## Set it up

`lunamill sync` writes the two workflow files, and `lunamill init` stores
the secrets each part needs
([Run `lunamill init`](../get-started/repository.md#run-lunamill-init)).

## What setup adds

### Workflows

`lunamill sync` writes two files under `.github/workflows/`, whichever
parts are on:

- **`lunamill.yml`** holds every run that uses Claude Code, and everything
  judged from your default branch's copy, so a pull request can't change
  how it is judged.
- **`lunamill-review.yml`** checks that Lunamill's files are in step. GitHub
  runs it from the pull request's copy, so it gets no secret.

Each calls a workflow in `lunamill-ai/lunamill` at the version
`.claude/lunamill.lock` names, so an update changes one line.

#### The jobs

A job whose part is off is skipped. Times are UTC.

| Job                                | When it runs                                                                                                                              |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Lunamill files in step             | Every pull request, and each push to the default branch                                                                                   |
| Review                             | A pull request is marked ready, and each push after, with [`pr-review`](../reference/settings/pr-review.md#pr-review) on                  |
| The review's verdict               | Each pull request event, and the `verdict-override` label                                                                                 |
| Requiring the verdict              | A push to the default branch, with `pr-review` on                                                                                         |
| Who merges                         | Pull request events, with [`auto-merge.allow`](../reference/settings/auto-merge.md#auto-merge) set                                        |
| Dependabot's auto-merge            | Dependabot's pull requests                                                                                                                |
| Telling the other repositories     | A pull request of a [ticket across repositories](../workflow/across-repositories.md) opens or closes                                      |
| The board sync                     | Lunamill's commands, pull request events, and 07:00, with [`tickets.board`](../reference/settings/tickets.md#tickets) set                 |
| Open the ticked tickets            | A pull request merges with [follow-ups](../workflow/follow-ups.md) ticked                                                                 |
| The poller                         | Every [`builds.poll-minutes`](../reference/settings/builds.md#builds) minutes, with `builds.trigger: github-action`                       |
| Build                              | The poller, `lunamill build N`, or by hand                                                                                                |
| Answer                             | A review by someone who can write, or failed CI or asked-for changes on a pull request a build in the cloud opened                        |
| Finding the conflicts              | A push to the default branch, and 09:00. It starts a Conflict run for each pull request that conflicts                                    |
| Finding Dependabot's pull requests | 01:00, 13:00, and 19:00. It starts a Dependency run for each one open                                                                     |
| Updates                            | 01:00, 13:00, and 19:00. It opens a pull request for a new release or a changed preset ([Updating](../maintain/updating.md#what-happens)) |

Build, Review, Answer, Conflict, and Dependency use Claude Code, each as
[three jobs](../security/cloud-runs.md#what-a-cloud-run-is). The
Dependabot jobs run once `.github/dependabot.yml` exists.

"Lunamill files in step" fails when Lunamill's files differ from what your
settings would write, or while `lunamill.yml` is switched off:

```text
GitHub switched lunamill.yml off after 60 days with no activity, so nothing posts "Review verdict" here. Enable it on the Actions tab, or run: gh workflow enable lunamill.yml. Then push a commit to this pull request.
```

"Requiring the verdict" makes "Review verdict" required from the first
push after the setup merges: in an organization through the `lunamill`
property, and on your own account as a ruleset, with your build token.
Where it can't, a line starting `?` says who does it.

In a pull request's checks, a job shows under its group, as in
`lunamill / Default branch / Build / Session`:

| Group            | Its jobs                                                                                                                                                                                                                                                                                                                     |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| None             | Review and Answer, each three jobs, and Approve what an approval policy found                                                                                                                                                                                                                                                |
| `Pull request`   | Record the verdict, the [approval policies](../reviews/approval-policies.md)' Read the change for the approval policies, Run the approval policies' commands, Run an approval policy's agent, and Post the approval policies' status, Classify risk (Who merges), and Enable auto-merge (Dependabot's auto-merge)            |
| `Tickets`        | Tell the other repositories, Sync the board, and Open the ticked tickets                                                                                                                                                                                                                                                     |
| `Default branch` | Lunamill files in step, Require the verdict, Build, Find the conflicts, Conflict, Find the dependency pull requests, Dependency, Open the updates' pull requests, Start the Ready tickets, and Unknown job, which fails a run started by hand with a job it doesn't know ([Starting a job by hand](#starting-a-job-by-hand)) |

"Review verdict", "Automated review", "Approval policies", and "Who
merges" are statuses, not jobs, and a branch rule can require one.

#### With a part off

- **With the review off,** each pull request gets a passing "Review
  verdict" that reads "The automated review is off".
- **With builds in the cloud off,** meaning no build token and no App's
  key, a run a pull request started passes and says so, and one a person or
  the poller started fails:

  ```text
  #31 waits for an answer, and no build token is set, so no session ran. Builds in the cloud are off: lunamill init turns them on.
  No build token: set the secret LUNAMILL_BUILD_TOKEN, or LUNAMILL_BOARD_TOKEN.
  ```

#### What a job installs

Each job installs the version of Lunamill your repository names. The
Session job also runs `npm ci` when your root has a `package-lock.json`,
then [`commands.build-setup`](../reference/settings/commands.md#commandsbuild-setup),
then Claude Code. Node is `engines.node` from `package.json`, or 22.

### An organization's poller

`lunamill init --org` writes `.github/workflows/lunamill-poller.yml` into
the organization's `lunamill-config`. It reads the organization's board
and starts the build of each ticket in Ready, in every repository
([The poller](../cloud/builds-from-the-board.md#the-poller)).

## Tokens and secrets

The Session job gets only the coding agent's token and your own secrets,
such as the one your `.npmrc` reads. The jobs that write to GitHub get the
App's key or the build token
([What each job holds](../security/cloud-runs.md#what-each-job-holds)).

### Who a cloud session acts as

**With an organization's App,** each job makes a token from the App's key.
A build's pull request and comments are the App's, and its commits name
Claude as author and the App's bot, such as `lunamill-acme[bot]`, as
committer. Where the App isn't installed, Prepare fails:

```text
Lunamill's app for acme is not installed on acme/web. An owner of acme adds it: https://github.com/organizations/acme/settings/installations
```

**Without one,** it acts as the owner of `LUNAMILL_BUILD_TOKEN`, or
`LUNAMILL_BOARD_TOKEN`, and its commits name Claude as author and that
account as committer. For builds as an account of their own, store that
account's token.

**Either way,** the commits are unsigned, and the review posts its verdict
with the workflow's own token, so a build can't pass its own review. The
variable `LUNAMILL_BUILD_MODEL` chooses the model.

## What Lunamill can and cannot do there

GitHub runs `lunamill.yml` as your default branch has it, so a session
can't change it
([A change to a workflow file](../cloud/cloud-builds.md#a-change-to-a-workflow-file)).

## Limits that come from GitHub

- **A job stops at 6 hours,** so a
  [`session-minutes`](../reference/settings/session-minutes.md#session-minutes)
  above 350 does nothing.
- **Scheduled runs come every five minutes at most,** and can start late.
- **A fork's pull request gets no secrets,** so no session runs on it, and
  its verdict waits for a person.
- **A public repository needs an Actions policy** from December 2, 2026
  ([A public repository](github.md#a-public-repository)).
- **A private repository is billed each job rounded up to a minute,** so a
  cloud run costs at least three, and so does each push the approval
  policies read ([What a run costs](../cloud/cloud-builds.md#what-a-run-costs)).
- **GitHub switches off a public repository's scheduled workflow after 60
  days with no activity,** and every job in `lunamill.yml` with it. Enable
  it, then push a commit to each pull request with no verdict.
- **A trigger can't read the default branch's name,** so after renaming it,
  run `lunamill sync`.
- **The workflow's own token can be write in an older repository.** Make it
  read-only; `lunamill doctor` checks.
- **A run's artifacts are kept up to seven days,** and anyone signed in to
  GitHub can download a public repository's.

## When something goes wrong

- **The poller's comment says "Could not start a build ... answered
  403":** give the token the scopes
  [Secrets](../security/credentials.md#secrets) names.
- **A review on a pull request that conflicts starts nothing,** since
  GitHub runs no workflow for it. Once a Conflict run clears it, start the
  answer by hand.

## By hand

### Starting a job by hand

On the Actions tab, open the "Lunamill" workflow and choose "Run workflow":

- **A build:** type the ticket's key, such as `12`, in the ticket field.
- **`answer`, `conflict`, or `dependency`:** type it as the job, with the
  pull request's number, and for `answer` a review's number if you like.
- **`conflicts`, `dependencies`, `updates`, `board`, or `poller`:** type it
  as the job.

### The automated review

1. Store your Claude token as `CLAUDE_CODE_OAUTH_TOKEN`
   ([Secrets](../security/credentials.md#secrets)).
2. Write `pr-review: true` in `.claude/lunamill.yaml`, and run
   `lunamill sync`.
3. Optionally, write `.github/review-notes.md`: what a reviewer must know
   that your `CLAUDE.md` doesn't say.

**It worked when** a pull request you mark ready gets the review's
comments and a "Review verdict" status.

### Builds in the cloud

1. Store your Claude token as `CLAUDE_CODE_OAUTH_TOKEN`.
2. Store a GitHub token that can push as `LUNAMILL_BUILD_TOKEN`, or as
   `LUNAMILL_BOARD_TOKEN` with the `workflow` scope.

**It worked when** `lunamill build 12` prints a run's link, and the run
opens a pull request. To start builds from the board, set
[`builds.trigger`](../reference/settings/builds.md#builds)
([Builds from the board](../cloud/builds-from-the-board.md)).
