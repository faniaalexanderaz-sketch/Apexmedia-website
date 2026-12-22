#!/bin/bash
# packs finished 3D frames into the reels: pack3d.sh <frames dir> <reel:scene> ...
cd "$(dirname "$(readlink -f "$0")")/.."; R=$1; shift
for x in "$@"; do n=${x%%:*}; s=${x#*:}
ffmpeg -y -v error -framerate 30 -i $R/$s/%04d.jpg -vf "scale=1080:1920:flags=lanczos,unsharp=5:5:0.45,tpad=stop_mode=clone:stop_duration=1" -c:v libx264 -crf 15 -preset veryfast -g 15 -pix_fmt yuv420p -r 30 bagnarino-$n/assets/video/3d-$s.mp4; echo $x $(ls $R/$s | wc -l); done
