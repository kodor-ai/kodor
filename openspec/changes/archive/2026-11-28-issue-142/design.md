# Design

## Where it goes

- **Moves:** `git mv` each page to its new path (`customize/` to `concepts/`; `customize/commands.md` and `customize/monorepo.md` to `get-started/`), then fix every relative link. The docs tests' link check finds each broken one.
- **Cuts:** `customize/any-language.md`, `customize/rules.md`, `reviews/README.md`, `integrations/jira.md`, and `maintain/upgrade-notes.md`. Their useful parts go where "Pages that go" says.
- **Settings error:** `src/config.mts` (the `version: 2` branch) prints `version: must be 1`; `DOCS_PAGES.movingToLunamill` goes from `src/lib/docs-page.mts`; the tests in `tests/config.test.ts`, `tests/poller.test.ts`, `tests/settings-readers.test.ts`, and `tests/docs.test.ts` that name it change.
- **Specs:** `lunamill specs new 142`, then edit `docs-layout`, `docs`, and `settings` as "Spec" says, and `lunamill specs finish 142`.
- **Writing rules:** `.claude/skills/docs-writing/SKILL.md`, as "What the writing skill holds" says. "Writing for Lunamill" in `docs/developing.md` keeps what is for a contributor and points to the skill for a page. `.claude/agents/docs-reader.md` points to it, and drops its check that every Lunamill word is defined on the page in favor of a glossary link. `.claude/skills/dx-first/SKILL.md` loads it before writing a docs page.
- **Tests:** the new checks go in `tests/docs.test.ts`, beside the existing page checks (`FEATURE_SHAPE` and `offShape` change so a fixed heading may be absent, and "The six states" sits under "What you get" as a `###`).
- **The rewrite:** section by section, in the drawer's order, each page by the skill, then the docs reader on it.

## Contracts

- **A sentence,** for Spec lines 11 and 12: text outside inline code and links, split after `.`, `?`, or `!` followed by a space and a capital letter or a quote. A number such as `22.18` and an abbreviation such as `e.g.` don't end one. Lists, tables, headings, block quotes, and code blocks aren't paragraphs.
- **A word,** for line 14: a run of non-space characters outside fenced code blocks, as `wc -w` counts them, headings and tables included. The test prints the count, and the pull request says it against today's 81,020 counted the same way.
- **A Mermaid label,** for line 13: the text in a node's brackets or between an arrow's `|` marks, quotes stripped.

## States

n/a: the docs have no states. The one behavior that changes is the settings error.

## Edge cases

- A page whose opening is a code block or a list, such as a settings key's page, is checked on its first paragraph of prose.
- `docs/developing.md` keeps its own style and is out of every new check.
- An address a command prints at an older version keeps working at its tag, since `docsPage` names the release's tag.

## Risks and rollback

- **The site's docs build breaks** until the lunamill.ai pull request merges, as between #141 and its drawer. Merge the two together.
- **A fact is lost in the rewrite.** The docs reader reads every changed page cold, and each `docs` spec requirement is kept, moved, or removed in the open. Rollback is reverting this pull request.

## Dependencies

- None open. #63 (Jira) brings its own page back when it is built.
- The lunamill.ai pull request merges after this one.
