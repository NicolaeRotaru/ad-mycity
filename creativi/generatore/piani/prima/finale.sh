#!/usr/bin/env bash
# Il montaggio finale del video «prima» (v3), dopo il rifacimento chiesto da Nicola l'11/12/2026 alle 19:58 («ok rifai 1 $»).
# Il giro «prima-rifai» (21:12–22:24) si è fermato vicino al tetto di spesa: ha consegnato le quattro immagini chiave e le
# clip del telefono e del bicchiere, non quelle della tenda e della stanza. Qui si usa solo quello che regge a occhio:
#   telefono 0–2,2 s  · la clip rifatta v1, i suoi primi 2,0 s rallentati del 10% (dopo 2,1 s il telefono scivola a destra);
#                       la cornetta resta ferma sul pavimento, come nella foto (prima volava in tutte e tre le varianti);
#   2,2–6,8 s         · dal montato «prima»: candela e i primi 1,8 s del bicchiere (le clip rifatte del bicchiere sono da
#                       scartare: in tutte e due entra un oggetto da destra dopo 1 s; dopo 6,8 s c'erano i cerchi d'acqua);
#   6,8–23,6 s        · dal montato «prima», 7,8–24,6: clessidra, porta, cappotto, finestra, vinile, tenda (tenda com'era);
#   23,6–26,8 s       · la stanza: la sua immagine chiave nuova, con la camera che indietreggia piano (da 1,10× a 1,00×).
#                       Gli oggetti sono quelli delle altre scene: telefono nero, cappotto lungo scuro, disco col centro chiaro.
# I tagli nel montato si fanno per numero di fotogramma, non per secondi: lì il telefono dura 67 fotogrammi (2,233 s), e ogni
# scena dopo è spostata di uno. Tagliando a 2,2 e 7,8 s rientravano il telefono con la cornetta in aria (fotogramma 66) e il
# bicchiere coi cerchi d'acqua (fotogramma 204): collaudo della v3, 11/12/2026 22:50. Il telefono nuovo dura anche lui 67.
# Le parti nuove passano per lo stesso colore, la stessa grana e la stessa scritta dell'orario del montaggio del generatore.
# Poi la musica sui tagli (colonna-sonora.py, bicchiere 1,8 s, −14 LUFS, picco −1,5 dBTP) e «Guardalo di nuovo.» negli ultimi 2,2 s.
# Uso: bash finale.sh <master-prima.mp4> <telefono-v1.mp4> <stanza-chiave.png> <uscita.mp4>
set -euo pipefail
QUI="$(cd "$(dirname "$0")" && pwd)"
MASTER="$1"; TEL="$2"; STANZA="$3"; OUT="$4"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
FONT=/usr/share/fonts/opentype/inter/Inter-Bold.otf
GRADO='eq=contrast=1.04:saturation=1.05,noise=alls=6:allf=t,unsharp=5:5:0.35'   # lib/montaggio.mjs, GRADO
FORMA='scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,fps=30,format=yuv420p'
ORA="fontsize=72:line_spacing=12:fontcolor=white:borderw=5:bordercolor=black@0.85:x=(w-text_w)/2:y=max(269\,1344-text_h)"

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
printf 'Guardalo di nuovo.' > "$TMP/frase.txt"; printf '03:17' > "$TMP/tel.txt"; printf '00:00' > "$TMP/stanza.txt"

VF="[1:v]trim=start=0:duration=2.03,setpts=(PTS-STARTPTS)*1.1,$FORMA,$GRADO,trim=end_frame=67,"
VF+="drawtext=fontfile=$FONT:expansion=none:textfile=$TMP/tel.txt:$ORA[p1];"
VF+="[0:v]trim=start_frame=67:end_frame=204,setpts=PTS-STARTPTS[p2];"
VF+="[0:v]trim=start_frame=235:end_frame=739,setpts=PTS-STARTPTS[p3];"
VF+="[2:v]scale=2160:3840:flags=lanczos,zoompan=z='1.10-0.10*on/95':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30,"
VF+="$FORMA,$GRADO,trim=end_frame=96,drawtext=fontfile=$FONT:expansion=none:textfile=$TMP/stanza.txt:$ORA[p4];"
VF+="[p1][p2][p3][p4]concat=n=4:v=1:a=0,"
VF+="drawtext=fontfile=$FONT:expansion=none:textfile=$TMP/frase.txt:fontsize=72:fontcolor=white:borderw=5:bordercolor=black@0.85"
VF+=":x=(w-text_w)/2:y=1185:alpha='if(lt(t,$FRASE),0,min(1,(t-$FRASE)/0.3))'[v]"
AF="atrim=duration=$TOT,asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,afade=t=out:st=$(python3 -c "print($TOT-0.6)"):d=0.6"
M=$(ffmpeg -hide_banner -i "$TMP/musica.wav" -af "$AF,loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { python3 -c "import json,sys; print(json.loads(sys.stdin.read())['$1'])" <<<"$M"; }
LN="loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true"
ffmpeg -v error -y -i "$MASTER" -i "$TEL" -loop 1 -framerate 30 -t 3.4 -i "$STANZA" -i "$TMP/musica.wav" \
  -filter_complex "$VF;[3:a]$AF,$LN,aresample=48000[au]" -map '[v]' -map '[au]' \
  -c:v libx264 -preset slow -crf 22 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -movflags +faststart -t "$TOT" "$OUT"
echo "$OUT: $TOT s, frase da $FRASE s"
