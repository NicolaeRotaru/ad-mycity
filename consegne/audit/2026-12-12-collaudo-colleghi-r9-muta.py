# Nono collaudo, lente A: mutazioni del collaudatore (diverse dalle 49 del costruttore) + le due del fuzz + la riparazione provata.
# Uso: python3 consegne/audit/2026-12-12-collaudo-colleghi-r9-muta.py <copia del repo> [sigle...]   Gira SOLO su una copia separata; il file torna com'era.
import subprocess, sys, atexit
W = sys.argv[1]; solo = set(sys.argv[2:])
import os; S = os.path.dirname(os.path.abspath(__file__))
F = W + "/cervello/colleghi.mjs"
T = "node " + W + "/cervello/test/i-senior-chiamano-i-colleghi.test.mjs"
FZ = f"W={W} node {S}/2026-12-12-collaudo-colleghi-r9-fuzz-da-solo.mjs"
UC = f"W={W} node {S}/2026-12-12-collaudo-colleghi-r9-uccidi.mjs"
orig = open(F, encoding="utf8").read()
M = [
 ("Z1 la zona salta la prima riga sotto «CHIEDO A»", "for (let j = k + 1; j < righe.length; j++) {", "for (let j = k + 2; j < righe.length; j++) {"),
 ("Z2 sotto la riga avvisa solo la forma «@x ·»", "      const nominati = nomiIn(r);\n      const senzaAt", "      const nominati = formeIn(r);\n      const senzaAt"),
 ("C1 la virgola davanti a «@ nome» storpiato non taglia (solo @nome attaccato)", r"const conAt = /\s*(?:;|,|·|\s[—–])\s*(?=@)/.exec(tutto);", r"const conAt = /\s*(?:;|,|·|\s[—–])\s*(?=@[a-z0-9])/.exec(tutto);"),
 ("C2 il recinto ~~~ non apre il blocco di codice", "const recinto = /^\\s*(?:```|~~~)/.test(r);", "const recinto = /^\\s*```/.test(r);"),
 ("C3 «nessuno» dopo il trattino lungo conta («inventato — nessuno sconto» tace)", r".split(/[·—–:,;()\[\]]|\s-\s/)[0]", r".split(/[·:,;()\[\]]|\s-\s/)[0]"),
 ("C4 il nome senza @ in grassetto dopo «;» non taglia", "SENZA_AT_FORMA.exec(senzaSegni(tutto.slice(m.index + m[0].length)))", "SENZA_AT_FORMA.exec(tutto.slice(m.index + m[0].length))"),
 ("C5 «@ nome» con lo spazio non si riconosce", r"const DOPO_AT = String.raw`(?:[ \t]+|[<\[(\x60_*]+[ \t]*)?(", r"const DOPO_AT = String.raw`(?:[<\[(\x60_*]+[ \t]*)?("),
 ("C6 tmux send-keys non è un programma che esegue il testo", "split-window|respawn-pane|send-keys)", "split-window|respawn-pane)"),
 ("C7 il testo di «bash -c» non si ripulisce dalle sue virgolette", "out += `;${partiEseguite(dentro)};`;", "out += `;${dentro};`;"),
 ("C8 fuori dalla chiusura la @ storpiata in testa non si vede", 'const inTesta = veri([IN_TESTA.exec(t)?.[1] ?? ""].filter(Boolean));', 'const inTesta = veri([/^@([a-z0-9][a-z0-9-]*[a-z0-9])/i.exec(t)?.[1] ?? ""].filter(Boolean));'),
 ("C9 «poi» resta in fondo al lavoro del primo", r"(?:e|ed|poi|and|oppure|o|più|\+|&)", r"(?:e|ed|and|oppure|o|più|\+|&)"),
 ("C10 la riga nel blocco di codice tace invece di avvisare", 'if (inCodice[k]) avvisa(k, "è dentro un blocco di codice', 'if (inCodice[k]) void (k, "è dentro un blocco di codice'),
 ("FIX il taglio «@x ·» solo se x è un senior (riparazione proposta)", "for (const m of tutto.matchAll(FORMA)) if (m.index > 0) {", "for (const m of tutto.matchAll(FORMA)) if (m.index > 0 && veri([m[1]]).length) {"),
]
atexit.register(lambda: open(F, "w", encoding="utf8").write(orig))
rossi = fatte = 0; mancano = []
for nome, a, b in M:
    if solo and nome.split()[0] not in solo: continue
    if orig.count(a) != 1: mancano.append((nome, orig.count(a))); continue
    open(F, "w", encoding="utf8").write(orig.replace(a, b)); fatte += 1
    r = subprocess.run(T, shell=True, capture_output=True, text=True, timeout=900)
    out = r.stdout + r.stderr
    fail = [l for l in out.splitlines() if l.startswith("# fail")]
    cad = [l.strip()[:110] for l in out.splitlines() if l.strip().startswith("✗")]
    rosso = r.returncode != 0 or (fail and fail[0].strip() != "# fail 0")
    fz = subprocess.run(FZ, shell=True, capture_output=True, text=True, timeout=300).stdout.strip()
    rossi += bool(rosso)
    print(("ROSSO" if rosso else "VERDE"), nome, "·", (fail[0] if fail else "rc=%d" % r.returncode), "· fuzz da solo:", fz[:12], flush=True)
    for c in cad[:3]: print("      ", c, flush=True)
    if nome.startswith("FIX"):
        u = subprocess.run(UC, shell=True, capture_output=True, text=True, timeout=300).stdout
        print("      uccidi col fix:", [l for l in u.splitlines() if l.startswith("ROSSO") or "rossi" in l][:12], flush=True)
open(F, "w", encoding="utf8").write(orig)
for nome, c in mancano: print("??", nome, "pezzo trovato", c, "volte", flush=True)
print(f"{rossi} rosse su {fatte}", flush=True)
