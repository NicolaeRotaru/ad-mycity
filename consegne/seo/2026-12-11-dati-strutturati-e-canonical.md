---
data: 2026-12-11 12:17
autore: seo (senior SEO locale)
fonte: codice del sito /home/user/mycity, main 4234c20, letto in sola lettura
ambito: risultati di ricerca di tutti i motori (Google, Bing, DuckDuckGo, Ecosia, Yahoo, risposte AI), non Maps
---

# Dati strutturati e indirizzo ufficiale delle pagine pubbliche

**In due righe:** le etichette per i motori di ricerca sono oneste e ogni pagina ha il suo indirizzo ufficiale.
Tre correzioni le rendono più forti: categorie lette dal server, stelle solo dove si vedono, prodotto senza foto vuote.

## In parole semplici
I «dati strutturati» sono un'etichetta nascosta nella pagina. Dicono al motore di ricerca «questo è un prodotto, costa 3,50 euro, c'è».
Il «canonical» è l'indirizzo ufficiale della pagina: se la stessa pagina si apre da due indirizzi, il motore sa quale mostrare.
Ho letto le pagine home, negozio, prodotto e categoria. La base è buona: ogni pagina ha il suo indirizzo ufficiale, e il prodotto dichiara prezzo e disponibilità veri.
Ho trovato tre punti deboli. Il più grosso riguarda le pagine categoria, come «pane». La loro etichetta arriva solo dopo il programma della pagina, non nella prima pagina scaricata dal motore.
Il secondo è un rischio: le stelle del negozio finiscono nell'etichetta anche se il negoziante ha nascosto le recensioni dalla sua pagina.
Non c'è niente di finto: nessun voto inventato, nessun prezzo fisso.

## Cosa cambia per te
Oggi niente si rompe. Le tre correzioni servono a due cose.
Primo: far arrivare l'etichetta delle categorie a Bing e alle risposte AI, che leggono meno bene le pagine costruite dal telefono.
Secondo: togliere l'unico punto che un motore potrebbe contestare come «etichetta che dice cose che la pagina non mostra».

## Cosa devi fare
Niente adesso. Propongo una card gialla per far applicare le tre correzioni in un ramo separato del codice (testo pronto in fondo, sezione «Card proposta»).
Il codice è in sola lettura per me: non ho cambiato niente.

## Cosa non ho verificato
- Non ho aperto il sito vero né lo strumento di prova di Google (Rich Results Test) o di Bing. Il difetto delle categorie l'ho dedotto dal codice. Va controllato in Search Console / Bing Webmaster, o con lo strumento di prova.
- Non ho letto il database: non so se i 5 prodotti di Pane Quotidiano hanno foto, descrizione e scorte. Senza foto l'etichetta prodotto è incompleta per Google.
- Non ho controllato che la sezione recensioni del negozio mostri a video media e numero: lo do per probabile (ipotesi).
- Il codice proposto sotto non è stato compilato né provato.
- Non ho guardato i siti dei clienti su dominio proprio (`app/sito`, `app/sito-del-dominio`): sono un altro lavoro (siti-clienti).

## La tabella: pagina per pagina

| Pagina | Cosa c'è | Cosa manca o è sbagliato | Gravità |
|---|---|---|---|
| Tutte le pagine (layout radice) | Etichetta `OnlineStore` «MyCity Piacenza» con indirizzo del sito, descrizione, zona servita Piacenza (app/layout.tsx:212-225, stampata a :296) | Manca il logo e i profili social (`logo`, `sameAs`). Il nome «MyCity Piacenza» non è uguale a «MyCity» dei titoli (es. app/category/[slug]/layout.tsx:82) | minore |
| Home | Indirizzo ufficiale «/» (app/page.tsx:155). Nessuna etichetta sua | Manca l'etichetta `WebSite` con il nome del sito: è quella che Google usa per scrivere «MyCity» sopra il risultato | media |
| Negozio | Etichetta `Store`: nome, descrizione, logo, telefono, motto, indirizzo, coordinate, link social, orari, voto medio, indirizzo della pagina (app/store/[id]/page.tsx:93-125). Indirizzo ufficiale `/store/{id}` (app/store/[id]/layout.tsx:105) | Il voto medio esce anche a sezione recensioni spenta (page.tsx:117). Il negoziante può spegnerla (lib/store-site.ts:348). Città fissa «Piacenza» (page.tsx:104): giusta solo se il negozio è in città. Manca `priceRange` e `@id` | media (rischio) |
| Pagine su misura del negozio | Indirizzo ufficiale `/store/{id}/{slug}` (app/store/[id]/[slug]/layout.tsx:64) | Nessuna etichetta propria (va bene così) | nessuna |
| Prodotto | Etichetta `Product`: nome, codice, descrizione, foto, offerta con prezzo (col punto, scontato se c'è promozione), EUR, disponibilità vera, indirizzo, venditore (app/product/[id]/layout.tsx:198-218). Indirizzo ufficiale `/product/{id}` (layout.tsx:148) | Se l'elenco foto è vuoto esce `image: []` (layout.tsx:204): Google la conta come foto mancante. Mancano `brand`, `itemCondition`, l'indirizzo della pagina del venditore. Mancano spedizione e resi (`shippingDetails`, `hasMerchantReturnPolicy`): Google li segnala come avvisi, non errori | media |
| Prodotto, briciole | `BreadcrumbList` Home → categoria → prodotto (app/product/[id]/page.tsx:881) | La pagina è costruita dal telefono (`'use client'`, page.tsx:1): le briciole arrivano dopo il programma. Indirizzi relativi («/») | minore |
| Categoria | `BreadcrumbList` Home → Categorie → madre → categoria (app/category/[slug]/page.tsx:275-284, stampata a :434 e :523). Indirizzo ufficiale `/category/{slug}` (layout.tsx:103) | La pagina è `'use client'` (page.tsx:1). Prima mostra la rotella (page.tsx:244), poi l'etichetta. Nessun elenco dei prodotti (`ItemList`). Indirizzi relativi | alta |
| Componente briciole | Genera `BreadcrumbList` da ogni elenco (components/ui/Breadcrumb.tsx:41-50), spegnibile | Indirizzi relativi (`item: '/stores'`): meglio assoluti. Ultimo elemento senza indirizzo: ammesso | minore |

### Le cinque domande, una per una

1. **Quali etichette escono.** Ogni pagina: `OnlineStore` (app/layout.tsx:212). Negozio: `Store` + `BreadcrumbList` (app/store/[id]/page.tsx:93, :137). Prodotto: `Product` con `Offer` (app/product/[id]/layout.tsx:198) + `BreadcrumbList` (page.tsx:881). Categoria: `BreadcrumbList` scritto a mano (page.tsx:275), non usa il componente: niente doppioni. Home: solo l'`OnlineStore` comune.
2. **L'etichetta prodotto per Google e Bing.** C'è tutto l'obbligatorio: `name` (:201), `image` (:204), `description` (:203), `price` come testo «3.50» col punto (:210), `priceCurrency: 'EUR'` (:211), `seller` col nome del negozio (:214-216). La disponibilità è vera: «c'è» solo con stato «disponibile» e scorta sopra zero (lib/queries/metadati-vetrina.ts:68-71). Mancano due campi consigliati: `brand` e `itemCondition`. Con zero foto esce `image` vuoto (:204). Mancano spedizione e resi, che danno solo avvisi. Bing legge gli stessi campi schema.org.
3. **Markup finto o rischioso.** Nessun voto, prezzo o recensione inventati. Il voto del negozio viene dalle recensioni vere (components/store-sections/riepilogo-recensioni.ts:13-17) ed esce solo se ce n'è almeno una. Unico rischio: il voto esce anche con la sezione recensioni spenta (app/store/[id]/page.tsx:117), cioè l'etichetta direbbe una cosa che la pagina non mostra. Unico valore fisso: la città, già vista in tabella.
4. **Indirizzo ufficiale.** Sì, ogni tipo ha il suo: home (app/page.tsx:155), negozio (app/store/[id]/layout.tsx:105), pagine del negozio (app/store/[id]/[slug]/layout.tsx:64), prodotto (app/product/[id]/layout.tsx:148), categoria (app/category/[slug]/layout.tsx:103). Le pagine «non trovato» lo annullano e sono fuori indice (es. product layout.tsx:121). I parametri (`?utm=…`, filtri) non creano doppioni: l'indirizzo ufficiale è sempre il percorso pulito. Negozio e prodotto si aprono solo per id, non per nome: nessun doppione id/nome trovato. Ipotesi da controllare: maiuscole e minuscole nel nome della categoria. Lo slug finisce nell'indirizzo ufficiale così com'è.
5. **Le 3 correzioni**: sotto, in Dettagli tecnici.

## Card proposta (gialla)

**Titolo:** Fai sistemare le etichette per i motori di ricerca su categorie, negozio e prodotto

**Contenuto:** Tre correzioni nel codice del sito, in un ramo separato, dal senior frontend-dev; collaudo di qa con lo strumento di prova di Google. Dettaglio: consegne/seo/2026-12-11-dati-strutturati-e-canonical.md, sezione «Dettagli tecnici». Non tocca app/sitemap.ts, app/robots.ts, lib/negozi-di-prova.ts (già nella richiesta di modifica numero 437 del sito).

**Cosa cambia:** le pagine categoria come «pane» portano l'etichetta già nella prima pagina che Bing e le risposte AI scaricano. Il voto di Pane Quotidiano esce solo dove si vede. I suoi 5 prodotti non mandano più foto vuote.

**Se va bene:** controlliamo le pagine con lo strumento di prova di Google e di Bing, poi tu approvi la pubblicazione (rossa, a parte).

---

## Dettagli tecnici

Il codice sotto è una proposta da adattare: non compilato, non provato.

### Correzione 1 (alta) — Etichetta briciole della categoria nella pagina del server

Oggi: app/category/[slug]/page.tsx è `'use client'` (riga 1). Prima dei dati restituisce `<LoadingState />` (riga 244). Il `BreadcrumbList` (righe 275-284) esce solo dopo il caricamento nel browser. Il layout server già legge la categoria (app/category/[slug]/layout.tsx:118).

In app/category/[slug]/layout.tsx, righe 114-121, da:

```tsx
export default async function CategoryLayout(
  { children, params }: { children: React.ReactNode; params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const cat = await fetchCategory(slug).catch(() => undefined);
  if (cat === null) notFound();
  return children;
}
```

a:

```tsx
export default async function CategoryLayout(
  { children, params }: { children: React.ReactNode; params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const cat = await fetchCategory(slug).catch(() => undefined);
  if (cat === null) notFound();
  const base = env.appUrl();
  const madre = cat?.parent_id
    ? await leggiPerMetadati<{ name: string; slug: string }>('categories', 'name, slug', { id: cat.parent_id })
    : null;
  const briciole = cat && {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${base}/` },
      { '@type': 'ListItem', position: 2, name: 'Categorie', item: `${base}/categorie` },
      ...(madre ? [{ '@type': 'ListItem', position: 3, name: madre.name, item: `${base}/category/${madre.slug}` }] : []),
      { '@type': 'ListItem', position: madre ? 4 : 3, name: cat.name, item: `${base}/category/${slug}` },
    ],
  };
  return (
    <>
      {briciole && (
        <script type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(briciole).replace(/</g, '\\u003c').replace(/>/g, '\\u003e') }} />
      )}
      {children}
    </>
  );
}
```

Nello stesso lavoro: togliere le due righe `<script type="application/ld+json" … breadcrumbSchema …/>` in app/category/[slug]/page.tsx:434 e :523, e l'oggetto `breadcrumbSchema` (righe 274-284). Altrimenti l'etichetta esce due volte.
Da verificare: che `env` e `leggiPerMetadati` siano già importati nel layout (riga 91 usa `leggiPerMetadati`), e che `cat` abbia `parent_id` e `name` (righe 84, 89).
Passo dopo, non in questa correzione: un `ItemList` con i prodotti della categoria, sempre dal server.

### Correzione 2 (media, rischio) — Il voto del negozio solo se la sezione recensioni si vede

In app/store/[id]/page.tsx, righe 117-121, da:

```tsx
    aggregateRating: riepilogo ? {
      '@type': 'AggregateRating',
      ratingValue: riepilogo.media.toFixed(1),
      reviewCount: riepilogo.totale,
    } : undefined,
```

a:

```tsx
    aggregateRating: riepilogo && sections.some((s) => s.type === 'reviews') ? {
      '@type': 'AggregateRating',
      ratingValue: riepilogo.media.toFixed(1),
      reviewCount: riepilogo.totale,
      bestRating: 5,
    } : undefined,
```

`sections` è già calcolato alla riga 90 (`enabledSections(home)`); che ogni sezione abbia il campo `type` lo dice lib/store-site.ts:348. Da verificare: che la sezione `reviews` (components/store-sections/SectionRenderer.tsx:58) mostri media e numero a video.

### Correzione 3 (media) — Etichetta prodotto completa e senza foto vuote

In app/product/[id]/layout.tsx, riga 204, da:

```tsx
    image: Array.isArray(product.images) ? product.images : undefined,
```

a:

```tsx
    image: Array.isArray(product.images) && product.images.length > 0 ? product.images : undefined,
```

e nell'offerta, righe 213-216, da:

```tsx
      url: `${env.appUrl()}/product/${product.id}`,
      seller: product.profiles?.store_name
        ? { '@type': 'LocalBusiness', name: product.profiles.store_name }
        : undefined,
```

a:

```tsx
      url: `${env.appUrl()}/product/${product.id}`,
      itemCondition: 'https://schema.org/NewCondition',
      seller: product.profiles?.store_name
        ? { '@type': 'LocalBusiness', name: product.profiles.store_name, url: `${env.appUrl()}/store/${product.seller_id}` }
        : undefined,
```

Da verificare: il nome del campo con l'id del negozio nel prodotto (qui scritto `seller_id`, ipotesi: non l'ho letto). `itemCondition: NewCondition` vale solo se il sito non vende usato: CONTESTO_BUSINESS.md mette l'usato tra le cose da non costruire, quindi oggi è vero.
Lasciati fuori di proposito: `brand` (il marchio vero del prodotto non è un campo che ho visto; scrivere il nome del negozio come marca sarebbe impreciso) e spedizione/resi (`shippingDetails`, `hasMerchantReturnPolicy`): vanno scritti con le tariffe e la politica resi vere, da confermare con legale-privacy e operations. Sono avvisi, non errori.

### Fuori dalle tre, per dopo
- Home: aggiungere un'etichetta `WebSite` con `name: 'MyCity'` in app/page.tsx (oggi solo il canonical alla riga 155). E allineare il nome «MyCity Piacenza» di app/layout.tsx:215.
- Indirizzi assoluti nel componente briciole: components/ui/Breadcrumb.tsx:48, `item: item.href` diventa l'indirizzo completo.
- Profilo pubblico `/u/{handle}`: quando il profilo esiste non dichiara un canonical (app/u/[handle]/page.tsx:113-122, solo il caso «non trovato» alla riga 112 lo annulla).

### Scorecard (1-5, rubrica livelli)
Verità dei dati 4 · Completezza 4 · Utilità per Nicola 4 · Prova nel codice 4 · Rischio gestito 4 · Prova sul sito vero 2.
I due assi più bassi: prova sul sito vero (nessuna prova col Rich Results Test né con l'HTML scaricato) e completezza (database non letto, quindi foto e descrizioni dei 5 prodotti sconosciute).

### Effetto atteso sui numeri
Le pagine categoria e prodotto diventano adatte ai risultati arricchiti (briciole, prezzo, disponibilità) anche per i motori che non eseguono il programma della pagina. Stima onesta: nessun numero di clic prevedibile senza Search Console (card 340 in coda).
