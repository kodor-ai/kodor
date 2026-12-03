## 1. The table of moved names

- [x] 1.1 Write one test table of old names, run through `config check`, `sync`, `update`'s settings read, `preset check`, and `config get`, each expecting Spec lines 1 to 3 and 29. See it fail first, in `tests/config.test.ts`.
- [x] 1.2 Add `MOVED_KEYS` and `MovedKeysError`, and have each reader print its lines. 1.1 passes.

## 2. The new layout

- [x] 2.1 Change `SETTINGS_KEYS`, `parseSettings`, the `Settings` type, and the schema. `tests/settings-schema.test.ts` and `tests/config.test.ts` pass with Spec lines 4, 5, 7, and 8 to 11.
- [x] 2.2 `explain.mts` in the new order, `pr-review` as a block. A test of Spec line 31 beside the existing explain tests in `tests/config.test.ts`.
- [x] 2.3 `config get` for `pr-review`, `pr-review.enabled`, and `pr-review.rounds` (Spec line 12).

## 3. Readers

- [x] 3.1 Presets: Spec lines 27, 28, and 30 in `tests/preset.test.ts` and `tests/preset-commands.test.ts`.
- [x] 3.2 `merge-policy.mts` and `approval-job.mts` (Spec lines 25 and 26).
- [x] 3.3 `sync.mts` and Publish read `pr-review.rounds` (Spec lines 14 and 16).
- [x] 3.4 `init.mts`: Spec lines 13, 32, and 33 in `tests/init.test.ts`: `enabled` is written before an existing `rounds`, which is kept.
- [x] 3.5 `parts.mts`, `workflow-files.mts`, `runner/index.mts`, and `doctor.mts` (Spec line 24). Every other test that names an old key, about 34 files, moves to the new.

## 4. The command

- [x] 4.1 `lunamill before-cloud-session`, its list line, and its outputs (Spec lines 17 to 22) in `tests/commands.test.ts` and `tests/cli.test.ts`.
- [x] 4.2 `session.yml`, the skills, `rules.md`, and `CLAUDE.md`. Run `node bin/lunamill.js sync`. `tests/` that read `session.yml` pass (Spec line 23).

## 5. Specs and docs

- [x] 5.1 `lunamill specs new 170`, the lines folded, `lunamill specs check`.
- [x] 5.2 The pages, by Proposed docs §7 and §8, and the rule in `docs/developing.md`. A docs test for Spec line 35, from `MOVED_KEYS`, seen failing on today's pages first.
- [x] 5.3 `docs-reader` on the new and rewritten pages.
- [x] 5.4 `lunamill specs finish 170`.

## 6. Verify

- [x] 6.1 Map Spec lines 1 to 36 to the test that checks each, and write any that is missing.
- [x] 6.2 Compare the output against the transcripts in Proposed docs §4 and §5, in the pull request.
- [x] 6.3 `lunamill-trace`, `lunamill gate`, and `npm run pack-check`.

## 7. lunamill-ai/lunamill.ai, after the release

- [ ] 7.1 Rename its two keys, run `lunamill update`, and commit what it writes (Spec line 37).
- [ ] 7.2 `contents.ts`, `home.tsx`, `CLAUDE.md`, `source.ts`, and `docs-source.test.ts` (Spec lines 38 to 40). Its gate, `npm run check`, passes against Lunamill's `main`.
