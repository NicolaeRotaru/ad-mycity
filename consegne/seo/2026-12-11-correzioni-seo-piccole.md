---
data: 2026-12-11 10:27
autore: tech (senior)
stato: pronta, NON applicata
base: mycity commit 4234c20
---

# Correzioni SEO piccole: patch pronta da applicare

## In parole semplici
La mappa del sito è l'elenco di pagine che diamo a Google perché le legga.
Oggi quell'elenco contiene due pagine che non servono: il negozio di prova pubblico e la ricerca interna.
Il file robots.txt dice a Google dove non entrare: lasciava aperte quattro porte private.
Ho preparato le correzioni in una copia separata del codice e le ho salvate in un file «patch».
Il sito vero non è cambiato: la patch si applica solo quando dici «vai».

## Cosa cambia per te
Quando la patch entra, Google smette di ricevere sei tipi di pagina inutili.
Sono: il negozio «PROVA», la ricerca, i negozi senza prodotti, e quattro aree private.
In più la scheda prodotto dice a Google che il prodotto è nuovo e indica la vetrina del negozio.
Il conteggio «negozi attivi» della pagina «Chi siamo» scende di uno se il negozio di prova era contato.
Un esempio con i dati di oggi, letti alle 10:24. Nella mappa restano Pane Quotidiano, con 5 prodotti, e SDG Agenzia, con 3 servizi. Esce «PROVA - Raquel Cafè», che ha 0 prodotti.

## Cosa devi fare
Niente adesso. Quando vuoi, di' «vai» e la sessione dopo applica la patch in un minuto.
Prima dell'unione va eseguita la prova automatica (vedi sotto): da qui non sono riuscito a eseguirla.

## Cosa non ho verificato
- **La prova automatica NON è stata eseguita.** L'installazione dei pacchetti si è rotta tre volte, sempre sullo stesso errore interno. Quindi non ho visto il test rosso sul codice vecchio. Non ho visto neanche il verde sul nuovo.
- Ho controllato solo la sintassi degli 8 file con TypeScript 6.0.2: tutti senza errori. Non ho controllato i tipi (`tsc --noEmit` richiede i pacchetti).
- Non ho letto il database: l'id del negozio di prova viene dal tuo messaggio (letto ieri 10/12 alle 23:48).
- Non ho verificato su Search Console come Google vede oggi queste pagine.

---

## Dettagli tecnici

Applicazione, dalla radice di mycity, base commit `4234c20`:

```
git apply --check /home/user/ad-mycity/consegne/seo/2026-12-11-correzioni-seo-piccole.patch
git apply /home/user/ad-mycity/consegne/seo/2026-12-11-correzioni-seo-piccole.patch
npx vitest run tests/unit/a-google-solo-pagine-che-servono.test.ts tests/unit/riparazione-r01-negozio-di-prova.test.ts tests/unit/riparazione-r06-sitemap-oltre-mille.test.ts tests/unit/riparazione-r01-robots-anteprime.test.ts tests/unit/minori-s09-mappa-del-sito.test.ts tests/unit/la-mappa-del-sito-non-manda-a-google-categorie-vuote.test.ts tests/unit/il-sito-non-si-presenta-a-google-come-localhost.test.ts
npx tsc --noEmit
```

Per vedere il rosso sul codice vecchio: copiare solo `tests/unit/a-google-solo-pagine-che-servono.test.ts` su 4234c20 ed eseguirlo. Atteso: 3 test rossi su 4 (negozio di prova + `/search`, negozio vuoto, robots); il terzo («se la lettura dei prodotti cade…») passa già oggi, è la guardia del caso d'errore.

File toccati: 8 (154 righe aggiunte, 15 tolte).

### a. `app/sitemap.ts` — negozio di prova pubblico e negozi vuoti — FATTA
- Il Set `NEGOZI_DI_PROVA` (riga 18) conteneva solo `44444444-4444-4444-4444-aaaaaaaa0001`. Ora legge l'elenco da `lib/negozi-di-prova.ts`, che contiene anche `ffb27af9-ad17-42a5-8215-a7ad3dfe0224`.
- Domanda chiusa: **sì**, la funzione legge già i prodotti disponibili per negozio (`leggiInBlocchiTutte`, `.eq('status','available').in('seller_id', blocco)`, righe 108-117). Quindi un negozio senza prodotti disponibili esce dalla mappa **senza nessuna lettura in più**.
- Salvaguardia: se la lettura dei prodotti dà errore o raggiunge il tetto (`products.error || products.troncato`), si tengono tutti i negozi come prima. Un guasto di rete non toglie i negozi veri da Google.
- Effetto collaterale: il test `riparazione-r06-sitemap-oltre-mille.test.ts` («1200 negozi tutti nella mappa») usava negozi senza prodotti. L'ho aggiornato dando un prodotto a ogni negozio: lo scopo del test (le finestre oltre il millesimo) resta uguale.

### b. `app/sitemap.ts` — via `/search` — FATTA
La voce `{ path: '/search', … }` (riga 24) è tolta. È la ricerca interna: non va data a Google.

### c. `app/about/page.tsx` — stesso elenco, una casa sola — FATTA
- Nuovo file `lib/negozi-di-prova.ts` con `NEGOZI_DI_PROVA` (i due id). Lo leggono sia `app/sitemap.ts` sia `app/about/page.tsx`.
- In «Chi siamo» il secondo conteggio passa da `.eq('id', NEGOZIO_DI_PROVA_ID)` a `.in('id', [...NEGOZI_DI_PROVA])`. Il test esistente `riparazione-r01-negozio-di-prova.test.ts` usa un finto database che gestisce già `.in`.
- Nota: `lib/agenti/clienti.ts:113` ha un altro `ID_NEGOZI_DI_PROVA` (prefisso `11111111-…`, per gli agenti). Non l'ho unito: è un'altra regola (prefisso, non elenco) e fuori mandato.

### d. `app/robots.ts` — porte private chiuse anche senza barra — FATTA
- `'/admin/'`, `'/seller/'`, `'/rider/'` diventano `'/admin'`, `'/seller'`, `'/rider'`.
- Aggiunte `'/favorites'`, `'/shared-cart'`, `'/accetta-condizioni'`: le tre pagine esistono (`app/favorites/page.tsx`, `app/shared-cart/page.tsx`, `app/accetta-condizioni/page.tsx`).
- Controllo conflitti: in `app/` non c'è nessuna cartella che comincia con quei prefissi oltre a quelle stesse (le pubbliche vicine sono `/sell` e `/stores`, che restano aperte). Una ricerca in app/, components/, lib/, middleware e next.config di link tipo `/seller-…`, `/sellers`, `/riders`, `/admin…` non ha trovato nulla.
- Il test `riparazione-r01-robots-anteprime.test.ts` controllava `'/admin/'`: aggiornato a `'/admin'`.

### e. `app/product/[id]/layout.tsx` — schema Product — FATTA
- `seller_id` arriva davvero in entrambi i percorsi: dal precarico (`seller_id: s.seller_id`, riga 105) e dalla lettura di riserva `leggiProdottoPerMetadati` (`lib/queries/metadati-vetrina.ts`, select `'id, name, description, price, images, status, stock, seller_id'`). Il tipo è `string | null`.
- Aggiunto `itemCondition: 'https://schema.org/NewCondition'` dentro l'offerta (`Offer`).
- Aggiunto `url: ${env.appUrl()}/store/${product.seller_id}` dentro il venditore, solo se `seller_id` c'è.
- Assunzione: tutti i prodotti sono nuovi (l'usato è nella lista delle cose da non costruire). Se un domani si vende usato, questa riga va resa variabile.
- Nessun test automatico per (e): il mandato lo chiedeva solo per (a)+(b) e (d).

### f. `components/ui/Breadcrumb.tsx` — indirizzi assoluti — NON FATTA
- Il componente è client (`'use client'`, riga 1).
- L'helper del sito è `env.appUrl()` → `indirizzoPubblico()` in `lib/env.ts`, che legge le variabili con `process.env[name]` (riga 23, accesso per nome variabile). Next inserisce nel codice del browser solo le variabili scritte per esteso (`process.env.NEXT_PUBLIC_…`). Nel browser quindi l'helper ricadrebbe sul dominio di riserva, mentre il server usa `NEXT_PUBLIC_APP_URL`. Sulle anteprime i due indirizzi sarebbero diversi: rischio di differenza tra pagina del server e pagina del browser.
- Nessun file `'use client'` importa oggi `lib/env.ts`: non è un helper pensato per il browser.
- Strada pulita (non fatta, fuori dal minimo): far passare l'indirizzo assoluto da chi usa il Breadcrumb lato server, oppure spostare lo schema in un componente server.

### La prova
- Test nuovo: `tests/unit/a-google-solo-pagine-che-servono.test.ts` (vitest, stesso stile di `riparazione-r01-negozio-di-prova.test.ts`: finto database con `vi.mock('@/lib/supabase/anonimo')`). 4 casi: negozio di prova pubblico e `/search` fuori; negozio vuoto fuori; con lettura prodotti in errore i negozi veri restano; robots con i 6 percorsi e `/sell` ancora aperto.
- **Esecuzione: NON eseguita.** `npm ci --no-audit --no-fund` è caduto tre volte con «npm error Exit handler never called!» (errore interno di npm; avviso anche di versione: il progetto chiede Node 24, qui c'è 22.23.5). Senza `node_modules` non ci sono né vitest né i tipi.
- Verifica fatta al posto: controllo di sintassi con TypeScript 6.0.2 (`transpileModule`) sugli 8 file toccati → «sintassi OK» per tutti e 8.
- `npx tsc --noEmit`: non eseguito (servono i pacchetti).

### Stato del repository vero
Lavoro fatto solo nella copia `/tmp/claude-0/seo-patch` (worktree staccato su 4234c20), poi rimossa. Nessun commit, ramo, push o PR in `/home/user/mycity`.
