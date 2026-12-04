# Quick start

Go from nothing to a merged pull request built from one of your tickets,
in one sitting. It all runs on your machine, with no board, no secrets,
and nothing to host.

**If your repository belongs to an organization,** nothing on this page
changes. Before you turn on a feature that runs in the cloud, ask an owner
whether the organization is set up: [Where to start](where-to-start.md)
says why.

## You need

A repository cloned from a supported code host, with its command-line
tool signed in; and a supported coding agent, signed in, on macOS or Linux,
or on Windows through WSL. [What you need](repository.md#what-you-need)
says how to check each.

## 1. Install

```bash
curl -fsSL https://github.com/lunamill-ai/lunamill/releases/latest/download/install.sh | sh
```

[Install](install.md) says how to tell it worked.

## 2. Set it up

In your repository, on its default branch:

```bash
lunamill init
```

It asks how a build names its branch, and which spec tool you use: press
Enter, then choose None. Of the optional parts, uncheck the three that
start checked, since each needs a token or a secret.

When you check "A board" later, init reads your board and has your coding agent
match its columns and your ticket fields to Lunamill's. You confirm, and
nothing is guessed after that.

Then it asks how a change is checked:

```text
? Which command checks a change here, such as npm test? (leave empty to add it later)
```

Type the command that tests your project: a build can't finish without
one. Init saves it under
[`commands.gate`](../reference/config/commands.md#commandsgate) in
`.lunamill/config.yaml`; [Your commands](commands.md) shows how to add
more.

At "Go ahead?", type `y`, since Enter alone answers no. Init runs your
command and opens a pull request from the branch `set-up-lunamill`:

```text
✓ npm test passes here.
✓ Opened your-name/your-repo#1, "Set up Lunamill".
Merge it to finish. Nothing else is left to do.
```

When your command fails, init commits nothing: fix it, and run init
again. On a public repository, init needs admin rights
([A public repository](../integrations/github.md#a-public-repository)).

**It worked when** init prints `✓ Opened`, and the checks it prints last,
under `Checks`, show ✓, or `-` for a part you left off.

## 3. Merge the setup

Merge the pull request, then do the first two steps init printed:

```text
After it merges:
  1. Come back to main and bring it up to date:
       git switch main && git pull
  2. Start a new session of your coding agent here. It loads Lunamill from the files now in your repository.
  3. Refine a ticket with /lunamill-refine N, then build it with /lunamill-build N.
```

**It worked when** `lunamill doctor`, run there, shows
`✓ Lunamill's files match the config`.

## 4. Open a ticket

Open a ticket in your ticket system, such as an issue on
[GitHub Issues](../integrations/github-issues.md). Say what you want, why,
and how you'll know it's done:

```text
Title: Show the opening hours in the footer

The hours are only on the contact page, and people ask for them.
Done when: every page's footer shows the same hours the contact page does.
```

This page uses 12 for its number.

## 5. Refine it

```agent
/lunamill-refine 12
```

The session reads the ticket and the code it touches, then asks you each
decision that's yours, with its recommendation first:

```text
Where should the hours come from?
  1. The settings file the contact page already reads (Recommended)
  2. A new footer-only setting
```

Once you've answered, it writes the spec into the ticket.

## 6. Build it

```agent
/lunamill-build 12
```

Building a ticket is how you approve its spec. The session writes a test, then
the change, and opens a pull request that closes the ticket. Expect
minutes, not seconds.

Its last message names the pull request, here 15, and says how it
checked the change.

## 7. Read it and merge

The pull request's description says what changed, how it was verified,
and what the session [noticed and didn't fix](../workflow/follow-ups.md).
To ask for changes, comment on it, then have a session answer:

```agent
/lunamill-address-review 15
```

Merge it, and ticket 12 closes. If something goes wrong, see [Troubleshooting](../maintain/troubleshooting.md).

## What to add next

- **The automated review, the board, builds in the cloud, and pull
  requests that merge themselves:** run `lunamill init` again and check
  them ([Set up a repository](repository.md#run-lunamill-init)).
- **A command before every commit,** such as your linter:
  [Your commands](commands.md).
- **Your own reviewers** for your content or design:
  [Plugins](../concepts/plugins.md).
