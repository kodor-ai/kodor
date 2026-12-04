# `pr-review`

An AI code review of every pull request, beside your own CI. Once a pull
request is marked ready, the coding agent reads it, comments, and posts a
verdict that [`merge.automatic`](merge.md#mergeautomatic) waits for.

```yaml
pr-review: true
```

- **Default:** off. `true` turns it on once you run `lunamill sync` and
  commit from your computer: the sync turns its run on in
  `.github/workflows/lunamill.yml`, which a session in the cloud can't
  commit. While it's off, each pull request's "Review verdict" passes,
  reading "The automated review is off".
- **`false`, or deleting the line,** turns it off after a sync. `false`
  also turns off a review a [preset](presets.md#presets) turns on.
- **The reviewer may run the pull request's code** to confirm something,
  in the sandbox of its [cloud run](../glossary.md#cloud-run)
  ([What a cloud run is](../../security/cloud-runs.md#what-a-cloud-run-is)),
  with no sign-in to your code host.

A **round** is one review that asks for changes, and the session's
answer to it: its replies, its fixes, and the push that starts the next
review. After the last round, when the next review still asks for
changes, the session stops, and what is still in dispute waits for you
on the pull request. To change how many rounds there are, write the
block:

```yaml
pr-review:
  enabled: true
  rounds: 3
```

| Key       | What it sets                                                            | Default |
| --------- | ----------------------------------------------------------------------- | ------- |
| `enabled` | Whether the review runs. `pr-review: true` is short for `enabled: true` | `false` |
| `rounds`  | How many rounds a session answers before what is left waits for you     | `2`     |

- **A block without `enabled` leaves the review off,** unless a preset
  turns it on. Your file and a preset's are combined key by key, so a
  preset's `pr-review: true` and your `rounds: 3` give a review that is
  on, with three rounds.
- **`rounds` is a whole number above zero.** Run `lunamill sync` after
  changing it, which writes it into the rules and skills that use it. A
  session in the cloud stops at the same number as one on your machine.
- **An empty block,** `pr-review:` alone or `pr-review: {}`, fails
  `lunamill config check`:

  ```text
  .lunamill/config.yaml: pr-review: must be true or false: write pr-review: true to turn the review on
  ```

**It worked when** the next pull request you mark ready gets the review's
comments. `lunamill config get pr-review` prints `on` or `off`.
[Automated PR review](../../reviews/automated-review.md) has what it needs.
