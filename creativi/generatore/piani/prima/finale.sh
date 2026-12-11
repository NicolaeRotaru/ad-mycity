#!/usr/bin/env bash
# Il montaggio finale del video «prima» (v3), dopo il rifacimento chiesto da Nicola l'11/12/2026 alle 19:58 («ok rifai 1 $»).
# Mette al loro posto nel montato del 10 scene (master) le quattro scene rifatte nel lavoro «prima-rifai»:
#   telefono 0–2,2 · bicchiere 5,0–7,8 · tenda 21,8–24,6 · stanza 24,6–27,8 (gli orari dei tagli del piano «prima»).
# Il montato del lavoro «prima-rifai» ha già la stessa grana, gli stessi colori e gli stessi orari scritti: qui si taglia e si incolla.
# Poi la musica sui tagli del piano «prima» (colonna-sonora.py, −14 LUFS, picco −1,5 dBTP) e «Guardalo di nuovo.» negli ultimi 2,2 s,
# grande come gli orari e dentro la zona sicura (collaudo dell'11/12 18:30).
# Uso: bash finale.sh <master-prima.mp4> <montato-prima-rifai.mp4> <uscita.mp4>
set -euo pipefail
QUI="$(cd "$(dirname "$0")" && pwd)"
MASTER="$1"; RIFAI="$2"; OUT="$3"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
FONT=/usr/share/fonts/opentype/inter/Inter-Bold.otf

# dove stanno le scene nel montato di «prima-rifai» (telefono 2,5 · bicchiere 3,2 · tenda 2,8 · stanza 3,2)
read -r R_TEL R_BIC R_TEN R_STA < <(python3 - "$QUI/../prima-rifai/piano.json" <<'PY'
import json, sys
t = 0; inizio = {}
for s in json.load(open(sys.argv[1]))["scene"]:
    inizio[s["id"]] = t; t += s["secondi"]
print(inizio["telefono"], inizio["bicchiere"], inizio["tenda"], inizio["stanza"])
PY
)
python3 "$QUI/colonna-sonora.py" "$TMP/musica.wav" >/dev/null
TOT=$(python3 -c "import json; print(round(sum(s['secondi'] for s in json.load(open('$QUI/piano.json'))['scene']), 2))")
FRASE=$(python3 -c "print(round($TOT - 2.2, 2))")
printf 'Guardalo di nuovo.' > "$TMP/frase.txt"

pezzo() { echo "[$1:v]trim=start=$2:duration=$3,setpts=PTS-STARTPTS[$4]"; }
VF="$(pezzo 1 "$R_TEL" 2.2 p1);$(pezzo 0 2.2 2.8 p2);$(pezzo 1 "$R_BIC" 2.8 p3);$(pezzo 0 7.8 14.0 p4);$(pezzo 1 "$R_TEN" 2.8 p5);$(pezzo 1 "$R_STA" 3.2 p6);"
VF+="[p1][p2][p3][p4][p5][p6]concat=n=6:v=1:a=0,"
VF+="drawtext=fontfile=$FONT:expansion=none:textfile=$TMP/frase.txt:fontsize=72:fontcolor=white:borderw=5:bordercolor=black@0.85"
VF+=":x=(w-text_w)/2:y=1185:alpha='if(lt(t,$FRASE),0,min(1,(t-$FRASE)/0.3))'[v]"
AF="atrim=duration=$TOT,asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,afade=t=out:st=$(python3 -c "print($TOT-0.6)"):d=0.6"
M=$(ffmpeg -hide_banner -i "$TMP/musica.wav" -af "$AF,loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { python3 -c "import json,sys; print(json.loads(sys.stdin.read())['$1'])" <<<"$M"; }
LN="loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true"
ffmpeg -v error -y -i "$MASTER" -i "$RIFAI" -i "$TMP/musica.wav" -filter_complex "$VF;[2:a]$AF,$LN,aresample=48000[au]" -map '[v]' -map '[au]' \
  -c:v libx264 -preset slow -crf 22 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -movflags +faststart "$OUT"
echo "$OUT: $TOT s, frase da $FRASE s"
