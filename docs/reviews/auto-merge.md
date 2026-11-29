# PRs that merge themselves

A pull request that changes only files you listed, such as the docs,
merges once its checks pass. Every other one waits for you.

## What you get

When every changed file matches a pattern you allow, Lunamill turns on
the pull request's own auto-merge, and it merges once every check
passes, the review's verdict included.

## What it needs

A token for your code host that can turn auto-merge on, which
`lunamill init` stores for you
([Secrets](../security/credentials.md#secrets) names it). In an
organization, the organization's app is used.

## Turn it on

Run `lunamill init`, check "Pull requests that merge themselves", and
type a short list of patterns, such as `docs/**`.

**It worked when**, once the setup's pull request has merged, the next
pull request that changes only those files has the `merge-automatic`
label and merges once its checks pass.

## How it works

- **Some files always wait for you:** Lunamill's own files, every
  `CLAUDE.md` and `AGENTS.md`, and the spec tool's settings.
- **`deny` carves exceptions out of `allow`,** and always wins.
- **The merge policy runs from your default branch,** so a pull request
  can't change how it is judged. [Merge](../workflow/merge.md) says who
  merges what.

## Its settings

```yaml
auto-merge:
  allow:
    - docs/** # may merge without you
  deny:
    - docs/legal/** # never does, even under allow
  commands:
    - node scripts/public-api-changed.mjs # your own check: exits 0 to let it merge
```

[`auto-merge`](../reference/settings/auto-merge.md#auto-merge) has every
key, and each reason a held pull request gives.

## When something goes wrong

A pull request you expected to merge waits: its
["Who merges"](../workflow/merge.md#who-merges) status names each file or
command that held it, and why.

## On your tools

- [GitHub Actions](../integrations/github-actions.md)
- [GitHub](../integrations/github.md)
