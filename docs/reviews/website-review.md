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

Mockups are pictures of a proposed look, built from your site in real
content, for you to approve before anything is built. `lunamill-design`
makes them: one recommended design, reviewed by the UI reviewer, and
shown beside the page as it is.

In a repository with `site`, `/lunamill-refine 12` calls it as its
[`mockups` plugin](../concepts/plugins.md#mockups) when a decision
changes how a page looks. For a redesign outside a ticket, type
`/lunamill-design` in a session and say what to change.

### `lunamill site`

`lunamill site compare` starts your working tree and your default branch,
the base it compares against, shoots each page at each width in light and dark, and saves the pictures
under `node_modules/.cache/lunamill/site/`. On each view that changed, it
prints only what got worse:

```text
measured: /about/ 390 light: accessibility color-contrast: p.intro: Element has insufficient color contrast of 2.5 (foreground color: #9aa5b4, ...). Expected contrast ratio of 4.5:1
measured: /about/ 390 light: sideways scroll: the page is 412 px wide in a 390 px window
measured: /about/ 390 light: new value: font-size 15px on h2 "Background"; the site uses 12, 14, 16, 18, 24, 30, and 36 px
```

Accessibility is checked by axe-core, at `wcag22aa` by default, so target
size is WCAG 2.5.8's 24 px, not a larger floor of your own. A new style
value, one the base uses nowhere, is a fact to weigh, not a failure.

It doesn't measure overlap, clipping, movement while a page loads, or
the contrast of a control's edge, which are left to the pictures and the
agent. It leaves out frames inside a page, and views whose pictures
didn't change.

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
