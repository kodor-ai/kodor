# Dependency updates

Each pull request your [dependency bot](../reference/glossary.md#dependency-bot) opens is moved toward merged, by a
run in the cloud three times a day. To do it yourself, type
`/lunamill-deps` in a session.

## What you get

### `lunamill-deps`

**What it does.** Moves every open dependency pull request one step
closer to merged: resolves a conflict with your default branch, fixes
failing checks, and does every change a major version's migration guide
calls for. It opens a ticket for anything it can't fix.

**What it never does.** Merge, approve, or turn auto-merge on, or weaken
a check to make it pass: pin or downgrade the dependency, skip or loosen
a test, lower a coverage threshold, or relax a lint rule or type
setting. When that is the only fix, it opens a ticket instead.

**Minor and patch updates merge themselves.** In a repository with a
dependency bot's settings file, Lunamill turns on auto-merge for each of
the bot's minor or patch updates, and it merges once its required checks
pass ([GitHub Actions](../integrations/github-actions.md#the-jobs) lists
the job). A major version, and an update that names Lunamill, waits for
you.

## What it needs

- A dependency bot that opens pull requests in your repository.
- For the runs in the cloud, what
  [builds in the cloud](cloud-builds.md#what-it-needs) need: your coding
  agent's token, and the token builds act with, or the organization's
  app.
- For updates that merge themselves, a token that can turn auto-merge on:
  the organization's app, or `LUNAMILL_AUTOMERGE_TOKEN`
  ([Secrets](../security/credentials.md#secrets)).

## Turn it on

Add your dependency bot's settings file
([GitHub](../integrations/github.md#dependabot) names it), and run
`lunamill sync`. Commit and push both, open a pull request, and merge it.

**It worked when** `lunamill sync` writes `.claude/skills/lunamill-deps/`.
Once that is merged, the bot's open pull requests are looked after three
times a day.

## How it works

### Dependency bots

Your dependency bot doesn't update Lunamill or a
[preset](../concepts/presets.md): Lunamill's own
[update job](../maintain/updating.md) does. If the bot updates your
workflow files, have it leave Lunamill's alone, or its pull request fails
the "Lunamill files in step" check.
[GitHub](../integrations/github.md#dependabot-and-lunamills-updates) has
the entry for both.

A bot's pull request gets the review verdict's pass only while every
commit on it is the bot's own. Once someone pushes to it, the automated
review reads it like any other.

## When something goes wrong

What `lunamill-deps` can't fix becomes a ticket for you. Under an
organization's app, the bot's pull requests don't merge themselves until
an owner stores the app's key a second time
([GitHub organizations](../integrations/github-organizations.md#limits-that-come-from-github)).

## On your tools

- [GitHub Actions](../integrations/github-actions.md)
- [GitHub](../integrations/github.md)
