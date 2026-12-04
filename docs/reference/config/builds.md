# `builds`

What starts a build when you approve a ticket.

```yaml
builds:
  trigger: own-server
```

| Key            | What it sets                                          | Choices                                 | Default  |
| -------------- | ----------------------------------------------------- | --------------------------------------- | -------- |
| `trigger`      | What notices you moved a ticket to Ready on the board | `manual`, `own-server`, `github-action` | `manual` |
| `poll-minutes` | With `github-action`, how often it checks the board   | 5, 10, 15, 30, or 60                    | 5        |
| `max-per-hour` | How many builds the poller starts in any one hour     | A whole number, 1 or more               | 20       |

- **`manual`:** nothing watches the board. You build with
  `/lunamill-build 12` in a session.
- **`own-server`:** a [poller](../glossary.md#poller) you host checks the board once a minute and
  starts a cloud build for each ticket in Ready
  ([Hosting the poller](../../cloud/hosting-the-poller.md#hosting-the-poller-own-server)).
- **`own-server` and `github-action` need
  [builds in the cloud](../../cloud/builds-from-the-board.md#what-it-needs)
  set up first.** Where a session in the cloud runs, what it may reach,
  and how long it may run are under [`cloud`](cloud.md#cloud).
- **`github-action`:** a schedule on the cloud runner does the same every
  `poll-minutes`. On a private repository each run may bill a minute
  ([GitHub Actions](../../integrations/github-actions.md#limits-that-come-from-github)).
  A repository whose [preset](../../concepts/presets.md)'s repository runs
  the poller gets no schedule of its own, and `poll-minutes` must match
  that poller's `cron` line
  ([Writing a preset](../../concepts/presets.md#writing-a-preset)).

The trigger is `github-action`, singular; the
[runner](cloud.md#cloud) is `github-actions`, plural.

**It worked when** a ticket you move to Ready shows as In progress within
a few minutes. If not, `lunamill status` marks it "not started": after 5
minutes with `own-server`, and after `poll-minutes` plus 15 with
`github-action`.

`lunamill config check` stops on `poll-minutes` without `github-action`,
and on any value outside the table's choices.
