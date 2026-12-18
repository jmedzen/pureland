#!/bin/bash
# Run from any working directory. Never overwrite a hand-edited scene.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
out="${1:-$here/Pureland-r401.blend}"
if [[ -e "$out" || -L "$out" || "$out" != *.blend || ! -d "$(dirname "$out")" ]]; then
  echo "請在現有資料夾內指定尚未使用的 .blend 檔名：$out" >&2
  exit 2
fi
blender="${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}"
[[ -x "$blender" ]] || { echo "請設定 BLENDER 為 Blender 執行檔的完整路徑" >&2; exit 2; }
work="$(mktemp -d "${TMPDIR:-/tmp}/pureland-r401.XXXXXXXX")"
trap 'rm -rf -- "$work"' EXIT
node "$here/extract.cjs" "$work"
# Keep preferences and cache separate from the artist's installation.
mkdir -p "$work/home/.thumbnails/large" "$work/config" "$work/extensions"
export HOME="$work/home" BLENDER_USER_CONFIG="$work/config" BLENDER_USER_EXTENSIONS="$work/extensions"
args=(-b --factory-startup --disable-autoexec -t 6 --python-exit-code 1)
"$blender" "${args[@]}" -P "$here/build.py" -- "$work"
"$blender" "${args[@]}" "$work/Pureland-r401.blend" -P "$here/verify.py" -- "$work"
cp -n "$work/Pureland-r401.blend" "$out"
cmp "$work/Pureland-r401.blend" "$out"
shasum -a 256 "$out"
