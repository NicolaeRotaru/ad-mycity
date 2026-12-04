#!/usr/bin/env bash
# Rimonta tutti i video e le immagini di «Piacenza resta accesa» dai calendari.
# Fase di dicembre (7/12-1/1, solo MyCity), poi gennaio di MyCity e di SDG, poi le riserve: i post della via di dicembre e di
# gennaio, che escono solo se dal mercoledì prima si è accesa una vetrina nuova (dicembre-via-se-cresce.json, gennaio-riserve.json).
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
# Le riserve si montano a parte, in output/riserve/. Se una riserva ha lo stesso id di un pezzo del calendario e ha una voce sua,
# la voce sta in voci-riserve/<id>: per montarla si scambiano le voci un momento, e si rimettono a posto anche se il montaggio fallisce.
TMP="$(mktemp -d)"
SCAMBIATI=""
rimetti() { for id in $SCAMBIATI; do rm -rf "voci/$id"; [ -d "$TMP/$id" ] && mv "$TMP/$id" "voci/$id"; done; SCAMBIATI=""; }
trap rimetti EXIT
for RIS in ../../consegne/social/mycity/dicembre-via-se-cresce.json ../../consegne/social/mycity/gennaio-riserve.json; do
  IDS=$(python3 -c "import json,sys; d=json.load(open(sys.argv[1])); d=d if isinstance(d,list) else d.get('voci',[]); print(' '.join(v['id'] for v in d))" "$RIS")
  if [ -z "$IDS" ]; then echo "nessuna riserva in $RIS"; continue; fi
  for id in $IDS; do
    if [ -d "voci-riserve/$id" ]; then
      [ -d "voci/$id" ] && mv "voci/$id" "$TMP/$id"
      cp -r "voci-riserve/$id" "voci/$id"; SCAMBIATI="$SCAMBIATI $id"
    fi
  done
  node rendi.mjs --calendario "$RIS" --da 2026-12-07 --a 2027-01-31 --out output/riserve
  rimetti
done
echo "FINE: i file sono in creativi/studio-social/output/ (riserve in output/riserve/)"
