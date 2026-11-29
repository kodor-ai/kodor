# Automated PR review

Every pull request you mark ready is read by your coding agent in the
cloud, which comments on what it finds and posts a verdict. A merge waits
for that verdict.

## What you get

Comments, and a "Review verdict" status that passes the pull request or
asks for changes, which a [session](../reference/glossary.md#session) then answers
([Review and answer](../workflow/review.md)).

## What it needs

A cloud runner, and your coding agent's token stored where it reads it,
or the organization's.

## Turn it on

Run `lunamill init` and check "An automated review of every pull
request". It asks for the coding agent's token, stores it, and opens a
pull request with the change
([Set up a repository](../get-started/repository.md)).

**It worked when** the next pull request you mark ready gets the review's
comments and a "Review verdict" status.

## How it works

- **The verdict is required** once the setup's pull request merges, where
  `lunamill init`'s token can require it. Where it can't, init's
  [Left to do](../get-started/repository.md#what-is-left-for-you) says how.
- **Tell the reviewer what to check beyond your `CLAUDE.md`** in
  `.github/review-notes.md`, such as how to run one test file.
- **Override a verdict for one commit** with the `verdict-override`
  label, which only a person adds ([Merge](../workflow/merge.md)).
- **Each push to a ready pull request is reviewed again,** and each review
  is a session in the cloud
  ([What a run costs](../cloud/cloud-builds.md#what-a-run-costs)). Keep
  pushing to a draft while work goes on.

## Its settings

```yaml
pr-review: true # false turns the review off; its status then passes
```

`lunamill init` writes [`pr-review`](../reference/settings/pr-review.md#pr-review).
After changing it yourself, run `lunamill sync`.

## When something goes wrong

A review that never starts, or stops at once, is usually the coding
agent's token:
[A review or a build in the cloud stops at once](../maintain/troubleshooting.md#a-review-or-a-build-in-the-cloud-stops-at-once).

## On your tools

- [GitHub Actions](../integrations/github-actions.md)
- [Claude Code](../integrations/claude-code.md)
- [GitHub](../integrations/github.md)
- [GitHub organizations](../integrations/github-organizations.md)
