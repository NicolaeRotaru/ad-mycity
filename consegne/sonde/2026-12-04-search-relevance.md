---
tipo: sonda
data: 2026-12-04 13:00
senior: search-relevance
nota: compito vero, solo lettura del codice del sito. Nessuna modifica al sito, nessun accesso al database.
---

# Sonda: se scrivo «focacia» la ricerca non trova niente?

**In due righe:** la ricerca perdona già qualche errore di battitura, ma non sempre.
Un nome corto si trova, un nome lungo probabilmente no, e cambiando l'ordine dei risultati l'errore dà sempre zero.

## In parole semplici
Nicola dice che scrivendo «focacia», con una c sola, il sito non trova niente. Dal codice non si può né confermare né smentire del tutto.
La ricerca ha già una rete per gli errori di battitura. Quella rete però ha due buchi.

## Cosa cambia per te
Per esempio un cliente cerca «focacia» e il prodotto si chiama «Focaccia barese con pomodorini e olive». Oggi rischia la pagina vuota.
Lo stesso succede a chi ha messo in ordine i risultati per prezzo, novità, voto o sconto.
La correzione proposta chiude il primo buco. Il secondo resta aperto.

## Cosa devi fare
In un caso vero dovresti dare il via alla migrazione della card qui sotto.
Prima andrebbero letti dal database i nomi veri dei prodotti con «focaccia».

## Cosa non ho verificato
- Non ho fatto nessuna ricerca vera, perché la sonda non aveva accesso al database.
- Le somiglianze sono calcoli a mano sui gruppi di 3 lettere. Vanno confermate sul database.
- Non so quali prodotti «focaccia» esistano davvero.
- Non so se la soglia del database è quella di default, cioè 0,3.
- Non ho visto i registri delle ricerche, quindi non so quante persone sbagliano così.
- La fiducia sulla diagnosi è media, circa 65 su 100.

---

## Il verdetto, caso per caso
- **Un nome di una parola sola, «Focaccia»:** dovrebbe trovarlo. La somiglianza calcolata a mano è 0,70 e la soglia è 0,3.
- **Un nome di due parole, «Focaccia genovese»:** la somiglianza è 0,37, appena sopra la soglia. Dovrebbe trovarlo.
- **Un nome lungo, «Focaccia barese con pomodorini e olive»:** la somiglianza scende a circa 0,2, sotto la soglia. Probabilmente zero risultati.
- **Un ordinamento diverso da «pertinenza»:** zero risultati sempre. In questo caso la rete per gli errori non viene usata.
- **Il numero sopra la griglia:** conta solo con la ricerca a lettera esatta. Può dire 0 anche quando sotto ci sono risultati.
- **I filtri per categoria o per negozio:** non causano lo zero.
- La ricerca per parole italiane non aiuta, perché «focacia» e «focaccia» hanno radici diverse.

Lo stesso vale per altri errori sulle doppie, come «mozzarela» o «cappucino», con nomi lunghi o con un altro ordinamento.

## La correzione più piccola
È una migrazione nuova, in `consegne/sonde/2026-12-04-search-relevance.patch`. Non tocca il codice TypeScript.
Confronta la parola cercata con la parola più simile del nome, invece che con il nome intero.
«focacia» contro «focaccia» dà 0,70, quindi passa anche nei nomi lunghi. Usa lo stesso indice che esiste già.

I limiti:
- Vale solo per parole da 5 lettere in su, con una soglia severa di 0,6.
- A mano, «riso» non entra perché ha 4 lettere. «pasta» contro «pesto» fa circa 0,3 e non entra.
- Prima del via va provata su 20 ricerche vere.
- Non chiude il buco dell'ordinamento. Per quello serve un secondo passo nel codice della griglia.
- Può spostare di poco l'ordine dei risultati che si vedono oggi.
- Manca una prova scritta: servirebbe un test con «Focaccia barese con pomodorini» e la ricerca «focacia».

## Le card che accoderei
- 🟡 **Applica la migrazione che fa perdonare gli errori di battitura nella ricerca.** Prima la si prova in un ramo con @backend-dev e @qa. Poi Nicola applica la migrazione. Se va bene, si fa il secondo passo sull'ordinamento.
- 🟢 **Chiedi a @data-engineer le ricerche senza risultati degli ultimi 14 giorni.** Chiedi anche a @category-manager se ci sono prodotti «focaccia» in catalogo. Serve a distinguere l'errore di battitura dal catalogo vuoto.

---

**Dettagli tecnici**
- La pagina dei risultati parte con l'ordinamento per pertinenza: `app/search/page.tsx:103`. La griglia chiama `leggiProdottiDellaGriglia`: `components/ProductGrid.tsx:291`.
- Con la pertinenza, `lib/queries/griglia-prodotti.ts:433-438` chiama la funzione del database `search_products_smart`.
- L'ultima versione della funzione è in `migrations/709_i_negozi_nuovi_entrano_in_modalita_demo.sql:202-256`.
- La funzione usa la ricerca testuale italiana alla riga 249 oppure `p.name % q_trim` alla riga 250.
- L'indice trigram su `products.name` è in `migrations/027_growth_engagement_foundations.sql:376`.
- Il ripiego è `ilike '%termine%'`: `griglia-prodotti.ts:499` e `:563`. Il conteggio è alla riga 640. Il suggeritore sotto la barra fa lo stesso: `lib/queries/suggerimenti-ricerca.ts:41`, `:64`, `:86`.
- La patch aggiunge la condizione `q <% p.name`, cioè word_similarity.
- Come punteggio prende il più alto dei due con `greatest(...)`.
- Soglie di default di PostgreSQL, non verificate sul progetto: `pg_trgm.similarity_threshold` 0,3 e `word_similarity_threshold` 0,6.
- Letture e ricerche usate dalla sonda: 14 su 25.
