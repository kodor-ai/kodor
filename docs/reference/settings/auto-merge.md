# `auto-merge`

Which pull requests may merge without you reading them.
[PRs that merge themselves](../../reviews/auto-merge.md) turns it on.

```yaml
auto-merge:
  allow:
    - docs/**
    - src/components/**
    - tests/**
  deny:
    - src/components/checkout/**
  commands:
    - node scripts/public-api-changed.mjs
```

A pull request merges itself only when every file it changes matches
`allow` and none matches `deny`, every command under `commands` exits 0,
and CI passes, the automated review included when
[`pr-review`](pr-review.md#pr-review) is on. Otherwise it waits for you,
and says why.

- **Default:** every list empty, so nothing merges without you.
- **It needs a code host token that can turn auto-merge on,** which
  `lunamill init` stores as `LUNAMILL_AUTOMERGE_TOKEN` when you choose
  this part, and repository settings that allow auto-merge, which init
  turns on
  ([GitHub](../../integrations/github.md#tokens-and-secrets)). In a set-up
  organization, its app serves instead.
- **`deny` always wins over `allow`.**
- **Lunamill's own files always wait for you:** everything under
  `.claude/` and `.github/`, every `CLAUDE.md` and `AGENTS.md`, and
  `openspec/config.yaml`.
- **Start with a short `allow`.** `lunamill config check` warns on a
  pattern that matches no file.
- **A renamed file** is checked under both names.

**It worked when**, after `lunamill sync` has merged, the next pull
request that changes only allowed files gets the `merge-automatic` label
and merges once its checks pass.

**A command under `commands`** runs once per pull request, from your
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

What a held pull request's status says, a line for each file or command:

| The status says                        | Why                                                                 |
| -------------------------------------- | ------------------------------------------------------------------- |
| `PATH: Lunamill's own files`           | The file is one of Lunamill's, listed above                         |
| `PATH: held by auto-merge.deny`        | The file matches `deny`                                             |
| `PATH: not in auto-merge.allow`        | The file matches nothing in `allow`                                 |
| What your command printed              | Your command exited with something other than 0                     |
| `held by COMMAND`                      | Your command exited with something other than 0 and printed nothing |
| `held by COMMAND: it could not be run` | The command was not found or could not start                        |
| `no changed files`                     | The pull request changes nothing                                    |
| `the changed files could not be read`  | The change could not be read from git                               |
