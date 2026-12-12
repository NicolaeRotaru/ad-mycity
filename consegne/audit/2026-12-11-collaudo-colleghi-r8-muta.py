# Ottavo collaudo, lente A: mutazioni del collaudatore (diverse dalle 35 del costruttore). Solo nel worktree W.
# Uso: W=<worktree> python3 consegne/audit/2026-12-11-collaudo-colleghi-r8-muta.py   (ogni mutazione: suite intera + il fuzz da solo; il file torna com era)
import os, subprocess, sys, atexit
W = os.environ["W"]
F = W + "/cervello/colleghi.mjs"
T = f"node {W}/cervello/test/i-senior-chiamano-i-colleghi.test.mjs"
FZ = f"W={W} node {W}/consegne/audit/2026-12-11-collaudo-colleghi-r8-fuzz-da-solo.mjs"
orig = open(F, encoding="utf8").read()
M = [
 ("A1 la riga letta non è segnata come letta (avviso doppio sulla riga che sveglia)", "    lette.add(k);\n", ""),
 ("A2 la parentesi davanti al nome non si toglie", 'const pezzo = corpo.replace(/^[(\\[]+/, "").split(', "const pezzo = corpo.split("),
 ("A3 il collega senza «cosa serve» si sveglia", "if (!cosa) return avvisa(k,", "if (false) return avvisa(k,"),
 ("A4 «chiedo a:» minuscolo non si legge", "CHIEDO\\s+A\\s*(?::|：|\\s[—–])\\s*(.*)$/iu;", "CHIEDO\\s+A\\s*(?::|：|\\s[—–])\\s*(.*)$/u;"),
 ("A5 la zona salta la prima riga sotto", "for (let j = k + 1; j < righe.length; j++) {", "for (let j = k + 2; j < righe.length; j++) {"),
 ("A6 il titoletto in grassetto non chiude la zona (solo avvisi in più)", "|| /^\\*\\*[^*]+\\*\\*:?$/.test(grezza)", ""),
 ("A7 la riga-modello @<collega> apre", "if (/@<collega>/.test(p)) return false;", ""),
 ("A8 lo spazio separa il nome dal lavoro («@x cosa» sveglia)", "[.,;!?)\\]]*\\s*(·|[—–](?=\\s))\\s*(.*)$/i;", "[.,;!?)\\]]*\\s*(·|[—–](?=\\s)|\\s)\\s*(.*)$/i;"),
 ("A9 sotto la riga avvisa solo la forma «@x ·», non ogni nome", "      const nominati = nomiIn(r);\n      const senzaAt", "      const nominati = formeIn(r);\n      const senzaAt"),
 ("A10 nel giro su tutto il testo il numero d'elenco non si toglie", '(?:(?:[-*+•]|\\d+[.)])\\s+)?/, "").trim();', '(?:[-*+•]\\s+)?/, "").trim();'),
]
atexit.register(lambda: open(F, "w", encoding="utf8").write(orig))
rossi = fatte = 0
for nome, a, b in M:
    n = orig.count(a)
    if n != 1: print("??", nome, "pezzo trovato", n, "volte", flush=True); continue
    open(F, "w", encoding="utf8").write(orig.replace(a, b)); fatte += 1
    r = subprocess.run(T, shell=True, capture_output=True, text=True, timeout=900)
    out = r.stdout + r.stderr
    fail = [l for l in out.splitlines() if l.startswith("# fail")]
    rosso = r.returncode != 0 or (fail and fail[0].strip() != "# fail 0")
    fz = subprocess.run(FZ, shell=True, capture_output=True, text=True, timeout=300)
    rossi += bool(rosso)
    print(("ROSSO" if rosso else "VERDE"), nome, "·", (fail[0] if fail else "rc=%d" % r.returncode), "· fuzz da solo:", fz.stdout.strip()[:90], flush=True)
open(F, "w", encoding="utf8").write(orig)
print(f"{rossi} rosse su {fatte}")
