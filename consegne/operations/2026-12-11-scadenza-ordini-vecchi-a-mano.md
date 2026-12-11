---
data: 2026-12-11 12:30
reparto: operations
lavoro: t-c1e084
colore: rosso per chi lo lancia (cambia ordini veri di un negozio vero), preparato da operations
---

# Chiudere a mano i 3 ordini vecchi rimasti in "nuovo" da Pane Quotidiano

## In parole semplici
Sul sito c'è un lavoro automatico che annulla gli ordini che il negozio non ha mai accettato. Si chiama `expire-stale-orders`. L'ultimo battito è del 15 giugno 2026, quasi sei mesi fa: da allora non ha più girato. Per questo 3 ordini di Pane Quotidiano sono fermi in "nuovo" da settimane. Il piano è lanciare solo questo lavoro, una volta, a mano. Non gli altri dieci.

## Cosa cambia per te
- I 3 ordini diventano "annullati". Sono tutti in contanti, quindi non ci sono rimborsi carta.
- Il cliente di ognuno può ricevere un'email e vede una notifica nel sito. Il negozio vede una notifica e può ricevere un'email. Sono messaggi veri a persone vere: per questo lo fai tu e non io.
- Il lavoro si lancia con una sola chiamata. Se qualcosa non torna, i 2 ordini "pronti" (READY) non vengono toccati: la rotta guarda solo gli ordini in "nuovo".

## Cosa devi fare
1. Controlla su Vercel (progetto `mycity`, variabili di Production) che esistano `CRON_SECRET` e `SUPABASE_SERVICE_ROLE_KEY`. Senza la seconda la rotta risponde 503.
2. Lancia il comando qui sotto una volta sola.
3. Fai i due controlli (SELECT) della sezione "Controlli dopo".
4. Dimmi la risposta della chiamata: la incollo nel lavoro e lo chiudo.

## Cosa non ho verificato
- Non ho chiamato il sito e non ho il segreto: tutto viene dalla lettura del codice e dai dati letti dall'AD alle 12:18.
- Non so se `SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`, `RESEND_API_KEY` e `RESEND_FROM` ci sono oggi su Vercel. Il 3 novembre (`consegne/ad/2026-11-03-lavori-di-nicola.md`, riga 200) mancavano tutte e quattro più `LAVORI_A_ORARIO`. Da qui non si vede.
- Non so se i 3 ordini hanno un codice sconto o un credito wallet. I dati dell'AD non lo dicono. Il codice li restituisce se ci sono (vedi sotto).
- L'indirizzo del sito: `https://mycity-marketplace.com` risulta nel vault (`AZIONI-IN-ATTESA.md`, riga 2376, pagina `/sell`). Nel codice del sito non l'ho trovato scritto. Controlla che sia quello di produzione.
- Non so quante "riserve orfane" della cassa in contanti esistano (vedi punto 0 sotto).

## Cosa ha aggiunto l'AD dopo il controllo
Questa sezione corregge tre punti aperti del senior, con dati letti alle 12:20 ora di Piacenza.
- **La chiave del database c'è quasi certamente.** La memoria dice che Nicola l'ha messa su Vercel il 6/11, fra le 00:45 e le 00:53, insieme alle due chiavi della posta (Resend). Fonte: `LAVORO-APERTO.md` riga 255. Resta da vedere solo `CRON_SECRET`.
- **I 5 ordini aperti vengono tutti dallo stesso account cliente** (id `9262fa38-225c-4a25-bce6-a37503327bb4`, letto dal database). La carta #259 pensa che sia l'account di prova di Nicola. Se è così, l'email «ordine annullato» al cliente arriva a lui.
- **L'email al negozio invece arriva al fornaio vero.** Pane Quotidiano riceve 3 email «ordine annullato», una per ordine. Conviene dirglielo prima con una parola: «sono prove, non clienti persi».
- **I 2 ordini pronti non sono nello stesso carrello.** Sono nati il 13/11 e il 21/11, in giorni diversi dai 3 in "nuovo". Quindi nessun avviso «il conto è cambiato».

## Il comando esatto
Una chiamata, una volta. L'indirizzo va tra virgolette, altrimenti la shell taglia al `?`.

```
curl -i -X POST \
  -H "Authorization: Bearer <CRON_SECRET>" \
  "https://mycity-marketplace.com/api/cron/expire-stale-orders?a_mano=1"
```

`<CRON_SECRET>` è un segnaposto: il valore vero sta su Vercel e non va scritto in nessun file. Funziona anche con GET: Vercel stesso usa GET.

Risposta attesa (200):
`{"ok":true,"canceled":3,"refunded":0,"failed":0,"rinviati":0,"daChiudereAMano":0,"inAttesaDellaDivisione":0,"ripristiniFalliti":0,"lasciatiPerIlTempo":0}`

Se `canceled` è diverso da 3, fermati e dimmelo. Non c'è modo di "solo contare": la rotta non ha un parametro simile (quello esiste solo in `process-deletions`). Una volta partita, scrive.

## Cosa succede ai 3 ordini
Tutti e tre sono scaduti qualunque sia l'orario del negozio: la fascia scelta è di un giorno già passato (16/11, 24/11 e 1/12) e il minimo di 3 ore dalla nascita è passato da settimane. Quindi `ancoraNeiTempi` risponde "no" e nessuno viene rinviato. Il conto dei 3 vale sia con gli orari del negozio sia senza.

Per ognuno, nell'ordine in cui il codice agisce:
- **c04fc6cc-7bf0-561f-a83b-f5ccefbfb16b**, 13,90 €, creato il 16/11 09:55 UTC, fascia "Oggi · 11:00–13:00".
- **210f7d33-6bdf-52d2-8af1-206370a73e3d**, 14,80 €, creato il 23/11 19:07 UTC, fascia "Domani · 11:00–13:00".
- **0c967187-160e-5e7c-8780-c03a4b305f3e**, 18,00 €, creato il 1/12 16:07 UTC, fascia "Oggi · 18:00–19:30".

Per tutti e tre, uguale:
1. Stato da NEW a CANCELED, con `canceled_at` impostato. Il pagamento da PENDING a FAILED (`route.ts` 298-313). L'operazione è condizionata a "ancora NEW": se un altro la prende prima, non si fa due volte.
2. Ricalcolo della consegna degli altri ordini dello stesso carrello (`route.ts` 324). Se ce ne sono, il cliente riceve anche il "conto cambiato". Dai dati dell'AD gli altri aperti sono 2 READY: non so se sono dello stesso carrello (da verificare).
3. Nessun rimborso Stripe: sono contanti e `restaDaRimborsareSullaCarta` non vale (`route.ts` 276, 463-472). La merce torna a scaffale con la funzione del database `restore_stock_for_order` (`annulla.ts` 653-660).
4. Credito wallet: se l'ordine ne aveva speso, torna sul saldo (`route.ts` 475-487). Codice sconto: torna disponibile, salvo che un altro ordine dello stesso carrello lo tenga (`route.ts` 516, `annulla.ts` 1687-1699). Per questi tre non so se ce n'erano.
5. Notifica nel sito al cliente ("Ordine annullato") e al negozio (`route.ts` 519-538). Questa parte parte subito, nel database, e non dipende dalla posta.
6. Email al negozio (`route.ts` 553-555) ed email al cliente a fine giro, perché è contanti (`route.ts` 575-577). Se tutto va bene l'email parte dopo la risposta della chiamata (`after()`, `annulla.ts` 720-727), una alla volta.

Posta: le due email annullo usano `sendEmail` senza il campo `rimandaA` (`annulla.ts` 871-878 e 943-950). Quindi **non entrano in `email_queue`** se la posta è spenta. Con `RESEND_API_KEY` o `RESEND_FROM` mancanti l'invio viene saltato (`client.ts` 100-140) e quelle due email vanno perse: restano solo le notifiche nel sito. Se invece Resend risponde, partono subito e `send-emails` fermo non conta. Se Resend rifiuta, gli amministratori ricevono una notifica "Email di annullo non partita" (`annulla.ts` 697-704). Non ho verificato se un trigger del database metta in coda anche l'annullo: il codice che ho letto parla solo di "pronto" e "consegnato" (`sentinella-posta-ordini.ts` 4-8).

Prima di tutto questo, la rotta chiama `libera_riserve_orfane` (`route.ts` 171): rimette a scaffale la merce di casse in contanti morte da più di 120 minuti. Non è tra i 3 ordini, ma può toccare altre righe. Il numero non si vede nella risposta.

I 2 ordini READY (0d5c8c5c… e a7a4dab6…) non si toccano: la ricerca prende solo `delivery_status = NEW` (`route.ts` 207).

## Controlli dopo (solo lettura)
```sql
select id, delivery_status, payment_status, canceled_at, stock_restored_at, total_price
from orders
where id in ('c04fc6cc-7bf0-561f-a83b-f5ccefbfb16b',
             '210f7d33-6bdf-52d2-8af1-206370a73e3d',
             '0c967187-160e-5e7c-8780-c03a4b305f3e');

select name, last_run_at
from cron_heartbeats
where name like 'expire-stale-orders%';
```
Attesi: i 3 con `CANCELED`, `FAILED`, `canceled_at` di oggi e `stock_restored_at` valorizzato. Due righe nel battito, `expire-stale-orders` e `expire-stale-orders:riuscito`, entrambe con l'ora di oggi (`middleware.ts` 674-680, 804). Il battito si scrive solo con `?a_mano=1`: senza il parametro, la rotta risponde "fermo" e non scrive niente.

## Se qualcosa non va
- **401 "non autorizzato"**: il segreto è diverso da `CRON_SECRET` (`middleware.ts` 721-729). Ricontrolla di aver incollato il valore giusto, senza "Bearer" doppio. Il codice toglie gli spazi in fondo da entrambe le parti. Non è successo niente al database.
- **503 "CRON_SECRET non configurato"**: manca la variabile su Vercel (`middleware.ts` 717-720). Aggiungila e rilancia il deploy.
- **503 "Service role non configurato"** (o simile con "non configurat"): manca `SUPABASE_SERVICE_ROLE_KEY` (`middleware.ts` 738-741, `route.ts` 158-163). Non è successo niente. Aggiungila su Vercel (Production), fai ripartire il sito e rilancia.
- **200 con `"fermo":true`**: hai dimenticato `?a_mano=1`. Non è successo niente (`fermo-dei-lavori.ts` 58-64).
- **500 con `ok:true`**: il giro è passato ma `failed` o `daChiudereAMano` sono maggiori di zero (`route.ts` 591). Guarda il corpo, non rilanciare alla cieca. Gli amministratori ricevono una notifica con l'ordine da sistemare.
- **Non rilanciare dopo un successo**: è idempotente, ma non serve.

## Perché NON si accende LAVORI_A_ORARIO
Quella variabile fa partire insieme tutti e undici i lavori di `vercel.json` (`fermo-dei-lavori.ts` 3-25). Su codice che in produzione non ha mai girato. Tra questi c'è `process-deletions`, che cancella account veri. Il piano scritto nel codice è: un lavoro alla volta con `?a_mano=1`, poi accendere. Questo è il primo. `expire-stale-orders` è in `vercel.json` ogni 30 minuti (riga 31): finché non si accende, non parte da solo, e il Pane Quotidiano resta con ordini zombie in lista.

## Dettagli tecnici
- Rotta: `/home/user/mycity/app/api/cron/expire-stale-orders/route.ts`. Metodi: `POST` e `GET` (607-608, avvolti da `conFilaPerRichiesta`). Cutoff: `new Date().toISOString()` (184), filtro `delivery_status='NEW'` e `created_at < cutoff` (207-208). Pagine da 100, fino a 20, tetto 100 scaduti (63-65, 217-245). Tempo massimo 240 s (74).
- Segreto: `withCronAuth`, `/home/user/mycity/lib/api/middleware.ts` 707-743; header `Authorization: Bearer`, confronto con `secretsMatch`. Fermo: `/home/user/mycity/lib/cron/fermo-dei-lavori.ts` 27-29, 58-64; chiamata in `route.ts` 156.
- `ancoraNeiTempi`: `/home/user/mycity/lib/ordini/scadenza-accettazione.ts` 196-205, con `scadenzaAccettazione` 73-92 (minimo 3 ore, `ORE_PER_ACCETTARE` 50).
- Passi: claim 298-313, merce 467 (`annulla.ts` 653), wallet 481, coupon 516, campanella 519-538, email negozio 554, email cliente 575-577, risposta JSON 592-595.
- Chiave: `getAdminSupabase` in `/home/user/mycity/lib/supabase/server.ts` 46-66.
