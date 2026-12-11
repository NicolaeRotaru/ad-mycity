---
data: 2026-12-11 12:20
autore: dispatch
lavoro: t-97e8c3
colore: rosso
---

# Cinque ordini aperti del fornaio: decidi in una riga cosa sono

Questa pagina serve a chiudere in una volta sola i 5 ordini sospesi, invece di una carta per ordine.

In due righe: sul sito ci sono 5 ordini aperti del fornaio, fermi da 10 a 28 giorni, che valgono 72,55 €.
Ti chiedo una riga sola: «tutti prova», «tutti veri» oppure «misto». Io consiglio «tutti prova».

## In parole semplici
I 5 ordini sono tutti del fornaio Pane Quotidiano. Si pagano in contanti alla porta.
Nessuno li ha mai incassati e nessun fattorino li ha mai presi.
Tutti e 5 vengono dallo stesso account cliente. È lo stesso account del solo altro ordine mai fatto, annullato il 3/7.
Oggi c'è una carta sola su questi ordini, e ne copre 1 su 5.
I dati vengono dal database del sito, letti dall'AD l'11/12 alle 12:02.

| Ordine | Entrato · importo | Com'è fermo oggi |
|---|---|---|
| #0D5C8C | ven 13/11 14:56 · 11,95 € | pronto, mai partito (28 giorni) |
| #C04FC6 | lun 16/11 10:55 · 13,90 € | mai accettato dal negozio (25 giorni) |
| #A7A4DA | sab 21/11 02:23 · 13,90 € | pronto dal 23/11 alle 02:51 (20 giorni) |
| #210F7D | lun 23/11 20:07 · 14,80 € | mai accettato dal negozio (18 giorni) |
| #0C9671 | mar 1/12 17:07 · 18,00 € | mai accettato dal negozio (10 giorni) |

La mia raccomandazione: sono ordini di prova, e vanno annullati tutti e 5. Ecco i cinque indizi.
- Lo stesso account ha fatto 6 ordini su 6 nella storia del sito.
- Un ordine è entrato alle 02:23 di notte.
- Un altro è stato accettato e segnato pronto alle 02:51 di notte.
- L'ordine del 13/11 è stato accettato e segnato pronto nello stesso minuto in cui è entrato.
- Le consegne riuscite in tutto il sito sono 0 su 6 ordini.
- L'unico fattorino iscritto è sospeso: nessuno poteva portarli.

Sono indizi, non prove. Solo tu sai se quell'account è tuo o di una persona vera.

## Cosa cambia per te
Rispondi una volta e i 5 ordini escono dal sospeso.
La carta di prima, quella sull'ordine del 13/11, viene assorbita da questa.
Ripeto il punto delicato: un annullo non è silenzioso.
Ogni annullo manda una email al cliente e una email al fornaio.
Per esempio, con 5 annulli il fornaio riceve 5 email «ordine annullato». Il fornaio è un negozio vero.
Se l'account cliente è di una persona vera, riceve anche lei 5 email.

## Cosa devi fare
Rispondi con una riga sola, scegliendo fra queste tre.
- «tutti prova»: è la mia raccomandazione.
- «tutti veri».
- «misto: veri #…, #…», cioè l'elenco dei codici degli ordini veri.


## Cosa non ho verificato
- Non ho visto chi c'è dietro l'account cliente: per la privacy guardo solo il codice.
- Non so se le email partono davvero in produzione. Dipende dalla chiave del servizio email, che non ho controllato.
- Nessuno dei 5 è un ritiro in negozio: tutti e 5 sono consegne a casa (database, 11/12 alle 12:02, controllo dell'AD).
- L'ordine del 13/11 è stato accettato e segnato pronto a 8 secondi di distanza (orari al millesimo letti dall'AD).
- Il sito ha un controllo che ogni 30 minuti annullerebbe da solo gli ordini mai accettati e scaduti.
- Quel controllo oggi è spento apposta: tutti i lavori a orario del sito restano fermi finché un interruttore nelle impostazioni non li accende (controllo dell'AD nel codice).
- Se un giorno li accendi prima di aver deciso, i 3 ordini mai accettati si annullano da soli, con le stesse email.

## Le tre strade, passo per passo

### Se rispondi «tutti prova»
1. Prima avvisa il fornaio a voce: «Ti arrivano 5 email di annullo, erano ordini di prova».
2. Apri la pagina Ordini dell'amministrazione.
3. Premi il filtro «Ordine ricevuto»: escono i 3 ordini mai accettati.
4. Su ogni riga premi «Annulla», poi OK nella finestra di conferma.
5. Premi il filtro dello stato «pronto» e ripeti il passo 4 per gli altri 2.
6. In alternativa apri il singolo ordine e premi «Annulla ordine» in cima alla scheda.

La finestra di conferma dice: «Annullare questo ordine? Se pagato con carta verrà rimborsato al cliente.»
Cosa succede dietro, per ogni ordine, letto nel codice del sito.
- L'ordine passa ad «annullato», con data e ora.
- I prodotti tornano in vendita nel negozio.
- Se c'erano un codice sconto o credito MyCity, tornano al cliente.
- Non si muovono soldi: l'ordine è in contanti e non è mai stato incassato.
- Al cliente arrivano un avviso nel sito e una email «ordine annullato».
- Al fornaio arrivano un avviso nel sito e una email «non va più preparato né consegnato».
- Nessun fattorino viene avvisato, perché nessuno era assegnato.
- Resta una riga nel registro delle azioni dell'amministratore.

### Se rispondi «tutti veri»
Dal pannello, oggi, un ordine così non si segna «consegnato e incassato».
Il codice lo permette solo in due casi, e nessuno dei due vale qui.
- Il bottone «Chiudi la consegna» compare solo su un ordine in contanti già in strada, con un fattorino assegnato.
- Il fornaio può premere «Consegnato al cliente» solo su un ritiro in negozio, col codice del cliente.

Quindi la strada passa dalla carta del «giorno della chiave».
1. Approvi l'account del fattorino, oggi sospeso.
2. Il fattorino prende ogni ordine e lo porta in strada.
3. Alla porta chiude con il codice del cliente.
4. Se non può, chiudi tu con «Chiudi la consegna», scrivendo i contanti e il motivo.

Per la scelta già fatta l'11/12, i contanti vanno interi al fornaio.
Non consiglio di scrivere a mano nel database: salta gli avvisi e il registro.

### Se rispondi «misto»
Gli ordini veri seguono la strada «tutti veri». Gli altri seguono la strada «tutti prova».

## Perché mi riguarda
Il mio lavoro è mettere nello stesso giro le consegne vicine.
Gli ordini però salvano la fascia come «Oggi · 16:30–18:00», senza il giorno.
Per esempio, l'ordine del 16/11 dice «Oggi · 11:00–13:00» e quello del 1/12 dice «Oggi · 18:00–19:30».
Letti dopo, non dicono in che giorno andavano portati.
Finché sull'ordine non c'è il giorno vero della consegna, non so dire quanti cadono nello stesso giro.

---

## Dettagli tecnici
- Lavoro: t-97e8c3. Collegato: t-b5a994 (giorno vero della consegna sull'ordine).
- Carte collegate: #259 (assorbita da questa, ordine 0d5c8c5c), #210 (giorno della chiave, fattorino), #182 (primo pagamento con carta), #330 (strada B, contanti interi al negozio).
- Ordini (prefisso id): 0d5c8c5c (READY), c04fc6cc (NEW), a7a4dab6 (READY), 210f7d33 (NEW), 0c967187 (NEW). Seller c0b240c0. Cliente user_id 9262fa38. Tutti payment_method cod, payment_status PENDING, rider_id vuoto.
- Codici in pagina: `#` + primi 6 caratteri dell'id in maiuscolo (`app/admin/orders/[id]/page.tsx`, riga 186).
- Annullo: bottone «Annulla ordine» (`app/admin/orders/[id]/page.tsx` righe 218-231) e «Annulla» per riga (`app/admin/orders/page.tsx` righe 279-291), entrambi `POST /api/admin/orders/<id>/cancel`.
- Rotta: `app/api/admin/orders/[id]/cancel/route.ts`. Su cod non incassato chiama `annullaERimborsa` (`lib/ordini/annulla.ts`): CANCELED + `canceled_at`, `restore_stock_for_order`, `ricalcolaLaConsegnaDelGiro`, `wallet_credit` se c'era credito, `restituisciIlCodiceDellOrdine`, `avvisaIlClienteDellAnnullo` (email `ordineAnnullatoTemplate`). Poi `scriviCampanella` al cliente e al seller, `avvisaIlNegozioDellAnnullo` (email al negozio), `writeAudit` `order.force_cancel`.
- Filtri pagina Ordini: etichette da `ORDER_STATUS_LABEL` (`lib/order-status.ts`); NEW = «Ordine ricevuto», READY = `etichettaProntoGenerica()` (testo esatto non letto).
- Chiudere da admin: `components/admin/ChiudiConsegna.tsx`, `consegnaDaChiudereAMano` = cod + OUT_FOR_DELIVERY + rider_id + non ritiro; rotta `/api/admin/chiudi-consegna`, migrazione 360.
- Chiudere dal negozio: `confirm_pickup_by_seller` in `app/seller/orders/[id]/page.tsx`, solo `pickup_in_store` in ACCEPTED/READY.
- Giro ordini scaduti: `app/api/cron/expire-stale-orders/route.ts`, in `vercel.json` ogni 30 minuti; fermo finché la variabile `LAVORI_A_ORARIO` non vale `accesi` (`lib/cron/fermo-dei-lavori.ts`, riga 27-28 e 58-63, controllo dell'AD). Valore in produzione non letto.
