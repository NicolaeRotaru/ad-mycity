#!/usr/bin/env python3
"""Scioglie i conflitti fra questo ramo (65 senior nuovi, totale 200) e la #1260 (il capo del personale, totale 136).

Si lancia dalla radice del deposito, DOPO un `git merge` che si è fermato sui conflitti:
    python3 consegne/audit/2026-12-09-senior-200/unione-1260.py
Il totale vero dopo l'unione è 201 senior (182 sul modello grande, 19 sul piccolo).

Le regole:
- un pezzo in conflitto che differisce SOLO nel numero dei senior → il nostro testo, col numero vero (201);
- i pezzi con lavoro dei due lati (porte di people-talent e prompt-engineer, righe dell'ORGANIGRAMMA,
  sentinelle, bacheca, quaderno dell'AD) → l'unione dei due lati, scritta qui sotto pezzo per pezzo;
- stampo-baseline.json → unione delle chiavi; radiografia-in-corsa.json → unione delle scansioni (tetto 400);
- squadra.json e chiusura-loop.json → si prende un lato e si RIGENERANO dopo (vedi PASSAGGIO.md).
Un pezzo che non riconosce lo lascia com'è e lo stampa: niente si risolve alla cieca.
"""
import json, re, subprocess, sys

TOT = 201
NUM = r"\b(200|201|181|182|19|136|135|117|116)\b"
RE_PEZZO = re.compile(r"<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n", re.S)
NUOVI_PT = "; stage e tirocini con le università = **universita-stage**"
NUOVI_PE = ("; i dialoghi del canale WhatsApp = **conversational-design**; la legge europea sull'AI = **ai-act**; "
            "la spesa in token e servizi tech = **finops-costi-tech**; l'ordine della memoria e dei quaderni = **custode-memoria**")


def git(*a):
    return subprocess.run(["git", *a], capture_output=True, text=True, check=True).stdout


def lato(n, f):
    return git("show", f":{n}:{f}")


def conta(testo):
    """Il nostro testo col totale vero: 200 → 201, «181 schede su 200» → «182 schede su 201»."""
    testo = re.sub(r"\b181 schede su 200\b", f"182 schede su {TOT}", testo)
    return re.sub(r"\b200\b", str(TOT), testo)


def in_coda_al_rimando(riga, aggiunta):
    """Mette l'aggiunta dentro l'ultimo «(→ …)» della riga."""
    i = riga.rfind("(→")
    prof = 0
    for k in range(i, len(riga)):
        prof += {"(": 1, ")": -1}.get(riga[k], 0)
        if prof == 0:
            return riga[:k] + aggiunta + riga[k:]
    raise ValueError("rimando senza chiusa")


def unisci_pezzo(f, nostro, loro):
    if re.sub(NUM, "N", nostro) == re.sub(NUM, "N", loro):
        return conta(nostro)
    if f == ".claude/agents/people-talent.md":
        return in_coda_al_rimando(loro.rstrip("\n"), NUOVI_PT) + "\n"
    if f == ".claude/agents/prompt-engineer.md":
        return in_coda_al_rimando(loro.rstrip("\n"), NUOVI_PE) + "\n"
    if f == "MyCity-Vault/07-Agenti/ORGANIGRAMMA.md":
        righe = []
        for r in loro.splitlines(keepends=True):
            if "**prompt-engineer** —" in r:
                r = in_coda_al_rimando(r.rstrip("\n"), NUOVI_PE) + "\n"
            elif "**people-talent** —" in r:
                r = in_coda_al_rimando(r.rstrip("\n"), NUOVI_PT) + "\n"
            elif "**marketplace-policy** —" in r:
                r = next(x for x in nostro.splitlines(keepends=True) if "**marketplace-policy** —" in x)
            righe.append(r)
        return "".join(righe)
    if f == "cervello/sentinelle.md":
        return re.sub(r"\b136\b", str(TOT), loro, count=1)
    if f == "cervello/test/perimetro-conteggi.test.mjs":
        return re.sub(r"\b13([678])\b", lambda m: str(TOT + int(m.group(1)) - 6), loro)
    if f == "MyCity-Vault/90-Memoria-AI/BACHECA-SESSIONI.md":
        return loro + nostro  # le più nuove in alto: la loro è delle 03:05, la nostra entro le 02:38
    if f == "memoria-squadra/ad.md":
        return nostro + loro  # quaderno in ordine di tempo: 03:40 la nostra, 03:41 la loro
    return None


def unisci_json_dict(base, a, b):
    """Unione a tre vie di due dizionari: vince il lato che ha cambiato; se cambiano tutti e due, si scende."""
    out = {}
    for k in list(dict.fromkeys([*a.keys(), *b.keys()])):
        va, vb, vo = a.get(k), b.get(k), (base or {}).get(k)
        if k not in b:
            out[k] = va
        elif k not in a:
            out[k] = vb
        elif va == vb or vb == vo:
            out[k] = va
        elif va == vo:
            out[k] = vb
        elif isinstance(va, dict) and isinstance(vb, dict):
            out[k] = unisci_json_dict(vo if isinstance(vo, dict) else {}, va, vb)
        else:
            out[k] = va
    return out


def main():
    restano = []
    for f in git("diff", "--name-only", "--diff-filter=U").split():
        if f in ("pannello/src/lib/ufficio/squadra.json",
                 "MyCity-Vault/90-Memoria-AI/auto-coscienza/chiusura-loop.json"):
            open(f, "w", encoding="utf-8").write(lato(2, f))
            print(f"⟳ {f}: preso il nostro, va RIGENERATO")
            continue
        if f == "cervello/stampo-baseline.json":
            j = unisci_json_dict(json.loads(lato(1, f)), json.loads(lato(2, f)), json.loads(lato(3, f)))
            open(f, "w", encoding="utf-8").write(json.dumps(j, ensure_ascii=False, indent=2) + "\n")
            print(f"✓ {f}: unione delle chiavi")
            continue
        if f == "MyCity-Vault/90-Memoria-AI/auto-coscienza/radiografia-in-corsa.json":
            a, b = json.loads(lato(2, f)), json.loads(lato(3, f))
            visti, tutte = set(), []
            for s in a["scansioni"] + b["scansioni"]:
                chiave = json.dumps(s, sort_keys=True, ensure_ascii=False)
                if chiave not in visti:
                    visti.add(chiave)
                    tutte.append(s)
            tutte.sort(key=lambda s: s.get("quando", ""))
            a["scansioni"] = tutte[-400:]
            a["aggiornato"] = max(a.get("aggiornato", ""), b.get("aggiornato", ""))
            open(f, "w", encoding="utf-8").write(json.dumps(a, ensure_ascii=False, indent=2) + "\n")
            print(f"✓ {f}: {len(tutte)} scansioni unite, tenute {len(a['scansioni'])}")
            continue
        testo = open(f, encoding="utf-8").read()
        ignoti = []

        def sostituisci(m):
            r = unisci_pezzo(f, m.group(1), m.group(2))
            if r is None:
                ignoti.append(m.group(0)[:120])
                return m.group(0)
            return r

        testo = RE_PEZZO.sub(sostituisci, testo)
        open(f, "w", encoding="utf-8").write(testo)
        if ignoti:
            restano.append(f)
            print(f"✗ {f}: {len(ignoti)} pezzi non riconosciuti, da sciogliere a mano")
        else:
            print(f"✓ {f}")
    if restano:
        sys.exit(f"\n{len(restano)} file con pezzi da sciogliere a mano: {', '.join(restano)}")
    print("\nTutti i conflitti sciolti. Ora: genera-squadra-ufficio, chiusura-loop --sonda, i guardiani e le prove (PASSAGGIO.md).")


if __name__ == "__main__":
    main()
