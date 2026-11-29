# Credentials approval policy

Every repository has the [approval policy](approval-policies.md)
`credentials`, with nothing to write. A change that adds a credential, or
lets a workflow do more, is read for security by an agent that didn't
build it, before it merges.

## What you get

### Lunamill's own policy

`lunamill sync` writes its script and its agent, and
`lunamill config explain` shows it among your settings:

```yaml
approval-policies:
  - name: credentials
    run: node .claude/approval-policies/credentials/find.mts
    agent: lunamill-credentials-reader
    files: ["**"]
```

## How it works

### What it reads

`find.mts` reads the lines a pull request adds, leaving out tests, specs,
and docs, and hands the agent any that add one of these:

| What the change adds                                                                                                        | Example                                         |
| --------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| A new credential's name, ending `_TOKEN`, `_SECRET`, `_PASSWORD`, `_KEY`, `_PAT`, `_AUTH`, `_CREDENTIAL`, or `_CREDENTIALS` | `CODECOV_TOKEN`, `STRIPE_KEY`                   |
| A secret passed to a workflow                                                                                               | `${{ secrets.DEPLOY_KEY }}`, `secrets: inherit` |
| Write access for a workflow                                                                                                 | `contents: write`, `write-all`                  |
| A workflow file, new or moved into `.github/workflows/`                                                                     | `.github/workflows/deploy.yml`                  |
| A `pull_request_target` trigger                                                                                             | `on: pull_request_target`                       |

In two repositories that use Lunamill, it picked 31 of 259 merged
changes, about 1 in 8. It misses a credential your code builds from
settings, and a line written a way it doesn't recognize.

### What the agent does

`lunamill-credentials-reader` follows the lines `find.mts` picked through
your code, counting another AI agent as someone an attacker may be
steering. It reports only a credential that outlives the run or works
beyond this repository, within reach of someone who shouldn't have it,
or a person's approval that can now be skipped.

When it finds nothing, the pull request still waits for a person to
merge it, never for [`auto-merge`](../reference/settings/auto-merge.md#auto-merge),
since text in the change can talk the agent out of a finding.

### What it costs

Each push to a ready pull request runs three short jobs on the cloud
runner, which may bill them in a private repository
([GitHub Actions](../integrations/github-actions.md#limits-that-come-from-github)).
When `find.mts` picks something, the agent takes about a minute on your
coding agent's token.

## Its settings

### Turning it off

Set `off: true` on it in `.claude/lunamill.yaml`:

```yaml
approval-policies:
  - name: credentials
    off: true
```

Run `lunamill sync`, then from your machine commit and push what it
changed, open a pull request, and merge it. With no policy left, also take **Approval policies** out of the
ruleset "Lunamill"
([GitHub](../integrations/github.md#what-setup-adds) says where), or
every pull request waits on it forever.

**It worked when** `lunamill config explain` no longer lists
`credentials`.

## When something goes wrong

### When `credentials` makes a pull request wait

The **Approval policies** status reads
`credentials: 1 waiting for approval. To accept it, add the policy-override label`.

1. **Open the status's Details,** which list each finding, such as:

   > `.github/workflows/deploy.yml:12` The deploy key is in the same job
   > as the AI that reads the ticket. An AI steered by a ticket's text
   > could read the key and send it out, and it has no end date.

2. **Decide.** If it's real, push a fix, or comment for a session to.
   If it's fine, add the `policy-override` label
   ([When a pull request waits](approval-policies.md#when-a-pull-request-waits)).

**It worked when** the status reads `Approved by` with your name, or
`Nothing to approve` after a fix.

**When it says the agent can't run here,** as on a pull request from a
fork, read the lines **Details** lists yourself, then add the label.
Where the coding agent's token is missing, `lunamill init` sets it.

## On your tools

- [GitHub Actions](../integrations/github-actions.md)
- [Claude Code](../integrations/claude-code.md)
