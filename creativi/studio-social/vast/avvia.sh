#!/bin/bash
# Prepara la scheda (librerie e modelli) e lancia lavoro.py. Lo chiama ponte.py alla voce «esegui».
set -e
cd /work
echo "inizio $(date -u +%FT%TZ)"
export DEBIAN_FRONTEND=noninteractive HF_HUB_ENABLE_HF_TRANSFER=1 HF_HOME=/work/hf PIP_NO_CACHE_DIR=1
(apt-get update -qq && apt-get install -y -qq espeak-ng ffmpeg > /dev/null) || echo "apt non riuscito: la voce italiana potrebbe peggiorare"
# torch resta quello dell'immagine (CUDA 12.8): se pip lo cambiasse, scaricherebbe gigabyte e rischierebbe la scheda
TV=$(python3 -c 'import torch;print(torch.__version__.split("+")[0])')
echo "torch $TV"
pip install -q "torch==$TV" "diffusers>=0.35.1" "transformers>=4.51,<5" accelerate peft sentencepiece protobuf ftfy hf_transfer \
  "huggingface_hub>=0.34" imageio imageio-ffmpeg "kokoro>=0.9.4" soundfile pillow
echo "librerie pronte $(date -u +%FT%TZ)"
python3 lavoro.py || { echo "LAVORO FALLITO $(date -u +%FT%TZ)"; exit 1; }
echo "fine $(date -u +%FT%TZ)"
