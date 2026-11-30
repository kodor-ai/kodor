# Design

## Where it goes

- **The device flow** moves out of `login` in `src/telemetry/commands.mts` into one function, such as `requestKey(d, name)`, that posts `/v1/device/code` with `{ client: "lunamill", name }`, polls `/v1/device/token` as `login` does today (`authorization_pending`, `slow_down`, `expired_token`, `access_denied`), and returns the key and login, or why it failed: `expired`, `refused` with the API's message, or `failed` with a reason. It takes a callback that is given the address, code, and expiry once the code is issued, so each caller prints its own lines. `login` calls it with `hostname()` as today, then writes the credential and prints exactly what it prints today.
- **Whether the machine's telemetry is on** is `telemetryKey(env) !== null && turnedOff(env) === null`, from `src/telemetry/settings.mts`, the test `lunamill telemetry status` uses for "On". Both commands read it from their deps' environment, so a test sets it, not the test runner's own `LUNAMILL_TELEMETRY=off`.
- **`src/init-org.mts`:**
  - The question goes after the poller's, before the plan, only when the machine's telemetry is on and `secrets` (from `organization.secrets()`) lacks `LUNAMILL_TELEMETRY_TOKEN`.
  - The `usage` row goes after `secrets` in `rows`.
  - The key is fetched after the coding agent's token step and before the secrets are stored, through a new dep on `InitOrgDeps`, such as `requestKey: (name, shown) => Promise<KeyOutcome>`. It opens the address with `d.openPage`, stores the key with `organization.setSecret`, and adds it to `counts.secrets`.
  - The `usage on` row prints after "Nothing to do", or before the plan, with `say.row` at the plan's width of 9.
  - A failure prints its `✗` line and goes on to the other steps; it isn't a `StepFailed`.
- **`src/init.mts`:**
  - The question goes before "Go ahead?", only when `!isOrganization`, the resolved `parts` set includes `review` or `cloud` (what is on after this run: parts already on, a preset's, and those just ticked), the machine's telemetry is on, and `isSet("LUNAMILL_TELEMETRY_TOKEN")` is false.
  - The name joins `toStore` for the `secrets` plan row.
  - After "Go ahead?", the key is fetched with the other secrets, through the same `requestKey` dep on init's deps, and stored with `runner.setSecret`.
  - A failure prints its `✗` line and pushes the "Left to do" step onto `left`.
  - It never goes into `writeCredential` or the machine's token store (the `machine` field of a `SecretStep`), so it is not a `SecretStep` of a tool; it is init's own step.
- **Wiring `requestKey`:** each command's real deps build it from the same pieces `login` uses (`fetch`, `sleep`, `now`, and the environment, init's own), and pass the address to `d.openPage`. Tests stub it whole.
- **Storing it:** `organization.setSecret` inside `step(...)`, as the other secrets are, so a failure is a `StepFailed`; in `init`, `runner.setSecret` the way its other secrets are stored. Only the device flow's failures print a `✗` line and carry on.
- **COMMAND in the retry lines:** the same command `init --org` already prints in "Run lunamill init --org ADDRESS again", with ADDRESS as it prints it there.
- **The key's name:** `GitHub Actions: ORG` and `GitHub Actions: OWNER/REPO`, from the organization's login and `repository`. The runner's label could replace "GitHub Actions" later; today GitHub Actions is the only runner.

## Contracts

- `POST {apiUrl}/v1/device/code` with `{ "client": "lunamill", "name": "GitHub Actions: acme" }`, then `POST {apiUrl}/v1/device/token` with `{ "device_code": ... }`, as `login` sends today. The answer's `key` is the secret's value, and `login`, when present, is LOGIN.
- The secret's name is `LUNAMILL_TELEMETRY_TOKEN` (`KEY_NAME` in `src/telemetry/settings.mts`), at `--visibility all` for an organization, as `organization.setSecret` already sets it.
- The address printed and opened is `verification_uri_complete` when the API gives one, otherwise `verification_uri`, as `login` prints it.

## States

Per run: not offered (telemetry not on, an organization's repository, no review or cloud on a personal account, or the secret already there); offered and declined, offered again next run; offered, accepted, and stored; offered, accepted, and failed (expired, refused, or unreachable). A second run with the secret stored prints the `usage on` row in `init --org`, and nothing in `init`.

## Edge cases

- `slow_down` lengthens the wait between polls by five seconds, as in `login`.
- The person answers yes and then no at "Go ahead?": nothing is requested.
- `init --org` with nothing else to do but the key, because the organization is set up but has no `LUNAMILL_TELEMETRY_TOKEN`: the plan has only the `usage` row, and "Go ahead?" asks as usual.
- No browser, as over SSH: the address and code are printed, as for the App's steps.
- The person confirms in a browser signed in to another lunamill.ai account: the `✓ Confirmed by LOGIN` line names that account.
- Ctrl-C during the wait stores nothing, as any interruption of `init`.

## Risks and rollback

A defect here can only leave the secret unset, or store a wrong value, which makes Publish's sends fail with `Usage not sent: ...` and changes no run's result (#148). Rollback is reverting the pull request; a stored secret is removed with `gh secret delete`. The device flow's move out of `login` is the one change to existing behavior, and its tests pin `login`'s output.

## Dependencies

None open. #148 has merged. #147 is blocked by this one, recorded.
