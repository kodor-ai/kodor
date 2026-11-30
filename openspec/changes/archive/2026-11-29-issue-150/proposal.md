# Proposal

From [lunamill-ai/lunamill#150](https://github.com/lunamill-ai/lunamill/issues/150). The transcripts the owner approved are in the ticket's "Proposed docs".

### Why

#148 lets a cloud run's Publish job send that run's usage when the `LUNAMILL_TELEMETRY_TOKEN` secret is set. Nothing creates the key or stores the secret. Today the only way is to make a key and paste it into GitHub by hand, so in practice cloud builds send nothing. Their cost is missing from app.lunamill.ai while local builds' cost is there.

### What changes

`lunamill init` offers cloud usage reporting as one yes/no question, shown only to someone whose machine already sends its own usage.

- **`lunamill init --org ADDRESS`** stores the key as an organization secret, as it already stores the organization's Claude credentials (`organization.setSecret` in `src/init-org.mts`). Every repository in the organization then reports with no setup of its own.
- **`lunamill init`** on a personal account stores it as a repository secret, as it stores its other secrets (`runner.setSecret` in `src/init.mts`). In an organization's repository, `init` asks nothing about it: only `init --org` stores it there.
- **Cloud builds get a key of their own, never a copy of the machine's.** `init` runs the device flow that `lunamill login` runs (`/v1/device/code`, approval at app.lunamill.ai/activate, then `/v1/device/token`). It names the key for where it will run, such as `GitHub Actions: acme` or `GitHub Actions: sam/web`, and stores the key it gets as the secret, without saving it on the machine. So revoking a laptop's key leaves CI reporting, and the dashboard's key list tells the two apart. The device flow's `name` field already becomes the key's label, so api.lunamill.ai needs no change.

### Acceptance criteria

- [ ] When `init --org` runs, or `init` runs on a personal account with builds in the cloud or the review on, on a machine that holds a telemetry key, it asks whether to send the usage of builds in the cloud, saying in one line what is sent and where.
- [ ] When the machine holds no telemetry key, `init` does not mention telemetry, so nothing reveals the hidden feature before #147 announces it.
- [ ] On yes, `init` prints the activation URL and code, waits for approval as `lunamill login` does, and stores the key as an organization secret (`--org`) or a repository secret (`init`), named `LUNAMILL_TELEMETRY_TOKEN`.
- [ ] The key is labeled for the organization or the repository, and that label appears in the key list on app.lunamill.ai.
- [ ] The key is never written to the machine's credentials file, and the machine's own key is never copied into a secret.
- [ ] Running `init --org` again when the secret already exists asks nothing about it, and prints that reporting is on with the command that turns it off, `gh secret delete LUNAMILL_TELEMETRY_TOKEN --org ORG`. `init` on a personal account doesn't ask again in a repository that has the secret.
- [ ] A refused or expired code leaves no secret and says how to try again. The rest of `init` carries on.
- [ ] Tests cover the offer being shown and hidden, the secret's scope for `--org` and for a repository, and that the machine's key is never used.

### Notes for refinement

- This adds a credential to what `init` creates, so refinement writes the Threats section: who can reach the secret (only the Publish job, per #148), what the key opens (sending events to one workspace, nothing else), and how it is revoked.
- app.lunamill.ai has only personal workspaces today, so an organization's key reports into the workspace of the person who approved it. Shared organization workspaces are a separate decision.
- The docs in #147 describe this setup once it exists.

### Decisions

- **A yes/no question, not a part** (owner, 2026-11-30). Parts are a checklist every user sees, written to the settings and the docs. This one is hidden until #147 and lives only in a secret.
- **Enter answers yes** (owner, 2026-11-30). Only someone who already ran `lunamill login` sees it.
- **"This machine holds a key" is what `lunamill telemetry status` calls "On"** (owner, 2026-11-30): a key from `lunamill login` or `LUNAMILL_TELEMETRY_TOKEN` in the environment, with telemetry not turned off by `DO_NOT_TRACK` or `LUNAMILL_TELEMETRY`.
- **A failed browser step doesn't change `init --org`'s last line** (owner, 2026-11-30). The `✗` line above it says what didn't happen and how to try again; everything the organization needs to build is in place.
- **Turning it off is the printed `gh secret delete` command** (owner, 2026-11-30). `init --org` has no way to turn a part off, so a second run names the one command that does. Revoking the key on app.lunamill.ai stops it too.
- **A key per repository on a personal account** (owner, 2026-11-30). GitHub has no Actions secrets for a personal account as a whole. Each key can be revoked alone.
- **In an organization, only `init --org` stores the secret** (owner, 2026-11-30). A developer in an organization pastes no token today and may not be allowed to set a repository's secrets.
- **A failure to reach lunamill.ai is handled like a refusal** (tech lead). When the device flow can't start, or lunamill.ai answers with an error it has no message for, `init` says so on one `✗` line, stores nothing for it, and carries on, as for an expired code.
- **The device flow is shared with `lunamill login`** (tech lead). Both ask for a key the same way, and differ only in the key's name and where the key goes: the machine's credentials file for `login`, a secret for `init`. `lunamill login` prints and does what it does today.
- **A "no" is asked again on the next run** (tech lead). Nothing records the answer: the question shows whenever the secret is absent and the other conditions hold, as `init` asks again for any secret left unset.
- **Storing the new secret fails as the other secrets do** (tech lead). Only the browser step carries on when it fails. A failed `gh secret set` for `LUNAMILL_TELEMETRY_TOKEN` stops setup with `✗ Could not ...` and the command to run again, as "A step that fails" says today, and the key the browser step gave stays unused in the key list until it is revoked.
- **No blockers.** #148 has merged. #147 waits on this one, already recorded, since its docs describe this setup.

### Threats

| What is held                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Who can reach it                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | How established tools handle it                                                                                                                                                                                                                                                                                                                                                                                                                                       | What stays exposed                                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `LUNAMILL_TELEMETRY_TOKEN`, a new ingest key for api.lunamill.ai, made by this setup. It opens one thing: adding events to the lunamill.ai workspace of the person who confirmed the code. It reads nothing back. It lasts until it is revoked in the key list on app.lunamill.ai, where it shows as `GitHub Actions: ORG` or `GitHub Actions: OWNER/REPO`. It is stored as an organization secret readable by every repository (`--visibility all`, as the Claude token is), or as one repository's secret. | **On the person's machine:** the `lunamill init` process alone, in memory, from the device flow's answer until `gh secret set` reads it on standard input, never as an argument. It is never written to the credentials file or printed. **In a run:** only the Publish job's two `lunamill session publish` steps (#148), never the Session job, which holds the AI and has no network, or Prepare. **Outside a run:** whoever can change a repository's default-branch workflows, as for every secret, and an organization owner, who can replace it. | The OAuth 2.0 device authorization grant (RFC 8628), which `gh auth login` and the Claude Code login also use, issues a token to the device that showed the code, after the person confirms it in a browser where they are signed in. GitHub's "Using secrets in GitHub Actions" stores a secret encrypted, and masks it in logs. `gh secret set` reads the value from standard input. Codecov's upload token is a repository or organization secret in the same way. | A steered AI in a session can't reach the key. A person who can change a repository's workflows can take it, and add events to that workspace until it is revoked. Someone who sees the code on the person's screen could confirm it in their own browser first, which would send the organization's usage to their workspace: `init` prints who confirmed it, so the person sees it at once, and revokes it on app.lunamill.ai. |

**Not doing:**

- Documenting the setup, the question, or the secret (#147).
- Honoring a repository's `telemetry: false` (#153).
- Asking in an organization's repository, or storing a repository secret there.
- A checklist part, a settings key, or a line in the "Found" block for it.
- Revoking a key, or deleting the secret, from `init`.
- Shared workspaces for an organization.
- Changing `lunamill login`'s output or the key it keeps.
