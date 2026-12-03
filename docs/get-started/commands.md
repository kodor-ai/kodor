# Your commands

Tell Lunamill how your repository checks a change, and a build runs your
own tests and linter. Write them in `.claude/lunamill.yaml`, under
[`commands`](../reference/settings/commands.md#commands):

```yaml
commands:
  # What a build runs to check its change, in order. A build needs it.
  gate:
    - npm run lint
    - npm test
  # How a session runs one test alone.
  test-one: npx vitest run $FILE -t "$NAME"
```

`lunamill init` asks for your first [`gate`](../reference/settings/commands.md#commandsgate)
command. [`test-one`](../reference/settings/commands.md#commandstest-one)
gets `$FILE` and `$NAME` set for it. A start for each of five languages:

| Language   | `gate`                          | `test-one`                                  |
| ---------- | ------------------------------- | ------------------------------------------- |
| JavaScript | `npm test`                      | `npx vitest run $FILE -t "$NAME"`           |
| Python     | `pytest`                        | `pytest $FILE -k "$NAME"`                   |
| Go         | `go vet ./... && go test ./...` | `go test ./$(dirname $FILE) -run "$NAME"`   |
| PHP        | `composer test`                 | `vendor/bin/phpunit $FILE --filter "$NAME"` |
| Rust       | `cargo test`                    | `cargo test "$NAME"`                        |

**It worked when** `lunamill gate` runs your commands and ends with
`✓ Every gate command passed.`

## The other commands, each optional

- [`before-commit`](../reference/settings/commands.md#commandsbefore-commit):
  runs before every commit a session on your machine makes, such as your
  linter.
- [`before-cloud-session`](../reference/settings/commands.md#commandsbefore-cloud-session):
  installs what a session in the cloud needs before it starts.
- [`end-to-end`](../reference/settings/commands.md#commandsend-to-end):
  runs one end-to-end test file alone.
- [`coverage`](../reference/settings/commands.md#commandscoverage): checks
  that a pull request's new lines are tested.
- [`relock`](../reference/settings/commands.md#commandsrelock): rebuilds
  your lock file after a conflict, `npm install` unless you say otherwise.
- [`ignore`](../reference/settings/commands.md#commandsignore): in a
  [monorepo](monorepo.md), the files no check needs.

A session in the cloud reaches the npm registry and no other host. When
your commands download from another, list it under
[`cloud.allowed-hosts`](../reference/settings/cloud.md#cloudallowed-hosts):

```yaml
cloud:
  allowed-hosts:
    - pypi.org
    - files.pythonhosted.org
```
