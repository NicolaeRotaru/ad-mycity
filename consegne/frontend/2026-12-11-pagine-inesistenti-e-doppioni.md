---
data: 2026-12-11 12:17
autore: frontend-dev
compito: Nicola, Ufficio 11/12/2026 12:07 — ottimizzazione del marketplace sui motori di ricerca
codice letto: /home/user/mycity, main 4234c20 (sola lettura)
---

# Pagine inesistenti, doppioni da parametri e link che un motore può seguire

## In parole semplici
Ho controllato tre cose che i motori di ricerca (Google, Bing, DuckDuckGo e gli altri) guardano per capire il sito.
La prima: cosa risponde il sito quando apri un prodotto che non esiste più.
La seconda: quante copie della stessa pagina un motore può trovare cambiando la coda dell'indirizzo.
La terza: se i collegamenti tra le pagine sono veri link, che un motore sa seguire.

Esempio concreto. Le pagine «I più recensiti» e «Piccoli prezzi» oggi hanno lo stesso titolo e la stessa descrizione della home.
Per un motore sono due copie della home.
E chi arriva da Facebook porta in coda all'indirizzo un codice diverso a ogni clic (`?fbclid=…`): senza un «indirizzo ufficiale» dichiarato, ogni clic è una pagina in più.

Il ripasso: i link sono già quasi tutti veri link. Il lavoro sta nei doppioni e nelle pagine private.

## Cosa cambia per te
Ho scritto una correzione pronta (un file di modifiche) per la cosa che rende di più.
Dà alle cinque pagine-raccolta (Novità, Promozioni, Tutte le categorie, I più recensiti, Piccoli prezzi) un titolo, una descrizione e un indirizzo ufficiale ciascuna.
Con la correzione c'è anche una prova automatica che diventa rossa se qualcuno toglie l'indirizzo ufficiale.

## Cosa devi fare
Niente adesso. L'AD apre la richiesta di modifica sul sito; tu la approvi quando la vedi (card gialla più sotto).
Le altre due correzioni sono proposte, non scritte. Riguardano le pagine private e la risposta «pagina inesistente».

## Cosa non ho verificato
- **La prova non l'ho fatta girare**: nel codice del sito non sono installate le librerie (`node_modules` manca). Ho verificato solo che la modifica si applica pulita (`git apply --check` passa).
- Non ho aperto il sito vero: le risposte vengono dalla lettura del codice, non da una visita con un motore.
- Che il sito risponda oggi col codice «tutto ok» (200) invece di «pagina inesistente» (404) lo dice il codice stesso, in tre commenti (sotto). Non l'ho misurato con una richiesta vera: va controllato in Search Console / Bing Webmaster (rapporto «Soft 404»).
- Non ho letto il database: non so quanti prodotti cancellati abbiano ancora un indirizzo in giro. Quel numero manca.

---

## 1. Pagine inesistenti: 404 vero o pagina vuota con 200?

**Il codice chiama il 404 vero, ma la risposta parte prima con 200.** È un «falso 404» attenuato: la pagina dice ai motori «non indicizzare».

- C'è la pagina «non trovato»: `app/not-found.tsx` (72 righe).
- Prodotto: `notFound()` in `app/product/[id]/layout.tsx:195`; metadati «Prodotto non trovato», `robots: { index: false }`, canonico nullo a `app/product/[id]/layout.tsx:121`.
- Negozio: `notFound()` in `app/store/[id]/layout.tsx:145`; metadati noindex a `app/store/[id]/layout.tsx:81`.
- Categoria: `notFound()` in `app/category/[slug]/layout.tsx:119` (e `app/category/[slug]/page.tsx:266`); metadati noindex a `app/category/[slug]/layout.tsx:82`.
- **Il problema**: `app/loading.tsx:22` (`RootLoading`) avvolge tutte le pagine in un'attesa. La risposta parte subito con codice 200, e il `notFound()` arriva dopo, nel flusso. Lo scrive il codice stesso: `app/product/[id]/layout.tsx:193-194`, `app/category/[slug]/layout.tsx:110-112`, `app/store/[id]/layout.tsx:142-144` («oggi app/loading.tsx c'è ancora e fa partire la risposta con 200»).
- Effetto: il motore riceve 200 + «non indicizzare». La pagina esce dai risultati, ma Search Console la segnala come «Soft 404» e il motore continua a ripassarci (spreca visite che potrebbe dare ai prodotti veri). Ipotesi da verificare in Search Console / Bing Webmaster.

## 2. Doppioni da parametri

| Pagina | Legge parametri dall'indirizzo? | Canonico | Noindex | Versioni che un motore può trovare |
|---|---|---|---|---|
| `/search` | Sì, 9: `q, cat, min, max, aperti, promo, disponibili, stelle, ordine` (`app/search/page.tsx:188-196`, scritti con `router.replace` a `:199`) | `/search` fisso (`app/search/layout.tsx:7`) | No | Illimitate (testo libero e prezzi). Tutte dichiarano `/search` come ufficiale, ma mostrano risultati diversi: il canonico è un suggerimento, e il motore può ignorarlo quando il contenuto è diverso. |
| `/novita` | No | **Manca** (`app/novita/layout.tsx:6`, solo titolo) | No | 1 + una per ogni coda esterna (`?fbclid=`, `?utm_…`) |
| `/promozioni` | No | **Manca** (`app/promozioni/layout.tsx:6`) | No | 1 + una per ogni coda esterna (`?fbclid=`, `?utm_…`) |
| `/categorie` | No | **Manca** (`app/categorie/layout.tsx:6`) | No | 1 + una per ogni coda esterna (`?fbclid=`, `?utm_…`) |
| `/piu-venduti` | No | **Manca, e manca anche il layout**: titolo e descrizione sono quelli della home (`app/layout.tsx:140` e `:142`) | No | 1 + una per ogni coda esterna, **e in più è una copia della home** per titolo e descrizione |
| `/piccoli-prezzi` | No | **Manca, e manca anche il layout** (titolo e descrizione della home) | No | 1 + una per ogni coda esterna, e copia della home |
| `/category/[slug]` | No | `/category/<slug>` (`app/category/[slug]/layout.tsx:103`) | Sì se vuota (`:104`) | 1. Corretta. |

Ordinamento (`?sort=`) e pagine (`?page=`) **non esistono nell'indirizzo** delle cinque raccolte e della categoria. Lo dice la ricerca nel codice: tra queste pagine solo `app/search/page.tsx:49` usa `useSearchParams`. L'ordine resta nella memoria della pagina: nessun doppione da lì.

## 3. Link che un motore può seguire

**Sì, quasi ovunque.** I collegamenti pubblici sono `<Link href>` di next/link:
- Scheda prodotto: `components/ProductCard.tsx:159`. Il `router.push` a `:101` è solo il tasto «+» dei prodotti con varianti: il link vero c'è già.
- Riga negozio: `components/StoreListRow.tsx:46` e `:51`.
- Fondo pagina: 26 link in `components/Footer.tsx`. Barra categorie: 6 in `components/CategoryBar.tsx`.
- Storie: `components/StoryViewer.tsx:256`. Carosello sponsorizzati: `components/SponsoredCarousel.tsx:126`.

**Componenti con navigazione solo da clic (senza href):**
- `components/NearbyStoresMap.tsx:128` — i segnaposto sulla mappa portano al negozio con `router.push`. Un motore non li segue. Basso impatto: gli stessi negozi hanno un link vero in `/stores`.
- `components/store-sections/HeroSection.tsx:173` — `router.push('/stores')`, ramo «altrimenti» di un pulsante. Basso impatto: `/stores` è linkata altrove.
- `components/Navbar.tsx:246` — solo verso le notifiche (pagina privata). Nessun impatto.
- `app/lists/page.tsx:143` — `window.location.href` verso una lista (privata). Nessun impatto.

## 4. Pagine private: noindex nei metadati?

**Nessuna lo ha.** Né il layout di carrello, profilo, ordini, messaggi, preferiti, liste, notifiche, checkout, né le pagine `returns` e `shared-cart` dichiarano `robots`.
- Esempio: `app/cart/layout.tsx:6` dichiara solo il titolo. `app/profile/layout.tsx` e `app/favorites/layout.tsx` non hanno metadati.
- Il `robots.txt` (`app/robots.ts:27-45`) blocca `/cart`, `/checkout`, `/profile`, `/orders`, `/messages`, `/notifications`, `/returns/`. Per queste basta: un motore che non può entrare non vede nemmeno un noindex.
- **Restano scoperte tre**, né bloccate né noindex:
  - `/favorites` non ha metadati (`app/favorites/layout.tsx:1-5`).
  - `/lists` dichiara un canonico e una descrizione da pagina pubblica (`app/lists/layout.tsx:7`). Ogni `/lists/<id>` **eredita quel canonico `/lists`**. Il motivo: `app/lists/[id]/page.tsx` è `'use client'` e non ha metadati suoi.
  - `/shared-cart?cart=…` non ha metadati e porta il titolo della home. Ogni carrello condiviso è un indirizzo in più (`app/shared-cart/page.tsx:97-98`).

## 5. Le tre correzioni che rendono di più, in ordine

1. **Un indirizzo ufficiale per le cinque raccolte** — patch pronta, piccola, nessun rischio a video.
   Perché prima: sono le pagine pubbliche che possono uscire su «promozioni Piacenza» o «novità negozi Piacenza». Due di loro oggi sono copie della home.
2. **Noindex su preferiti, liste, carrello condiviso e ricerca con parametri.** Tre layout da toccare (`favorites`, `lists`, `shared-cart`) più la ricerca.
   La ricerca è più lunga: la pagina è `'use client'`, quindi serve un piccolo involucro lato server che legga i parametri e metta «noindex, follow» solo quando ce ne sono. Attenzione: `/search` è nella mappa del sito (`app/sitemap.ts:24`, lavoro della 437). Per questo il noindex va messo solo sulle versioni con parametri, mai su `/search` nuda.
3. **Il 404 vero: togliere `app/loading.tsx`.** Il codice lo chiede da sé (R10-001), ma non è piccolo.
   Costo: chi ha la rete lenta perde la barretta «sto arrivando» sulle pagine senza scheletro proprio. In più vanno riscritte le prove che leggono il file per nome (`tests/unit/minori-s09-aspetto.test.ts:221`, `tests/unit/riparazione-r10-pagine-inesistenti.test.ts:13-16`). Serve una scelta di Nicola sul compromesso: per questo è terza e non è nella patch.

### Card gialla proposta (per la correzione 1)

**Titolo:** Approva la correzione che dà a Novità, Promozioni e alle altre raccolte un indirizzo ufficiale per i motori di ricerca

**Cosa cambia:** cinque pagine del sito (Novità, Promozioni, Tutte le categorie, I più recensiti, Piccoli prezzi) dichiarano ai motori il loro indirizzo ufficiale, un titolo e una descrizione propri. Oggi due di loro hanno il titolo della home. A video non cambia niente: cambia solo quello che leggono Google, Bing e gli altri.

**Se va bene:** l'AD apre la richiesta di modifica sul sito con la prova automatica. Dopo il tuo via e la pubblicazione, tra 2-4 settimane controlliamo in Search Console che le cinque pagine abbiano il loro titolo e nessun doppione.

**Effetto atteso (stima onesta):** meno pagine doppie nell'indice dei motori. Due pagine oggi «gemelle» della home avranno il loro titolo nei risultati. Non so dire quante visite in più: oggi non abbiamo il dato di Search Console.

---

## Dettagli tecnici

**Patch:** `/home/user/ad-mycity/consegne/frontend/2026-12-11-pagine-inesistenti-e-doppioni.patch` (144 righe).
- Nuovi: `app/piu-venduti/layout.tsx`, `app/piccoli-prezzi/layout.tsx` (title, description, `alternates.canonical`).
- Modificati: `app/novita/layout.tsx`, `app/promozioni/layout.tsx`, `app/categorie/layout.tsx` (aggiunti description e canonical; il titolo resta uguale).
- Prova: `tests/unit/le-collezioni-hanno-un-solo-indirizzo-per-i-motori.test.ts`. Per ognuna delle 5 rotte controlla canonico = percorso, titolo diverso da quello della home (`app/layout.tsx:140`), descrizione diversa da `DESCRIZIONE_DEL_SITO`, nessun `robots`.
- Senza la correzione la prova è rossa: i due `import('@/app/piu-venduti/layout')` e `import('@/app/piccoli-prezzi/layout')` falliscono (il file non esiste), e le altre tre falliscono su `alternates` undefined.
- `git -C /home/user/mycity apply --check` → passa (verificato 12:15). `vitest` **non eseguito**: `node_modules` assente.
- File non toccati: `app/sitemap.ts`, `app/robots.ts`, `lib/negozi-di-prova.ts`, config, middleware, supabase. Nessuna sovrapposizione con le patch di accessibility (tocca `app/product/[id]/page.tsx`, `app/store/[id]/page.tsx`) e platform-infra (`components/home-sections/HomeSectionRenderer.tsx`, `app/product/[id]/page.tsx`).
- Le descrizioni scritte nella patch non promettono niente di nuovo («comprare online e ritirare o farsi consegnare in città»). Se @seo o @copy vogliono parole diverse, si cambiano senza toccare la prova (controlla solo che esistano e non siano quelle della home).

**Nota su Next 15.5** (`package.json:46`, `^15.5.18`): per i robot riconosciuti dal nome, Next risolve i metadati prima di rispondere, quindi il noindex dei «non trovato» arriva nell'head. Il codice di stato resta 200 finché c'è `app/loading.tsx`. Ipotesi dalla documentazione di Next, non provata con una richiesta.

**Riferimento:** il disegno dei prodotti preparati dal server è già consegnato in `/home/user/ad-mycity/consegne/frontend/2026-12-11-prodotti-preparati-dal-server.md` (non rifatto qui).
