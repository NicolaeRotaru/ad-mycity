---
data: 2026-12-11 12:12
autore: operations
lavoro: t-c1e084
colore: rosso (era giallo)
---

# Far girare a mano la scadenza degli ordini vecchi

## In parole semplici
Il sito ha un lavoro che annulla gli ordini che il negozio non ha mai accettato in tempo. Non gira dal 15/06/2026 (fonte: battito del lavoro nel database). Così 3 ordini nuovi sono fermi da 10-25 giorni. Il giro a mano li annulla, rimette la merce a scaffale e avvisa cliente e negozio. Il motivo è ancora vero: 3 ordini nuovi su 5 aperti (fonte: SELECT dell'AD, 11/12/2026 12:12).

## Cosa cambia per te
- 3 ordini passano da «nuovo» ad «annullato». Valgono 13,90 + 14,80 + 18,00 = 46,70 €, tutti da pagare alla consegna, nessun soldo da rendere.
- Partono 2 email vere: una al cliente, una al negozio. Non si richiamano.
- I 2 ordini «pronti» non si toccano: il giro prende solo gli ordini nuovi.
- Il colore giusto è rosso, non giallo: scrive sul database vero e scrive a una persona e a un negozio reali.

## Cosa devi fare
1. Decidere sull'altro lavoro aperto, «annullare i 5 ordini fermi di Pane Quotidiano dopo aver confermato che sono prove»: consiglio di unire i due lavori. Il giro a mano annulla i 3 nuovi; t-85f9a0 resta solo per i 2 pronti, che il giro non prende.
2. Decidere se le email devono partire. Il giro le manda sempre: se i 6 ordini sono prove dello stesso cliente, il cliente le riceve comunque. Se non vuoi email, il giro non va fatto così.
3. Controllare su Vercel che esista la chiave di servizio del database. Senza, il giro risponde «non configurato» e non fa niente (innocuo, ma inutile).
4. Dare il via e lanciare tu il comando, o farlo lanciare a una sessione che ha il segreto. Questa sessione non ce l'ha, e la sua rete non raggiunge il sito.

## Cosa non ho verificato
- Non ho chiamato il sito né il database: non ho il segreto e non devo. Tutto viene dal codice e dai fatti dell'AD.
- Non so se la chiave di servizio su Vercel c'è oggi. In memoria risultava mancante.
- Non so se i 3 ordini siano prove o ordini veri: sono tutti dello stesso cliente, è solo un indizio.
- La pulizia delle riserve della cassa in contanti, che parte per prima, oggi non ha niente da fare: le riserve sono 0 (controllo dell'AD, 11/12 alle 12:13).
- Il dominio del sito: nel codice compaiono sia mycity-marketplace.com sia mycity.it. Prima di premere controlla quale è quello in uso.
- Non so se i negozi hanno gli orari impostati. Non cambia l'esito: con o senza orari le scadenze sono tutte passate.

## Esito atteso, ordine per ordine (dal codice)
La scadenza è la fine della fascia scelta, o 3 ore dalla nascita se più tardi (scadenza-accettazione.ts:89-91). Con gli orari del negozio è uguale o prima (:188). Il giro annulla se «adesso» è oltre la scadenza (:204; route.ts:238).

| Ordine | Fascia | Scadenza (ora di Piacenza) | Oggi |
|---|---|---|---|
| c04fc6cc… | «Oggi · 11:00–13:00», nato 16/11 | 16/11 intorno alle 13:00 | scaduto da 25 giorni: annullato |
| 210f7d33… | «Domani · 11:00–13:00», nato 23/11 | 24/11 alle 13:00 | scaduto da 17 giorni: annullato |
| 0c967187… | «Oggi · 18:00–19:30», nato 01/12 | 01/12 alle 19:30 | scaduto da 10 giorni: annullato |

Per ciascuno, in ordine (route.ts):
1. All'inizio, una sola volta per tutto il giro, libera le riserve orfane della cassa in contanti, più vecchie di 120 minuti (:171, :57). Se fallisce, il giro prosegue (:174-179).
2. Stato: da NEW a CANCELED con la data di annullo. Il pagamento PENDING diventa FAILED (:300-312). La scrittura vale solo se l'ordine è ancora NEW.
3. Ricalcolo della consegna del carrello (:324). Controllato dall'AD alle 12:13: i 3 ordini hanno 3 carrelli diversi, e nessun ordine aperto divide il carrello con loro. Quindi nessun altro ordine cambia prezzo di consegna.
4. Merce a scaffale: restore_stock_for_order (:467, annulla.ts:655). Con pagamento alla consegna, non c'è rimborso (:463-472). Se non riesce, avviso agli amministratori (:498-509).
5. Credito wallet: 0, niente da rendere (:477). Coupon: nessuno, niente da restituire (:516).
6. Campanella al cliente (:519-527) e al negozio (:531-537).
7. Email al negozio subito (:554). Email al cliente a fine giro (:569-577): per chi paga alla consegna parte sempre.
8. Risposta: 200 con i conti. Se un ordine fallisce o va chiuso a mano risponde 500, e il battito «riuscito» non si scrive (:591).

## Il colore: rosso
- Scrive sul database di produzione: stato, merce, campanelle (route.ts:300, :467, :519).
- Manda email a un cliente e a un negozio reali (:554, :576). Per CLAUDE.md scrivere a clienti o negozi reali è rosso.
- L'annullo non si annulla: nel codice il «rimetti in coda» esiste solo per un rimborso fallito (:417-423), non come comando.
- Il lavoro trovato era giallo perché guardava solo l'effetto sui dati. Il rosso vale finché non c'è la tua firma.

## Piano del giro a mano
Prima di premere, tutte e quattro:
1. Chiave di servizio del database presente su Vercel.
2. Decisione su t-85f9a0 presa (consiglio: unito, vedi sopra).
3. Via esplicito sulle email al cliente e al negozio.
4. Segreto del lavoro (CRON_SECRET) a portata di mano. Non scriverlo in nessun file.

Comando (un solo lavoro, non gli altri dieci). Il dominio è quello del file README del sito (NEXT_PUBLIC_APP_URL); controlla che sia quello in uso:

```
curl -i -X POST \
  -H "Authorization: Bearer $CRON_SECRET" \
  "https://mycity-marketplace.com/api/cron/expire-stale-orders?a_mano=1"
```

`?a_mano=1` supera il fermo solo per questa chiamata (fermo-dei-lavori.ts:62-63). Gli altri dieci restano spenti. Non mettere LAVORI_A_ORARIO=accesi ora.

Risposta attesa: 200 e `"canceled":3,"failed":0,"daChiudereAMano":0`. Se vedi `"fermo":true` il parametro non è arrivato (virgolette!). Se vedi «Service role non configurato» manca la chiave: nessun danno, fermati. Se vedi 500 guarda i numeri: qualcosa resta da chiudere a mano. `rinviati` vale 0 se non ci sono altri nuovi ancora nei tempi.

Controlli dopo (SELECT):
1. Le 3 righe (c04fc6cc…, 210f7d33…, 0c967187…) sono CANCELED, con `canceled_at` pieno e `stock_restored_at` pieno. Il pagamento è FAILED.
2. Un nuovo battito di expire-stale-orders in cron_heartbeats, di oggi (ultimo: 15/06/2026 23:51 UTC).
3. I 2 READY (0d5c8c5c…, a7a4dab6…) sono ancora READY.
4. La scorta dei prodotti delle 3 + 1 + 5 = 9 righe d'ordine è risalita (3 righe, 1 riga, 5 righe: dai fatti dell'AD).
5. Campanella al cliente e al negozio presente.

Se va male:
- Niente si cancella: l'ordine annullato resta nel database con la sua storia.
- Un ordine annullato per errore non si riapre da solo. Si rifà dal database con una persona: rimettere NEW, azzerare canceled_at, togliere la merce di nuovo. È un lavoro rosso a parte, non automatico.
- Le email partite non si richiamano. Si può scrivere al negozio per spiegare.
- Merce o credito non tornati: il giro avvisa gli amministratori nella campanella («qualcosa non è tornato»). Si sistema a mano.
- Giro in errore: il battito non si scrive. Rilanciarlo è sicuro (annulla solo ordini ancora NEW).

## Come si combina con t-85f9a0
Il giro è la strada giusta per i 3 nuovi: fa da solo scaffale, campanelle e email. Annullarli a mano a parte duplicherebbe il lavoro. t-85f9a0 resta per i 2 pronti (READY), che il giro non prende. Prima di annullarli serve sapere se sono prove: «pronti» vuol dire che il negozio li ha già preparati.

## Testo della card
Titolo: Annulla i 3 ordini vecchi mai accettati con il giro a mano

Cosa cambia: 3 ordini di Pane Quotidiano (46,70 € in tutto, da pagare alla consegna, fermi da 10-25 giorni) passano ad annullati e la merce torna a scaffale. Partono una email al cliente e una al negozio, che non si richiamano. I 2 ordini pronti non cambiano.

Se va bene: il lavoro scrive un nuovo battito oggi (l'ultimo è del 15/06/2026) e restano 2 ordini aperti. Poi si decide l'accensione degli altri dieci lavori e che fare dei 2 pronti.

Contenuto per chi esegue: prima verifica la chiave di servizio su Vercel e il via alle email. Poi lancia una chiamata POST con il segreto, a /api/cron/expire-stale-orders con a_mano=1 (comando qui sopra). Attesa: canceled 3, failed 0. Poi i 5 controlli.

## Dettagli tecnici
- Rotta: app/api/cron/expire-stale-orders/route.ts (POST :607, GET :608). Fermo: lib/cron/fermo-dei-lavori.ts:62-63. Scadenza: lib/ordini/scadenza-accettazione.ts:73-92, :196-205.
- Annullo: lib/ordini/annulla.ts (merce :653, ricalcolo :1593, email cliente :688, email negozio :908).
- Calendario: vercel.json:31, ogni 30 minuti, senza parametri: resta fermo senza LAVORI_A_ORARIO=accesi.
- Id completi dei 3 ordini: c04fc6cc-7bf0-561f-a83b-f5ccefbfb16b, 210f7d33-6bdf-52d2-8af1-206370a73e3d, 0c967187-160e-5e7c-8780-c03a4b305f3e. Negozio: c0b240c0-2a86-4218-9d0f-5154f08ff929.
