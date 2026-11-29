# Tasks

## 1. Structure

- [x] 1.1 Move the pages and folders, cut the five pages, and fix every link. Verify: the docs tests' link check passes.
- [x] 1.2 Move the six states to Board under "What you get", and point the six links there. Verify: the link check, and Spec line 4's test.
- [x] 1.3 Change the settings error and `DOCS_PAGES`, with their tests. Verify: `version: 2` prints `version: must be 1`, and the tests that named the address pass.
- [x] 1.4 Spec change for `docs-layout`, `docs`, and `settings` through `lunamill specs new 142`. Verify: `lunamill specs check`.

## 2. The rules

- [x] 2.1 Write `.claude/skills/docs-writing/SKILL.md`, and point "Writing for Lunamill", the docs reader (with its named exception and second read), `dx-first`, and `CLAUDE.md`'s "Rules by area" at it, and list it under "These are not copies". Verify: each points to it and repeats none of its rules.
- [x] 2.3 Repoint `CLAUDE.md`'s note on the closing-words matcher from "What a hijacked session could still do" to "In the cloud" in `docs/security/risks.md`. Verify: the heading it names exists.
- [x] 2.2 Add the tests for Spec lines 11 to 15 in `tests/docs.test.ts`, each written to fail first on a page that breaks it. Verify: each fails on a broken page, then passes.

## 3. The rewrite

- [x] 3.1 Rewrite each section in the drawer's order by the skill, with the workflow page as "Proposed docs" shows it, Limitations' 15 items, the risks page's three parts, Your commands, and the setup line in How it works, Quick start, and Set up a repository. Verify: the docs reader on each section, no High or Medium left.
- [x] 3.2 Draw the diagrams under "Diagrams to draw" and redraw How it works's and How a cloud run is contained's. Verify: Spec line 13's test, and each previewed on the site.
- [x] 3.3 Keep each `docs` spec requirement true, or move or remove it in the spec change, listing each in the pull request. Verify: `lunamill specs check` and the docs tests.

## 4. Verify

- [x] 4.1 Map each Spec line to its test: lines 1, 2, 9, and 10 to the folder and title checks; 3 to 8 to page checks; 11 to 15 to the new checks; 16 to the settings test. Name any line without one, and write it.
- [x] 4.2 Preview on the site from lunamill.ai's `diagram-style` with `DOCS_DIR`, attach the workflow page's picture to this ticket, and open the lunamill.ai pull request as a draft. Verify: the site builds with the new paths.
- [x] 4.3 `lunamill gate`. Verify: it passes.
