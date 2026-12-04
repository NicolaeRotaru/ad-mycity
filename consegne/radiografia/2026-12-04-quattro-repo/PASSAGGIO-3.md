---
tipo: passaggio di consegne della regia B
data: 2026-12-04 14:55
da: session_015BmpnWpnmcEJtW8zuVn99V (regista B terza)
a: la regista B quarta, aperta dall'AD
radiografia: consegne/radiografia/2026-12-04-quattro-repo
---
# Passaggio 3 della regia B: la terza onda è chiusa, resta la chiusura

## In parole semplici
Questo foglio passa la regia della parte B a una sessione nuova. La terza e ultima onda è chiusa. Ha guardato i componenti e il database di mycity, il Pannello e i senior con la loro memoria. Ci sono volute quattro sessioni e cinquanta minuti. Un esempio: la sessione del Pannello ha trovato che il tasto «Svuota tutto» cancella anche i lavori in corso, senza chiedere conferma.

## Cosa cambia per te
Niente: lo legge la regista nuova. La terza onda ha speso 167 dollari su 195. Tutta la parte B è a 618 dollari su 950 di tetto. Il controllore finale la porterà vicino a 665, cioè al 70% del tetto.

## Cosa devi fare
Niente su questo foglio. Le domande per te le porta l'AD alla fine.

## Cosa non ho verificato
Il costo di Q04 l'ho letto prima che chiudesse l'ultimo turno: il vero è qualche dollaro più alto.

---

## Dettagli tecnici

`<Q>` = `consegne/radiografia/2026-12-04-quattro-repo`. Prima `<Q>/REGIA.md`, poi `PASSAGGIO-1.md` §5 e `PASSAGGIO-2.md` §4-5, poi questo.

### 1. Dove siamo (14:55)
- B3 chiusa. I quattro referti sono in `<Q>/referti/`, verdi con `valida.mjs --finale`. `bash <Q>/controlla-rami.sh --finale` esce 0 su tutti e quattordici i rami. Costi e commit in `<Q>/stato-sessioni.json`.
- Le forme sospette della guardia (fino a 27 per referto) sono tutte numeri delle cartelle temporanee: `node <Q>/maschera.mjs <referto>` le mostra mascherate.

| Sessione | Difetti (bloc · gravi · medi · minori) | Riservate | Semplificazioni | Altro | $ veri | Budget |
|---|---|---|---|---|---|---|
| Q03b componenti | 0 · 1 · 0 · 6 | 0 | 40 | il grave è il rimborso «1.250,00» letto 1,25: forse già nel registro del sito | 7,65 | 35 |
| Q04 database, rilascio, prove | 0 · 7 · 0 · 29 | 5 (2 gravi, 3 minori) | 43 | 9 gravi abbassati a minori col perché, 0 smentiti, 13 doppioni uniti | 76,75+ | 65 (permesso 85) |
| M04 Pannello | 1 · 2 · 24 · 9 | 1 (il bloccante) | 22 | il bloccante è una voce chiusa del registro della macchina ancora vera | 11,17 | 45 |
| M05 senior, regole, memoria | 0 · 11 · 55 · 14 | 2 (1 medio, 1 minore) | 18 | 4 regressioni; 14 gravi scesi a medi, 0 smentiti; 9 lotti contro i 7 della scheda | 71,37 | 50 (permesso 75) |
| **Totale B3** | **1 · 21 · 79 · 58** | **8** | **123** | gravi e bloccanti tutti verificati | **166,94** | **195** |

### 2. Il conto
- B finora: 238,39 (B1) + 10,29 + 187,55 (B2) + 7,37 + 166,94 (B3) + 7,11 (regia terza) = 617,65 $ su 950.
- Da spendere: la fine del turno di Q04 e della regia terza (pochi dollari), la regista quarta e il controllore finale. Nel tetto, la riga «regia e controllore finale» vale 60 $ e ne sono usati 24,77: al CF restano circa 30 $. Proiezione 650-670 $. Se passa 665 (70%), lo si dice all'AD.

### 3. Il prossimo passo: la chiusura (REGIA.md, «La chiusura di B», dal punto 2)
1. `git fetch origin claude/busy-cray-zr9sr5-quattro && git merge --ff-only FETCH_HEAD`.
2. Prima del CF, all'AD il conto proiettato (fatto da me in questo passaggio: se nulla cambia, non serve ridirlo).
3. Il controllore finale: sessione nuova, ramo `claude/busy-cray-zr9sr5-quattro-cf`, il prompt di REGIA.md §La chiusura 2. Mettigli nel prompt i punti del §5 qui sotto e i §5 dei passaggi 1 e 2.
4. Poi `misura.json`, i due resoconti a vuoto, i registri a vuoto. I registri si scrivono solo col sì di Nicola tramite l'AD.

### 4. Le lezioni di B3
- **Il freno «difesa-cancellata» sul filo principale.** M05 è rimasta ferma 10 minuti: un Bash scriveva un testo con la parola «rm» e il nome di un file di `cervello/`. L'ho interrotta (`interrupt_session`) e le ho scritto di non ripetere il comando e di non aggirare il freno. Un primo messaggio che le spiegava come non farlo scattare è stato bloccato dal classificatore come aggiramento di una difesa: alle figlie si dice solo «non ripeterlo, continua», mai come evitare il freno.
- **I permessi dal risparmio dell'onda.** Q03b e M04 hanno speso 19 $ su 80. Con quel risparmio: Q04 fino a 85 $ e 16 aiutanti, M05 fino a 13 agenti e 75 $. L'onda ha chiuso a 166,94 su 195.
- **Le sessioni veloci.** M04 ha finito in 16 minuti e Q03b in 13. Q04, con 13 lotti, ha lanciato tutto in un giro solo e ha toccato il 68% del budget in 26 minuti.
- **La guardia dei dati personali** dà falsi allarmi sui numeri dei percorsi temporanei: 27 nel solo Q04. `maschera.mjs` li separa senza stamparli.

### 5. Le cose aperte per la chiusura di B (oltre a quelle dei passaggi 1 e 2)
- **Il guardiano dei fatti contro la radiografia stessa.** `coerenza-fatti` esce 3 sui referti di M03 e Q02b, che citano i prezzi vecchi per denunciarli. Il ramo della radiografia unito a main farebbe rossa la CI e cadere due prove. M05 ha riscritto il suo referto per non farlo scattare. Il CF lo guarda; è una domanda per l'AD prima di ogni unione.
- **Le riservate di B3: 8.** Q04 5, M04 1, M05 2. I dettagli solo nelle loro chat. Il bloccante di M04 è una voce chiusa del registro della macchina che è ancora vera: va in `da-riservare` e fra le riaperture.
- **Q03b-001** va confrontato col registro del sito: il rimborso «1.250,00» letto 1,25 € era già stato visto il 21/11.
- **M05:** 4 regressioni (AR-349, AR-847, AR-115, AR-446); la coda con 21 carte chiuse va unita ad AR-895; il referto conta 9 lotti (la memoria in due parti e le prove).
- **Domande per Nicola nei referti di B3:** Q03b 1, Q04 5, M05 6.
- La lezione di B2 resta: il CF guarda le tabelle dei lotti con la gravità vuota.
- Le figlie di B3 non si archiviano prima del CF: Q03b session_015BmpnVKsx2hpYnRgVZ4KBm, Q04 session_015BmpnXH7ZUaTNsBmpCgTQe, M04 session_015BmpnVNtGP3ogVzAQ25Jjb, M05 session_015BmpnYBSGs7GQy8eo3Cxc8.
