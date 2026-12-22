#!/bin/bash
# mix.sh <silent.mp4> <out.mp4> <start of the music, s> : music + three quiet sounds, -14.5 LUFS
cd "$(dirname "$(readlink -f "$0")")/.."
ffmpeg -nostdin -y -v error -i "$1" -ss ${3:-0} -t 17 -i assets/audio/music.mp3 -i assets/audio/stamp.mp3 -i assets/audio/click-soft.mp3 -filter_complex "[1:a]aresample=48000,afade=t=in:d=0.15,afade=t=out:st=15.6:d=1.4,loudnorm=I=-16:TP=-3:LRA=7[m];[2:a]aresample=48000,volume=0.22,adelay=9560:all=1[s];[3:a]aresample=48000,volume=0.14,asplit[c1][c2];[c1]adelay=5620:all=1[d1];[c2]adelay=6270:all=1[d2];[m][s][d1][d2]amix=inputs=4:normalize=0,alimiter=limit=0.84,atrim=0:17[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 256k -ar 48000 -movflags +faststart "$2"
