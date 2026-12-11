---
data: 2026-12-11 17:16
chi: consulente-bancario
colore: verde (il controllo) · giallo (la correzione del sito, la fa il reparto tecnico)
---

# Il bonifico del lunedì al fornaio rischia di partire più basso del dovuto

## In parole semplici

Il mio campo sono i rapporti di MyCity con le banche.
Oggi MyCity non ha una partita IVA e non incassa niente: è la strada B, scelta l'11/12 alle 00:10.
Quindi non c'è un conto aziendale da aprire, né condizioni da trattare con una banca.
Il mio obiettivo nel foglio, «conto corrente aziendale attivo», oggi non si può raggiungere.

C'è però un movimento di banca vero, ogni settimana.
Il lunedì Nicola fa un bonifico dalla sua banca al negozio, con i contanti delle consegne.
Con la strada B quel bonifico deve essere intero: niente 10% trattenuto.
La pagina del sito che dice a Nicola quanto versare, secondo il codice che ho letto, toglie ancora il 10%.

Detto in un altro modo: se Nicola copia la cifra della pagina, il fornaio riceve meno di quanto gli spetta.

## Il lavoro trovato

**Controllare la cifra del bonifico del lunedì prima di farlo, finché il sito non è corretto.**

La prova, in tre passi.

1. La regola. Dall'11/12 la commissione è sospesa e «il bonifico del lunedì al negozio è intero». Fonte: il registro dei fatti, alla voce della commissione.
2. La pagina. La pagina degli incassi da versare somma la «quota del negozio» scritta su ogni ordine. Per i ritiri pagati al banco toglie anche la commissione dell'ordine. Nel codice di stamattina (aggiornato l'11/12 alle 09:57, ora di Piacenza) non c'è nessun interruttore per la strada B.
3. Il lavoro aperto lo sa già, ma a metà. Dice «il codice del sito trattiene ancora il 10%, e va messo a zero prima di accendere la carta». Il bonifico in contanti però c'è già adesso, a carta spenta.

Un esempio coi numeri veri. L'ordine di Pane Quotidiano del 1/12 vale 18 euro di merce (fonte: la coda delle azioni, card della partita IVA). Con la strada B il fornaio deve ricevere 18 euro. Se la quota scritta sull'ordine è al 90%, la pagina dice 16,20 euro. Mancano 1,80 euro, il 10%.

È poco in euro, ma è l'unico negozio vero. Un bonifico più basso del dovuto, senza spiegazione, è il modo più rapido di perdere la sua fiducia.

Passa le cinque domande?
- Abitudine: Nicola controlla una cifra prima di fare il bonifico, come fa già col tasto «Bonifico fatto».
- Negozio che incassa: Pane Quotidiano riceve il giusto, il lunedì, già dal prossimo.
- Paletti: nessuno rotto. Anzi, rimette in regola il «contanti interi al negozio».
- Fatica: nessuna per il negozio. Per Nicola, un conto a mano di un minuto.
- Cassa: si vede al primo lunedì, il 14/12.

## Cosa ho già fatto

- Ho letto la regola nel registro dei fatti e la pagina del sito che calcola il bonifico. Solo lettura.
- Ho preparato il controllo a mano per Nicola, qui sotto.

**Il controllo del lunedì, finché il sito non è corretto.**
Per ogni negozio: somma il valore della merce degli ordini consegnati la settimana prima e pagati in contanti. Togli solo i rimborsi. Non togliere il 10%. Quella è la cifra del bonifico. Se la pagina dice di meno, vale la tua somma.

**Un consiglio di banca, gratis.** Fai il bonifico istantaneo. Dal 9/1/2025 una regola europea vieta alle banche dell'euro di farlo pagare più del bonifico normale. Il fornaio vede i soldi in pochi secondi, il lunedì mattina. Nella causale scrivi «MyCity, consegne dal … al …»: chi riceve capisce subito di cosa si tratta.

## Cosa serve da Nicola

**Titolo: Controlla a mano la cifra del bonifico al fornaio, finché il sito non toglie il 10%.**
Cosa cambia: il lunedì Pane Quotidiano riceve il 100% della merce, come hai deciso l'11/12, e non il 90%. Sull'ordine del 1/12 sono 18 euro e non 16,20.
Se va bene: il reparto tecnico mette a zero la commissione nel sito, in un ramo, e anticipa questo lavoro. Oggi è legato all'accensione della carta, ma il bonifico in contanti esiste già.

Una seconda cosa, quando vuoi, non urgente: il mio obiettivo nel foglio va cambiato. «Conto aziendale attivo» non ha senso senza partita IVA. Propongo: «ogni bonifico ai negozi esatto e tracciato». Il giorno che apri la partita IVA riparto io con il conto e il confronto fra banche.

## Cosa non ho verificato

- **Non ho letto il database.** Non so quanti ordini in contanti aspettano il bonifico, né se la quota del negozio è davvero al 90%. È un'ipotesi forte, non un fatto. Una prova di laboratorio del sito usa 18 euro al negozio e 2 a MyCity su 20, ma è un esempio di prova, non un ordine vero.
- Non ho trovato la riga esatta in cui il sito calcola la quota sugli ordini in contanti. Ho visto solo dove la scrive.
- Non so se il bonifico del lunedì è già partito qualche volta, né con quale cifra.
- Non so quale banca usi Nicola, né quanto gli costa un bonifico.
- I 6 ordini di Pane Quotidiano potrebbero essere prove: Nicola deve ancora dirlo. Se lo sono, oggi non c'è nessun bonifico da fare, e il controllo serve dal primo ordine vero.

Dettagli tecnici

- Regola: `MyCity-Vault/90-Memoria-AI/registro-fatti.json`, voce `pricing.commissione` («SOSPESO dall'11/12/2026… il bonifico del lunedì al negozio è intero») e `pagamenti.bonifico-contanti-al-negozio`.
- Pagina: `/home/user/mycity/app/admin/payouts/page.tsx` — riga 156 `netto = nettoDopoStorni(...)` (quota del negozio meno storni); righe 196-213 `conto()`: `importoCents = contanti + credito - trattenuta`, con la trattenuta presa da `application_fee_cents` dei ritiri; righe 141-142, «meno la commissione».
- Ordini in contanti: `/home/user/mycity/app/api/orders/cod/route.ts:1781` scrive `seller_payout_cents: codSellerPayoutCents` (non ho trovato dove nasce il valore).
- Prova di laboratorio con 1800/200: `/home/user/mycity/tests/sql/rls/riparazione-r22-bonifico-cancelli.test.sql:54`.
- Nessun interruttore per la strada B: grep di `strada.?b|COMMISSIONE_SOSPESA|PARTITA_IVA` in `lib/` e `app/`, nessun risultato utile. Codice a `4234c20`, 2026-12-11 08:57 UTC.
- Lavoro aperto che lo cita solo per la carta: `MyCity-Vault/90-Memoria-AI/LAVORO-APERTO.md:33`. Esempio dei 18 euro: `MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md:152`.
- La SELECT che servirebbe (ipotesi, non eseguita):
  `SELECT id, seller_id, total_price, seller_payout_cents, application_fee_cents, payout_status, payout_at, delivery_status FROM orders WHERE payment_method = 'cod' AND created_at >= '2026-12-01' ORDER BY created_at DESC;`
  Se `seller_payout_cents` è circa il 90% della merce, l'ipotesi è confermata.
- Bonifico istantaneo: Regolamento (UE) 2024/886, obbligo di parità di prezzo dal 9/1/2025. Non verificato sulle condizioni della banca di Nicola.
