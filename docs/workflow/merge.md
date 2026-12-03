# Merge

A pull request merges once three checks allow it. Then Lunamill's merge
policy decides whether it merges itself or waits for you.

```mermaid
flowchart TB
    verdict["Review verdict passes"] --> who["Merge policy decides"]
    policies["Approval policies pass"] --> who
    threads["Every thread resolved"] --> who
    who -->|"Auto-merge allows it"| itself["It merges itself"]
    who -->|"Anything else"| you(["You merge it"])
    classDef yours fill:#1d4ed8,color:#fff,stroke:#1d4ed8
    class you yours
```

## What has to pass

Each of these is checked on the newest commit:

- **"Review verdict"** is a status that passes when the
  [automated review](../reviews/automated-review.md) says the pull
  request is ready, or an approver adds the `verdict-override` label.
- **"Approval policies"** is a status that waits while an
  [approval policy](../reviews/approval-policies.md) found something,
  until a person who can write adds the `policy-override` label.
- **Every review thread is resolved.**

`lunamill init` requires both statuses on your default branch once the
workflow that posts them is there: "Review verdict" when the automated
review is on, and "Approval policies" when you have a policy.

## Who merges

The merge policy gives every pull request one of two labels, renamed
under
[`code-host.labels`](../reference/settings/code-host.md#code-hostlabels):

- **`merge-automatic`**: every file is allowed by your
  [`merge.automatic`](../reference/settings/merge.md#mergeautomatic) settings,
  and none of the commands listed there held it. It merges itself once every check
  passes: [PRs that merge themselves](../reviews/auto-merge.md).
- **`merge-manual`**: anything else, including a pull request that an
  approval policy with an agent applies to. It waits for you, and a "Who
  merges" status says what held it.

The labels, the verdict, and the approval policies run from your default
branch's copy of the rules, so a pull request can't change how it is
judged. A session never merges, never turns auto-merge on, never overrides
a verdict, and never approves what an approval policy found.
