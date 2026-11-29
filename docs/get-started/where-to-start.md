# Where to start

Find yourself in the table, and start on its page.

| Who you are                                             | Start on                                                                                                  |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| One person, with repositories on your personal account  | [Quick start](quick-start.md)                                                                             |
| An owner of an organization                             | [Set up an organization](organization.md), before any of its repositories turns on a feature in the cloud |
| A developer whose repository belongs to an organization | [Set up a repository](repository.md), once an owner has set the organization up                           |

Building on your machine needs nothing from the organization. Only the
features that run in the cloud do: the automated review, the board, and
builds in the cloud.

**Not sure whether your organization is set up?** With Lunamill
[installed](install.md), run `lunamill init` in your repository: it
changes nothing until you answer "Go ahead?". When the organization is set up, the list it prints first has this row, and
[In an organization](repository.md#in-an-organization) says what any
other reading means:

```text
  Organization     acme, set up: its app's key and its Claude token are stored
```

Does your repository already have a toolchain, a board, or agent
instructions? [Add it to an existing repository](existing-repository.md).

Joining a repository someone set up? [Work as a team](team.md).
