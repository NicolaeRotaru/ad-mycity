#!/bin/bash
# Girato SULLA scheda vast.ai (lo lancia ponte.py). Righe in testa scritte da lancia-foto.mjs: SCADENZA (epoch del guardiano).
# Prepara ComfyUI + Qwen-Image-Edit-2509 fp8 (Apache-2.0) + Lightning 4 passi, poi lancia lavora.py. Nessuna chiave nostra.
set -u
export DEBIAN_FRONTEND=noninteractive
W=/work; OUT=$W/out; COMFY=/workspace/ComfyUI; MOD=/workspace/modelli
mkdir -p $OUT/foto $W/jobs
say() { echo "[$(date +%H:%M:%S)] $*"; }
for v in CONTAINER_ID CONTAINER_API_KEY; do
  if [ -z "${!v:-}" ]; then val="$(tr '\0' '\n' < /proc/1/environ 2>/dev/null | grep "^$v=" | head -1 | cut -d= -f2- || true)"; [ -n "$val" ] && export "$v=$val"; fi
done
if [ -z "${CONTAINER_ID:-}" ] || [ -z "${CONTAINER_API_KEY:-}" ]; then say "MANCANO CONTAINER_ID/CONTAINER_API_KEY: non parto"; echo '{"errore":"niente chiave per spegnersi"}' > $OUT/fine.json; exit 3; fi
# GUARDIANO: a SCADENZA distrugge la scheda con la chiave dell'istanza (200 + success vero), riprova ogni 10 s
cat > $W/guardiano.sh <<'G'
#!/bin/bash
while [ "$(date +%s)" -lt "$SCADENZA" ]; do sleep 5; done
for i in $(seq 1 30); do
  r="$(curl -s -m 30 -X DELETE -H "Authorization: Bearer $CONTAINER_API_KEY" "https://console.vast.ai/api/v0/instances/$CONTAINER_ID/")"
  echo "$(date +%T) guardiano: $r" >> /work/out/guardiano.log
  echo "$r" | grep -q '"success": *true' && exit 0
  sleep 10
done
G
SCADENZA=$SCADENZA setsid nohup bash $W/guardiano.sh > /dev/null 2>&1 < /dev/null &
say "guardiano acceso, scadenza $(date -d @$SCADENZA +%T)"
HF=https://huggingface.co
U_UNET=$HF/Comfy-Org/Qwen-Image-Edit_ComfyUI/resolve/main/split_files/diffusion_models/qwen_image_edit_2509_fp8_e4m3fn.safetensors
U_TXT=$HF/Comfy-Org/Qwen-Image_ComfyUI/resolve/main/split_files/text_encoders/qwen_2.5_vl_7b_fp8_scaled.safetensors
U_VAE=$HF/Comfy-Org/Qwen-Image_ComfyUI/resolve/main/split_files/vae/qwen_image_vae.safetensors
U_LORA=$HF/lightx2v/Qwen-Image-Lightning/resolve/main/Qwen-Image-Edit-2509/Qwen-Image-Edit-2509-Lightning-4steps-V1.0-bf16.safetensors
# controllo veloce che i 4 file esistano, PRIMA di scaricare GB
for u in $U_UNET $U_TXT $U_VAE $U_LORA; do
  c="$(curl -sIL -m 30 -o /dev/null -w '%{http_code}' "$u")"; say "HEAD $c $(basename $u)"
  if [ "$c" != "200" ]; then echo "{\"errore\":\"file non raggiungibile $c: $u\"}" > $OUT/fine.json; exit 4; fi
done
mkdir -p $MOD/diffusion_models $MOD/text_encoders $MOD/vae $MOD/loras
scarica() { # url cartella  (a pezzi paralleli)
  local u="$1" f="$2/$(basename "$1")" n=${3:-6}
  local len; len="$(curl -sIL -m 30 "$u" | tr -d '\r' | awk 'tolower($1)=="content-length:"{l=$2} END{print l}')"
  [ -z "$len" ] && { say "nessuna lunghezza per $u"; return 1; }
  truncate -s "$len" "$f"
  local ps=$(( (len + n - 1) / n )) i
  for i in $(seq 0 $((n-1))); do
    ( set -o pipefail; a=$((i*ps)); b=$((a+ps-1)); [ $b -ge $len ] && b=$((len-1))
      for t in 1 2 3 4; do
        curl -sL --fail -m 1500 -r $a-$b "$u" | dd of="$f" bs=4M seek=$a oflag=seek_bytes conv=notrunc status=none && exit 0
        sleep 2
      done; exit 1 ) &
  done
  wait
  say "scaricato $(basename $f) $(stat -c %s $f)/$len"
  [ "$(stat -c %s "$f")" = "$len" ]
}
( scarica $U_LORA $MOD/loras 2; scarica $U_VAE $MOD/vae 1; scarica $U_TXT $MOD/text_encoders 4; scarica $U_UNET $MOD/diffusion_models 8; echo done > $W/scarichi.fine ) > $OUT/scarichi.log 2>&1 &
# nel frattempo: strumenti e ComfyUI
(apt-get update -qq && apt-get install -y -qq git curl gcc libc6-dev > /dev/null) || say "apt non riuscito"
git clone -q https://github.com/comfyanonymous/ComfyUI $COMFY && git -C $COMFY checkout -q 46cae1dcdc9aa948ab48af9a894005fb48956f70 || { say "git ComfyUI fallito"; echo '{"errore":"git"}' > $OUT/fine.json; exit 5; }
python3 - > $W/vincoli.txt <<'PY'
import importlib
for n in ("torch","torchvision","torchaudio"):
    try: print(f"{n}=={importlib.import_module(n).__version__.split('+')[0]}")
    except ImportError: pass
PY
T0="$(python3 -c 'import torch;print(torch.__version__)')"
grep -viE '^(torch|torchvision|torchaudio)([<>=~ ]|$)' $COMFY/requirements.txt > $W/req.txt
pip install -q --root-user-action=ignore -c $W/vincoli.txt -r $W/req.txt > $OUT/pip.log 2>&1 || { tail -30 $OUT/pip.log; echo '{"errore":"pip"}' > $OUT/fine.json; exit 6; }
T1="$(python3 -c 'import torch;print(torch.__version__)')"
[ "$T0" = "$T1" ] || { say "TORCH CAMBIATO $T0 -> $T1"; echo '{"errore":"torch cambiato"}' > $OUT/fine.json; exit 7; }
python3 -c "import torch;print('torch',torch.__version__,torch.cuda.get_device_name(0),torch.cuda.get_device_properties(0).total_memory//2**20,'MiB')" || exit 8
say "ComfyUI installato"
for d in diffusion_models text_encoders vae loras; do rm -rf $COMFY/models/$d; ln -s $MOD/$d $COMFY/models/$d; done
mkdir -p $COMFY/input; tar xzf $W/pacco.tgz -C $COMFY/input
while [ ! -f $W/scarichi.fine ]; do sleep 3; done
say "download finiti: $(tail -4 $OUT/scarichi.log | tr '\n' ' ')"
for f in $MOD/diffusion_models/qwen_image_edit_2509_fp8_e4m3fn.safetensors $MOD/text_encoders/qwen_2.5_vl_7b_fp8_scaled.safetensors $MOD/vae/qwen_image_vae.safetensors $MOD/loras/Qwen-Image-Edit-2509-Lightning-4steps-V1.0-bf16.safetensors; do
  [ -s "$f" ] || { say "MANCA $f"; echo '{"errore":"modello mancante"}' > $OUT/fine.json; exit 9; }
done
export PYTORCH_CUDA_ALLOC_CONF=expandable_segments:True
cd $COMFY && nohup python3 main.py --listen 127.0.0.1 --port 8188 --disable-auto-launch --disable-smart-memory --disable-cuda-malloc > $OUT/comfy.log 2>&1 &
for i in $(seq 1 300); do curl -sf http://127.0.0.1:8188/system_stats > /dev/null && break; sleep 2; done
curl -sf http://127.0.0.1:8188/system_stats > /dev/null || { say "ComfyUI non parte"; tail -40 $OUT/comfy.log; exit 10; }
say "ComfyUI pronto"
exec python3 $W/lavora.py
