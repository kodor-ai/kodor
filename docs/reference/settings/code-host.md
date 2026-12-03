# `code-host`

Where your repository and its pull requests live, what every build names
its branch, and what the labels on pull requests are called.

```yaml
code-host:
  type: github
  branch-name: "feature/{user}/{ticket}"
```

- **`type`** is the code host. `github`, for
  [GitHub](../../integrations/github.md), is the only one so far, and the
  default.
- **`branch-name`** is the pattern for a build's branch, on your machine
  and in the cloud. It has no default:
  [`lunamill init`](../../get-started/where-to-start.md) asks for it and
  offers `{ticket}`. A [preset](presets.md#presets) can set it, and in an organization `lunamill init --org` asks for it once and writes it in the preset.
- **`labels`** has an entry [below](#code-hostlabels).

| Placeholder | What it becomes                                       | For ticket 12 |
| ----------- | ----------------------------------------------------- | ------------- |
| `{ticket}`  | The ticket's key, without `#`. Every pattern needs it | `12`          |
| `{user}`    | The code host account the build runs as. Optional     | `octocat`     |

On your machine, `{user}` is the account the code host's command-line
tool is signed in as. In the cloud it is the
[token's owner](../../integrations/github-actions.md#workflows), or the
organization's app, such as `lunamill-acme`.

Keep the quotes: YAML reads a bare `{ticket}` as a map.
`lunamill config check` stops on a missing pattern, one without
`{ticket}`, an unknown placeholder, and a name git refuses, such as one
with a space, `..`, `//`, `~`, `^`, `:`, `?`, `*`, `[`, or `\`:

```text
.claude/lunamill.yaml: code-host.branch-name: feature//{ticket} can't be a git branch name: it has //
```

To see what a pattern gives, run `lunamill ticket branch 12`, which
prints the name, such as `feature/octocat/12`.

A ticket built a second time finds its old branch, and what happens
depends on that branch's pull request:

- **Merged, with nothing pushed since:** the build starts fresh.
- **Open:** the build stops. Work that pull request with
  `/lunamill-address-review N` instead.
- **Anything else:** the build stops, so no work is lost, and says what
  to do:

  ```text
  Branch 12 is already on origin, with work no pull request merged. Open a pull request from it to keep that work, or delete it with: git push origin --delete 12
  ```

## `code-host.labels`

The names of the four labels on pull requests. Most repositories leave
this out, and each label's name is its key.

```yaml
code-host:
  branch-name: "{ticket}"
  labels:
    merge-automatic: auto-merge
    merge-manual: needs-owner
    verdict-override: owner-pass
    policy-override: owner-accepts
```

| Key                | What the label marks                                                                                                                            |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `merge-automatic`  | The pull request [merges itself](../../workflow/merge.md#who-merges) once every check passes, with [`merge.automatic`](merge.md#mergeautomatic) |
| `merge-manual`     | The pull request [waits for a person](../../workflow/merge.md#who-merges) to merge it                                                           |
| `verdict-override` | A person passed the [`pr-review`](pr-review.md#pr-review) verdict on the newest commit                                                          |
| `policy-override`  | A person accepted what an [approval policy](merge.md#mergeapproval-policies) found on the newest commit                                         |

- **Only a person adds an override.** [Sessions](../glossary.md#session) never do, under any name.
- **A name takes effect once it's on your default branch,** since the
  workflows that read it run from there.
- **The rules under [`tickets.labels`](tickets.md#ticketslabels) hold
  here.**

Rename the label on the code host before the new name merges, or
Lunamill creates a second one. Then run `lunamill config check` and
`lunamill sync`, which rewrites `.github/workflows/lunamill.yml` for
`verdict-override`, and commit what it wrote.
