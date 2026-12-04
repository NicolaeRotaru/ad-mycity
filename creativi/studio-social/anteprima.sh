#!/usr/bin/env bash
# Copia leggera dei pezzi montati, solo per GUARDARLI in una pagina privata (non è il pacchetto da pubblicare:
# quello lo fa pacchetto.sh, e solo col controllo dello standard Premium verde).
# Video 720×1280 H.264 CRF 28 con audio AAC 96k, slide e post in JPEG. Poi la galleria nella stessa cartella.
# Uso: bash anteprima.sh <giorno-da> <giorno-a> <cartella> [altre opzioni di galleria.mjs, es. --marchi mycity --titolo …]
#   → <cartella>/<marchio>/<giorno>/<id>/ + galleria.html (con --marchi mycity copia solo MyCity)
set -uo pipefail
cd "$(dirname "$0")"
DA=$1; A=$2; OUT=$3; shift 3
MARCHI=mycity,sdg; for ((i=1; i<=$#; i++)); do [ "${!i}" = --marchi ] && { j=$((i+1)); MARCHI=${!j}; }; done
mkdir -p "$OUT"
for d in $(for m in ${MARCHI//,/ }; do echo output/$m/2026-*; done); do
  g=$(basename "$d"); [[ "$g" < "$DA" || "$g" > "$A" ]] && continue
  for p in "$d"/*/; do
    rel=${p#output/}; dst="$OUT/$rel"; mkdir -p "$dst"
    [ -f "$p/testi.md" ] && cp "$p/testi.md" "$dst/"
    for f in reel.mp4 reel-senza-musica.mp4 storia.mp4; do
      [ -f "$p/$f" ] && ffmpeg -nostdin -y -loglevel error -i "$p/$f" -vf scale=720:1280 -c:v libx264 -crf 28 -preset veryfast -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart "$dst/$f"
    done
    for f in copertina.jpg storia.jpg; do [ -f "$p/$f" ] && ffmpeg -nostdin -y -loglevel error -i "$p/$f" -vf scale=720:-2 -q:v 4 "$dst/$f"; done
    for f in "$p"/slide-*.png "$p"/post.png; do
      [ -f "$f" ] && ffmpeg -nostdin -y -loglevel error -i "$f" -vf scale=810:-2 -q:v 4 "$dst/$(basename "${f%.png}").jpg"
    done
  done
done
node galleria.mjs --da "$DA" --a "$A" --out "$OUT" "$@"
du -sh "$OUT"
