# A ticket across repositories

When a ticket changes more than one repository, such as an API and the
website that calls it, each gets its own pull request. They merge in the
order you chose, and the ticket closes when the last one merges.

```mermaid
flowchart TB
    approve(["You approve ticket 12"]) -->|"/lunamill-build 12"| build["Build acme/api, then acme/web"]
    build --> api["Pull request in acme/api"]
    build --> web["Pull request in acme/web, held"]
    api --> mergeApi(["You merge acme/api's"])
    mergeApi -->|"Merge order passes"| mergeWeb(["You merge acme/web's"])
    web --> mergeWeb
    mergeWeb --> closed["Ticket 12 closes"]
    classDef yours fill:#1d4ed8,color:#fff,stroke:#1d4ed8
    class approve,mergeApi,mergeWeb yours
```

Here ticket 12 lives in `acme/api`, and also changes the checkout page in
`acme/web`.

| Step                                                                                            | What you get                             |
| ----------------------------------------------------------------------------------------------- | ---------------------------------------- |
| [Refine it](#refine-it)                                                                         | The repositories, and which merges first |
| [Build it on your machine](#build-it-on-your-machine) or [in the cloud](#build-it-in-the-cloud) | A pull request in each repository        |
| [Merge them](#merge-them)                                                                       | Each held until the one before merges    |
| [When it's done](#when-its-done)                                                                | The ticket closed                        |

## What you need

- **Each repository set up** with `lunamill init`, all under one owner.
- **A board or builds in the cloud, turned on in each.** `lunamill init`
  then stores the token that lets one repository's checks read the
  others, and in an organization its App covers it
  ([Tokens and secrets](../security/credentials.md)). Without either, you
  close the ticket yourself.
- **Write access to each,** to make the list and to build on your machine.

## Refine it

Run `/lunamill-refine 12` in `acme/api`. Refinement asks which
repositories the ticket touches, and which merges first, then records the
list:

```text
#12 repositories
  ✓ acme/api   set up
  ✗ acme/web   not set up: run lunamill init in acme/web before building
Recorded on #12. acme/web merges after acme/api.
```

A build refuses to start past a ✗ until you do what its line says.
`lunamill ticket repositories 12` checks the list again, and the ticket
gets a `## Repositories` section.

### Changing the list

| What you want to do            | Command                                                                             |
| ------------------------------ | ----------------------------------------------------------------------------------- |
| See the list                   | `lunamill ticket repositories 12`                                                   |
| Replace the list and its order | `lunamill ticket repositories 12 --set acme/api acme/web --after acme/web=acme/api` |
| Add a repository               | `lunamill ticket repositories 12 --add acme/mobile --after acme/mobile=acme/api`    |

`--after acme/web=acme/api` means `acme/web` merges after `acme/api`.
Change the list with these, not by hand: a build refuses a list nobody who
can write to every repository on it confirmed.

## Build it on your machine

Run `/lunamill-build 12` in `acme/api`, or `/lunamill-build acme/api#12`
in `acme/web`. One session builds each repository in merge order, each with
its own rules, gate, and pull request. It clones the others under
`~/.local/share/lunamill/work/`, and deletes each clone once its pull
request merges or closes.

## Build it in the cloud

```bash
lunamill build 12
```

Or move it to Ready, where
[`builds.trigger`](../reference/settings/builds.md#builds) isn't `manual`.
Each repository gets its own
[build in the cloud](../cloud/cloud-builds.md#what-a-build-in-the-cloud-does),
started once the one before opens its pull request.

- **When an earlier pull request has to change,** the session comments
  on the ticket with what to change, and leaves its own pull request a
  draft. Review the earlier one saying
  what to change, and mark the draft ready once that is pushed.
- **When some repositories are private and others public,** build it on
  your machine: no build in the cloud reads both.

## Merge them

A pull request that waits for another says so in two checks:

```text
Merge order      Waits for acme/api#88 to merge        pending
Review verdict   Waits for acme/api#88 to merge        pending
```

Both update within minutes of `acme/api#88` merging. "Review verdict"
holds the merge only where the automated review,
[`pr-review`](../reference/settings/pr-review.md#pr-review), is on and the
repository has the token under
[What you need](#what-you-need). Elsewhere, "Merge order" only tells you
when it's time.

These pull requests never merge themselves, whatever
[`merge.automatic`](../reference/settings/merge.md#mergeautomatic) allows.

## When it's done

The ticket is [In review](board.md#the-six-states) once every repository
has a pull request, and `lunamill status` lists each under it.

| Your situation                                          | What to do                                                                                                                |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| You closed a pull request, or added a repository        | Build the ticket again: only that repository is built                                                                     |
| A repository turns out not to be needed                 | Drop it with `--set`, and close its pull request                                                                          |
| You reopened the ticket after it closed                 | Refine it again if its text changed, then build it: every repository is built again, since earlier merges no longer count |
| `acme/web`'s CI can't pass until `acme/api` is deployed | Deploy `acme/api`, then re-run `acme/web`'s failed checks                                                                 |
