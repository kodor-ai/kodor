# Follow-ups

A follow-up is something a session noticed while building and didn't fix.
It lists them at the end of the pull request's description, and ticking
one's box before you merge turns it into a ticket.

```markdown
### Noticed, not fixed

Tick a box, and merging opens a ticket for it. To have one fixed here
instead, say so in a review, such as "fix 1".

1. [ ] **The heading skips a level.** On the About page it goes from level 1
       to level 3. See `src/pages/about.tsx`.
2. [ ] **A search test cannot fail.** It passes even when search returns
       nothing. See `tests/search.spec.ts`.
```

A session fixes anything small that is part of its change, and lists
what a user or a maintainer would run into, three at most.

Decide about each one while you review:

- **To get a ticket,** tick its box before you merge. The ticket gets its
  words as they read when you merge.
- **To have it fixed here,** submit a review that says "fix 1", and leave
  the box empty. A session [answers it](review.md).
- **To drop it,** leave the box empty.

**It worked when** the description says "Opened #101." after each
follow-up you ticked, a few minutes after the merge. If one is missing,
re-run the failed CI run whose job is "Open the ticked tickets": it never
opens a ticket twice.

No ticket is opened for a pull request closed without merging, one that
[merges itself](merge.md#who-merges) before anyone ticks a box, one from a
fork, or a box ticked after the merge.

**Check the boxes before you merge a pull request built on your
machine.** A session there uses your account, and is told never to tick
one, but nothing stops it.
