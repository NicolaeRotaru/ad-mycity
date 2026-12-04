---
tipo: passaggio di consegne della regia B
data: 2026-12-04 13:28
da: session_015BmpnW3DcqnzLUCVrMvQ9q (regista B, prima)
a: la regista B nuova, aperta dall'AD
radiografia: consegne/radiografia/2026-12-04-quattro-repo
---
# Passaggio 1 della regia B: la prima onda è chiusa, la seconda parte da qui

## In parole semplici
Questo foglio passa il lavoro dalla prima regista B alla seconda. La prima ha superato la misura di una regia corta. La prima onda ha guardato i soldi di mycity, N8N, SDG e la macchina con cinque sessioni, ed è chiusa. Un esempio: la sessione dei soldi di mycity ha trovato che chi sceglie il ritiro in negozio e lascia vuota la via non riesce a ordinare.

## Cosa cambia per te
Niente: lo legge la regista nuova. La prima onda ha speso 238 dollari su un budget di 265, cioè il 90%, e la prova della prima onda è passata. La seconda onda può partire.

## Cosa devi fare
Niente su questo foglio. Le decisioni che toccano a te le porta l'AD: la prima è il dato personale nella storia pubblica del deposito.

## Cosa non ho verificato
Il costo finale di M01 l'ho letto mentre stava chiudendo, e quello di M02 aveva il contatore fermo per tredici minuti. Il conto vero dell'onda può essere qualche dollaro più alto.

---

## Dettagli tecnici

`<Q>` = `consegne/radiografia/2026-12-04-quattro-repo`. Leggi prima `<Q>/REGIA.md` (scelte di Nicola, onde, soglia, chiusura), poi questo.

### 1. Dove siamo (13:28)
- Onda B1 chiusa. I cinque referti sono in `<Q>/referti/`, presi dai rami e tutti verdi con `valida.mjs --finale`.
- La guardia dei rami ora è un file della cartella: `bash <Q>/controlla-rami.sh [--finale]`. Verifica che ogni ramo cambi solo il suo referto, lancia `valida.mjs`, conta le forme di dati personali o chiavi in chiaro. La prova del mutante è fatta: con una partenza sbagliata diventa rossa ed esce 1.
- Il ramo della regia è `claude/busy-cray-zr9sr5-quattro`. Dentro ci sono anche le due correzioni dell'AD per la CI (6eb9e1c e 658c339): le schede con i quattro blocchi e senza parole d'allarme.

| Sessione | Difetti (bloc · gravi · medi · minori) | Riservate | Semplificazioni | Altro | $ veri (get_session) | Budget |
|---|---|---|---|---|---|---|
| Q01 soldi e ordini | 0 · 2 · 0 · 31 | 0 | 111 | 2 regressioni minori | 63,93 | 70 |
| N01 N8N | 0 · 7 · 0 · 49 | 3 | 53 | prove su copie: 402/404, 24/24, 137/143 | 66,40 | 75 (permesso 80) |
| G01 SDG, fatti, segreti | 4 · 7 · 0 · 31 | 6 | 10 | 41 fatti, 19 non tornano | 30,91 | 35 |
| M01 ricontrollo gravi | 0 · 1 · 0 · 0 | 1 + 8 fra i ricontrolli | 0 | 111 ricontrolli, 1 regressione (AR-281) | 43,64 | 50 (permesso 55) |
| M02 macchina che agisce | 0 · 7 · 15 · 13 | 4 | 0 | 1 regressione (AR-780) | 33,51 | 35 (permesso 45) |
| **Totale B1** | **4 · 24 · 15 · 124** | **14** | **174** | | **238,39** | **265** |

- Tutti i gravi e i bloccanti nuovi hanno un verificatore nuovo, tranne due chiusure di M01 (AR-1163, AR-1172). Quelle sono `non_verificabile`, perché il verificatore si è fermato sul freno: le rifà il controllore finale.
- I ricontrolli di M01 sono 111 su 111: 68 ancora veri, 35 cambiati, 7 non verificabili, 1 non più vero (AR-880). Quattro chiusure proposte sono state smentite dai verificatori.
- Le domande per Nicola stanno in `domande_per_nicola` di ogni referto: Q01 3, N01 4, G01 4, M01 4, M02 1. Vanno nel resoconto finale e in AZIONI-IN-ATTESA nello stesso ramo, per la regola ALLARMI della CI.

### 2. La soglia del pilota: passata
- B1 è costata 238,39 $, sotto i 530 (il doppio di 265).
- Il conto proiettato è 238,39 / 265 × 460 + 238,39 = 652,2 $, sotto gli 890.
- Ci sono 4 bloccanti e 24 gravi verificati da un agente nuovo.
- Regia fin qui 10,29 $. Il totale di B è 248,68 $ sui 950 del tetto (26%).

### 3. Il prossimo passo: aprire B2
1. Nelle schede c'è l'id della regista vecchia. Cambialo col tuo: `sed -i "s/session_015BmpnW3DcqnzLUCVrMvQ9q/<il tuo id>/" <Q>/schede/*.md`, poi commit e push. Quello è `SHA_B2`.
2. Apri `create_session` per Q02 (35 $, tetto 8), Q02b (80 $, 14), Q03 (40 $, 8), M01b (40 $, 10) e M03 (70 $, 12), come al passo 2 di «Come si apre una figlia di B» in REGIA.md, ma con `source_revision` = `SHA_B2` e il tag `onda-B2`. Il budget di B2 è 265 $.
3. Aggiungi le cinque a `<Q>/sessioni.json` con `onda: "B2"`, `partenza: SHA_B2` e l'ora. La guardia legge la partenza da lì.
4. Poi la sorveglianza muta: `bash <Q>/sorveglia.sh 600 7200` in sottofondo. A ogni uscita lanci `bash <Q>/controlla-rami.sh`.

### 4. Le lezioni di B1 (già nelle regole, LEGGIMI §4-bis)
- **Il freno «difesa-cancellata»** ferma ogni comando che cancella (`rm`, `git rm`, anche dentro un heredoc) e nomina un file di `cervello/`. In B1 ha fermato M01 e M02 più volte, e due volte è servito il clic di Nicola o un TaskStop. Non si aggira. Chi si ferma lo ferma col TaskStop, e la voce va al controllore finale. Il controllore finale lo troverà sulle chiusure AR-1163 e AR-1172: deve saperlo prima.
- **Il costo nel referto è basso** se la sessione lo legge prima di chiudere. Q01 ha scritto 52,59 $, ma il vero era 63,93. Per i conti usa `get_session` dopo l'ultimo push.
- **I verificatori a gruppi per argomento** (2-3 voci ciascuno, mai chi ha trovato) hanno tenuto dentro i tetti. Sopra il tetto della scheda ho dato permessi presi dal risparmio dell'onda: N01 fino a 15 subagenti e 80 $, M01 15 e 55 $, M02 8 e 45 $. Il tetto di B (950 $) non si è mosso.
- **Un riavvio del contenitore** (M02, epoch 2) non ha perso i lotti: la sessione li ha ripresi dalle trascrizioni.
- **Un grave non verificato non si abbassa a minore**: resta grave con `verificato: false` per il controllore finale.

### 5. Le cose aperte per la chiusura di B
- **Il dato personale nella storia pubblica** (G01-042, riservata): lo porta l'AD a Nicola. I dettagli stanno solo nella chat di G01. Le sessioni non toccano niente.
- Due note sulla macchina, viste da G01 e M02: lo strumento SendMessage non ha una guardia. Vanno nel resoconto.
- G01-040: il guardiano dei fatti non guarda CLAUDE.md né le altre tre repo, ed è la causa comune dei 19 fatti che non tornano.
- Il sito SDG è online solo su un indirizzo di prova, con il modulo spento. I suoi tre bloccanti diventano veri quando si mette l'email (condizione dell'azione #269).
- `get_session` di M02 segnala `unpushed_work: true`. Il suo ramo ha comunque solo il referto: alla chiusura di B, prima di archiviarla, chiedile cosa resta.
- Le figlie di B1 non si archiviano prima del controllore finale: le falle stanno nelle loro chat (Q01 session_015BmpnX8CXrKgmkryz6EvNy, N01 session_015BmpnYjPeENag86UgzcZ2f, G01 session_015BmpnZVfR1WqTi3t9N2r4p, M01 session_015BmpnXEXXkTH7wea41p6mV, M02 session_015BmpnWmbHoFinr9h3KuP6N).
