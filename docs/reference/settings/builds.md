# `builds`

What starts a build when you approve a ticket, and what a build in the
cloud may reach.

```yaml
builds:
  trigger: own-server
```

| Setting        | What it sets                                                  | Choices                                 | Default          |
| -------------- | ------------------------------------------------------------- | --------------------------------------- | ---------------- |
| `trigger`      | What notices you moved a ticket to Ready on the board         | `manual`, `own-server`, `github-action` | `manual`         |
| `runner`       | Where a build in the cloud runs                               | `github-actions`                        | `github-actions` |
| `poll-minutes` | With `github-action`, how often it checks the board           | 5, 10, 15, 30, or 60                    | 5                |
| `max-per-hour` | How many builds the poller starts in any one hour             | A whole number, 1 or more               | 20               |
| `hosts`        | The hosts a cloud session may reach, besides the npm registry | A list of host names                    | None             |

- **`manual`:** nothing watches the board. You build with
  `/lunamill-build 12` in a session.
- **`own-server`:** a [poller](../glossary.md#poller) you host checks the board once a minute and
  starts a cloud build for each ticket in Ready
  ([Hosting the poller](../../cloud/hosting-the-poller.md#hosting-the-poller-own-server)).
- **`own-server` and `github-action` need
  [builds in the cloud](../../cloud/builds-from-the-board.md#what-it-needs)
  set up first.**
- **`github-action`:** a schedule on the cloud runner does the same every
  `poll-minutes`. On a private repository each run may bill a minute
  ([GitHub Actions](../../integrations/github-actions.md#limits-that-come-from-github)).
  A repository whose [preset](../../concepts/presets.md)'s repository runs
  the poller gets no schedule of its own, and `poll-minutes` must match
  that poller's `cron` line
  ([Checking and releasing](../../concepts/writing-a-preset.md#checking-and-releasing)).

The trigger is `github-action`, singular; the runner is
`github-actions`, plural.

**It worked when** a ticket you move to Ready shows as In progress within
a few minutes. If not, `lunamill status` marks it "not started": after 5
minutes with `own-server`, and after `poll-minutes` plus 15 with
`github-action`.

A [session in the cloud](../../cloud/cloud-builds.md#what-a-session-can-use)
reaches the npm registry and no other host, so list one a command
downloads from:

```yaml
builds:
  hosts:
    - repo.packagist.org
    - "*.example.com" # every host under example.com
```

- **List few.** A
  [hijacked session](../../security/risks.md#in-the-cloud)
  could send what it was handed to any of them.
- **[`commands.build-setup`](commands.md#commandsbuild-setup) needs no
  entry,** since it runs outside the session's sandbox.
- **Write the name alone,** and quote one that starts with `*.`.
  `lunamill config check` stops on a path, a port, an IP address,
  `*.com`, and the code host's own hosts:

  ```text
  .claude/lunamill.yaml: builds.hosts can't name GitHub: a build has no GitHub access
  ```

- **A [preset](../../concepts/presets.md#how-presets-combine)'s hosts and
  yours add up.**

`lunamill config check` also stops on `poll-minutes` without
`github-action`, and on any value outside the table's choices.
