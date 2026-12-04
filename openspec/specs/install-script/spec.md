# install-script Specification

## Purpose

The script each release attaches, which a person pipes to `sh` to put that release's `lunamill` on their machine, and what it prints when it installs, updates, or fails.

## Requirements

### Requirement: The install script installs the file

Lunamill SHALL behave as this line says: When `install.sh` runs with `sh` on macOS or Linux, on x64 or arm64, it downloads its own release's `lunamill-OS-ARCH` and `SHA256SUMS`, checks the file, puts it at `DIR/lunamill`, executable, with DIR `$LUNAMILL_INSTALL_DIR` or else `~/.local/bin`, creating DIR when it is missing, and exits 0.

#### Scenario: The install script installs the file

- **WHEN** `install.sh` runs with `sh` on macOS or Linux, on x64 or arm64
- **THEN** it downloads its own release's `lunamill-OS-ARCH` and `SHA256SUMS`, checks the file, puts it at `DIR/lunamill`, executable, with DIR `$LUNAMILL_INSTALL_DIR` or else `~/.local/bin`, creating DIR when it is missing, and exits 0.

### Requirement: What the install script prints first

Lunamill SHALL behave as this line says: Before downloading, it prints `Downloading Lunamill VERSION for SYSTEM on ARCH`, with SYSTEM `macOS` or `Linux` and ARCH `x64` or `arm64` (`uname -m` gives `x86_64`/`amd64` for x64 and `arm64`/`aarch64` for arm64).

#### Scenario: What the install script prints first

- **WHEN** `install.sh` is about to download
- **THEN** Before downloading, it prints `Downloading Lunamill VERSION for SYSTEM on ARCH`, with SYSTEM `macOS` or `Linux` and ARCH `x64` or `arm64` (`uname -m` gives `x86_64`/`amd64` for x64 and `arm64`/`aarch64` for arm64).

### Requirement: A first install

Lunamill SHALL behave as this line says: When DIR held no `lunamill`, it then prints `✓ Installed Lunamill VERSION at DIR/lunamill`, with DIR written with `~` for the home folder.

#### Scenario: A first install

- **WHEN** DIR held no `lunamill`
- **THEN** it then prints `✓ Installed Lunamill VERSION at DIR/lunamill`, with DIR written with `~` for the home folder.

### Requirement: An update of an older copy

Lunamill SHALL behave as this line says: When DIR held an older `lunamill`, it prints `✓ Updated Lunamill A → B at DIR/lunamill`, with A what `DIR/lunamill --version` printed.

#### Scenario: An update of an older copy

- **WHEN** DIR held an older `lunamill`
- **THEN** it prints `✓ Updated Lunamill A → B at DIR/lunamill`, with A what `DIR/lunamill --version` printed.

### Requirement: The same version is already there

Lunamill SHALL behave as this line says: When DIR's `lunamill --version` prints the script's own version, it downloads nothing and prints `✓ Lunamill VERSION, the newest release, is already at DIR/lunamill`.

#### Scenario: The same version is already there

- **WHEN** DIR's `lunamill --version` prints the script's own version
- **THEN** it downloads nothing and prints `✓ Lunamill VERSION, the newest release, is already at DIR/lunamill`.

### Requirement: A folder that is not on the PATH

Lunamill SHALL behave as the scenario below says, in the Spec line's own words.

#### Scenario: A folder that is not on the PATH

- **WHEN** DIR is not on the `PATH`
- **THEN** it then prints `? DIR is not on your PATH. Add it, then open a new terminal:` and one line indented four spaces: `echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.zshrc` when `$SHELL` ends in `zsh`, `>> ~/.bashrc` for `bash`, `echo 'fish_add_path $HOME/.local/bin' >> ~/.config/fish/config.fish` for `fish`, and `>> ~/.profile` for any other, with the folder in place of `$HOME/.local/bin` when it is not that one. It edits no file but the one it installs.

### Requirement: A system with no build

Lunamill SHALL behave as this line says: When the system or processor is not one of those, it writes nothing, exits 1, and prints `✗ Lunamill has no build for SYSTEM on ARCH. It runs on macOS and Linux, on x64 and arm64.`, with SYSTEM and ARCH as `uname` gives them.

#### Scenario: A system with no build

- **WHEN** the system or processor is not one of those
- **THEN** it writes nothing, exits 1, and prints `✗ Lunamill has no build for SYSTEM on ARCH. It runs on macOS and Linux, on x64 and arm64.`, with SYSTEM and ARCH as `uname` gives them.

### Requirement: An install whose checksum does not match

Lunamill SHALL behave as this line says: When the file does not match `SHA256SUMS`, it leaves DIR as it was, exits 1, and prints `✗ The download of Lunamill VERSION did not match its checksum, so nothing was installed. Run the install again.`

#### Scenario: An install whose checksum does not match

- **WHEN** the file does not match `SHA256SUMS`
- **THEN** it leaves DIR as it was, exits 1, and prints `✗ The download of Lunamill VERSION did not match its checksum, so nothing was installed. Run the install again.`

### Requirement: An install whose download fails

Lunamill SHALL behave as this line says: When a download fails, it leaves DIR as it was, exits 1, and prints `✗ Lunamill VERSION could not be downloaded: HOST answered STATUS. Run the install again.`, or the download tool's own reason in place of `HOST answered STATUS` when there is no HTTP status.

#### Scenario: An install whose download fails

- **WHEN** a download fails
- **THEN** it leaves DIR as it was, exits 1, and prints `✗ Lunamill VERSION could not be downloaded: HOST answered STATUS. Run the install again.`, or the download tool's own reason in place of `HOST answered STATUS` when there is no HTTP status.

### Requirement: What the install script needs

Lunamill SHALL behave as this line says: It needs only a POSIX `sh`, `uname`, `curl` or `wget`, and `sha256sum` or `shasum`; when neither of a pair is there, it exits 1 and prints `✗ The install needs curl or wget.` or `✗ The install needs sha256sum or shasum.` When `HOME` is unset and `LUNAMILL_INSTALL_DIR` is not set, it exits 1 and prints `✗ The install needs HOME, or LUNAMILL_INSTALL_DIR.`

#### Scenario: What the install script needs

- **WHEN** `install.sh` runs
- **THEN** It needs only a POSIX `sh`, `uname`, `curl` or `wget`, and `sha256sum` or `shasum`; when neither of a pair is there, it exits 1 and prints `✗ The install needs curl or wget.` or `✗ The install needs sha256sum or shasum.` When `HOME` is unset and `LUNAMILL_INSTALL_DIR` is not set, it exits 1 and prints `✗ The install needs HOME, or LUNAMILL_INSTALL_DIR.`

### Requirement: A failed install leaves the old copy

Lunamill SHALL behave as this line says: A `lunamill` already in DIR is replaced only by a whole, checked file, so an install that fails or is stopped leaves the old one working.

#### Scenario: A failed install leaves the old copy

- **WHEN** an install fails or is stopped
- **THEN** A `lunamill` already in DIR is replaced only by a whole, checked file, so an install that fails or is stopped leaves the old one working.
