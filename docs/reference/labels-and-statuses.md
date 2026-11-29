# Labels, statuses, and checks

Every label and status Lunamill sets, by its key in the settings.

## Labels and statuses

| Name                   | Kind                     | Set by                                                                                                                           |
| ---------------------- | ------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `merge-automatic`      | Label on a pull request  | The merge policy, when every file is allowed                                                                                     |
| `merge-manual`         | Label on a pull request  | The merge policy, otherwise                                                                                                      |
| `verdict-override`     | Label on a pull request  | Only a person, to pass the review verdict for one commit                                                                         |
| `policy-override`      | Label on a pull request  | Only a person, to accept an approval policy's findings for one commit                                                            |
| `spec`                 | Label on a ticket        | Refinement, for a change your users will see, with [`specs: openspec`](settings/specs.md#specs)                                  |
| `lunamill`             | Label on a ticket        | Lunamill, on [each ticket it works on](../workflow/tickets.md#which-tickets-are-lunamills)                                       |
| Who merges             | Status on a pull request | The merge policy: which way it goes, and why                                                                                     |
| Automated review       | Status on a pull request | What the review concluded, with the run's link                                                                                   |
| Review verdict         | Status on a pull request | Success when the review said ready, an approver overrode it, or the automated review is off                                      |
| Merge order            | Status on a pull request | For a ticket across repositories, what the pull request and "Review verdict" wait for                                            |
| Approval policies      | Status on a pull request | `Nothing to approve`, or what each policy found ([Approval policies](../reviews/approval-policies.md#when-a-pull-request-waits)) |
| Lunamill files in step | Check on a pull request  | Fails when a Lunamill file differs from what `lunamill sync` writes                                                              |
