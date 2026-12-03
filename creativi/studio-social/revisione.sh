#!/usr/bin/env bash
# Provini per la revisione: per ogni reel 5 fotogrammi, poi storie e slide, un'immagine per marchio e giorno.
# Uso: bash revisione.sh <marchio> <giorno-da> <giorno-a>   → output/revisione/<marchio>-<giorno>.jpg
set -euo pipefail
cd "$(dirname "$0")"
M=$1; DA=$2; A=$3; mkdir -p output/revisione output/_fot
for d in output/$M/*/; do
  g=$(basename "$d"); [[ "$g" < "$DA" || "$g" > "$A" ]] && continue
  imgs=()
  for v in "$d"*/; do
    if [ -f "$v/reel.mp4" ]; then
      dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$v/reel.mp4")
      for k in 1 2 3 4 5; do
        t=$(python3 -c "d=$dur; print(round([0.6, d*.22, d*.45, d*.68, d-.8][$k-1], 2))")
        f=output/_fot/$(basename "$v")-$k.jpg; ffmpeg -y -loglevel error -ss "$t" -i "$v/reel.mp4" -frames:v 1 -q:v 3 "$f"; imgs+=("$f")
      done
    fi
    for s in "$v"/slide-*.png "$v"/post.png; do [ -f "$s" ] && imgs+=("$s"); done
  done
  for v in "$d"*storia*/; do [ -f "$v/storia.jpg" ] && imgs+=("$v/storia.jpg"); done
  python3 provino.py "output/revisione/$M-$g.jpg" "${imgs[@]}" --col 9 --w 150 >/dev/null
  echo "output/revisione/$M-$g.jpg (${#imgs[@]} immagini)"
done
# In coda ai provini, lo standard Premium del marchio: i provini restano fatti, ma se è rosso la revisione esce con 1
# (il blocco vero è in pacchetto.sh, che non fa il pacchetto).
if ! node controlla-premium.mjs --calendario "../../consegne/social/$M/calendario-30-giorni.json" --da "$DA" --a "$A"; then
  echo "Standard Premium ROSSO per $M dal $DA al $A: vedi le righe ✗ qui sopra." >&2; exit 1
fi
