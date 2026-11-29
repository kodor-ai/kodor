# Automated website review

For a website: each change that affects a page is pictured before and
after, in a browser Lunamill drives, and measured. A UI reviewer, an
agent, reads the pictures for usability and design.

## What it needs

The [`site`](../reference/settings/site.md#site) settings, and a browser
for Lunamill to drive, which `npm install -D playwright` installs. Until
it is installed, `lunamill config check` fails on settings with `site`.

## Turn it on

Most sites need two lines in `.claude/lunamill.yaml`:

```yaml
site:
  start: npm run build && npx serve out -p $PORT # build the site, and serve it on $PORT
  url: http://localhost:$PORT # where lunamill opens it
```

Run `lunamill sync`, which writes the UI reviewer and `lunamill-design`.
The UI reviewer runs only where a [plugin](../concepts/plugins.md) lists
it:

```yaml
plugins:
  build:
    reviewers:
      - agent: lunamill-ui-reviewer
        files:
          - src/**
          - public/**
```

**It worked when** `lunamill site compare` starts your branch and the
default branch, takes the pictures, and prints where it saved them.

## How it works

### `lunamill-design`

Designs a visible change: one recommended design, built from your site,
reviewed by the UI reviewer, and shown beside the page as it is. A
repository with `site` gets it as its `mockups` plugin.

### `lunamill site`

`lunamill site compare` starts your working tree and your default branch,
shoots each page at each width in light and dark, and saves the pictures
under `node_modules/.cache/lunamill/site/`. On each view that changed, it
prints only what got worse:

```text
measured: /about/ 390 light: accessibility color-contrast: p.intro: Element has insufficient color contrast of 2.5 (foreground color: #9aa5b4, ...). Expected contrast ratio of 4.5:1
measured: /about/ 390 light: sideways scroll: the page is 412 px wide in a 390 px window
measured: /about/ 390 light: new value: font-size 15px on h2 "Background"; the site uses 12, 14, 16, 18, 24, 30, and 36 px
```

Accessibility is checked by axe-core, at `wcag22aa` by default. A new
style value, one the base uses nowhere, is a fact to weigh, not a
failure. Overlap, clipping, and movement while a page loads are left to
the pictures and the agent.

| Option                     | What it does                                                                                       |
| -------------------------- | -------------------------------------------------------------------------------------------------- |
| `--site FOLDER`            | Compares the one site in that folder, where `site` lists several                                   |
| `--base REF`               | Compares against something other than the default branch                                           |
| `--keep`                   | Leaves both sites running, for a state that takes a click to reach. `lunamill site stop` ends them |
| `--before URL --after URL` | Compares two sites already running, and starts nothing                                             |

## When something goes wrong

`lunamill site compare` fails only when it couldn't do its job, never for
a `measured:` line.

### When it can't start the site

It prints `the site did not answer at` the address, then what
`site.start` printed last. With `(its command exited)`, run that command
yourself, with `PORT` set. With `in 5 minutes`, check
[`site.url`](../reference/settings/site.md#site), or raise
`site.start-minutes`.

## On your tools

- [Claude Code](../integrations/claude-code.md)
