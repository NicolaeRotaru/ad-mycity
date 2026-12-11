---
data: 2026-12-11 17:17
chi: analytics-engineering
colore: giallo
confidenza: 90% sul difetto nel codice, 60% sull'esempio dell'ordine da 11,95 euro (non ho il database)
---

# Il Pannello conta i soldi in contanti nel giorno sbagliato

Di cosa parlo: della casella «incasso» del Pannello, che serve a Nicola per vedere i soldi entrati.
In breve: i contanti finiscono nel giorno dell'ordine, non in quello in cui arrivano. Ho pronta la correzione, serve il suo sì.

## In parole semplici

Nel Pannello c'è la casella «incasso»: oggi, ultimi 7 giorni, ultimi 30 giorni.
Il conto prende gli ordini pagati, ma li mette nel giorno in cui il cliente ha **ordinato**.
Non li mette nel giorno in cui i soldi sono **arrivati**.

Con la carta non cambia niente: si paga mentre si ordina.
Con i contanti cambia tutto: i soldi arrivano alla consegna, a volte settimane dopo.
Pane Quotidiano, l'unico negozio vero, oggi lavora solo in contanti.

Detto in un altro modo: il giorno in cui Pane Quotidiano incassa davvero, il Pannello può segnare 0 euro.

## Il lavoro trovato

**Esempio concreto (probabile, da confermare con la lettura qui sotto).**
Il 13/11 alle 14:56 è arrivato un ordine da 11,95 euro, in contanti, su Pane Quotidiano.
Fonte: STATO.md, riga 223.
Il 9/12 risultava fra i 5 ordini aperti, tutti in contanti e nessuno consegnato.
Fonte: STATO.md, riga 25.
Il 13/12, fra due giorni, quell'ordine compie 30 giorni.
Da quel momento esce da tutte e tre le finestre: oggi, 7 giorni, 30 giorni.
Se i contanti arrivano dopo il 13/12, quegli 11,95 euro non compaiono mai nella casella «incasso».
Entrano solo nella media dello scontrino, calcolata su tutto lo storico.

**La prova nel codice (letta, non supposta).**
- Il sito crea ogni ordine in contanti come «da pagare»: `payment_status: 'PENDING'` (`mycity/app/api/orders/cod/route.ts:1792`).
- Diventa «pagato» solo quando qualcuno registra i contanti (`mycity/lib/cassa/registra-incasso.ts:125-127`).
- Il Pannello filtra l'incasso sulla data dell'ordine, `created_at`, e non sulla data dei contanti, `cash_confirmed_at` (`pannello/src/lib/marketplace-db.ts:265-267`).
- La lettura degli ordini non chiede nemmeno la data dei contanti (`marketplace-db.ts:223`).
- Lo stesso difetto c'è nel «ricavo commissioni 30 giorni»: la lettura filtra già sulla data dell'ordine (`marketplace-db.ts:637`).

**Perché è il mio lavoro.**
È un difetto di definizione, non di dati: la grana del tempo è sbagliata.
La guida dei numeri lo copia uguale e non dice quale data conta (GLOSSARIO-KPI.md, riga 62 su 131).
Le divergenze già scritte sono 10, da D1 a D10: nessuna delle 10 parla della data dell'incasso.

**Le cinque domande.**
1. Abitudine che cambia: Nicola vede i contanti il giorno in cui arrivano. Quindi registrare l'incasso diventa un gesto che si vede.
2. Negozio che incassa: Pane Quotidiano, i suoi primi euro in contanti.
3. Paletti: nessuno rotto. Cambia solo il conto interno del Pannello.
4. Fatica: zero per il negozio e per il cittadino.
5. Cassa in 2-4 settimane: il lavoro non crea soldi. Li rende visibili nel giorno giusto. È un effetto indiretto, e lo dico.

## Cosa ho già fatto

1. Ho letto il codice del sito e del Pannello e trovato le cinque righe qui sopra.
2. Ho scritto il primo modello pulito degli ordini: una riga per ordine, con la «data dell'incasso» e uno «stato economico». È in fondo, nei dettagli tecnici.
3. Ho scritto 4 controlli automatici per quel modello. Non li ho fatti girare: qui non ho il database.
4. Ho preparato la correzione del Pannello, già scritta riga per riga. Non l'ho applicata.

Il mio numero è «staging funzionante» (lo staging è il primo strato: una copia pulita dei dati grezzi, su cui poggiano i conti). Passa da 0 modelli a 1 modello scritto, con 4 controlli. Funzionante lo diventa solo quando i controlli girano sui dati veri.

## Cosa serve da Nicola

**Titolo della card: Conta i contanti nel giorno in cui arrivano, non nel giorno dell'ordine**

Cosa cambia: nella casella «incasso» del Pannello, gli 11,95 euro di Pane Quotidiano (e ogni ordine in contanti) compaiono il giorno in cui il fattorino o il negozio registra i soldi. Oggi spariscono dal conto se arrivano più di 30 giorni dopo l'ordine.

Se va bene: la correzione entra nel Pannello. Nel glossario la riga dell'incasso dice «data dell'incasso: per i contanti il giorno della registrazione, per la carta il giorno dell'ordine». Poi faccio girare i 4 controlli sui dati veri e scrivo l'esito.

È gialla per due motivi: tocca il codice del Pannello e cambia la definizione di un numero che leggono finanza, analista e la guida dei numeri. Prima di pubblicarla va avvisata la finanza.

## Cosa non ho verificato

- **Non ho letto il database.** Non so se l'ordine da 11,95 euro è ancora «da pagare» oggi. La lettura che lo dice è la numero 1 qui sotto.
- Non so se tutti gli incassi in contanti scrivono `cash_confirmed_at`. Lo dice un commento del codice (`mycity/app/api/rider/cash-confirm/route.ts:73`), ma l'incasso registrato dall'amministratore non l'ho controllato riga per riga. Il controllo 3 qui sotto serve proprio a scoprirlo.
- Non ho provato la correzione del Pannello: non l'ho né compilata né fatta girare.
- Gli ordini «rimborsati in parte» oggi escono del tutto dall'incasso, anche se una parte dei soldi è rimasta. È un'altra divergenza, la segnalo ma non la risolvo qui: serve una decisione.

---

## Dettagli tecnici

### Lettura 1 (ipotesi, da far girare in sola lettura): lo stato dei 5 ordini di Pane Quotidiano

```sql
-- <SELLER_ID_PANE_QUOTIDIANO> = l'id del venditore, non il nome
select id, payment_method, payment_status, delivery_status,
       total_price, created_at, cash_confirmed_at,
       now() - created_at as eta
from orders
where seller_id = '<SELLER_ID_PANE_QUOTIDIANO>'
  and payment_status <> 'FAILED'
order by created_at;
```
Atteso se l'ipotesi regge: 5 righe `cod` / `PENDING`, `cash_confirmed_at` vuoto, la più vecchia del 13/11.

### Modello `stg_orders` → `mart_ordini` (grana: 1 riga = 1 ordine)

Strato staging: copia pulita di `orders`, solo rinomina e tipi, nessuna logica.
Strato mart: la logica di business, una volta sola.
Lineage: `mart_ordini` ← `stg_orders` ← tabella `orders` del marketplace (sola lettura).

```sql
-- stg_orders: 1 riga = 1 ordine, nessuna logica di business
create or replace view stg_orders as
select
  id                         as order_id,
  seller_id,
  user_id,
  lower(payment_method)      as payment_method,      -- 'cod' = contanti
  upper(payment_status)      as payment_status,
  upper(delivery_status)     as delivery_status,
  total_price::numeric       as total_price_eur,
  coalesce(refunded_amount_cents, 0) / 100.0 as rimborsato_eur,
  created_at,
  cash_confirmed_at,
  delivered_at
from orders;

-- mart_ordini: 1 riga = 1 ordine, con data dell'incasso e stato economico
create or replace view mart_ordini as
select
  o.*,
  case
    when o.payment_status in ('PAID', 'PARTIALLY_REFUNDED', 'REFUNDED')
      then coalesce(o.cash_confirmed_at, o.created_at)   -- contanti: quando arrivano; carta: all'ordine
  end as data_incasso,
  case
    when o.payment_status = 'FAILED'                       then 'fallito'
    when o.payment_status = 'PAID'                         then 'incassato'
    when o.payment_status = 'PARTIALLY_REFUNDED'           then 'rimborsato_in_parte'
    when o.payment_status = 'REFUNDED'                     then 'rimborsato'
    when o.payment_status = 'PENDING'
         and o.delivery_status = 'CANCELED'                then 'annullato_non_pagato'
    when o.payment_status = 'PENDING'
         and o.payment_method = 'cod'                      then 'contanti_da_incassare'
    when o.payment_status = 'PENDING'                      then 'carta_in_attesa'
    else 'sconosciuto'
  end as stato_economico
from stg_orders o;
```

Metrica proposta (una definizione, da certificare con finanza):
`incasso(finestra) = somma total_price_eur su mart_ordini dove stato_economico = 'incassato' e data_incasso nella finestra`.
Metrica nuova, gratis dal modello: `contanti da incassare = somma total_price_eur dove stato_economico = 'contanti_da_incassare'`.

### I 4 controlli (ognuno deve restituire 0 righe; una riga = controllo rosso)

```sql
-- 1. unique: un ordine, una riga
select order_id, count(*) from mart_ordini group by order_id having count(*) > 1;

-- 2. not_null: chiave, negozio, data
select order_id from mart_ordini
where order_id is null or seller_id is null or created_at is null;

-- 3. business: un contante "pagato" deve avere la sua data di arrivo,
--    altrimenti data_incasso ricade in silenzio sulla data dell'ordine
select order_id from mart_ordini
where payment_method = 'cod' and payment_status = 'PAID' and cash_confirmed_at is null;

-- 4. accepted_values + business: stati noti, e nessun incasso prima dell'ordine
select order_id from mart_ordini
where stato_economico = 'sconosciuto'
   or (data_incasso is not null and data_incasso < created_at);
```
I valori ammessi di `payment_status` li ho contati nel codice del sito: PENDING, PAID, FAILED, REFUNDED, PARTIALLY_REFUNDED.

### Correzione del Pannello (preparata, NON applicata, gialla)

File `pannello/src/lib/marketplace-db.ts`.

Riga 223, aggiungere `cash_confirmed_at` alla lettura:
```ts
selectRowsEsito("orders", "select=total_price,payment_status,delivery_status,created_at,delivered_at,cash_confirmed_at,user_id&limit=10000"),
```

Righe 265-267, contare sulla data dell'incasso:
```ts
// Contanti: contano il giorno in cui arrivano (cash_confirmed_at). Carta: il giorno dell'ordine.
const dataIncasso = (o: any) => o.cash_confirmed_at || o.created_at;
const paidOggi = orders.filter((o) => paid(o) && isOggi(dataIncasso(o)));
const paid7 = orders.filter((o) => paid(o) && t(dataIncasso(o)) >= d7);
const paid30 = orders.filter((o) => paid(o) && t(dataIncasso(o)) >= d30);
```

Riga 637 (`getMargineReale`): la lettura filtra già sul server con `created_at=gte.${since}`. Va allargata con `or=(created_at.gte.${since},cash_confirmed_at.gte.${since})` e la finestra rifatta in memoria sulla data dell'incasso. Da collaudare a parte.

Prova che deve girare dopo la correzione (asticella): un ordine finto `cod` / `PAID` con `created_at` di 40 giorni fa e `cash_confirmed_at` di oggi deve finire in `incasso_oggi`. Con il codice di oggi finisce a 0.
