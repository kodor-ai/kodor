# `tickets`

Where your tickets live, and which board shows them.

```yaml
tickets:
  type: github
  board: 1
  columns:
    backlog: Backlog
    refining: In refinement
    ready: Ready
    building: In progress
    review: In review
    done: Done
```

- **`type`** is the ticket system. Only `github` is built, and it is the
  default.
- **`board`** is your board's number, the last part of its address, such
  as `1` in `github.com/users/your-name/projects/1`
  ([GitHub Projects](../../integrations/github-projects.md#what-lunamill-uses-it-for)).
  The default, `none`, means no board, and builds start only from
  `/lunamill-build N`.

Repositories can share a board, each touching only its own tickets.
`lunamill board check` says what Lunamill will do with yours.

## `tickets.columns`

Which of your board's columns shows each of the six
[states](../../workflow/board.md#the-six-states). A board needs all six,
with no default. `lunamill init` writes them from your board
([You already have a board](../../workflow/board.md#you-already-have-a-board)),
and names any column it creates as the first example on this page does.

A new board with only Todo, In Progress, and Done:

```yaml
tickets:
  board: 7
  columns:
    backlog: Todo
    refining: none
    ready: none
    building: In Progress
    review: none
    done: Done
builds:
  trigger: manual
```

- **Capitals don't matter.**
- **`none` means no column for that state,** and its tickets stay in the
  column of the state before. Only `backlog` can't be `none`.
- **With `ready: none`,** [`builds.trigger`](builds.md#builds) must be
  `manual`, since nothing on the board approves a build.
- **With `building: none`,** a ticket being built shows in refining's
  column, since only a ticket you approved stays in ready's.
- **A state can take a list,** such as `review: [Code review, QA]`.
  Lunamill moves a ticket into the first, and leaves one in any of them.
  `ready` takes one column.
- **A ticket in a column no state uses is left alone.**

`lunamill config check` stops on a state left out, a column for two
states, and any of these rules broken:

```text
.claude/lunamill.yaml: tickets.columns: building and done have no column: give each a column, a list of columns, or none, or run lunamill init to choose them
```

## `tickets.fields`

Which of your fields holds each of Lunamill's. `lunamill init` sets them
up, so most repositories write nothing here.

```yaml
tickets:
  board: 7
  fields:
    session: Agent # fill in your "Agent" field instead
    cost: none # never fill in a cost
    spec: Acceptance criteria
    acceptance-criteria: Acceptance criteria
```

**On the board,** the [board sync](../glossary.md#board-sync) fills in
three fields, called Session, Runs in, and Cost unless you name others:

| Key       | What it shows                                      | Kind of field                                  |
| --------- | -------------------------------------------------- | ---------------------------------------------- |
| `session` | Which session has the ticket, or "Waiting on you"  | Text                                           |
| `runs-in` | Whether that session is on a machine or the cloud  | A single select with options Local and Actions |
| `cost`    | Roughly what refining and building has cost so far | A number                                       |

Write `none` to leave a field unfilled. When a field you name holds the
wrong kind of value, the board sync stops and names it, rather than write
over your data.

**On the ticket,** refining writes these under headings in the
description, unless you name a text field of the ticket
([Your tickets already have fields](../../workflow/board.md#your-tickets-already-have-fields)):

| Key                   | What it holds                                                                                                         |
| --------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `decisions`           | The questions refinement settled, and what was chosen                                                                 |
| `spec`                | What a change your users will notice must do                                                                          |
| `acceptance-criteria` | What must be true for any other ticket to be done                                                                     |
| `for-the-builder`     | How to build it, as a design and tasks                                                                                |
| `repositories`        | The repositories it changes, in merge order, when it names [more than its own](../../workflow/across-repositories.md) |

- **Name the field as the ticket system shows it.** It must exist and
  hold text, or refining stops, naming it.
- **Only `spec` and `acceptance-criteria` can share a field.**
- **A heading of your own,** such as a
  [refiner](../../concepts/plugins.md#refiner)'s, goes in lowercase with
  hyphens: `## Proposed docs` is `proposed-docs`.
- **A change affects tickets refined afterwards.**

## `tickets.labels`

The names of the two labels Lunamill puts on tickets. Pull request labels
are [`code-host.labels`](code-host.md#code-hostlabels).

```yaml
tickets:
  labels:
    spec: needs-spec # refinement adds needs-spec, not spec
```

| Key        | Default name | What the label marks                                                                                                              |
| ---------- | ------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| `spec`     | `spec`       | A change your users will see, so [refinement writes a Spec](../../concepts/specs.md#a-change-your-users-will-see) into the ticket |
| `lunamill` | `lunamill`   | A ticket Lunamill works on: [Which tickets are Lunamill's](../../workflow/tickets.md#which-tickets-are-lunamills)                 |

- **Write only the keys you change.** Lunamill creates the label.
- **No two labels may share a name,** even differing only in capitals.
  When your tickets live on the code host
  ([GitHub Issues](../../integrations/github-issues.md#what-lunamill-can-and-cannot-do-there)),
  that includes the names under `code-host.labels`.
- **Quote a name with `: ` in it,** such as `spec: "kind: spec"`.
- **Rename the label in the ticket system too**
  ([GitHub Issues](../../integrations/github-issues.md#by-hand)), since
  Lunamill finds tickets only by the name here. Then run
  `lunamill config check` and `lunamill sync`, and commit.

**It worked when** `lunamill ticket view N` shows the label with its key,
such as `labels: needs-spec (spec)`.
