# `auto-merge`

Which pull requests may merge without you reading them.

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
- **`deny` always wins over `allow`.**
- **Lunamill's own files always wait for you:** everything under
  `.claude/` and `.github/`, every `CLAUDE.md` and `AGENTS.md`, and
  `openspec/config.yaml`.
- **Start with a short `allow`.** `lunamill config check` warns on a
  pattern that matches no file.
- **A renamed file** is checked under both names.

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

| The status says                        | Why                                             |
| -------------------------------------- | ----------------------------------------------- |
| `PATH: Lunamill's own files`           | The file is one of Lunamill's, listed above     |
| `PATH: held by auto-merge.deny`        | The file matches `deny`                         |
| `PATH: not in auto-merge.allow`        | The file matches nothing in `allow`             |
| What your command printed              | Your command exited with something other than 0 |
| `held by COMMAND`                      | The same, and the command printed nothing       |
| `held by COMMAND: it could not be run` | The command was not found or could not start    |
| `no changed files`                     | The pull request changes nothing                |
| `the changed files could not be read`  | The change could not be read from git           |
