#!/usr/bin/env bash
# La rifinitura del video «prima», dopo il montaggio del generatore (collaudo dell'11/12/2026 18:30).
# Fa tre cose che il montaggio non sa fare, senza noleggiare niente:
#   1. accorcia la scena del bicchiere a 1,8 s: dopo, sul tavolo asciutto compaiono cerchi d'acqua (assurdità AI);
#   2. rifà la musica sui tagli nuovi (colonna-sonora.py con il piano accorciato) e la porta a −14 LUFS, picco −1,5 dBTP;
#   3. scrive «Guardalo di nuovo.» grande come gli orari, sopra l'orario e dentro la zona sicura, per gli ultimi 2,2 s.
# Uso: bash rifinitura.sh <montato.mp4> <uscita.mp4>
set -euo pipefail
QUI="$(cd "$(dirname "$0")" && pwd)"
IN="$1"; OUT="$2"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
TAGLIO_DA=6.8; TAGLIO_A=7.8   # la coda del bicchiere nel montato (la scena va da 5,0 a 7,8 s)
FONT=/usr/share/fonts/opentype/inter/Inter-Bold.otf

python3 - "$QUI/piano.json" "$TMP/piano.json" <<'PY'
import json, sys
p = json.load(open(sys.argv[1]))
for s in p["scene"]:
    if s["id"] == "bicchiere": s["secondi"] = 1.8
json.dump(p, open(sys.argv[2], "w"))
PY
python3 "$QUI/colonna-sonora.py" "$TMP/musica.wav" "$TMP/piano.json" >/dev/null
TOT=$(python3 -c "import json; print(round(sum(s['secondi'] for s in json.load(open('$TMP/piano.json'))['scene']), 2))")
FRASE=$(python3 -c "print(round($TOT - 2.2, 2))")
printf 'Guardalo di nuovo.' > "$TMP/frase.txt"

VF="[0:v]trim=0:$TAGLIO_DA,setpts=PTS-STARTPTS[a];[0:v]trim=start=$TAGLIO_A,setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1:a=0,trim=duration=$TOT,"
VF+="drawtext=fontfile=$FONT:expansion=none:textfile=$TMP/frase.txt:fontsize=72:fontcolor=white:borderw=5:bordercolor=black@0.85"
VF+=":x=(w-text_w)/2:y=1185:alpha='if(lt(t,$FRASE),0,min(1,(t-$FRASE)/0.3))'[v]"
AF="[1:a]atrim=duration=$TOT,asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,afade=t=out:st=$(python3 -c "print($TOT-0.6)"):d=0.6"
M=$(ffmpeg -hide_banner -i "$TMP/musica.wav" -af "${AF#\[1:a\]},loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { python3 -c "import json,sys; print(json.loads(sys.stdin.read())['$1'])" <<<"$M"; }
LN="loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true"
ffmpeg -v error -y -i "$IN" -i "$TMP/musica.wav" -filter_complex "$VF;$AF,$LN,aresample=48000[au]" -map '[v]' -map '[au]' \
  -c:v libx264 -preset slow -crf 22 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -movflags +faststart "$OUT"
echo "$OUT: $TOT s, frase da $FRASE s"
