# Install

Install the `lunamill` command once on each machine you use it on, and it
works in every repository there. You need [Node 22.18 or later](https://nodejs.org/en/download).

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

Each repository pins the version of Lunamill it uses, so everyone on it,
and every build in the cloud, runs the same one. The `lunamill` command
you installed reads that pin and runs the pinned version for you:

- **In a repository that's set up,** it runs the version in
  `.claude/lunamill.lock`, downloading it the first time:

  ```text
  Downloading Lunamill 0.3.0, which this repository names. This happens once.
  ```

- **Anywhere else,** it runs the version you installed.
- **`lunamill update`** runs the version you installed, and moves the
  repository's pin to the newest release.

So you install Lunamill once, and each repository moves to a new version
only when you merge its update. Downloaded versions are kept in
`~/.cache/lunamill/`, which is safe to delete.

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
