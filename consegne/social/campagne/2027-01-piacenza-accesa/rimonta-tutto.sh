#!/usr/bin/env bash
# Rimonta tutti i video e le immagini di «Piacenza resta accesa» dai calendari.
# Fase di dicembre (7/12-1/1, solo MyCity), poi gennaio di MyCity e di SDG, poi le riserve: i post della via di dicembre e di
# gennaio, che escono solo se dal mercoledì prima si è accesa una vetrina nuova (dicembre-via-se-cresce.json, gennaio-riserve.json).
# Le voci sono già nel deposito (creativi/studio-social/voci/ e voci-riserve/): non si rifanno.
# Uso, dalla radice del deposito:  bash consegne/social/campagne/2027-01-piacenza-accesa/rimonta-tutto.sh [--solo-via]
# Nei contenitori cloud servono NODE_USE_ENV_PROXY=1 e PLAYWRIGHT_PATH (vedi creativi/studio-social/LEGGIMI.md).
# Le vetrine accese stanno in vetrine.json. Finché «confermato» è false (Pane Quotidiano non ha ancora risposto, card #294),
# i pezzi che disegnano la via coi nomi si montano ma finiscono in output/in-attesa-vetrine/, fuori dal pacchetto, e le riserve
# non si montano. A vetrine confermate: aggiorna vetrine.json, rilancia i due generatori, rifai INTERE le voci dei reel
# cambiati con lo stesso strumento del resto, poi  bash rimonta-tutto.sh --solo-via  (rimonta solo quei pezzi e le riserve).
set -euo pipefail
QUI="$(cd "$(dirname "$0")" && pwd)"
cd "$QUI/../../../../creativi/studio-social"
: "${NODE_USE_ENV_PROXY:=1}"; export NODE_USE_ENV_PROXY
P="${PARALLELI:-3}"
MC=../../consegne/social/mycity
CONF=$(python3 -c "import json,sys; print('1' if json.load(open(sys.argv[1])).get('confermato') is True else '0')" "$QUI/vetrine.json")
# i pezzi che cambiano con le vetrine: una riga «calendario id giorno» per ognuno (hanno un campo via con i nomi)
DIP=$(python3 - "$MC/calendario-campagna-dicembre-2026.json" "$MC/calendario-gennaio-2027.json" <<'PY'
import json, sys
for cal in sys.argv[1:]:
    for v in json.load(open(cal)):
        el = v.get('scene', []) + v.get('slide', []) + ([v['storia']] if v.get('storia') else [])
        if any((x.get('via') or {}).get('nomi') is not None for x in el):
            print(cal, v['id'], v['giorno'])
PY
)
if [ "${1:-}" = "--solo-via" ]; then
  if [ "$CONF" != 1 ]; then echo "vetrine.json non è confermato: prima la risposta di Pane Quotidiano (card #294)"; exit 1; fi
  while read -r cal id giorno; do
    [ -n "$id" ] && node rendi.mjs --calendario "$cal" --id "$id"
  done <<< "$DIP"
else
  node rendi.mjs --calendario $MC/calendario-campagna-dicembre-2026.json --da 2026-12-07 --a 2027-01-01 --paralleli "$P"
  for m in mycity sdg; do
    node rendi.mjs --calendario ../../consegne/social/$m/calendario-gennaio-2027.json --da 2027-01-02 --a 2027-01-31 --paralleli "$P"
  done
  if [ "$CONF" != 1 ]; then
    # non si cancella niente: i pezzi coi nomi delle vetrine si spostano da parte, e un montaggio vecchio prende la data nel nome
    while read -r cal id giorno; do
      [ -z "$id" ] && continue
      SRC="output/mycity/$giorno/$id"; DST="output/in-attesa-vetrine/mycity/$giorno/$id"
      [ -d "$SRC" ] || continue
      mkdir -p "$(dirname "$DST")"
      [ -d "$DST" ] && mv "$DST" "$DST-$(TZ=Europe/Rome date +%Y%m%d-%H%M%S)"
      mv "$SRC" "$DST"
    done <<< "$DIP"
    echo "vetrine non confermate: $(grep -c . <<< "$DIP") pezzi coi nomi della via messi da parte in output/in-attesa-vetrine/; riserve non montate"
    echo "FINE: i file sono in creativi/studio-social/output/"
    exit 0
  fi
fi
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
