#!/bin/bash
# Rebuild from the working tree. Existing .blend and .png files are never replaced.
set -euo pipefail
if (( $# < 1 || $# > 2 )); then
  echo "Usage: bash rebuild.sh output-directory [--render|--check]" >&2
  exit 2
fi
here="$(cd "$(dirname "$0")" && pwd -P)"
mode="${2:-build}"
case "$mode" in
  build|--render) mkdir -p "$1" ;;
  --check) test -d "$1" ;;
  *) echo "Unknown option $mode" >&2; exit 2 ;;
esac
out="$(cd "$1" && pwd -P)"
keys=(padma padmablue)
views=(elevations portrait face mudra)
files=()
for key in "${keys[@]}"; do
  files+=("Pureland-r404-$key.blend")
  if [[ $mode == --render ]]; then
    for view in "${views[@]}"; do
      files+=("Pureland-r404-$key-$view.png")
    done
  fi
done
for f in "${files[@]}"; do
  if [[ $mode == --check ]]; then
    if [[ ! -s $out/$f ]]; then echo "Missing $out/$f" >&2; exit 1; fi
  elif [[ -e $out/$f || -L $out/$f ]]; then
    echo "Please use a new folder. Keeping $out/$f." >&2
    exit 1
  fi
done

blender="${BLENDER:-$(command -v blender || true)}"
if [[ -z $blender ]]; then blender=/Applications/Blender.app/Contents/MacOS/Blender; fi
if [[ ! -x $blender ]]; then echo "Set BLENDER to the Blender executable." >&2; exit 1; fi
work="$(mktemp -d "$out/.walkers-r404.XXXXXXXX")"
trap 'rm -rf "$work"' EXIT
mkdir -p "$work/home" "$work/config" "$work/extensions" "$work/tmp"
export HOME="$work/home" BLENDER_USER_CONFIG="$work/config" BLENDER_USER_EXTENSIONS="$work/extensions"
export TMPDIR="$work/tmp" PYTHONDONTWRITEBYTECODE=1
run_blender() {
  "$blender" -b --factory-startup --disable-autoexec --python-exit-code 1 "$@"
}
node "$here/geometry.cjs" "$work"
for key in "${keys[@]}"; do
  f="Pureland-r404-$key.blend"
  if [[ $mode == --check ]]; then
    asset="$out/$f"
  else
    run_blender -P "$here/studio.py" -- "$work" "$key"
    asset="$work/$f"
  fi
  run_blender "$asset" -P "$here/studio.py" -- "$work" "$key" --check
  if [[ $mode == --render ]]; then
    run_blender "$asset" -P "$here/render.py" -- "$work" "${views[@]}"
  fi
done
if [[ $mode != --check ]]; then
  for f in "${files[@]}"; do
    # Same file system and atomic no-replace, even if two builds finish at once.
    ln "$work/$f" "$out/$f"
    echo "Saved $f"
  done
fi
