#!/usr/bin/env bash
# Prova della voce più viva (seconda riunione, 5/12/2026): le stesse frasi con tre regie, da far ascoltare a Nicola.
# Costa circa 0,03 $ a prova sull'AI Gateway di Vercel: è spesa vera, parte solo dopo il «ricaricato» di Nicola.
# Uso (da questa cartella): bash prova-voce.sh <cartella di uscita> [v4]
set -euo pipefail
OUT=${1:?cartella di uscita}; mkdir -p "$OUT"
saldo=$(curl -s https://ai-gateway.vercel.sh/v1/credits | python3 -c "import json,sys;print(json.load(sys.stdin)['balance'])")
python3 -c "import sys; sys.exit(0 if float('$saldo') >= 0.30 else 1)" || { echo "Credito dell'AI Gateway $saldo \$: sotto 0,30 \$, non genero niente."; exit 1; }
echo "credito prima: $saldo \$"
# le frasi della prova: l'apertura, la svolta, il prezzo detto piano e la chiamata (senza la riga di Nicola in bici, che aspetta il suo sì)
TESTO='[serious] Il sei gennaio... queste luci si spengono. Arriva il mese vuoto.
[excited] Ma tu la serranda la alzi lo stesso!
Con MyCity ti ordinano ANCHE a negozio chiuso. Mandi le foto: la pagina la scriviamo noi.
[confident] Se vendi su MyCity, il dieci per cento. Anche dei clienti di sempre.
[cheerfully] Scrivici una parola sola: ENTRO. Ti risponde Nicola.'
A=EXAVITQu4vr4xnSDxMaL; B=XrExE9yKIg1WjnnlVkGX
export NODE_USE_ENV_PROXY=1
OPZIONI='{"elevenlabs":{"voiceSettings":{"stability":0}}}'   node voce.mjs elevenlabs/eleven-v3 $A "$OUT/P1-A-creativa.mp3" "$TESTO"
OPZIONI='{"elevenlabs":{"voiceSettings":{"stability":0.5}}}' node voce.mjs elevenlabs/eleven-v3 $A "$OUT/P2-A-naturale.mp3" "$TESTO"
OPZIONI='{"elevenlabs":{"voiceSettings":{"stability":0.5}}}' node voce.mjs elevenlabs/eleven-v3 $B "$OUT/P3-B-naturale.mp3" "$TESTO"
if [ "${2:-}" = v4 ]; then OPZIONI='{"elevenlabs":{"voiceSettings":{"stability":0.5}}}' node voce.mjs elevenlabs/eleven-v4 $A "$OUT/P4-A-v4.mp3" "$TESTO" || echo "v4 non disponibile: salto"; fi
# la stessa rifinitura del video (squillo a 3 kHz, niente tagli agli acuti), così si confrontano come suoneranno
for f in "$OUT"/P*.mp3; do ffmpeg -nostdin -v error -y -i "$f" -af 'highpass=f=70,equalizer=f=210:t=q:w=0.9:g=1,equalizer=f=3000:t=q:w=1.2:g=2,loudnorm=I=-16:TP=-1.5' -ar 44100 "${f%.mp3}-rifinita.mp3"; done
echo "credito dopo: $(curl -s https://ai-gateway.vercel.sh/v1/credits | python3 -c "import json,sys;print(json.load(sys.stdin)['balance'])") \$"
