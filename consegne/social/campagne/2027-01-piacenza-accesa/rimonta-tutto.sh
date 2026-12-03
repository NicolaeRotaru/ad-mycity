#!/usr/bin/env bash
# Rimonta tutti i video e le immagini di «Piacenza resta accesa» dai calendari.
# Fase di dicembre (7/12-1/1, solo MyCity), poi gennaio di MyCity e di SDG, poi la riserva del 9/1.
# Le voci sono già nel deposito (creativi/studio-social/voci/ e voci-riserve/): non si rifanno.
# Uso, dalla radice del deposito:  bash consegne/social/campagne/2027-01-piacenza-accesa/rimonta-tutto.sh
# Nei contenitori cloud servono NODE_USE_ENV_PROXY=1 e PLAYWRIGHT_PATH (vedi creativi/studio-social/LEGGIMI.md).
set -euo pipefail
cd "$(dirname "$0")/../../../../creativi/studio-social"
: "${NODE_USE_ENV_PROXY:=1}"; export NODE_USE_ENV_PROXY
P="${PARALLELI:-3}"
node rendi.mjs --calendario ../../consegne/social/mycity/calendario-campagna-dicembre-2026.json --da 2026-12-07 --a 2027-01-01 --paralleli "$P"
for m in mycity sdg; do
  node rendi.mjs --calendario ../../consegne/social/$m/calendario-gennaio-2027.json --da 2027-01-02 --a 2027-01-31 --paralleli "$P"
done
# La riserva (il reel di Pane Quotidiano del 9/1) ha lo stesso id del fornaio:
# per montarla si scambiano le voci un momento, poi si rimettono a posto anche se il montaggio fallisce.
TMP="$(mktemp -d)"
mv voci/mc-2027-01-09-feed "$TMP/voce-fornaio"
rimetti() { rm -rf voci/mc-2027-01-09-feed; mv "$TMP/voce-fornaio" voci/mc-2027-01-09-feed; }
trap rimetti EXIT
cp -r voci-riserve/mc-2027-01-09-feed voci/mc-2027-01-09-feed
node rendi.mjs --calendario ../../consegne/social/mycity/gennaio-riserve.json --da 2027-01-09 --a 2027-01-09 --out output/riserve
echo "FINE: i file sono in creativi/studio-social/output/ (riserva in output/riserve/)"
