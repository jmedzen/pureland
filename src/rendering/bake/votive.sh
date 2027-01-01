#!/bin/sh
set -eu
cd "$(dirname "$0")"
work="$(mktemp -d -t pureland-mini)"
trap 'rm -rf "$work"' EXIT
node votive.cjs "$work"
clang++ -std=c++17 -O3 -fobjc-arc -framework Foundation -framework Metal trace.mm -o "$work/trace"
"$work/trace" votive.metal "$work" "${1:-3}" votive
node votive.cjs "$work" pack "${2:-../../figures/celestials/votive.bin}"
if [ -z "${2:-}" ];then python3 ../../build/embed.py;fi
