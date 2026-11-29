# `rules`

Two numbers Lunamill's rules use, for a repository that wants others.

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
- **Any other rule** you change in your own instructions for the coding
  agent, such as `CLAUDE.md`, which win over Lunamill's.
