# `merge`

Which pull requests may merge without you, and which wait until someone
approves what a check found.

```yaml
merge:
  automatic:
    allow:
      - docs/**
  approval-policies:
    - name: licenses
      run: node .claude/approval-policies/licenses/check.mjs
      files: [package-lock.json]
```

| Setting             | What it sets                                                         | Default                                |
| ------------------- | -------------------------------------------------------------------- | -------------------------------------- |
| `automatic`         | The pull requests that merge themselves                              | None: every pull request waits for you |
| `approval-policies` | The checks whose findings hold a pull request until someone approves | Lunamill's own `credentials` policy    |

An approval policy holds any pull request whose files it applies to, one
you merge yourself included, not only one that would merge itself.

## `merge.automatic`

Which pull requests may merge without you reading them.
[PRs that merge themselves](../../reviews/auto-merge.md) turns it on.

```yaml
merge:
  automatic:
    allow:
      - docs/**
      - src/components/**
      - tests/**
    deny:
      - src/components/checkout/**
    commands:
      - node scripts/public-api-changed.mjs
```

| Setting    | What it sets                                                           |
| ---------- | ---------------------------------------------------------------------- |
| `allow`    | The files a pull request may change and still merge itself             |
| `deny`     | The files that make a pull request wait for you, whatever `allow` says |
| `commands` | Your own checks, each of which can hold a pull request (below)         |

A pull request merges itself only when every file it changes matches
`allow` and none matches `deny`, every command under
`merge.automatic.commands` exits 0,
and CI passes, the automated review included when
[`pr-review`](pr-review.md#pr-review) is on. Otherwise it waits for you,
and says why.

- **Default:** every list empty, so nothing merges without you.
- **It needs a code host token that can turn auto-merge on,** which
  `lunamill init` stores as `LUNAMILL_AUTOMERGE_TOKEN` when you choose
  "Pull requests that merge themselves", and repository settings that
  allow auto-merge, which init turns on
  ([GitHub](../../integrations/github.md#tokens-and-secrets)). In an
  organization set up with `lunamill init --org`, Lunamill's app for the
  organization serves instead, and you store no token
  ([Set up an organization](../../get-started/organization.md)).
- **`deny` always wins over `allow`.**
- **Lunamill's own files always wait for you:** everything under
  `.claude/` and `.github/`, every `CLAUDE.md` and `AGENTS.md`, and
  `openspec/config.yaml`.
- **Start with a short `allow`.** `lunamill config check` warns on a
  pattern that matches no file.
- **A renamed file** is checked under both names.

**After you change it,** run `lunamill sync`, and commit what it writes
with your change. **It worked when**, once that has merged, the next pull
request that changes only allowed files gets the `merge-automatic` label
and merges once its checks pass.

**A command under `merge.automatic.commands`** runs once per pull request, from your
default branch's copy, never the pull request's. It reads this on its
standard input, exits 0 to let the pull request merge, and prints a line
for each reason to hold it:

```json
{
  "repository": "harbor-goods/storefront",
  "pull": 42,
  "base": "the commit the pull request branched from",
  "head": "the pull request's newest commit",
  "files": [
    {
      "filename": "src/a.ts",
      "previous_filename": "src/b.ts",
      "status": "renamed"
    }
  ]
}
```

A held pull request's "Who merges" status, in its checks, has a line for
each file or command that held it:

| What the line shows                    | What held the pull request                   |
| -------------------------------------- | -------------------------------------------- |
| `PATH: Lunamill's own files`           | The file is one of Lunamill's, listed above  |
| `PATH: held by merge.automatic.deny`   | The file matches `deny`                      |
| `PATH: not in merge.automatic.allow`   | The file matches nothing in `allow`          |
| What your command printed              | Your command failed, and printed why         |
| `held by COMMAND`                      | Your command failed, and printed nothing     |
| `held by COMMAND: it could not be run` | The command was not found or could not start |
| `no changed files`                     | The pull request changes nothing             |
| `the changed files could not be read`  | The change could not be read from git        |

## `merge.approval-policies`

Checks whose findings hold a pull request until someone who can write to
the repository adds the [`policy-override`](code-host.md#code-hostlabels)
label. [Approval policies](../../reviews/approval-policies.md) says when to
use one, what a check reads and prints, and what a waiting pull request
shows.

```yaml
merge:
  approval-policies:
    - name: licenses # what the Approval policies status calls it
      run: node .claude/approval-policies/licenses/check.mjs # the check, from the root
      files: [package-lock.json] # the changed files that set it off
    - name: migrations
      agent: rollback-checker # an agent in .claude/agents/ checks it
      in: services/* # each folder under services/, checked on its own
      files: ["./db/migrations/**"]
```

- **Its keys** are `name`, `run`, `agent`, `in`, `files`, and `off`
  ([The settings](../../reviews/approval-policies.md#the-settings)).
- **Lunamill adds one policy of its own, `credentials`**
  ([Lunamill's own policy](../../reviews/credentials-policy.md#lunamills-own-policy)).
  To turn it off:

  ```yaml
  merge:
    approval-policies:
      - name: credentials
        off: true
  ```

- **It worked when** the next pull request that touches a policy's
  `files` shows it in the Approval policies status.
- **Turning every policy off, or the first back on,** changes
  `.github/workflows/lunamill.yml`, so run `lunamill sync` and commit it
  from your computer.
