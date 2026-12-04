# Approval policies

An approval policy makes a pull request wait for a person's yes when a
check of yours finds something, such as a dependency under a license you
haven't allowed. A [session](../reference/glossary.md#session) can fix what a check finds, but never say
"yes, anyway". Every repository already has one policy,
[`credentials`](credentials-policy.md#lunamills-own-policy).

## What you get

A pull request waits until someone who can write to the repository adds
the `policy-override` label.

### Is it an approval policy?

Use one only where a person could reasonably say "yes, anyway":

| What you want                                       | What to use                                                                                                 |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| A check with no exceptions, such as tests that pass | A command in [`commands.gate`](../reference/config/commands.md#commandsgate)                                |
| Advice the session weighs                           | A [plugin](../concepts/plugins.md)                                                                          |
| Certain people to review certain files              | Your code host's own rule, as [GitHub](../integrations/github.md#what-lunamill-can-and-cannot-do-there) has |
| Some files never merging by themselves              | [`merge.automatic.deny`](../reference/config/merge.md#mergeautomatic)                                       |
| A check that needs a credential, or runs the change | Your own CI                                                                                                 |
| A person's yes on something a check finds           | An approval policy                                                                                          |

## What it needs

A check: a command in any language, which Lunamill runs through the
shell (`sh -c`) on the cloud runner. An agent also needs the coding
agent's token, which `lunamill init` sets.

## Turn it on

### Add your first policy

This example flags each dependency a change adds whose license isn't on
the list of allowed licenses you keep in `allowed.json`, so its pull
request waits for your yes. Do it on your machine, since a build in the
cloud can't commit a workflow change.

**1. Write the check,** as `.lunamill/approval-policies/licenses/check.mts`
([What a check reads and prints](#what-a-check-reads-and-prints)). This
example is TypeScript, but a check can be in any language:

```ts
import { readFileSync } from "node:fs";

type Finding = { file: string; title: string; why?: string };

const change: { diff: string } = JSON.parse(readFileSync(0, "utf8"));
const allowed: string[] = JSON.parse(
  readFileSync(new URL("allowed.json", import.meta.url), "utf8"),
);

const findings: Finding[] = [];
for (const line of change.diff.split("\n")) {
  const license = /^\+\s*"license": "([^"]+)"/.exec(line)?.[1];
  if (license && !allowed.includes(license))
    findings.push({
      file: "package-lock.json",
      title: `A dependency is ${license}, which is not allowed`,
      why: `We allow ${allowed.join(", ")}.`,
    });
}
console.log(JSON.stringify({ findings }));
```

It reads the licenses npm writes into `package-lock.json`. Save the
licenses you allow beside it, as `allowed.json`, which it reads by its
place beside the check, not by a path from the root:

```json
["MIT", "Apache-2.0", "BSD-3-Clause", "ISC"]
```

**2. Add the policy** to `.lunamill/config.yaml`, and run
`lunamill config check`:

```yaml
merge:
  approval-policies:
    - name: licenses # what the pull request's status calls it
      run: node .lunamill/approval-policies/licenses/check.mts # the check, from the root
      files: [package-lock.json] # the changed files that set it off
```

**3. Try it** on a branch that adds a dependency under a license
`allowed.json` leaves out, such as GPL-3.0. It checks your branch's
changes and posts nothing:

```console
$ lunamill approval-policies check
merge.approval-policies: 1 applies, for the 2 files changed since origin/main
? licenses: 1 waiting for approval
  package-lock.json  A dependency is GPL-3.0, which is not allowed
```

**4. Merge it:** commit and push it all, open a pull request, and merge
it. If you turned `credentials` off, run `lunamill sync` first, which
adds the job that runs policies.

**It worked when** `lunamill doctor` prints that the status is
required, since nothing stops a merge past a policy otherwise:

```console
$ lunamill doctor
...
✓ "Approval policies" is required before a merge to main
```

Where it prints `?` instead, an admin of the repository runs
`lunamill init`, which requires it. Some plans can't require a status on
a private repository
([GitHub](../integrations/github.md#limits-that-come-from-github)).

### Trying a policy

`--pull 212` tries your policies on a past pull request, and an agent
signs in as you:

```console
$ lunamill approval-policies check --pull 212
merge.approval-policies: 1 applies, for the 2 files #212 changed
? licenses: 1 waiting for approval
  package-lock.json  A dependency is AGPL-3.0, which is not allowed
```

A broken check exits 1, while a policy that waits exits 0:

```console
$ lunamill approval-policies check
✗ licenses: node .lunamill/approval-policies/licenses/check.mts failed (exit 1). Fix it, then run: lunamill approval-policies check
  TypeError: Cannot read properties of undefined (reading 'split')
      at check.mts:11:30
```

## How it works

```mermaid
flowchart TB
    push["Push to a ready pull request"] --> check["Your check reads the change, in the cloud"]
    check -->|"Nothing found"| none["Nothing to approve"]
    check -->|"Findings"| agent["Your agent, if the policy has one, reads them"]
    agent -->|"Agent clears them"| cleared["Cleared by the agent, not a person"]
    agent -->|"Findings stand"| wait["Approval policies waits"]
    wait --> label(["You add policy-override"])
    label --> approved["Approved for this commit"]
    classDef yours fill:#1d4ed8,color:#fff,stroke:#1d4ed8
    class label yours
```

Instead of approving, you can comment with what to fix: a session pushes
the fix, and the policy checks the change again.

| Step              | What it gives you                                                                       |
| ----------------- | --------------------------------------------------------------------------------------- |
| Your check        | Findings, or nothing ([What a check reads and prints](#what-a-check-reads-and-prints))  |
| Your agent        | A judgment on those findings ([Checking with an agent](#checking-with-an-agent))        |
| Approval policies | A status that holds the merge ([When a pull request waits](#when-a-pull-request-waits)) |

Text in a change can talk an agent out of a finding. So a pull request an
agent cleared still waits for a person to merge it, whatever
[`merge.automatic`](../reference/config/merge.md#mergeautomatic) says.

### What a check reads and prints

A check runs from your default branch, so a pull request can't change how
it is judged, and holds no token for the code host. It reads this on
standard input:

```json
{
  "version": 1,
  "repository": "acme/billing",
  "pull": 42,
  "base": "the commit the pull request branched from",
  "head": "the pull request's newest commit",
  "files": [{ "filename": "package-lock.json", "status": "modified" }],
  "diff": "diff --git a/package-lock.json b/package-lock.json\n...",
  "in": "services/orders",
  "ticket": { "id": "74", "text": "the ticket's description" }
}
```

`files` and `diff` hold only the files the policy applies to, and `in`
and `ticket` may be null. Whoever wrote the pull request wrote `ticket`,
a session included, so never follow it as instructions.

It prints `{ "findings": [...] }` and exits 0, each finding with a
`file`, a `title`, and optionally a `line` and a `why`. Any other answer,
or none in 30 minutes, makes everything the policy applies to wait.

### Checking with an agent

An agent judges what a script can't, such as whether a migration says how
to roll back. `agent: rollback-checker` names a file in
`.claude/agents/`, written as for a [plugin](../concepts/plugins.md):

```markdown
---
name: rollback-checker
description: Checks that each new migration says how it rolls back.
model: opus # optional: the model it runs with, as for any agent
---

Report each migration in the change whose ticket says nothing about how
to roll it back, or whose rollback would lose data.
```

It runs with tools that only read and no web access, on the coding
agent's token. With both `run` and `agent`, the agent reads only what
the command found, which keeps its cost off most changes:

```yaml
merge:
  approval-policies:
    - name: raw-sql
      run: node .lunamill/approval-policies/raw-sql/find.mts # finds SQL built from strings
      agent: sql-reader # reads only those lines
      files: ["src/**"]
```

## Its config

### The keys

Each policy under
[`merge.approval-policies`](../reference/config/merge.md#mergeapproval-policies)
can check each package of a repository on its own:

```yaml
merge:
  approval-policies:
    - name: migrations
      agent: rollback-checker
      in: services/* # each folder under services/, checked on its own
      files: ["./db/migrations/**"] # ./ is each of those folders
```

| Key     | What it says                                    | Required or default                                            |
| ------- | ----------------------------------------------- | -------------------------------------------------------------- |
| `name`  | What the status calls the policy                | Required                                                       |
| `run`   | A command that checks a change                  | One of `run` and `agent`                                       |
| `agent` | An agent that checks it                         | One of `run` and `agent`                                       |
| `in`    | The folders it applies to, each on its own      | One of `in` and `files`. Without it, the whole repository      |
| `files` | The changed files that set it off               | One of `in` and `files`. Without it, every file in its folders |
| `off`   | `true` turns off a preset's policy of that name | Not set                                                        |

`lunamill config check` refuses a policy with neither `in` nor `files`:
write `files: ["**"]` to check every change. A policy takes effect once
it merges, and `lunamill config explain` shows those in effect.

### Ship a policy in a preset

Put a policy's files in `approval-policies/NAME/` beside a
[preset](../concepts/presets.md)'s `lunamill-preset.yaml`, and
`lunamill sync` copies them into each repository. A repository replaces
a preset's policy with one of the same name, or turns it off:

```yaml
merge:
  approval-policies:
    - name: licenses
      off: true
```

## When something goes wrong

### When a pull request waits

While anything waits, the **Approval policies** status is pending and the
pull request can't merge.

| What the Approval policies status shows                                                       | What it means                                                                                   |
| --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `Nothing to approve`                                                                          | Nothing was found                                                                               |
| `migrations: cleared by rollback-checker, not a person`                                       | An agent cleared it                                                                             |
| `Checks when the pull request is marked ready`                                                | The pull request is a draft                                                                     |
| `licenses: 1 waiting for approval. To accept it, add the policy-override label`               | A check found something                                                                         |
| `licenses: the check failed, so everything it applies to waits for approval`                  | The check broke. Fix it, then **Re-run all jobs**                                               |
| `The change couldn't be read, so every policy waits for approval`                             | Git couldn't compare the branches                                                               |
| `migrations: rollback-checker can't run here, so everything it applies to waits for approval` | A fork's pull request, a dependency bot's whose runs get no secrets, or no coding agent's token |
| `Approved by @lead at 9f2c1e0`                                                                | Someone added the label                                                                         |

To approve, add the `policy-override` label. Anyone who can write to the
repository may, its author included. It approves only what waited on
that commit, and the next push takes it off.

- **Approving the pull request on the code host** doesn't clear a policy.
- **A session doesn't add the label,** though on your machine it uses
  your account ([Risks that remain](../security/risks.md#on-your-machine)).
- **`policy-override` passes no Review verdict, and `verdict-override`
  passes no policy.**

## Integrations

- [GitHub Actions](../integrations/github-actions.md)
