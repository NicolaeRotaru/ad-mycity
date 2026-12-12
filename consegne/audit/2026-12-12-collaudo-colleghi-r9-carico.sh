#!/bin/bash
# Nono collaudo, lente A: la suite dei colleghi sotto carico. Per ogni giro: BRUC processi che occupano la CPU e una
# suite per ogni cartella data, tutte in parallelo. Ripeti la stessa cartella per far girare due suite sulla stessa copia.
# Uso: GIRI=5 BRUC=4 bash consegne/audit/2026-12-12-collaudo-colleghi-r9-carico.sh <uscita> <repo1> [repo2 ...]
OUT="$1"; shift; GIRI="${GIRI:-5}"; BRUC="${BRUC:-4}"; : > "$OUT"
for giro in $(seq 1 "$GIRI"); do
  bruc=""
  for b in $(seq 1 "$BRUC"); do timeout 300 sh -c 'while :; do :; done' & bruc="$bruc $!"; done
  pids=""; c=0
  for R in "$@"; do c=$((c+1)); ( s=$(date +%s); node "$R/cervello/test/i-senior-chiamano-i-colleghi.test.mjs" > "$OUT.g$giro.c$c" 2>&1; echo "giro $giro suite $c ($R) exit $? in $(( $(date +%s) - s )) s" >> "$OUT" ) & pids="$pids $!"; done
  wait $pids
  kill $bruc 2>/dev/null; wait $bruc 2>/dev/null
done
grep -h "# pass\|# fail\|✗" "$OUT".g* | sort | uniq -c >> "$OUT"
