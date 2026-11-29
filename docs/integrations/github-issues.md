# GitHub Issues

The ticket system: a ticket is an issue, and its key is the issue's
number, such as `12`. Refinement writes the
[spec](../reference/glossary.md#spec) into its body, a
[session](../reference/glossary.md#session)
comments on it as it works, and the pull request that resolves it closes
it.

## You need

A GitHub repository with Issues turned on: Settings, General, Features,
"Issues".

## Set it up

Nothing beyond `lunamill init`, which reads issues through the GitHub CLI
([Set up a repository](../get-started/repository.md#what-you-need)).

Optionally, a Lunamill field, such as the Spec, can live in an
[issue field](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/managing-issue-fields-in-your-organization)
rather than the description, as
[`tickets.fields`](../reference/settings/tickets.md#ticketsfields) says.
Create the field in your account's or organization's settings before you
run `lunamill init`, which offers only fields that exist.

## What setup adds

The [labels](../reference/labels-and-statuses.md) Lunamill uses, each made
the first time it's needed, which
[`tickets.labels`](../reference/settings/tickets.md#ticketslabels) can
rename.

## What Lunamill can and cannot do there

- **It works only on issues with its label**
  ([Write a ticket](../workflow/tickets.md#which-tickets-are-lunamills)).
- **A ticket that waits on another** is "blocked by" it, in each issue's
  sidebar ([Write a ticket](../workflow/tickets.md#tickets-that-wait-on-another)).
- **A pull request closes its ticket** with its first line, such as
  `Closes #12`, which `lunamill ticket link 12` prints.
- **What it records on a ticket is a comment**
  ([The fields the sync writes](../workflow/board.md#the-fields-the-sync-writes)).
- **Labels serve issues and pull requests alike,** so a name under
  `tickets.labels` can't match one under
  [`code-host.labels`](../reference/settings/code-host.md#code-hostlabels).

## Limits that come from GitHub

- **A pull request closes an issue only in its own repository,** so a
  [ticket across repositories](../workflow/across-repositories.md) closes
  when its last pull request merges.
- **An issue field shows no Markdown formatting,** so a Spec in one shows
  its dashes and `|` marks as typed.

## When something goes wrong

A ticket that doesn't close when its pull request merges: if
`lunamill pr closes 15` prints nothing, the pull request's first line
doesn't link it.

## By hand

To rename a label tickets already carry, edit it under Issues, Labels, to
the name under `tickets.labels`. Every ticket keeps it.
