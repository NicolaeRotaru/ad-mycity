---
data: 2026-12-11 17:22
chi: retail-media
---

# Il primo lavoro trovato da retail-media

## In parole semplici

Il mio campo è lo spazio «in evidenza» dentro MyCity. Vuol dire un prodotto messo in cima alla home, alla ricerca o a una categoria.

Oggi quello spazio non porta soldi, ed è giusto così: vende davvero un negozio solo.

Ho però trovato una promessa scritta che nessuno mantiene. Le schede di due abbonamenti di SDG promettono «in evidenza nella tua categoria una settimana al mese» e «in home page due settimane al mese».

Il sito non sa mettere nessuno in cima alla home o a una categoria. Lo sa fare solo nella ricerca, e anche lì le sponsorizzate sono sospese.

In più, quei due abbonamenti dal 6/12 non si vendono più.

Detto in altro modo: una vetrina pubblica promette uno spazio che il sito non mostra, dentro un prodotto che non vendiamo più.

## Il lavoro trovato

**Togliere la promessa «in evidenza» dalle schede Business e Premium di SDG, finché lo spazio non esiste davvero.** Colore: giallo.

Le prove, una per riga:

1. La promessa sta nel listino del sito: `lib/agenzia/preventivo.ts:167` (Business, 200 €) e `:180` (Premium, 300 €). Copia locale del sito al commit 4234c20, 11/12 alle 08:57.
2. La promessa finisce nella descrizione pubblica dei prodotti. `lib/agenzia/prodotti-sdg.ts:43` scrive la riga «Vetrina» nella descrizione. Il commento in testa allo stesso file dice che la migrazione 707 la porta nel database.
3. SDG è approvata con 3 prodotti: `LAVORO-APERTO.md:172`, nota del 24/11.
4. Il carosello «Sponsorizzato» sa fare tre posti: home, ricerca, categoria (`components/SponsoredCarousel.tsx:18`). È montato in una sola pagina, la ricerca (`app/search/page.tsx:585`). Ho cercato in tutto `app/`, `components/` e `lib/`: nessun'altra pagina lo usa.
5. Le sponsorizzate sono sospese. La pagina del negoziante lo dice: «le sponsorizzate sono sospese» (`app/seller/promote/page.tsx:139`).
6. Le fasce non si vendono più. Il registro dei fatti, voce del listino firmata il 6/12 alle 23:05: «Le tre fasce di prima (Base, Business, Premium) non si vendono più». Il nuovo listino non contiene la parola «evidenza».

**Una correzione a un documento nostro.** L'analisi del 5/12 dice che «in evidenza» «non è nel codice» (`consegne/strategia/2026-12-05-cosa-offriamo-ai-negozi-oggi.md:120`). È vero solo a metà.

Il motore c'è già: la tabella delle sponsorizzate, la pagina di amministrazione, il pagamento da 4,99 € a settimana (`app/api/sponsored/checkout/route.ts:21`). Manca solo di mostrarle in home e in categoria. Costruirlo costerebbe poco.

**Perché non propongo di costruirlo adesso.**

- I negozi approvati sono 3 su 14 iscritti, e ne vende uno solo, Pane Quotidiano. Fonte: l'analisi del 5/12, letta dal database verso le 22:45.
- In una categoria con un negozio solo, «in evidenza» mostra lo stesso prodotto che era già in cima. La vendita in più è zero.
- Chi paga per uno spazio che non gli porta vendite in più, il mese dopo non rinnova.
- Il momento giusto, per me, è quando una categoria ha almeno 3 negozi che vendono. È una mia stima, da validare coi dati.

**Le cinque domande, con onestà.** Questo lavoro è una riparazione, non una crescita.

1. Abitudine che cambia: nessuna. Il titolare che legge la scheda trova scritto solo quello che riceve.
2. Negozio che incassa il primo mese: nessuno. Si evita un abbonato deluso.
3. Paletti rotti: nessuno.
4. Fatica in più: zero, per il negozio e per il cittadino.
5. Cassa in 2-4 settimane: no. Si evita una perdita, non si guadagna.

Non passa la 2 e la 5. Lo porto lo stesso, perché è una promessa falsa in una vetrina pubblica. Sul lato ricavi del mio campo, invece, oggi il lavoro utile è **niente**: c'è un negozio solo che vende.

## Cosa ho già fatto

- Il controllo nel codice del sito, in sola lettura: le sei prove qui sopra.
- La mappa di cosa esiste per lo spazio «in evidenza»: il motore c'è, i posti in home e in categoria no.
- Le tre interrogazioni pronte per chi ha il database, in fondo.
- Non ho toccato il sito, il database, la coda delle azioni o altri file.

## Cosa serve da Nicola

**Togli dalle schede degli abbonamenti SDG la promessa «in evidenza in categoria e in home».**

Cosa cambia: le schede Business (200 € al mese) e Premium (300 € al mese) nella vetrina di SDG smettono di promettere una settimana in evidenza nella categoria e due settimane in home. Nessun negozio perde niente: nessuno le ha mai ricevute, perché il sito non le mostra.

Se va bene: un senior del sito toglie le due frasi dal listino in un ramo. Poi scrive la migrazione che riscrive le due descrizioni nel database, e ti porta la richiesta di unione. «In evidenza» torna nel listino quando una categoria ha 3 negozi che vendono: allora preparo io prezzo minimo, regola d'asta e tetto di spazi.

Se i due prodotti sono già nascosti o già riscritti, resta solo da allineare il listino del sito. Lo dice la prima interrogazione qui sotto.

## Cosa non ho verificato

- Il database: non ce l'ho. Non so se le due descrizioni in produzione hanno ancora la frase, né se i due prodotti sono visibili.
- La pagina vera della vetrina SDG: non l'ho aperta.
- Se il preventivo mandato ai titolari mostra la riga «Vetrina» della fascia: ho seguito solo la descrizione dei prodotti.
- Il ricavo delle sponsorizzate oggi: lo suppongo 0 €, perché sono sospese. È un'ipotesi.
- La soglia «3 negozi che vendono per categoria»: mia stima, senza il traffico per pagina.
- Di quanto fidarsi: 85 su 100 sulle prove nel codice, 40 su 100 sullo stato del database.

## Dettagli tecnici

Interrogazioni in sola lettura, da far girare a chi ha il database. I nomi delle colonne di `sponsored_listings` vengono da `app/seller/promote/page.tsx:87` e `app/admin/sponsored/page.tsx:99`.

```sql
-- 1. Le due descrizioni promettono ancora «in evidenza»? I prodotti sono visibili?
select id, name, status,
       position('evidenza' in description) > 0 as promette_categoria,
       position('home page' in description) > 0 as promette_home
from products
where id in ('11111111-1111-1111-1111-5d9000000102','11111111-1111-1111-1111-5d9000000103');

-- 2. Il ricavo delle sponsorizzate: quante ce ne sono, dove, con quanti click.
select placement, status, count(*), min(start_date), max(end_date),
       sum(impressions) as impression, sum(clicks) as click
from sponsored_listings group by 1, 2;

-- 3. Quanti negozi diversi per categoria hanno prodotti disponibili (ipotesi: products.seller_id).
select c.slug, count(distinct p.seller_id) as negozi
from products p join categories c on c.id = p.category_id
where p.status = 'available' group by 1 order by 2 desc;
```
