# Work as a team

Several people can use Lunamill on one repository, each as themselves and
on the same version. Joining a repository someone has set up takes one
command.

## A team

- **Each person signs in as themselves,** and their sessions act as them
  ([who a cloud build acts as](../security/credentials.md#who-handles-a-token)).
- **Anyone who can write to the repository is obeyed.** A session takes
  instructions from a review or comment by an account with write access,
  and from nobody else. There is nothing to list: give a teammate write
  access, and their reviews are answered.
- **One version for everyone,** the one `.claude/lunamill.lock` names.
  After an update merges, each person pulls, and installs nothing.
- **One session per ticket.** A session claims a ticket first, and a
  second one is told who holds it.
- **Only labeled tickets are Lunamill's.** To work one by hand, remove
  its lunamill label first
  ([Which tickets are Lunamill's](../workflow/tickets.md#which-tickets-are-lunamills)).
- **One person merges [updates](../maintain/updating.md),** since an
  update changes the instructions everyone's sessions follow.
- **Check that your coding agent's plan** covers builds that run with nobody
  watching.

## Joining a repository that is already set up

[Install](install.md) Lunamill, sign in to the code host's command-line
tool and the coding agent, clone the repository, and run in your checkout:

```bash
lunamill doctor
```

**It worked when** `lunamill doctor` shows ✓ on every line, or `-` for a
part that is off.

## In a session on another machine

A session your coding agent's vendor hosts starts without Lunamill, and
its hooks stop its commands until it's there. Put this in the setup of
the session's environment:

```bash
npm install -g @lunamill-ai/lunamill
```

Then sign in there, as [What you need](repository.md#what-you-need) says.

**It worked when** `lunamill`, run there, prints the list of its commands.
