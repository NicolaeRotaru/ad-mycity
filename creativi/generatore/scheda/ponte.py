# Il piccolo server che gira sulla scheda vast.ai. Lo avvia l'onstart, prima di tutto il resto.
# Si parla solo attraverso il ponte n8n («AD · Ponte vast.ai»), sempre con POST e un corpo JSON {"dati": ...}.
# Tutti gli indirizzi stanno sotto /<SEGRETO>/: il segreto cambia a ogni noleggio e non è una chiave di nessun servizio.
#   /<S>/carica/<nome>   dati = testo base64 → scrive /work/<nome>
#   /<S>/esegui          lancia `bash /work/avvia.sh` in sottofondo (una volta sola)
#   /<S>/stato           rimanda /work/out/stato.json e la coda del registro
#   /<S>/file/<percorso> rimanda /work/out/<percorso>
# Se nessuno chiama per 40 minuti, il server spegne il contenitore: è la cintura di sicurezza se il contenitore dell'AD
# si perde. La macchina va comunque DISTRUTTA da fuori (vast-genera.mjs lo fa sempre, anche in caso di errore).
import base64, json, os, subprocess, sys, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

S = os.environ["PONTE_SEGRETO"]
W = "/work"
os.makedirs(W + "/out", exist_ok=True)
ultimo = [time.time()]
lanciato = [False]

def guardia():
    while True:
        time.sleep(60)
        if time.time() - ultimo[0] > 40 * 60:
            open(W + "/out/spento-per-silenzio.txt", "w").write(time.ctime())
            os.system("kill -TERM 1")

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
