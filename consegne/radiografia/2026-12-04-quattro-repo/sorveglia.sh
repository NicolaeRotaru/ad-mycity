#!/usr/bin/env bash
# La sorveglianza muta della radiografia delle quattro repo (regola 6 della skill radiografia-sessioni).
# radiografia-sessioni.mjs sorveglia conosce solo le sessioni del sito: questo guarda i rami delle sessioni Q, N, G, M.
# Aspetta in silenzio. Esce 1 quando un ramo delle sessioni cambia (o ne nasce uno), 4 al battito (due ore senza novità).
# Uso: bash sorveglia.sh [secondi tra un giro e l'altro, predefinito 300] [battito in secondi, predefinito 7200]
set -u
GIRO=${1:-300}; BATTITO=${2:-7200}
cd "$(git rev-parse --show-toplevel)" || exit 2
STATO=/tmp/sorveglia-quattro-repo.stato
impronta() {
  git fetch -q origin '+refs/heads/claude/busy-cray-zr9sr5-quattro-*:refs/remotes/origin/claude/busy-cray-zr9sr5-quattro-*' 2>/dev/null
  git for-each-ref --format='%(refname:short) %(objectname)' 'refs/remotes/origin/claude/busy-cray-zr9sr5-quattro-*'
}
[ -f "$STATO" ] || impronta > "$STATO"
inizio=$SECONDS
while sleep "$GIRO"; do
  nuova=$(impronta)
  if [ "$nuova" != "$(cat "$STATO")" ]; then
    diff <(cat "$STATO") <(echo "$nuova") | grep '^>' | sed 's/^> /cambiato: /'
    echo "$nuova" > "$STATO"
    exit 1
  fi
  [ $((SECONDS - inizio)) -ge "$BATTITO" ] && { echo "battito: nessun ramo cambiato in $BATTITO secondi"; exit 4; }
done
