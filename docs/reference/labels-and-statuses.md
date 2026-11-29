# Labels, statuses, and checks

Every label, status, and check Lunamill sets. A label's name is its key unless you rename it under
[`code-host.labels`](settings/code-host.md#code-hostlabels), for a pull
request's, or [`tickets.labels`](settings/tickets.md#ticketslabels), for a
ticket's.

## Labels

| Key                | What it marks                                                                                | Set by                                                                   |
| ------------------ | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `merge-automatic`  | The pull request merges itself once every check passes                                       | The [merge policy](../reviews/auto-merge.md), when every file is allowed |
| `merge-manual`     | The pull request waits for a person to merge it                                              | The merge policy, otherwise                                              |
| `verdict-override` | The review verdict passes for this commit                                                    | A person, never a session                                                |
| `policy-override`  | What an approval policy found is accepted for this commit                                    | A person, never a session                                                |
| `spec`             | A ticket for a change your users will see, with [`specs: openspec`](settings/specs.md#specs) | Refinement                                                               |
| `lunamill`         | [A ticket Lunamill works on](../workflow/tickets.md#which-tickets-are-lunamills)             | Lunamill                                                                 |

## Statuses and checks

| Name                   | What it says                                                                                                                     | Set by                                          |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Who merges             | Which way the pull request merges, and why                                                                                       | The merge policy                                |
| Automated review       | What the [automated review](glossary.md#automated-review) of the commit concluded, with the run's link                           | The review's [Publish](glossary.md#publish) job |
| Review verdict         | Success when the review said ready, an [approver](glossary.md#approver) overrode it, or the automated review is off              | The verdict's job                               |
| Merge order            | For a ticket across repositories, what the pull request and "Review verdict" wait for                                            | The verdict's job                               |
| Approval policies      | `Nothing to approve`, or what each policy found ([Approval policies](../reviews/approval-policies.md#when-a-pull-request-waits)) | The approval policies' job                      |
| Lunamill files in step | A check that fails when a Lunamill file differs from what `lunamill sync` writes                                                 | Lunamill's review workflow                      |
