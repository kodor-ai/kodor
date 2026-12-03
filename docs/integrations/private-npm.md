# Private npm registries

When your repository installs packages from a private registry, Lunamill's
jobs that run `npm ci` sign in to it with a token you store, and Dependabot
offers the packages' new versions. Lunamill itself, and a
[preset](../concepts/presets.md#who-can-read-a-preset), need none of this.

## You need

A `package-lock.json` at your repository's root, since no job runs
`npm ci` without one, and a registry that can make a read-only token.

## Set it up

### Private npm packages

1. **Read the token from a variable in your repository's `.npmrc`,** which
   you commit. The workflows read only this file:

   ```ini
   @acme:registry=https://acme.jfrog.io/artifactory/api/npm/npm/
   //acme.jfrog.io/artifactory/api/npm/npm/:_authToken=${NPM_TOKEN}
   ```

   The secret takes the variable's name. On your machine, set it in your
   shell's profile and check that `npm ci` succeeds.

2. **Make a read-only token** for the packages this repository installs.
   Every [session](../reference/glossary.md#session) in the cloud can read
   it.
3. **Run `lunamill init`,** which lists `.npmrc` under "Found", asks for
   the token, and stores it for Actions and for Dependabot. If your
   organization already shares the secret, it asks only for the Dependabot
   copy: leave that empty if the organization sets it too.
4. **Tell Dependabot the registry,** if you have a
   `.github/dependabot.yml`:

   ```yaml
   registries:
     acme: # any name; the npm entry uses it
       type: npm-registry
       url: https://acme.jfrog.io/artifactory/api/npm/npm/ # as in .npmrc
       token: ${{secrets.NPM_TOKEN}}
   updates:
     - package-ecosystem: npm
       directory: /
       registries: [acme]
       schedule:
         interval: weekly
   ```

5. **Let sessions in the cloud reach it** under
   [`cloud.allowed-hosts`](../reference/settings/cloud.md#cloudallowed-hosts), and run
   `lunamill sync`:

   ```yaml
   cloud:
     allowed-hosts:
       - acme.jfrog.io
   ```

6. **Commit `.npmrc`** on the branch of the pull request `init` opened,
   and merge it.

**It worked when** `lunamill doctor` shows, the third line only with a
`.github/dependabot.yml`:

```text
✓ NPM_TOKEN is set, for installing what .npmrc names
✓ NPM_TOKEN is set for Dependabot, for installing on Dependabot's pull requests
✓ .github/dependabot.yml uses https://acme.jfrog.io/artifactory/api/npm/npm/ for its npm updates
```

A line starting `?` is one only an organization admin can check.

#### GitHub Packages

Write `${GITHUB_TOKEN}` in the token line, and skip steps 2 and 3: the
workflows' own token reads the packages. On your machine, set
`GITHUB_TOKEN` to a personal access token with `read:packages`. Store that
token for Dependabot with `gh secret set PACKAGES_TOKEN --app dependabot`,
and name `PACKAGES_TOKEN` in step 4.

## Tokens and secrets

### Replacing the token

When the token expires, jobs fail at `npm ci` with a 401. Run
`lunamill init` again, which asks to replace the secrets it finds. Without
it, store the new one in both places:

```bash
gh secret set NPM_TOKEN
gh secret set NPM_TOKEN --app dependabot
```

An organization admin adds `--org acme --visibility all` to each. After
renaming the variable in `.npmrc`, run `lunamill sync`.

## Limits that come from GitHub Packages

- **A session in the cloud can't install the branch's packages,** only the
  default branch's, since it can't reach GitHub. When your
  [gate](../reference/glossary.md#gate) needs them, build on your machine.

## When something goes wrong

- **A job fails at `npm ci` with a 401:** the token expired
  ([Replacing the token](#replacing-the-token)).
- **`init` doesn't list `.npmrc` under "Found":** the file has no token
  line.

## By hand

Run the two commands under [Replacing the token](#replacing-the-token) in
place of step 3, then `lunamill sync`.
