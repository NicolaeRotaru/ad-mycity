---
data: 2026-12-11 10:28
tipo: consegna
reparto: seo
fonte: analisi del 10/12 23:47 (mai salvata) rifatta e controllata sui file l'11/12 tra le 10:19 e le 10:28
---

# La SEO del marketplace: chi fa cosa, ed entro quando

In due righe: ogni pezzo della SEO ha ora una persona e un giorno, dal 11/12 al 15/1.
Te ne servono tre firme: Search Console, il sì del titolare di Pane Quotidiano, le correzioni del codice.

## In parole semplici
Il 10/12 alle 23:47 hai chiesto perché nessuno si è occupato della SEO del marketplace.
La SEO è il lavoro che fa trovare MyCity a chi cerca su Google, senza pagare pubblicità.
Dal 24 giugno abbiamo scritto quattro piani SEO, ma sul sito vero è arrivato un pezzo solo.
Il lavoro non si è fermato per pigrizia: si è perso, perché nessun pezzo aveva un nome, un giorno e una card da firmare.
Qui sotto ogni pezzo aperto ha una persona e una data. Tre pezzi diventano card da firmare.

## Cosa cambia per te
Da oggi la SEO non può più sparire in un file che nessuno apre.
Ogni lavoro ha un responsabile e un giorno vero, fra oggi e il 15 gennaio.
Per le quattro azioni pronte da luglio è scritto cosa ne resta: gran parte di due è già nel codice, il resto entra nei pezzi nuovi.
Detto in un altro modo: invece di un piano in più, hai una lista corta di cose da firmare.

## Cosa devi fare
Tre cose, in quest'ordine.
Prima: collegare il sito a Search Console entro mercoledì 16/12, circa 10 minuti, i passi sono più sotto.
Seconda: chiedere al titolare di Pane Quotidiano il sì sulla descrizione nuova, entro sabato 19/12.
Terza: scrivere «vai» per le correzioni piccole del codice, già pronte in una patch, e unire il ramo entro venerdì 18/12.

## Cosa non ho verificato
Il sito vero non l'ho aperto: la rete di questa sessione lo blocca. Quello che dico sul sito viene dal codice.
Non so se Google conosce già qualche pagina: lo dice solo Search Console, che non è collegato.
L'anno 1976 e la consegna a domicilio di Pane Quotidiano non sono verificati: li deve confermare il titolare.
La durata del lavoro sui prodotti preparati dal server non la conosco: la stima la deve dare lo sviluppatore.

## Le cinque cause, ognuna con la sua prova

1. **Le azioni di luglio non sono mai diventate card.** Le quattro azioni SEO di luglio stanno nel file delle azioni pronte con lo stato «PRONTA, nessun codice scritto». Nella coda «Da approvare» non c'è nessuna card con quei testi. Nel Pannello si vede solo la coda: quindi tu non le hai mai viste da firmare.
2. **La descrizione di Pane Quotidiano non è mai cambiata.** L'hai approvata il 6/7. Il 10/12 alle 23:47 il database diceva ancora «pane, miele biologico (acacia, tiglio, castagno, propoli)». In vetrina ci sono 5 prodotti: 2 kefir, hummus, pesto e pudding. Pane e miele non ci sono.
3. **Nessuno ha passato le correzioni del codice allo sviluppatore.** La mappa del sito esclude un negozio di prova con un codice sbagliato. Il file per i motori di ricerca lascia aperte pagine private come i preferiti. Erano scritte nei piani, ma nessuno le ha mai consegnate a chi scrive il codice.
4. **Senza Search Console la SEO non ha un numero.** Search Console è lo strumento gratuito di Google che dice quante pagine conosce e quante volte ci mostra. Non è mai stato collegato. Senza quel numero, nessuno poteva dire se la SEO andava avanti o era ferma.
5. **Le forze sono andate altrove.** Da luglio a dicembre il lavoro è andato su negozi, percorso d'acquisto e siti dei clienti. La SEO restava un lavoro senza scadenza, e un lavoro senza scadenza perde sempre.

## Chi fa cosa, ed entro quando

| Lavoro | Chi | Entro quando |
|---|---|---|
| Collegare Search Console, mandare la mappa del sito e importare tutto su Bing | Nicola | mercoledì 2026-12-16 |
| Chiedere al titolare il sì sulla descrizione nuova di Pane Quotidiano | Nicola | sabato 2026-12-19 |
| Scrivere la descrizione approvata nella vetrina di Pane Quotidiano | AD, dopo il sì del titolare | due giorni dopo il sì |
| Archiviare il negozio di prova «PROVA - Raquel Cafè» (card già in coda, la 282) | Nicola | martedì 2026-12-15 |
| Preparare e provare la patch delle correzioni piccole (il ramo si apre al «vai» di Nicola) | senior tech | venerdì 2026-12-11, fatto |
| Firmare e unire le correzioni piccole del codice | Nicola | venerdì 2026-12-18 |
| Far preparare dal server i prodotti della pagina negozio, dell'elenco negozi e delle categorie | senior frontend-dev | stima di frontend-dev da chiedere: la domanda la passo io entro sabato 2026-12-12 |
| Far scrivere il pulsante SEO del Pannello nella coda «Da approvare», insieme agli altri pulsanti con lo stesso difetto | senior builder-automazioni, poi firma di Nicola | sabato 2026-12-19 |
| Leggere ogni lunedì i numeri di Search Console e scriverli nel quaderno SEO | senior seo | primo lunedì 2026-12-28, poi ogni lunedì |
| Preparare la scheda Google di MyCity e la richiesta al titolare per la scheda di Pane Quotidiano | senior seo prepara, Nicola firma | venerdì 2027-01-15 |

Un esempio di come si legge la tabella. Se il 16/12 Search Console è collegato e la mappa è inviata, lunedì 28/12 io leggo il primo numero vero. Se il 16/12 non è collegato, il 17/12 te lo ricordo io, senza aspettare il lunedì.

## I passi di Search Console, circa 10 minuti

1. Apri search.google.com/search-console con l'account Google di MyCity. Clicca «Aggiungi proprietà» e scegli il riquadro «Dominio».
2. Scrivi mycity-marketplace.com, senza https e senza www. Così la proprietà copre tutte e due le versioni.
3. Copia il testo che comincia con «google-site-verification=».
4. Su Vercel apri Domains, poi mycity-marketplace.com, poi DNS Records. Clicca Add: tipo TXT, nome «@» oppure vuoto, valore il testo copiato. Salva.
5. Se Vercel dice che non gestisce lui il dominio, metti lo stesso record TXT dove hai comprato il dominio.
6. Torna su Search Console e premi «Verifica». Se non passa, riprova dopo un'ora: i record TXT a volte tardano.
7. Nel menu «Sitemap» scrivi sitemap.xml e premi «Invia». Ti aspetti «Riuscita».
8. Su bing.com/webmasters scegli «Importa da Google Search Console». Arrivano sito, verifica e mappa insieme, senza rifare i passi.

Cosa NON si fa: non si crea una chiave di lettura automatica senza di te. Quella chiave è una decisione tua, e la chiederò solo dopo il primo mese di numeri.

## La descrizione nuova di Pane Quotidiano

Perché conta: la descrizione della vetrina diventa anche il testo che Google mostra sotto il titolo. Il codice ne prende i primi 160 caratteri. Oggi quel testo promette pane e miele, che in vetrina non ci sono.

Il testo proposto, con i primi 160 caratteri pensati per Google:

«Pane Quotidiano, negozio di alimentari in Via Calzolai 25 nel centro di Piacenza: su MyCity kefir, hummus, pesto e pudding biologici. Dal 1976 in centro storico. In vetrina trovi kefir biologico parzialmente scremato, kefir di latte di capra, hummus di ceci senza aglio, pesto genovese e pudding alla vaniglia: li ordini online e li ricevi a casa, in città.»

Cosa va confermato dal titolare prima di pubblicarlo:
- **L'anno 1976.** Viene dai piani di luglio, non da un documento del negozio. Se il titolare non lo conferma, quella frase si toglie.
- **La consegna a domicilio.** La frase «li ricevi a casa, in città» promette un servizio. Se per Pane Quotidiano la consegna non è attiva, si scrive «li prenoti online e li ritiri in negozio».
- **Che tutti e cinque i prodotti siano biologici.** Il dato viene dalle etichette lette il 7/11, non da un controllo di oggi.

Senza il sì del titolare, la descrizione non si pubblica.

## Cosa succede alle azioni pronte da luglio

- **Allineare la vetrina di Pane Quotidiano al catalogo (luglio, la A21).** Diventa una card nuova, qui sotto. Il testo di luglio è superato: citava «dal 1976» e «consegna locale» come fatti, e non lo sono.
- **Completare i dati per i motori e correggere l'indirizzo della pagina (la A22).** Tre pezzi su quattro sono già nel codice: l'indirizzo della pagina corretto il 5/11, gli orari e la scheda prodotto con il prezzo. Resta un pezzo piccolo: il negozio è dichiarato come «negozio» generico invece che «alimentari». Lo passo al senior tech per le correzioni piccole.
- **Rivendicare le due schede Google, Pane Quotidiano e MyCity (la A23).** Non diventa card adesso: prima serve Search Console. È nella tabella, con data 15/1/2027.
- **Migliorare la categoria «Alimentari» (la A31).** Il titolo della categoria è già nel codice, in forma generale per tutte le categorie. Manca l'elenco dei prodotti leggibile da Google. Entra nel lavoro dei prodotti preparati dal server, perché oggi la categoria i prodotti li carica solo dopo.

## Card pronte per la coda

### 🟡 #340 — Collega il sito a Search Console e manda a Google la mappa del sito · ⏳ accodata 2026-12-11 10:28 · @seo

**In parole semplici.** Search Console è lo strumento gratuito di Google che dice quante pagine di MyCity conosce e quante volte le mostra. Non è mai stato collegato. Senza, nessuno sa se Google ci ha visti.

**Cosa cambia per te.** Google riceve la lista delle pagine del sito e noi vediamo numeri veri. Bing arriva insieme, con un'importazione sola. Per la lettura automatica ogni lunedì serve poi una chiave di sola lettura, che crei tu: è una decisione a parte.

**Cosa devi fare tu.** Circa 10 minuti, entro mercoledì 16/12. Aggiungi la proprietà «Dominio» per mycity-marketplace.com, metti il record TXT su Vercel, premi «Verifica», invia sitemap.xml, poi importa su Bing Webmaster. Scrivi «fatto» qui e parto io con la lettura.

**Cosa non ho verificato.** Non so se il sito è già verificato in un altro modo: nella home non c'è il segno di verifica, ma un record TXT da qui non si vede. Non so se il dominio è gestito da Vercel o da chi l'ha venduto.

Cosa cambia: Google riceve la mappa del sito e MyCity ha il primo numero SEO vero, dopo sei mesi senza.
Se va bene: lunedì 28/12 il primo cruscotto, e sapremo se Google conosce la pagina di Pane Quotidiano.

Dettagli: passi completi in `consegne/seo/2026-12-11-seo-chi-fa-cosa-e-quando.md` §«I passi di Search Console». Proprietà di tipo Dominio (copre www e senza www). Nessuna chiave API: quella resta una decisione separata. Origine: piano del 9/12 punto 4.8, `consegne/seo/2026-12-09-prima-pagina-google-dieci-senior.md`.

---

### 🔴 #341 — Chiedi al titolare di Pane Quotidiano il sì sulla descrizione nuova del negozio · ⏳ accodata 2026-12-11 10:28 · @seo

**In parole semplici.** La vetrina di Pane Quotidiano dice che vende pane e miele biologico. Nel catalogo online invece non c'è né pane né miele: ci sono cinque prodotti biologici da frigo, a partire dal kefir. Il testo nuovo racconta quello che c'è davvero. Lo avevi approvato il 6/7, ma non è mai stato scritto.

**Cosa cambia per te.** Chi cerca kefir o prodotti bio in centro a Piacenza legge su Google un testo che corrisponde alla vetrina. È la pagina pubblica di un negozio vero: per questo serve prima il sì del titolare.

**Cosa devi fare tu.** Entro sabato 19/12 fai leggere il testo al titolare e chiedigli tre conferme: l'anno 1976, la consegna a domicilio, che i cinque prodotti siano tutti biologici. Poi scrivi qui «ok» con le sue correzioni, e lo scrivo io nella vetrina.

**Cosa non ho verificato.** La data di apertura e il servizio di consegna vengono dai piani di luglio: nessuno li ha controllati col negozio. Per il bio mi fido di una lettura delle etichette fatta un mese fa.

Cosa cambia: il testo sotto il titolo di Pane Quotidiano su Google smette di promettere pane e miele che non ci sono.
Se va bene: Search Console misura le prime volte che compariamo per kefir e bio a Piacenza, entro 90 giorni.

Dettagli: testo in `consegne/seo/2026-12-11-seo-chi-fa-cosa-e-quando.md` §«La descrizione nuova». Campo `store_description` del profilo c0b240c0-2a86-4218-9d0f-5154f08ff929, scrittura con `node cervello/marketplace.mjs` (prima `leggi`, backup della riga). I primi 160 caratteri diventano la meta description (`lib/queries/metadati-vetrina.ts:88`). Sostituisce la A21 di `AZIONI-PRONTE.md`.

---

### 🟡 #342 — Firma le correzioni piccole del codice che aiutano Google a leggere il sito · ⏳ accodata 2026-12-11 10:28 · @seo

**In parole semplici.** Le correzioni sono pronte in un file, controllate ma non ancora provate coi test. Nella mappa del sito c'è ancora il negozio finto, perché il codice lo cerca con un numero che non è il suo. La mappa dà a Google anche la ricerca interna e i negozi senza prodotti. Le regole per i motori non chiudono tre pagine private, per esempio i preferiti.

**Cosa cambia per te.** Google riceve una mappa pulita: oggi i negozi dentro sarebbero Pane Quotidiano e SDG Agenzia, senza il negozio di prova. Il sito vero non cambia finché tu non unisci.

**Cosa devi fare tu.** Scrivi «vai» nella chat dell'Ufficio sulla SEO. Una sessione mette le correzioni in un ramo del sito, esegue i test e apre la richiesta di unione. Poi la unisci tu, entro venerdì 18/12.

**Cosa non ho verificato.** I test non sono stati eseguiti: qui l'installazione dei pacchetti si è rotta tre volte. Si eseguono nel ramo, prima dell'unione. Il percorso «Home › Negozio» letto da Google resta con indirizzi a metà: sistemarlo chiede un cambio più grande.

Cosa cambia: la mappa del sito smette di mandare Google sul negozio di prova, sui negozi vuoti e sulla pagina di ricerca, e le pagine private restano chiuse.
Se va bene: Search Console mostra una mappa senza errori, e il lavoro sui prodotti preparati dal server parte su una base pulita.

Dettagli: patch `consegne/seo/2026-12-11-correzioni-seo-piccole.patch` (8 file, +154 −15, base mycity 4234c20, `git apply --check` OK alle 10:28), nota `consegne/seo/2026-12-11-correzioni-seo-piccole.md`. Test nuovo `tests/unit/a-google-solo-pagine-che-servono.test.ts`, atteso 3 rossi su 4 sul codice vecchio: da eseguire. Correzioni a-e fatte (elenco negozi di prova in `lib/negozi-di-prova.ts` con l'id ffb27af9-ad17-42a5-8215-a7ad3dfe0224, negozi senza prodotti fuori dalla mappa, `/search` fuori, robots su `/admin` `/seller` `/rider` `/favorites` `/shared-cart` `/accetta-condizioni`, schema prodotto con `itemCondition` e indirizzo del venditore). La f (Breadcrumb con indirizzi assoluti) non fatta: il componente gira nel browser e `env.appUrl()` lì non funziona. Da valutare nel ramo: `'@type': 'Store'` più preciso in `app/store/[id]/page.tsx:95` (resto della A22). La card 282 resta separata: archivia il negozio nel database.

## Dettagli tecnici

Fatti usati, tutti già controllati:
- Database, sola lettura, 10/12 tra le 23:46 e le 23:48 (letto dall'AD): 8 prodotti disponibili, 5 di Pane Quotidiano e 3 servizi di SDG.
- Codice letto l'11/12 alle 10:25 in `/home/user/mycity`: `app/store/[id]/page.tsx:95` `'@type': 'Store'`, `:115` `openingHoursSpecification`, `:122` commento del 5/11 sull'indirizzo canonico. `app/product/[id]/layout.tsx:200-215` `Product` + `Offer`. `app/category/[slug]/layout.tsx:95` titolo generico per categoria; nessun `ItemList` né `CollectionPage` nella cartella della categoria.
- Pannello: `pannello/src/lib/playbook-catalogo.ts:31` il compito del pulsante SEO finisce con «Accoda in AZIONI-PRONTE»; lo stesso alle righe 37 e 44 e negli altri playbook.
- Le azioni di luglio: `MyCity-Vault/90-Memoria-AI/AZIONI-PRONTE.md` righe 330 (A21), 357 (A22), 373 (A23), 387 (A31). A22 e A23 citavano «riga #31» e «riga #32» della coda: nella coda di oggi non ci sono.
- PASSO-A @tech: il tipo del negozio alla riga 95. PASSO-A @frontend-dev: stima per i prodotti preparati dal server su `app/store/[id]/page.tsx` (oggi `'use client'`), `components/ProductGrid.tsx:278`, elenco negozi e categorie, con `ItemList` sulla categoria. PASSO-A @builder-automazioni: i pulsanti playbook devono accodare in `AZIONI-IN-ATTESA.md`.
