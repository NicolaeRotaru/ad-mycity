---
data: 2026-12-11 11:12
autore: frontend-dev
compito: SEO, prodotti già scritti nella pagina che il server manda (negozio, elenco negozi, categoria)
colore: verde. Il codice dopo sarà giallo, in un branch.
---

# Prodotti scritti dal server: il disegno del cambio

## In parole semplici
Questo foglio dice come far leggere a Google i prodotti dei negozi. Serve a farsi trovare senza pagare pubblicità.
Quando Google apre la pagina di Pane Quotidiano, oggi riceve il nome del negozio ma non i prodotti.
I prodotti arrivano dopo, quando il telefono di chi guarda li chiede al database.
Il cambio giusto è piccolo: il server legge i prodotti **prima** di mandare la pagina, con la stessa domanda che oggi fa il telefono.
Così kefir, hummus e pesto sono già scritti nel testo che arriva a Google.
Per esempio: il 9/12 la pagina di Pane Quotidiano aveva 0 prodotti su 5 nel testo per Google; dopo il cambio ne avrà 5 su 5.

## Cosa cambia per te
Niente a video: la pagina resta uguale. Cambia cosa c'è dentro il testo mandato dal server.
Oggi in quel testo kefir, hummus e pesto compaiono 0 volte (controllo del 9/12). Dopo, ci saranno tutti e 5 i prodotti del negozio.

## Cosa devi fare
Niente adesso. Quando il codice sarà pronto, ti arriva una PR da approvare (giallo). Il rilascio in produzione resta tuo (rosso).

## Cosa non ho verificato
- Non ho fatto girare niente: è un disegno letto dal codice, non provato in anteprima.
- Non ho misurato quanto rallenta la prima risposta del server: le ore di prestazione sotto sono stime.
- Non ho controllato la chiave della domanda dell'elenco negozi (`app/stores/page.tsx`): segnata «da verificare».
- Non ho scritto la patch: non c'era tempo per farla bene entro le 11:20.

---

## Dettagli tecnici

### Perché oggi i prodotti mancano (letto nel codice)
- `app/store/[id]/page.tsx:1` è `'use client'`, ma in Next un componente client **viene comunque disegnato sul server**. Il problema non è il `'use client'`.
- Il guscio `app/store/[id]/layout.tsx:140-147` precarica già nome, orari, «Venduto da» e recensioni (`precaricaNegozio`, `lib/queries/precarico.ts:177-189`) e li passa con `HydrationBoundary`.
- **I prodotti non sono in quel precarico.** La griglia li chiede con `useInfiniteQuery` in `components/ProductGrid.tsx:278-300`, chiave `queryKeys.products.grid({...sellerId...})`. Sul server quella domanda è «in attesa», quindi esce lo scheletro, senza nomi.
- Catena: `page.tsx:165` SectionRenderer → `components/store-sections/ProductGridSection.tsx:22` → `components/StoreProductExplorer.tsx` (stati iniziali righe 33-46: `sort='relevance'`, `minPrice=0`, `maxPrice=500`, `minRating=0`, `categoryId=''`) → `ProductGrid`.
- Le schede tab: `components/store-sections/SectionRenderer.tsx:214-220` disegna tutti i pannelli e nasconde gli altri con `hidden`. Quindi la griglia è nell'HTML anche se la tab «Prodotti» non è quella aperta (da confermare in anteprima).

### La scelta: precarico con la stessa chiave, non riscrittura in componente del server
Ho scartato la riscrittura di `page.tsx` come componente del server.
Motivo: la pagina usa annuncio che cambia a mezzanotte, bottone «Modifica vetrina» solo per il proprietario, filtri e ricerca nella griglia.
Spostarli tutti vuol dire 3-4 giorni e molti test da rifare, per lo stesso risultato per Google.
Il precarico invece riusa il disegno che c'è già (lo stesso fatto il 3/9 per nome e orari).
Carrello, preferiti, filtri e ricerca restano nel client come oggi.

### File per file

**1. Una chiave sola per la griglia del negozio** — `lib/queries/griglia-prodotti.ts` (nuova funzione accanto a `leggiProdottiDellaGriglia`, riga 384)
- `export function domandaGrigliaDelNegozio(sellerId)` restituisce `{ queryKey, queryFn, initialPageParam: 0 }`.
- La chiave deve essere **identica** a quella che `ProductGrid.tsx:280` calcola con gli stati iniziali di `StoreProductExplorer` (limit 96, sort `relevance`, maxPrice 500, minPrice 0, ecc.).
- `ProductGrid.tsx:280` e il precarico la importano tutti e due. Se le chiavi divergono il browser rilegge tutto in silenzio: lo avverte già il commento in `layout.tsx:122-125`.

**2. Il precarico del negozio legge anche i prodotti** — `lib/queries/precarico.ts:177-189`
- Dentro `insieme(qc, [...])` si aggiunge `qc.prefetchInfiniteQuery(domandaGrigliaDelNegozio(id))`.
- `insieme` oggi usa `prefetchQuery` (riga 82): va aggiunto il caso «infinita», oppure una chiamata a parte nello stesso `Promise.allSettled`.
- Un guasto lascia la voce vuota: la pagina fa come oggi (lo prevede già `layout.tsx:130-131`).

**3. Elenco prodotti per Google sulla pagina negozio** — `app/store/[id]/layout.tsx:147`
- Il guscio ha già `precarico` in mano. Un piccolo componente del server `ElencoProdottiPerGoogle` legge la voce della griglia dallo stato (come fa `negozioDalPrecarico`, riga 59) e scrive un `<script type="application/ld+json">` con `@type: ItemList`.
- Ogni voce: `ListItem` con `position`, `url` = `/product/<id>`, `name`.
- Le pagine prodotto sono già preparate dal server: l'elenco dà a Google la strada per arrivarci.
- Stessa protezione dei caratteri `<` e `>` già usata in `page.tsx:134`.
- Il negozio di prova `ffb27af9-ad17-42a5-8215-a7ad3dfe0224` resta fuori: si controlla con `NEGOZI_DI_PROVA` (`lib/negozi-di-prova.ts:12`).

**4. Categoria** — `app/category/[slug]/layout.tsx` (componente del server, 121 righe; già legge `categories` alla riga 55 e `products` alla riga 69)
- Lì si leggono i primi 24 prodotti `available` della categoria e delle figlie, con `leggiProdottiDellaGriglia`.
- Si scrive l'`ItemList` in JSON-LD, accanto al breadcrumb che `page.tsx:434` e `:523` già mettono.
- Per i nomi nel testo visibile: precarico con `HydrationBoundary` delle file della pagina (`page.tsx:456` file delle figlie con `limit 12`, `page.tsx:473` «Altri prodotti»). Le chiavi vanno prese dalla stessa funzione condivisa, come al punto 1.
- Esempio dai dati del 11/12 11:06: «Alimentari» avrebbe 4 prodotti di Pane Quotidiano (kefir Berchtesgadener, hummus, pesto, pudding). «Latticini & Formaggi» avrebbe il kefir di capra.

**5. Elenco negozi** — `app/stores/layout.tsx` (oggi restituisce solo `children`, riga 24) e `app/stores/page.tsx:44-70` (`fetchStoresData`, lettura dal browser)
- Spostare `fetchStoresData` in `lib/queries/` (forse `vetrina-negozi.ts`, che esiste già: da verificare), precaricarla nel layout e passarla con `HydrationBoundary`.
- Aggiungere `ItemList` dei negozi (url `/store/<id>`, nome), senza il negozio di prova.

### Stima in ore
| Pagina | Ore | Cosa dentro |
|---|---|---|
| Negozio | 5-7 | chiave condivisa 1, precarico infinito 1, ItemList 1, test 2, prova in anteprima e misura 1-2 |
| Categoria | 6-8 | più file per pagina (una per figlia), quindi più chiavi da allineare, ItemList, test |
| Elenco negozi | 2-3 | sposta la lettura in lib, precarico, ItemList, test |
| **Totale** | **13-18** | circa due giorni di lavoro |

### Rischi
- **Cache e velocità:** `revalidate = 0` (`layout.tsx:23`) e `force-dynamic` in `app/layout.tsx` fanno leggere i prodotti a ogni visita. È una lettura in più sul server per visita, fino a 96 righe. Il tempo in più non l'ho misurato: va misurato in anteprima prima della PR.
- **Peso della pagina:** lo stato passato al browser porta le descrizioni (quella del kefir Berchtesgadener è lunga circa 600 caratteri). Con 5 prodotti è poco; con 96 per negozio va controllato.
- **RLS (le regole su chi può leggere cosa):** il precarico legge con la stessa chiave pubblica del browser. Quindi vede gli stessi prodotti. Va controllato che non usi mai la chiave di servizio.
- **Differenze tra server e browser:** sconti, «aperti ora» e «novità» dipendono dall'ora. Se il server calcola un prezzo e il browser un altro, React segnala un errore di idratazione. Il prezzo va preso dalla stessa riga, non ricalcolato.
- **Test che si rompono:** quelli che si aspettano lo scheletro della griglia al primo disegno, e quelli che contano le domande del precarico (oggi 3, diventano 4).
- **Caricamento in streaming:** `app/loading.tsx` fa partire la risposta prima (commento in `layout.tsx:142-144`). I prodotti arrivano nello stesso HTML, più in basso. Google lo legge, ma il controllo del 9/12 va rifatto sul testo intero, non sul primo pezzo.

### La prova (rossa prima, verde dopo)
File: `tests/unit/la-vetrina-arriva-coi-prodotti-dal-server.test.tsx` (stile di quelli già in `tests/unit/` che usano `renderToString`).
1. `precaricaNegozio` con un client finto che restituisce i 5 prodotti di Pane Quotidiano: lo stato contiene una voce con la chiave di `domandaGrigliaDelNegozio('c0b240c0-…')`. **Oggi rossa:** la voce non c'è.
2. `renderToString(<HydrationBoundary state><StoreProductExplorer sellerId=…/></HydrationBoundary>)`: l'HTML contiene «Hummus di ceci senza aglio biologico», «Pesto Genovese Bio» e «kefir». **Oggi rossa:** c'è solo lo scheletro.
3. Lo stesso disegno, con la chiave calcolata da `ProductGrid` con gli stati iniziali dell'explorer: deve essere uguale a quella del precarico. Diventa rossa se un domani qualcuno cambia un filtro iniziale.
4. Il guscio scrive un `ItemList` con `numberOfItems: 5` e un `ListItem` con url `/product/faa5f3ac-b696-4b79-96c1-c08814708008`.
5. Negozio di prova `ffb27af9-…`: nessun `ItemList`.
6. Database guasto: il precarico è vuoto e la pagina si disegna lo stesso, senza errore.

File: `tests/unit/la-categoria-ha-l-elenco-per-google.test.tsx`
1. Categoria «Alimentari»: l'`ItemList` ha i 4 prodotti di Pane Quotidiano in quella categoria.
2. I 3 abbonamenti del partner servizi (`11111111-…-5d9000000001`, senza categoria) non compaiono in nessuna categoria.
3. Categoria vuota: nessun `ItemList` (e nessun elenco vuoto).

### Ordine consigliato
1. **Pagina negozio, per prima.** Pane Quotidiano è l'unico negozio vero con prodotti (5). Oggi la sua pagina ha 0 prodotti nel testo per Google. È anche il link che il negozio condivide su WhatsApp. Il precarico c'è già: si aggiunge una domanda sola.
2. **Categoria, seconda.** «Alimentari» ha 4 dei 5 prodotti veri. È la pagina che risponde a ricerche tipo «kefir biologico Piacenza» (ipotesi: da confermare con Search Console).
3. **Elenco negozi, ultimo.** Con pochi negozi veri porta meno. Va fatto dopo l'archiviazione del negozio di prova.

### Effetto atteso
Numero da misurare: quante volte i nomi dei 5 prodotti compaiono nel testo mandato dal server per `/store/c0b240c0-…`. Oggi 0 (controllo del 9/12), dopo 5.
Le visite da Google si misurano solo con Search Console: oggi non l'ho.
