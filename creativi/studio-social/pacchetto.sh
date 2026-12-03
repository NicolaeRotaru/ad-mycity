#!/usr/bin/env bash
# Il pacchetto da pubblicare: stessi contenuti, file più leggeri (Instagram e TikTok ricomprimono comunque).
# Reel e storie 1080×1920 H.264 CRF 24 · slide e post JPEG di qualità alta · testi.md accanto.
# Uso: bash pacchetto.sh <giorno-da> <giorno-a>   → output/pacchetto/<marchio>/<giorno>/<id>/
set -euo pipefail
cd "$(dirname "$0")"
DA=$1; A=$2
# Prima del pacchetto, il controllo dello standard Premium: se è rosso il pacchetto non si fa.
CALENDARI=${CALENDARI:-"../../consegne/social/mycity/calendario-30-giorni.json ../../consegne/social/sdg/calendario-30-giorni.json"}
args=(); for c in $CALENDARI; do args+=(--calendario "$c"); done
[ -n "${COLLAUDI:-}" ] && args+=(--collaudi "$COLLAUDI")
ELENCO=$(mktemp)
if ! node controlla-premium.mjs "${args[@]}" --da "$DA" --a "$A" --elenco "$ELENCO"; then
  echo "Pacchetto fermo: lo standard Premium non c'è. Correggi i punti qui sopra e rilancia." >&2; rm -f "$ELENCO"; exit 1
fi
# Il pacchetto vecchio dei giorni da rifare si archivia (mai cancellare): così non restano slide tolte, pezzi scartati
# o id rinominati da un giro precedente.
ORA=$(date +%Y%m%d-%H%M%S)
for p in output/pacchetto/*/*/; do
  [ -d "$p" ] || continue
  g=$(basename "$p"); [[ "$g" < "$DA" || "$g" > "$A" ]] && continue
  m=$(basename "$(dirname "$p")"); mkdir -p "output/archivio-pacchetti/$ORA/$m"; mv "$p" "output/archivio-pacchetti/$ORA/$m/$g"
done
# Solo i pezzi che il controllo ha guardato: niente cartelle orfane, scartate o di marchi fuori dal controllo.
while read -r rel; do
  [ -n "$rel" ] || continue
  d="output/$rel"; dst="output/pacchetto/$rel"; mkdir -p "$dst"
  cp "$d/testi.md" "$dst/"
  for f in reel.mp4 storia.mp4; do
    [ -f "$d/$f" ] && ffmpeg -nostdin -y -loglevel error -i "$d/$f" -c:v libx264 -crf 24 -preset medium -profile:v high -pix_fmt yuv420p -c:a copy -movflags +faststart "$dst/$f"
  done
  for f in copertina.jpg storia.jpg; do [ -f "$d/$f" ] && cp "$d/$f" "$dst/"; done
  for f in "$d"/slide-*.png "$d"/post.png; do
    [ -f "$f" ] && ffmpeg -nostdin -y -loglevel error -i "$f" -q:v 2 "$dst/$(basename "${f%.png}").jpg"
  done
done < "$ELENCO"
rm -f "$ELENCO"
du -sh output/pacchetto
