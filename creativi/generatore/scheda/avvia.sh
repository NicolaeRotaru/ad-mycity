#!/usr/bin/env bash
# Prepara la scheda noleggiata per il generatore: ComfyUI e due pacchetti di nodi alle versioni fissate, poi avvia ComfyUI.
# Si lancia sulla scheda, dalla cartella del lavoro (quella con lavoro.json). Non contiene chiavi e non ne chiede:
# i modelli sono pubblici e si scaricano dentro esegui.py, che misura i GB e i secondi.
# Le versioni fissate stanno in lavoro.json (campo programmi), scritte da lib/modelli.mjs.
#
# PRIMA di installare qualsiasi cosa accende il GUARDIANO: un processo a parte (esegui.py --guardiano) che, quando i minuti
# pagati dal tetto sono finiti (più MARGINE_S, che scrive lancia.mjs: MARGINE_GUARDIANO_S, di serie 0), DISTRUGGE la scheda con una DELETE diretta su vast.ai (la stessa del ponte; una scheda solo ferma paga ancora il disco), qualunque cosa succeda a
# esegui.py. Senza la possibilità di distruggere (mancano CONTAINER_ID o CONTAINER_API_KEY, che vast.ai mette nell'ambiente
# dell'istanza) NON PARTE (uscita 3): il tetto varrebbe solo se qualcuno spegne la scheda a mano.
# Si lancia così:   PREZZO_ORA=0.45 bash scheda/avvia.sh      (il prezzo vero all'ora della scheda noleggiata)
# Solo per chi sa di spegnere a mano e lo dice:  SPEGNIMENTO_A_MANO=si
# Per le prove: SOLO_GUARDIANO=1 esce dopo aver acceso il guardiano; ACCESO_ALLE, NOLEGGIATA_ALLE, MARGINE_S, RIPROVA_S, VAST_API li regolano.
set -euo pipefail
QUI="$(cd "$(dirname "$0")" && pwd)"
LAVORO="${LAVORO:-$(pwd)}"
COMFY="${COMFY:-/workspace/ComfyUI}"
PORTA="${PORTA:-8188}"

grosso() { printf '\n%s\n' "################################################################" >&2; printf '%s\n' "$@" >&2; printf '%s\n\n' "################################################################" >&2; }

PREZZO_ORA="${PREZZO_ORA:-${1:-}}"
if [ -z "$PREZZO_ORA" ]; then
  grosso "❌ MANCA IL PREZZO ALL'ORA DELLA SCHEDA." "Lancia:  PREZZO_ORA=<dollari all'ora, quello vero> bash scheda/avvia.sh" "Senza il prezzo il guardiano non sa quando spegnere."
  exit 2
fi
# il guardiano non usa il programma `vastai` (quarto collaudo, R1: senza -y chiede conferma e «Aborted.» esce 0): basta la chiave dell'istanza
if [ -z "${CONTAINER_ID:-}" ] || [ -z "${CONTAINER_API_KEY:-}" ]; then
  if [ "${SPEGNIMENTO_A_MANO:-}" != "si" ]; then
    grosso "❌ LA SCHEDA NON SI PUÒ SPEGNERE DA SOLA: mancano CONTAINER_ID o CONTAINER_API_KEY." \
           "Non parto: il tetto varrebbe solo se qualcuno la spegne a mano." \
           "Per spegnerla a mano, dal tuo computer:  vastai destroy instance <ID dell'istanza> -y" \
           "Se vuoi partire lo stesso, e ti impegni a spegnerla tu:  SPEGNIMENTO_A_MANO=si PREZZO_ORA=$PREZZO_ORA bash scheda/avvia.sh"
    exit 3
  fi
  grosso "⚠️  SPEGNIMENTO A MANO: nessuno spegne questa scheda al posto tuo." "Quando hai finito:  vastai destroy instance <ID dell'istanza> -y"
fi
# la scheda costa da quando è accesa, non da quando parte questo script: si parte dall'avvio del contenitore (PID 1)
DA_QUANTO="$(ps -o etimes= -p 1 2>/dev/null | tr -d ' ' || true)"
ACCESO_ALLE="${ACCESO_ALLE:-$(( $(date +%s) - ${DA_QUANTO:-0} ))}"
# la scheda costa dal NOLEGGIO, prima che il contenitore parta (immagine da scaricare): lancia.mjs scrive l'ora del noleggio e il guardiano conta
# dalla più vecchia delle due, così scatta DOPO il programma anche con l'accensione lenta (quarto collaudo, R2). Un'ora nel futuro o di oltre 2 ore fa non è credibile: si ignora.
if [ -n "${NOLEGGIATA_ALLE:-}" ] && [ "$NOLEGGIATA_ALLE" -le "$(date +%s)" ] 2>/dev/null && [ "$NOLEGGIATA_ALLE" -gt "$(( $(date +%s) - 7200 ))" ] 2>/dev/null && [ "$NOLEGGIATA_ALLE" -lt "$ACCESO_ALLE" ]; then
  ACCESO_ALLE="$NOLEGGIATA_ALLE"
fi
echo "$ACCESO_ALLE" > "$LAVORO/acceso-alle"
if [ "${GUARDIANO_GIA_ACCESO:-}" = "1" ] && [ -f "$LAVORO/guardiano.json" ]; then
  : # già acceso da una prima chiamata con SOLO_GUARDIANO=1 (lancio.sh lo accende prima di apt e dei download): non se ne accende un secondo
else
rm -f "$LAVORO/guardiano.json"
setsid nohup python3 "$QUI/esegui.py" --guardiano --lavoro "$LAVORO/lavoro.json" --prezzo-ora "$PREZZO_ORA" --acceso-alle "$ACCESO_ALLE" \
  --margine-s "${MARGINE_S:-0}" --riprova-s "${RIPROVA_S:-20}" > "$LAVORO/guardiano.log" 2>&1 < /dev/null &
for i in $(seq 1 50); do
  [ -f "$LAVORO/guardiano.json" ] && break
  sleep 0.1
done
fi
if [ ! -f "$LAVORO/guardiano.json" ]; then
  grosso "❌ IL GUARDIANO NON SI È ACCESO: guarda $LAVORO/guardiano.log" "Non parto."
  exit 3
fi
echo "guardiano acceso: $(cat "$LAVORO/guardiano.json")"
[ "${SOLO_GUARDIANO:-}" = "1" ] && exit 0

leggi() { python3 -c "import json,sys; print(json.load(open('$LAVORO/lavoro.json'))['programmi']['$1']['$2'])"; }

prendi() { # prendi <repo> <commit> <cartella>
  if [ ! -d "$3/.git" ]; then git clone -q "$1" "$3"; fi
  git -C "$3" fetch -q origin "$2" 2>/dev/null || git -C "$3" fetch -q origin
  git -C "$3" checkout -q "$2"
}

prendi "$(leggi comfyui repo)" "$(leggi comfyui commit)" "$COMFY"
prendi "$(leggi interpolazione repo)" "$(leggi interpolazione commit)" "$COMFY/custom_nodes/ComfyUI-Frame-Interpolation"
prendi "$(leggi seedvr2 repo)" "$(leggi seedvr2 commit)" "$COMFY/custom_nodes/seedvr2_videoupscaler"

# torch è già nell'immagine della scheda: non si reinstalla (costerebbe minuti e GB)
grep -viE '^(torch|torchvision|torchaudio)([<>=~ ]|$)' "$COMFY/requirements.txt" > /tmp/req-comfy.txt
pip install -q -r /tmp/req-comfy.txt
if [ -f "$COMFY/custom_nodes/ComfyUI-Frame-Interpolation/requirements-no-cupy.txt" ]; then
  pip install -q -r "$COMFY/custom_nodes/ComfyUI-Frame-Interpolation/requirements-no-cupy.txt"
fi
if [ -f "$COMFY/custom_nodes/seedvr2_videoupscaler/requirements.txt" ]; then
  grep -viE '^(torch|torchvision|torchaudio)([<>=~ ]|$)' "$COMFY/custom_nodes/seedvr2_videoupscaler/requirements.txt" > /tmp/req-seedvr2.txt
  pip install -q -r /tmp/req-seedvr2.txt
fi
pip install -q "opencv-python-headless>=4.8,<5" numpy  # la 5.x non ha più il rilevatore dei volti Haar

mkdir -p "$COMFY/input" "$COMFY/output"
cd "$COMFY"
nohup python3 main.py --listen 127.0.0.1 --port "$PORTA" --disable-auto-launch > "$LAVORO/comfy.log" 2>&1 &
for i in $(seq 1 120); do
  if curl -sf "http://127.0.0.1:$PORTA/system_stats" > /dev/null; then echo "ComfyUI pronto dopo ${i}s"; exit 0; fi
  sleep 1
done
echo "ComfyUI non risponde dopo 120 s: guarda $LAVORO/comfy.log" >&2
exit 1
