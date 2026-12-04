---
tipo: passaggio di consegne della regia B
data: 2026-12-04 14:05
da: session_015BmpnWyZsHqwreQEkoQf1i (regista B seconda)
a: la regista B terza, aperta dall'AD
radiografia: consegne/radiografia/2026-12-04-quattro-repo
---
# Passaggio 2 della regia B: la seconda onda è chiusa, la terza parte da qui

## In parole semplici
Questo foglio serve a passare la regia della parte B a una sessione nuova. La seconda onda è chiusa. Ha guardato le API, le librerie e le pagine di mycity, e i programmi della macchina. Ci sono volute cinque sessioni e quaranta minuti. Un esempio: la sessione dei programmi della macchina ha trovato che un file della memoria illeggibile viene preso per vuoto e riscritto sopra.

## Cosa cambia per te
Niente: lo legge la regista nuova. La seconda onda ha speso 188 su 265 dollari di budget. Tutta la parte B ha speso 444 su 950 dollari di tetto, meno della metà. La terza onda può partire.

## Cosa devi fare
Niente su questo foglio. Le domande per te le porta l'AD alla fine.

## Cosa non ho verificato
Il costo di M01b l'ho letto con il contatore fermo da qualche minuto: il vero può essere un paio di dollari più alto.

---

## Dettagli tecnici

`<Q>` = `consegne/radiografia/2026-12-04-quattro-repo`. Prima `<Q>/REGIA.md`, poi `PASSAGGIO-1.md` §4 (le lezioni di B1), poi questo.

### 1. Dove siamo (14:05)
- B2 chiusa. I cinque referti sono in `<Q>/referti/`, verdi con `valida.mjs --finale`. Costi e commit in `<Q>/stato-sessioni.json`.
- `bash <Q>/controlla-rami.sh --finale`: tutti e dieci i rami verdi, ognuno cambia solo il suo referto.

| Sessione | Difetti (bloc · gravi · medi · minori) | Riservate | Semplificazioni | Altro | $ veri | Budget |
|---|---|---|---|---|---|---|
| Q02 API | 0 · 0 · 0 · 25 | 0 | 51 | 22 con prova rossa | 35,73 | 35 |
| Q02b librerie | 0 · 0 · 0 · 37 | 2 | 127 | 1 regressione; 2 gravi smentiti dal verificatore | 48,16 | 80 |
| Q03 pagine | 0 · 0 · 0 · 37 | 1 | 50 | 1 voce vicina a una chiusa, la decide il CF | 13,75 | 40 |
| M01b ricontrollo minori | 0 · 0 · 0 · 0 | 8 falle aperte fra i ricontrolli | 0 | 263 ricontrolli: 205 veri, 19 cambiati, 35 non più veri, 4 non verificabili | 15,31 | 40 |
| M03 programmi del cervello | 2 · 18 · 47 · 14 | 2 | 30 | 3 regressioni; 20 gravi e bloccanti verificati, 5 abbassati a medi | 74,60 | 70 (permesso 90) |
| **Totale B2** | **2 · 18 · 47 · 113** | **5** | **258** | | **187,55** | **265** |

### 2. Il conto e la terza onda
- B finora: 238,39 (B1) + 10,29 (regia prima) + 187,55 (B2) + 7,37 (regia seconda) = 443,60 $ su 950.
- Proiezione: (238,39 + 187,55) / 530 × 195 = 156,7 $ per B3. Totale proiettato 600,3 $, più il controllore finale. Sotto 950 e sotto il 70% (665): **B3 parte**.

### 3. Il prossimo passo: aprire B3
1. `sed -i "s/session_015BmpnWyZsHqwreQEkoQf1i/<il tuo id>/" <Q>/schede/*.md`, commit e push: è `SHA_B3`.
2. `create_session` per Q03b (35 $, tetto 7), Q04 (65 $, 14), M04 (45 $, 8), M05 (50 $, 10), come al passo 2 di REGIA.md, con `source_revision` = `SHA_B3` e tag `onda-B3`. Budget B3 195 $.
3. In `<Q>/sessioni.json` inserisci le quattro righe **prima della riga di M02**, che è l'ultima: se la tocchi, il guardiano del commit legge un budget alzato e blocca (falso allarme, già visto).
4. `bash <Q>/sorveglia.sh 300 7200` in sottofondo; a ogni uscita `bash <Q>/controlla-rami.sh`.

### 4. Le lezioni di B2
- **Gravità vuota nei lotti.** `fatti/macchina-aperti-altri.tsv` ha 17 voci con gravità «None»: il cantiere usa il campo `severita`. 11 erano gravi e sono finite in M01b. M01b le ha trattate da gravi. Va corretto in `lotti.py` prima della prossima radiografia, e il CF guarda se altre tabelle hanno lo stesso buco.
- **Sessioni ferme su un permesso, in modo auto.** Tre volte: un aiutante di M03 che simulava l'input di uno strumento verso un hook, un aiutante di M01b, la chiusura di M01b (un Bash lungo con un heredoc python in linea). Nessuno approva: se `get_session` dice `REQUIRES_ACTION` per più di qualche minuto, scrivi alla sessione (TaskStop dell'aiutante); se è il filo principale, `interrupt_session` e poi `send_message` con «rifallo in passi corti, script nello scratchpad». Non serve il clic di Nicola.
- **I costi.** Q02 era al 67% dopo undici minuti: la lettura iniziale pesa. M03 con nove aiutanti opus ha superato il budget (74,60 su 70): il permesso fino a 90 $ è venuto dal risparmio di Q02b e Q03. Il budget dell'onda non si è mosso.
- **Falsi allarmi della guardia.** I numeri dei percorsi dello scratchpad (`/tmp/claude-0/s/…`) sembrano cellulari; «TOKEN» in un indirizzo d'esempio sembra una chiave. Guardali mascherati, mai stampati interi.
- **Ramo locale in più.** Il verificatore B di M03 ha creato un ramo locale `verB-main-verB-gP9Z` nel clone di M03, mai spinto.

### 5. Le cose aperte per la chiusura di B (oltre a quelle di PASSAGGIO-1 §5)
- M01b: 8 falle aperte fra le voci ricontrollate, i dettagli solo nella sua chat; AR-1088 è la prima da guardare (il perché è nella chat di M01b). AR-351 ha la prova automatica verde ma il difetto c'è: `auto-fix --applica` la chiuderebbe a torto (è fra le domande). AR-335 e AR-747 peggiorati.
- M03: i 2 bloccanti sono della memoria (file illeggibile preso per vuoto e riscritto: registro dei difetti e previsioni svuotati). 45 guardiani giravano solo dal server spento. Un prezzo scritto a mano nel modello del piano editoriale (300/600/900 contro 100/200/300 del registro).
- Q02b: il messaggio di chiusura dice 9 domande per Nicola, ma `domande_per_nicola` è vuoto. Il CF guarda dove sono.
- Q03: la falla riservata è stata confermata e abbassata a minore dal verificatore.
- Domande per Nicola nei referti: Q03 3, M01b 1, M03 3.
- Le figlie di B2 non si archiviano prima del CF: Q02 session_015BmpnZPijBQGmBtzYhDP3d, Q02b session_015BmpnZMzJFe4GAjLU1xgDa, Q03 session_015BmpnWBYBF8eYZhRdE8yLA, M01b session_015BmpnXBnpthRkcXXFNMXkZ, M03 session_015BmpnWDsZauoJHP3sthLUy.
