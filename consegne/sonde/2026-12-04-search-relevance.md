# Referto search-relevance — «focacia» dà zero risultati?

## In parole semplici
Nicola dice che scrivendo «focacia» (una c sola) il sito non trova niente. Dal codice **non posso né confermarlo né smentirlo del tutto**: la ricerca ha già una rete per gli errori di battitura, ma la rete ha buchi. Con un prodotto che si chiama solo «Focaccia» dovrebbe trovarlo; con nomi lunghi o con certi ordinamenti può dare zero.

## Cosa cambia per te
Il cliente che sbaglia una lettera su un nome lungo («Focaccia barese con pomodorini») o che ha scelto un ordinamento diverso da «pertinenza» oggi rischia la pagina vuota. Con la correzione proposta il primo caso si chiude; il secondo no (vedi sotto).

## Cosa devi fare
Dare il via alla migrazione (card sotto) e, prima, farmi leggere dal database i nomi veri dei prodotti «focaccia» (non l'ho fatto: sonda senza database).

## Cosa non ho verificato
- Non ho eseguito nessuna ricerca: nessun accesso al database. I calcoli di somiglianza sono a mano, sui trigrammi (gruppi di 3 lettere), e vanno confermati con `SELECT similarity(...)`.
- Non so quali prodotti «focaccia» esistano davvero, né se la soglia trigram del database sia quella di default (0,3).
- Non ho visto i log delle ricerche: non so quante persone scrivono così. Confidenza sulla diagnosi: media (~65%).

## Come funziona oggi (prove)
1. La pagina risultati parte con ordinamento «pertinenza» di default: `app/search/page.tsx:103`. La griglia chiama `leggiProdottiDellaGriglia` (`components/ProductGrid.tsx:291`).
2. Con pertinenza, `lib/queries/griglia-prodotti.ts:433-438` chiede al database la funzione `search_products_smart`; l'elenco vuoto vale «non lo so» e si ripiega sul nome (`:243-245`).
3. La funzione (ultima versione: `migrations/709_i_negozi_nuovi_entrano_in_modalita_demo.sql:202-256`) per parole da 3+ lettere cerca: ricerca testuale italiana (`:249`) **oppure** somiglianza trigram sul nome intero `p.name % q_trim` (`:250`). Indice trigram su `products.name` in `migrations/027_growth_engagement_foundations.sql:376`.
4. Il ripiego sul nome è `ilike '%focacia%'` (`griglia-prodotti.ts:499` e `:563`): un refuso non lo prende mai. Stesso nel suggeritore sotto la barra (`lib/queries/suggerimenti-ricerca.ts:41`, `:64`, `:86`).

## Verdetto, con numeri
- **Nome di una sola parola, «Focaccia»**: trigrammi di «focacia» 8, di «focaccia» 9, in comune 7 → somiglianza 7/10 = 0,70, sopra la soglia di default 0,3. Dovrebbe **trovarlo**. Quindi «con l'errore non trova niente» è **smentito in questo caso** (calcolo a mano).
- **Nome lungo, «Focaccia genovese»**: in comune 7, unione 19 → 0,37, appena sopra. **«Focaccia barese con pomodorini e olive»**: l'unione supera 30 → circa 0,2, **sotto soglia → zero**. Confermato come rischio, non come fatto osservato.
- La ricerca testuale italiana non aiuta: «focacia» e «focaccia» hanno radici diverse.
- **Buco due, l'ordinamento**: se il cliente cambia l'ordine (prezzo, novità, voto, sconto), la funzione non viene chiamata (`griglia-prodotti.ts:433` richiede `sort === 'relevance'`) e resta solo `ilike` (`:499`): **un refuso dà sempre zero**. Il conteggio sopra la griglia usa solo `ilike` (`:640`) e dice 0 anche quando la lista ha risultati.
- Il filtro categoria o negozio non causa zero: si applica dopo la pertinenza (`:510-540`).

È la punta di una famiglia: ogni refuso su doppie consonanti italiane (mozzarela, pomodori/pomodoro ok, cappucino, zucchine) con nome lungo, o con ordine diverso da pertinenza.

## Correzione più piccola
File: `/home/user/ad-mycity/consegne/sonde/2026-12-04-search-relevance.patch` (una migrazione nuova sul sito, nessun codice TypeScript toccato).
Aggiunge `q <% p.name` (word_similarity, soglia 0,6 di default): confronta la parola con la parola più simile del nome. «focacia» contro «focaccia»: 0,70, passa anche in «Focaccia barese con pomodorini». Usa lo stesso indice trigram (027).
- **Falsi positivi** (attaccata da me): solo parole da 5+ lettere; 0,6 è severa. Calcolo a mano: «riso» (4 lettere) non entra; «pasta» vs «pesto» ~0,3, non entra. Da provare su 20 query reali prima del via.
- **Non risolve** il buco dell'ordinamento e il conteggio: richiede un secondo passo in `griglia-prodotti.ts` (usare gli id pertinenti come filtro anche per gli altri ordini). L'ho lasciato fuori per tenere la correzione piccola; è la leva 10x: chiude refusi per tutti gli ordinamenti insieme.
- Rischio operativo: sostituisce la funzione usata dalla barra e dalla pagina; la rendo `greatest(...)` sul rank, quindi l'ordine dei risultati esistenti può cambiare di poco (confine con @search-reco-scientist).
- Prova che manca: nessun test scritto (sonda). Servirebbe un test SQL col nome «Focaccia barese con pomodorini» e la query «focacia» che oggi è rosso.

## Card che accoderei
- 🟡 **Applica la migrazione che fa perdonare i refusi nella ricerca** (patch sopra, come file `migrations/999zp_...sql`). Cosa cambia: «focacia» trova «Focaccia…» anche nei nomi lunghi, per tutti i clienti. Se va bene: secondo passo sull'ordinamento. Prima: branch e QA con @backend-dev/@qa, poi Nicola applica la migrazione.
- 🟢 **Chiedere a @data-engineer** il log delle ricerche a zero risultati degli ultimi 14 giorni (oggi quasi non strumentato) e a @category-manager se esistono prodotti «focaccia» in catalogo: serve a distinguere il refuso dal catalogo vuoto.

## Dettagli tecnici
Soglie: `pg_trgm.similarity_threshold` 0,3, `word_similarity_threshold` 0,6 (default PostgreSQL, non verificati sul progetto). Letture/ricerche usate: 14 su 25.
