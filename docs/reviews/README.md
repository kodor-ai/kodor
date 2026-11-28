# What decides whether a PR merges

For someone who wants to know what stands between a pull request and its
merge. At the end you know what each check decides, the order they
apply in, and which page of this section sets each one up.

## What decides it

- **The automated PR review.** Once a pull request is marked ready, your
  coding agent reads it on your
  [cloud runner](../reference/glossary.md#the-tools), comments on what it
  finds, and posts a verdict: the "Review verdict" status, which passes
  the pull request or asks for changes. Each push to a pull request marked
  ready is reviewed again. `lunamill init` makes the verdict required, so
  a pull request cannot merge until the review passes it, and a person
  can pass it for one commit with the `verdict-override` label. The review
  is optional, and while it is off the status passes.
- **Approval policies.** Each runs a check of yours on every pull request:
  a command, an agent, or a command whose findings an agent then reads.
  When the check finds something, such as a new license, the "Approval
  policies" status waits until someone who can write to the repository
  approves it with the `policy-override` label. Every repository has one
  that Lunamill ships, `credentials`: a change that adds a credential,
  or lets a workflow do more, is read for security by an agent that
  didn't build it.
- **The merge policy.** It reads each pull request's changed files and
  labels it `merge-automatic` when every file matches a pattern you allow
  under [`auto-merge`](../reference/settings/auto-merge.md#auto-merge) and
  each check command you list there exits 0, or `merge-manual`
  otherwise, with a "Who merges" status that says why. By default nothing
  is allowed, so nothing merges without you. A pull request waits for a
  person to merge it when a policy's agent reads it, since an agent can
  be talked out of a finding. A policy with a command, such as
  `credentials`, hands its agent only what the command found, so a pull
  request the command finds nothing in can still merge itself.
- **Every review thread resolved.** A
  [session](../reference/glossary.md#the-words), one conversation with
  your coding agent, answers each one, fixed or rejected with evidence,
  before resolving it.

## The order they apply in

1. **Whether it can merge:** the review's verdict and the approval
   policies each post a status on the newest commit, and every review
   thread must be resolved. A merge waits for all of them.
2. **Who merges it:** the merge policy decides whether a pull request
   that can merge may do so without you. A `merge-automatic` one merges
   itself once every check passes, the verdict and the approval policies
   included. A `merge-manual` one waits for a person to merge it.

The review, the approval policies, and the merge policy all run from your
default branch's copy, so a pull request cannot change how it is judged. A session never merges, never turns auto-merge
on, never overrides a verdict, and never approves what an approval policy
found. [Merge](../workflow/merge.md) has the labels and statuses in full.

## The pages

- [Automated PR review](automated-review.md): an agent reviews every pull
  request marked ready, and passes it or asks for changes. It needs a
  cloud runner, and your coding agent's token stored for it.
- [Approval policies](approval-policies.md): a pull request waits for a
  person's yes when a check you wrote finds something in it. It needs a
  cloud runner.
- [Credentials approval policy](credentials-policy.md): a change that adds
  a credential, or lets a workflow do more, is read by an agent and waits
  for a person. Every repository has it, with nothing to write.
- [PRs that merge themselves](auto-merge.md): a pull request that changes
  only files matching patterns you list, such as `docs/**`, merges once
  its checks pass. It needs the patterns, and a token for your code host.
- [Automated website review](website-review.md): pictures of your pages
  before and after a change, which an agent reviews for usability and
  design, in your session before you see the change. It needs a
  repository that is a website, and a browser for its tests.
