# Decimo collaudo, lente A: le mutazioni del collaudatore (non quelle del costruttore). Ognuna rifà un difetto del nono
# giro, o un suo vicino scomodo, nel codice di cervello/colleghi.mjs; poi gira la suite e i due script che uccidono.
# Ogni file torna com'era subito dopo (e comunque all'uscita). Uso:
#   python3 consegne/audit/2026-12-12-collaudo-colleghi-r10-muta.py <worktree> [<filtro-id>]
import subprocess, sys, atexit, time, os
W = sys.argv[1]; FILTRO = sys.argv[2] if len(sys.argv) > 2 else ""
QUI = os.path.dirname(os.path.abspath(__file__))
R9 = os.environ.get("R9", "/home/user/ad-mycity/.claude/worktrees/agent-ae1df53e5d13a7b45/consegne/audit/2026-12-12-collaudo-colleghi-r9-uccidi.mjs")
R10 = os.path.join(QUI, "2026-12-12-collaudo-colleghi-r10-uccidi.mjs")
F = f"{W}/cervello/colleghi.mjs"
ORIG = open(F, encoding="utf8").read()
atexit.register(lambda: open(F, "w", encoding="utf8").write(ORIG))

H = '    for (const s of ["SIGINT", "SIGTERM", "SIGHUP"]) process.once(s, fermaAnche);\n'
SEGNA = "    segnaIlCapoSulPosto(posto, p.pid);\n"
TAGLIO = "if (parco.has(n) ? sep : sep && forma)"
M = [
  # id, difetto che rifà, nome, [(cerca, sostituisci), ...]
  ("L1", "G1 r9", "il taglio su ogni «@x ·» anche senza separatore (il difetto del nono)", [(TAGLIO, "if (parco.has(n) ? sep : forma)")]),
  ("L2", "G1 r9", "una @ non-senior dopo un separatore taglia anche fuori dalla forma", [(TAGLIO, "if (parco.has(n) ? sep : sep)")]),
  ("L3", "G1 r9", "una @senior taglia ovunque, anche senza separatore", [(TAGLIO, "if (parco.has(n) ? true : sep && forma)")]),
  ("L4", "G1 r9", "una @senior taglia solo nella forma, senza guardare il separatore (come il nono)", [(TAGLIO, "if (parco.has(n) ? forma : sep && forma)")]),
  ("L5", "G1b r9", "il nome senza @ dopo la virgola taglia (la seconda faccia del nono)", [('if (m[0].startsWith(";")) {', "if (true) {")]),
  ("L6", "G1 r9", "«a» conta come separatore: «fallo vedere a @x · …» taglia", [("(?:^|\\s)(?:e|ed|poi|and|", "(?:^|\\s)(?:a|e|ed|poi|and|")]),
  ("L7", "m3 r9", "il collega scritto male dopo un separatore taglia ma non ha avviso", [("if (!parco.has(n)) ignoti.push(n); ", "")]),
  ("L8", "m3 r9", "dopo «e»/«poi» il collega scritto male nella forma non taglia (finisce nella consegna, in silenzio)", [(TAGLIO, r"if (parco.has(n) ? sep : /[;,·—–]\s*$/.test(tutto.slice(0, m.index)) && forma)")]),
  ("L9", "G1 r9", "la parentesi chiusa in fondo resta nella consegna", [("const tra = /^[(\\[]/.test(corpo);", "const tra = false;")]),
  ("L10", "C9 r9", "«poi» non chiude il lavoro del primo davanti a «@x ·»", [("(?:^|\\s)(?:e|ed|poi|and|", "(?:^|\\s)(?:e|ed|and|")]),
  ("L11", "C1 r9", "la @ staccata («, @ nome») non taglia", [("      if (m.index === 0) continue;\n", "      if (m.index === 0) continue;\n      if (/^@\\s/.test(m[0])) continue;\n")]),
  ("L12", "C4 r9", "il nome senza @ in grassetto dopo «;» non taglia", [("SENZA_AT_FORMA.exec(senzaSegni(tutto.slice(m.index + m[0].length)))", "SENZA_AT_FORMA.exec(tutto.slice(m.index + m[0].length))")]),
  ("L13", "G1b r9", "l'avviso «dopo una virgola» sparisce (il nome resta nel lavoro in silenzio)", [("if (virgola.length) motivi.push(", "if (false) motivi.push(")]),
  ("FIXa", "NATO r10", "(riparazione, non difetto) dopo «e/o/poi» la @senior taglia solo nella forma del modello", [(TAGLIO, r"if (parco.has(n) ? (/(?:[;,·]|\s[—–])\s*$/.test(tutto.slice(0, m.index)) || (sep && forma)) : sep && forma)")]),
  ("R1", "m1 r9", "«```npm test```» su una riga apre un blocco", [('const recinto = f && !(f[1][0] === "`" && f[2].includes("`")) ? f : null;', "const recinto = f;")]),
  ("R2", "m2 r9", "tre apici chiudono un blocco aperto con quattro", [("recinto[1].length >= aperto.length", "true")]),
  ("R3", "m2 r9", "la tilde chiude un blocco aperto con gli apici (e viceversa)", [("recinto[1][0] === aperto[0] && ", "")]),
  ("R4", "m2 r9", "una riga «```js» dentro il blocco lo chiude", [(" && !recinto[2].trim()) aperto = null;", ") aperto = null;")]),
  ("R5", "C2 r9", "~~~ non apre un blocco", [("(`{3,}|~{3,})", "(`{3,})")]),
  ("N1", "m5 r9", "«non serve» è uno scarto", [("|niente|non\\s+serve)", "|niente)")]),
  ("N2", "m5 r9", "«— nessuno» è uno scarto", [("c.replace(/^[(\\[\\s—–-]+/, \"\")", "c.replace(/^[(\\[\\s]+/, \"\")")]),
  ("N3", "m5 r9", "«no», «none», «n/a» sono scarti", [("|| /^(?:no|none|n\\/a)[.!]?$/i.test(primoPezzo(c).trim()) ", "")]),
  ("Q1", "m4 r9", "le caporali prima del nome non si vedono", [("[<\\[(\\x60_*«]+[ \\t]*)?", "[<\\[(\\x60_*]+[ \\t]*)?")]),
  ("Q2", "m4 r9", "le caporali dopo il nome rompono la forma «@«x» ·» in mezzo alla riga", [("[>\\])\\x60_*»]*[.,;!?)\\]]*\\s*(?:·|[—–](?=\\s))", "[>\\])\\x60_*]*[.,;!?)\\]]*\\s*(?:·|[—–](?=\\s))")]),
  ("Q3", "C8 r9", "fuori dalla chiusura la @ storpiata in testa non si vede (fuori forma)", [("const inTesta = veri([IN_TESTA.exec(t)?.[1] ?? \"\"]", "const inTesta = veri([/^@([a-z0-9][a-z0-9-]*[a-z0-9])/i.exec(t)?.[1] ?? \"\"]")]),
  ("S1", "G2 r9", "i gestori del «fermati» dopo aver scritto il capo sul posto (il difetto del nono)", [(H + SEGNA, SEGNA + H)]),
  ("S2", "G2 r9", "i gestori montati dopo l'orologio e gli ascoltatori", [(H, ""), ('    p.on("error", ko);\n', '    p.on("error", ko);\n' + H)]),
  ("S3", "G2 r9", "i gestori montati all'evento «spawn»", [(H, '    p.once("spawn", () => { for (const s of ["SIGINT", "SIGTERM", "SIGHUP"]) process.once(s, fermaAnche); });\n')]),
  ("S4", "G2 r9", "i gestori montati al giro dopo (setImmediate)", [(H, '    setImmediate(() => { for (const s of ["SIGINT", "SIGTERM", "SIGHUP"]) process.once(s, fermaAnche); });\n')]),
  ("S5", "G2 r9", "solo SIGTERM: Ctrl-C (SIGINT) e la finestra chiusa (SIGHUP) lasciano il capo orfano", [('["SIGINT", "SIGTERM", "SIGHUP"]) process.once', '["SIGTERM"]) process.once')]),
  ("S6", "G2 r9", "solo SIGINT e SIGHUP: il Bash che scade (SIGTERM) lascia il capo orfano", [('["SIGINT", "SIGTERM", "SIGHUP"]) process.once', '["SIGINT", "SIGHUP"]) process.once')]),
  ("S7", "G2 r9", "il gestore non libera il posto", [("liberaIlPostoDelCapo(posto); process.exit(", "process.exit(")]),
  ("S8", "G2 r9", "il gestore non ferma il capo", [('try { p.kill("SIGTERM"); } catch { /* già finito */ } liberaIlPostoDelCapo(posto); process.exit', "liberaIlPostoDelCapo(posto); process.exit")]),
  ("F1", "f- r9", "flock: le parole prima di -c (il -c di grep vale come quello di flock)", [("|flock(?:${S}+(?:-[wE]${S}*${P}+|--(?:timeout|wait|conflict-exit-code)[= ]${P}+|-${P}+))*?(?:${S}+[^\\s;&|()\\-]${P}*)?${S}+(?:-c|--command=?)", "|flock(?:\\s+${P}+)*?\\s+(?:-c|--command=?)")]),
  ("F2", "f- r9", "flock: le parole prima di -c, senza scavalcare l'a-capo", [("|flock(?:${S}+(?:-[wE]${S}*${P}+|--(?:timeout|wait|conflict-exit-code)[= ]${P}+|-${P}+))*?(?:${S}+[^\\s;&|()\\-]${P}*)?${S}+(?:-c|--command=?)", "|flock(?:${S}+${P}+)*?${S}+(?:-c|--command=?)")]),
  ("F3", "f+ r9", "screen: l'opzione col nome solo staccata (POSIZIONE)", [("screen(?:\\s+(?:-[a-zA-Z]*[SLcpTe]\\s*\\S+|-\\S+))*|tmux", "screen(?:\\s+(?:-[SLc]\\s*\\S+|-\\S+))*|tmux")]),
  ("F4", "f+ r9", "screen -X stuff non esegue il testo", [("(?:\\s+stuff)?", "")]),
  ("F5", "f+ r9", "tmux: l'opzione col nome solo staccata (POSIZIONE)", [("(?:\\s+(?:-[a-zA-Z]*[stncF]\\s*\\S+|-\\S+))*|chrt", "(?:\\s+(?:-[stncF]\\s*\\S+|-\\S+))*|chrt")]),
  ("F6", "C7 r9", "il testo di bash -c non si ripulisce dalle sue virgolette", [("A_UN_PROGRAMMA.test(out)) out += `;${partiEseguite(dentro)};`;", "A_UN_PROGRAMMA.test(out)) out += `;${dentro};`;")]),
]
rossi = verdi = 0
for (mid, dif, nome, sost) in M:
    if FILTRO and not mid.startswith(FILTRO): continue
    t = ORIG
    for (a, b) in sost:
        if t.count(a) != 1: print(f"CIECA  {mid} non trovo (×{t.count(a)}): {a[:80]}"); break
        t = t.replace(a, b)
    else:
        open(F, "w", encoding="utf8").write(t)
        t0 = time.time()
        s = subprocess.run(["node", f"{W}/cervello/test/i-senior-chiamano-i-colleghi.test.mjs"], capture_output=True, text=True, timeout=600, cwd=W)
        k9 = subprocess.run(["node", R9], capture_output=True, text=True, timeout=600, cwd=W, env={**os.environ, "W": W})
        k10 = subprocess.run(["node", R10], capture_output=True, text=True, timeout=600, cwd=W, env={**os.environ, "W": W})
        open(F, "w", encoding="utf8").write(ORIG)
        fail = next((l for l in s.stdout.splitlines() if l.startswith("# fail")), f"exit {s.returncode}")
        cadute = [l.strip()[2:70] for l in s.stdout.splitlines() if l.strip().startswith("✗")]
        r9 = (k9.stdout.strip().splitlines() or ["?"])[-1]
        r10 = (k10.stdout.strip().splitlines() or ["?"])[-1]
        rossa = s.returncode != 0
        rossi += rossa; verdi += (not rossa)
        print(f"{'ROSSA' if rossa else 'VERDE'} {mid:5s} [{dif}] {nome[:95]} · suite {fail} {cadute[:2]} · r9: {r9} · r10: {r10} · {time.time()-t0:.0f}s", flush=True)
        continue
    rossi += 0
open(F, "w", encoding="utf8").write(ORIG)
print(f"suite rossa {rossi} · verde {verdi}", flush=True)
