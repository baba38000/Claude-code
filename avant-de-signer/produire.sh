#!/usr/bin/env bash
# produire.sh installer | apercu episode.json dossier | video episode.json dossier
set -euo pipefail
ICI="$(cd "$(dirname "$0")" && pwd)"; M="$ICI/moteur"
export HF_HUB_DISABLE_XET=1 MODELES="${MODELES:-$HOME/.cache/avant-de-signer}" NODE_PATH="$(npm root -g)"
PY="$MODELES/venv/bin/python"

installer(){
  mkdir -p "$MODELES"; local U=https://github.com/k2-fsa/sherpa-onnx/releases/download P=() p
  [ -d "$M/node_modules/three" ] || { npm install --prefix "$M" --silent --no-package-lock & P+=($!); }
  [ -f "$MODELES/venv/ok3" ] || { (python3 -m venv "$MODELES/venv" && "$PY" -m pip -q install -r "$M/requirements.txt" && touch "$MODELES/venv/ok3") & P+=($!); }
  [ -f "$MODELES/kokoro.ok" ] || { (curl -fsSL --retry 3 $U/tts-models/kokoro-multi-lang-v1_0.tar.bz2 | tar xj -C "$MODELES" && touch "$MODELES/kokoro.ok") & P+=($!); }
  [ -f "$MODELES/supertonic.ok" ] || { (curl -fsSL --retry 3 $U/tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2 | tar xj -C "$MODELES" && touch "$MODELES/supertonic.ok") & P+=($!); }
  [ -f "$MODELES/asr.ok" ] || { (mkdir -p "$MODELES/asr" && curl -fsSL --retry 3 $U/asr-models/sherpa-onnx-whisper-small.tar.bz2 | tar xj -C "$MODELES/asr" && touch "$MODELES/asr.ok") & P+=($!); }
  for p in ${P[@]+"${P[@]}"}; do wait "$p"; done; echo "studio prêt"
}

case "${1:-}" in
installer) installer;;
apercu)
  EP="$(realpath "$2")"; mkdir -p "$3/plans"; O="$(realpath "$3")"; installer
  "$PY" "$M/tts.py" "$EP" "$O" > "$O/voix.log" 2>&1 || { tail -5 "$O/voix.log"; exit 1; }
  grep -E "\|| > |DUREE|MISSING" "$O/voix.log"
  node "$M/render.js" planche "$EP" "$O"; N=$(node -p "require('$O/plans.json').shots.length")
  ffmpeg -y -loglevel error -start_number 0 -i "$O/plans/%02d.jpg" -vf "trim=end_frame=$N,scale=250:-1,tile=8x$(( (N+7)/8 ))" -frames:v 1 "$O/planche.jpg"
  echo "à regarder : $O/planche.jpg et $O/couverture.png";;
video)
  EP="$(realpath "$2")"; O="$(realpath "$3")"; P=()
  for i in 0 1 2 3; do node "$M/render.js" video "$EP" "$O" $i 4 & P+=($!); done
  for p in "${P[@]}"; do wait "$p"; done
  "$PY" "$M/music.py" "$O"
  for i in 0 1 2 3; do echo "file 'seg$i.mp4'"; done > "$O/liste.txt"
  ffmpeg -y -loglevel error -f concat -safe 0 -i "$O/liste.txt" -i "$O/mix.wav" -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart "$O/video.mp4"
  ffprobe -v error -show_entries stream=codec_name,width,height,duration -of csv=p=0 "$O/video.mp4"
  ffmpeg -hide_banner -i "$O/video.mp4" -af ebur128=peak=true -vf blackdetect=d=0.2:pix_th=0.03 -f null - 2>&1 | grep -E "^ +I:|Peak:|black_start" || true
  ffmpeg -y -loglevel error -i "$O/video.mp4" -vf "fps=1/3,scale=200:-1,tile=8x3" -frames:v 1 "$O/controle.jpg"
  echo "fini : $O/video.mp4";;
*) sed -n 2p "$0"; exit 2;;
esac
