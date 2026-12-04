#!/bin/sh
# Installs one release of Lunamill on this machine: downloads the release's
# file for this system and processor, checks it against the release's
# SHA256SUMS, and puts it at DIR/lunamill, with DIR $LUNAMILL_INSTALL_DIR or
# ~/.local/bin. It writes no other file. A release's build fills the
# version in, and attaches the result to the release.
set -eu

VERSION=__VERSION__

# A mark, in its color where $3, the output it goes to, takes one.
mark() {
  if [ -n "$3" ]; then
    printf '\033[%sm%s\033[39m' "$2" "$1"
  else
    printf '%s' "$1"
  fi
}

fail() {
  printf '%s %s\n' "$(mark ✗ 31 "$color_err")" "$1" >&2
  exit 1
}

# Fetches the address $1 into the file $2, or says why not in `why`.
download() {
  status=
  if [ "$fetch" = curl ]; then
    status=$(curl -fsSL -o "$2" -w '%{http_code}' "$1" 2>"$err") && return 0
  else
    wget -S -O "$2" "$1" 2>"$err" && return 0
    status=$(sed -n 's/^ *HTTP\/[0-9.]* \([0-9][0-9][0-9]\).*/\1/p' "$err" |
      tail -n 1)
  fi
  case $status in
    [45][0-9][0-9])
      host=${1#*://}
      host=${host%%/*}
      why="${host%%:*} answered $status"
      ;;
    *)
      why=$(sed -e 's/^curl: ([0-9]*) //' -e '/^ *$/d' "$err" | tail -n 1)
      why=${why%.}
      ;;
  esac
  return 1
}

# Whether a PATH entry is the folder, however the entry writes it.
on_path() {
  rest=${PATH:-}:
  while [ -n "$rest" ]; do
    entry=${rest%%:*}
    rest=${rest#*:}
    case $entry in
      "~") entry=${HOME:-} ;;
      "~/"*) entry=${HOME:-}/${entry#"~/"} ;;
    esac
    if [ "${entry%/}" = "$dir" ]; then return 0; fi
  done
  return 1
}

# How to add the folder to the PATH. Nothing here edits a shell's file.
path_note() {
  if on_path; then return 0; fi
  printf '%s %s is not on your PATH. Add it, then open a new terminal:\n' \
    "$(mark '?' 33 "$color_out")" "$shown"
  folder=$dir
  if [ -n "${HOME:-}" ]; then
    case $dir in "$HOME"/*) folder="\$HOME${dir#"$HOME"}" ;; esac
  fi
  export_line="echo 'export PATH=\"$folder:\$PATH\"' >>"
  case ${SHELL:-} in
    *zsh) line="$export_line ~/.zshrc" ;;
    *bash) line="$export_line ~/.bashrc" ;;
    *fish) line="echo 'fish_add_path $folder' >> ~/.config/fish/config.fish" ;;
    *) line="$export_line ~/.profile" ;;
  esac
  printf '    %s\n' "$(mark "$line" 36 "$color_out")"
}

main() {
  # Asked here, once: inside $(...) standard output is never a terminal.
  color_out=
  color_err=
  if [ -z "${NO_COLOR:-}" ] && [ "${TERM:-}" != dumb ]; then
    if [ -t 1 ]; then color_out=1; fi
    if [ -t 2 ]; then color_err=1; fi
  fi

  system=$(uname -s)
  machine=$(uname -m)
  case $system in
    Darwin) os=darwin system=macOS ;;
    Linux) os=linux ;;
    *) os= ;;
  esac
  case $machine in
    x86_64 | amd64) arch=x64 ;;
    arm64 | aarch64) arch=arm64 ;;
    *) arch= ;;
  esac
  if [ -z "$os" ] || [ -z "$arch" ]; then
    fail "Lunamill has no build for $system on ${arch:-$machine}. It runs on macOS and Linux, on x64 and arm64."
  fi

  if command -v curl >/dev/null 2>&1; then
    fetch=curl
  elif command -v wget >/dev/null 2>&1; then
    fetch=wget
  else
    fail "The install needs curl or wget."
  fi
  if command -v sha256sum >/dev/null 2>&1; then
    sum=sha256sum
  elif command -v shasum >/dev/null 2>&1; then
    sum="shasum -a 256"
  else
    fail "The install needs sha256sum or shasum."
  fi

  if [ -n "${LUNAMILL_INSTALL_DIR:-}" ]; then
    dir=${LUNAMILL_INSTALL_DIR%/}
  elif [ -n "${HOME:-}" ]; then
    dir=$HOME/.local/bin
  else
    fail "The install needs HOME, or LUNAMILL_INSTALL_DIR."
  fi
  shown=$dir
  if [ -n "${HOME:-}" ]; then
    case $dir in "$HOME"/*) shown="~${dir#"$HOME"}" ;; esac
  fi
  target=$dir/lunamill

  # What is there now, by its own account; anything else it prints is not
  # a version to name.
  was=
  if [ -x "$target" ]; then
    was=$("$target" --version 2>/dev/null) || was=
    case $was in *[!0-9A-Za-z.+-]*) was= ;; esac
  fi
  if [ "$was" = "$VERSION" ]; then
    printf '%s Lunamill %s, the newest release, is already at %s/lunamill\n' \
      "$(mark ✓ 32 "$color_out")" "$VERSION" "$shown"
    path_note
    return 0
  fi

  printf 'Downloading Lunamill %s for %s on %s\n' "$VERSION" "$system" "$arch"
  base=${LUNAMILL_DOWNLOAD_URL:-https://github.com/lunamill-ai/lunamill/releases/download/v$VERSION}
  name=lunamill-$os-$arch
  made=
  if [ ! -d "$dir" ]; then
    mkdir -p "$dir"
    made=1
  fi
  # The file is written beside where it goes, and moved over it only once
  # it is whole and checked, so a run that stops leaves the old one.
  new=$dir/.lunamill.$$
  sums=$new.sums
  err=$new.err
  trap 'rm -f "$new" "$sums" "$err"; if [ -n "$made" ]; then rmdir "$dir" 2>/dev/null || :; fi' EXIT
  trap 'exit 1' HUP INT TERM

  if ! download "$base/SHA256SUMS" "$sums" || ! download "$base/$name" "$new"; then
    fail "Lunamill $VERSION could not be downloaded: $why. Run the install again."
  fi
  want=$(sed -n "s/^\([0-9a-f]\{64\}\) [ *]$name\$/\1/p" "$sums")
  have=$($sum "$new" | cut -d ' ' -f 1)
  if [ -z "$want" ] || [ "$want" != "$have" ]; then
    fail "The download of Lunamill $VERSION did not match its checksum, so nothing was installed. Run the install again."
  fi

  chmod +x "$new"
  mv -f "$new" "$target"
  made=
  if [ -n "$was" ]; then
    printf '%s Updated Lunamill %s → %s at %s/lunamill\n' \
      "$(mark ✓ 32 "$color_out")" "$was" "$VERSION" "$shown"
  else
    printf '%s Installed Lunamill %s at %s/lunamill\n' \
      "$(mark ✓ 32 "$color_out")" "$VERSION" "$shown"
  fi
  path_note
}

# Called last, so a script cut short in its own download runs nothing.
main
