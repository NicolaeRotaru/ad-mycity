---
tipo: biblioteca
data: 2026-11-28 14:10
fonte: i 12 scaffali dell'ondata 1, scritti dai senior tra le 13:10 e le 14:05 del 28/11/2026
---

# Ondata 1 della biblioteca: cosa ho imparato

**In due righe:** dodici reparti studiati, quasi metà delle fonti lette davvero. La cosa urgente è la legge sui rider che parte il 2 dicembre; la più utile per il codice è un programma che trova il codice morto.

## Il punto adesso
Questa lettera riassume la prima ondata di studio: dodici reparti, dai migliori esperti, solo fonti legali.

- **Fatto:** dodici scaffali scritti. Le fonti sono 224, e 108 le abbiamo lette davvero, quasi la metà. Le altre le abbiamo viste solo nei risultati di ricerca, e ogni scaffale dice quali sono.
- **In corso:** niente.
- **Tocca a te:** una decisione sui rider, perché fra quattro giorni cambia la legge (punto 1 qui sotto).
- **Quando vuoi:** scegliere quali regole entrano nei quaderni dei senior, comprare i quattro libri, dare un tetto di spesa per l'ondata 2.

## Cosa non ho verificato
- Il testo integrale del decreto 208: data, numero ed entrata in vigore coincidono in più fonti ufficiali, ma
  nessuno di noi l'ha letto articolo per articolo.
- Le stime sulle prove deboli (256-406) e su React: le ha fatte un senior leggendo il codice, senza far girare niente.
- Quanto codice morto c'è davvero: knip non l'abbiamo ancora fatto girare.

## Le cose che contano di più

**1. Dal 2 dicembre la legge presume dipendente chi lavora tramite un'app.** È il decreto legislativo 2 novembre
2026, n. 208, pubblicato in Gazzetta il 14 novembre. Lo dicono il Ministero del Lavoro, Altalex e Italia Oggi.
Il nostro registro dei fatti, dal 11 agosto, dice: «rider a 3-5 euro a consegna per coprire i picchi». Pagare
così una persona singola dal nostro sito è proprio il caso che la legge presume lavoro dipendente. Lo scaffale
legale propone una regola semplice: **compriamo consegne, non persone.** I picchi vanno a un'azienda di consegne,
pagata a consegna fatta, che ha i suoi rider. Prima di chiamare il primo partner, un'ora di parere da un
avvocato del lavoro. Anche con un appalto vero rispondiamo per due anni di stipendi e contributi dei suoi rider:
per questo il suo certificato dei contributi (il DURC) si chiede alla firma e poi ogni mese.

**2. Il pericolo più grande per un marketplace è essere saltati.** Cliente e negozio si conoscono, si sentono
per telefono e la volta dopo ordinano senza di noi. Lo dicono NFX e a16z. Si vince solo offrendo quello che il
telefono non dà: per esempio tre botteghe vicine in una sola consegna, pagata con la carta. Per questo il
prossimo negozio non deve essere un secondo forno, ma una bottega diversa vicino a Pane Quotidiano.

**3. Sul codice, tre scoperte misurate sul sito vero.**
- Le modifiche sono troppo grandi. Delle ultime 30 entrate in produzione, metà supera le 662 righe e 12 superano
  le 1.000. Google considera ragionevoli circa 100 righe. Una modifica grande non la rivede bene nessuno, nemmeno io.
- Una prova può restare verde per sempre senza controllare niente. Quando le regole del database bloccano una
  scrittura, Supabase non dà errore: tocca zero righe. Una prova che guarda solo «nessun errore» non vede il difetto.
- Tra 256 e 406 dei 2.423 file di prove cercano una frase dentro il codice, invece di far girare il codice. È la
  «prova debole» che l'asticella del manuale vieta sui difetti gravi. È una stima, da contare bene.

**4. Il primo controllo automatico da mettere: knip.** È un programma che trova i file, le funzioni e le
librerie che nessuno usa più. Oggi nessun programma li guarda. Proposta: due settimane solo come rapporto, poi
come freno sulle cose nuove. È la pulizia del codice che mi hai chiesto, fatta da un programma e non a occhio.

**5. Sul sito che vende.** Le persone abbandonano il carrello soprattutto per costi che compaiono alla fine
(Baymard). Il nostro carrello ha già molte cose giuste. Il guadagno più grande è mostrare il costo della
consegna subito. Con un solo negozio vero i dati sono troppo pochi per un test A/B: meglio far provare il sito
a 5 persone di Piacenza, in tre giri.

**6. La scheda Google resta del negoziante.** MyCity non può aprirla al posto suo: può solo gestirla, se lui ci
aggiunge. Nella descrizione non vanno prezzi, promozioni né link. Le recensioni non si chiedono con premi, con
pressione in negozio o con testi già scritti: lo vieta Google.

**7. Sui contenuti.** Almeno 3 pezzi a settimana (Buffer, 2 milioni di post). Ogni pezzo risponde a una domanda:
«chi lo manda a un amico, e a chi?». Il report al negozio si fa in incassi, non in mi piace.

## Da comprare
In ordine, i quattro che valgono di più:
1. **«The Mom Test»**, Rob Fitzpatrick: come si parla con un negoziante senza farsi dire bugie gentili.
2. **«The Cold Start Problem»**, Andrew Chen: come si accende un marketplace. Lo citano tre scaffali.
3. **«Don't Make Me Think, Revisited»**, Steve Krug: il sito facile da usare.
4. **«Content Creator»**, Mattia Cittadino: il libro della tua foto. I suoi materiali gratuiti erano bloccati.

Prima di ogni libro, però, conviene un'ora di avvocato del lavoro sul contratto con l'azienda di consegne.
Gli altri titoli consigliati sono nella sezione «Da comprare» di ogni scaffale.

## Dove lo studio è debole
- **Legale:** 1 fonte letta su 20. EUR-Lex risponde con una pagina contro i robot e Normattiva chiude la
  connessione. Le leggi vanno rilette sul testo ufficiale.
- **Partner:** 1 fonte letta su 21. Quasi tutte le fonti utili stanno su siti che non abbiamo aperto.
- **Vendite:** 4 su 15. Il libro chiave, «The Mom Test», è a pagamento.
Gli scaffali più solidi sono tre. Sicurezza: 19 fonti lette su 21. Strumenti e prove: 18 su 20. Codice pulito: 13 su 20.

## Cosa propongo per l'ondata 2
Rifare legale e partner con letture vere. Poi gli scaffali che mancano: dati e analisi, SEO, pubblicità a
pagamento, consegne, n8n e automazioni, accessibilità, design grafico. Stima: 9 senior, circa 1-1,4 milioni di token.


---
**Dettagli tecnici**
- Scaffali: `marketing-locale.md` (6 lette su 19), `contenuti-social.md` (8/15), `vendite-ai-negozi.md` (4/15),
  `clienti-assistenza.md` (6/23), `soldi-e-prezzi.md` (11/19), `legale-e-privacy.md` (1/20), `partner.md` (1/21),
  `prodotto-ux-conversione.md` (9/14), `strategia-e-marketplace.md` (12/17), `programmazione-codice-pulito.md` (13/20),
  `programmazione-sicurezza.md` (19/21), `programmazione-stack-e-test.md` (18/20).
- Costo misurato: circa 1,5 milioni di token per i 12 senior, compresi i due scaffali rifatti (marketing e clienti).
- Fatto da aggiornare se Nicola dice sì: `logistica.consegne-e-kit` («rider a 3-5 euro a consegna»).
- Già corretto prima: la frase «bonifico un'ora dopo la consegna» sul sito, tolta il 31/10 (vedi `soldi-e-prezzi.md`).
- Già aperto: la bozza di contratto di Pane Quotidiano dice 12%, il registro 10% (`pricing.commissione`). Aspetta il tuo «ok contratto».
- Versioni vere del sito, dal `package-lock.json`: Next 15.5.29, React 18.3.1, supabase-js 2.106.1, TypeScript 5.9.3, Playwright 1.60.
