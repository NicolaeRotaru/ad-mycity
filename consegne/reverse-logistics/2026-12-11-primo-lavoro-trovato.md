---
data: 2026-12-11 17:25
chi: reverse-logistics
---

# Primo lavoro trovato: resi e logistica inversa

## In parole semplici

Il mio campo sono i resi: quanti prodotti tornano indietro e quanto costa ogni reso.
Oggi questi due numeri non si possono calcolare, perché il sito non ha ancora nessuna consegna.
Lo dice STATO.md alle righe 1215-1216: 0 ordini pagati e 0 consegnati.
Zero consegne vuol dire zero resi possibili, quindi il tasso di reso è vuoto, non basso.

Anche l'obiettivo scritto per me nel foglio degli obiettivi è già raggiunto.
L'obiettivo era «policy resi pubblicata». Una pagina dei resi esiste già nel sito (`app/returns/page.tsx`), con Termini e FAQ.

Quindi non ho trovato un lavoro di resi che porti soldi in cassa entro 2-4 settimane.
Ho trovato due cose piccole che lo preparano: una frase sbagliata nella pagina pubblica dei resi, e il conteggio dei resi pronto per il giorno della prima consegna.

## Il lavoro trovato

### 1. La pagina dei resi non dice tutto quello che hai firmato (giallo, perché tocca il codice del sito)

Il 31/10 hai deciso quali prodotti non si possono rendere per ripensamento.
Sono i freschi e i prodotti **fatti su ordinazione**.
La regola è scritta in `registro-fatti.json`, righe 1172-1174, alla voce `legale.recesso-esclusi`.

La pagina dei resi del sito ne riporta solo una parte.
In `app/returns/page.tsx`, righe 73-74, l'elenco dei prodotti che non si possono rendere dice: «prodotti deperibili (alimentari freschi), prodotti igienici sigillati aperti, beni personalizzati, contenuti digitali, riviste, biglietti per eventi».
Manca «fatti su ordinazione». Ci sono invece riviste e biglietti, che nei Termini non compaiono.
L'elenco dei Termini sta in `app/terms/page.tsx`, righe 243-248.

Un esempio concreto (ipotesi, non è successo).
Un cliente ordina una torta fatta su ordinazione, poi cambia idea.
Legge la pagina dei resi, non trova la torta fra le esclusioni e pensa di poterla rendere.
Il negozio la rifiuta, come prevedono i Termini, e il cliente si sente preso in giro.
È il tipo di contestazione che nasce da due testi diversi sulla stessa regola.

Due frasi della stessa pagina parlano di taglie: «taglia errata» alla riga 61 e «taglia diversa da quella ordinata» alla riga 108.
Ma dal 29/10 il sito non vende abbigliamento (`registro-fatti.json`, riga 602).
Al lancio è un esempio sbagliato per i negozi veri, che vendono cibo.

**Il testo esatto proposto**, da mettere al posto delle righe 73-74 di `app/returns/page.tsx`:

> Non si applica a: prodotti freschi che si deteriorano in fretta (pane, dolci, salumi, latticini e gli altri freschi), prodotti fatti su ordinazione o personalizzati, prodotti sigillati per igiene aperti dopo la consegna, beni mescolati con altri in modo da non poterli separare, contenuti digitali.

È lo stesso elenco dei Termini, detto con le parole della regola firmata.
Alla riga 61 propongo «(cambio idea, prodotto sbagliato, prodotto difettoso…)» al posto di «(cambio idea, taglia errata, prodotto difettoso…)».
Alla riga 108 propongo «(prodotto diverso da quello ordinato)» al posto di «(prodotto sbagliato, taglia diversa da quella ordinata)».

Prima dell'unione lo rilegge @legale-privacy o @tutela-consumatori, che è responsabile del fatto.

### 2. Il conteggio dei resi, pronto per la prima consegna (verde, fatto qui sotto)

Il giorno della prima consegna il mio numero comincia a esistere.
Quel giorno basta far girare queste due interrogazioni del database: sono pronte.
**Sono un'ipotesi:** non ho il database, e i nomi delle colonne vanno controllati in `lib/database.types.ts` prima di usarle.

```sql
-- Tasso di reso per negozio, ultimi 90 giorni (IPOTESI sui nomi delle colonne)
SELECT o.seller_id,
       count(DISTINCT o.id) FILTER (WHERE o.delivery_status = 'DELIVERED') AS consegnati,
       count(DISTINCT r.order_id) AS ordini_con_reso,
       round(100.0 * count(DISTINCT r.order_id)
             / NULLIF(count(DISTINCT o.id) FILTER (WHERE o.delivery_status = 'DELIVERED'), 0), 1) AS tasso_reso_pct,
       coalesce(sum(r.refund_amount_cents) FILTER (WHERE r.status = 'REFUNDED'), 0) / 100.0 AS rimborsato_eur
FROM orders o
LEFT JOIN returns r ON r.order_id = o.id AND r.status <> 'CANCELED'
WHERE o.created_at >= now() - interval '90 days'
GROUP BY o.seller_id;

-- Resi per motivo: dice chi deve correggere a monte (IPOTESI: colonna `reason`)
SELECT r.reason, r.status, count(*) AS resi
FROM returns r
WHERE r.created_at >= now() - interval '90 days'
GROUP BY r.reason, r.status
ORDER BY resi DESC;
```

Ogni motivo ha un responsabile diverso, e la seconda interrogazione serve a quello.
Se il motivo è «danneggiato», il problema sta nella consegna e va al fattorino.
Se è «non come descritto», va corretta la scheda prodotto.
Se è «cambio idea», non c'è niente da correggere.

Il costo di un reso si calcola così: soldi rimborsati, più un giro del fattorino se va a ritirare la merce, più il tempo del negozio.
Il compenso del fattorino non l'ho letto: è nel registro alla voce `logistica.compenso-fattorino`.

## Cosa ho già fatto

- Ho controllato il percorso del reso nel codice del sito, all'ultimo aggiornamento del 11/12 alle 08:57.
- Un rimborso «normale» parte solo dopo che la merce è tornata in negozio (`app/api/returns/[id]/avanza/route.ts`, riga 84).
- Per il cibo esiste anche il rimborso senza riavere la merce (`app/api/returns/[id]/decide/route.ts`, riga 290).
  Va bene così: un pane schiacciato non deve tornare in negozio, costerebbe un giro del fattorino per pochi euro.
- La pagina dei resi del sito nasconde da sola il modulo se l'ordine non è consegnato o se sono passati i 14 giorni (`app/orders/[id]/return/page.tsx`, righe 405-413).
- Ho scritto il testo esatto della correzione e le due interrogazioni qui sopra.

## Cosa serve da Nicola

**Correggi l'elenco dei prodotti che non si possono rendere nella pagina dei resi**

Cosa cambia: la pagina pubblica dei resi dice le stesse esclusioni dei Termini e della regola firmata il 31/10. Un cliente di Pane Quotidiano non legge più che una torta su ordinazione si può rendere. Sono tre frasi in un solo file del sito, nessun soldo e nessun dato coinvolto.

Se va bene: l'AD apre la correzione in un ramo del sito, la fa rileggere a chi segue i diritti dei consumatori e te la porta da unire.

Una seconda cosa, che decide l'AD e non tu: il mio obiettivo nel foglio degli obiettivi, «policy resi pubblicata», è già raggiunto. Il foglio è fermo dal 1/9. L'obiettivo nuovo sensato è «tasso di reso misurato dalla prima consegna».

## Cosa non ho verificato

- Il database: non l'ho aperto. Lo «0 consegne» viene da STATO.md, righe 1215-1216, non da una lettura di oggi. Se nel frattempo c'è stata una consegna, il mio numero esiste già.
- Le due interrogazioni non le ho fatte girare. I nomi delle colonne `reason` e `created_at` della tabella dei resi sono supposti.
- Il sito pubblicato: ho letto il codice, non la pagina online. Se la pagina online è diversa, la correzione va rifatta su quella.
- Non ho letto `lib/promesse-pubbliche.ts` per intero. Lì ci sono le frasi brevi sul reso che appaiono nelle schede prodotto. Le ho viste solo alle righe 350-365, e sono coerenti con la regola.
- Il compenso del fattorino per un giro di ritiro non l'ho letto, quindi il costo per reso resta senza cifra.

Voto su me stesso, da 1 a 5: dati 3, giudizio 4, rigore 4, chiarezza 4, effetto sulla cassa 2, completezza 3.
I due voti più bassi sono l'effetto sulla cassa e i dati.
Il lavoro non porta soldi in 2-4 settimane, e il numero vero del database non l'ho letto.

---
Dettagli tecnici: sito al commit `4234c20` (2026-12-11 08:57 UTC). Stati del reso: REQUESTED, APPROVED, SHIPPED_BACK, RECEIVED, REFUNDED, CANCELED (`avanza/route.ts:75-85`). Fatti citati: `legale.recesso-esclusi`, `legale.recesso-scadenza-festivi`, categorie al lancio (riga 602).
