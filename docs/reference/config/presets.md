# `presets`

Settings shared by several repositories, each a folder in a repository on
your code host. Add one with:

```bash
lunamill preset add acme/lunamill-config
```

It writes the name here, pins the preset to one commit in
`.claude/lunamill.lock`, and syncs. `lunamill preset remove NAME` undoes
it. With two or more, a later preset wins over an earlier one, and your
own settings win over every preset's:

```yaml
presets:
  - acme/lunamill-config # what every Acme repository shares
  - acme/lunamill-config//node # extra settings for its Node repositories
```

- **Default:** none.
- **A name is `OWNER/NAME`,** the repository that holds the preset, with
  `//FOLDER` for one kept in a folder.
- **The pin moves** when you merge the update job's pull request, or run
  `lunamill update`
  ([When a preset changes](../../concepts/presets.md#when-a-preset-changes)).
  A name written here by hand isn't pinned, so the next sync stops and
  names the command that pins it.
- **While setting a repository up,** use `lunamill init --preset NAME`, or
  choose from the list init offers
  ([Adding a preset](../../concepts/presets.md#adding-a-preset)).
- **A preset for some folders** applies only there:

  ```bash
  lunamill preset add acme/lunamill-config//python --in 'services/*'
  ```

  It writes `name:` and `in: services/*` here. Its commands run in each of
  those folders, after your own rather than in their place. It can set only
  `commands`, `plugins`, `site`, and `merge.approval-policies`.

- **A preset can't set** `repository`, `merge.automatic.allow`, or
  `merge.automatic.commands`, and can't list other presets
  ([why](../../concepts/presets.md#what-a-preset-cant-set)).

[Presets](../../concepts/presets.md#how-presets-combine) says how they
combine, and how to write one.
