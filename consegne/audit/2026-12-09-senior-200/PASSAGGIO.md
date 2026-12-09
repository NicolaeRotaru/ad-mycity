---
tipo: passaggio-di-consegne
data: 2026-12-09 04:40
chi: AD, sessione «Senior a 200», ramo ccr-6f06b48f-62l46o
---

# Passaggio di consegne: senior da 136 a 201

Questa pagina serve a chi riprende il lavoro dei senior nuovi senza la mia chat: dice dove siamo e cosa resta.

## In parole semplici
I 65 senior nuovi sono scritti, montati e collaudati: la squadra arriva a 201.
Il lavoro è pronto per essere unito, ma va unito per ultimo, dopo altri due lavori.
Per esempio: se il lavoro del capo del personale cambia ancora, qui si rifà l'unione con un comando già pronto.

## Cosa cambia per te
Niente di nuovo da imparare: i senior nuovi si chiamano come gli altri.
Chi riprende questo lavoro trova qui i comandi in ordine, e non deve rileggere la chat.

## Cosa devi fare
- Unire la richiesta dei senior quando sono entrati il capo del personale e i lavori autonomi.
- Rispondere alle sei domande in fondo a questa pagina, quando hai tempo.

## Cosa non ho verificato
- Nessun senior nuovo ha ancora fatto un lavoro vero.
- Una prova della macchina su 3.888 non gira qui, perché vuole un programma che manca.
- I prezzi di WhatsApp per conversazione: le pagine di Meta non si aprono da questa rete.

## Dettagli tecnici

### Dove siamo (2026-12-09 04:40)
- Nicola ha approvato i 65 ruoli in 9 squadre («Parti, scrittori sul grande»), poi: «il totale è 201 e se è tutto fatto bene apri la pr».
- 65 su 65 scritti, montati e collaudati. `misura.mjs` 65/65; keyword-owner, agent-registry, stampo e deferral verdi; Pannello 23/23; macchina 3884 su 3888 (rossa solo c1, vuole `next`).
- Collaudo di un agente che non li ha scritti: 13 rilievi, 12 corretti. Il 13° è CLAUDE.md (paletto 3 dice ancora «anteprima su WhatsApp»): alla firma di Nicola.
- La #1260 (capo-del-personale, senior 136) è unita in questo ramo, ultima volta a `11fd537`, con `unione-1260.py`. Main unito con #1263 e #1265.
- PR #1264 pronta (non bozza). Ordine di unione della coordinatrice: porta dell'Ufficio, #1260, lavori autonomi (#1267), noi, per ultima la grafica. Il merge è di Nicola.
- 04:35 — il corpo di ogni senior vive solo nel suo file in `.claude/agents/`: `monta.mjs` e `misura.mjs` lo leggono da lì (dalla SCHEDA MESTIERE a prima di «## ⚙️ Come AGISCI»). I corpi della nascita e il brief degli scrittori sono in `archivio/nascita.json` (raccolti alle 05:20: come pagine `.md` il cancello «allarme non accodato» leggeva il segno rosso delle regole dei colori come 61 allarmi). Motivo: il cancello «verdetti senza lettore» (`cervello/cancello-stop.mjs`, AR-478) misurava 65 file nuovi in `consegne/` come testi per Nicola.
- CI della #1264: due rossi vengono dalla #1260 (mutazione di AR-1435, malattia-nuova in `consegne/audit/2026-12-09-collaudo-capo-personale-prove/`). Spariscono quando la #1260 è in main e qui si unisce main.

### Se la #1260 cambia ancora o entra in main
Le unioni si fanno a commit unico («squash»): se la #1260 è già in main, si unisce `origin/main`, non il suo ramo.
1. `git fetch origin main && git merge origin/main` (oppure il ramo `claude/gallant-volta-k3tn0q` se la #1260 non è ancora entrata).
2. Sui conflitti: `python3 consegne/audit/2026-12-09-senior-200/unione-1260.py`. Conteggi al totale vero: 201.
3. `node consegne/audit/2026-12-09-senior-200/monta.mjs` (idempotente: rifà intestazione, porta e coda comune presa da `siti-clienti.md`).
4. `node cervello/genera-squadra-ufficio.mjs`, `node cervello/chiusura-loop.mjs --sonda`.
5. Guardiani: `keyword-owner-check`, `agent-registry-check`, `stampo-check`, `deferral-agenti`, poi `misura.mjs`.
6. Prove: `node --test --test-concurrency=4 --test-reporter=tap 'cervello/test/*.test.mjs'` e `node cervello/test-pannello.mjs`.
7. `node cervello/radiografia-in-corsa.mjs` e `node cervello/cancello-stop.mjs`; poi commit e push.

### Dopo l'unione dei lavori autonomi (#1267)
La riga della Carta cambia in tutti i mansionari («PRESO: t-xxxxxx entro AAAA-MM-GG · perché»). Dopo che Nicola sceglie e la #1267 entra:
merge di main, `monta.mjs`, `node cervello/carta-caccia.mjs --scrivi`, prova `ufficio-caccia`. Non prima.

### Correggere un senior nuovo
Si corregge il suo file in `.claude/agents/<nome>.md`, fra la SCHEDA MESTIERE e la parte comune. Intestazione e porta vengono da `specifiche.json`: lì si cambiano descrizione (`d`), porta (`p`, `q`) e rimandi (`r`), poi `monta.mjs`.
Se `misura.mjs` dice che un loop non dichiara le versioni: nel passo del loop scrivi «2 versioni», «2 ipotesi» o «2 proposte» (le parole del metro sono in `cervello/mansionario-misure.mjs`).

### Il coordinamento con le altre sessioni
- Coordinatrice: «Coordinamento sessioni pagina ufficio», session_01R8112L5J5Chpf7sAHpqzYK. Una riga quando cambia lo stato della PR, e una PRIMA di toccare un file che non è nostro.
- I nostri file: schede nuove, kit, AGENTI.md, ORGANIGRAMMA.md, squadra.json. Mai Ufficio.tsx né lib/ufficio/pianta.ts.
- Niente card nuove in AZIONI-IN-ATTESA.md senza toglierne altrettante; in LAVORO-APERTO.md solo righe aggiunte, mai spostate.

### Da portare a Nicola alla fine
1. Paletto 3: CLAUDE.md dice ancora «anteprima su WhatsApp», mentre il registro (`prodotto.paletti`, 1/11) dice «sul sito, dopo un avviso».
2. Dal 7/12 sul marketplace entrano solo le attività alimentari (`negozi.ingresso`), ma i servizi di SDG sono per tutte.
3. Il listino (`pricing.abbonamento`) non nomina le risposte ai commenti né gli elenchi fuori da Google: per ora non si promettono.
4. Bandi: `negozi.prima-ondata` (1/11) dice «nessun bando aperto», `bando.hub-urbano-2026` (4/12) lo dà aperto fino all'11/1/2027. I senior dicono «annunciato» finché Nicola non risponde.
5. Le pagine dei prezzi di WhatsApp su developers.facebook.com non si aprono da questa rete: i costi per conversazione restano da verificare.
6. Il totale: 201 come chiesto. Se un giorno servono 200 esatti, si lascia fuori un ruolo: la proposta è da fare.
