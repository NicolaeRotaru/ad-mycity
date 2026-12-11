---
data: 2026-12-11 12:20
reparto: seo
tipo: consegna
compito: Nicola, Ufficio 11/12/2026 12:07 — «metti a lavoro tutti i senior che hanno a che fare con l'ottimizzazione del marketplace sui motori di ricerca»
base-codice: mycity main 4234c20 (sola lettura)
database: letto dall'AD alle 12:15 (solo SELECT)
---

# SEO del marketplace, secondo giro: otto senior su otto pezzi nuovi

## In parole semplici
Stamattina dieci senior avevano fatto i primi pezzi SEO. In questo giro altri otto hanno guardato quello che mancava. Ognuno ha un pezzo solo, nuovo, e lo ha consegnato finito.
Il sito, letto come lo legge un motore, è già in buono stato. Niente stelle finte, prezzi giusti, link veri, script pesanti solo dopo il consenso.
Restano ritocchi piccoli: pagine-raccolta senza indirizzo ufficiale, pagine private aperte, il dominio col «www» da fissare su Vercel.

## Cosa cambia per te
Una card nuova, la 347: due minuti su Vercel e un «vai» per i ritocchi nel codice.
Le altre proposte dei senior stanno nei loro file. Non le ho messe in coda per non riempirla: o sono già coperte da una card, o aspettano un numero vero.

## Cosa devi fare
Firmare la 347, dopo la 340 (Search Console) e insieme alla 342 (correzioni piccole).
Decidere quando vuoi la card 325 sul prezzo ai negozi: la pagina delle domande frequenti dice ancora «10%».

## Cosa non ho verificato
Nessuna prova del sito è girata: qui i pacchetti del sito non sono installati.
Il sito vivo non si apre da questa sessione. La ricerca web non è Google né Bing.
Il database l'ho letto io alle 12:15; i senior no.

## I numeri veri del database
Questa sezione dice cosa possono trovare oggi i motori, letto alle 12:15.
- Negozi pubblici: 3. Pane Quotidiano con 5 prodotti, SDG Agenzia con 3, il negozio di prova con 0.
- Visite arrivate da un motore di ricerca, dall'inizio: 30 pagine viste, tutte da google.com. L'ultima il 14/11/2026. Da Bing, DuckDuckGo, Yahoo, Ecosia, ChatGPT e Perplexity: 0.
- Queste visite contano solo chi ha accettato i cookie statistici: sono un minimo.
- Nessun ordine porta scritto da dove è arrivato il cliente.

## Chi ha fatto cosa
Ogni riga dice il senior, cosa ha trovato e dove sta il lavoro.
- **seo**: i dati strutturati sono onesti; tre ritocchi (briciole delle categorie, stelle solo se si vedono, foto vuote). `consegne/seo/2026-12-11-dati-strutturati-e-canonical.md`
- **frontend-dev**: cinque raccolte senza indirizzo ufficiale, pagine private aperte, «falso 404». Patch pronta. `consegne/frontend/2026-12-11-pagine-inesistenti-e-doppioni.md` e `.patch`
- **devops-sre**: nessuna intestazione blocca il sito; il dominio col «www» va fissato su Vercel. `consegne/devops-sre/2026-12-11-indirizzo-unico-e-intestazioni.md`
- **ai-copywriter**: titoli e descrizioni nuovi per 21 pagine fisse, caratteri contati. `consegne/copy/2026-12-11-titoli-e-descrizioni-pagine-fisse.md`
- **guide-e-aiuto**: 10 domande che la gente fa ai motori; 7 risposte verificate, 3 aspettano te. `consegne/guide-e-aiuto/2026-12-11-domande-che-la-gente-fa-ai-motori.md`
- **attribuzione-marketing**: la provenienza delle visite c'è, quella degli ordini no. `consegne/attribuzione-marketing/2026-12-11-ordini-che-arrivano-dai-motori.md`
- **intelligence**: 8 ricerche locali indicative; MyCity non compare in nessuna. `consegne/intelligence/2026-12-11-chi-compare-nelle-ricerche-locali.md`
- **qa**: collaudo delle due patch del mattino: si applicano insieme, ma manca la prova che fallisce senza. `consegne/qa/2026-12-11-collaudo-patch-seo.md`

## Cosa non è entrato in coda, e perché
- La frase «10%» nelle domande frequenti: è già la card 325.
- La vista che conta gli ordini dai motori (rossa, attribuzione-marketing): con 30 visite in sei mesi non c'è niente da contare. Si riapre quando Search Console mostra clic veri.
- La cache delle letture a 60 secondi e il noindex sulle anteprime in `next.config.js` (devops-sre): la prima è una scelta che vale quando i motori passano davvero; la seconda tocca un file di configurazione. Restano nel file, pronte.
- Il link da visitpiacenza.it (intelligence): da valutare dopo i dieci siti di stamattina.

## Dettagli tecnici
- Consulta per i numeri: `seller_public_profiles` (3 righe), `products` con `status = 'available'` (8 righe: 5 di `c0b240c0-…`, 3 di `11111111-…-5d9000000001`), `activity_events` con `referrer` dei motori (30 righe, `is_bot` falso, ultima 2026-11-14 15:13 UTC).
- Prove ricontrollate dall'AD: `lib/constants.ts:67` (5 km), `app/checkout/page.tsx:39` (fascia scelta dal cliente), `app/piu-venduti/page.tsx:1` e `app/piccoli-prezzi/page.tsx:1` ('use client', nessun layout), `app/category/[slug]/page.tsx:1` ('use client'), `app/store/[id]/page.tsx:117` (aggregateRating), `lib/env.ts:124` + `lib/contatti-pubblici.ts:59` (ripiego senza www), `app/loading.tsx` esiste, `app/faq/page.tsx:175-177` (`FRASE_PREZZO_NEGOZI`).
- Patch: `git apply --check` pulito alle 12:11 (accessibility, platform-infra, seo) e alle 12:17 (frontend).
- Esclusi da questo giro: search-relevance e search-reco-scientist (curano la ricerca interna del sito, non i motori); i dieci senior del mattino hanno già consegnato e aspettano le tue unioni.
