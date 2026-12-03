#!/usr/bin/env bash
# Copia leggera dei pezzi montati, solo per GUARDARLI in una pagina privata (non è il pacchetto da pubblicare:
# quello lo fa pacchetto.sh, e solo col controllo dello standard Premium verde).
# Video 720×1280 H.264 CRF 28 con audio AAC 96k, slide e post in JPEG. Poi la galleria nella stessa cartella.
# Uso: bash anteprima.sh <giorno-da> <giorno-a> <cartella>   → <cartella>/<marchio>/<giorno>/<id>/ + galleria.html
set -uo pipefail
cd "$(dirname "$0")"
DA=$1; A=$2; OUT=$3
mkdir -p "$OUT"
for d in output/mycity/2026-* output/sdg/2026-*; do
  g=$(basename "$d"); [[ "$g" < "$DA" || "$g" > "$A" ]] && continue
  for p in "$d"/*/; do
    rel=${p#output/}; dst="$OUT/$rel"; mkdir -p "$dst"
    [ -f "$p/testi.md" ] && cp "$p/testi.md" "$dst/"
    for f in reel.mp4 storia.mp4; do
      [ -f "$p/$f" ] && ffmpeg -nostdin -y -loglevel error -i "$p/$f" -vf scale=720:1280 -c:v libx264 -crf 28 -preset veryfast -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart "$dst/$f"
    done
    for f in copertina.jpg storia.jpg; do [ -f "$p/$f" ] && ffmpeg -nostdin -y -loglevel error -i "$p/$f" -vf scale=720:-2 -q:v 4 "$dst/$f"; done
    for f in "$p"/slide-*.png "$p"/post.png; do
      [ -f "$f" ] && ffmpeg -nostdin -y -loglevel error -i "$f" -vf scale=810:-2 -q:v 4 "$dst/$(basename "${f%.png}").jpg"
    done
  done
done
node galleria.mjs --da "$DA" --a "$A" --out "$OUT"
du -sh "$OUT"
