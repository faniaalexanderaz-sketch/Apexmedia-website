#!/bin/bash
# clips.sh: cuts, colour-corrects (iPhone HLG -> SDR), reframes and slows the real phone footage. usage: U=<folder with IMG_*> clips.sh
cd "$(dirname "$(readlink -f "$0")")/../.."
HLG="zscale=tin=arib-std-b67:pin=bt2020:min=bt2020nc:t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=mobius:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p"
G="huesaturation=saturation=-0.16:colors=r,eq=contrast=1.04:brightness=0.012"
c(){ # out src start dur speed crop size
 local s=$(ls $U/*IMG_$2.*) h=""; [[ $s == *.mov ]] && h="$HLG,"
 local w=${7%x*} t=${7#*x}
 ffmpeg -nostdin -v error -y -ss $3 -t $4 -i "$s" -an -vf "crop=$6,scale=$w:$t:flags=lanczos,${h}$G,setpts=PTS/$5,fps=30,unsharp=5:5:0.55" -c:v libx264 -crf 16 -preset veryfast -g 15 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 $1; }
export -f c; export HLG G U; A=essenza-piede/assets/video B=essenza-pressione/assets/video
printf '%s\n' "$A/sole.mp4 2840 0 3.33 .5 720:1280:690:1590 1080x1920" "$A/wide.mp4 2840 0 3.33 .5 2160:3840:0:0 1080x1920" "$A/toe.mp4 2849 2.2 5.5 1 560:996:140:110 1080x1920" "$A/heel.mp4 2847 0.6 2.5 .5 520:924:50:390 1080x1920" "$A/toe0.mp4 2849 0 2.2 1 560:996:140:110 1080x1920" \
 "$B/l1.mp4 2862 0.6 4.2 .5 620:1102:50:30 1080x1920" "$B/l2.mp4 2872 0.1 2.85 .5 1800:3200:180:250 1080x1920" "$B/l2b.mp4 2879 1.2 2.6 .5 430:764:145:70 1080x1920" "$B/l3.mp4 2866 0 6.1 1 600:1067:0:80 1080x1920" "$B/l3b.mp4 2867 0 5.2 1 500:889:170:85 1080x1920" "$B/l4.mp4 2874 0.2 3.4 .5 1900:3378:100:200 1080x1920" \
 "$B/s1.mp4 2862 0 3.4 .5 720:427:0:400 1080x640" "$B/s2.mp4 2872 0.3 2.6 .4 2000:1185:80:1830 1080x640" "$B/s3.mp4 2866 0 6.1 1 640:379:0:430 1080x640" | xargs -P 3 -I{} bash -c 'c {}'
