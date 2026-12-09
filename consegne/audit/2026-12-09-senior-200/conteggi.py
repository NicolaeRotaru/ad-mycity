# Porta da 135 a 200 i conteggi dei senior nei file vivi (la storia non si tocca). Idempotente.
import re
TUTTI = """.claude/skills/salute/SKILL.md .claude/skills/senior/SKILL.md .claude/workflows/auto-radiografia.js CLAUDE.md COMANDI.md
MyCity-Vault/07-Agenti/AGENTI.md MyCity-Vault/07-Agenti/ORGANIGRAMMA.md cervello/auto-radiografia.md cervello/censimento-guardiani.mjs
cervello/censimento-macchina.mjs cervello/chiusura-loop.mjs cervello/mappa-azienda.mjs cervello/porta-senior.mjs cervello/prompt-senior.mjs
cervello/quadro.mjs cervello/salute.mjs cervello/scrittura-umana.md cervello/sentinelle.md cervello/utilizzo-senior.mjs
cervello/test/c6-senior-mai-usati.test.mjs cervello/test/il-senior-dichiara-il-modello.test.mjs
cervello/test/importare-un-guardiano-non-lo-esegue.test.mjs cervello/test/pannello-testo-non-stringa.test.mjs
cervello/test/un-totale-che-salta-uno-stato.test.mjs cervello/test/perimetro-conteggi.test.mjs""".split()
for f in TUTTI:
    t = open(f, encoding="utf8").read(); o = t
    if f.endswith("perimetro-conteggi.test.mjs"):
        t = t.replace('"136 agenti", 135', '"201 agenti", 200').replace('"137 agenti", 135', '"202 agenti", 200')
    t = re.sub(r"\b135\b", "200", t)
    print(("cambiato " if t != o else "uguale   ") + f, o.count("135"))
    open(f, "w", encoding="utf8").write(t)
f = "cervello/MANUALE-AD.md"; t = open(f, encoding="utf8").read()
t2 = t.replace("sul grande 116 schede su 135, sul piccolo 19", "sul grande 181 schede su 200, sul piccolo 19")
print("cambiato " if t2 != t else "uguale   ", f); open(f, "w", encoding="utf8").write(t2)
