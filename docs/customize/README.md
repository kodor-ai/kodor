# How Lunamill fits your repository

For someone about to change how Lunamill works in their repository. At
the end you know which of its files are Lunamill's and which are yours,
what the rules are, and which page of this section changes each part.

## The settings file

Everything you can change is in one file, `.claude/lunamill.yaml`, which
`lunamill init` writes when you set Lunamill up.
[Settings](../reference/settings/README.md) lists every key.

`lunamill sync`, the command that writes Lunamill's files into your
repository, combines Lunamill's defaults, each [preset](#presets) in the
order listed, and your own settings. It writes the result into
`.claude/lunamill.lock`, which you commit and never edit. Every command
reads its settings from the lock, so it has to be up to date: after you
change a setting, a command stops until you sync, and tells you so:

```text
.claude/lunamill.yaml changed since the last sync. Run: lunamill sync
```

## What the sync copies in

`lunamill sync` writes Lunamill's own skills, agents, and rules into your
repository, all named `lunamill-...`, and two short CI workflow files,
which call Lunamill's own jobs at the version your lock names. You do not
edit them.

- **A skill** is a set of instructions a
  [session](../reference/glossary.md#the-words), one conversation with
  your coding agent, follows, such as
  `/lunamill-build 12`. **An agent** is a separate reviewer a session
  launches, which reads and reports and changes nothing.
  [Skills and agents](../reference/skills.md) lists each one.
- **The rules** are the process every session follows, whatever the
  ticket: how small a change can be and still skip the heavier steps,
  such as a spec and the test reviewers' read, how
  a branch is pushed and reviewed, how many rounds of review comments a
  session answers before it hands the rest to you, and what it does with
  something it noticed along the way. They are in
  `.claude/lunamill/rules.md`, which one line in your agent's instructions
  file, such as `CLAUDE.md`, imports.

You can change the rules in two ways. The size of a small change and the
number of review rounds are numbers you set under
[`rules`](../reference/settings/rules.md#rules). Anything else you change
in your own instructions for the coding agent, such as `CLAUDE.md`, which
win over Lunamill's rules. [The rules Lunamill follows](rules.md) has the
steps.

## What you add

Three parts are yours, and each is optional.

### Plugins

A plugin is one of your own skills or agents that Lunamill calls at a
set moment, such as a reviewer for one part of the code, so what only
your project knows is part of every build. You write it where your coding
agent reads skills and agents, and name it under
[`plugins`](../reference/settings/plugins.md#plugins). Lunamill never
copies over your files, and an update never touches them.

### Presets

Without a preset, every repository of a team repeats the same lines, such
as the board's number in
[`tickets.board`](../reference/settings/tickets.md#tickets), the size limit
in [`rules.small-change-lines`](../reference/settings/rules.md#rules), the
way your team names branches in
[`code-host.branch-name`](../reference/settings/code-host.md#code-host), and
the same [reviewer plugins](plugins.md#reviewer). Changing one of them
means a pull request in every repository, and nothing shows which ones
have fallen behind.

A preset is a folder in a repository on your code host that holds the
settings those repositories share, along with any agents and skills of
your own that the settings name. A repository names it under
[`presets`](../reference/settings/presets.md#presets) and keeps only what
is its own. The lock pins each preset to one commit of its repository, so
a preset changes in your repository only when a pull request moves that
pin.

### Specs

Each change your users will see is built from a Spec in its ticket:
numbered "When this, then that" lines that
[refinement](../workflow/refine.md) writes, and its pull
request names the test that checks each one. A
[spec tool](../reference/glossary.md#the-tools), if you turn one on, also
keeps a copy of each Spec in your repository.

## The pages

- [Your commands](commands.md): the commands that check a change, which
  every build runs.
- [The rules Lunamill follows](rules.md): change a rule's number, or
  anything else about it, and check what the change does.
- [Plugins](plugins.md): your own skill or agent, called at a set moment
  of every build.
- [Presets](presets.md): follow the settings your team shares, and get a
  pull request whenever they change.
- [Write a preset](writing-a-preset.md): make a preset that every
  repository can add.
- [Specs](specs.md): when a ticket gets a Spec, and whether your
  repository keeps a copy, which needs a spec tool and runs in each
  build.
- [Any language](any-language.md): a repository written in a language
  other than JavaScript.
- [A monorepo](monorepo.md): a repository of several packages, where a
  change runs only its own package's checks.
