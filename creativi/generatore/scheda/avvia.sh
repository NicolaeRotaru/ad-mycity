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
# Per le prove: COMFY_ATTESA_S e COMFY_PASSO_S regolano l'attesa di ComfyUI; SOLO_GUARDIANO=1 esce dopo aver acceso il guardiano; ACCESO_ALLE, NOLEGGIATA_ALLE, MARGINE_S, RIPROVA_S, VAST_API li regolano.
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

# --- torch NON deve cambiare alle nostre spalle ---------------------------------------------------------------------------------
# torch è già nell'immagine della scheda (CUDA giusta per la RTX 5090). I requirements di ComfyUI e dei nodi (kornia, spandrel, torchsde…)
# possono far installare a pip un torch più nuovo, con una CUDA che la scheda non supporta: ComfyUI poi muore all'avvio (5/12, primo lancio vero).
# Quindi OGNI pip install passa da `pipc`, con un file di vincoli che fissa torch (e torchvision/torchaudio se ci sono) alla versione
# dell'immagine; se un requirements chiede un altro torch, pip si ferma con un conflitto invece di cambiarlo. Tutto l'output di pip va in pip.log.
VINCOLI="$LAVORO/vincoli-torch.txt"
PIPLOG="$LAVORO/pip.log"
python3 - > "$VINCOLI" <<'PY'
import importlib
for n in ("torch", "torchvision", "torchaudio"):
    try:
        v = importlib.import_module(n).__version__
    except ImportError:
        continue
    print(f"{n}=={str(v).split('+')[0]}")
PY
if ! grep -q '^torch==' "$VINCOLI"; then
  grosso "❌ torch NON è importabile in questa immagine: ComfyUI non potrebbe partire." "Guarda pip.log e l'immagine usata."
  exit 6
fi
torch_versione() { python3 -c "import torch; print(torch.__version__)"; }
TORCH_PRIMA="$(torch_versione)"
echo "torch nell'immagine: $TORCH_PRIMA (vincoli: $(tr '\n' ' ' < "$VINCOLI"))"
pipc() {
  if ! pip install -q --root-user-action=ignore -c "$VINCOLI" "$@" >> "$PIPLOG" 2>&1; then
    echo "❌ pip install $* è fallito. Ultime righe di pip.log:" >&2
    tail -40 "$PIPLOG" >&2
    return 1
  fi
}

# i requirements non contengono torch (è già nell'immagine); il file di vincoli lo tiene fermo comunque
grep -viE '^(torch|torchvision|torchaudio)([<>=~ ]|$)' "$COMFY/requirements.txt" > /tmp/req-comfy.txt
pipc -r /tmp/req-comfy.txt
if [ -f "$COMFY/custom_nodes/ComfyUI-Frame-Interpolation/requirements-no-cupy.txt" ]; then
  pipc -r "$COMFY/custom_nodes/ComfyUI-Frame-Interpolation/requirements-no-cupy.txt"
fi
if [ -f "$COMFY/custom_nodes/seedvr2_videoupscaler/requirements.txt" ]; then
  grep -viE '^(torch|torchvision|torchaudio)([<>=~ ]|$)' "$COMFY/custom_nodes/seedvr2_videoupscaler/requirements.txt" > /tmp/req-seedvr2.txt
  pipc -r /tmp/req-seedvr2.txt
fi
pipc "opencv-python-headless>=4.8,<5" numpy  # la 5.x non ha più il rilevatore dei volti Haar

TORCH_DOPO="$(torch_versione)"
if [ "$TORCH_PRIMA" != "$TORCH_DOPO" ]; then
  grosso "❌ TORCH È CAMBIATO durante l'installazione: era $TORCH_PRIMA, ora $TORCH_DOPO." "Una CUDA diversa da quella dell'immagine può non andare sulla scheda: non avvio ComfyUI. Guarda pip.log."
  exit 5
fi

# una riga sola su cosa vede la scheda: python, torch, CUDA, nome della GPU (se manca la GPU, ComfyUI non potrebbe lavorare)
python3 -c "import sys, torch; ok = torch.cuda.is_available(); print('ambiente: python', sys.version.split()[0], '· torch', torch.__version__, '· CUDA di torch', torch.version.cuda, '· GPU', torch.cuda.get_device_name(0) if ok else 'NESSUNA (torch non vede la scheda)'); sys.exit(0 if ok else 7)" || { grosso "❌ torch non vede nessuna GPU: ComfyUI non può lavorare."; exit 7; }

# triton (lo usa comfy_kitchen, dentro ComfyUI) al primo uso compila un pezzetto in C per la GPU: serve un compilatore.
# L'immagine «runtime» non ce l'ha. 5/12/2026, terzo lancio: ComfyUI morto in 3 s con «Failed to find C compiler».
# lancio.sh installa gcc con apt; qui si prova lo stesso passo che fa ComfyUI, in pochi secondi, PRIMA di avviarlo.
if python3 -c "import triton" 2> /dev/null; then
  # triton collega con -lcuda: al compilatore serve libcuda.so (senza numero). Se il contenitore ha solo libcuda.so.1,
  # si crea il collegamento ACCANTO a libcuda.so.1 (sulla scheda siamo root): così vale per ComfyUI e per esegui.py.
  # Se quella cartella non si può scrivere, il collegamento va in una cartella nostra e lo si dice a triton con TRITON_LIBCUDA_PATH.
  LIBCUDA1="$({ ldconfig -p 2> /dev/null || true; } | awk '/libcuda\.so\.1 /{print $NF; exit}')"
  if [ -z "${TRITON_LIBCUDA_PATH:-}" ] && [ -n "$LIBCUDA1" ] && [ ! -e "$(dirname "$LIBCUDA1")/libcuda.so" ]; then
    if ln -s "$LIBCUDA1" "$(dirname "$LIBCUDA1")/libcuda.so" 2> /dev/null; then
      echo "libcuda.so mancava: collegamento creato accanto a $LIBCUDA1"
    elif mkdir -p "$LAVORO/libcuda" && ln -sf "$LIBCUDA1" "$LAVORO/libcuda/libcuda.so"; then
      export TRITON_LIBCUDA_PATH="$LAVORO/libcuda"
      echo "libcuda.so mancava e la cartella di $LIBCUDA1 non si scrive: collegamento in $LAVORO/libcuda"
    fi
  fi
  if ! TRITON_ERR="$(python3 -c "from triton.runtime import driver; driver.active.get_benchmarker()" 2>&1)"; then
    # gcc scrive il suo errore («cannot find -lcuda», «Python.h: No such file») PRIMA del traceback di triton, lungo una
    # trentina di righe: la coda da sola non dice il perché. Si riportano le righe d'errore, poi le ultime 3.
    grosso "❌ triton non riesce a compilare il suo pezzetto per la GPU: ComfyUI morirebbe subito." "compilatore che triton userebbe: ${CC:-$(command -v gcc || command -v clang || echo 'NESSUNO (gcc non è installato: guarda la riga di apt in registro.txt)')}. Righe d'errore, poi la fine:"
    { printf '%s\n' "$TRITON_ERR" | grep -E -i 'error|fatal|cannot find|no such file|undefined reference' | grep -v -E '^\s*(File |raise |\^)' | tail -n 20 || true; } >&2
    printf '%s\n' "$TRITON_ERR" | tail -n 3 >&2
    exit 8
  fi
  echo "triton compila: ok"
fi

mkdir -p "$COMFY/input" "$COMFY/output"
cd "$COMFY"
# --disable-smart-memory: ComfyUI svuota la scheda video da ogni modello prima di caricare il successivo.
# Con torch 2.7 usa la gestione della memoria «vecchia» (DynamicVRAM vuole torch 2.8) e lasciava caricati pezzi del modello
# precedente: 5/12, quarto lancio (32 GB) OutOfMemory alla prima immagine con il lettore del testo ancora caricato; quinto
# lancio (48 GB) immagini fatte, poi OutOfMemory nella clip con 8-12 GB della prima metà di Wan ancora caricati.
# --disable-cuda-malloc + expandable_segments: il gestore di memoria di serie di ComfyUI (cudaMallocAsync) con torch 2.7.1
# tiene prenotata tutta la scheda e se una richiesta fallisce non riprova: al quinto lancio l'errore è arrivato con 12,7 GB
# usati su 48 prenotati. Quello di torch, con i segmenti espandibili, ridà la memoria che non serve (collaudo del 5/12).
export PYTORCH_CUDA_ALLOC_CONF="${PYTORCH_CUDA_ALLOC_CONF:-expandable_segments:True}"
nohup python3 main.py --listen 127.0.0.1 --port "$PORTA" --disable-auto-launch ${COMFY_OPZIONI---disable-smart-memory --disable-cuda-malloc} > "$LAVORO/comfy.log" 2>&1 &
COMFY_PID=$!
# Un ComfyUI MORTO non si aspetta: appena il processo non c'è più si stampa la coda del suo registro (finisce in avvia.log, che torna a casa)
# e si esce. Uno VIVO ma lento (carica nodi e modelli) si aspetta fino a COMFY_ATTESA_S secondi (di serie 600), con una riga ogni 30.
ATTESA="${COMFY_ATTESA_S:-600}"
for i in $(seq 1 "$ATTESA"); do
  if curl -sf "http://127.0.0.1:$PORTA/system_stats" > /dev/null; then echo "ComfyUI pronto dopo ${i}s"; exit 0; fi
  if ! kill -0 "$COMFY_PID" 2>/dev/null; then
    echo "❌ ComfyUI è MORTO dopo ${i}s. Ultime 80 righe di comfy.log:" >&2
    tail -80 "$LAVORO/comfy.log" >&2
    exit 1
  fi
  if [ $(( i % 30 )) -eq 0 ]; then echo "ComfyUI è vivo ma non risponde ancora dopo ${i}s: aspetto (fino a ${ATTESA}s)"; fi
  sleep "${COMFY_PASSO_S:-1}"
done
echo "❌ ComfyUI vivo ma non risponde dopo ${ATTESA}s. Ultime 80 righe di comfy.log:" >&2
tail -80 "$LAVORO/comfy.log" >&2
exit 1
