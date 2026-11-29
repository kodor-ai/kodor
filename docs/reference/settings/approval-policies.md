# `approval-policies`

Checks whose findings hold a pull request until someone who can write to
the repository adds the [`policy-override`](code-host.md#code-hostlabels)
label. [Approval policies](../../reviews/approval-policies.md) says when to
use one, what a check reads and prints, and what a waiting pull request
shows.

```yaml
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
- **Lunamill adds one policy of its own, `credentials` ([Lunamill's own policy](../../reviews/credentials-policy.md#lunamills-own-policy)), which `off: true` turns off.**
- **It worked when** the next pull request that touches a policy's
  `files` shows it in the Approval policies status.
- **Turning every policy off, or the first back on,** changes
  `.github/workflows/lunamill.yml`, so run `lunamill sync` and commit it
  from your computer.
