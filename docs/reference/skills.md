# Skills and agents

Every skill and agent Lunamill brings. An agent is a reviewer a session
launches, which changes nothing.

You call a skill as a slash command, with the ticket or pull request
after it: `/lunamill-refine 12`
([Skills in Claude Code](../integrations/claude-code.md#skills-in-claude-code)).
Typing `/lunamill` lists them, which also shows the session found
Lunamill.

## At a glance

| Slash command                                                                         | What it does                                                             | Written to your repository               |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ---------------------------------------- |
| [`/lunamill-refine 12`](../workflow/refine.md#lunamill-refine)                        | Turns a ticket into a spec a builder can start from                      | Always                                   |
| [`/lunamill-build 12`](../workflow/build.md#lunamill-build)                           | Builds a ticket to a reviewed pull request                               | Always                                   |
| [`/lunamill-address-review 280`](../workflow/review.md#lunamill-address-review)       | Works a pull request's review until it can merge                         | Always                                   |
| [`/lunamill-resolve-conflicts 280`](../workflow/review.md#lunamill-resolve-conflicts) | Merges your default branch into a pull request and settles the conflicts | Always                                   |
| [`/lunamill-diagnose`](#lunamill-diagnose)                                            | Finds a bug's cause before any code changes                              | Always                                   |
| [`/lunamill-mutate`](#lunamill-mutate)                                                | Proves a test can fail                                                   | Always                                   |
| [`/lunamill-trace`](#lunamill-trace)                                                  | Traces a change to the rules through every kind of change                | Always                                   |
| [`/lunamill-deps`](../cloud/dependency-updates.md#lunamill-deps)                      | Moves dependency pull requests toward merged                             | With a `.github/dependabot.yml`          |
| [`/lunamill-design`](../reviews/website-review.md#lunamill-design)                    | Designs a visible change to a website, with mockups                      | With [`site`](settings/site.md#site) set |

`lunamill sync` removes one again when what wrote it is
undone. A [plugin](../concepts/plugins.md#the-roles) of yours can stand in
for the refiner, builder, prover, test reviewers, and conflict resolvers.

## `lunamill-diagnose`

Finds the cause of a bug, a flaky test, or a slowdown before changing any
code. It builds one command that fails on the exact symptom, then tests
the likely causes one change at a time.

## `lunamill-mutate`

Proves a test can fail, for a test written after its code or never seen
failing. It breaks the code one way at a time, watches the test go red,
and puts the code back. It is the [prover](../concepts/plugins.md#prover)
a build calls, unless your settings name your own.

## `lunamill-trace`

Before a change to the rules, a skill, an agent, or a workflow, a fresh
agent traces each kind of change in `.claude/change-types.md` through the
rules as they would stand. It reports any kind that got heavier, lighter,
or ambiguous, and any two rules that now disagree, on the pull request or
in the session.

Without `.claude/change-types.md`, your list of the kinds of change, each
with a real example, it stops, and a comment shows the file's shape.

## The built-in agents

| Agent                       | What it reads                                                                                                                                | Written to your repository                                                                                                                                                          |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `lunamill-ticket-readiness` | A refined ticket, cold, listing every question a builder would still ask. Any refiner's ticket, against the same list                        | Always                                                                                                                                                                              |
| `lunamill-test-reviewer`    | New or changed tests: one behavior each, each able to fail, no waits on a timer. It takes specifics from your instructions beside your tests | Always                                                                                                                                                                              |
| `lunamill-ui-reviewer`      | A change to a website's look, through `lunamill site compare`'s pictures and the states the change is about. Slow                            | With `site` set, listed under [`plugins.build.reviewers`](settings/plugins.md#pluginsbuild)                                                                                         |
| `lunamill-e2e-reviewer`     | New or changed browser tests: specs that go around their page objects, elements not found as a user would, and waits on a timer              | With [`commands.end-to-end`](settings/commands.md#commandsend-to-end) set, listed under [`plugins.test.reviewers`](settings/plugins.md#pluginstest) beside `lunamill-test-reviewer` |

None of them runs the test suite.
