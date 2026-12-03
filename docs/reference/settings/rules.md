# `rules`

A number that [Lunamill's rules](../glossary.md#rules) use, which a
repository can change.

```yaml
rules:
  small-change-lines: 30
```

| Setting              | What it sets                                                                                                                                | Default |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `small-change-lines` | How many changed lines, outside tests, specs, and content, a [small change](../../workflow/build.md#sizing-the-work-to-the-change) can have | `30`    |

- **It is a whole number above zero.**
- **Run `lunamill sync` after changing it,** which writes the number into
  the rules and skills that use it.
- **It worked when** `lunamill config explain` shows your number beside the
  setting.
- **How many rounds of the automated review a session answers** is
  [`pr-review.rounds`](pr-review.md#pr-review).
- **To change any other rule,** say so in your own instructions for the
  coding agent, such as `CLAUDE.md`. They win over Lunamill's rules.
