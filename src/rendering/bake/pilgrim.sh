#!/bin/sh
set -eu
cd "$(dirname "$0")"
work="$(mktemp -d -t pureland-flight)"
trap 'rm -rf "$work"' EXIT
PURELAND_FLIGHT=1 node votive.cjs "$work"
clang++ -std=c++17 -O3 -fobjc-arc -framework Foundation -framework Metal trace.mm -o "$work/trace"
"$work/trace" votive.metal "$work" "${1:-4}" pilgrim
PURELAND_FLIGHT=1 node votive.cjs "$work" pack "${2:-../../figures/pilgrims/pilgrim.bin}"
if [ -z "${2:-}" ];then python3 ../../build/embed.py;fi
