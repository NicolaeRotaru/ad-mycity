---
data: 2026-12-11 12:16
autore: devops-sre
compito: Ufficio 11/12/2026 12:07 — motori di ricerca, pezzo «un indirizzo solo per pagina e intestazioni»
codice: /home/user/mycity main 4234c20 (sola lettura)
colore: verde (lettura e proposte) · le tre correzioni sono rosse o gialle, solo proposte
---

# Un indirizzo solo per ogni pagina, e le intestazioni che i motori leggono

**In due righe:** nessuna intestazione blocca le pagine pubbliche e gli script pesanti sono già in ordine.
Il punto da fissare è il dominio con il www: va controllato su Vercel, poi conviene una cache delle letture per le schede.

## In parole semplici
Un motore di ricerca deve trovare ogni pagina a **un indirizzo solo**. Se la stessa scheda vive a due indirizzi, il motore divide il suo giudizio tra i due.
Nel codice ho trovato una cosa buona e due punti deboli.
La cosa buona: nessuna intestazione blocca per sbaglio le pagine pubbliche, e l'indirizzo vecchio di Vercel rimanda già al dominio vero.
Il primo punto debole: il codice non decide da solo se il sito vive **con il www o senza**. Lo decide una variabile su Vercel che da qui non posso vedere. E il paracadute del codice punta alla versione **senza www**, mentre il dominio vero è quello **con il www**.
Il secondo punto debole: ogni visita di un motore costruisce la pagina da zero e interroga il database. Se un motore passa 500 schede di fila, sono 500 giri completi.

## Cosa cambia per te
Oggi niente si rompe. Il rischio è silenzioso: pagine doppie se la variabile manca, e pagine lente o in errore se un motore passa molte schede insieme.
Ti chiedo una verifica di due minuti su Vercel. Le correzioni di codice sono proposte, non le ho fatte.

## Cosa devi fare
- Su Vercel, nelle variabili di Produzione, controlla `NEXT_PUBLIC_APP_URL`. Deve valere esattamente `https://www.mycity-marketplace.com`: con www, con https, senza barra finale.
- Su Vercel, nella sezione Domini, controlla il dominio senza www. Deve rimandare a `www.mycity-marketplace.com` con un rimando permanente (308 o 301).
- Firma o scarta le tre correzioni in fondo. La prima conta di più.

## Cosa non ho verificato
- **Il sito vivo**: da questa sessione la rete è bloccata. Non ho chiesto nessuna pagina vera. Ogni comportamento «dal vivo» qui sotto è letto dal codice o dalla documentazione di Vercel, e lo segno come ipotesi.
- **Il valore delle variabili su Vercel** (`NEXT_PUBLIC_APP_URL`, domini collegati): non visibile da qui.
- **Il database**: non l'ho letto (regola 3). Quante letture fa una scheda e quanto regge il database sotto un motore sono **numeri che mancano**.
- **Search Console / Bing Webmaster**: non visti. Se ci sono già pagine doppie indicizzate va controllato lì.
- Fiducia nel resto: alta sul codice (ogni riga citata l'ho letta), media sulle conseguenze dal vivo.

---

## Risposta 1 — Indirizzo unico (www, http/https, barra finale)

**Rimandi presenti nel codice:**
- `next.config.js`: **nessun** `redirects()` e **nessun** `trailingSlash`. C'è solo `headers()` (next.config.js:78-85).
- `vercel.json`: **nessun** rimando né intestazione. Contiene solo regione, deploy, durate, lavori periodici (vercel.json:1-40).
- `middleware.ts`: **un solo** rimando di dominio, 308, da `mycity-phi.vercel.app` al dominio vero (middleware.ts:434-435, lista in lib/dominio-unico.ts:33, regola in lib/dominio-unico.ts:44-63). Vale solo per GET e HEAD (lib/dominio-unico.ts:45). Non tocca `/api/`, `/sitemap…`, `/robots…` perché il middleware non li vede (middleware.ts:853-855).

**Caso per caso:**
- **www e senza www**: il codice non lo gestisce. Lo fa (se c'è) la sezione Domini di Vercel. **Da verificare** (punto 2 di «Cosa devi fare»).
- **http e https**: nessun rimando nel codice. Lo fa Vercel da solo (ipotesi dalla documentazione Vercel, non provato). In più c'è HSTS per due anni con `includeSubDomains; preload` (next.config.js:26-27): il browser torna in https da solo. Per i motori conta il rimando di Vercel, non HSTS.
- **Barra finale**: niente `trailingSlash` (grep vuoto su next.config.js), quindi vale il comportamento normale di Next: `/pagina/` rimanda a `/pagina` con 308 (ipotesi dal comportamento di Next, non provato dal vivo). L'indirizzo del sito viene ripulito dalla barra finale (lib/env.ts:151-153).

**metadataBase e APP_URL — puntano allo stesso dominio scritto nello stesso modo? Solo se la variabile c'è.**
- `metadataBase: new URL(APP_URL)` (app/layout.tsx:139). I canonical delle pagine sono relativi e si appoggiano lì: home `/` (app/page.tsx:155), negozio `/store/${id}` (app/store/[id]/layout.tsx:105), prodotto `/product/${id}` (app/product/[id]/layout.tsx:148). Questo è fatto bene.
- APP_URL viene da `indirizzoPubblico()` (lib/env.ts:204-230), in quest'ordine:
  1. `NEXT_PUBLIC_APP_URL` (lib/env.ts:205-206);
  2. altrimenti il dominio di produzione che Vercel dichiara, `NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL` (lib/env.ts:208, 219-221). Secondo la documentazione Vercel è il dominio **più corto** tra quelli collegati: se sono collegati sia `mycity-marketplace.com` sia `www.…`, sarebbe quello **senza www** (ipotesi, da verificare);
  3. altrimenti il paracadute `DOMINIO_PUBBLICO` = `https://mycity-marketplace.com`, **senza www** (lib/env.ts:124 con lib/contatti-pubblici.ts:59).
- Il dominio vero dichiarato dal codice stesso è invece **con www**: `www.mycity-marketplace.com` (lib/dominio-unico.ts:5).
- Quindi: con la variabile impostata col www, tutto torna. **Senza la variabile, i canonical e la mappa del sito (app/robots.ts:13, 49) direbbero «senza www»**, mentre il sito vive col www. Il sito se ne accorge solo con un avviso nel registro (app/layout.tsx:97-101) e con /api/health (lib/env.ts:200-202).

**Dove nascono le doppie versioni (se un motore le trova):**
1. **Senza www contro www**, se Vercel non rimanda la versione senza www. È la più grave perché tocca ogni pagina. Nasce fuori dal codice.
2. **Gli indirizzi delle singole pubblicazioni di produzione** (`mycity-<codice>-….vercel.app`): restano aperti apposta (lib/dominio-unico.ts:21-23). Lì `VERCEL_ENV` vale `production`, quindi il robots li **lascia esplorare** (app/robots.ts:18-20 chiude solo anteprima e sviluppo). Li salva solo il canonical, che punta al dominio vero se la variabile c'è. Vercel di solito aggiunge un `X-Robots-Tag: noindex` su questi indirizzi generati (ipotesi dalla documentazione, da provare con una richiesta vera).
3. **`mycity-phi.vercel.app/robots.txt` e `/sitemap.xml`** rispondono senza rimando, perché il middleware non li vede (middleware.ts:854). Danno basso: la mappa elenca indirizzi del dominio vero (app/robots.ts:49).

## Risposta 2 — Intestazioni

- **X-Robots-Tag: zero** in next.config.js, vercel.json e middleware.ts (grep vuoto su tutti e tre).
- **Niente blocca per sbaglio le pagine pubbliche.** Su ogni pagina (`/:path*`, next.config.js:80-82) vanno: X-Frame-Options DENY, nosniff, Referrer-Policy, X-DNS-Prefetch-Control, Permissions-Policy, HSTS (next.config.js:13-27). Nessuna di queste ferma un motore.
- **Le anteprime Vercel sono chiuse solo nel robots** (app/robots.ts:18-20), non nelle intestazioni del nostro codice. Vercel per sua scelta aggiunge `X-Robots-Tag: noindex` alle anteprime (ipotesi dalla documentazione Vercel, **non provato**: rete bloccata).
- Una nota di mestiere, per non sbagliare la correzione: se il robots chiude una pagina, il motore **non la scarica** e quindi **non legge** l'intestazione. Sulle anteprime l'intestazione serve solo ai motori che ignorano il robots, o a un'anteprima linkata da fuori. È una cintura in più, non la cura principale.
- **Attenzione per chi scriverà la correzione:** questo stesso sito serve anche i siti dei clienti sui loro indirizzi `*.vercel.app` (middleware.ts:448-449, esempio nel commento a middleware.ts:447). Una regola «noindex su tutto `*.vercel.app`» **toglierebbe dai motori i siti dei clienti**. La regola va scritta per nome preciso, mai con l'asterisco.

## Risposta 3 — Cache delle pagine pubbliche

**Cosa vuol dire oggi `revalidate = 0`** (app/product/[id]/layout.tsx:31, app/store/[id]/layout.tsx:23):
- In pratica **non cambia niente**: il layout radice è già `force-dynamic` (app/layout.tsx:133). Ogni pagina si costruisce da zero a ogni visita. Lo dice anche il commento in app/store/[id]/layout.tsx:20-22.
- Il motivo è la sicurezza: ogni pagina ha una «parola d'ordine» nuova per gli script (CSP con nonce, middleware.ts:377). Una pagina preparata in anticipo non può averla. Il commento in app/layout.tsx:128-132 dice di non togliere `force-dynamic` prima di aver cambiato la CSP.
- **Quindi mettere `revalidate = 300` sulle due pagine non renderebbe niente più veloce.** Sarebbe una riga che promette una cache che non c'è.

**Cosa succede quando passa un motore:** ogni scheda visitata è un giro completo della funzione su Vercel, regione Parigi (vercel.json:4). In più ci sono le letture al database.
- Il precarico del prodotto o del negozio: una volta per richiesta (lib/queries/precarico.ts:52).
- Il controllo «il prodotto esiste?» con la chiave di servizio (app/product/[id]/layout.tsx:45).
- Gli sconti attivi (app/product/[id]/layout.tsx:74).
- Le categorie del menu: in cache 60 secondi per tutti (app/layout.tsx:40-43, lib/queries/cache-pubblica.ts:35).
- La memoria dei metadati: dura **2 secondi** e vale per una sola istanza (lib/supabase/lettura-per-metadati.ts:57, 110).
- Quante letture fa una scheda in tutto: **numero che manca** (non ho letto il database).

**Rischio di pagine lente o errori 5xx:** sì, esiste.
- Se il database rallenta o sbaglia, la lettura **lancia un errore** e la pagina va in errore (lib/supabase/lettura-per-metadati.ts:116-127). È la scelta giusta: meglio un 5xx che un falso «non trovato» con noindex, che farebbe sparire una scheda vera. Lo stesso vale per il 404 (app/product/[id]/layout.tsx:40-57).
- Ma un 5xx ripetuto fa rallentare il passaggio del motore e, se dura giorni, può far uscire pagine dai risultati. Va controllato in Search Console / Bing Webmaster (statistiche di scansione).
- Quanto regge il database sotto 500 schede di fila: **non misurato**.

**Il valore giusto, onesto:**
- Non è un numero su `revalidate`. È **una cache delle letture** di scheda e negozio, come già fa la home (`unstable_cache`, app/layout.tsx:40-43).
- Valore proposto: **60 secondi**, lo stesso già scelto per il catalogo (lib/queries/cache-pubblica.ts:35), **più** lo svuotamento immediato quando il negoziante salva una modifica (un'etichetta per scheda e per negozio).
- Perché 60 e non 3600: lo sconto attivo e la disponibilità cambiano col tempo anche senza un salvataggio. Una scheda che mostra un prezzo scaduto da un'ora sarebbe una bugia al cliente.
- Limite onesto: una cache per indirizzo aiuta quando la **stessa** scheda viene chiesta più volte (clienti, più motori). Un motore che passa 500 schede **diverse** in un minuto ne trae poco. Per quello serve misurare prima (vedi «TROVATO» nella risposta all'AD).
- Le date: la cache non deve toccare le date della mappa del sito (`lastmod`). Una scheda in cache 60 secondi non è «modificata adesso».
- Il commento in app/product/[id]/layout.tsx:27-28 dice che questa scelta (quanto vecchia può essere una scheda) **è di Nicola**.

## Risposta 4 — Script pesanti su home, negozio, prodotto

Tutti montati nel layout radice, quindi uguali su home, negozio e prodotto (app/layout.tsx:326-341).
- **Google Analytics**: un piccolo script di avvio parte **prima** del contenuto (`beforeInteractive`, components/GoogleAnalytics.tsx:96-98). È testo in linea, non un file da scaricare. Il file vero `gtag.js` parte **dopo** (`afterInteractive`) e **solo con il consenso** (components/GoogleAnalytics.tsx:100-104).
- **PostHog**: caricato **solo con il consenso** (lib/analytics/posthog.tsx:398) e con un import a richiesta (lib/analytics/posthog.tsx:419). Non pesa su chi non consente, cioè anche sui motori.
- **Sentry**: caricato a richiesta, non nel primo pacchetto (instrumentation-client.ts:26, 69).
- **Stripe (pagamenti)**: `loadStripe` / `@stripe/stripe-js` **non compaiono** in app, components e lib (grep vuoto). Sulle pagine pubbliche non parte nessuno script Stripe. Ipotesi: il pagamento passa per una pagina di Stripe.
- **Chat di terze parti**: nessun widget trovato nel codice (ricerca di Crisp, Tawk, Intercom, Tidio, Zendesk: solo menzioni non di caricamento).
- Giudizio: sugli script il sito è **già in ordine**. Non è qui che si guadagna.

## Risposta 5 — Le 3 correzioni che rendono di più, in ordine

### Correzione 1 (rossa) — Fissare il dominio con il www, sia su Vercel sia nel paracadute del codice

**Titolo:** Fissa il sito sull'indirizzo con il www, così ogni pagina ne ha uno solo

**Cosa fare, testo esatto:**
- Vercel, Produzione: `NEXT_PUBLIC_APP_URL=https://www.mycity-marketplace.com` (se manca o è scritta diversa). Serve un nuovo deploy perché le variabili `NEXT_PUBLIC_` entrano nel pacchetto al momento della costruzione.
- Vercel, Domini: `mycity-marketplace.com` → rimando permanente a `www.mycity-marketplace.com`.
- Codice (branch, giallo), lib/env.ts:124, da / a:
  ```ts
  export const DOMINIO_PUBBLICO = `https://${DOMINIO_MYCITY}`;
  export const DOMINIO_PUBBLICO = `https://www.${DOMINIO_MYCITY}`;
  ```
  (`DOMINIO_MYCITY` resta senza www perché serve anche agli indirizzi email, lib/contatti-pubblici.ts:59.)

**Cosa cambia:** ogni scheda di negozio e prodotto dichiara ai motori un indirizzo solo, quello col www. Anche se un giorno la variabile sparisse, il paracadute punterebbe al dominio giusto e non a quello che rimanda altrove.
**Se va bene:** in Search Console / Bing Webmaster, nel controllo di un indirizzo, la «pagina canonica scelta» coincide con quella dichiarata. Le versioni senza www escono dai risultati da sole.
**Come si torna indietro:** si rimette il valore vecchio della variabile e si ripubblica il deploy precedente (un clic su Vercel).

### Correzione 2 (gialla, ma la scelta è di Nicola) — Una cache delle letture per scheda e negozio

**Titolo:** Fai leggere le schede al database una volta al minuto, non a ogni visita

**Cosa fare:** avvolgere le letture di `precaricaProdotto` / `precaricaNegozio` in `unstable_cache` con `revalidate: SECONDI_CATALOGO_FRESCO` (60 secondi, lib/queries/cache-pubblica.ts:35) e un'etichetta per id (`prodotto-<id>`, `negozio-<id>`). Svuotare l'etichetta con `revalidateTag` dove il negoziante salva prodotto o negozio. **Non** toccare `revalidate = 0` né `force-dynamic`: oggi non servono a niente e la CSP ne ha bisogno. Va scritto in un branch e collaudato da chi non l'ha scritto. Le righe esatte della modifica non le scrivo qui: dipendono da `lib/queries/precarico.ts`, che ho letto solo in parte.

**Cosa cambia:** quando un motore o più clienti aprono la stessa scheda nello stesso minuto, il database risponde una volta sola. Meno attesa, meno rischio di errore. Il negoziante che cambia un prezzo lo vede subito, perché il salvataggio svuota la cache.
**Se va bene:** su Vercel il tempo medio di risposta di `/product/[id]` e `/store/[id]` scende, e calano gli errori 5xx nei giorni di passaggio dei motori. Da misurare prima e dopo: oggi il numero non c'è.
**Come si torna indietro:** si toglie l'involucro `unstable_cache`, una modifica sola.
**Sovrapposizione:** la patch di platform-infra (consegne/platform-infra/2026-12-11-pagine-piu-veloci-per-google.patch) tocca solo `app/product/[id]/page.tsx` e non usa cache delle letture (grep: zero `unstable_cache` / `revalidate`). Non si pestano, ma vanno unite nello stesso branch.

### Correzione 3 (rossa) — Un noindex nelle intestazioni per anteprime e indirizzo vecchio

**Titolo:** Chiudi ai motori le anteprime anche nelle intestazioni, senza toccare i siti dei clienti

**Cosa fare, testo esatto** (next.config.js, dentro `headers()`, dopo la regola di riga 80-83):
```js
...(process.env.VERCEL_ENV === 'preview'
  ? [{ source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }]
  : []),
{
  source: '/:path*',
  has: [{ type: 'host', value: 'mycity-phi.vercel.app' }],
  headers: [{ key: 'X-Robots-Tag', value: 'noindex' }],
},
```
Mai una regola con `*.vercel.app`: spegnerebbe i siti dei clienti (middleware.ts:448-449).
Prima di firmare, una prova da una macchina con la rete: `curl -sI <un'anteprima>` e `curl -sI https://mycity-phi.vercel.app/robots.txt`. Se Vercel mette già il noindex, questa correzione è solo una cintura in più e si può rimandare.

**Cosa cambia:** un'anteprima linkata per sbaglio, o l'indirizzo vecchio di Vercel, non può finire nei risultati di ricerca anche se un motore ignora il robots.
**Se va bene:** nessun indirizzo `vercel.app` del marketplace compare in Search Console / Bing Webmaster tra le pagine indicizzate; i siti dei clienti restano dentro.
**Come si torna indietro:** si toglie il blocco da `headers()` e si ripubblica.

---

## Dettagli tecnici

**Comandi di verifica (da una macchina con la rete, sola lettura):**
```
curl -sI http://mycity-marketplace.com/        # atteso: 308/301 → https://www.mycity-marketplace.com/
curl -sI https://mycity-marketplace.com/       # atteso: 308/301 → https://www.mycity-marketplace.com/
curl -sI http://www.mycity-marketplace.com/    # atteso: 308 → https://www...
curl -sI https://www.mycity-marketplace.com/product/<id>/   # atteso: 308 → senza barra finale
curl -s  https://www.mycity-marketplace.com/ | grep -o '<link rel="canonical"[^>]*>'
curl -sI https://mycity-phi.vercel.app/robots.txt           # oggi 200, nessun rimando (middleware.ts:854)
```

**Righe lette (main 4234c20):** vercel.json:1-40 · next.config.js:13-27, 74-100 · middleware.ts:415-447, 853-856 (più grep) · lib/dominio-unico.ts:1-63 · lib/env.ts:118-124, 151-153, 195-230 · lib/contatti-pubblici.ts:59 · app/layout.tsx:36-43, 128-146, 318-341 · app/page.tsx:153-155 · app/robots.ts (grep 13, 18-20, 49) · app/product/[id]/layout.tsx:28-31, 38-64, 104-122, 148 · app/store/[id]/layout.tsx:20-23, 74-82, 105 · lib/supabase/lettura-per-metadati.ts:57, 100-131 · lib/queries/metadati-vetrina.ts:33-44 · components/GoogleAnalytics.tsx:85-106 · lib/analytics/posthog.tsx (grep 398, 419) · instrumentation-client.ts (grep 26, 69).

**Fuori dal mio pezzo, segnalato:** lib/agenti/osm.ts:6 e lib/agenti/rete.ts:94 si presentano ai siti esterni con `+https://www.mycity.it`, che il codice stesso dice non essere nostro (lib/agenzia/indirizzi-nostri.ts:82). Non tocca i motori di ricerca, ma è un indirizzo sbagliato in giro.

**Scorecard (RUBRICA-LIVELLI, 1-5):** dati reali 4 · completezza 4 · reversibilità 5 · osservabilità 3 · giudizio 4 · verifica dal vivo 1. I due più bassi: verifica dal vivo (rete bloccata) e osservabilità (manca il numero di letture per scheda e i 5xx reali).
