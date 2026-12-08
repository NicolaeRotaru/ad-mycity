# CODA dello script «avvia.sh» che lancia.mjs carica sulla scheda (il ponte lo lancia alla voce «esegui»).
# lancia.mjs scrive in testa PREZZO_ORA (prezzo VERO della scheda noleggiata, disco compreso), TRAFFICO_VERO (dollari), MARGINE_S (MARGINE_GUARDIANO_S, 0), NOLEGGIATA_ALLE (l'ora del noleggio) e LAVORO_ID: mai stime del preventivo.
# Qui: strumenti di base, chiavi dell'istanza (solo per il guardiano), pacco del lavoro, scheda/avvia.sh, scheda/esegui.py.
set -u
export DEBIAN_FRONTEND=noninteractive
OUT=/work/out
LAV=$OUT/lavoro
mkdir -p "$LAV"
echo "inizio $(date -u +%FT%TZ)"
# vast.ai mette CONTAINER_ID e CONTAINER_API_KEY nell'ambiente dell'istanza (docs.vast.ai, «docker environment»): la chiave vale
# SOLO per questa istanza e può soltanto agire su di essa (fermarla o distruggerla). Se il ponte non le ha ereditate, si rileggono dall'ambiente del processo 1.
# I valori non si stampano mai.
for v in CONTAINER_ID CONTAINER_API_KEY; do
  if [ -z "${!v:-}" ]; then
    val="$(tr '\0' '\n' < /proc/1/environ 2>/dev/null | grep "^$v=" | head -1 | cut -d= -f2- || true)"
    [ -n "$val" ] && export "$v=$val"
  fi
done
if [ -z "${CONTAINER_ID:-}" ] && [ -n "${VAST_CONTAINERLABEL:-}" ]; then export CONTAINER_ID="${VAST_CONTAINERLABEL#C.}"; fi
if [ -n "${CONTAINER_ID:-}" ] && [ -n "${CONTAINER_API_KEY:-}" ]; then
  echo "guardiano-sulla-scheda (DELETE diretta su vast.ai, al tetto esatto: lancia.mjs si ferma 0,2 $ prima)" > $OUT/spegnimento.txt
else
  # SPEGNIMENTO_A_MANO=si SOLO perché a distruggere la macchina, da fuori, è lancia.mjs (anche con errore, Ctrl-C o tempo finito)
  export SPEGNIMENTO_A_MANO=si
  echo "a-mano: CONTAINER_ID/CONTAINER_API_KEY assenti; la macchina la distrugge lancia.mjs da fuori" > $OUT/spegnimento.txt
fi
echo "spegnimento: $(cat $OUT/spegnimento.txt)"
# I registri tornano a casa SEMPRE, comunque finisca questo script (avvia.sh che cade, esegui.py che cade, un errore): il 5/12 ComfyUI non è
# partito e comfy.log non è mai arrivato, perché lo script usciva prima della copia. Il trap non cambia il codice d'uscita.
portaACasa() { cp "$LAV/comfy.log" "$LAV/guardiano.log" "$LAV/pip.log" "$OUT/" 2>/dev/null || true; }
trap 'S=$?; portaACasa; exit $S' EXIT
tar xzf /work/pacco.tgz -C "$LAV" || { echo '{"uscita":4,"motivo":"pacco non estratto"}' > $OUT/fine.json; exit 4; }
(cd /work && nohup python3 sonda.py > $OUT/sonda.log 2>&1 &)
cd "$LAV"
# Il guardiano si accende PRIMA di apt e dei download (terzo collaudo, L2): da qui in poi, anche se tutto il resto cade o si pianta,
# a tetto finito (+ MARGINE_S, vedi MARGINE_GUARDIANO_S in lancia.mjs: lancia.mjs si ferma 0,2 $ prima, L5) la scheda si DISTRUGGE. Usa il traffico vero della scheda (TRAFFICO_VERO).
SOLO_GUARDIANO=1 bash scheda/avvia.sh > $OUT/avvia.log 2>&1
A=$?
if [ $A -ne 0 ]; then
  portaACasa
  echo "il guardiano non si è acceso (avvia.sh uscito con $A)"
  echo "{\"uscita\":$A,\"motivo\":\"il guardiano non si è acceso\"}" > $OUT/fine.json
  exit $A
fi
(apt-get update -qq && apt-get install -y -qq git ffmpeg curl gcc libc6-dev > /dev/null) || echo "apt non riuscito: servono git, ffmpeg, curl e gcc (gcc: triton compila al primo uso)"
GUARDIANO_GIA_ACCESO=1 bash scheda/avvia.sh >> $OUT/avvia.log 2>&1
A=$?
if [ $A -ne 0 ]; then
  portaACasa
  echo "avvia.sh uscito con $A"
  echo "{\"uscita\":$A,\"motivo\":\"avvia.sh non è arrivato in fondo\"}" > $OUT/fine.json
  exit $A
fi
python3 scheda/esegui.py --lavoro lavoro.json --comfy /workspace/ComfyUI --prezzo-ora "$PREZZO_ORA" > $OUT/esegui.log 2>&1
U=$?
echo "esegui.py uscito con $U"
portaACasa
echo "{\"uscita\":$U,\"motivo\":\"esegui.py finito\"}" > $OUT/fine.json
