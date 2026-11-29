# Refine a ticket

Refining turns a ticket into something a session can build without asking
you anything. You answer only the decisions that are yours.

```text
/lunamill-refine 12
```

## `lunamill-refine`

It works as a product manager, who challenges the ask and brings you only
your decisions, and a tech lead, who settles what the code and the rules
can answer. It reads the ticket, related open tickets, the code, your
`CLAUDE.md` files, and the spec when
[`specs`](../reference/settings/specs.md#specs) is on.

**How it asks.** In your session, each decision is a choice with the
recommended answer first. It asks five questions at most: more means the
ticket is several, and it proposes the split.

**When you aren't in the session,** such as a refinement a workflow
started, it posts the questions as one comment on the ticket. Reply there
with the numbers you disagree with, and anything you leave alone goes
ahead as written. Approving it picks your replies up, or run
`/lunamill-refine 12` to settle them first.

**What it writes,** after your own text:

- Decisions, then [Acceptance criteria](../reference/glossary.md#acceptance-criteria), or a Spec for a change
  [your users will see](../concepts/specs.md#a-change-your-users-will-see).
  Each goes in a ticket field of yours instead when
  [`tickets.fields`](../reference/settings/tickets.md#ticketsfields) names
  one.
- A blocked-by relationship for each ticket that must be built first.
- Mockups for a decision about the look, from your
  [`mockups` plugin](../concepts/plugins.md#mockups) if you have one.
- A `## Threats` section when the ticket names a credential your
  repository doesn't have, or write access for a workflow: what is held,
  who can reach it, and what stays exposed. Without one,
  `lunamill ticket refined` refuses the ticket:
  `missing: ## Threats, since the ticket names a credential this repository does not have: DEPLOY_TOKEN`.
  The [`credentials` policy](../reviews/credentials-policy.md#lunamills-own-policy)
  reads the pull request built from it.

**It worked when** the ticket has a comment saying refinement is done,
and it stays In refinement, waiting on you. Read it, then approve it:
[build it](build.md) with `/lunamill-build 12`, or move it to Ready. A
session never does either unasked.

**To add questions,** write them under "Refining: this repository" in
your `CLAUDE.md`. To refine your own way, name a skill as the
[`refiner` plugin](../concepts/plugins.md#refiner).
