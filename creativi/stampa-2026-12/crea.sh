#!/usr/bin/env bash
# Rifà TUTTO: sorgenti HTML, PDF, anteprime PNG, e le prove (QR decodificati, misure, caratteri).
set -e
cd "$(dirname "$0")/.."   # creativi/
for m in opentype.js jsqr pngjs; do [ -d node_modules/$m ] || npm install --no-save opentype.js jsqr pngjs; done
node stampa-2026-12/genera.mjs
node stampa-2026-12/prova-qr.mjs
