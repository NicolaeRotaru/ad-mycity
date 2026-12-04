#!/usr/bin/env bash
# Rifà TUTTO: sorgenti HTML, PDF, anteprime PNG, e le prove (QR decodificati, misure, caratteri).
set -e
cd "$(dirname "$0")/.."   # creativi/
for m in opentype.js jsqr pngjs pdf-lib @fontsource/inter; do [ -d node_modules/$m ] || npm install --no-save opentype.js jsqr pngjs pdf-lib @fontsource/inter; done
node stampa-2026-12/genera.mjs
node stampa-2026-12/prova-qr.mjs
# Solo se le prove sono verdi (set -e): i PDF finali vanno nella cartella tenuta nel deposito,
# perché output/ è esclusa da git e sparisce col contenitore.
mkdir -p stampa-2026-12/pdf-per-tipografia && cp stampa-2026-12/output/*.pdf stampa-2026-12/pdf-per-tipografia/
