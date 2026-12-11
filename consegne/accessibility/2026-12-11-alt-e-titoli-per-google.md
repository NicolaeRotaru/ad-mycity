---
data: 2026-12-11 11:18
reparto: accessibility
compito: SEO del marketplace — testo alternativo delle foto e titoli h1/h2
patch: consegne/accessibility/2026-12-11-alt-e-titoli-per-google.patch
colore: giallo (modifica al codice del sito, da applicare in un branch)
---

# Foto e titoli: cosa legge Google sulle pagine del negozio

## In parole semplici
Google capisce una pagina soprattutto da due cose che servono anche a chi usa un lettore di schermo.
La prima è il titolo principale della pagina, il tag `h1`. La seconda è il testo che descrive ogni foto, l'attributo `alt`.
Ho controllato quattro pagine: scheda prodotto, pagina negozio, categoria e home.
La scheda prodotto e la categoria sono già fatte bene: un solo titolo principale e la foto del prodotto descritta col suo nome.
Ho trovato 3 difetti veri, due seri e uno piccolo.
I due seri sono uguali: la pagina negozio e la home perdono il titolo principale se qualcuno spegne la «Copertina».
Il piccolo: le foto delle recensioni dicono «Foto 1 della recensione» senza dire di quale prodotto.

## Cosa cambia per te
Con la patch (il file con le modifiche al codice), la pagina di un negozio ha sempre un titolo principale col nome del negozio, anche senza copertina.
Lo stesso vale per la home: senza il blocco grande in alto, resta comunque un titolo.
A vista non cambia niente: il titolo di riserva si legge solo con il lettore di schermo e nel codice che legge Google.
Le foto delle recensioni dicono anche il nome del prodotto, per esempio «Foto 1 della recensione su Hummus di ceci senza aglio biologico».

## Cosa devi fare
Niente adesso. La patch la applica l'AD in un branch del sito, poi la controlla il collega del codice (frontend-dev).
Prima di unirla serve la prova automatica descritta sotto.

## Cosa non ho verificato
- Non so se oggi un negozio vero ha la copertina spenta: non ho letto la configurazione delle vetrine nel database.
  Quindi i due difetti seri sono **latenti**: certi nel codice, non visti su una pagina viva. Fiducia nel difetto: 90%.
- Non ho compilato il sito né fatto girare i test: le modifiche sono 3 file, 13 righe aggiunte e 1 cambiata.
  La patch si applica pulita sul codice di oggi (`git apply --check` passato).
- Non ho provato le pagine con un lettore di schermo vero: il sito è bloccato da questa rete.
- Non ho controllato dentro `HeroSection.tsx` se una sua opzione può nascondere il nome: ho visto il titolo alla riga 238, senza condizioni attorno.
- Che un `alt` più ricco porti visite da Google Immagini è una **ipotesi**: senza Search Console non si misura.

---

## Dettagli tecnici

### I 3 difetti corretti dalla patch

| # | Dove | Cosa c'è | Cosa va messo | Criterio | Gravità |
|---|---|---|---|---|---|
| 1 | `app/store/[id]/page.tsx:165` (`SectionRenderer`) | L'unico `<h1>` (nome negozio) sta in `components/store-sections/HeroSection.tsx:238`, che si disegna solo se la sezione `hero` è accesa. `enabledSections` (`lib/store-site.ts:478-479`) toglie le sezioni spente; la «Copertina» è spegnibile dal negoziante (`lib/store-site.ts:78`). | Se fra le sezioni non c'è `hero`: `<h1 className="sr-only">{store.store_name ?? 'Negozio'}</h1>` prima di `SectionRenderer`. | WCAG 1.3.1, 2.4.6 | seria (latente) |
| 2 | `components/home-sections/HomeSectionRenderer.tsx:129` (dentro `case 'hero'`, riga 107) | L'`<h1>` della home esiste solo nel blocco `hero`. `app/page.tsx:205` passa `homeEnabledSections` (`lib/home-site.ts:437-438`: filtra `enabled` e `sezioneAccesa`). Hero spento = home senza `h1`. | Se `daDisegnare` non contiene `hero`: `<h1 className="sr-only">` con lo stesso testo del titolo del sito (`app/layout.tsx:140`: «MyCity Piacenza — Marketplace dei negozi della tua città»). | WCAG 1.3.1, 2.4.6 | seria (latente) |
| 3 | `app/product/[id]/page.tsx:1808` | `alt={\`Foto ${i + 1} della recensione\`}`: generico, uguale su ogni prodotto. | `alt={\`Foto ${i + 1} della recensione su ${product.name}\`}` | WCAG 1.1.1 | minore |

### Cosa ho guardato e lasciato così (non sono difetti)
- `components/ProductCard.tsx:194` `alt=""`: scelta voluta (R117, commento alle righe 189-193). Il nome è già nel link che copre la scheda e nel titolo sotto. Per WCAG è corretto: la foto dentro un link già nominato è decorativa. La foto con il nome la porta la scheda prodotto.
- `app/product/[id]/page.tsx:678, 915, 1019`: la foto principale ha come `alt` il testo scritto dal negozio, oppure il nome del prodotto. Va bene.
- `app/product/[id]/page.tsx:977` `alt=""` sulle miniature: stanno dentro un `<button aria-label="Mostra foto N">`. Va bene.
- `app/product/[id]/page.tsx:555, 575, 1063`: tre `<h1>`, ma i primi due stanno in rami che escono prima (prodotto assente). A schermo ce n'è sempre uno solo.
- `components/CollectionHeader.tsx:80`: un solo `<h1>` nella pagina categoria; i titoli sotto sono `<h2>` (`app/category/[slug]/page.tsx:439, 546, 594`).
- `components/StoreMediaCarousel.tsx:95` `alt=""` sulle foto di copertina del negozio: accanto c'è il nome del negozio come titolo. Darle un `alt` («Interno di …») aiuterebbe Google Immagini, ma è una scelta di contenuto, non un difetto WCAG. Non toccato.
- Idea non fatta (ipotesi SEO): aggiungere il nome del negozio all'`alt` della foto principale del prodotto. Non lo metto: il testo del negozio, quando c'è, vale più di una regola automatica.

### La prova da aggiungere (diventa rossa se il difetto torna)
Il test che c'è oggi, `tests/e2e/06-seo-and-a11y.spec.ts:65-67`, conta solo le `img` **senza** attributo `alt`.
Un `alt=""` lo passa. Quindi una foto prodotto muta non lo fa diventare rosso.

Proposta, da aggiungere in `tests/e2e/06-seo-and-a11y.spec.ts` (non eseguita da qui). L'id è un prodotto vero e in vetrina, letto dal database alle 11:06 dell'11/12/2026 (Hummus di ceci, negozio `c0b240c0-…`).

```ts
test('scheda prodotto: un solo h1 e la foto principale descritta', async ({ page }) => {
  await page.goto('/product/faa5f3ac-b696-4b79-96c1-c08814708008');
  await expect(page.locator('h1')).toHaveCount(1);
  // La foto principale: la prima immagine che non sta in un bottone (miniature)
  // né in un link a un altro prodotto (schede «simili», mute per scelta R117).
  const alt = await page
    .locator('main img:not(button img):not(a[href^="/product/"] img)')
    .first()
    .getAttribute('alt');
  expect(alt?.trim(), 'la foto principale del prodotto ha alt vuoto').toBeTruthy();
});

test('home e negozio hanno sempre un h1', async ({ page }) => {
  for (const url of ['/', '/store/c0b240c0-2a86-4218-9d0f-5154f08ff929']) {
    await page.goto(url);
    await expect(page.locator('h1'), `${url} senza titolo principale`).toHaveCount(1);
  }
});
```

Il selettore della foto principale è da collaudare sulla pagina vera: lo ricavo dal codice, non da una pagina aperta.
Per il caso «copertina spenta» il test e2e non basta: prova solo la vetrina com'è oggi, e non so se ha la copertina accesa.
Serve un test unitario su `HomeSectionRenderer` con `sections=[]` che si aspetta un `h1`: da scrivere a frontend-dev, con i mock che usano già i test in `tests/unit/`.

### Come applicare
```
git -C <repo-sito> checkout -b a11y/titoli-e-alt
git -C <repo-sito> apply consegne/accessibility/2026-12-11-alt-e-titoli-per-google.patch
```
Passa a frontend-dev per la revisione del codice e a qa per il collaudo.
