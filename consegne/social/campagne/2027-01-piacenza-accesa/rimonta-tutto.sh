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
# l'inizio del rimontaggio, all'istante (bash confronta anche i decimi di secondo): un pezzo è montato davvero solo se il suo testi.md, l'ultimo file che scrive
# rendi.mjs, è più nuovo di questo segno (quarto ricontrollo, U1: rendi.mjs crea la cartella prima e, se un pezzo fallisce,
# stampa «✗» ed esce lo stesso con 0)
INIZIO="$(mktemp)"
freschi() {  # freschi <cartella di uscita> <righe «x id giorno»>: dà 1 se un pezzo non è stato montato adesso
  local out="$1" manca="" cal id giorno
  while read -r cal id giorno; do
    if [ -n "$id" ] && [ ! "$out/mycity/$giorno/$id/testi.md" -nt "$INIZIO" ]; then manca="$manca $id"; fi
  done <<< "$2"
  if [ -n "$manca" ]; then echo "ERRORE: non montati adesso ($out):$manca"; return 1; fi
}
CONF=$(python3 -c "import json,sys; print('1' if json.load(open(sys.argv[1])).get('confermato') is True else '0')" "$QUI/vetrine.json")
# i pezzi che cambiano con le vetrine: una riga «calendario id giorno» per ognuno. Li segna il generatore con la nota
# «DIPENDE DALLE VETRINE» in testa a da_confermare (terzo ricontrollo, T1: il campo via da solo non basta).
# Con --solo-via si aggiungono i pezzi già messi da parte in output/in-attesa-vetrine/, se stanno in un calendario.
# A vetrine confermate, prima di montare: ogni via coi nomi deve dire le vetrine di vetrine.json (T2), se no si ferma.
DIP=$(python3 - "$QUI/vetrine.json" "$CONF" "${1:-}" "$MC/calendario-campagna-dicembre-2026.json" "$MC/calendario-gennaio-2027.json" \
      "$MC/dicembre-via-se-cresce.json" "$MC/gennaio-riserve.json" <<'PY'
import json, os, sys
vet, conf, modo, cals, ris = json.load(open(sys.argv[1])), sys.argv[2] == '1', sys.argv[3], sys.argv[4:6], sys.argv[6:]
attesi = (vet['accese'], vet['nomi'][:vet['accese']])
dove, righe, male = {}, [], []
for cal in cals + ris:
    for v in json.load(open(cal)):
        if cal in cals:
            dove[v['id']] = (cal, v['giorno'])
        el = v.get('scene', []) + v.get('slide', []) + ([v['storia']] if v.get('storia') else [])
        for x in el:
            via = x.get('via') or {}
            if 'nomi' in via and (via.get('accese'), via['nomi']) != attesi:
                male.append(v['id'])
        if cal in cals and any(str(d).startswith('DIPENDE DALLE VETRINE') for d in v.get('da_confermare') or []):
            righe.append(v['id'])
if conf and male:
    sys.exit('i calendari non dicono le vetrine di vetrine.json (' + ', '.join(sorted(set(male))) + '): rilancia i due generatori')
# le voci devono dire i testi del calendario (quarto ricontrollo, U2): se no il reel uscirebbe con la voce vecchia
vecchie = []
for cal in cals + ris:
    for v in json.load(open(cal)):
        testi = [x.get('voce') or '' for x in v.get('scene', [])]
        if any(testi):
            base = 'voci-riserve' if cal in ris and os.path.isdir(os.path.join('voci-riserve', v['id'])) else 'voci'
            f = os.path.join(base, v['id'], 'durate.json')
            if not os.path.exists(f) or json.load(open(f)).get('testi') != testi:
                vecchie.append(v['id'])
if vecchie:
    sys.exit('le voci non dicono i testi del calendario (' + ', '.join(vecchie) + '): rifai intere quelle voci, con lo stesso strumento del resto del reel')
if modo == '--solo-via' and os.path.isdir('output/in-attesa-vetrine/mycity'):
    for g in sorted(os.listdir('output/in-attesa-vetrine/mycity')):
        for i in sorted(os.listdir('output/in-attesa-vetrine/mycity/' + g)):
            if i in dove and i not in righe:
                righe.append(i)
for i in righe:
    print(dove[i][0], i, dove[i][1])
PY
)
if [ "${1:-}" = "--solo-via" ]; then
  if [ "$CONF" != 1 ]; then echo "vetrine.json non è confermato: prima la risposta di Pane Quotidiano (card #294)"; exit 1; fi
  while read -r cal id giorno; do
    [ -n "$id" ] && node rendi.mjs --calendario "$cal" --id "$id"
  done <<< "$DIP"
  freschi output "$DIP" || exit 1
  echo "pezzi della via rimontati: $(grep -c . <<< "$DIP")"
else
  node rendi.mjs --calendario $MC/calendario-campagna-dicembre-2026.json --da 2026-12-07 --a 2027-01-01 --paralleli "$P"
  for m in mycity sdg; do
    node rendi.mjs --calendario ../../consegne/social/$m/calendario-gennaio-2027.json --da 2027-01-02 --a 2027-01-31 --paralleli "$P"
  done
  # ogni pezzo della campagna di MyCity dev'essere montato adesso (SDG lo rifà un'altra sessione).
  # Con le vetrine non confermate, i pezzi col nome si spostano PRIMA del controllo: anche se un altro pezzo è fallito,
  # quelli non devono restare in output/mycity, cioè nel pacchetto (ricontrollo 5, V1).
  TUTTI=$(DIP_ID="$(awk '{print $2}' <<< "$DIP")" python3 -c "import json,os,sys; via=set(os.environ['DIP_ID'].split()) if sys.argv[1]!='1' else set(); [print('x', v['id'], v['giorno']) for c in sys.argv[2:] for v in json.load(open(c)) if v['id'] not in via]" "$CONF" $MC/calendario-campagna-dicembre-2026.json $MC/calendario-gennaio-2027.json)
  if [ "$CONF" = 1 ]; then freschi output "$TUTTI" || exit 1; fi
  if [ "$CONF" != 1 ]; then
    # non si cancella niente: i pezzi coi nomi delle vetrine si spostano da parte, e un montaggio vecchio prende la data nel nome
    while read -r cal id giorno; do
      [ -z "$id" ] && continue
      SRC="output/mycity/$giorno/$id"; DST="output/in-attesa-vetrine/mycity/$giorno/$id"
      [ -d "$SRC" ] || continue
      mkdir -p "$(dirname "$DST")"
      if [ -d "$DST" ]; then
        # il nome d'archivio dev'essere nuovo: due giri nello stesso secondo infilavano la copia vecchia dentro l'altra
        ARC="$DST-$(TZ=Europe/Rome date +%Y%m%d-%H%M%S)"; K=2
        while [ -e "$ARC" ]; do ARC="$DST-$(TZ=Europe/Rome date +%Y%m%d-%H%M%S)-$K"; K=$((K+1)); done
        mv -T "$DST" "$ARC"
      fi
      mv -T "$SRC" "$DST"
    done <<< "$DIP"
    echo "vetrine non confermate: $(grep -c . <<< "$DIP") pezzi coi nomi della via messi da parte in output/in-attesa-vetrine/; riserve non montate"
    OK=1
    freschi output "$TUTTI" || OK=0
    freschi output/in-attesa-vetrine "$DIP" || OK=0
    [ "$OK" = 1 ] || exit 1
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
  RIGHE=$(python3 -c "import json,sys; d=json.load(open(sys.argv[1])); d=d if isinstance(d,list) else d.get('voci',[]); print(chr(10).join('x '+v['id']+' '+v['giorno'] for v in d))" "$RIS")
  IDS=$(awk '{print $2}' <<< "$RIGHE" | tr '\n' ' ' | sed 's/ *$//')
  if [ -z "$IDS" ]; then echo "nessuna riserva in $RIS"; continue; fi
  for id in $IDS; do
    if [ -d "voci-riserve/$id" ]; then
      [ -d "voci/$id" ] && mv "voci/$id" "$TMP/$id"
      cp -r "voci-riserve/$id" "voci/$id"; SCAMBIATI="$SCAMBIATI $id"
    fi
  done
  node rendi.mjs --calendario "$RIS" --da 2026-12-07 --a 2027-01-31 --out output/riserve
  rimetti
  freschi output/riserve "$RIGHE" || exit 1
done
echo "FINE: i file sono in creativi/studio-social/output/ (riserve in output/riserve/)"
