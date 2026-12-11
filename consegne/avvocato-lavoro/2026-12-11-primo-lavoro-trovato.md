---
data: 2026-12-11 17:18
chi: avvocato-lavoro
colore: giallo
---

# Il sito tratta già il fattorino come un dipendente: tre cose da spegnere prima del primo fattorino esterno

## In parole semplici

Dal 2 dicembre 2026 vale una legge nuova sul lavoro tramite app. È il decreto legislativo 208/2026, uscito in Gazzetta Ufficiale il 14 novembre. Dice, in breve: se un'app organizza il lavoro di una persona, quella persona si presume dipendente. Tocca all'azienda provare il contrario.

Nicola ha deciso il 28/11 che MyCity non avrà mai dipendenti. Le consegne le farà un'azienda partner con i suoi rider.

Ho guardato il codice del sito. Oggi il sito fa per il fattorino tre cose che un giudice o un ispettore guarderebbero per primi. Lo paga direttamente, lo segue sulla mappa e lo fa votare dai clienti con le stelle.

Detto in un altro modo: la scelta «zero dipendenti» è scritta nei piani, ma il sito è ancora costruito per un fattorino singolo pagato da MyCity.

Oggi il rischio in euro è quasi zero. I fattorini approvati sono 0 su 1, e non c'è nessun ricorso. Il rischio si accende con il primo fattorino esterno che consegna davvero.

## Il lavoro trovato

**Fare la mappa di cosa nel sito «dirige» il fattorino, prima che serva in una causa.** Un ricorso si vince o si perde sulle prove. Qui le prove le scrive il nostro stesso codice.

Le tre cose che ho trovato, con il punto esatto nel codice del sito:

1. **Il sito paga il fattorino come persona.** Alla consegna parte un bonifico Stripe al fattorino, segnato `rider_fee`. Fonte: `lib/stripe/payout.ts`, righe 229-243 e 798. Il compenso si calcola in `lib/shipping.ts`, righe 95-98.
2. **Il sito segue il fattorino sulla mappa.** Quando lui preme «Attiva GPS», il telefono scrive la sua posizione sull'ordine ogni 30 secondi. Fonte: `app/rider/orders/[id]/page.tsx`, righe 316-328 (colonne `rider_lat`, `rider_lng`).
3. **Il sito fa votare il fattorino dai clienti.** Dopo la consegna il cliente dà da 1 a 5 stelle al fattorino. La media compare in testa alla sua pagina. Fonte: `app/orders/[id]/review/page.tsx`, righe 181-187 e 275; `app/rider/page.tsx`, righe 256-263.

Due cose giocano a nostro favore, e le scrivo perché contano quanto le altre:

- Il fattorino accetta le consegne che vuole. La pagina d'aiuto dice: «Nessuna penalità se rifiuti». Fonte: `app/rider/help/page.tsx`, riga 43.
- Non ho trovato nel codice un punto in cui il voto serve a dare o togliere consegne. Il voto oggi si mostra e basta.

**Perché conta adesso.** Lo scaffale legale della macchina dice già la regola. Il partner deve decidere lui quale rider manda, con quale mezzo e con quale app. Se è il nostro sito a mandare l'ordine al rider e a seguirlo col GPS, il partner diventa solo un intermediario. Fonte: `MyCity-Vault/90-Memoria-AI/Biblioteca/legale-e-privacy.md`, righe 54-64.

**Ci sono anche due fatti che si contraddicono.** Nel registro dei fatti:

- `consegna.capienza` (riga 629) dice: se Nicola non può, consegna «un familiare o un fattorino», con account, compenso e INAIL. È il fattorino singolo pagato da MyCity.
- `logistica.consegne-e-kit` (riga 1334) dice ancora «rider a 3-5 euro a consegna».
- `strategia.zero-dipendenti` e il rischio N4 dicono invece: solo un'azienda partner. Fonte: `MyCity-Vault/05-Soldi-Rischi/REGISTRO-RISCHI.json`, righe 42-50.

Un fatto vecchio nel registro diventa la regola che un senior applica domani. Va allineato prima del primo fattorino esterno.

**Le cinque domande, dette in modo onesto.** È un lavoro di protezione, non di vendita. Non fa incassare un negozio il primo mese. Non rompe nessun paletto e non aggiunge fatica a negozi o clienti. Evita un costo che oggi non si vede: il caso Glovo è finito con circa 60.000 rider riqualificati.

## Cosa ho già fatto

- Ho controllato nel codice del sito pagamento, posizione e voti del fattorino. Le righe sono quelle sopra.
- Ho riconfermato sul web che il decreto 208/2026 esiste. È del 2 novembre 2026, in Gazzetta n. 266 del 14 novembre, in vigore dal 2 dicembre. Fonti: [Ministero del Lavoro](https://lavoro.gov.it/notizie/pagine/lavoro-su-piattaforme-recepita-la-direttiva-ue), [EcNews](https://www.ecnews.it/lavoro/rapporto-di-lavoro/gestione-del-rapporto/lavoro-digitale-dal-2-dicembre-nuove-tutele-e-obblighi-per-le-piattaforme/), [testo su Dottrina Lavoro](https://www.dottrinalavoro.it/wp-content/uploads/2026/11/208-2026-dlvo-lavoro-mediante-piattaforme-digitali-1.pdf).
- Non ho toccato codice, registri, coda o database.

## Cosa serve da Nicola

**Titolo: Decidi che il primo fattorino esterno arriva solo tramite un'azienda partner.**

La mia raccomandazione è una sola. Finché il primo fattorino esterno non c'è, si lascia tutto com'è: oggi consegni tu, e tu sei il titolare. Prima del primo esterno si fanno tre cose:

1. Il voto con le stelle resta al negozio e non va più alla persona che consegna. Al massimo, un voto sul servizio di consegna.
2. Il bonifico va all'azienda partner, a consegna fatta, e non alla persona.
3. La posizione GPS la gestisce l'app del partner. Se resta la nostra, serve solo al cliente per vedere dov'è l'ordine. Non si usa mai per giudicare il rider.

Le modifiche al sito le fanno i reparti tecnici in un ramo di prova, con la tua firma.

**Cosa cambia:** il sito smette di comportarsi da datore di lavoro del fattorino. Così la scelta «zero dipendenti» del 28/11 regge anche davanti a un ispettore, non solo nei piani.

**Se va bene:** il reparto prodotto apre le tre modifiche. Il consulente del lavoro allinea i due fatti vecchi del registro. L'avvocato del lavoro abilitato, nell'ora di parere già proposta dallo scaffale legale, riceve questa mappa già pronta.

Nota: è una bozza istruttoria. Il parere vero, e ogni atto, restano di un avvocato abilitato iscritto all'Albo.

## Cosa non ho verificato

- **Il testo del decreto non l'ho letto io.** Il sito del Ministero da qui non si apre: il dominio va permesso nelle impostazioni di rete della sessione. Le fonti web non sono d'accordo su dove stia la presunzione. Alcune la mettono nel decreto 208, altre in un decreto-legge di aprile 2026. Prima di usarla in un parere va riletta sulla Gazzetta.
- **I numeri del database non li ho.** Il conto «0 fattorini approvati su 1» viene da `STATO.md`, riga 1219, giro del 16/11. Per riconfermarlo servirebbero queste interrogazioni, che sono un'ipotesi perché non le ho eseguite:
  - `SELECT count(*) FROM rider_reviews;`
  - `SELECT count(*) FROM orders WHERE rider_lat IS NOT NULL;`
  - `SELECT count(*) FROM orders WHERE rider_fee_cents > 0 AND delivery_status = 'delivered';`
- **Se il cliente vede la posizione del fattorino** non l'ho controllato. Non ho controllato nemmeno se il voto finisce in qualche pagina dell'amministratore.
- **Il familiare che consegna** al posto di Nicola è un caso a sé. Ci vuole il consulente del lavoro, non io.

Confidenza: 85% che le tre cose nel codice siano indici che un ispettore guarderebbe. 50% su quanto pesino da sole, perché il testo del decreto non l'ho riletto.
