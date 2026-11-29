# Write a ticket

A ticket says what you want, and why. Open it in your ticket system with
the `lunamill` label, and Lunamill builds it after any ticket it waits on.

```markdown
Title: Let shoppers save a cart for later

Shoppers who leave and come back lose their cart. A "Save for later"
button on the cart page should keep it for 30 days, for a signed-in
shopper.
```

It needs no format: [refining it](refine.md) turns it into what a build
needs.

## Which tickets are Lunamill's

Lunamill works only on tickets with its label, `lunamill`, so a board you
share with people who work by hand stays theirs. A ticket gets the label
in one of three ways:

- **Lunamill opens it,** such as from a [follow-up](follow-ups.md).
- **You add it,** in your ticket system or with `lunamill ticket adopt 12`.
- **You run `/lunamill-refine 12` or `/lunamill-build 12` on it,** and the
  session says it added the label.

You can rename the label under
[`tickets.labels`](../reference/settings/tickets.md#ticketslabels).

**Removing the label hands a ticket back.** Nothing builds it, and it
stays in its column. While it has the label, the
[board sync](../reference/glossary.md#board-sync) keeps it in its state's
column: it keeps your moves to Ready and back to Backlog, and moves it
back from anywhere else.

## Tickets that wait on another

When one ticket must be built before another, record it:

```bash
lunamill ticket block 13 --by 12
```

**It worked when** `lunamill ticket blockers 13` lists ticket 12. No build
starts on 13 while 12 is open, and `lunamill ticket unblock 13 --by 12`
takes it off. Sessions record the blockers they find for you.

Two tickets touching the same file is a merge conflict, not a blocker,
and a session [resolves it](review.md#lunamill-resolve-conflicts).

## Tickets across repositories

A ticket can name several repositories, and each gets its own pull
request: [A ticket across repositories](across-repositories.md).
