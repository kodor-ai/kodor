# Tasks

## 1. lunamill-ai/lunamill: the event and the senders

- [x] 1.1 Add `pr.ticket` to the schema; a test in `tests/telemetry.test.ts`
      that `validateEvent` keeps a `pr.ticket` with a ticket and with null.
- [x] 1.2 `pr open --ticket`: tests in `tests/pr.test.ts` for lines 2, 3,
      and 4, red first.
- [x] 1.3 `pr ticket`: tests in `tests/pr.test.ts` for lines 5 to 9.
- [x] 1.4 Null tickets on pull request events: tests for line 10 in
      `tests/pr.test.ts` (`open`, `cost`, `wait-checks`) and
      `tests/pr-watch.test.ts`, each seen red with a clock on another
      ticket; remove `clockTicket`.
- [x] 1.5 `runEvents`: tests in `tests/telemetry.test.ts`, where
      `runEvents` is tested, for lines 11 and 12.
- [x] 1.6 `requests.mts`: tests beside the existing `allow` tests for
      lines 13 and 14, line 13 seen red first; and a Publish test that a
      build opening a pull request with the token set sends exactly one
      `pr.ticket`, naming the run's ticket.
- [x] 1.7 `lunamill-build` step 6, sync, the `cli-internal.md` rows, and
      the OpenSpec change with `lunamill specs check`.
- [x] 1.8 Verify: each of lines 1 to 14 named beside the test that
      exercises it in the pull request body; write any missing.
- [x] 1.9 `lunamill gate`; `npm run pack-check`.

## 2. lunamill-ai/lunamill.ai: the link

- [ ] 2.1 `scripts/sync-telemetry.sh` from lunamill's merged `main`.
- [ ] 2.2 Migration `003_pr_links.sql`.
- [ ] 2.3 `apply` and `ROLLUPS_VERSION`: tests in
      `packages/db/tests/db.test.ts`, on PGlite, through `apply` and
      `ticketDetail`/`recentTickets`, for lines 15 to 22: relink moves
      cost and the pull list (15, 16); out-of-order statements (17);
      earliest-named and a statement replacing it (18, the #31/#23 case:
      an old-style event naming #23 with a pull request, then a
      `pr.ticket` naming none); merge date through the link (19); cost
      with both charged to the pull request (20); ticket-only cost (21);
      a repeated statement (22); and a `--none` statement leaves no row
      with a null ticket in `recentTickets`.
- [ ] 2.4 Line 23: a test that `rebuildIfStale` at version 2 rebuilds and
      the numbers follow lines 15 to 21.
- [ ] 2.5 Root `tests/telemetry-stack.test.ts`: one end-to-end case of a
      `pr.ticket` sent through the API and read on the ticket page.
- [ ] 2.6 Verify: lines 15 to 23 each named beside a test in the pull
      request body.
- [ ] 2.7 `lunamill gate`.
