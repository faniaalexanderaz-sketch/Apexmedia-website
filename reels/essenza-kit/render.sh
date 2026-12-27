#!/bin/bash
# render.sh <name...>: renders (two at a time), mixes and checks the given reels
cd "$(dirname "$(readlink -f "$0")")/.."
r(){ (cd essenza-$1 && npx --yes hyperframes@0.9.54 render -w 2 -o renders/_raw.mp4 > renders/log.txt 2>&1) && python3 essenza-kit/mix.py essenza-$1 renders/essenza-$1-9x16.mp4 && bash essenza-kit/check.sh $1; }
export -f r; printf '%s\n' "$@" | xargs -P 2 -I{} bash -c 'r {}'
