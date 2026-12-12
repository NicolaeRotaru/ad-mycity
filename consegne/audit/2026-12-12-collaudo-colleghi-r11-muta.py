# Undicesimo collaudo, lente A: le mutazioni del collaudatore (non quelle del costruttore). Ognuna rifà un difetto,
# o un suo vicino scomodo, in cervello/colleghi.mjs; poi gira la suite della squadra e i due script che uccidono
# (r10 e r11) e i comandi a mano del freno (r11). Il file torna com'era subito dopo ogni mutazione, e comunque all'uscita.
# Uso: python3 consegne/audit/2026-12-12-collaudo-colleghi-r11-muta.py <worktree> [<id esatto> ...]
import subprocess, sys, atexit, time, os
W = sys.argv[1]; SOLO = set(sys.argv[2:])
QUI = os.path.dirname(os.path.abspath(__file__))
R10 = os.path.join(QUI, "2026-12-12-collaudo-colleghi-r10-uccidi.mjs")
R11 = os.path.join(QUI, "2026-12-12-collaudo-colleghi-r11-uccidi.mjs")
FRENO = os.path.join(QUI, "2026-12-12-collaudo-colleghi-r11-freno-mano.mjs")
F = f"{W}/cervello/colleghi.mjs"
ORIG = open(F, encoding="utf8").read()
atexit.register(lambda: open(F, "w", encoding="utf8").write(ORIG))

TAGLIO = "const taglia = forte ? parco.has(n) || forma : SEP_PRIMA.test(prima) && forma && !soloConsegna;"
DEB = "SEP_PRIMA.test(prima) && forma && !soloConsegna;"
SC = r"const SOLO_CONSEGNA = /^\s*[^\s·;]*(?:\/[^\s·;]*|\.[a-z0-9]{1,5})[)\]]*\s*(?:;|$)/i;"
SF = r"const SEGNO_FORTE = /(?:[;·]|\s[—–])\s*$/;"
H = '    for (const s of ["SIGINT", "SIGTERM", "SIGHUP"]) process.once(s, fermaAnche);\n'
DOPO_SPAWN = "    } catch (e) { smonta(); throw e; }\n"
def prosa(parole):  # nella prosa, solo dopo queste parole, un senior taglia anche fuori dalla forma (il grave del decimo, ristretto)
    return f"SEP_PRIMA.test(prima) && (forma || (parco.has(n) && /(?:^|\\s)(?:{parole})\\s*$/i.test(prima))) && !soloConsegna;"
M = [
  # id, difetto che rifà, nome, [(cerca, sostituisci), ...]
  ("U1", "G r10", "dopo e/o/poi/virgola un senior taglia sempre, salvo la consegna nuda", [(DEB, "SEP_PRIMA.test(prima) && (parco.has(n) || forma) && !soloConsegna;")]),
  ("U2", "G r10", "il taglio del decimo, intero: dopo una parola che unisce un senior taglia sempre", [(DEB, "SEP_PRIMA.test(prima) && (parco.has(n) || forma);")]),
  ("U3", "G r10", "il grave del decimo solo dopo «o» e «oppure»", [(DEB, prosa("o|oppure"))]),
  ("U4", "G r10", "il grave del decimo solo dopo «poi»", [(DEB, prosa("poi"))]),
  ("U5", "G r10", "il grave del decimo solo dopo «ed», «più», «+», «&»", [(DEB, prosa("ed|più|\\+|&"))]),
  ("U5b", "G r10", "«&» e «+» diventano segni forti (un senior dopo «&» o «+» taglia sempre)", [(SF, r"const SEGNO_FORTE = /(?:[;·&+]|\s[—–])\s*$/;")]),
  ("U6", "G r10", "il grave del decimo solo dopo «e»", [(DEB, prosa("e"))]),
  ("U7", "virgola", "la virgola torna un segno forte (la scelta di Nicola rovesciata)", [(SF, r"const SEGNO_FORTE = /(?:[;·,]|\s[—–])\s*$/;")]),
  ("U8", "m9 r9", "senza la regola della consegna nuda (m9 torna)", [(" && !soloConsegna;", ";")]),
  ("U9", "m9 r9", "la consegna nuda si misura dal punto sbagliato (sempre falsa)", [("SOLO_CONSEGNA.test(tutto.slice(FORMA_QUI.lastIndex))", "SOLO_CONSEGNA.test(tutto.slice(m.index))")]),
  ("U10", "SC", "la consegna nuda vale sempre (la seconda richiesta vera non taglia più)", [(SC, "const SOLO_CONSEGNA = /^/;")]),
  ("U11", "SC", "la consegna nuda senza l'estensione: «promo.md» senza cartella non conta", [(r"(?:\/[^\s·;]*|\.[a-z0-9]{1,5})", r"(?:\/[^\s·;]*)")]),
  ("U12", "SC", "la consegna nuda senza la fine della riga: ogni campo che comincia con un percorso", [(r"[)\]]*\s*(?:;|$)/i;", "/i;")]),
  ("U13", "SC", "la consegna nuda senza il «;» che apre un'altra richiesta", [(r"\s*(?:;|$)/i;", r"\s*$/i;")]),
  ("U14", "SC", "la consegna nuda senza la parentesi chiusa", [(r"{1,5})[)\]]*\s*(?:;|$)", r"{1,5})\s*(?:;|$)")]),
  ("U15", "forte", "dopo «;» la @ non-senior nella forma non taglia", [(TAGLIO, TAGLIO.replace("forte ? parco.has(n) || forma :", "forte ? parco.has(n) :"))]),
  ("U16", "forte", "dopo «;» un senior fuori dalla forma non taglia", [(TAGLIO, TAGLIO.replace("forte ? parco.has(n) || forma :", "forte ? forma :"))]),
  ("U17", "forte", "«·» non è più un segno forte", [(SF, r"const SEGNO_FORTE = /(?:[;]|\s[—–])\s*$/;")]),
  ("U18", "forte", "« —» non è più un segno forte", [(SF, r"const SEGNO_FORTE = /(?:[;·])\s*$/;")]),
  ("U19", "unisce", "«o» e «oppure» non uniscono più (la seconda richiesta dopo «o» resta nel lavoro)", [("(?:e|ed|poi|and|oppure|o|più|\\+|&))\\s*$/i;\n  const SEGNO", "(?:e|ed|poi|and|più|\\+|&))\\s*$/i;\n  const SEGNO")]),
  ("U20", "unisce", "«più», «+», «&» non uniscono più", [("(?:e|ed|poi|and|oppure|o|più|\\+|&))\\s*$/i;\n  const SEGNO", "(?:e|ed|poi|and|oppure|o))\\s*$/i;\n  const SEGNO")]),
  ("U21", "coda", "la parola che unisce resta in coda al lavoro del primo («il margine e»)", [('.replace(/(?:\\s+(?:e|ed|poi|and|oppure|o|più|\\+|&))+\\s*$/i, "")', "")]),
  ("L8b", "m3 r9", "dopo una parola che unisce il collega scritto male nella forma non taglia (finisce nella consegna)", [(DEB, "SEP_PRIMA.test(prima) && forma && !soloConsegna && parco.has(n);")]),
  ("N4", "m7 r10", "«nulla» è uno scarto", [("|niente|nulla|non", "|niente|non")]),
  ("N5", "m7 r10", "«nope» è uno scarto", [("(?:no|nope|none", "(?:no|none")]),
  ("N6", "m7 r10", "«n.a.» è uno scarto", [(r"|n\/a|n\.\s?a)", r"|n\/a)")]),
  ("S9", "m10 r10", "i gestori del «fermati» montati dopo spawn() (il m10 del decimo)", [(H, ""), (DOPO_SPAWN, DOPO_SPAWN + H)]),
  ("S10", "m10 r10", "solo SIGINT e SIGTERM: la finestra chiusa (SIGHUP) lascia il capo orfano", [(H, H.replace('"SIGINT", "SIGTERM", "SIGHUP"', '"SIGINT", "SIGTERM"'))]),
  ("S11", "m10 r10", "solo SIGTERM e SIGHUP: Ctrl-C (SIGINT) lascia il capo orfano", [(H, H.replace('"SIGINT", "SIGTERM", "SIGHUP"', '"SIGTERM", "SIGHUP"'))]),
  ("S12", "m10 r10", "Ctrl-C esce con 143 invece di 130", [('process.exit(segnale === "SIGINT" ? 130 : 143)', "process.exit(143)")]),
  ("F7", "f+ r10", "screen stuff $'…': il «$» davanti al testo non si guarda più", [(r")\s*\$?$`);", r")\s*$`);")]),
  ("F8", "f+ r10", "bash -c $'…': il «$» davanti al testo non si guarda più", [(r"|\beval)\s*\$?$/.test(out)", r"|\beval)\s*$/.test(out)")]),
  ("F9", "f+ r10", "screen -r e -x non sono più opzioni col nome", [("[SLcpTerx]", "[SLcpTe]")]),
  ("F10", "f+ r10", "tmux send (il nome corto di send-keys) non si riconosce", [("|send-keys|send)", "|send-keys)")]),
  ("F11", "f+ r10", "tmux splitw non si riconosce", [("|split-window|splitw|respawn-pane", "|split-window|respawn-pane"), ("|split-window|splitw)", "|split-window)")]),
  ("F12", "f+ r10", "tmux respawnp non si riconosce", [("|respawn-pane|respawnp|", "|respawn-pane|")]),
  ("F13", "f+ r10", "tmux neww col testo fra virgolette non si riconosce", [("|neww|split-window|splitw|respawn-pane", "|split-window|splitw|respawn-pane")]),
  ("F14", "f+ r10", "setsid con le opzioni davanti a claude non si riconosce", [("|nohup|setsid(?:\\s+-\\S+)*|(?:sudo", "|nohup|setsid|(?:sudo")]),
  ("F15", "f+ r10", "setsid con le opzioni davanti a screen/tmux non si riconosce", [("nohup|setsid(?:\\s+-\\S+)*|exec)", "nohup|setsid|exec)")]),
  # le sette sopravvissute del decimo, riscritte sul codice di oggi
  ("R3", "m2 r9", "la tilde chiude un blocco aperto con gli apici", [("recinto[1][0] === aperto[0] && ", "")]),
  ("R4", "m2 r9", "una riga «```js» dentro il blocco lo chiude", [(" && !recinto[2].trim()) aperto = null;", ") aperto = null;")]),
  ("Q2", "m4 r9", "le caporali dopo il nome rompono «@«x» ·» in mezzo alla riga", [("[>\\])\\x60_*»]*[.,;!?)\\]]*\\s*(?:·|[—–](?=\\s))", "[>\\])\\x60_*]*[.,;!?)\\]]*\\s*(?:·|[—–](?=\\s))")]),
  ("Q3", "C8 r9", "fuori dalla chiusura la @ staccata in testa, fuori forma, non si vede", [("const inTesta = veri([IN_TESTA.exec(t)?.[1] ?? \"\"]", "const inTesta = veri([/^@([a-z0-9][a-z0-9-]*[a-z0-9])/i.exec(t)?.[1] ?? \"\"]")]),
  ("S5", "G2 r9", "solo SIGTERM", [('["SIGINT", "SIGTERM", "SIGHUP"]) process.once', '["SIGTERM"]) process.once')]),
  ("F6", "C7 r9", "il testo di bash -c non si ripulisce dalle sue virgolette", [("A_UN_PROGRAMMA.test(out)) out += `;${partiEseguite(dentro)};`;", "A_UN_PROGRAMMA.test(out)) out += `;${dentro};`;")]),
]
rossi = verdi = cieche = 0
for (mid, dif, nome, sost) in M:
    if SOLO and mid not in SOLO: continue
    t = ORIG
    for (a, b) in sost:
        if t.count(a) != 1: print(f"CIECA {mid:5s} non trovo (×{t.count(a)}): {a[:90]}", flush=True); cieche += 1; break
        t = t.replace(a, b)
    else:
        open(F, "w", encoding="utf8").write(t)
        t0 = time.time()
        try:
            s = subprocess.run(["node", f"{W}/cervello/test/i-senior-chiamano-i-colleghi.test.mjs"], capture_output=True, text=True, timeout=600, cwd=W)
            k10 = subprocess.run(["node", R10], capture_output=True, text=True, timeout=600, cwd=W, env={**os.environ, "W": W})
            k11 = subprocess.run(["node", R11], capture_output=True, text=True, timeout=600, cwd=W, env={**os.environ, "W": W})
            kf = subprocess.run(["node", FRENO], capture_output=True, text=True, timeout=600, cwd=W, env={**os.environ, "W": W})
        finally:
            open(F, "w", encoding="utf8").write(ORIG)
        fail = next((l for l in s.stdout.splitlines() if l.startswith("# fail")), f"exit {s.returncode}")
        cadute = [l.strip()[2:60] for l in s.stdout.splitlines() if l.strip().startswith("✗")]
        r10 = (k10.stdout.strip().splitlines() or ["?"])[-1]
        r11 = (k11.stdout.strip().splitlines() or ["?"])[-1]
        fr = (kf.stdout.strip().splitlines() or ["?"])[-1]
        rossa = s.returncode != 0
        rossi += rossa; verdi += (not rossa)
        print(f"{'ROSSA' if rossa else 'VERDE'} {mid:5s} [{dif}] {nome[:90]} · suite {fail} {cadute[:2]} · r10: {r10} · r11: {r11} · freno: {fr} · {time.time()-t0:.0f}s", flush=True)
open(F, "w", encoding="utf8").write(ORIG)
print(f"suite rossa {rossi} · verde {verdi} · cieche {cieche}", flush=True)
