#!/bin/bash
# technical check + contact sheet (30 frames) for the given reels
cd "$(dirname "$(readlink -f "$0")")/.."
for n in "$@"; do ( f=bagnarino-$n/renders/bagnarino-$n-9x16.mp4
d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $f)
l=$(ffmpeg -nostats -i $f -vn -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|Peak):" | tr -s ' \n' ' ')
b=$(ffmpeg -nostats -i $f -an -vf scale=270:-2,blackdetect=d=0.05:pix_th=0.05 -f null - 2>&1 | grep -c black_start)
ffmpeg -y -v error -i $f -vf "fps=30/$d,scale=216:-2,tile=10x3" -frames:v 1 -q:v 3 bagnarino-$n/renders/bagnarino-$n-contact-sheet.jpg
echo "$n | $(ffprobe -v error -select_streams v -show_entries stream=width,height,r_frame_rate -of csv=p=0 $f) | $d s | $l | black $b | $(du -h $f | cut -f1)" ) & done; wait
