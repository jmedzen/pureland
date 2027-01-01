#!/bin/sh
set -eu
cd "$(dirname "$0")"
work="$(mktemp -d -t pureland-maitreya)"
trap 'rm -rf "$work"' EXIT
PURELAND_MAITREYA=1 node votive.cjs "$work"
clang++ -std=c++17 -O3 -fobjc-arc -framework Foundation -framework Metal trace.mm -o "$work/trace"
"$work/trace" votive.metal "$work" "${1:-4}" maitreya
PURELAND_MAITREYA=1 node votive.cjs "$work" pack "${2:-../../figures/sculpture/maitreya.bin}"
if [ -z "${2:-}" ];then python3 ../../build/embed.py;fi
