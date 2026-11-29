# `rules`

Two numbers that [Lunamill's rules](../glossary.md#rules) use, which a
repository can change.

```yaml
rules:
  small-change-lines: 30
  review-rounds: 2
```

| Setting              | What it sets                                                                                                                                | Default |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `small-change-lines` | How many changed lines, outside tests, specs, and content, a [small change](../../workflow/build.md#sizing-the-work-to-the-change) can have | `30`    |
| `review-rounds`      | How many rounds of review comments are answered before the rest is handed to you                                                            | `2`     |

- **Each is a whole number above zero.**
- **Run `lunamill sync` after changing one,** which writes the number into
  the rules and skills that use it.
- **It worked when** `lunamill config explain` shows your number beside the
  setting.
- **To change any other rule,** say so in your own instructions for the
  coding agent, such as `CLAUDE.md`. They win over Lunamill's rules.
