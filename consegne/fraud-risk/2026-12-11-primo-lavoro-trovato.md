---
data: 2026-12-11 17:18
chi: fraud-risk
---

# Lo sconto di benvenuto si può prendere più volte, con più account

## In parole semplici

MyCity regala 5 € di benvenuto al primo ordine. Lo dice la mail ai clienti nuovi.
Il sito controlla che lo stesso account non lo usi due volte.
Non controlla se dietro due account c'è la stessa persona.
Basta una seconda email confermata per avere altri 5 €.

Lo stesso vale per gli ordini col pagamento alla consegna (in contanti al fattorino).
Il limite è di 30 ordini ogni 10 minuti, ma per account.
Con tre account diventano 90 ordini, senza pagare niente in anticipo.

Detto in altro modo: oggi il freno guarda l'account, non la persona.
Non so se qualcuno lo abbia già fatto. Per saperlo serve una lettura del database, che da qui non ho.

## Il lavoro trovato (con la prova)

**Cosa ho visto nel codice del sito** (copia locale in sola lettura):

1. Il controllo del benvenuto guarda solo l'account.
   La funzione `claim_coupon` blocca il codice «solo primo ordine» se lo stesso `user_id` lo ha già usato.
   Non guarda telefono, indirizzo di consegna o dispositivo.
   Prova: `mycity/migrations/361_il_benvenuto_si_rivendica_una_volta_per_cliente.sql`, righe 84-109.
2. I 5 € di benvenuto esistono nei testi.
   Prova: `mycity/lib/email/templates.ts:903`, «€5 DI BENVENUTO, LO SCONTO SI APPLICA DA SOLO ALLA CASSA».
   Se il codice sia attivo oggi nel database non l'ho visto (vedi sotto).
3. Il contrassegno ha un freno solo per account.
   Prova: `mycity/app/api/orders/cod/route.ts:517-521`, 30 ordini ogni 10 minuti per utente.
   Per ordinare basta un'email confermata (righe 523-528). Il telefono non viene verificato.

**Perché conta adesso.** Il danno singolo è piccolo: 5 € a account doppio.
Il danno vero è il contrassegno finto.
Il negozio prepara la merce, il fattorino parte, alla porta nessuno paga.
Lì si perde merce, un viaggio e la fiducia del negozio nei primi mesi.

**Le cinque domande.**
- Abitudine che cambia: nessuna per il cliente onesto, il controllo è invisibile.
- Negozio che incassa: protegge l'incasso del negozio sul contrassegno.
- Paletti: non ne rompe nessuno. Niente app nuove, niente fatica in più.
- Fatica: zero, è una lettura del database, non un blocco.
- In cassa in 2-4 settimane: solo se il problema c'è. Se la lettura dà zero, il guadagno è sapere che oggi non serve una regola.

**La mia stima, dichiarata come stima.** Il marketplace è all'inizio e gli ordini sono pochi.
È probabile che oggi i casi siano zero o quasi.
Per questo non propongo un blocco, ma prima una misura.
Senza storico di frodi confermate, ogni soglia sarebbe tarata a occhio.

## Cosa ho già fatto

Ho preparato le due letture del database (sola lettura, solo conteggi).
Il telefono e l'indirizzo escono come impronta cifrata, mai in chiaro.
Sono ipotesi: i nomi delle colonne vanno controllati in `mycity/lib/database.types.ts` prima di lanciarle.

**Lettura 1 — stesso telefono o stesso indirizzo, più account col benvenuto.**

```sql
-- IPOTESI: colonne orders.phone / orders.address / orders.zip da confermare
WITH benvenuto AS (
  SELECT o.user_id,
         md5(regexp_replace(coalesce(o.phone,''), '\D', '', 'g')) AS impronta_tel,
         md5(lower(regexp_replace(coalesce(o.address,'') || coalesce(o.zip,''), '\s', '', 'g'))) AS impronta_ind
    FROM orders o
    JOIN coupons c ON upper(trim(o.coupon_code)) = c.code
   WHERE c.first_order_only = true
     AND o.delivery_status IS DISTINCT FROM 'CANCELED'
)
SELECT 'telefono' AS segnale, impronta_tel AS impronta, count(DISTINCT user_id) AS account
  FROM benvenuto GROUP BY impronta_tel HAVING count(DISTINCT user_id) > 1
UNION ALL
SELECT 'indirizzo', impronta_ind, count(DISTINCT user_id)
  FROM benvenuto GROUP BY impronta_ind HAVING count(DISTINCT user_id) > 1
ORDER BY account DESC;
```

**Lettura 2 — contrassegno: velocità per telefono, non per account.**

```sql
-- IPOTESI: colonna orders.payment_method = 'cod' da confermare
SELECT md5(regexp_replace(coalesce(phone,''), '\D', '', 'g')) AS impronta_tel,
       count(*) AS ordini, count(DISTINCT user_id) AS account,
       sum(CASE WHEN delivery_status = 'CANCELED' THEN 1 ELSE 0 END) AS annullati,
       round(sum(total_price)::numeric, 2) AS euro
  FROM orders
 WHERE payment_method = 'cod'
   AND created_at > now() - interval '90 days'
 GROUP BY 1
HAVING count(DISTINCT user_id) > 1 OR count(*) >= 5
ORDER BY account DESC, ordini DESC;
```

**Come leggo il risultato.**
- Zero righe: oggi il problema non c'è. Non serve nessuna regola, si rilegge fra 30 giorni.
- Una riga con 2 account: può essere una famiglia o una coppia. Non è frode, è un segnale solo.
- Tre o più account sullo stesso telefono, con contrassegni annullati: quello è un gruppo di segnali. Lì propongo una regola.

**La regola che proporrei, solo se la lettura trova casi (non ora).**
Nessun blocco. Un passo in più solo per chi supera la soglia.
Esempio: secondo account sullo stesso telefono → niente benvenuto automatico, il resto dell'ordine passa.
Terzo contrassegno in 24 ore sullo stesso telefono → il negozio vede un avviso prima di preparare.
Le altre due strade che ho scartato:
- bloccare il contrassegno sopra una cifra fissa: colpirebbe quasi solo clienti nuovi onesti;
- chiedere un SMS a tutti al primo ordine: è fatica per tutti, per un rischio che non abbiamo misurato.

## Cosa serve da Nicola

**Lancia le due letture sul database, o falle lanciare all'AD.**
È una lettura, colore verde per i dati, ma io da qui il database non ce l'ho.
- Cosa cambia: sappiamo se qualcuno prende il benvenuto più volte o fa contrassegni finti. Nessun cliente vede niente, nessun negozio viene toccato.
- Se va bene: con zero casi chiudo il lavoro e lo riguardo fra 30 giorni. Con casi veri porto una regola con il conto in euro, da firmare (rosso, perché tocca i clienti).

## Cosa non ho verificato

- Se il codice di benvenuto è attivo oggi nel database: serve `SELECT code, active, first_order_only, max_uses, uses_count FROM coupons WHERE first_order_only;`.
- I nomi esatti delle colonne di `orders` (telefono, indirizzo, metodo di pagamento): le letture sono ipotesi finché non li controllo.
- Se «solo primo ordine» vuol dire davvero il primo ordine. La funzione guarda se l'account ha già usato quel codice, non se ha già ordinato senza codice. Un altro controllo potrebbe stare in `mycity/lib/coupons.ts`, che non ho aperto.
- Se Stripe Radar è attivo sui pagamenti con carta: non ho la chiave Stripe da qui.
- Quanti ordini col contrassegno ci sono oggi: nessun numero, non ho letto il database.
- Il paragrafo del registro lavori che cita un indirizzo email reale: non l'ho copiato qui, per privacy.

---
Dettagli tecnici: `claim_coupon` in migration 361 (righe 84-109) · rate limit `orders-cod` 30/10 min per `user_id` in `app/api/orders/cod/route.ts:517-521` · obiettivo scrivania fraud-risk «0 frodi non rilevate» (OKR-Squadra.md:181, foglio fermo dal 1/9).
