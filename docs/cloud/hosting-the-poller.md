# Host the poller

Run the poller on a server of yours, and a build starts within about a
minute of a ticket's move to Ready.

## What it needs

One always-on container with outbound network access and half a gigabyte
of memory. It serves one repository: an organization's poller runs only
on a schedule.

## Turn it on

### Hosting the poller: `own-server`

Set the trigger, which `lunamill init` writes when you choose a server
you host:

```yaml
builds:
  trigger: own-server # start a build when a ticket moves to Ready, through the poller you host
```

Run the image at the `version:` of your `.claude/lunamill.lock`, with the
two variables [What it reads](builds-from-the-board.md#what-it-reads)
names. `LUNAMILL_BOARD_TOKEN` is a classic token with `repo`, `project`,
and `workflow` ([Secrets](../security/credentials.md#secrets)). On your
personal account it is the access token `lunamill init` stored, which a
secret can't give back, so copy it from
[the file on your machine](../security/credentials.md#the-file-on-your-machine).

`lunamill init` prints the exact line, and on your machine it is:

```bash
docker run \
  -e LUNAMILL_REPOSITORY=your-name/your-repo \
  -e LUNAMILL_BOARD_TOKEN \
  ghcr.io/lunamill-ai/lunamill-poller:0.2.0
```

**It worked when** its log shows `settings from .claude/lunamill.lock on main:`
with your board, then its hourly heartbeat with the number of Ready
tickets.

**A host that builds from your repository** needs a one-line Dockerfile
there, such as `poller/Dockerfile`:

```dockerfile
FROM ghcr.io/lunamill-ai/lunamill-poller:0.2.0
```

With an entry for your dependency bot
([GitHub](../integrations/github.md#dependabot-and-the-pollers-image)),
each new version of the image comes as a pull request.

### Stop hosting it

Set [`builds.trigger`](../reference/settings/builds.md#builds) to another
value first, then stop the poller and delete its `LUNAMILL_` variables.

## How it works

It reads your board once a minute, and never exits:
[The poller](builds-from-the-board.md#the-poller) says what it does.

## When something goes wrong

### When something fails

| What you see                                                                 | What to do                                                                                                   |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `lunamill status` flags a Ready ticket "not started, is the poller running?" | Read the poller's log, where your host shows it                                                              |
| A comment saying a build could not start, with the code host's refusal       | Give the token what [Secrets](../security/credentials.md#secrets) names, then move the ticket to Ready again |
| The board stops updating                                                     | Replace the board's token, which the poller shares                                                           |
| A ticket in Ready is skipped                                                 | It's blocked by an open ticket, and starts once that closes                                                  |
| Its log says `not polling:`                                                  | [When its log says `not polling:`](builds-from-the-board.md#when-its-log-says-not-polling) has each line     |

## Integrations

- [GitHub Projects](../integrations/github-projects.md)
- [GitHub Actions](../integrations/github-actions.md)
