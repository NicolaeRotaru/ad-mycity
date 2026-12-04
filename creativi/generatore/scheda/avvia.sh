#!/usr/bin/env bash
# Prepara la scheda noleggiata per il generatore: ComfyUI e due pacchetti di nodi alle versioni fissate, poi avvia ComfyUI.
# Si lancia sulla scheda, dalla cartella del lavoro (quella con lavoro.json). Non contiene chiavi e non ne chiede:
# i modelli sono pubblici e si scaricano dentro esegui.py, che misura i GB e i secondi.
# Le versioni fissate stanno in lavoro.json (campo programmi), scritte da lib/modelli.mjs.
set -euo pipefail
QUI="$(cd "$(dirname "$0")" && pwd)"
LAVORO="${LAVORO:-$(pwd)}"
COMFY="${COMFY:-/workspace/ComfyUI}"
PORTA="${PORTA:-8188}"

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
