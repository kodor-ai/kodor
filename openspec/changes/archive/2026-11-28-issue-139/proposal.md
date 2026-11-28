# Proposal

From [lunamill-ai/lunamill#139](https://github.com/lunamill-ai/lunamill/issues/139). The sections, their pages in order, and each page's path and title are under "The sections, in order" in the ticket.

### What and why

The docs site, https://www.lunamill.ai, built from the pages under `docs/`, groups them in its contents drawer differently from the folders here. The owner approved that grouping on 2026-11-28. This change moves the folders to match, so a page's address and its place on the code host agree with the drawer. It also adds the two overview pages the new sections lack, and gives the pages one naming convention.

- **Get started and Set up read as one thing.**
- **Features mixed unrelated pages:** reviews, approval policies, cloud builds, the board, and specs, and its overview page repeated the section's name.
- **Some pages used an idea no page introduced:** the rules, presets, plugins, and how the automated review, approval policies, and the merge policy together decide whether a pull request merges.
- **The titles followed no one convention.**

### Decisions

- Opened on 2026-11-28 at the owner's request, after the owner approved the site's grouping, with this ticket to make the folders and the README match it, and to add the two overviews.
- On 2026-11-28 the owner added: the order rule (what a reader needs first, then the size of the feature), the titles in "The sections, in order", and the naming convention, with "Plugins" and "Presets" named alone, without a colon and an explanation. The owner then asked for it to be built.
- **Folder names:** `get-started/` takes Set up's pages with no `setup/` subfolder, and `features/` splits into `reviews/` and `cloud/`.
- **Old addresses:** no redirects. An address a command prints names a page at the installed version's tag, so an older version's addresses keep working on the code host. The site is not launched yet, so nothing outside the repository links to the old paths.
