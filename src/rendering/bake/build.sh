#!/bin/sh
# macOS, Apple Silicon with Metal ray tracing. No server or build is needed
# to run the exported experience. Run this only after changing geometry.
set -eu
cd "$(dirname "$0")"
work="$(mktemp -d -t pureland-bake)"
trap 'rm -rf "$work"' EXIT
node scene.cjs "$work"
clang++ -std=c++17 -O3 -fobjc-arc -framework Foundation -framework Metal trace.mm -o "$work/trace"
"$work/trace" trace.metal "$work" "${1:-4}"
node pack.cjs "$work"
python3 ../../build/embed.py
