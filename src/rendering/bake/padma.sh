#!/bin/sh
# Matched lighting for each independent moving sculpture. The optional
# second argument is a staging directory, not an HTML destination.
set -eu
cd "$(dirname "$0")"
work="$(mktemp -d -t pureland-padma)"
trap 'rm -rf "$work"' EXIT
mkdir -p "${2:-../../figures/sculpture}"
clang++ -std=c++17 -O3 -fobjc-arc -framework Foundation -framework Metal trace.mm -o "$work/trace"
for color in red blue; do
  export PURELAND_PADMA="$color"
  node votive.cjs "$work"
  "$work/trace" votive.metal "$work" "${1:-12}" padma
  target=padma
  if [ "$color" = blue ]; then target=padmablue; fi
  node votive.cjs "$work" pack "$work/$target.bin"
done
for target in padma padmablue; do
  mv "$work/$target.bin" "${2:-../../figures/sculpture}/$target.bin"
done
if [ -z "${2:-}" ]; then python3 -P ../../build/embed.py; fi
