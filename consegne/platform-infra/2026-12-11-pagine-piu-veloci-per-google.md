---
data: 2026-12-11 11:12
autore: platform-infra
compito: SEO del marketplace, pezzo "primo schermo più veloce" (richiesta di Nicola, Ufficio 11/12 11:05)
colore: giallo (modifica al codice del sito, da applicare in un branch; niente deploy)
---

# Pagine più veloci per Google: cosa ho trovato nel codice

## In parole semplici
Di cosa parlo: Google fa salire nei risultati le pagine che si aprono veloci, e questo lavoro serve a farle aprire più in fretta.
Ho controllato le tre pagine che Google guarda di più: la scheda prodotto, la pagina negozio e la home.
Le correzioni "classiche" per la velocità ci sono già quasi tutte. C'è una sola correzione piccola e sicura, ed è nella patch (il file con le righe di codice da cambiare, pronto da applicare).
In breve: il sito è già messo bene sul primo schermo. Ho trovato un solo pezzo da alleggerire, e non ho inventato le altre due.

## Cosa cambia per te
Chi arriva da Google sulla scheda di un prodotto scarica un po' meno codice.
Il caricatore di foto per le recensioni ora parte solo quando un cliente con l'accesso apre il modulo della recensione.
L'effetto è piccolo e **da misurare**: non ho i tempi veri di caricamento.

## Cosa devi fare
Niente adesso. L'AD applica la patch in un branch e fa la PR; i controlli automatici del sito la provano.
Poi chi ha l'accesso a PostHog fa girare la query qui sotto, prima e due settimane dopo.

## Cosa non ho verificato
- Non ho compilato il sito né fatto girare i test: nella copia di lavoro non ci sono le dipendenze installate (`node_modules`).
- Non ho misurato quanti kilobyte si risparmiano: lo dice `next build` (riga "First Load JS" di `/product/[id]`), prima e dopo.
- I dati veri dei visitatori (LCP, CLS, INP) non li ho visti: stanno in PostHog, che da qui non raggiungo.

---

## Dettagli tecnici

### La correzione (1, nella patch)
| # | File:riga (su HEAD 4234c20) | Cosa | Numero che dovrebbe migliorare |
|---|---|---|---|
| 1 | `app/product/[id]/page.tsx:52` (import tolto) → `:7` (`import dynamic from 'next/dynamic'`) e `:81` (`const PhotoReviewUpload = dynamic(...)`) | `PhotoReviewUpload` passa da import statico a `next/dynamic`. Viene disegnato solo a `:1685`, dentro il modulo recensione e solo con `profile?.id`. Con l'import statico il suo codice, più `lib/storage/carica-immagine`, `lib/storage/regole-secchi` e `lib/immagini/heic-in-jpeg`, finiva nel pacchetto JS della scheda per tutti. | Peso del JS iniziale della scheda (misura diretta: `next build`). Di riflesso, forse un po' di **INP** e di tempo di avvio su telefoni lenti. Sull'**LCP** non mi aspetto un effetto visibile: la foto principale non aspetta questo codice. |

Patch: `/home/user/ad-mycity/consegne/platform-infra/2026-12-11-pagine-piu-veloci-per-google.patch` (1 file, +7 −1).
Applicazione: `git -C <repo-sito> apply --check <patch>` e poi `git apply`.

Perché è sicura:
- il componente non è mai sul primo schermo;
- i test che disegnano la pagina lo sostituiscono già con un `vi.mock` (es. `tests/unit/riparazione-r18-recensione-nascosta-dell-autore.test.tsx:118`), e il mock vale anche per l'import dinamico;
- il test del componente (`tests/unit/minori-s09-foto-recensione.test.tsx`) lo importa direttamente, quindi non cambia;
- `next/dynamic` è già usato nel sito (`components/store-sections/SectionRenderer.tsx:30`, `components/NearbyStoresMapLazy.tsx:3`).

### Gli esempi dell'AD, controllati nel codice (già fatti, nessuna correzione)
| Esempio | Esito | Dove |
|---|---|---|
| Foto principale del prodotto con `priority` / `fetchPriority="high"` | **Già fatto** | `app/product/[id]/page.tsx:917` (`priority={i === 0}`) e precarico nell'intestazione con `fetchPriority="high"` in `app/product/[id]/layout.tsx:260` |
| Immagini con `sizes` | **Già fatto** sulle foto del primo schermo | prodotto `page.tsx:918` (`SIZES_FOTO_PRODOTTO`); home `components/home/HeroStoreCard.tsx:175` (`sizes="384px" priority`) |
| Caratteri con `next/font` | **Già fatto** | `app/layout.tsx:3` (`next/font/local`), `display: 'swap'` a `:63` e `:80` |
| Copertina del negozio in priorità | **Già fatto** | `components/store-sections/HeroSection.tsx:136` (`priority: true`); le collezioni sotto sono `priority={false}` di proposito (`CollectionSection.tsx:108`) |
| Dati della scheda pronti dal server | **Già fatto** | `app/product/[id]/layout.tsx:190` e `:287` (`precaricaProdotto` + `HydrationBoundary`) |
| JavaScript pesante caricato subito | **Ipotesi, solo un pezzo trovato** | la correzione 1. `ProductQA`, `SimilarProducts`, `RecentlyViewed` e `FrequentlyBoughtTogether` sono sotto il primo schermo, ma vengono disegnati sempre. Renderli dinamici non toglie download, sposta solo l'ordine: non li tocco senza una misura. |

Non ho trovato altre due correzioni sicure: non le ho inventate.

### Come lo misuriamo (query PostHog, HogQL, da far girare a chi ha l'accesso)
Il sito manda l'evento `web_vital` con le proprietà `metric` (LCP, CLS, INP, FCP, TTFB), `value` e `rating`.
Lo fanno `lib/analytics/posthog.tsx:461` (`track('web_vital', …)`) e `:645-655`, solo per chi ha accettato i cookie analitici.
Google giudica il 75° percentile (p75), cioè il valore sotto cui sta il 75% delle visite.

```sql
SELECT
  multiIf(
    properties.$pathname LIKE '/product/%', 'scheda prodotto',
    properties.$pathname LIKE '/store/%',   'pagina negozio',
    properties.$pathname = '/',             'home',
    'altro') AS pagina,
  properties.metric AS misura,
  toStartOfWeek(timestamp, 1) AS settimana,
  count() AS campioni,
  round(quantile(0.75)(toFloat(properties.value)), 3) AS p75,
  round(100 * countIf(properties.rating = 'good') / count(), 0) AS percentuale_buone
FROM events
WHERE event = 'web_vital'
  AND properties.metric IN ('LCP', 'CLS', 'INP', 'TTFB')
  AND timestamp > now() - INTERVAL 56 DAY
GROUP BY pagina, misura, settimana
HAVING pagina != 'altro'
ORDER BY pagina, misura, settimana
```

Come leggerla:
- soglie "buone" di Google sul p75: LCP ≤ 2500 ms, INP ≤ 200 ms, CLS ≤ 0,1 (il valore `value` qui è quello grezzo di `web-vitals`; CLS è un numero puro);
- con meno di qualche centinaio di `campioni` a settimana per pagina il p75 balla: va scritto accanto al numero;
- prima/dopo: settimana del rilascio contro le due successive, sulla riga `scheda prodotto`, misure `INP` e `LCP`.

Misura diretta del peso: `next build` prima e dopo la patch, riga `/product/[id]` colonna "First Load JS". Valore: da misurare.

Scorecard (RUBRICA-LIVELLI, 1-5): verità 5 · rigore 4 · impatto 2 · chiarezza 4 · autonomia 4 · altitudine 3. I due più bassi: impatto (la correzione è piccola) e altitudine.
