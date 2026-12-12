import subprocess, sys, pathlib
W = pathlib.Path("/home/user/ad-mycity/.claude/worktrees/agent-a4bdf19aee3a55ed5")
F = W / "cervello/colleghi.mjs"
orig = F.read_text()
M = [
 ("R1 la zona si chiude anche sulle righe rientrate (tolto il controllo del margine in chiudeLaZona)",
  "    if (margine(r) > margineChiedo) return false;\n    const t = testa(r);\n    const grezza",
  "    const t = testa(r);\n    const grezza"),
 ("R2 «niente» non vale più come «nessuno»",
  "(?:nessun[oa]?|niente)\\b", "(?:nessun[oa]?)\\b"),
 ("R3 la virgola non separa più due richieste sulla stessa riga",
  "t.split(/\\s*(?:;|,|·|\\s[—–])\\s*(?=@[a-z0-9])/i)", "t.split(/\\s*(?:;|·|\\s[—–])\\s*(?=@[a-z0-9])/i)"),
 ("R4 la riga citata con > non è più scartata (si legge come le altre)",
  "if (/^\\s*>/.test(pulita)) scarta(", "if (false) scarta("),
 ("R5 la prosa dopo la riga vuota chiude la zona anche quando i colleghi non ci sono ancora",
  "if (vuoto && haColleghi && !richiesta", "if (vuoto && !richiesta"),
 ("R6 @collega da solo, senza cosa serve, sveglia lo stesso",
  "    if (!cosa) return scarta(riga, `a @${senior} manca cosa serve", "    if (false) return scarta(riga, `a @${senior} manca cosa serve"),
 ("R7 il tetto lascia passare una richiesta in più (>= diventa >)",
  "if (valide.length >= tetto)", "if (valide.length > tetto)"),
 ("R8 la rete oltre la zona guarda solo le righe già nella forma del modello",
  "const n = /^@([a-z0-9][a-z0-9-]*[a-z0-9])\\b/i.exec(t)?.[1]?.toLowerCase();",
  "const n = /^@([a-z0-9][a-z0-9-]*[a-z0-9])\\s*·/i.exec(t)?.[1]?.toLowerCase();"),
 ("R9 il nome senza @ al livello dell'elenco non è più cercato se c'è già un collega letto (toccati sempre pieno)",
  "if (n && n !== da && !toccati.has(n)) scarta(", "if (n && n !== da && !toccati.has(n) && valide.length === 0) scarta("),
 ("R10 il segno 🤝 da solo non apre più la zona (solo «CHIEDO A:»)",
  "|| /^🤝/u.test(testa(r));", ";"),
 ("F1 freno: sudo -u <utente> non è più riconosciuto",
  "sudo(?:\\s+(?:-[ugpCDhrt]\\s*\\S+|-\\S+))*", "sudo(?:\\s+-\\S+)*"),
 ("F2 freno: il «case … )» davanti al comando non è più posizione di comando",
  "|case\\s[^;&|\\n]*\\)|", "|"),
 ("F3 freno: timeout -k N non è più riconosciuto",
  "timeout(?:\\s+(?:-[ks]\\s*\\S+|-\\S+))*\\s+\\S+", "timeout(?:\\s+-\\S+)*\\s+\\S+"),
 ("F4 freno: il tetto della corsa vale anche se più alto del registro (min → max)",
  "Math.min(chiesto, tettoRegistro)", "Math.max(chiesto, tettoRegistro)"),
 ("F5 freno: $( ) dentro le doppie virgolette non è più codice",
  "      if (c === '\"') for (const m of dentro.matchAll(/\\$\\(([^()]*)\\)|`([^`]*)`/g)) out += `;${partiEseguite(m[1] ?? m[2])};`;\n", ""),
]
sel = sys.argv[1:] or [m[0].split()[0] for m in M]
for nome, a, b in M:
    if nome.split()[0] not in sel: continue
    if orig.count(a) != 1:
        print(f"?? {nome}: ancora trovata {orig.count(a)} volte"); continue
    F.write_text(orig.replace(a, b))
    try:
        p = subprocess.run(["node", "cervello/test/i-senior-chiamano-i-colleghi.test.mjs"], cwd=W, capture_output=True, text=True, timeout=300)
        out = p.stdout + p.stderr
        rossi = [l.strip() for l in out.splitlines() if l.strip().startswith("✗")]
        esito = "ROSSA" if p.returncode != 0 else "VERDE (sopravvive)"
        print(f"{esito} · {nome} · exit {p.returncode} · {len(rossi)} casi rossi")
        for r in rossi[:3]: print("     ", r[:230])
    finally:
        F.write_text(orig)
subprocess.run(["git", "diff", "--stat", "cervello/colleghi.mjs"], cwd=W)
