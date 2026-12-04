# Lunamill

For a developer who already asks a coding agent to write code, and wants
it done the same careful way every time. Lunamill is a software factory for
your coding agent: you write a ticket, and your agent turns it into a spec,
asking you only the decisions that are yours, then builds it with tests,
has it reviewed, answers the review, and hands you a pull request. You
decide what merges.

> **Early, and not yet for general use.** This is below 1.0: it changes
> weekly, and any minor version may break what the one before it did,
> without notice. A repository stays on one exact version until you merge
> the pull request that [updates it](https://www.lunamill.ai/docs/maintain/updating).

## Install

You need a repository on GitHub with the GitHub CLI signed in, and Claude
Code signed in:
[What you need](https://www.lunamill.ai/docs/get-started/repository#what-you-need) says how
to check each. Install the `lunamill` command once on your machine, on
macOS, Linux, or Windows through WSL:

```bash
curl -fsSL https://github.com/lunamill-ai/lunamill/releases/latest/download/install.sh | sh
```

**It worked when** `lunamill`, run in any folder, prints the list of its
commands.

## Next

The docs are at [lunamill.ai](https://www.lunamill.ai). Start with the
[quick start](https://www.lunamill.ai/docs/get-started/quick-start), which takes you
from setting your repository up with `lunamill init` to your first built
ticket.

Working on Lunamill itself: [Developing](docs/developing.md).

## License

MIT.
