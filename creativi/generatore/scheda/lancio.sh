# CODA dello script «avvia.sh» che lancia.mjs carica sulla scheda (il ponte lo lancia alla voce «esegui»).
# lancia.mjs scrive in testa le righe `export PREZZO_ORA=<prezzo VERO della scheda noleggiata>` e `export LAVORO_ID=<id>`: mai una stima.
# Qui: strumenti di base, chiavi dell'istanza (solo per il guardiano), pacco del lavoro, scheda/avvia.sh, scheda/esegui.py.
set -u
export DEBIAN_FRONTEND=noninteractive
OUT=/work/out
LAV=$OUT/lavoro
mkdir -p "$LAV"
echo "inizio $(date -u +%FT%TZ)"
# vast.ai mette CONTAINER_ID e CONTAINER_API_KEY nell'ambiente dell'istanza (docs.vast.ai, «docker environment»): la chiave vale
# SOLO per questa istanza e può soltanto fermarla. Se il ponte non le ha ereditate, si rileggono dall'ambiente del processo 1.
# I valori non si stampano mai.
for v in CONTAINER_ID CONTAINER_API_KEY; do
  if [ -z "${!v:-}" ]; then
    val="$(tr '\0' '\n' < /proc/1/environ 2>/dev/null | grep "^$v=" | head -1 | cut -d= -f2- || true)"
    [ -n "$val" ] && export "$v=$val"
  fi
done
if [ -z "${CONTAINER_ID:-}" ] && [ -n "${VAST_CONTAINERLABEL:-}" ]; then export CONTAINER_ID="${VAST_CONTAINERLABEL#C.}"; fi
if [ -n "${CONTAINER_ID:-}" ] && [ -n "${CONTAINER_API_KEY:-}" ]; then
  echo "guardiano-sulla-scheda (vastai stop instance)" > $OUT/spegnimento.txt
else
  # SPEGNIMENTO_A_MANO=si SOLO perché a distruggere la macchina, da fuori, è lancia.mjs (anche con errore, Ctrl-C o tempo finito)
  export SPEGNIMENTO_A_MANO=si
  echo "a-mano: CONTAINER_ID/CONTAINER_API_KEY assenti; la macchina la distrugge lancia.mjs da fuori" > $OUT/spegnimento.txt
fi
echo "spegnimento: $(cat $OUT/spegnimento.txt)"
(apt-get update -qq && apt-get install -y -qq git ffmpeg curl > /dev/null) || echo "apt non riuscito: servono git, ffmpeg e curl"
tar xzf /work/pacco.tgz -C "$LAV" || { echo '{"uscita":4,"motivo":"pacco non estratto"}' > $OUT/fine.json; exit 4; }
(cd /work && nohup python3 sonda.py > $OUT/sonda.log 2>&1 &)
cd "$LAV"
bash scheda/avvia.sh > $OUT/avvia.log 2>&1
A=$?
if [ $A -ne 0 ]; then
  echo "avvia.sh uscito con $A"
  echo "{\"uscita\":$A,\"motivo\":\"avvia.sh non è arrivato in fondo\"}" > $OUT/fine.json
  exit $A
fi
python3 scheda/esegui.py --lavoro lavoro.json --comfy /workspace/ComfyUI --prezzo-ora "$PREZZO_ORA" > $OUT/esegui.log 2>&1
U=$?
echo "esegui.py uscito con $U"
echo "{\"uscita\":$U,\"motivo\":\"esegui.py finito\"}" > $OUT/fine.json
cp "$LAV/comfy.log" "$LAV/guardiano.log" "$OUT/" 2>/dev/null || true
