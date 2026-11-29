# GitHub Projects

The board: a GitHub Project, owned by the account or organization that
owns the repository, with a column for each of a ticket's states.

## What Lunamill uses it for

The [board sync](../reference/glossary.md#board-sync) moves each ticket to its column, in the Project's Status
field, and writes three fields of Lunamill's own:

- **Session:** which [session](../reference/glossary.md#session) is on the ticket, or "Waiting on you".
- **Runs in:** "local" or "Actions".
- **Cost:** an estimate of what refining and building the ticket used.

Anything typed into those three is overwritten on the next sync. The
Project's number, the last part of its address, is
[`tickets.board`](../reference/settings/tickets.md#tickets).

## Set it up

Run `lunamill init` and check "A board"
([Turn it on](../workflow/board.md#turn-it-on)). It makes the Project or
uses yours, and asks for a GitHub access token on your personal account.

## What setup adds

The columns and the three fields your board lacked, and the Project itself
if `init` made it. To undo, delete what you don't want: the board is an
ordinary Project.

## Tokens and secrets

The sync writes with `LUNAMILL_BOARD_TOKEN`, which `lunamill init` stores
([Secrets](../security/credentials.md#secrets)). It
[expires](github.md#when-the-github-access-token-expires) on a day you
chose.

## What Lunamill can and cannot do there

The sync never creates, renames, or removes a column or field:
`lunamill init` adds the ones a board lacks.

## Limits that come from GitHub

- **A Project's field holds at most 1,024 characters,** too few for a
  Spec. Use an [issue field](github-issues.md#set-it-up) instead.
- **GitHub's built-in board automations,** such as moving a closed issue
  to Done, may fight the sync.

## When something goes wrong

A ticket that isn't where you expect: run `lunamill board check`, which
lists the column it reads for each state.

## By hand

### A board

1. **Create a Project** under the repository's owner, with the Board
   layout, and link it to the repository.
2. **Give its Status field the columns** Backlog, In refinement, Ready, In
   progress, In review, and Done, or map your own under
   [`tickets.columns`](../reference/settings/tickets.md#ticketscolumns).
3. **Add the fields** Session, a Text field; Runs in, a single select
   with Local and Actions; and Cost, a Number.
4. **Point your settings at it:**

   ```yaml
   tickets:
     board: 7 # the Project's number
     columns: # the column that shows each state
       backlog: Backlog
       refining: In refinement
       ready: Ready
       building: In progress
       review: In review
       done: Done
   ```

5. **Store a GitHub token** as `LUNAMILL_BOARD_TOKEN`, and run
   `lunamill sync`.

**It worked when** `lunamill board check` lists your columns.
