# How it works

Lunamill turns a ticket you write into a tested pull request, built by a
[session](../reference/glossary.md#the-words) of your coding agent. You
write the ticket, approve its spec, and merge the result.

```mermaid
flowchart TB
    write(["You write a ticket"]) -->|"/lunamill-refine 12"| refine["Refine on your machine"]
    refine --> approve(["You approve the spec"])
    approve -->|"/lunamill-build 12"| local["Build on your machine"]
    approve -->|"Ticket to Ready column"| remote["Build in the cloud"]
    local --> review["Review on your code host"]
    remote --> review
    review -->|"Review passes"| merge(["You merge it"])
    classDef yours fill:#1d4ed8,color:#fff,stroke:#1d4ed8
    class write,approve,merge yours
```

Approving a ticket's spec and merging its pull request are your two
decisions. A build needs no help from you: on your machine once you run
`/lunamill-build 12` in your session, or in the cloud once you move the
ticket to Ready, where it's picked up automatically.

On your machine, Lunamill needs only the `lunamill` command: no board, no secrets, and nothing to host. Builds
in the cloud, the [automated review](../reviews/automated-review.md), and
[the board](../workflow/board.md) are optional, and can come later.

| Step                            | What you get                                                                               |
| ------------------------------- | ------------------------------------------------------------------------------------------ |
| [Refine](../workflow/refine.md) | The ticket's spec, as numbered "when this, then that" lines, once you answer its questions |
| [Build](../workflow/build.md)   | A tested change in a pull request                                                          |
| [Review](../workflow/review.md) | Comments on it, each fixed or answered by a session                                        |
| [Merge](../workflow/merge.md)   | The change on your default branch, and the ticket closed                                   |

[The workflow](../workflow/README.md) follows a ticket through each step.

## The tools it works through

| Kind of tool  | What Lunamill uses it for                                |
| ------------- | -------------------------------------------------------- |
| Code host     | Your repository and its pull requests                    |
| Ticket system | The tickets you write                                    |
| Coding agent  | The sessions that refine, build, and review              |
| Board         | Optional: each ticket's state at a glance                |
| Cloud runner  | Optional: builds and reviews with nobody at the keyboard |

`lunamill init` reads your board and has your coding agent match its
columns and your ticket fields to Lunamill's. You confirm, and nothing is
guessed after that. [Integrations](../integrations/README.md) names the
tool of each kind supported today.

You need a repository on a supported code host, a supported coding agent,
and [Node 22.18 or later](https://nodejs.org/en/download). The repository can be in any language.
