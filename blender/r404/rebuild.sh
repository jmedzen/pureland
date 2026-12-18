#!/bin/bash
# Rebuild from r403 and the bundled offline game. Keep hand-edited files intact.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
out="${1:-$here}"
mkdir -p "$out"
out="$(cd "$out" && pwd)"
names=(Pureland-r404.blend Pureland-r404-child.blend Pureland-r404-pilgrim.blend Pureland-r404-maitreya.blend)
song=Pureland-r404-guanyin.blend
for name in "${names[@]}" "$song"; do
  if [[ -e "$out/$name" || -L "$out/$name" ]]; then
    printf '輸出位置已有 %s。請指定另一個資料夾。\n' "$name" >&2
    exit 2
  fi
done
blender="${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}"
if [[ ! -x "$blender" ]]; then blender="$(command -v "$blender" || command -v blender || true)"; fi
[[ -x "$blender" ]] || { echo '請用 BLENDER 指定 Blender 的執行檔位置。' >&2; exit 2; }
work="$(mktemp -d "${TMPDIR:-/tmp}/pureland-r404.XXXXXXXX")"
trap 'rm -rf -- "$work"' EXIT
node "$here/export.cjs" "$work"
if node -e 'process.exit(require(process.argv[1]).guanyin ? 0 : 1)' "$work/scene.json"; then
  names+=("$song")
fi
# Isolate Blender settings, extensions and cache. Do not change the user's startup file.
mkdir -p "$work/home/.thumbnails/large" "$work/config" "$work/extensions"
export HOME="$work/home" BLENDER_USER_CONFIG="$work/config" BLENDER_USER_EXTENSIONS="$work/extensions"
args=(-b --factory-startup --disable-autoexec -t 8 --python-exit-code 1)
"$blender" "${args[@]}" "$here/../r403/Pureland-r403.blend" -P "$here/world.py" -- "$work"
"$blender" "${args[@]}" "$work/${names[0]}" -P "$here/world.py" -- "$work" --check
"$blender" "${args[@]}" "$work/${names[0]}" -P "$here/miniature.py" -- "$work"
"$blender" "${args[@]}" "$work/${names[1]}" -P "$here/miniature.py" -- "$work" --check
for model in "${names[@]:2}"; do
  key="${model#Pureland-r404-}"
  "$blender" "${args[@]}" "$work/${names[0]}" -P "$here/miniature.py" -- "$work" "--${key%.blend}"
  "$blender" "${args[@]}" "$work/$model" -P "$here/miniature.py" -- "$work" "--${key%.blend}" --check
done
for name in "${names[@]}"; do
  cp -n "$work/$name" "$out/$name"
  cmp "$work/$name" "$out/$name"
  shasum -a 256 "$out/$name"
done
