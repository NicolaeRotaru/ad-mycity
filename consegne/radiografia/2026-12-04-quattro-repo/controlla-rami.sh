#!/usr/bin/env bash
# La guardia dei rami della radiografia delle quattro repo (regia B, 4/12/2026 13:25).
# Per ogni ramo claude/busy-cray-zr9sr5-quattro-<id>: ① il ramo cambia solo referti/<ID>.json rispetto alla sua
# partenza (sessioni.json); ② valida.mjs sul referto spinto (con --finale se lo passi); ③ conta le forme di dati
# personali o di chiavi rimaste in chiaro (email, IBAN, cellulare, chiavi note): stampa solo il numero, mai il testo.
# Uso: bash controlla-rami.sh [--finale]   · Uscita: 0 tutto verde · 1 almeno un rosso. Sola lettura sul deposito.
set -u
FINALE=${1:-}
cd "$(git rev-parse --show-toplevel)" || exit 2
C=consegne/radiografia/2026-12-04-quattro-repo
SP=$(mktemp -d); mkdir -p "$SP/referti"; ln -s "$PWD/$C/lotti" "$SP/lotti"
git fetch -q origin '+refs/heads/claude/busy-cray-zr9sr5-quattro-*:refs/remotes/origin/claude/busy-cray-zr9sr5-quattro-*'
rosso=0
for r in $(git for-each-ref --format='%(refname:short)' 'refs/remotes/origin/claude/busy-cray-zr9sr5-quattro-*'); do
  s=${r##*-}; S=$(node -e "const s=require('./$C/sessioni.json').sessioni; console.log(Object.keys(s).find(k=>k.toLowerCase()==='$s')||'')")
  [ -z "$S" ] && { echo "⚪ $r: non è in sessioni.json (il controllore finale o un ramo estraneo)"; continue; }
  base=$(node -e "console.log(require('./$C/sessioni.json').sessioni['$S'].partenza)")
  altro=$(git diff --name-only "$base" "$r" | grep -v "^$C/referti/$S.json$")
  [ -n "$altro" ] && { echo "🟥 $S tocca altri file: $altro"; rosso=1; }
  if ! git show "$r:$C/referti/$S.json" > "$SP/referti/$S.json" 2>"$SP/err"; then echo "⚪ $S: referto non ancora spinto ($(head -c 120 "$SP/err"))"; continue; fi
  esito=$(node "$C/valida.mjs" "$SP/referti/$S.json" $FINALE 2>&1); cod=$?
  echo "[$(git rev-parse --short "$r")] $(echo "$esito" | tr '\n' ' ')"; [ $cod -ne 0 ] && rosso=1
  n=$(grep -oEi '[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|IT[0-9]{2}[A-Z][0-9]{10}[0-9A-Z]{12}|(\+39|0039)?[ ]?3[0-9]{2}[ ]?[0-9]{6,7}|sk_(live|test)_[A-Za-z0-9]{8,}|eyJ[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{20,}|re_[A-Za-z0-9]{20,}|phx_[A-Za-z0-9]{10,}' "$SP/referti/$S.json" | grep -viE '@(example|anthropic)\.|noreply@|FINTO' | wc -l)
  [ "$n" -gt 0 ] && echo "🟠 $S: $n forme da guardare a mano (email, IBAN, cellulare o chiave)"
done
exit $rosso
