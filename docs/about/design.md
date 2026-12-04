# Why it works this way

The reasons behind the choices you run into. You don't need this page to
use Lunamill; read it when something seems odd and you want to know
whether it is deliberate.

## Your agent writes the code; a person approves it

A [cloud build](../reference/glossary.md#build)'s commits name your
[coding agent](../reference/glossary.md#coding-agent) as their author, and the
account whose token pushes them as their committer, which opens the pull
request too. Working alone, that is usually your personal account. A team can
give builds an
[agent account](../cloud/cloud-builds.md#what-a-build-in-the-cloud-does)
instead, so the pull request's author isn't
one of the people who must approve it.

An organization that an owner set up has that agent account already: its
builds act as the organization's own app on the code host. The
[automated review](../reference/glossary.md#automated-review) posts as a different account, so a build can't pass its own
review.

A [session](../reference/glossary.md#session) on your machine commits as
you, since you're steering it, and
`lunamill sync` turns the coding agent's attribution lines off unless your
agent's settings say otherwise. Either way, the person who merges a change
is accountable for it. Lunamill makes their read easy and holds anything
risky for it, and that read is the control.

## The agent and a sign-in are never on the same machine

A session in the cloud reads text others wrote, such as tickets and review
comments, with nobody watching, and that text could talk it into giving
away anything it can read. So a [cloud run](../reference/glossary.md#cloud-run) is three jobs, and the one with
the agent has no sign-in to the code host
([What a cloud run is](../security/cloud-runs.md#what-a-cloud-run-is)).

It costs something: a session can't push as it goes or wait for CI, so
each round of a review is a run of its own, which remembers nothing. In
return, an organization's app key, which acts on every repository the app
is installed on, is never where text could reach it.

## Everything waits for you by default

No pull request merges itself until you list the files that may, under
[`merge.automatic`](../reference/config/merge.md#mergeautomatic). A tool
that merges on its own earns that one file pattern at a time.

## Lunamill's files are copied into your repository

The [skills](../reference/glossary.md#skill), agents, and
[rules](../reference/glossary.md#rules) are written into your repository and checked
for drift. A cloud build starts from your default branch, so the
instructions it follows are ones a person merged.

Every version of the instructions your sessions followed is in your
history, beside the code they built, and an update shows exactly which
instruction changed.

## The workflows are not copied

Your repository holds two short workflow files,
`.github/workflows/lunamill.yml` and
`.github/workflows/lunamill-review.yml`, each calling a workflow in
Lunamill's own repository at the exact version yours names. They hold only
what is your repository's own: its default branch, which parts are on, the
poller's schedule, and its secrets' names.

There are two because the cloud runner runs a pull request's workflow from
the pull request's copy, and what decides a merge must run from the
default branch's copy, where a pull request can't change how it is judged.
The one that runs from the pull request's copy is given no secret.

The version is exact, never a moving one such as `v1`, so a release
reaches your repository only as a pull request you merge
([Updating](../maintain/updating.md#what-happens)).

## Lunamill is installed once on a machine

The `lunamill` command reads the version a repository names in
`.lunamill/config.lock`, the [lock](../reference/glossary.md#lock), and runs that one, downloading it the first time.
It is one file that needs nothing else on the machine. So a repository in
any language carries no package or runtime of Lunamill's, everyone runs the
same version without installing anything after an update, and two
repositories on one machine can be on different versions.

## Skill names start with `lunamill-`

The prefix shows which skill files an update will overwrite and which are
yours, and keeps Lunamill's names from colliding with your own.

## The config holds only what a script computes

Every key in `.lunamill/config.yaml` is something the tool calculates
with: a path pattern, a command, or a number. Anything that needs
judgment, such as when a reviewer applies, stays as prose a session
reads, since a key a session had to interpret would behave
differently from one day to the next.

## The order of the workflow is fixed

You can turn parts off in [the config](../reference/config/README.md),
such as written specs or the automated review. A
[plugin](../concepts/plugins.md) of yours can replace how a ticket is
refined, how a ticket with one of your labels is built, how a test is
proved able to fail, which agents read the tests, and how a file is
rebuilt after a conflict. You cannot reorder the
[six states](../workflow/board.md#the-six-states), add one, or leave one
out.

A step can be replaced because what it hands to the next can be written
down and checked by a script: a refined ticket is refused until its body
has the sections a build reads, whichever skill refined it. An order of
your own would be one more path each skill has to handle, and a skill is
instructions, which can't be unit tested.

A board's columns can still be yours: mapping names is cheap. Your coding
agent suggests which column shows each state once, when `lunamill init`
sets up your board
([You already have a board](../workflow/board.md#you-already-have-a-board)),
and after that it's an ordinary key.

## What a session noticed waits in its pull request

A session lists what else it noticed in its pull request, and opens no
ticket for it: you [decide there](../workflow/follow-ups.md). A ticket for
each cost a review and a merge per one-line fix, while deciding on the pull
request takes seconds, with the change in front of you.

## Three version numbers

| Number                             | Where it is                               | Changes when                         |
| ---------------------------------- | ----------------------------------------- | ------------------------------------ |
| Lunamill's, the one the lock names | `config.lock` and the two workflow files  | Every release                        |
| The config file's                  | `version:` at the top of `config.yaml`    | A key is renamed or moved            |
| The comment markers'               | In the comments Lunamill posts on tickets | The format of those comments changes |

Below `1.0.0`, a release may change anything, and its notes say what. The
config file has its own version so a release that doesn't touch its
shape never asks you to change it, and the markers have one because old
comments stay in your tickets for good.

## Secrets are named for what they do

Everything Lunamill owns starts with `LUNAMILL_` and says its purpose,
such as `LUNAMILL_BOARD_TOKEN`, so you can tell which secrets it needs and
which are safe to delete.
