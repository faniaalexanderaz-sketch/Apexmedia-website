#!/usr/bin/env bash
# Apex Cut, Fase 0: prova del punto piu' rischioso, con i tempi di questo computer.
# uso:  bash prova.sh /percorso/del/video.mp4
# Il video deve avere una persona che parla, meglio se verticale. Ne usa 5 secondi.
set -euo pipefail
cd "$(dirname "$0")"

VIDEO="${1:-}"
if [ -z "$VIDEO" ] || [ ! -f "$VIDEO" ]; then
  echo "Dimmi quale video usare:  bash prova.sh /percorso/del/video.mp4"; exit 1
fi
for c in node npm ffmpeg ffprobe; do
  command -v "$c" >/dev/null || { echo "Manca '$c'. Esegui prima: bash ../../strumenti/controlla-mac.sh"; exit 1; }
done

ora() { node -e 'console.log(Date.now())'; }
sec() { node -e "console.log(((${2}-${1})/1000).toFixed(1))"; }
EL="node_modules/electron/dist/electron"
[ "$(uname)" = "Darwin" ] && EL="node_modules/electron/dist/Electron.app/Contents/MacOS/Electron"
X=""; FLAG=""
if [ "$(uname)" = "Linux" ]; then X="xvfb-run -a -s '-screen 0 1200x2000x24'"; FLAG="--no-sandbox"; fi

echo "1/6  Installo le librerie (solo la prima volta)..."
[ -d node_modules/hyperframes ] || npm install --no-audit --no-fund >/dev/null
[ -e "$EL" ] || node node_modules/electron/install.js   # scarica il programma Electron se npm non lo ha fatto
[ -e "$EL" ] || { echo "Non riesco a scaricare Electron. Controlla la connessione e riprova."; exit 1; }

echo "2/6  Scarico i modelli di scontorno (solo la prima volta)..."
mkdir -p modelli
B=https://storage.googleapis.com/mediapipe-models/image_segmenter
[ -s modelli/selfie_multiclass.tflite ] || curl -fsSL -o modelli/selfie_multiclass.tflite "$B/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite"
[ -s modelli/selfie_segmenter.tflite ] || curl -fsSL -o modelli/selfie_segmenter.tflite "$B/selfie_segmenter/float16/latest/selfie_segmenter.tflite"

echo "3/6  Preparo 5 secondi di video a 1080x1920, 30 fps costanti..."
rm -rf lavoro && mkdir -p lavoro/assets/fonts lavoro/assets/vendor/three/build lavoro/assets/vendor/three/jsm lavoro/out
T0=$(ora)
ffmpeg -v error -y -ss 1 -t 5 -i "$VIDEO" \
  -vf "fps=30,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,format=yuv420p" \
  -c:v libx264 -crf 16 -an lavoro/assets/persona.mp4
T1=$(ora)
ffmpeg -v error -y -f lavfi -i "sine=frequency=880:duration=5,volume='if(lt(mod(t,1),0.08),1,0)':eval=frame" -c:a aac -b:a 128k lavoro/assets/bip.m4a
cp fonts/* lavoro/assets/fonts/
cp node_modules/gsap/dist/gsap.min.js lavoro/assets/vendor/
cp node_modules/three/build/three.module.js node_modules/three/build/three.core.js lavoro/assets/vendor/three/build/
for d in loaders geometries environments; do cp -R "node_modules/three/examples/jsm/$d" lavoro/assets/vendor/three/jsm/; done
node font2json.cjs fonts/anton.ttf lavoro/assets/fonts/anton.typeface.json >/dev/null

echo "4/6  Scontorno la persona (modello preciso e modello veloce)..."
PRECISO=$(eval "$X $EL $FLAG scontorna.cjs lavoro/assets/persona.mp4 lavoro/assets/persona-mp.webm multiclass" 2>/dev/null | grep '^{' || true)
VELOCE=$(eval "$X $EL $FLAG scontorna.cjs lavoro/assets/persona.mp4 lavoro/out/persona-veloce.webm segmenter" 2>/dev/null | grep '^{' || true)
[ -s lavoro/assets/persona-mp.webm ] || { echo "Lo scontorno non e' riuscito."; exit 1; }

echo "5/6  Esporto la scena in MP4..."
node -e "const fs=require('fs');const t=fs.readFileSync('scena.template.html','utf8');fs.writeFileSync('lavoro/index.html',t.replace('__FONT_JSON__',()=>fs.readFileSync('lavoro/assets/fonts/anton.typeface.json','utf8')));"
T2=$(ora)
RIGA=$(cd lavoro && npx --no-install hyperframes render --output out/prova.mp4 --fps 30 2>&1 | grep -E "capture ·" | sed 's/^ *//' || true)
T3=$(ora)
[ -s lavoro/out/prova.mp4 ] || { echo "L'esportazione non e' riuscita."; exit 1; }
GPU=""
if ffmpeg -hide_banner -encoders 2>/dev/null | grep -q h264_videotoolbox; then
  T4=$(ora); (cd lavoro && npx --no-install hyperframes render --output out/prova-hw.mp4 --fps 30 --gpu --quiet >/dev/null 2>&1) || true; T5=$(ora)
  [ -s lavoro/out/prova-hw.mp4 ] && GPU="$(sec "$T4" "$T5") s"
fi

echo "6/6  Catturo l'anteprima dentro Electron e la confronto con l'MP4..."
FOT="21,45,51,69,90,135"
ANT=$(eval "$X $EL $FLAG anteprima.cjs '$PWD/lavoro' '$PWD/lavoro/out/ant' 1080 1920 $FOT" 2>/dev/null | grep '^{' || true)
echo
echo "================ RISULTATI ================"
echo "Computer:            $(uname -sm), $(node -e 'console.log(require("os").cpus()[0].model+" x"+require("os").cpus().length)')"
echo "Proxy 5 s (ffmpeg):  $(sec "$T0" "$T1") s"
echo "Scontorno preciso:   $PRECISO"
echo "Scontorno veloce:    $VELOCE"
echo "Esportazione 5 s:    $(sec "$T2" "$T3") s   ($RIGA)"
[ -n "$GPU" ] && echo "Esportazione con codifica hardware Apple: $GPU"
echo "Anteprima Electron:  $ANT"
echo "Somiglianza anteprima / esportazione (1 = identici):"
for n in 21 45 51 69 90 135; do
  f=$(printf "%04d" "$n")
  ffmpeg -v error -y -i lavoro/out/prova.mp4 -vf "select=eq(n\,$n)" -frames:v 1 "lavoro/out/esp-$f.png"
  s=$(ffmpeg -hide_banner -i "lavoro/out/ant/ant-$f.png" -i "lavoro/out/esp-$f.png" -lavfi "[0]scale=1080:1920,format=yuv420p[a];[1]format=yuv420p[b];[a][b]ssim" -f null - 2>&1 | grep -o -E "All:[0-9.]+" || echo "non calcolata")
  echo "  fotogramma $n: $s"
done
echo "File da guardare:    $PWD/lavoro/out/prova.mp4"
echo "==========================================="
echo "Copia tutto il blocco RISULTATI e incollalo a Claude."
