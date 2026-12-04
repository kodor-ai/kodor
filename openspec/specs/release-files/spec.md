# release-files Specification

## Purpose

The files each release attaches to its GitHub Release: one `lunamill` for each system and processor, their checksums, and the install script, each checked before anything is published.

## Requirements

### Requirement: What a release holds

Lunamill SHALL behave as this line says: When the Release workflow releases `vX.Y.Z`, its GitHub Release holds `lunamill-darwin-arm64`, `lunamill-darwin-x64`, `lunamill-linux-arm64`, `lunamill-linux-x64`, `SHA256SUMS`, and `install.sh`, built from the released commit, and each file's `--version` prints `X.Y.Z`.

#### Scenario: What a release holds

- **WHEN** the Release workflow releases `vX.Y.Z`
- **THEN** its GitHub Release holds `lunamill-darwin-arm64`, `lunamill-darwin-x64`, `lunamill-linux-arm64`, `lunamill-linux-x64`, `SHA256SUMS`, and `install.sh`, built from the released commit, and each file's `--version` prints `X.Y.Z`.

### Requirement: The install script names its own version

Lunamill SHALL behave as this line says: The attached `install.sh` installs `X.Y.Z`, so `https://github.com/lunamill-ai/lunamill/releases/latest/download/install.sh` always installs the newest release.

#### Scenario: The install script names its own version

- **WHEN** a release's `install.sh` runs
- **THEN** The attached `install.sh` installs `X.Y.Z`, so `https://github.com/lunamill-ai/lunamill/releases/latest/download/install.sh` always installs the newest release.

### Requirement: Each file is checked before the release

Lunamill SHALL behave as this line says: Before the release is created, each of the four files runs on a runner of its own system and processor, prints `X.Y.Z` for `--version`, and passes `lunamill sync`, `lunamill sync --check`, and `lunamill config check` in an empty repository; a file that fails stops the run with no tag and no release.

#### Scenario: Each file is checked before the release

- **WHEN** a release is about to be created
- **THEN** Before the release is created, each of the four files runs on a runner of its own system and processor, prints `X.Y.Z` for `--version`, and passes `lunamill sync`, `lunamill sync --check`, and `lunamill config check` in an empty repository; a file that fails stops the run with no tag and no release.

### Requirement: The macOS files are signed

Lunamill SHALL behave as this line says: The macOS files carry a code signature (`codesign --verify` passes), so macOS on arm64 runs them.

#### Scenario: The macOS files are signed

- **WHEN** a release's macOS files are built
- **THEN** The macOS files carry a code signature (`codesign --verify` passes), so macOS on arm64 runs them.

### Requirement: Nothing is published to npm

Lunamill SHALL behave as this line says: The Release workflow publishes nothing to npm, and has no `id-token: write` permission.

#### Scenario: Nothing is published to npm

- **WHEN** the Release workflow runs
- **THEN** The Release workflow publishes nothing to npm, and has no `id-token: write` permission.

### Requirement: A file holds the package's files

Lunamill SHALL behave as this line says: A file holds every file the package's `package.json` `files` lists, and `axe-core`'s `axe.min.js`, so `sync`, `init`, `doctor`, `site compare`, and the no-argument usage work from it with no folder beside it.

#### Scenario: A file holds the package's files

- **WHEN** a single file runs with no folder beside it
- **THEN** A file holds every file the package's `package.json` `files` lists, and `axe-core`'s `axe.min.js`, so `sync`, `init`, `doctor`, `site compare`, and the no-argument usage work from it with no folder beside it.

### Requirement: No release file names the old repository

Lunamill SHALL behave as this line says: No file attached to a release names the repository Lunamill was drawn out of, which `binary-check` checks over the files a single file holds.

#### Scenario: No release file names the old repository

- **WHEN** a release's files are checked
- **THEN** No file attached to a release names the repository Lunamill was drawn out of, which `binary-check` checks over the files a single file holds.
