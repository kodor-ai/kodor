# A monorepo

This is for a repository that holds several packages, such as Node
packages under `packages/` and Python services under `services/`. A
[session](../reference/glossary.md#the-words) that changes one package
runs that package's checks, not every package's.

Set Lunamill up once, at the root, with the [quick start](quick-start.md).
Then change its [`commands`](../reference/settings/commands.md#commands)
([Your commands](commands.md)) as below.

**If your monorepo has Nx, Turborepo, or Pants,** make your
[gate](../reference/settings/commands.md#commandsgate) one
command that asks it what changed, given
[`$BASE`](../reference/settings/commands.md#commands-for-some-folders),
the commit your branch started from, and skip the steps below:

```yaml
commands:
  gate:
    - npx nx affected -t lint test --base=$BASE
    # Turborepo: npx turbo run lint test --filter="...[$BASE]"
    # Pants: pants --changed-since=$BASE --changed-dependents=transitive test
```

When `lunamill gate` starts with `? Can't tell what changed`, `$BASE` is
empty: run the fetch command that line prints, and run the gate again.

## 1. Write each package's commands

Replace your [`commands.gate`](../reference/settings/commands.md#commandsgate)
with a command for each kind of package:

```yaml
commands:
  gate:
    - npm run -s format:check # from the root, for every change
    - run: npm test
      in: packages/* # in each package, when that package changes
      files: [./**, packages/shared/**, package.json, package-lock.json]
    - run: poetry run pytest -q
      in: services/* # in each service, when that service changes
```

- **`in: packages/*`** makes one command for each folder under
  `packages/`, run inside it.
- **`files`** lists the changed files that run it. `./` is the command's
  own folder, and a pattern without it starts at the root.
- **Writing `files` replaces the default,** a change anywhere in the
  folder, so keep `./**` in it.
- **List what a package reads outside its folder,** such as a shared
  library or the root's lock file. Lunamill looks at which files changed,
  not at what your code imports.

**It worked when** `lunamill gate --dry-run` lists each command, such as
`cd packages/api && npm test`, marked `runs` or `left out`.

## 2. Settle what nothing covers

A changed file that no command's `files` or folder covers runs every
command, since Lunamill can't tell what it might break.
`lunamill config check` lists those files:

```console
$ lunamill config check
? 4 paths are in no gate command's files and not in commands.ignore, so a change to one runs every command:
    .github/             6 files
    scripts/             11 files
    docs/                9 files
    tsconfig.base.json
  Add each to commands.ignore, or to the files of the gate commands it affects.
✓ The settings are valid.
```

For each, add it to the `files` of the commands it could break, such as
`tsconfig.base.json` to `npm test`'s. List one no check needs, such as
`docs/**`, under
[`commands.ignore`](../reference/settings/commands.md#commandsignore). If
you're not sure, leave it: every command runs, which is slow but misses
nothing.

```yaml
commands:
  ignore:
    - .github/**
    - docs/**
```

**It worked when** `lunamill config check` lists only files you chose to
leave, and `lunamill gate --all`, which runs every command once, ends with
`✓ Every gate command passed.` Commit `.claude/lunamill.yaml`.

## What runs from then on

`lunamill gate` runs only what a change sets off:

```console
$ lunamill gate
commands.gate: 2 of 71 run, for the 3 files changed since origin/main
  npm run -s format:check          every change
  cd packages/api && npm test      packages/api/src/orders.ts, and 1 more
- 69 left out, since this change touches none of their files: lunamill gate --dry-run lists each
```

A change to `.claude/lunamill.yaml` runs every command, so a new one is
tried in the pull request that adds it.
[Commands for some folders](../reference/settings/commands.md#commands-for-some-folders)
has every rule.

## The other settings

Split these only when your packages need different ones:

- [`commands.test-one`](../reference/settings/commands.md#commandstest-one),
  [`commands.end-to-end`](../reference/settings/commands.md#commandsend-to-end),
  [`commands.coverage`](../reference/settings/commands.md#commandscoverage),
  and [`commands.relock`](../reference/settings/commands.md#commandsrelock)
  take items with `in`, as the gate does.
- [`site`](../reference/settings/site.md#site) lists a site for each web
  app.
- A [preset](../concepts/presets.md) written for one package applies to
  each with `lunamill preset add NAME --in 'services/*'`.
- Notes for a session about one package go in the coding agent's
  instructions file in that package's folder, such as a `CLAUDE.md`.
