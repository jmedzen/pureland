#!/bin/sh
# Recreate all twelve plates without including working PNGs in the game.
# Run from any directory. Optional first argument sets a preview WebP path.
set -eu
here=$(CDPATH='' cd "$(dirname "$0")" && pwd)
tmp=$(mktemp -d "${TMPDIR:-/tmp}/pureland-lands.XXXXXX")
trap 'rm -rf "$tmp"' EXIT
node "$here/sky.cjs" "$tmp"
node "$here/shore.cjs" "$tmp"
node "$here/palaces.cjs" "$tmp"
node "$here/atlas.cjs" "$tmp" "$tmp/realms.webp"
if [ "$#" = 0 ]; then
  mv "$tmp/realms.webp" "$here/../../../world/realms/realms.webp"
  python3 -P "$here/../../../build/embed.py"
else
  mv "$tmp/realms.webp" "$1"
fi
