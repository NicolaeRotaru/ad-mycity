#!/bin/bash
# Collaudo AR-1521 — la suite sotto strace, tre copie in parallelo per giro, insieme alle suite che toccano
# gli stessi file e a uno scrittore che riscrive i quattro file della madre ogni 10 ms. Tre giri.
# Uso (dalla radice della copia): bash consegne/audit/2026-12-12-collaudo-guardia-scritture-disturbo.sh
set -u
QUI=$(cd "$(dirname "$0")" && pwd)
OUT=$(mktemp -d)
node "$QUI/2026-12-12-collaudo-guardia-scritture-scrittore.mjs" & SCR=$!
for giro in 1 2 3; do
  pids=()
  for k in 1 2 3; do
    strace -f -qq -e trace=openat,rename,renameat2,unlink,unlinkat,truncate -o "$OUT/strace-$giro-$k.txt" node cervello/test/i-senior-chiamano-i-colleghi.test.mjs > "$OUT/$giro-$k.out" 2>&1 &
    pids+=($!)
  done
  for t in intento-turno cancello-stop memoria-guardia sorvegliante cancelli-ciechi-cancello-stop; do
    node --test --test-reporter=dot "cervello/test/$t.test.mjs" > "$OUT/$giro-$t.out" 2>&1 &
  done
  for p in "${pids[@]}"; do wait "$p"; done
  wait $(jobs -p | grep -v "^$SCR$") 2>/dev/null
  for k in 1 2 3; do
    echo "giro $giro copia $k: $(grep -E '^# (pass|fail)' "$OUT/$giro-$k.out" | tr '\n' ' ') scritture vere sui file della madre: $(grep -E '_tmp_(intento-turno|stop-ancora|sorvegliante-battito|consegna-contesto)' "$OUT/strace-$giro-$k.txt" | grep -E 'O_WRONLY|O_RDWR|O_CREAT|O_TRUNC|rename|unlink|truncate' | grep -vc ENOENT)"
    grep "✗" "$OUT/$giro-$k.out" | head -3
  done
done
kill "$SCR"
rm -f cervello/_tmp_intento-turno.json cervello/_tmp_stop-ancora.json cervello/_tmp_sorvegliante-battito.json cervello/_tmp_consegna-contesto.json
echo "uscite in $OUT"
