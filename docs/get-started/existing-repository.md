# Add it to an existing repository

Lunamill adds its own files beside what your repository has, and leaves
yours alone but for your coding agent's instructions and settings. Find
your case below.

| What your repository already has             | Where to go                                            |
| -------------------------------------------- | ------------------------------------------------------ |
| Commands of its own to check a change        | [Your commands](commands.md)                           |
| A board, or tickets with fields of their own | [Board](../workflow/board.md#you-already-have-a-board) |
| Several packages                             | [A monorepo](monorepo.md)                              |
| Several people working on it                 | [Work as a team](team.md)                              |

## Try it first

A build starts its branch from your default branch, so Lunamill works
once its setup pull request is merged there. Do the
[quick start](quick-start.md) to try it. If you decide against it,
[Removing it](../maintain/removing.md) undoes each thing setup added.

## What it changes of yours

- **Your agent's instructions file** gets one line at the end, importing
  Lunamill's rules. Your own rules win where the two disagree.
- **Your agent's settings** get a few hooks, and the lines that name the
  agent in commits and pull requests turned off, unless your settings
  already say how to attribute. Your hooks and permissions stay.
- **Your skills, agents, and CI workflows** are untouched. Lunamill's
  skills are named `lunamill-...`, and its workflows are
  `lunamill.yml` and `lunamill-review.yml`.

`lunamill init` lists what it will write before it writes, and the pull
request shows every file. [What it changes](../maintain/removing.md) lists
each, and how to undo it.
