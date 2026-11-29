# Troubleshooting

Start with `lunamill doctor`, in your repository's checkout. If it doesn't
settle it, find what you saw below. Here 12 is your ticket's number and 15
its pull request's.

## Reading `lunamill doctor`

```bash
lunamill doctor
```

Each check starts with a mark: ✓ works, ✗ needs fixing, ? worth a look,
and - off on purpose. A line with ✗ or ? says what to do. `doctor` changes
nothing, and exits 1 when a check fails
([Commands](../reference/cli.md#setting-up)).

## The session stops and says it needs you

Answer what it asks, in the [session](../reference/glossary.md#session)
or on the ticket, then run
`/lunamill-build 12` again ([Build a ticket](../workflow/build.md)).

## The build stops on `commands.gate is not set`

Add the commands that check a change
([Your commands](../get-started/commands.md)), then run
`/lunamill-build 12` again.

## The session was closed or crashed partway

Run `/lunamill-build 12` in a new session. It picks up its branch
([Build a ticket](../workflow/build.md)).

## You want to change what was decided

Run `/lunamill-refine 12` again, or edit the ticket
([Refine](../workflow/refine.md)).

## CI fails on the pull request

Run `/lunamill-address-review 15`
([Review and answer](../workflow/review.md)).

## The session doesn't know Lunamill's skills

Merge the setup's pull request, pull your default branch, and start a new
session ([Quick start](../get-started/quick-start.md#3-merge-the-setup)).

## `lunamill init` stops on the organization's secrets

Ask an owner for what
[GitHub organizations](../integrations/github-organizations.md#when-the-organizations-secrets-do-not-reach-you)
says.

## A review or a build in the cloud stops at once

The coding agent's token has usually run out
([Claude Code](../integrations/claude-code.md#when-the-claude-tokens-year-is-up)).

## `lunamill status` says a token stops working soon

Replace it before the day it names:
[the code host's access token](../integrations/github.md#when-the-github-access-token-expires),
or [the coding agent's](../integrations/claude-code.md#when-the-claude-tokens-year-is-up).

## Moving a ticket to Ready starts nothing

With [`builds.trigger`](../reference/settings/builds.md#builds) at
`manual`, nothing does: run `lunamill build 12`. Otherwise the
[poller](../reference/glossary.md#poller) isn't
running ([When the schedule fails](../cloud/builds-from-the-board.md#when-the-schedule-fails),
or [When something fails](../cloud/hosting-the-poller.md#when-something-fails)
for one you host).

## A pull request waits on "Approval policies"

A policy found something only a person may approve
([When a pull request waits](../reviews/approval-policies.md#when-a-pull-request-waits)).

## An update's pull request fails

[Updating](updating.md#when-something-goes-wrong) says what to do.
