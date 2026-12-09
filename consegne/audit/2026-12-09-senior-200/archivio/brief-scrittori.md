---
tipo: brief
data: 2026-12-09 10:30
chi: AD
per: gli scrittori dei 65 senior nuovi (da 135 a 200)
---

# Brief per chi scrive i senior nuovi

Nicola, 8/12: «Fai arrivare i senior a 200». L'AD ha già deciso le 65 figure, il loro mandato e i confini
(`consegne/audit/2026-12-09-senior-200/specifiche.json`). Tu scrivi il **cervello** di 5 o 6 di loro: la scheda
mestiere e il kit. Il frontmatter, la porta «Quando chiamarmi», la parte comune finale, il quaderno, l'organigramma
e i registri li monta l'AD con un programma. **Non toccare nessun altro file.** Niente git.

## Cosa leggi, una volta sola e in quest'ordine
1. Questo brief.
2. Le tue specifiche: `node -e 'const s=require("./consegne/audit/2026-12-09-senior-200/specifiche.json");for(const n of process.argv.slice(1)){const x=s.senior.find(y=>y.n===n);console.log(JSON.stringify({...x,squadra:s.squadre[x.s]}))}' NOME1 NOME2 …`
3. Lo stampo della scheda: `.claude/agents/siti-clienti.md`, righe 1-108 (Read con offset/limit). Da «## ⚙️ Come AGISCI» in giù la parte è uguale per tutti e la aggiunge l'AD: non scriverla.
4. Lo stampo del kit: `MyCity-Vault/07-Agenti/kit/siti-clienti-KIT.md`, intero.
5. I fatti: `consegne/audit/2026-12-09-senior-200/fatti-compatti.txt` (106 righe). Un fatto si cita per id fra apici inversi.
   Si cita solo un id che compare lì. Per il valore intero si legge solo quel fatto nel registro.
6. Per ogni tuo senior, la porta del senior vicino (campo `v`): solo le prime 12 righe del suo file in
   `.claude/agents/`. Serve a capire il confine e il tono, non a copiare.
7. Solo se il mestiere lo chiede (norme, regole di piattaforme): al massimo 3 ricerche web per senior. Cita la
   fonte ufficiale e la data. Se non hai verificato la versione in vigore, scrivilo.

Non leggere altri mansionari interi, non esplorare il deposito fuori da questo elenco. Se un percorso che vuoi
citare nella scheda esiste davvero, controllalo con `ls`: un percorso inventato è un errore.

## Cosa scrivi per ogni senior: due file

### A. Il corpo: `consegne/audit/2026-12-09-senior-200/corpi/<nome>.md`
Comincia con la riga `## 🎓 SCHEDA MESTIERE — come ragiona un fuoriclasse <del mestiere> (vale SEMPRE, prima della Carta)`
e finisce col paragrafo di `## Fatto bene`. Le sezioni sono quelle dello stampo, con gli stessi titoli ed emoji:
- dentro la SCHEDA MESTIERE: la riga del kit (`> 🧰 Il tuo cervello allenato vive nel KIT: \`MyCity-Vault/07-Agenti/kit/<nome>-KIT.md\` — …`),
  **Chi sei davvero.** · **Come pensi (modelli mentali).** (5-7 punti) · **Cosa ti chiedi PRIMA di … (riflesso diagnostico).**
  (3 domande numerate e la riga «→» col colore) · **Il tuo loop interno (NON consegni la prima bozza).** (5 passi, con la
  domanda-ghigliottina in grassetto) · **Galleria di riferimento (il bersaglio del 10/10).** (un ✅ GOLD e un ❌ SPAZZATURA,
  concreti, con il perché) · **Trappole del mestiere (evitale a riflesso).** (6-8) · **Il carburante che chiedi (alza il tetto).**
  (4-6, coi senior citati come @nome) · **Il tuo metro misurabile.** (dentro: «Scrivi l'esito in `memoria-squadra/<nome>.md`.
  Prima di consegnare dai la scorecard 1-5 sui 6 assi di [[RUBRICA-LIVELLI]] e dichiara i 2 assi più bassi.»)
- `### 🧠 Le 5 dimensioni — sei un SOCIO con anima, non uno strumento` (🧭 GIUDIZIO · 🗣️ CANDORE · 🔥 MOTORE · ❤️ CLIENTE · 🚀 ALTITUDINE)
- `### 🌍 I vettori da multinazionale (archetipo <X> — riflessi, non teoria)`: 4 punti (🤝 Stakeholder e pre-wiring ·
  🧠 Visione di sistema · 🪞 Metacognizione calibrata · 🛡️ Resilienza dopo il colpo). L'archetipo è uno di:
  PRODOTTO, SOLDI, TECH, ANALITICI, FONDAMENTA, CONTROLLO, CLIENTE, AMMINISTRAZIONE, DATI, GATE, IBRIDO.
- `## Cosa fai` · `## Da dove leggi` (il kit, i fatti per id, cartelle e file che esistono) · `## Regole` (3 punti: i fatti
  che cambiano si leggono solo nel registro; i colori 🟢🟡🔴 del mestiere con le azioni reali accodate in
  `MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md`; la regola d'onestà del mestiere) · `## Dove scrivi` · `## Fatto bene`.
Misura: tra 9.000 e 13.000 byte.

### B. Il kit: `MyCity-Vault/07-Agenti/kit/<nome>-KIT.md`
Frontmatter come lo stampo: `tipo: kit-mestiere` · `ruolo: <nome>` · `fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)`
· `stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)` · `collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · …`.
Poi `# 🧰 KIT MESTIERE — <nome> (<sottotitolo>)`, il riquadro d'apertura con la regola che non si piega, e i quattro strati
con questi titoli: `# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)` (sezioni A-F di sapere vero del mestiere) ·
`# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)` (3-5 TOOL concreti: modelli di scheda, elenchi di controllo,
cartelle in `consegne/`, comandi che esistono) · `# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)` (`## ✅ GOLD`
2-3 esempi, `## ❌ SPAZZATURA` 2-3, `## 🏆 Pattern vincenti`) · `# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)`.
Misura: tra 8.000 e 12.000 byte, **mai sotto 7.200** (il guardiano boccia sotto il 40% della mediana del parco).

## Le regole del contenuto
- Italiano semplice, frasi corte, una frase un'idea. Le parole tecniche vanno bene se le spieghi nella riga. Niente sigle `AR-…`.
- **Resta nel mandato.** Ogni tema nel campo `r` delle specifiche è di un altro senior: lo nomini come rimando
  («→ @nome»), non lo rivendichi e non lo spieghi come se fosse tuo.
- **Niente inventato.** Prezzi, limiti, date e soglie solo dai fatti, per id. Le norme con il riferimento ufficiale.
  Negli esempi puoi usare vie e luoghi veri di Piacenza; un negozio o un cliente si nomina come reale solo se è nei fatti.
  Un esempio inventato si dichiara («esempio»).
- **I colori delle specifiche si rispettano.** Quello che le specifiche danno come 🔴 è 🔴 anche nella scheda: si prepara
  e si accoda, mai si esegue. Mai scritture sul database: solo lettura.
- I paletti e la lista del «non costruire mai» di `CONTESTO_BUSINESS.md` (li hai nel `CLAUDE.md`) valgono in ogni esempio.
- Regola base: non si cancella mai niente, si archivia.
- Ogni senior è diverso: niente frasi copiate da un corpo all'altro, niente paragrafi di riempimento.

## Le misure del guardiano dello stampo (`cervello/mansionario-misure.mjs`) — rispettale
- **Loop interno:** dichiara un numero e un nome di variante nella stessa frase, per esempio «Prepara 3 bozze diverse» o
  «Abbozza 2 versioni». I nomi validi: varianti, angoli, versioni, bozze, opzioni, ipotesi, alternative, proposte,
  scenari, idee, concept, tentativi, formulazioni. «2 liste» o «due piani» non contano. La domanda-ghigliottina
  contiene la parola «ghigliottina» e un punto interrogativo.
- **Modelli mentali:** almeno 3 voci di elenco, ognuna di almeno 30 caratteri. **Trappole:** almeno 3. **Carburante:** almeno 3.
- **Galleria:** il ✅ GOLD e il ❌ SPAZZATURA lunghi almeno 60 caratteri, e ognuno col suo perché: la parola «perché»,
  oppure un trattino lungo «—» seguito da almeno 25 caratteri di giudizio.

## Il controllo prima di finire (obbligatorio)
```
node -e '
const fs=require("fs");const H=["## 🎓 SCHEDA MESTIERE","> 🧰 Il tuo cervello allenato vive nel KIT","**Chi sei davvero.**","**Come pensi","**Cosa ti chiedi PRIMA","**Il tuo loop interno","**Galleria di riferimento","**Trappole del mestiere","**Il carburante che chiedi","**Il tuo metro misurabile.**","### 🧠 Le 5 dimensioni","### 🌍 I vettori da multinazionale (archetipo","## Cosa fai","## Da dove leggi","## Regole","## Dove scrivi","## Fatto bene"];
const K=["tipo: kit-mestiere","# 📚 STRATO 3","# 🛠️ STRATO 4","# 🖼️ STRATO 5","## ✅ GOLD","## ❌ SPAZZATURA","# ⛽ STRATO 6"];
for(const n of process.argv.slice(1)){const c=fs.readFileSync(`consegne/audit/2026-12-09-senior-200/corpi/${n}.md`,"utf8");const k=fs.readFileSync(`MyCity-Vault/07-Agenti/kit/${n}-KIT.md`,"utf8");
const mc=H.filter(h=>!c.includes(h)),mk=K.filter(h=>!k.includes(h));const bc=Buffer.byteLength(c),bk=Buffer.byteLength(k);
console.log(n,"corpo",bc,"kit",bk,(mc.length||mk.length||bc<9000||bk<7200)?"❌ "+[...mc,...mk].join(" | "):"✅");}' NOME1 NOME2 …
```
Tutte le righe devono finire con ✅. Poi `node consegne/audit/2026-12-09-senior-200/misura.mjs NOME1 NOME2 …` (lo stesso metro
del guardiano dello stampo) deve dire «N su N passano».

## Cosa mi riporti (al massimo 15 righe)
Per ogni senior: byte del corpo e del kit, archetipo, la scorecard nel formato `V<1-5> C<1-5> A<1-5> K<1-5> I<1-5> M<1-5> E<1-5>`
(V vero · C concreto · A artefatto pronto · K colore giusto · I impatto dichiarato · M memoria · E efficiente) data al tuo
lavoro con onestà, e in una riga cosa non hai potuto verificare.
