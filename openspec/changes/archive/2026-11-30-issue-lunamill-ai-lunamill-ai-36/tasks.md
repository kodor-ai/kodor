# Tasks

## 1. Ticket states (lunamill-ai/lunamill)

- [x] 1.1 `TicketState` and `Tickets.states` in `src/tickets/types.mts`, implemented in `tests/memory-tickets.ts`.
- [x] 1.2 `states` in `src/tickets/github.mts`; tests in `tests/tickets-github.test.ts` against recorded GraphQL pages: each close reason's mapping (Spec 2), a null reason, the 180-day cut, a reopened issue's `at` from its last `ReopenedEvent`, and paging past 100.
- [x] 1.3 `ticket.state` in `packages/telemetry/src/schema.mts`; tests in `tests/telemetry.test.ts` that each state is accepted and any other refused (Spec 10).
- [x] 1.4 The fact ID; tests that the same ticket, state, and `at` give the same ID, that each one changed gives another, and that the sending repository does not change it (Spec 4).
- [x] 1.5 `lunamill telemetry tickets` in `src/telemetry/commands.mts`; tests with a fake fetch and the memory tickets for Spec 1, 3, 5, 6, and 7, including a refused request (exit 1), a partial rejection (exit 0), and that an event already in the machine's spool is neither sent nor removed.
- [x] 1.6 `src/commands-list.mts` args; a test that `--help` does not list it (Spec 11).
- [x] 1.7 The `report` job in `run-tickets.yml` and the secret in `run.yml`; tests in `tests/workflows.test.ts` reading the YAML for Spec 8 and 9: its events, `needs` and `!cancelled()`, no board-part condition, its permissions, and that no other job in `run-tickets.yml` gets `telemetry-token`. Update the lists of `run-tickets.yml`'s jobs in `tests/workflows.test.ts`, `tests/boundary.test.ts`, and `tests/fork-safety.test.ts` where the gate says they enumerate them.
- [x] 1.8 `lunamill specs new 36` before 1.1, and `lunamill specs finish
36` after 1.7.

## 4. Verify and gate

- [ ] 4.1 Map every Spec line to its test, in each pull request, naming any line without one; Spec 24 is checked by reading the migration.
- [ ] 4.2 `lunamill gate` in each repository; `lunamill end-to-end FILE
--times 10` for any end-to-end spec changed in lunamill.ai.
- [ ] 4.3 `lunamill-trace` in lunamill-ai/lunamill before it is marked ready: it changes when a job of `run-tickets.yml` runs.
