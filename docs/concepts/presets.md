# Presets

A preset holds the settings several repositories share, and any agents and
skills of yours those settings name. A repository that follows one gets a
pull request whenever it changes. [Write a preset](writing-a-preset.md)
says how to make one.

```yaml
version: 1
repository: acme/billing
presets:
  - acme/lunamill-config # what every Acme repository shares
  - acme/lunamill-config//node # extra settings for Acme's Node repositories
commands:
  gate:
    - npm run check # this repository's own
```

A preset's name is the repository on your code host that holds it,
`OWNER/NAME`, and one in a folder adds `//` and the folder. Settings stack
in this order, each over the one before, and `lunamill sync` writes the
result into the lock:

**Lunamill's defaults → each preset → your file → the lock**

## Adding a preset

```bash
lunamill preset add acme/lunamill-config//node
```

It shows what the preset would change here, and asks before it changes
anything:

```text
acme/lunamill-config//node at 3f9c2e1, from November 20, would change these settings here:

  added
    plugins.build.reviewers    + node-deps-reviewer
  replaces the default
    rules.review-rounds        2 → 3
  disagrees with acme/lunamill-config
    rules.small-change-lines   acme/lunamill-config: 40   this preset: 30
  replaced by your .claude/lunamill.yaml
    commands.gate              yours: npm run check   this preset's: npm test

  writes .claude/agents/node-deps-reviewer.md

Choose:
  rules.small-change-lines: 30 from this preset, or 40 from acme/lunamill-config? [30/40] 30
  commands.gate: keep yours, or drop it and use this preset's? [keep/drop] keep

Apply? [y/N] y
✓ Added acme/lunamill-config//node to .claude/lunamill.yaml, pinned at 3f9c2e1 in .claude/lunamill.lock.
```

The preset is pinned to its newest commit, and added at the end of the
list. Outside a terminal nothing changes unless you add `--yes`, which
keeps your own settings and lets the later preset win, and `--dry-run`
only shows the summary.

**It worked when** `lunamill config explain` marks the preset's values
with its name:

```yaml
rules:
  small-change-lines: 30 # acme/lunamill-config//node, chosen over acme/lunamill-config
```

Commit `.claude/lunamill.yaml`, `.claude/lunamill.lock`,
`.claude/lunamill.choices.yaml` if you chose, and the files it wrote.
`lunamill init` adds presets the same way as it sets a repository up
([Run `lunamill init`](../get-started/repository.md#run-lunamill-init)).
In a monorepo, `--in 'services/*'` applies a preset to some folders only
([How presets combine](#how-presets-combine)).

## Your choices

Each answer where two presets disagree is kept in
`.claude/lunamill.choices.yaml`, which you commit but don't edit:

```yaml
rules.small-change-lines: acme/lunamill-config//node
```

A choice names the preset, not its value, so when that preset later
changes 30 to 25, you get 25 without being asked. To see and change every
choice, run `lunamill preset choices`, or record one without questions
with `lunamill preset choose rules.review-rounds acme/lunamill-config//node`.

## When a preset changes

A merge into the preset's default branch reaches each repository that
follows it as a pull request from the
[update job](../maintain/updating.md#what-happens), which moves the pin and
says what changes:

```text
acme/lunamill-config 3f2a91c → 8d04e7b

Changes here:
- plugins.build.reviewers: + acme-a11y-reviewer,
  which wrote .claude/agents/acme-a11y-reviewer.md

Needs a choice:
- rules.review-rounds: acme/lunamill-config now sets 2, and
  acme/lunamill-config//node sets 3. 3 applies, from the later
  preset, until you choose.
```

It is safe to merge as it stands. To choose otherwise, run
`lunamill preset choices` on its branch and push what it wrote. It never
merges itself, and closing it keeps the commit you have.

The job needs [builds in the cloud](../cloud/cloud-builds.md); without
them, run [`lunamill update`](../maintain/updating.md#doing-it-yourself)
yourself. A preset with a problem opens no pull request: the job fails
with the line that says what is wrong.

## Removing a preset

```bash
lunamill preset remove acme/lunamill-config//node
```

It shows a summary and asks first, as `preset add` does, then removes the
preset, its choices, and the files it shipped, and syncs. It reads only
your repository, so it works even when the preset's repository is gone.
**It worked when** `lunamill config explain` no longer names the preset.

## How presets combine

| Kind of setting                                                                                          | What applies when more than one sets it                                                    |
| -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| A single value, such as [`rules.small-change-lines`](../reference/settings/rules.md#rules)               | The later preset's, unless you [chose](#your-choices) another. Your own file wins over all |
| A list of commands, such as [`commands.gate`](../reference/settings/commands.md#commandsgate)            | One whole list: the later preset's, unless you chose another                               |
| A list of plugins or [`approval-policies`](../reference/settings/approval-policies.md#approval-policies) | Every one from every list                                                                  |
| A list of values, such as [`auto-merge.deny`](../reference/settings/auto-merge.md#auto-merge)            | Every value, each once                                                                     |
| A setting that names its tool with `type`, such as [`tickets`](../reference/settings/tickets.md#tickets) | The whole setting from one place                                                           |
| An agent, skill, or policy file a preset ships                                                           | The later preset's, unless you chose another. A file your repository wrote always stays    |

A preset added with `--in` is for its folders only. Its commands run in
each folder after the ones that apply without it, its paths start at each
folder, and it can set only commands, sites, plugins, and approval
policies ([`presets`](../reference/settings/presets.md#presets)).

To leave out a plugin or an approval policy a preset adds, name it in your
own file with `off: true`, then sync:

```yaml
plugins:
  build:
    reviewers:
      - agent: acme-security-reviewer
        off: true
```

## Who can read a preset

A preset's repository is read only when you add it, when an update looks
for a newer commit, and when a pull request moves its pin. Everything else
reads the lock and the copies in your repository, so a preset's
repository that is deleted or made private stops only its updates.

| Whose preset it is                           | How your machine reads it | How a run in the cloud reads it                                                                                                               |
| -------------------------------------------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Your repository's owner's, public or private | With your sign-in         | With the [build token](../security/credentials.md), or the [organization's App](../integrations/github-organizations.md) where it can read it |
| Another owner's, and public                  | With no sign-in           | With no sign-in                                                                                                                               |
| Another owner's, and private                 | It is refused             | It is refused                                                                                                                                 |

## A preset from someone else

Any public repository with a `lunamill-preset.yaml` is a preset, added by
its address. Read it first: it brings commands Lunamill runs on your
machines and in CI, and files your sessions follow.

It is pinned to a commit, only a person at a terminal can add it, since
`--yes` is refused, and every update is a pull request. A private preset
of another owner can't be followed: keep a copy in a repository of your
own, and add that.
