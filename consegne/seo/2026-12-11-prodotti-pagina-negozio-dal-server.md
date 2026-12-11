---
tipo: consegna
reparto: seo
data: 2026-12-11 12:15
lavoro: t-7cfd9d
colore: giallo
---

# I prodotti della pagina negozio arrivano già scritti dal server

## In parole semplici
La pagina di un negozio su MyCity mostrava i prodotti solo dopo che il telefono aveva fatto girare il programma della pagina.
Il server mandava il nome, gli orari e la scheda del negozio, ma la griglia dei prodotti arrivava vuota.
Google spesso legge proprio quella prima versione: per lui Pane Quotidiano era un negozio senza prodotti.
Questa correzione fa leggere i prodotti al server e li mette dentro la pagina già alla prima risposta.

## Cosa cambia per te
Quando la unisci, la pagina di Pane Quotidiano dovrebbe uscire dal server con i suoi 5 prodotti in vendita già scritti. «Dovrebbe», perché la prova non ha ancora girato.
Il numero viene dal database del marketplace, letto l'11/12 alle 12:14: 5 prodotti «available» su 5.
Chi cerca, per esempio, «kefir biologico Piacenza» può trovare il kefir anche dalla pagina del negozio, non solo dalla scheda del prodotto.

## Cosa devi fare
Per ora niente: la richiesta di unione è in bozza, perché la prova non ha ancora girato.
Quando una sessione con accesso al registro npm (o i controlli automatici della richiesta) la fa girare rossa senza correzione e verde con, toccherà a te decidere se unirla.
Unirla pubblica subito il sito vero: è una scelta tua.

## Cosa non ho verificato
La prova nuova non ha mai girato, né rossa né verde. Il registro npm è bloccato dalla rete di questa sessione: niente dipendenze, quindi niente vitest e niente controllo dei tipi.
Il sito vero (mycity-marketplace.com) è bloccato dalla rete di questa sessione: non ho potuto aprire la pagina vera.
La chiave della griglia l'ho ricontrollata a mano (AD) contro i valori iniziali della vetrina: coincide. È un controllo a occhio, non un compilatore.
Quanto Google indicizza davvero si vede solo in Search Console, che oggi non è collegata alla macchina.

## Dettagli tecnici
- Richiesta di unione: https://github.com/NicolaeRotaru/mycity/pull/441 (bozza, «NON FINITA»), commit 13f64dc sul ramo claude/vibrant-planck-ip4a7v.
- Nuovo `lib/queries/griglia-del-negozio.ts`: `chiaveDellaGriglia` (una sola definizione della chiave `queryKeys.products.grid`) e `primaDomandaGrigliaNegozio(supa, sellerId)` (sellerId, `relevance`, 96 righe, nessun filtro).
- `components/ProductGrid.tsx`: la chiave della `useInfiniteQuery` passa da `chiaveDellaGriglia`; `limit ?? DIMENSIONE_PAGINA_GRIGLIA`.
- `lib/queries/precarico.ts`: `precaricaNegozio` aggiunge `qc.prefetchInfiniteQuery(primaDomandaGrigliaNegozio(...))` in un `Promise.allSettled`.
- Prova: `tests/unit/la-pagina-negozio-esce-dal-server-coi-prodotti.test.ts` · comando `npx vitest run tests/unit/la-pagina-negozio-esce-dal-server-coi-prodotti.test.ts` · rosso atteso togliendo la riga `qc.prefetchInfiniteQuery(...)`. Esito: NON ESEGUITO.
- Lettura del database (SELECT, 2026-12-11 12:14): 3 negozi pubblici; Pane Quotidiano 5 prodotti «available»; il negozio di prova id ffb27af9-… 0 prodotti; SDG Agenzia 3 prodotti.
- Rete: `registry.npmjs.org` e `mycity-marketplace.com` rifiutati dal proxy della sessione (HTTP 403).
- Ipotesi del senior da provare dopo: `righeLette` attaccato alla pagina potrebbe perdersi nel passaggio server→browser; senza `staleTime` la griglia potrebbe rileggere subito i primi 96 prodotti.
