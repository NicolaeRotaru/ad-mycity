---
data: 2026-12-11 11:12
autore: seo (capo reparto SEO)
compito: AD, da Nicola (Ufficio, 11/12/2026 11:05) — anticipa il PRESO t-seo-gbp del 15/1
colore: verde (tutto su carta); il messaggio al negozio è rosso, solo preparato
---

> **Nota dell'AD, 2026-12-11 12:05.** Nicola, Ufficio 11:55: «quando dicevo google mi riferivo al motore di ricerca in generale e non alla maps» (fatto `seo.ambito`). Le parti 1 e 4 di questo file (la scheda Google su Maps) sono ferme con la card 345. Le parole cercate e la mappa ricerche→pagine restano valide. Il piano aggiornato: `consegne/seo/2026-12-11-seo-motori-di-ricerca-non-maps.md`.


# Scheda Google di MyCity, parole per pagina, tipo di negozio, messaggio a Pane Quotidiano

**In due righe:** la scheda Google di MyCity è scritta e pronta da incollare, ma mancano da te il nome e l'indirizzo per la verifica.
Ho anche trovato tre titoli o testi del sito che sbagliano la parola cercata, e ho preparato il messaggio per Pane Quotidiano.

## In parole semplici
La scheda Google è il riquadro che compare su Google e su Maps quando qualcuno cerca un'attività.
Esempio: chi a Piacenza scrive «kefir di capra Piacenza» deve arrivare alla pagina del kefir di capra di Pane Quotidiano, 2,95 euro.
Qui trovi il testo completo di quella di MyCity, pronto da incollare, più tre cose che servono alla ricerca.
La seconda è una tabella: per ogni prodotto vero di Pane Quotidiano, quale ricerca deve portare a quale pagina.
La terza è una regola di codice che dice a Google «questo è un negozio di alimentari» invece di un generico «negozio».
La quarta è il messaggio pronto per chiedere al titolare di Pane Quotidiano di prendere in mano la sua scheda Google.

## Cosa cambia per te
Quando decidi di aprire la scheda di MyCity, il testo c'è già: nome, categoria, descrizione di 555 caratteri su 750, servizi, zona, primo post.
Il nome che ti consiglio è «MyCity», senza «Piacenza»: Google vieta di aggiungere la città al nome se non fa parte del marchio vero.
Un intoppo da sapere subito: nel vault non c'è l'indirizzo di MyCity, e Google lo chiede comunque per verificare la scheda, anche se poi non lo mostra.

## Cosa devi fare
1. Dirmi se il nome è «MyCity» (consiglio mio) o «MyCity Piacenza».
2. Darmi l'indirizzo da usare per la verifica di Google (la sede legale va bene, resterà nascosto).
3. Decidere quando pubblicarla. Il consiglio di luglio resta: dopo la prima consegna vera. Google sospende le schede «a domicilio» che non lavorano.
4. Dare il via, quando vuoi, al messaggio per Pane Quotidiano (parte 4): è un'azione rossa, non l'ho mandato.

## Cosa non ho verificato
- I nomi italiani delle categorie Google: li ho scritti a memoria. Vanno scelti dall'elenco di Google al momento della creazione.
- Se Pane Quotidiano ha già una scheda Google e se è già rivendicata: non l'ho cercato oggi, lo vede il titolare.
- I volumi di ricerca: non li ho. Ogni riga della tabella dice «volume da leggere in Search Console».
- Lo slug della categoria Latticini & Formaggi: non l'ho letto nel database, nella regola di codice è segnato «ipotesi».
- I titoli della parte 2 li ho ricostruiti dalla formula nel codice, non dalla pagina vera: il sito è bloccato da questa rete.

---

**Dettagli tecnici**

## 1. La scheda Google di MyCity (testo da incollare)

**Nome: «MyCity».** Perché:
- In app/layout.tsx (righe 140-171) convivono `title: 'MyCity Piacenza — Marketplace…'` e `openGraph.siteName: 'MyCity'`.
- Le regole di Google per le schede dicono: il nome deve essere quello che l'attività usa nel mondo reale, senza città o parole chiave aggiunte. «MyCity Piacenza» rischia la sospensione per keyword nel nome.
- «Piacenza» resta nel titolo delle pagine e nella zona servita: lì è descrizione, non nome.
- Coerenza (NAP): lo stesso «MyCity» va usato in `siteName`, nello schema Organization e sui social. Il titolo della home può restare «MyCity Piacenza — …» perché è un titolo, non un nome.

**Tipo di scheda:** attività che consegna a domicilio, senza sede aperta al pubblico (in inglese «service-area business»).
L'indirizzo di MyCity non è in registro-fatti.json (cercato con grep «indirizzo|sede|address»: nessun fatto con la sede di MyCity).
Quindi scrivo: **attività senza sede aperta al pubblico, zona servita Piacenza.** L'indirizzo per la verifica lo deve dare Nicola; nella scheda resterà nascosto.

**Categoria principale:** Servizio di consegna della spesa (in inglese «Grocery delivery service»).
**Categorie secondarie:** Servizio di consegna (in inglese «Delivery service»).
Ne metto una sola, di proposito: le altre che verrebbero in mente («Negozio di alimenti biologici», «Negozio online») descrivono le botteghe, non MyCity, e una categoria che non corrisponde all'attività è un motivo di sospensione.

**Descrizione (555 caratteri su 750):**

> MyCity è il marketplace dei negozi di Piacenza: compri online dalle botteghe della città e ricevi la spesa a casa, all’ora che scegli. Ogni negozio ha la sua vetrina con prodotti, foto e prezzi chiari, e paghi alla consegna. Consegniamo fino a 5 km dal negozio, misurati sul percorso di strada. Oggi in vetrina trovi i prodotti biologici di una bottega del centro storico: kefir, hummus, pesto, budini. Per chi ha un negozio a Piacenza, MyCity è il modo di vendere online senza imparare un’app nuova: i clienti restano del negozio e si lavora su WhatsApp.

Fonti di ogni frase:
- «all'ora che scegli», «paghi alla consegna»: `DESCRIZIONE_DEL_SITO` in lib/site-branding.ts riga 119-120.
- «fino a 5 km… sul percorso di strada»: fatto `consegna.raggio` (Nicola, 29/11). Attenzione: lo stesso fatto dice che il codice oggi misura ancora in linea d'aria. Finché non cambia, la frase è più stretta del sito, non più larga.
- «kefir, hummus, pesto, budini»: i 5 prodotti in vetrina letti dall'AD l'11/12 alle 11:06.
- «i clienti restano del negozio», «WhatsApp»: i paletti di CONTESTO_BUSINESS.
- Niente prezzi di consegna nella descrizione: cambiano (`consegna.promessa`) e Google sconsiglia prezzi e promozioni lì.
- Quando i negozi diventano più di uno, la frase «Oggi in vetrina…» va riscritta.

**Servizi (campo «Servizi»):**
- Consegna della spesa a domicilio a Piacenza
- Scelta della fascia oraria di consegna
- Consegna veloce in 30-60 minuti (fonte: `consegna.promessa`)
- Pagamento alla consegna
- Vetrina online per i negozi di Piacenza

**Zona servita:** Piacenza (comune). Non aggiungo comuni vicini: con 5 km da un negozio del centro non li copriamo (ipotesi: la via esatta non l'ho riletta oggi), e una zona che non serviamo è una promessa falsa.

**Sito web:** https://www.mycity-marketplace.com (dominio indicato nel fatto del 28/11 sul sito dei clienti; che risponda oggi non l'ho provato, è bloccato da questa rete).

**Orari:** da non mettere finché non c'è una regola sulle fasce di consegna nel registro. Ipotesi: l'orario degli ordini online è 24 ore su 24, quello delle consegne no. Va deciso con operations.

**Primo post (tipo «Novità», pulsante «Ordina online»):**

> Su MyCity c'è la vetrina di Pane Quotidiano, la bottega bio del centro di Piacenza. Kefir di capra in bottiglia di vetro, hummus di ceci senza aglio, pesto genovese bio: scegli l'ora e te li portiamo a casa.
> Link del pulsante: https://www.mycity-marketplace.com/store/c0b240c0-2a86-4218-9d0f-5154f08ff929

Questo post nomina un negozio. Prima di pubblicarlo serve il sì del titolare (stessa logica della parte 4).
Foto del post: una delle foto prodotto già nel database, del kefir di capra (90386a8f-…), non un'immagine generata.

## 2. Mappa parole → pagina

Titoli ricostruiti dalle formule nel codice (SOLA LETTURA, /home/user/mycity):
- prodotto: `${product.name} — ${storeName} a Piacenza · MyCity` (app/product/[id]/layout.tsx riga 129; `storeName` = `profiles.store_name`, riga 123)
- categoria: `${name} a Piacenza — Compra online dai negozi locali · MyCity` (app/category/[slug]/layout.tsx riga 95)

Il nome del negozio lo scrivo «Pane Quotidiano» come nel file dei dati dell'AD; il valore esatto di `store_name` non l'ho riletto.

| Ricerca che la pagina deve servire (intento; volume di ognuna da leggere in Search Console) | Pagina | Titolo che il codice genera oggi | Caratteri | Nota |
|---|---|---|---|---|
| «kefir di capra Piacenza» (acquisto) | /product/90386a8f-f342-479b-8588-7583a4c2ef27 | Kefir di latte di capra biologico — Pane Quotidiano a Piacenza · MyCity | 71 | Buono. Oltre ~60 caratteri Google può tagliare la coda «· MyCity», non la parola chiave. |
| «kefir biologico Piacenza» (acquisto) | /product/418b20af-8a08-4bec-8924-1acc40e8f6fb | Berchtesgadener Land kefir biologico 400g parzialmente scremato — Pane Quotidiano a Piacenza · MyCity | 101 | Troppo lungo: «Piacenza» finisce fuori dal taglio. Il nome comincia dalla marca. Ipotesi di nome migliore: «Kefir biologico parzialmente scremato 400 g Berchtesgadener Land». |
| «hummus senza aglio» / «hummus biologico Piacenza» | /product/faa5f3ac-b696-4b79-96c1-c08814708008 | Hummus di ceci senza aglio biologico — Pane Quotidiano a Piacenza · MyCity | 74 | Buono: «senza aglio» è un bisogno preciso. |
| «pesto genovese biologico Piacenza» | /product/034d599d-fdef-4ecb-9cb3-9e7bcdb9e0e0 | Pesto Genovese Bio — Pane Quotidiano a Piacenza · MyCity | 56 | Buono. Manca il formato (120 g, dalla descrizione). |
| «budino alla vaniglia biologico» | /product/e6ba0473-1f7b-4213-a98b-856fd3b12929 | Pudding alla vaniglia bio — Pane Quotidiano a Piacenza · MyCity | 63 | In Italia si cerca «budino»: la descrizione lo dice, il nome no. Ipotesi: «Budino alla vaniglia bio». |
| «alimentari a domicilio Piacenza», «spesa online Piacenza» | /category/alimentari | Alimentari a Piacenza — Compra online dai negozi locali · MyCity | 64 | Titolo buono. **Descrizione falsa:** `CATEGORY_LONG_DESC.alimentari` = «Alimentari tipici piacentini. …» (riga 26), ma i 4 prodotti della categoria sono kefir bavarese, hummus, pesto genovese, budino. Nessuno è tipico piacentino. |
| «latticini a domicilio Piacenza» | /category/(slug da leggere nel DB) | Latticini & Formaggi a Piacenza — Compra online dai negozi locali · MyCity | 74 | Un solo prodotto: pagina sottile. Non va spinta; la ricerca la serve meglio la pagina del kefir di capra. Descrizione = ripiego generico (nessuna voce in `CATEGORY_LONG_DESC`). |
| «negozio bio Piacenza centro», «prodotti biologici Piacenza» | /store/c0b240c0-2a86-4218-9d0f-5154f08ff929 | (titolo del negozio: non ricostruito oggi) | — | La pagina del negozio, non una categoria «bio» con un negozio solo. |

**Cannibalizzazione da evitare.** I due kefir stanno in categorie diverse: il vaccino in Alimentari, quello di capra in Latticini & Formaggi.
Le due pagine non si pestano i piedi se ognuna tiene la sua parola: «kefir biologico» il primo, «kefir di capra» il secondo.
Che il kefir vaccino vada spostato in Latticini è una correzione della scheda prodotto: la passo a qualita-schede, non la rifaccio.

**Chi raccoglie cosa (senza rifare il lavoro degli altri):**
- Nomi dei prodotti (kefir vaccino, budino): PASSO-A qualita-schede e ai-copywriter. Il nome lo cambia il negozio, è una scrittura nel database.
- Descrizione falsa della categoria Alimentari: PASSO-A tech, da aggiungere alla card 342 se non c'è già. Proposta di testo: «Alimentari dai negozi di Piacenza: prodotti biologici, latticini, conserve. ${fraseComeArriva()}».

## 3. Il tipo di negozio per Google

Oggi app/store/[id]/page.tsx riga 95 scrive `'@type': 'Store'` per ogni negozio.
È corretto ma generico: Google non capisce che Pane Quotidiano vende alimenti.
**Regola:** il tipo nasce dalla categoria principale dei prodotti del negozio (la più frequente). Se non c'è una corrispondenza, resta `Store`.
Pane Quotidiano: 4 prodotti in Alimentari + 1 in Latticini & Formaggi → `GroceryStore`.
Effetto onesto: il tipo aiuta Google a classificare il negozio, ma da solo non sposta la posizione. È un piccolo passo, a costo quasi zero.

Codice proposto (testo, NON applicato: su /home/user/mycity sta lavorando tech):

```ts
// lib/seo/tipo-negozio.ts — tipo schema.org dalla categoria principale del negozio.
// Solo tipi che esistono su schema.org; se non c'è corrispondenza resta 'Store'.
const TIPO_PER_CATEGORIA: Record<string, string> = {
  alimentari: 'GroceryStore',
  'latticini-formaggi': 'GroceryStore', // ipotesi: slug da leggere nella tabella categories
  gastronomia: 'GroceryStore',
  panetteria: 'Bakery',
  panificio: 'Bakery',
  pasticceria: 'Bakery',
  macelleria: 'ButcherShop',
  fiori: 'Florist',
  abbigliamento: 'ClothingStore',
  libri: 'BookStore',
  elettronica: 'ElectronicsStore',
  casa: 'HomeGoodsStore',
  giardino: 'GardenStore',
  sport: 'SportingGoodsStore',
  giocattoli: 'ToyStore',
};

/** slugCategorie = lo slug della categoria di primo livello di ogni prodotto in vetrina. */
export function tipoNegozioPerGoogle(slugCategorie: (string | null | undefined)[]): string {
  const conta = new Map<string, number>();
  for (const s of slugCategorie) {
    const tipo = s ? TIPO_PER_CATEGORIA[s] : undefined;
    if (tipo) conta.set(tipo, (conta.get(tipo) ?? 0) + 1);
  }
  let migliore = 'Store';
  let max = 0;
  for (const [tipo, n] of conta) if (n > max) { migliore = tipo; max = n; }
  return migliore;
}
```

E in app/store/[id]/page.tsx, riga 95:

```ts
-    '@type': 'Store',
+    '@type': tipoNegozioPerGoogle(slugCategorieDeiProdotti),
```

`slugCategorieDeiProdotti` va preso dai prodotti che la pagina già carica (non ho verificato dove, va guardato da tech). Gli slug `fiori`, `latticini-formaggi`, `panetteria` e simili sono ipotesi: vanno confrontati con la tabella `categories` (in lib/products/externalSync.ts riga 37 ci sono alimentari, abbigliamento, casa, elettronica, libri, giardino, bellezza, sport, giocattoli).
Prova che deve diventare rossa se il difetto torna: un test su `tipoNegozioPerGoogle(['alimentari','alimentari','latticini-formaggi'])` che si aspetta `GroceryStore`, e su `([])` che si aspetta `Store`. Poi il controllo con il Rich Results Test di Google sulla pagina del negozio.
PASSO-A tech.

## 4. Messaggio a Pane Quotidiano per la sua scheda Google (azione ROSSA: preparata, non mandata)

**Titolo:** Chiedi a Pane Quotidiano di prendere in mano la sua scheda Google
**Chi:** il titolare di Pane Quotidiano (negozio c0b240c0-2a86-4218-9d0f-5154f08ff929). Il contatto è nel database, non lo scrivo qui.
**Canale:** WhatsApp, come dice il paletto «si lavora su WhatsApp».
**Non si sovrappone a:** card 341 (descrizione del negozio). Questa riguarda Google, non la vetrina MyCity.

**Testo esatto:**

> Buongiorno, sono di MyCity.
> Una cosa che le porta clienti senza spendere nulla: la scheda di Pane Quotidiano su Google e su Maps, quella con orari, foto e recensioni.
> Se la rivendica lei, la gestisce lei: può correggere gli orari, rispondere alle recensioni e mettere le foto del negozio.
> Si fa così, in circa 10 minuti:
> 1. apra business.google.com con l'account Google del negozio;
> 2. cerchi «Pane Quotidiano» con via e città;
> 3. tocchi «Rivendica questa attività» e scelga come verificare (telefono, cartolina o un breve video del negozio, lo decide Google).
> Se la scheda è già sua, basta controllare che gli orari siano quelli di oggi.
> Se vuole, nel campo dei link può aggiungere anche la sua vetrina su MyCity, così chi la trova su Google può ordinare. È una sua scelta, i clienti restano suoi.
> Se le serve una mano, la aiutiamo noi passo per passo.

**Cosa cambia:** Pane Quotidiano controlla da solo la sua scheda su Google e Maps: orari giusti, foto vere, risposte alle recensioni. È la prima cosa che guarda chi cerca «negozio bio Piacenza centro» prima di uscire di casa.
**Se va bene:** controlliamo con lui orari e categoria della scheda (bozza nel playbook di luglio, consegne/seo/2026-07-20-playbook-seo-locale.md) e, se è d'accordo, aggiungiamo il link alla vetrina MyCity come link per ordinare.

Effetto atteso sui numeri: più visite alla vetrina di Pane Quotidiano da Maps. Quante, non lo so: si misura in Search Console e nelle statistiche della scheda, non prima.
