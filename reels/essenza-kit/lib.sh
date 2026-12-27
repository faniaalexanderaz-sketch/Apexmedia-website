#!/bin/bash
# lib.sh: colour-corrects, reframes and slows the real footage used by several reels. usage: U=<folder with IMG_*> lib.sh [name...]
cd "$(dirname "$(readlink -f "$0")")/v"
HLG="zscale=tin=arib-std-b67:pin=bt2020:min=bt2020nc:t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=mobius:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p"
G="huesaturation=saturation=-0.16:colors=r,eq=contrast=1.04:brightness=0.012"
c(){ # out src start dur speed crop size
 local s=$(ls $U/*IMG_$2.* | tail -1) h=""; [[ $s == *.mov ]] && h="$HLG,"
 local G="$G"; [[ $2 = 2870 || $2 = 2878 ]] && G="huesaturation=saturation=-0.38:colors=r+m,$G"   # calmer reds
 local w=${7%x*} t=${7#*x}
 ffmpeg -nostdin -v error -y -ss $3 -t $4 -i "$s" -an -vf "crop=$6,scale=$w:$t:flags=lanczos,${h}$G,setpts=PTS/$5,fps=30,unsharp=5:5:0.55" -c:v libx264 -crf 16 -preset veryfast -g 15 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 $1; }
export -f c; export HLG G U; A=essenza-piede/assets/video B=essenza-pressione/assets/video
P(){ cat <<'L'
dita.mp4 2854 0 5.9 1 660:1173:0:60 1080x1920
#dita2 2854 1.0 2.9 .5 520:924:40:300 1080x1920
tallone.mp4 2846 0 3.9 .5 600:1067:0:10 1080x1920
#arco 2848 0 1.5 .36 1500:2667:200:700 1080x1920
caviglia.mp4 2851 0 4.9 1 560:996:160:150 1080x1920
poltrona.mp4 2836 0 3.85 .6 900:1600:760:2180 1080x1920
nuca.mp4 2870 0 7.6 1 560:996:80:40 1080x1920
scende.mp4 2873 0.2 3.8 .6 700:1244:10:20 1080x1920
scapola.mp4 2878 0 9 1 560:996:120:30 1080x1920
_t1.mp4 2846 0 0.74 .34 600:1067:0:150 1080x1920
_a1.mp4 2848 0 0.92 .4 1500:2667:200:400 1080x1920
_n1.mp4 2870 1.2 1.1 .45 560:996:80:40 1080x1920
_s1.mp4 2878 5.65 1.3 .5 560:996:120:30 1080x1920
L
}
P | grep -v "^#" | grep -E "${1:-.}" | xargs -P 3 -I{} bash -c 'c {}'
# forward and back, so the point stays in view
b(){ [ -f _$1.mp4 ] && ffmpeg -nostdin -v error -y -i _$1.mp4 -filter_complex "[0]split[a][b];[b]reverse,trim=start_frame=1,setpts=PTS-STARTPTS[r];[a][r]concat" -c:v libx264 -crf 16 -preset veryfast -g 15 -pix_fmt yuv420p $2.mp4; }
b t1 tallone2; b a1 arco2; b s1 spalla2; b n1 nuca2
