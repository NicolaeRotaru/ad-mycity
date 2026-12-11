---
data: 2026-12-11 17:21
chi: search-reco-scientist
---

# Primo lavoro trovato: «Pertinenza» nelle categorie vuol dire «ultimi caricati»

## In parole semplici
Sul sito, le pagine di categoria si aprono ordinate per «Pertinenza».
Ho letto il codice: senza una parola cercata, «Pertinenza» mette in cima i prodotti caricati per ultimi.
Quindi un negozio che carica 30 prodotti in un giorno occupa tutta la prima riga.
Un negozio piccolo, caricato una settimana prima, finisce in fondo. Il cliente non lo vede.
In breve: oggi l'ordine delle categorie premia chi carica in blocco, non chi vende meglio.

## Il lavoro trovato (con la prova)
1. Le pagine di categoria partono con l'ordine «relevance»: `/home/user/mycity/app/category/[slug]/page.tsx:159-160` e `:192`.
   Lo stesso vale come prima scelta in `app/novita/page.tsx:12`, `app/promozioni/page.tsx:43`, `app/regali/RegaliClient.tsx:15`.
2. La pertinenza vera (la funzione del database `search_products_smart`) parte solo se c'è un testo cercato:
   `/home/user/mycity/lib/queries/griglia-prodotti.ts:433` (condizione `termine && d.sort === 'relevance'`).
3. Senza testo, l'ordine cade nel ramo di riserva: `created_at` dal più nuovo, poi `id`.
   `/home/user/mycity/lib/queries/griglia-prodotti.ts:490` e `:497`.
4. Nessun limite di prodotti per negozio nelle prime posizioni: nel blocco 476-507 non c'è nessun criterio sul `seller_id`.
5. Il mio numero è misurabile a metà. La ricerca manda l'evento `search_performed` con il numero di risultati
   (`components/ProductGrid.tsx:565`, `lib/analytics/events.ts:143-146`). Quindi il tasso di ricerche a zero risultati si può leggere in PostHog.
   Non esiste invece nessun evento di click sui risultati: nessuna riga `search_result` nel codice (grep su app, lib, components).

## Cosa ho già fatto (verde)
- Il controllo nel codice qui sopra, con file e righe.
- La proposta v1, da regola dichiarata e non da modello appreso (non ci sono dati di click per impararlo):
  - quando l'ordine è «Pertinenza» e non c'è un testo cercato, al massimo 2 prodotti dello stesso negozio nelle prime 12 posizioni;
  - gli altri prodotti di quel negozio scendono dopo, senza sparire;
  - prima i prodotti disponibili (`stock` > 0), poi i più nuovi, come oggi.
  È una regola di diversità: non cambia chi c'è nel catalogo, cambia solo chi si vede per primo.
- Le due misure che servirebbero, scritte ma NON eseguite (non ho il database né PostHog). Sono ipotesi finché non girano:
  - Quanto pesa oggi il problema, per categoria:
    ```sql
    WITH top AS (
      SELECT category_id, seller_id,
             row_number() OVER (PARTITION BY category_id ORDER BY created_at DESC, id DESC) AS pos
      FROM products WHERE status = 'available'
    )
    SELECT category_id, seller_id, count(*) AS prodotti_nei_primi_12
    FROM top WHERE pos <= 12
    GROUP BY category_id, seller_id
    HAVING count(*) > 2
    ORDER BY prodotti_nei_primi_12 DESC;
    ```
  - Il mio numero, il tasso di ricerche senza risultati (PostHog, ultimi 30 giorni):
    ```sql
    SELECT countIf(toInt(properties.result_count) = 0) / count() AS quota_zero
    FROM events WHERE event = 'search_performed' AND timestamp > now() - INTERVAL 30 DAY;
    ```

## Le cinque domande
- Abitudine che cambia: il cliente che apre una categoria vede negozi diversi, non un negozio solo. Lo scopre senza cercarlo.
- Negozio che incassa il primo mese: il negozio appena entrato non finisce sotto chi ha caricato in blocco. Non so ancora quanti ce ne sono (prima SELECT).
- Paletti: nessuno rotto. Il negozio non paga niente, non fa niente di nuovo.
- Fatica in più: zero per negozio e cliente.
- Cassa in 2-4 settimane: plausibile ma non provato. Serve la prima SELECT per sapere se il problema c'è davvero.

## Cosa serve da Nicola (giallo, non eseguito)
**Titolo: Fai vedere più negozi diversi in cima alle categorie**
- Cosa: una modifica al codice dell'ordine in `lib/queries/griglia-prodotti.ts`, in un branch, con il senior backend-dev e il collaudo di qa. Niente in produzione senza il tuo via.
- Cosa cambia: nelle pagine di categoria e nelle raccolte (Novità, Promozioni, Regali) nessun negozio occupa più di 2 delle prime 12 caselle. Chi oggi sta in cima perché ha caricato tanto scende un po'.
- Se va bene: si misura per 2 settimane il tasso di aggiunte al carrello dalle categorie, prima e dopo. Poi si chiede a data-engineer l'evento di click sui risultati, che oggi manca.
- Prima ancora: far girare la prima SELECT (sola lettura). Se nessuna categoria ha più di 2 prodotti dello stesso negozio nei primi 12, il lavoro non serve e si archivia.

## Cosa non ho verificato
- Non ho letto il database: non so quanti negozi e prodotti ci sono, né se oggi un negozio domina davvero una categoria. È l'ipotesi da provare con la prima SELECT.
- Non ho letto PostHog: non so il tasso di zero risultati di oggi. L'obiettivo «sotto il 10%» viene dalla scrivania, foglio obiettivi fermo dal 1/9.
- Non ho letto il codice della funzione `search_products_smart`: la cartella delle migrazioni non c'è in questa copia del sito.
- Non ho controllato se la pagina di categoria applica un altro ordine dopo la lettura (ho letto solo il punto 476-507 del file delle query).
- Confidenza che la regola migliori la scoperta di negozi: media, circa 60%. È una regola, non un modello appreso.
