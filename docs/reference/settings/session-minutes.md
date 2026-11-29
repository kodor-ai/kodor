# `session-minutes`

How long each kind of unattended [session](../glossary.md#session) may run before the cloud runner
stops it. Raise one when sessions are cut off mid-task.

```yaml
session-minutes:
  build: 300
```

| Setting        | The session it limits                                       | Default |
| -------------- | ----------------------------------------------------------- | ------- |
| `build`        | Building a ticket                                           | `230`   |
| `conflicts`    | Fixing a pull request's conflicts with the default branch   | `110`   |
| `review`       | Reviewing a pull request, or answering its review or its CI | `50`    |
| `dependencies` | Working through dependency updates                          | `50`    |

- **Each is a whole number of minutes above zero.**
- **Run `lunamill sync` after changing one,** which writes it into
  `.github/workflows/lunamill.yml`. `lunamill config check` fails until you
  do.
- **It worked when** `lunamill config explain` shows your number without
  `# default`.
- **The cloud runner may stop a job sooner**
  ([its limits](../../integrations/github-actions.md#limits-that-come-from-github)).
