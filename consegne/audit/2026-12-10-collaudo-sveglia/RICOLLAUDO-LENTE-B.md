# Ricollaudo lente B, «nasce rotto?»: la sveglia dei senior dopo la riparazione

**Verdetto: REGGE.** I tre guasti gravi di prima non si ripresentano.
Restano due difetti minori, nessuno blocca il montaggio.

## In parole semplici
- Il 21, ricaricato col comando del LEGGIMI, resta in vero: gli avvisi degli ordini fermi continuano ad arrivare.
- Col 28 spento la coda non si riempie più: una riga all'ora, non otto.
- L'ordine di accensione ora è scritto nel LEGGIMI e nel PIANO.
- Gli altri flussi si costruiscono e si ricaricano identici a main.

## Cosa cambia per te
- Il montaggio può andare avanti: il ricarico del 21 non lo spegne più.
- Il primo difetto minore c'era già prima della riparazione: col 28 rotto arriva un falso «funziona di nuovo».
  Per esempio: il 28 è spento dalle 8 di mattina. Alle 22:07 ti arriva «✅ La sveglia dei senior funziona di nuovo», ma è falso. Alle 07:07 il 99 ti riscrive il guasto.
- Il secondo è nato con la riparazione. Tocca solo l'elenco delle ultime sveglie nella pagina Ufficio.

## Cosa devi fare
- Niente subito. I due minori si possono riparare prima di mettere la sveglia in vero.
- La card #338 per l'accensione deve portare l'ordine scritto nel LEGGIMI.

## Cosa non ho verificato
In fondo, alla sezione con lo stesso nome. In breve: niente n8n vero, niente Supabase vero, niente browser.

---

## Dettagli tecnici

Collaudati: N8N `8e79fbd` e AD `9e99f86ee`.
Il delta parte da `55d9a6f` per N8N e da `397d72173` per l'AD, cartelle `pannello` e `cervello`.
Collaudatore: QA nuovo, non ha costruito né riparato il pezzo. Finito il 2026-12-10 alle 19:50, ora di Piacenza.

## I gravi di prima, rilanciati

| Difetto | Esito | La prova |
|---|---|---|
| **D1** · il ricarico rimetteva il 21 in prova | **Regge** | n8n finto, con il 21 vivo costruito dal codice di main con `--vero`: 12 nodi, senza la voce SVEGLIA, com'è oggi |
| **D2** · una riga in errore a ogni chiamata col 28 che rifiuta | **Regge** | le rotte vere, con un database finto e un orologio finto per 24 ore |
| **D8** · col 28 vecchio l'AD leggeva la sveglia come scritta da Nicola | **Regge come documento** | LEGGIMI 28c, «in quest'ordine», passi 1-4, e PIANO. Nel codice non c'è un blocco. La card #338 non esiste ancora (passo 3 del PIANO) |

### D1 nel dettaglio (`ricollaudo/prove/ricarico.mjs d1`)

Ogni variante è stata lanciata su main e sul ramo.

| Variante | main | ramo |
|---|---|---|
| V1 · il comando del LEGGIMI così com'è (`--manda`) | PUT, `MODALITA=prova`: **Telegram tace** | PUT, `MODALITA=vero` e `SVEGLIA=spenta`. Stampa «Tengo MODALITA=vero dal flusso vivo…» e «Il flusso vivo non ha SVEGLIA: resta spenta» |
| V2 · `GET /workflows` senza nodi per nessun flusso | exit 1, nessun PUT | exit 1, nessun PUT |
| V3 · il 21 sulla seconda pagina dell'elenco | PUT in prova | PUT in vero |
| V4 · MODALITA scritta come espressione `={{ 'vero' }}` | PUT in prova | exit 1 «non scelgo da solo», nessun PUT |
| V5 · solo il 21 senza nodi | PUT in prova | exit 1 «Non riesco a leggere il Config…», nessun PUT |

- **V2 si ferma da sola, e non per merito della riparazione.** Il messaggio è `Cannot read properties of undefined (reading 'find')`. `pezziDaN8n` usava già i nodi presi dall'elenco (`m12.nodes.find`, per la chat Telegram) e cade prima: è così anche su main.
- **Il PUT di V1 è identico a quello di `--manda --vero`**, byte per byte, a meno degli id.
- **Gli altri flussi non cambiano.**
  - Li ho costruiti con `--scrivi` da main e dal ramo, e confrontati a meno degli id.
  - Sono **identici**: 16 attività, 17, 18, 19, 21b, 22, 23, 24, 25, 28b, 32, 97, 98, i 2 file di chiedi-all-ad, pezzi 92 e 94.
  - Il 14 non usa il pezzo cambiato: `comune.mjs` aggiunge solo funzioni, più l'opzione `tieni`, che di serie è vuota.
  - Il 28 è diverso da main ma identico al lotto prima della riparazione: è la fonte «sveglia» del lotto.
  - Con `--manda` contro il n8n finto, 16, 21b, 22, 24, 25, 98 e 28b mandano a n8n lo stesso corpo e stampano le stesse righe su main e sul ramo. Il 28 cambia solo per la fonte «sveglia» del lotto.
- **Il 21 con la sveglia spenta (`confronta-21`)**: 6 scenari su 6 uguali. Stessi messaggi, stessa memoria, 0 chiamate. In più gira solo il bivio.
- **Il 28 (`confronta-28`)**: 8 fonti su 8 identiche. Cambia solo `fonte: "sveglia"`.
- **Mutazioni.** Ho tolto `tieni: TIENI_21` dal 21: 6 prove su 8 di `ricarico-tiene-modalita` diventano rosse. Ho rimesso il vecchio costruisci nel 28c: diventano rosse 2 su 8.

### D2 nel dettaglio (`ricollaudo/prove/porte-ricollaudo.test.mjs`)

- **La prova di prima (8 giri allo stesso istante)**: 2 righe e 2 invii, contro 16 e 16.
- **24 ore finte col 28 spento (404).**
  - Le chiamate: il 21 ogni 15 minuti con un rosso, il 28c ai minuti 7, 22, 37 e 52, e un giallo nella caccia.
  - Sul ramo: **24 righe, 24 invii, nessun 503**. Una riga all'ora, sempre.
  - Lo stesso scenario sul codice prima della riparazione: **156 righe**.
- **Mutazione**: senza `nonPartite` nella rotta, 2 prove diventano rosse.
- **La testa nuova delle righe la riconoscono tutti quelli che leggono la coda.** Prove sul testo peggiore, 13.628 byte:
  - orfani: una sveglia ferma da 70 minuti si chiude, «Chiuso dal giro degli orfani.»;
  - caccia: `compitoPerCaccia` legge la riga, e il TROVATO diventa un lavoro di operations;
  - `leggiCompito`: chi è AD;
  - turno: la sua ricerca non prende la sveglia;
  - sveglia: la sua ricerca non prende il turno;
  - `ferma.ts`, `store.ts` e il 28 (`controlla-compito.js`) guardano solo l'inizio «[ufficio] ».
  - Il 28b non legge le teste: legge solo le risposte del Pannello.

### Il 502 del controllo 2b davanti al 28c (`cammina-28c.mjs` sulle risposte vere della rotta)

La sequenza dentro un'ora:
1. `:07` rifiutata (502): **va al 99**.
2. `:22` ferma dal 2b (502, stesse parole): niente.
3. `:37` il lavoro della caccia non c'è più (200 «niente»): **su Telegram «✅ La sveglia dei senior funziona di nuovo»**. È falso: il 28 è ancora spento.
4. `:52` di nuovo ferma (502): **va al 99 un'altra volta**.

**In un'ora: 2 avvisi al 99 e 1 messaggio su Telegram.**

Nelle 24 ore finte, invece, il 28c riceve 60 risposte 502 e 36 risposte 200: queste ultime arrivano di notte, perché il giallo tace dalle 22 alle 7. Arrivano 2 avvisi al 99, alle 08:07 e alle 07:07 del giorno dopo, e 1 «funziona di nuovo», alle 22:07. Sul codice prima della riparazione il conto è **identico**, quindi il 2b non aggiunge avvisi. È il difetto m1 qui sotto.

## Difetti nuovi

### m1 · MINORE · Col 28 che rifiuta, il 28c scrive a Nicola «funziona di nuovo» quando non c'è niente da svegliare

- **Cosa succede.**
  - Il 28c prende qualunque 200 con `ok: true` come la prova che la sveglia è guarita, anche un «niente», che non ha mandato niente a n8n.
  - Col 28 spento e la sveglia in vero, ogni sera alle 22:07 arriva un falso «✅ funziona di nuovo».
  - Ogni mattina alle 07:07 il 99 ridice il guasto.
  - Lo stesso succede di giorno, se il lavoro in attesa sparisce: qualcuno lo prende, oppure la caccia supera gli 8 secondi.
- **Comando.** `node ricollaudo/prove/cammina-28c.mjs "$(cat ricollaudo/out/seq-24h.json)"`. Le risposte vengono da `porte-ricollaudo`, prova «RICOLLAUDO D2 seq».
- **Uscita vera.** `:07 risposta 200 → … Telegram: "✅ <b>La sveglia dei senior funziona di nuovo.</b> Nessuno da svegliare. Scartati 1: 1 sil…"` e poi `TOTALE in 96 giri: al 99 2, su Telegram 1`. Sul codice di prima l'uscita è la stessa.
- **Capita da solo?** Sì, ma solo con la sveglia in vero e il 28 che rifiuta. Al montaggio no: in prova non si manda niente. È nato col lotto, non con la riparazione.
- **Rimedio.** Dopo un guasto, il 28c dice «funziona di nuovo» solo alla prima sveglia presa davvero (`via: "ad"`), oppure in prova. Un «niente» lascia il guasto ricordato.

### m2 · MINORE · Il segno nuovo «Sveglia dei senior» prende anche i compiti di Nicola che parlano della sveglia

- **Cosa succede.**
  - Il filtro della coda adesso è `like.[ufficio]*Sveglia*dei*senior*`; prima era `…sveglia*dei*senior*partita*da*sola*`.
  - Così un compito di Nicola come «perché la Sveglia dei senior non ha svegliato operations?» entra nella lettura.
  - La conta per sveglia (`eSveglia`) lo scarta, quindi i tetti sono giusti.
  - Però la pagina legge solo 10 righe per «le ultime sveglie», e scarta *dopo* averle lette: quei compiti rubano posti.
  - Contano anche per il tetto delle 200 righe, ma servirebbero 200 compiti così in 24 ore.
- **Comando.**
  ```
  cd ad-mycity && node --test --test-name-pattern="RICOLLAUDO segno" ../ricollaudo/prove/porte-ricollaudo.test.mjs
  node --no-warnings --import ./ricollaudo/prove/carica.mjs ricollaudo/prove/testo-sveglia.mts
  ```
  Il secondo comando si lancia dalla cartella `collaudo-b`.
- **Uscita vera.**
  - `RICOLLAUDO segno: sveglie nella coda 3, mostrate: 0`.
  - `…compito di Nicola che nomina «la Sveglia dei senior» matcha il LIKE della sveglia: true | eSveglia: false | prima, col segno vecchio: false`.
- **Capita da solo?** Sì, appena Nicola scrive all'Ufficio della sveglia, e nei primi giorni di prova è probabile. L'effetto è solo sul riquadro: mostra meno sveglie, o nessuna.
- **Rimedio.** Cercare la testa intera, cioè passare a `leggiCompitiUfficioColSegno` le parole «Sveglia dei senior per «AD» · partita da sola». Oppure leggere più righe e tagliare a 10 dopo `eSveglia`.

## Cosa non ho verificato

- **n8n vero.** Non so se il `GET /workflows` dell'istanza dà i nodi. Il codice lo dava già per scontato in `pezziDaN8n`, e se mancano il costruttore si ferma (V2). Non ho visto un PUT vero.
- **Il `like` del Supabase vero.** L'ho simulato con la stessa espressione della prova.
- **La fila delle sveglie (`inFila`) su più istanze Vercel.** Il caso: due chiamate in coda, 8 secondi di caccia più 10 di invio ciascuna, contro un `maxDuration` di 30. Non l'ho misurato. Con il 21 e il 28c sfasati di 7 minuti non dovrebbero incrociarsi.
- **Fuori mandato.** I minori di prima, da D3 a D7. Il riquadro in un browser. Le suite intere: le ha lanciate il chiamante.
- **Un falso rosso, solo mio.** La vecchia prova «caccia lenta» dava 17.509 ms. Il mio finto rallentava ogni lettura senza «sveglia» minuscolo, e ora il segno è maiuscolo. Corretto il filtro, dà 8.034 ms: è verde.

## Tracce

- Tutto sta in `/tmp/claude-0/s/179154724192/scratchpad/collaudo-b/ricollaudo/`:
  - `prove/`: ricarico, confronta-21 e 28, porte-ricollaudo, porte-vecchio, porte-mut, cammina-28c, testo-sveglia, carica;
  - `out/`: i flussi costruiti e le sequenze delle risposte;
  - `n8n-main`, `n8n-vecchio`, `ad-vecchio`, `ad-mut`, `n8n-mut`: estratti con `git archive`. I `node_modules` sono collegati a quelli della copia AD.
- Nessuna modifica alle copie, nessun commit.
- Nessuna chiamata a n8n, Pannello, Supabase o Telegram veri.
