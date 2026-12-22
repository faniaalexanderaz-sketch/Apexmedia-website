#!/bin/bash
# renders and mixes the given reels one after the other. usage: render.sh zero call ...
for n in "$@"; do cd "$(dirname "$(readlink -f "$0")")/../bagnarino-$n" || exit 1
npx --yes hyperframes@0.9.54 render -o renders/_raw.mp4 > /tmp/claude-0/s/634447276242/scratchpad/bag7/r-$n.log 2>&1 && python3 gen/mix.py && rm -f renders/_raw.mp4 || echo "FAIL $n"; done
