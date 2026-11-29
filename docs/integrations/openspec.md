# OpenSpec

The spec tool: it keeps each ticket's Spec in your repository, as well as
in the ticket. It is optional ([Specs](../concepts/specs.md)).

## What Lunamill uses it for

Each build writes the ticket's Spec into `openspec/specs/`, with
[OpenSpec](https://github.com/Fission-AI/OpenSpec), so that folder always
says what your project does, readable without opening a ticket.

## You need

Node, which Lunamill needs anyway. Your repository can be in any language.

## Set it up

Choose OpenSpec when `lunamill init` asks "Which spec tool do you use?".
To turn it on later, write
[`specs: openspec`](../reference/settings/specs.md#specs) in your settings
and run `lunamill init` again.

**It worked when** init prints `Installed @fission-ai/openspec.` and your
`package.json` lists it.

## What setup adds

- OpenSpec as a development dependency, when `package.json` doesn't list
  it.
- In a repository with no `package.json`, a small private one first, and
  `node_modules/` in your `.gitignore`.
- The folder `openspec/`, which the builds fill.

## What Lunamill can and cannot do there

A build runs `lunamill specs new`, `check`, and `finish` itself.
`lunamill specs list` prints the specs your repository keeps
([Your repository's commands](../reference/cli.md#your-repositorys-commands)).

## Limits that come from OpenSpec

OpenSpec collects usage statistics unless `DO_NOT_TRACK=1` is set, so
Lunamill sets it whenever it runs
[`specs.check`](../reference/settings/specs.md#specscheck).

## When something goes wrong

A build that stops at its first spec step, saying to run `lunamill init`,
means OpenSpec is not installed. Run `lunamill init` again.

## By hand

Install it, write `specs: openspec` in `.claude/lunamill.yaml`, and run
`lunamill sync`:

```bash
npm install --save-dev @fission-ai/openspec
lunamill sync
```

Commit `package.json`, `package-lock.json`, your settings, and what `sync`
wrote, and merge them. **It worked when**
`npx --no-install openspec --version` prints OpenSpec's version.
