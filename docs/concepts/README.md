# How Lunamill fits your repository

Lunamill keeps everything you can change in one settings file, and copies
its own skills, agents, and rules in beside your code. This page says which
files are yours, what the rules are, and what you can add.

## The settings file

Everything you can change is in `.claude/lunamill.yaml`, which
`lunamill init` writes. [Settings](../reference/settings/README.md) lists
every key. After you change one, run:

```bash
lunamill sync
```

The sync combines Lunamill's defaults, each [preset](presets.md), and your
file into `.claude/lunamill.lock`, which you commit and never edit. Every
command reads the lock, so until you sync, a command stops and says so:

```text
.claude/lunamill.yaml changed since the last sync. Run: lunamill sync
```

## What the sync copies in

`lunamill sync` also writes Lunamill's own skills, agents, and rules into
your repository, each named `lunamill-...`, and two short CI workflow files
that call Lunamill's jobs at the version your lock names. You don't edit
them.

- **A skill** is a set of instructions a
  [session](../reference/glossary.md#session) follows, such as
  `/lunamill-build 12`. **An agent** is a reviewer a session launches,
  which reads and reports and changes nothing.
  [Skills and agents](../reference/skills.md) lists each one.
- **The rules** are the process every session follows: how small a change
  can be and still skip the heavier steps, how a branch is pushed and
  reviewed, how many rounds of review a session answers, and what it does
  with what it noticed. They are in `.claude/lunamill/rules.md`, which one
  line in `CLAUDE.md` imports.

### Changing the rules

Two rules hang on a number: the size of a small change, under
[`rules`](../reference/settings/rules.md#rules), and the rounds of review
a session answers, under [`pr-review`](../reference/settings/pr-review.md#pr-review).
Set either, then sync:

```yaml
rules:
  small-change-lines: 40
pr-review:
  enabled: true
  rounds: 3
```

Change any other rule in your own `CLAUDE.md`, which wins over Lunamill's
rules. Write it under a heading named for the rule and ": this
repository", such as "Small changes: this repository", which is where
Lunamill's rules look for yours.

## What you add

Plugins and presets are optional. Specs need nothing turned on, and a
spec tool that keeps a copy of each is optional.

### Plugins

A [plugin](plugins.md) is one of your own skills or agents that Lunamill
calls at a step of the workflow, such as a reviewer for your database
migrations.
You name it under [`plugins`](../reference/settings/plugins.md#plugins),
and an update never touches it.

### Presets

A [preset](presets.md) holds the settings several repositories share, such
as the board and your reviewers, in a folder on your code host. Each
repository names it under
[`presets`](../reference/settings/presets.md#presets) and keeps only what
is its own.

### Specs

Each change your users will see is built from a [Spec](specs.md) in its
ticket: numbered "When this, then that" lines, each checked by a test the
pull request names.
