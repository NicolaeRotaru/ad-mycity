#!/usr/bin/env bash
# Prova della voce più viva (seconda riunione, 5/12/2026): le stesse frasi con tre regie, da far ascoltare a Nicola.
# Costa circa 0,03 $ a prova sull'AI Gateway di Vercel: è spesa vera, parte solo dopo il «ricaricato» di Nicola.
#
# Freno sulla durata (5/12/2026 sera, lezione L-2026-1205-09): prima di guardare il credito misura quanto durerà il reel
# montato da quel copione (cervello/durata-copione.mjs: sillabe ÷ 5,42 + pause dentro e fra le frasi + 0,9 s). Oltre
# 29,5 s esce rosso e non genera niente: il 4/12 la presa intera durava 34,1 s, il 5/12 il copione 3 era stimato oltre
# i 31. Controlla anche che le frasi della prova vengano da quel copione, e un'uscita 2 («non ho potuto misurare») ferma
# come un rosso. Lo stesso freno sta dentro voce.mjs, la porta che paga. L'unica via d'uscita è un «deroga_durata»
# firmato da Nicola nel copione.
# Il testo della prova sta in testo-prova.txt (un apostrofo non rompe niente); TESTO_PROVA=<file> ne usa un altro.
# La rifinitura delle versioni «-rifinita» è quella di parlato.py (CATENA_RIFINITURA, una sola fonte) più il volume.
#
# Uso: bash prova-voce.sh <cartella di uscita> <copione.json> [v4]
#   es. bash prova-voce.sh /tmp/prove copione-frasi3.json
# Exit: 0 prove fatte · 1 rosso (copione troppo lungo, credito basso o un passo fallito) · 2 non ho potuto misurare il copione
set -euo pipefail
QUI=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
RADICE=$(cd "$QUI/../../../../../.." && pwd)
OUT=${1:?cartella di uscita}
COPIONE=${2:-}
if [ -z "$COPIONE" ] || [ "$COPIONE" = v4 ]; then
  echo "Manca il copione. Uso: bash prova-voce.sh <cartella di uscita> <copione.json> [v4]"
  echo "Il copione serve prima di spendere: senza, non so quanto durerà il reel e non genero niente."
  exit 2
fi
[ -f "$COPIONE" ] || { [ -f "$QUI/$COPIONE" ] && COPIONE="$QUI/$COPIONE"; }
FILE_TESTO=${TESTO_PROVA:-$QUI/testo-prova.txt}
[ -f "$FILE_TESTO" ] || { echo "Non trovo il testo della prova ($FILE_TESTO): non genero niente."; exit 2; }
# le frasi della prova: l'apertura, la svolta, il prezzo detto piano e la chiamata (senza le consegne in bici)
TESTO=$(cat "$FILE_TESTO")
# ① la durata, PRIMA del credito: se il copione non sta nei 30 secondi, non si spende niente
esito=0
node "$RADICE/cervello/durata-copione.mjs" "$COPIONE" --testo "$TESTO" || esito=$?
if [ "$esito" -ne 0 ]; then
  echo "Non genero niente: prima si sistema il copione (togli parole o metti una frase in «via»), poi si spende."
  exit "$esito"
fi
# ② il credito
mkdir -p "$OUT"
saldo=$(curl -s https://ai-gateway.vercel.sh/v1/credits | python3 -c "import json,sys;print(json.load(sys.stdin)['balance'])")
python3 -c "import sys; sys.exit(0 if float(sys.argv[1]) >= 0.30 else 1)" "$saldo" || { echo "Credito dell'AI Gateway $saldo \$: sotto 0,30 \$, non genero niente."; exit 1; }
echo "credito prima: $saldo \$"
CATENA=$(python3 -I "$QUI/parlato.py" --catena)
A=EXAVITQu4vr4xnSDxMaL; B=XrExE9yKIg1WjnnlVkGX
export NODE_USE_ENV_PROXY=1
OPZIONI='{"elevenlabs":{"voiceSettings":{"stability":0}}}'   node "$QUI/voce.mjs" --copione "$COPIONE" elevenlabs/eleven-v3 $A "$OUT/P1-A-creativa.mp3" "$TESTO"
OPZIONI='{"elevenlabs":{"voiceSettings":{"stability":0.5}}}' node "$QUI/voce.mjs" --copione "$COPIONE" elevenlabs/eleven-v3 $A "$OUT/P2-A-naturale.mp3" "$TESTO"
OPZIONI='{"elevenlabs":{"voiceSettings":{"stability":0.5}}}' node "$QUI/voce.mjs" --copione "$COPIONE" elevenlabs/eleven-v3 $B "$OUT/P3-B-naturale.mp3" "$TESTO"
if [ "${3:-}" = v4 ]; then OPZIONI='{"elevenlabs":{"voiceSettings":{"stability":0.5}}}' node "$QUI/voce.mjs" --copione "$COPIONE" elevenlabs/eleven-v4 $A "$OUT/P4-A-v4.mp3" "$TESTO" || echo "v4 non disponibile: salto"; fi
# la stessa rifinitura del video (squillo a 3 kHz, niente tagli agli acuti), così si confrontano come suoneranno
for f in "$OUT"/P*.mp3; do ffmpeg -nostdin -v error -y -i "$f" -af "$CATENA,loudnorm=I=-16:TP=-1.5" -ar 44100 "${f%.mp3}-rifinita.mp3"; done
echo "credito dopo: $(curl -s https://ai-gateway.vercel.sh/v1/credits | python3 -c "import json,sys;print(json.load(sys.stdin)['balance'])") \$"
