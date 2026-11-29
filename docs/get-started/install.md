# Install

Install the `lunamill` command once on each machine you use it on, and it
works in every repository there. You need Node 22.18 or later.

```bash
npm install -g @lunamill-ai/lunamill
```

**It worked when** `lunamill`, run in any folder, prints the list of its
commands.

Lunamill adds nothing of Node's to your repository, whatever its
language, apart from a `package.json` if you choose a
[spec tool](../concepts/specs.md) that npm installs. Before you set up a new repository, update the
command, since `lunamill init` sets it up with the version installed:

```bash
npm install -g @lunamill-ai/lunamill@latest
```

## Which version runs

Each repository names its version of Lunamill in the `version:` line of
`.claude/lunamill.lock`, and the command you installed runs that one
there. The first time, it downloads it, and says so:

```text
Downloading Lunamill 0.3.0, which this repository names. This happens once.
```

| When you run `lunamill`                        | What runs                                                                    |
| ---------------------------------------------- | ---------------------------------------------------------------------------- |
| In a repository whose lock names a version     | That version                                                                 |
| In a repository not set up yet, or outside one | The version installed on your machine                                        |
| As `lunamill update`, anywhere                 | The version installed, which has the newest release rewrite Lunamill's files |
| With `LUNAMILL_VERSION=0.3.0` before it        | That release, for that one command                                           |

Downloaded versions are kept in `~/.cache/lunamill/`, or under
`$XDG_CACHE_HOME` when that is set, and the folder is safe to delete. A
run in the cloud installs the version the repository names
([What a job installs](../integrations/github-actions.md#what-a-job-installs)).

## When something goes wrong

When a version can't be downloaded, the command stops, exits 1, and gives
npm's reason:

```text
✗ This repository names Lunamill 0.3.0, and it could not be downloaded: npm error 404 Not Found
```

On a machine without the command, a session's hooks stop each command the
session tries, and print:

```text
lunamill is not installed on this machine. Install it once: npm install -g @lunamill-ai/lunamill
```

Next: [Quick start](quick-start.md).
