# Add it to an existing repository

Lunamill adds its own files beside what your repository has, and leaves
yours alone but for your coding agent's instructions and settings. Find
your case below, or try it first without committing to it.

| What your repository already has             | Where to go                                            |
| -------------------------------------------- | ------------------------------------------------------ |
| Commands of its own to check a change        | [Your commands](commands.md)                           |
| A board, or tickets with fields of their own | [Board](../workflow/board.md#you-already-have-a-board) |
| Several packages                             | [A monorepo](monorepo.md)                              |
| Several people working on it                 | [Work as a team](team.md)                              |

## Try it first

Do the [quick start](quick-start.md), but don't merge the pull request
init opens. Your checkout is left on its branch, `set-up-lunamill`: start
a session there, and refine and build one ticket. To back out, close the
pull request and delete the branch.

## What it leaves alone

- **Your agent's instructions file** gets one line at the end, importing
  Lunamill's rules. Your own rules win where the two disagree.
- **Your agent's settings** get a few hooks, and attribution lines turned
  off, unless your settings already say how to attribute. Your hooks and
  permissions stay.
- **Your skills, agents, and CI workflows** are untouched. Lunamill's
  skills are named `lunamill-...`, and its workflows are
  `lunamill.yml` and `lunamill-review.yml`.

`lunamill init` lists what it will write before it writes, and the pull
request shows every file. [What it changes](../maintain/removing.md) lists
each, and how to undo it.
