# Design

## Where it goes

- `src/workflow-files.mts`: the `telemetry-token` line in `factoryWorkflow`'s `secrets:` block, after `claude-api-key` and before `...extra(o.secrets)`.
- `.github/workflows/run.yml`: declare `telemetry-token` under `on.workflow_call.secrets` (`required: false`), add it to the `&session-secrets` anchor the review and answer jobs share, and pass it in the `default-branch` job's `secrets:`. Not in the `pull-request` or `tickets` jobs'.
- `.github/workflows/run-default-branch.yml`: declare it, and add it to its own `&session-secrets` anchor for the build, conflict, and dependency calls.
- `.github/workflows/session.yml`: declare it; in the `publish` job, add `LUNAMILL_TELEMETRY_TOKEN: ${{ secrets.telemetry-token }}` to the `env` of "Record the review" and "Publish what the session left" only.
- `src/session-jobs.mts`, `record()` (the review path): after `postCost`, call `d.recordRun(d.dir, d.run, { pull: d.run.pull, opened: false, outcome })`, with `outcome` `nothing` when `env.CONCLUSION` is `success` and `failed` otherwise, and print `Usage not sent: ${reason}.` when it returns a reason, as `session-publish.mts` does. `runEvents` already leaves out `pr.state` when `opened` is false, and tags the stage with `run.kind`, which is `review`.
- `src/session-publish.mts`, where it runs the session's asked commands (`prMain` with `...d.pr`, and `d.ticket`): give them an environment with `LUNAMILL_TELEMETRY=off`, so `recording` and `emit` return before recording. `prEvent` in `src/pr.mts` reads `d.env ?? process.env`, so set `env` on the deps passed to `prMain`, and the same for `d.ticket`. The process's own environment keeps the key, which `recordRun` reads.
- Then `node bin/lunamill.js sync`, so this repository's own `lunamill.yml` gains the line, and commit both.
- These files are in "Changing the process: this repository": `run.yml`, its groups, `session.yml`, `workflow-files.mts`, and the `session-*.mts` files. So the pull request runs `lunamill-trace` before it is marked ready.

## Contracts

- Caller secret name `telemetry-token`; repository secret `LUNAMILL_TELEMETRY_TOKEN`; step environment variable `LUNAMILL_TELEMETRY_TOKEN`, the name `telemetryKey` in `src/telemetry/settings.mts` already reads from the environment.
- Events: unchanged schema. A review sends `session.usage` and `stage.ended` with `stage: "review"`.

## States

Per run: no secret (nothing sent, as today); secret set and send succeeds (nothing printed); secret set and send fails (`Usage not sent: ...`, events lost).

## Edge cases

- The secret unset: GitHub passes an empty string, and `telemetryKey` treats an empty variable as no key; a test checks it.
- A Dependabot-started run: no Actions secrets, so the same as unset.
- A review of a fork's pull request on `pull_request_target`: gets the key, runs only the default branch's code.
- A review whose session job failed: `stage.ended` with `failed`; usage still sent when `out/cost.json` exists.
- No `out/cost.json`: `recordRun` already sends `stage.ended` alone.
- Lunamill's own repository calls the workflows from the same commit, so its pull request's checks exercise the new declarations.

## Risks and rollback

A secret passed to a workflow that doesn't declare it fails the whole call, so a mismatch between `lunamill.yml` and `run.yml` stops every Lunamill run in a repository. `lunamill.yml` always calls `run.yml` at the version its lock names, written by the same `sync`, so they match; `tests/workflow-files.test.ts` and the "Lunamill files in step" job hold that. Rollback is reverting the pull request and releasing; a repository already on the new `lunamill.yml` keeps calling the version it names.

## Dependencies

None. #150 and #153 are blocked by this one. The pull request adds a credential to the workflows, so the credentials approval policy waits for the owner's approval of it.
