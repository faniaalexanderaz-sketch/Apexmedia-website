#!/usr/bin/env bash
# Apex Cut: controllo del Mac. Non modifica niente, legge soltanto.
# uso:  bash controlla-mac.sh     (poi copia tutto il risultato e incollalo a Claude)
echo "================ CONTROLLO MAC ================"
echo "Sistema:      $(sw_vers -productName 2>/dev/null) $(sw_vers -productVersion 2>/dev/null)"
echo "Processore:   $(sysctl -n machdep.cpu.brand_string 2>/dev/null)  [$(uname -m)]"
echo "Memoria:      $(( $(sysctl -n hw.memsize 2>/dev/null || echo 0) / 1073741824 )) GB"
echo "Disco libero: $(df -h / | awk 'NR==2{print $4" liberi su "$2}')"
echo "Schermo:      $(system_profiler SPDisplaysDataType 2>/dev/null | grep -E "Resolution|Risoluzione" | sed 's/^ *//' | tr '\n' ';')"
echo "Scheda video: $(system_profiler SPDisplaysDataType 2>/dev/null | grep -E "Chipset Model|Modello chipset" | sed 's/^ *//' | tr '\n' ';')"
manca=""
voce() { # nome, comando versione, come installare
  if command -v "$1" >/dev/null 2>&1; then echo "OK    $1: $($2 2>&1 | head -1)"; else echo "MANCA $1"; manca="$manca\n  $3"; fi
}
voce brew    "brew --version"    '/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"'
voce git     "git --version"     "xcode-select --install"
voce node    "node --version"    "brew install node@22 && brew link --overwrite node@22"
voce npm     "npm --version"     "(arriva insieme a node)"
voce ffmpeg  "ffmpeg -version"   "brew install ffmpeg"
voce python3 "python3 --version" "brew install python"
if command -v node >/dev/null 2>&1; then
  v=$(node -p "process.versions.node.split('.')[0]")
  [ "$v" -lt 22 ] && { echo "ATTENZIONE: serve Node 22 o piu' recente (hai la $v)"; manca="$manca\n  brew install node@22 && brew link --overwrite node@22"; }
fi
if command -v ffmpeg >/dev/null 2>&1; then
  for e in h264_videotoolbox hevc_videotoolbox libx264 libvpx-vp9; do
    ffmpeg -hide_banner -encoders 2>/dev/null | grep -q " $e " && echo "OK    codifica $e" || echo "MANCA codifica $e"
  done
fi
echo "-----------------------------------------------"
if [ -n "$manca" ]; then echo "Da installare, un comando alla volta nel Terminale:"; printf "$manca\n"; else echo "C'e' tutto quello che serve."; fi
echo "==============================================="
