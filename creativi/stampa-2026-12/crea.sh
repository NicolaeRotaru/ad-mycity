#!/usr/bin/env bash
# Rifà TUTTO: sorgenti HTML, PDF, anteprime PNG, e le prove (QR decodificati, misure, caratteri).
set -e
cd "$(dirname "$0")/.."   # creativi/
[ -d node_modules/opentype.js ] || npm install --no-save opentype.js
node stampa-2026-12/genera.mjs
node stampa-2026-12/prova-qr.mjs
