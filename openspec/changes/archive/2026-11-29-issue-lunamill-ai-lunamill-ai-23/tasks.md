# Tasks

## 1. Schema and active time (lunamill-ai/lunamill)

- [x] 1.1 Add `session.active` to `packages/telemetry/src/schema.mts`. Test in `tests/telemetry.test.ts`, "the event schema": it keeps `ms`, drops another field, and refuses a missing, negative, or fractional `ms` (Spec 16).
- [x] 1.2 Write `activeMs` in `src/lib/usage.mts`. Tests in `tests/telemetry.test.ts` under a new `describe("active time")`, each on a small JSONL fixture built in the test: entries out of time order, and `system`, `attachment`, and `api-request` entries between a tool's result and a reply, give the same total as the clean sequence (Spec 4); model replies and tool results count (Spec 5); a typed prompt and a task notification end idle gaps (Spec 6); a 12-minute gap ending in a reply counts 0, and one ending in a tool's result counts 10 minutes (Spec 7); a `lunamill pr wait-checks 12` and a `sleep 60` result count 0 (Spec 8); a subagent file overlapping the main one counts once (Spec 9); a gap straddling `since` counts only its part after (Spec 10); a non-JSON line and an entry with no timestamp are skipped.
- [x] 1.3 Send `session.active` from `recordUsage`. Its `if (rows.length === 0) return;` must not skip `session.active` when there is active time but no usage. Tests with the existing `emit` stub: one event with the note's place and session (Spec 1); none when the active time is 0 (Spec 2); with telemetry off, a `deps.read` that throws is never called (Spec 3).
- [x] 1.4 Add `session.active` to `runEvents` in `src/telemetry/publish.mts`. Extend "a cloud run's events" (Spec 11).
- [x] 1.5 Call `d.recordRun` (it is in `PublishDeps`, so the Publish tests' stubs apply) from the review run's `record` in `src/session-jobs.mts`. Test that a review run's Publish emits `session.usage`, `session.active`, and `stage.ended` with stage `review` (Spec 12), with the stubs the existing Publish tests use.
- [x] 1.6 Add `--stage` to `lunamill pr cost` in `src/pr.mts`. Tests in the `pr` tests: `--stage answer` tags both events, and no flag tags `build` (Spec 13); `--stage nope` prints usage, exits 1, and posts nothing (Spec 14).
- [x] 1.7 Change `lunamill-address-review`'s source to `lunamill pr cost PR --stage answer`, run `lunamill sync`, and check that the copy under `.claude/skills/` matches (Spec 15). Update `docs/reference/cli-internal.md`'s `pr cost` row for `--stage`.
- [x] 1.8 `lunamill specs new 23`, then `lunamill specs finish 23` with the `telemetry-active-time` lines (Spec 1 to 16).
- [x] 1.9 Verify: map Spec 1 to 16 to their tests in the pull request body, and name any without one.
- [x] 1.10 Run `lunamill-trace` for the skill change, then `lunamill gate`.
