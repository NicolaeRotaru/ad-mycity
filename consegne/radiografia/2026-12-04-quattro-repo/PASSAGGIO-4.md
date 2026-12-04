---
tipo: passaggio di consegne della regia B
data: 2026-12-04 16:45
da: session_015BmpnWWr2aG9MyNokif9mE (regista B quarta)
a: la regista B quinta, aperta dall'AD
radiografia: consegne/radiografia/2026-12-04-quattro-repo
---
# Passaggio 4 della regia B: il controllo finale è fatto, resta la chiusura

## In parole semplici
Questo foglio passa la regia della parte B a una sessione nuova. Il controllore finale ha finito alle 16:33: tre prove a sorpresa su tre reggono, i lotti ci sono tutti. Restano da finire i resoconti, la memoria e la richiesta di unione. Un esempio di quello che resta: nel resoconto la sezione del controllo finale è ancora un segnaposto.

## Cosa cambia per te
Niente: lo legge la regista nuova. La parte B è a 656 dollari su 950, il 69% del tetto.

## Cosa devi fare
Niente su questo foglio. Le domande per te le porta l'AD.

## Cosa non ho verificato
Il cancello del lotto sull'ultima versione: l'ho lanciato, ma alle 16:45 girava ancora.

---

## Dettagli tecnici

`<Q>` = `consegne/radiografia/2026-12-04-quattro-repo`. Leggi `<Q>/REGIA.md` («La chiusura di B»), poi questo. Il prima è nei passaggi 1-3 e in `CF.md`. Prima del primo commit: `git fetch origin claude/busy-cray-zr9sr5-quattro && git merge --ff-only FETCH_HEAD`. La copia può partire staccata: `git checkout -B claude/busy-cray-zr9sr5-quattro`.

### 1. Fatto da me (commit 54f2396)
- Il guardiano dei fatti esce 0: riscritte senza le cifre vecchie M03-056 (titolo) e Q02b-045 (`come`).
- Il controllore finale (session_015BmpnXPZVmpskUwrreGPyE, ramo `…-quattro-cf`, 20,79 $): `<Q>/controllo-finale.json` è nella cartella. Rami verdi, prove Q04-051, M05-082 e G01-033 reggono, lotti tutti fatti.
- **La riservatezza.** Il controllore ha trovato 5 voci con un dettaglio di falla in chiaro e 19 dubbie. Ho portato nella forma riservata M02-007, M04-005, Q04-021, Q04-034, e fra le dubbie M02-018, Q02b-148, N01-009. Ho reso generico il testo di N01-098 e la `dimensione` di Q04-015, Q04-022 e Q04-032. Ho tolto i rimandi in M04 e nella copertura di M02 e M04. Le altre dubbie restano pubbliche: regole di lavoro o difese interne, senza un attacco da fuori. Riservate di B: 34.
- **Le sei carte di domande** non sono in `AZIONI-IN-ATTESA.md`: la coda era a 199.825 caratteri su 200.000, e con le carte cadevano due prove del cancello. Stanno in `<Q>/carte-da-accodare.md`, numeri dal 293 al 298. L'archivio delle 21 carte chiuse vuole la firma di Nicola (M05-002, doppione di AR-895).
- `misura.json` coi costi veri; `registri-a-vuoto.json` coi doppioni decisi dal controllore; i due resoconti in `consegne/audit/` con `si-capisce` verde.

### 2. Da dire all'AD subito, se io non ci arrivo
I dettagli delle otto voci restano nella storia pubblica: nei rami delle figlie e nei commit di questo ramo prima di 54f2396. Riscrivere o cancellare un ramo lo decide Nicola. L'ho scritto all'AD nel messaggio di passaggio.

### 3. Cosa resta, in ordine
1. Leggere il verdetto del cancello: `node cervello/cancello-lotto.mjs` (dura più di due minuti, in sottofondo). Il cancello riscrive i file di `MyCity-Vault/90-Memoria-AI/auto-coscienza/`: non vanno committati, si rimettono con `git checkout --`. Il typecheck del Pannello esce 2 senza `npm ci --prefix pannello`.
2. Il resoconto `consegne/audit/2026-12-04-radiografia-quattro-repo.md`:
   - §6, il segnaposto `<!-- CF -->`: verde, 3 prove su 3, 24 segnalazioni della riservatezza (8 voci portate nella forma riservata), 6 doppioni uguali e 25 simili, gravità vuota su 79 voci (11 gravi senza secondo controllo, in M01b), la voce chiusa di M04-004 da riaprire, le 4 regressioni di M05 confermate, AR-351 confermato, AR-335 e AR-747 peggiorati.
   - §9, i segnaposti `<!-- REGIA_CF -->` (58,72 $) e `<!-- TOT_B -->` (656,01 $, più la regia quinta).
   - §1 e §5, le riservate: macchina 17, mycity 12, N8N e SDG 5, totale 34.
   - §8, le domande di Q02b: non sono 9. È una scelta sola: riaccendere la carta solo dopo aver sistemato la rotta della carta (voce già aperta nel registro del sito). Va anche nella carta #296, punto 10, di `carte-da-accodare.md`.
   - «Cosa non ho verificato» in cima: togliere la frase sulle nove domande di Q02b.
   - Poi `node cervello/si-capisce.mjs` e `node cervello/coerenza-fatti.mjs` (exit 0).
3. La memoria: `STATO.md` (un riquadro in cima), `LAVORO-APERTO.md` (la riga della radiografia, circa alla riga 257, più N8N con 58 voci e SDG con 24, che non hanno un registro), `DECISIONI.md` (in fondo: il guardiano non toccato, le frasi riscritte, il controllore oltre il 70%, le carte fuori dalla coda, le 8 voci riservate), poi l'ESITO con `node cervello/chiusura-loop.mjs registra …`.
4. `node cervello/cancello-lotto.mjs` verde, poi la PR NicolaeRotaru/ad-mycity#1204 fuori dalla bozza. Mai unire.
5. Il messaggio finale all'AD con «Il punto adesso». Poi, solo dopo, si possono archiviare le 14 figlie e il controllore. M02 dice ancora `unpushed_work: true`: il controllore ha visto che nel ramo non manca niente.

### 4. Il conto (misura.json)
Sessioni 597,29 $ (B1 239,80 · B2 188,90 · B3 168,59). Regie 13,02 + 9,29 + 8,95 + 6,67 (la mia, letta dopo un riavvio del worker: il vero è più alto). Controllore 20,79. Totale 656,01 $ su 950. La quota settimanale è «allowed_warning», senza extra.
