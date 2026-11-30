# Tasks

## 1. The device flow

- [ ] 1.1 Move the device flow out of `login` into `requestKey` in `src/telemetry/commands.mts` (or a file of its own beside it), and have `login` call it. Test in `tests/telemetry.test.ts`, with a stubbed `fetch`: the name given is sent; a key and login are returned; `expired_token`, `access_denied` with and without a message, and an unreachable API each give their outcome; `slow_down` lengthens the wait. The existing `login` tests pass unchanged. Lines 5, 8, 9, and 10.

## 2. `lunamill init --org`

- [ ] 2.1 The question, its conditions, and the plan row, in `src/init-org.mts`. Test in `tests/init-org.test.ts`: asked with telemetry on and no secret, after the poller's question; Enter is yes; not asked with no key, with `DO_NOT_TRACK`, or with the secret stored; the `usage` row after `secrets`. Lines 1, 2, and 4.
- [ ] 2.2 Fetching and storing the key after the coding agent's token. Test with a stubbed `requestKey`: the name `GitHub Actions: acme`, the printed lines, `openPage` called with the address, the secret's value being the stubbed key and never the machine's key in the env, `✓ Stored 3 secrets and 1 variable for acme.`, and no change to the credentials file. Lines 5, 6, and 7.
- [ ] 2.3 Each failure's line, the rest of setup going on, and the last line staying `✓ acme is set up.`; a failed store of the secret stopping setup; a "no" asked again on the next run. Lines 8 to 11, 14, and 15.
- [ ] 2.4 Run again with the secret stored: no question, and the `usage on` row after "Nothing to do", and before the plan when other work is left. Line 12.

## 3. `lunamill init`

- [ ] 3.1 The question in `src/init.mts`, its conditions, and the `secrets` row. Test in `tests/init.test.ts`: asked on a personal account with the review or builds in the cloud on and telemetry on; not asked in an organization, with neither part on, with telemetry off, or with the secret already stored. Lines 3, 4, and 13.
- [ ] 3.2 Fetching and storing the key after "Go ahead?", and a failure's "Left to do" step. Test with a stubbed `requestKey`: the name `GitHub Actions: sam/web`, the stored repository secret being the stubbed key, and nothing written to the credentials file. Lines 5 to 8 and 11.

## 4. Verify

- [ ] 4.1 Map each Spec line, 1 to 15, to its test, and write one for any line without.
- [ ] 4.2 Each new test seen failing first, by its red run or one mutation.
- [ ] 4.3 Put the side-by-side comparison of the tests' output with "Proposed docs" in the pull request.

## 5. The gate

- [ ] 5.1 `lunamill gate` passes. There are no end-to-end specs in this repository.
