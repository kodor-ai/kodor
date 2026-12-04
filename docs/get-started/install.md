# Install

Install the `lunamill` command once on each machine you use it on, and it
works in every repository there. It runs on macOS and Linux, and on Windows
through WSL.

```bash
curl -fsSL https://github.com/lunamill-ai/lunamill/releases/latest/download/install.sh | sh
```

It downloads the newest release for your machine, checks it against the
release's checksums, and puts it in `~/.local/bin`:

```text
Downloading Lunamill 0.3.0 for macOS on arm64
✓ Installed Lunamill 0.3.0 at ~/.local/bin/lunamill
```

**It worked when** `lunamill`, run in any folder, prints the list of its
commands. When `~/.local/bin` isn't on your `PATH`, the install ends with
the line that adds it, such as the one below: run it, then open a new
terminal.

```text
? ~/.local/bin is not on your PATH. Add it, then open a new terminal:
    echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.zshrc
```

Lunamill needs nothing else on your machine, and adds no package or
runtime to your repository, whatever its language. Only a
[spec tool](../concepts/specs.md) that npm installs needs
[Node 22.18 or later](https://nodejs.org/en/download), and its page says so.

## Which version runs

Each repository pins the version of Lunamill it uses, in its
[lock](../reference/glossary.md#lock), `.lunamill/config.lock`, so everyone
on it, and every [build](../reference/glossary.md#build) in the cloud, runs
the same one. The `lunamill` command you installed reads the lock and runs
that version for you:

- **In a repository that's set up,** it runs the version its lock names,
  downloading it the first time:

  ```text
  Downloading Lunamill 0.3.0, which this repository names. This happens once.
  ```

- **Anywhere else,** it runs the version you installed.
- **`lunamill update`** runs the version you installed, and moves the
  lock to the newest release.

Downloaded versions are kept in `~/.cache/lunamill/`, about 110 MB each, and
the folder is safe to delete.

## Update it

So there are two versions to keep up to date. A repository moves to a new
version only when you merge the pull request that updates its lock
([Updating](../maintain/updating.md)). The command on your machine moves
when you run the install again:

```console
$ curl -fsSL https://github.com/lunamill-ai/lunamill/releases/latest/download/install.sh | sh
Downloading Lunamill 0.3.0 for macOS on arm64
✓ Updated Lunamill 0.2.0 → 0.3.0 at ~/.local/bin/lunamill
```

Do it before you set up a new repository, since `lunamill init` sets it up
with the version on your machine. `lunamill doctor` and `lunamill init`
tell you when a newer release is out:

```text
? This machine's lunamill is 0.2.0, and 0.3.0 is released. Run: curl -fsSL https://github.com/lunamill-ai/lunamill/releases/latest/download/install.sh | sh
```

If you installed Lunamill with npm, take that copy off first, so only one
`lunamill` is on your `PATH`:

```bash
npm uninstall -g @lunamill-ai/lunamill
```

## Sessions in your coding agent's cloud

A [session](../reference/glossary.md#session) your coding agent runs in its
own cloud starts on a fresh machine each time, without Lunamill. Install it
in that environment's setup script, into a folder already on its `PATH`:

```bash
curl -fsSL https://github.com/lunamill-ai/lunamill/releases/latest/download/install.sh | LUNAMILL_INSTALL_DIR=/usr/local/bin sh
```

`LUNAMILL_INSTALL_DIR` puts it in that folder in place of `~/.local/bin`.
[Claude Code](../integrations/claude-code.md#hooks) says where its setup
script goes.

## When something goes wrong

### The install stops with ✗

Nothing was installed. The line says why:

```text
✗ Lunamill has no build for FreeBSD on x64. It runs on macOS and Linux, on x64 and arm64.
✗ The download of Lunamill 0.3.0 did not match its checksum, so nothing was installed. Run the install again.
✗ Lunamill 0.3.0 could not be downloaded: github.com answered 503. Run the install again.
```

### A command says it could not download a version

The command stops and exits 1, and the end of the line says why. When it's
a server's error, such as 503, run the command again later:

```text
✗ This repository names Lunamill 0.3.0, and it could not be downloaded: github.com answered 503
```

When the line ends `npm error 404 Not Found`, the
`lunamill` on your machine was installed with npm, which no longer gets new
versions: take it off and install it again, as [Update it](#update-it)
says.

### A command says the version is not released, or is from before Lunamill shipped as one file

```text
✗ This repository names Lunamill 0.9.9, which is not released. Run: lunamill update
✗ This repository names Lunamill 0.2.1, from before Lunamill shipped as one file. Run: lunamill update
```

Run `lunamill update`, commit what it writes on a branch, and open a pull
request, then merge it
([Doing it yourself](../maintain/updating.md#doing-it-yourself)).

### A session says lunamill is not installed

On a machine without the command, a session's
[hooks](../reference/glossary.md#hook) stop every shell command and print:

```text
lunamill is not installed on this machine. Install it once: curl -fsSL https://github.com/lunamill-ai/lunamill/releases/latest/download/install.sh | sh
```

On your own machine, run that line, then start the session again. In your
coding agent's cloud, add it to the environment's setup script
([Sessions in your coding agent's cloud](#sessions-in-your-coding-agents-cloud)).
