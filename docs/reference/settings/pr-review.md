# `pr-review`

An AI code review of every pull request, beside your own CI. Once a pull
request is marked ready, the coding agent reads it, comments, and posts a
verdict that [`auto-merge`](auto-merge.md#auto-merge) waits for.

```yaml
pr-review: true
```

- **Default:** off. `true` turns it on, and `lunamill sync` turns its run
  on in `.github/workflows/lunamill.yml`. While it's off, each pull
  request's "Review verdict" passes, reading "The automated review is
  off".
- **`false`, or deleting the line,** turns it off after a sync. `false`
  also turns off a review a [preset](presets.md#presets) turns on.
- **The reviewer may run the pull request's code** to confirm something,
  in the sandbox of its [cloud run](../glossary.md#cloud-run)
  ([What a cloud run is](../../security/cloud-runs.md#what-a-cloud-run-is)),
  with no sign-in to your code host.
- **`pr-review: {}`,** from an older file, fails `lunamill config check`.

**It worked when** `lunamill config get pr-review` prints `on`.
[Automated PR review](../../reviews/automated-review.md) has what it needs.
