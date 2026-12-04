## MODIFIED Requirements

### Requirement: The branch, the commit, and the pull request

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: The branch, the commit, and the pull request

- **WHEN** `lunamill init` commits what it and the sync changed
- **THEN** It makes the branch `set-up-lunamill`, or `set-up-lunamill-2` and so on when that name is taken here or on the remote, from the commit checked out. It commits only the files it and the sync wrote or deleted, by their paths, so anything else changed or staged stays as it was. It pushes the branch to the repository's remote, and opens a pull request into the default branch that is not a draft. The title is "Set up Lunamill" when the default branch has no settings file, and "Change Lunamill's config" otherwise, and the description is the plan's rows.
