# Il piccolo server che gira sulla scheda vast.ai. Lo avvia l'onstart, prima di tutto il resto.
# Si parla solo attraverso il ponte n8n («AD · Ponte vast.ai»), sempre con POST e un corpo JSON {"dati": ...}.
# Tutti gli indirizzi stanno sotto /<SEGRETO>/: il segreto cambia a ogni noleggio e non è una chiave di nessun servizio.
#   /<S>/carica/<nome>   dati = testo base64 → scrive /work/<nome>
#   /<S>/esegui          lancia `bash /work/avvia.sh` in sottofondo (una volta sola)
#   /<S>/stato           rimanda /work/out/stato.json e la coda del registro
#   /<S>/file/<percorso> rimanda /work/out/<percorso>
# Se nessuno chiama per 20 minuti (lancia.mjs chiama ogni 30 secondi), il server DISTRUGGE l'istanza con la chiave dell'istanza:
# è la cintura di sicurezza se il contenitore dell'AD si perde (terzo collaudo, L2). Modificato dal ponte provato il 3-4/12: era 40
# minuti e kill -TERM 1, che dentro un contenitore non ferma niente. La macchina va comunque DISTRUTTA da fuori (lancia.mjs).
import base64, json, os, subprocess, sys, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

S = os.environ["PONTE_SEGRETO"]
W = os.environ.get("PONTE_W", "/work")
os.makedirs(W + "/out", exist_ok=True)
ultimo = [time.time()]
lanciato = [False]

SIL = float(os.environ.get("SILENZIO_S", 20 * 60))
json.dump({"silenzio_s": SIL}, open(W + "/out/ponte-avviato.json", "w"))  # dice con quale silenzio parte (le prove lo leggono)

def distruggi():
    # DISTRUGGE l'istanza con la chiave che vast.ai mette da sola nell'istanza (CONTAINER_API_KEY: agisce solo su questa istanza).
    # Una scheda solo ferma paga ancora il disco. Riuscita SOLO con 200 e "success" vero (un 404 NON basta: il ponte gira dentro il contenitore, quindi l'istanza c'è: si riprova, N1); un 200 con success falso
    # si riprova (quarto collaudo, R5). Se non si riesce, si prova kill -TERM 1 (speranza, non garanzia). La chiave non si stampa.
    import urllib.request, urllib.error
    e = dict(os.environ)
    try:
        for r in open("/proc/1/environ", "rb").read().split(b"\0"):
            k, _, v = r.decode(errors="replace").partition("=")
            if k in ("CONTAINER_ID", "CONTAINER_API_KEY") and not e.get(k):
                e[k] = v
    except OSError as x:
        print("ponte: /proc/1/environ non letto:", x, file=sys.stderr, flush=True)
    if e.get("CONTAINER_ID") and e.get("CONTAINER_API_KEY"):
        for _ in range(6):
            try:
                with urllib.request.urlopen(urllib.request.Request(e.get("VAST_API", "https://console.vast.ai/api/v0") + "/instances/" + e["CONTAINER_ID"] + "/", method="DELETE", headers={"Authorization": "Bearer " + e["CONTAINER_API_KEY"]}), timeout=30) as r:
                    corpo = r.read(4000).decode(errors="replace")
                if json.loads(corpo).get("success") is True:
                    return
                print("ponte: vast.ai ha risposto 200 ma success non vero:", corpo[:120], file=sys.stderr, flush=True)
            except urllib.error.HTTPError as x:
                print("ponte: vast.ai ha risposto", x.code, file=sys.stderr, flush=True)
            except (OSError, ValueError, AttributeError) as x:
                print("ponte: distruzione non riuscita:", type(x).__name__, x, file=sys.stderr, flush=True)
            time.sleep(min(10, SIL))
    else:
        print("ponte: mancano CONTAINER_ID o CONTAINER_API_KEY", file=sys.stderr, flush=True)
    os.system("kill -TERM 1")

def guardia():
    while True:
        time.sleep(min(60, max(0.05, SIL / 5)))
        try:  # il filo di guardia non deve morire mai: con il disco pieno la traccia non si scrive, ma la distruzione sì
            if time.time() - ultimo[0] > SIL:
                distruggi()
                try:
                    open(W + "/out/spento-per-silenzio.txt", "w").write(time.ctime())
                except OSError as x:
                    print("ponte: traccia non scritta:", x, file=sys.stderr, flush=True)
                ultimo[0] = time.time()
        except Exception as x:  # noqa: BLE001
            print("ponte: errore nel filo di guardia, riprovo:", type(x).__name__, x, file=sys.stderr, flush=True)

class H(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def manda(self, codice, corpo, tipo="application/json"):
        if isinstance(corpo, (dict, list)):
            corpo = json.dumps(corpo).encode()
        self.send_response(codice)
        self.send_header("Content-Type", tipo)
        self.send_header("Content-Length", str(len(corpo)))
        self.end_headers()
        self.wfile.write(corpo)

    def do_GET(self):
        self.manda(404, {"errore": "solo POST"})

    def do_POST(self):
        p = self.path.split("?")[0]
        if not p.startswith("/" + S + "/") or ".." in p:
            return self.manda(404, {"errore": "no"})
        ultimo[0] = time.time()
        n = int(self.headers.get("Content-Length") or 0)
        try:
            dati = (json.loads(self.rfile.read(n) or b"{}") or {}).get("dati")
        except Exception:
            dati = None
        resto = p[len(S) + 2:]
        if resto.startswith("carica/"):
            nome = resto[len("carica/"):]
            if "/" in nome or not dati:
                return self.manda(400, {"errore": "nome o dati"})
            open(f"{W}/{nome}", "wb").write(base64.b64decode(dati))
            return self.manda(200, {"ok": True, "nome": nome})
        if resto == "esegui":
            if not lanciato[0]:
                lanciato[0] = True
                subprocess.Popen(["bash", "-c", f"cd {W} && bash avvia.sh > {W}/out/registro.txt 2>&1"])
            return self.manda(200, {"ok": True})
        if resto == "stato":
            st = {}
            try:
                st = json.load(open(W + "/out/stato.json"))
            except Exception:
                pass
            try:
                coda = open(W + "/out/registro.txt", errors="replace").read()[-3000:]
            except Exception:
                coda = ""
            return self.manda(200, {"stato": st, "registro": coda, "lanciato": lanciato[0]})
        if resto.startswith("file/"):
            f = f"{W}/out/{resto[len('file/'):]}"
            if not os.path.isfile(f):
                return self.manda(404, {"errore": "manca"})
            return self.manda(200, open(f, "rb").read(), "application/octet-stream")
        return self.manda(404, {"errore": "?"})

threading.Thread(target=guardia, daemon=True).start()
ThreadingHTTPServer(("0.0.0.0", int(sys.argv[1]) if len(sys.argv) > 1 else 8080), H).serve_forever()
