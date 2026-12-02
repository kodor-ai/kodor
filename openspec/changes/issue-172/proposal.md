# Proposal

From [lunamill-ai/lunamill#172](https://github.com/lunamill-ai/lunamill/issues/172).

### Why

A ticket body's `## Repositories` heading is reserved for the list of repositories the ticket builds in, one `- owner/repo` line each. A person or a session writing a ticket by hand can put prose under the same heading, and nothing stops them. The ticket then falls off the board, and only the sync's log says why. `lunamill ticket edit` can't take the section out, since it carries the old one over, and `lunamill ticket repositories N --set` can't replace it, since it reads the old list first and stops on the same line. It happened on lunamill-ai/lunamill.ai#45.

### What changes

- `lunamill ticket open` and `lunamill ticket edit` refuse a body whose `## Repositories` section can't be read, write nothing, name the line, and say what the heading is for.
- `lunamill ticket edit` carries a ticket's existing section over only when it can be read.
- `lunamill ticket repositories N --set` replaces a section it can't read.
- The board sync adds a card for a ticket whose section can't be read, in the column its own markers and pull requests give. A card already on the board is still left alone, and a ticket whose other repository couldn't be reached is still left off.

### Decisions

- Small change: no `spec` label. Two lines of `ticket-repositories` become false and one is added.
- A card already on the board stays where it is until the section is fixed; `lunamill status` keeps flagging it.
- The refusal is one line, with no second line pointing at `--set`.
- Only a section that can't be read gets a card; an unreachable repository is left alone, as today.
- A cloud session is refused the same way.
- `--add` still refuses an unreadable section, since it adds to a list it has to read.
