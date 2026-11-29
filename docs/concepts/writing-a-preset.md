# Write a preset

A preset is a folder in a repository on your code host that holds the
settings several repositories share ([Presets](presets.md)). Write it,
check it, and merge it, and each repository that follows it gets a pull
request.

## Making the repository

1. **Create a repository,** or use one you have. Name it `lunamill-config`
   and `lunamill init` finds it in every repository of the same owner. For
   an organization,
   [`lunamill init --org`](../get-started/organization.md#set-an-organization-up-once)
   creates it with a first preset.
2. **Write `lunamill-preset.yaml` at its root.** It takes the same
   settings as `.claude/lunamill.yaml`
   ([Settings](../reference/settings/README.md#every-setting)), except the
   [three it can't set](#what-a-preset-cant-set), so a line moves between
   the two unchanged. This one shares the board, and how builds name branches with
   [`code-host.branch-name`](../reference/settings/code-host.md#code-host):

   ```yaml
   # The preset for every acme repository.
   version: 1 # the settings version, as in .claude/lunamill.yaml
   tickets: # the ticket system and board every repository shares
     type: github
     board: 7
     columns: # the column that shows each state
       backlog: Backlog
       refining: In refinement
       ready: Ready
       building: In progress
       review: In review
       done: Done
   code-host:
     type: github
     branch-name: "feature/{user}/{ticket}" # how a build names its branch
   rules:
     small-change-lines: 40 # the size of a small change
   plugins:
     build:
       reviewers:
         - agent: acme-security-reviewer # shipped in agents/ below
           files:
             - src/**
   ```

   With [`tickets`](../reference/settings/tickets.md#tickets) in a preset, `lunamill init` asks no repository that
   follows it about tickets or a board, and one
   [poller](../cloud/builds-from-the-board.md#the-poller) starts all their
   builds. Init also shows the first-line comment beside the preset's name.

3. **Add the agents and skills its settings name** beside it, and each
   approval policy's files
   ([Approval policies](../reviews/approval-policies.md#ship-a-policy-in-a-preset)).
   `lunamill sync` copies them into each repository that follows it.
4. **For a second preset,** such as one for Node repositories, add a folder
   with its own `lunamill-preset.yaml`. Its name is
   `acme/lunamill-config//node`.

   ```text
   acme/lunamill-config
   ├── lunamill-preset.yaml           # the preset acme/lunamill-config
   ├── agents/
   │   └── acme-security-reviewer.md  # agents/NAME.md
   ├── skills/
   │   └── acme-refine/SKILL.md       # skills/NAME/SKILL.md
   ├── approval-policies/
   │   └── licenses/                  # approval-policies/NAME/
   └── node/
       └── lunamill-preset.yaml       # the preset acme/lunamill-config//node
   ```

A preset names no version of Lunamill. One that uses a setting a
repository's version doesn't know stops `lunamill preset add` and
`lunamill update` there, with that setting's name.

## What a preset can't set

[`repository`](../reference/settings/README.md#repository),
[`auto-merge.allow`, and `auto-merge.commands`](../reference/settings/auto-merge.md#auto-merge)
belong to each repository, since they decide who a session takes
instructions from and what merges without a person. A preset also can't
name another preset, so each repository lists every preset it follows, in
one place.

## Checking and releasing

In a checkout of the preset's repository, run:

```console
$ lunamill preset check
lunamill-preset.yaml        1 agent, 1 skill
node/lunamill-preset.yaml   no agents or skills
```

**It worked when** it lists every preset and nothing else. A problem gets a
line saying what to change, and the command fails:

```text
node/lunamill-preset.yaml: auto-merge.allow: a preset can't set this. Remove it, and set it in each repository that wants it
```

In an organization's `lunamill-config`, it also fails when the poller
workflow's schedule differs from
[`builds.poll-minutes`](../reference/settings/builds.md#builds).

Then merge it: a merge into the default branch is the release, and each
repository that follows the preset gets a pull request
([When a preset changes](presets.md#when-a-preset-changes)). To try a change
in one repository first, put it in a folder of its own, such as `next/`,
and follow `acme/lunamill-config//next` there.
