# I lavori a orario sono fermi in produzione: cosa fare coi 3 ordini scaduti

Data: 2026-12-11 12:18 (Piacenza) · Colore dell'azione: ROSSO · Lavoro trovato t-3243b9, promessa t-c1e084

## In parole semplici
Il sito ha 13 lavori automatici (invio email, bonifici, annullo degli ordini mai accettati). Dovrebbero girare da soli ogni pochi minuti. Dai battiti nel database risulta che non girano da mesi. Il motivo di partenza è quindi ancora vero. Per questo 3 ordini in attesa, scaduti da 10, 18 e 25 giorni, sono ancora «nuovi» e non annullati.

## Cosa cambia per te
- Finché non si sblocca almeno un lavoro, nessuno annulla gli ordini che il negozio non accetta. Sono 3 ordini su 6 totali nel database, tutti del negozio Pane Quotidiano e tutti dello stesso cliente (id 9262fa38…).
- Se fai girare a mano solo la scadenza degli ordini, i 3 ordini passano ad annullati. Il cliente e il negozio ricevono un avviso vero. Sono contanti: nessun rimborso.

## Cosa devi fare
1. Controlla su Vercel che esista la chiave di servizio del database (`SUPABASE_SERVICE_ROLE_KEY`) e il segreto `CRON_SECRET`. Senza la chiave il giro risponde 503 e non annulla niente.
2. Se ci sono, dai il via alla card qui sotto. Il comando lo lanci tu, col tuo segreto: questa sessione il segreto non ce l'ha, e la produzione la tocchi solo tu.
3. Decisione di merito: i 3 ordini sono tutti dello stesso cliente. Vuoi che gli arrivi comunque un avviso di annullo su ordini vecchi di settimane? Il codice lo manda in automatico e non si può escludere da qui.

## Cosa non ho verificato
- Le variabili di Vercel (`LAVORI_A_ORARIO`, chiave di servizio, `CRON_SECRET`) non sono leggibili da questa sessione. Che la chiave manchi oggi è un'ipotesi, in linea con la memoria (LAVORO-APERTO righe 274-283 e 362), non una prova.
- Non ho chiamato il sito né nessun cron. Il comportamento sui 3 ordini è letto nel codice, non provato.
- La semina dei battiti l'ha ricontrollata l'AD nelle migrazioni del sito: la 250 semina con `now()` i tre lavori del 12/11, la 999zh e la 999zi seminano `siti-dei-clienti` e `archivio-sei-mesi`. Quindi da fine luglio non c'è nessun giro vero, di nessuno dei 13 lavori.
- Il dominio di produzione l'ha trovato l'AD nel codice: `mycity-marketplace.com` (`lib/safe-redirect.ts` riga 19, «il dominio vero»). Non l'ho chiamato: se risponde con un rimando, si usa l'indirizzo con `www.`.
- Non so se la scadenza di ogni ordine sia già passata col calcolo degli orari del negozio. Con 10, 18 e 25 giorni di vita, lo è con certezza: la regola è «fascia finita o tre ore» (`ORE_PER_ACCETTARE = 3`).

## Il verdetto
**Il motivo è ancora vero: i lavori sono fermi.** Prova dai battiti (dati del database, letti dall'AD l'11/12 tra 12:17 e 12:23):
- `expire-stale-orders`: ultimo battito 15/6/2026 23:51 UTC. Da allora 179 giorni senza un giro vero.
- `send-push`, `send-emails`, `release-payouts`, `operational-alerts`, `expire-checkouts`, `abandoned-carts`, `process-deletions`: tutti fermi al 30/7/2026.
- `external-price-alerts`, `riquadra-casse`, `veloce-non-confermata`: tutti 12/11/2026 19:41:20.567, stesso istante. È la migrazione 250 che li semina con `now()`, non un giro vero (migrazione 250, ricontrollata dall'AD).
- `archivio-sei-mesi` e `siti-dei-clienti`: 1/12 23:27, semina delle migrazioni 999zh e 999zi (ricontrollata dall'AD), non un giro vero.

Il calendario in `vercel.json` è a posto: `expire-stale-orders` ogni 30 minuti è alla riga 31, e i lavori sono 13 (non 11).

**Le cause possibili sono due, e si sommano:**
1. **Il fermo voluto (provato dal codice).** `lib/cron/fermo-dei-lavori.ts` riga 62-63: senza `LAVORI_A_ORARIO=accesi` esatto, la chiamata del calendario risponde 200 «fermo» e non fa niente. Riga 22-24: il giro fermo non scrive il battito. Per `expire-stale-orders` il fermo è alla riga 156 della rotta. Se la variabile non è accesa, i battiti restano vecchi e il sistema è coerente con ciò che si vede. La memoria dice che l'accensione era subordinata a «il primo giro a mano lo facciamo insieme» (LAVORO-APERTO riga 282): non risulta fatto.
2. **La chiave di servizio mancante (non visibile da qui).** Se manca, `getAdminSupabase()` lancia e la rotta risponde 503 (rotta riga 157-163). Lo dice anche il commento in `fermo-dei-lavori.ts` righe 6-11 (31/10) e la memoria (riga 362). Se è ancora così, anche la chiamata a mano non annulla niente.

Nota: i battiti di giugno e luglio sono precedenti al fermo del 31/10. Prima del 31/10 i lavori non partivano già per la chiave mancante («per sette settimane i lavori non sono partiti», middleware riga 714). Il fermo di oggi è quindi un secondo strato sopra la causa originale.

## Cosa succede ai 3 ordini col giro a mano (`?a_mano=1`)
Fonte: `app/api/cron/expire-stale-orders/route.ts`. Con `?a_mano=1` il fermo viene saltato (`fermo-dei-lavori.ts` riga 63). Il giro, passo per passo:
1. Controlla segreto (`CRON_SECRET`), poi chiave di servizio. Senza chiave: 503, non cambia niente.
2. Libera eventuali riserve orfane della cassa in contanti (riga 171). Nei dati dell'AD non risulta nulla di rilevante: non verificato.
3. Legge gli ordini NEW (righe 206-211). `ancoraNeiTempi` li scarta se ancora nei tempi (riga 238): i 3 sono vecchi di 10, 18 e 25 giorni, quindi sono tutti scaduti.
4. Per ciascuno, nell'ordine più vecchio prima: `c04fc6cc…` (13,90 €), `210f7d33…` (14,80 €), `0c967187…` (18,00 €).
   - Non è pagato con la carta (sono `cod`, `PENDING`), quindi niente rimborso Stripe (riga 463-472).
   - Annullo: `NEW → CANCELED`, `canceled_at` valorizzato, `payment_status` da `PENDING` a `FAILED` (riga 300-310).
   - Merce rimessa a scaffale (`rimettiLaMerceDellAnnullo`, riga 467). Credito wallet: restituito solo se speso (riga 477): dai dati dell'AD non so se c'è. Codice sconto: restituito se presente (riga 516).
   - Avviso in-app al cliente «Ordine annullato» (riga 519-527) e al negozio (riga 529-538).
   - Email al negozio (riga 554). Email al cliente a fine giro (riga 576), perché pagava in contanti.
5. Risposta con i conti: `{canceled, refunded, failed, ...}`. Atteso: `canceled: 3, refunded: 0`. Se `failed` o `daChiudereAMano` sono sopra zero, il giro risponde 500 e avvisa gli amministratori.
6. Il battito `expire-stale-orders` si scrive solo se il giro non è «fermo» (middleware righe 790-804): dopo un giro a mano va a oggi.

**Chi riceve un avviso:** il cliente (id 9262fa38…) riceve 3 campanelle in-app e le email di annullo (3 email o una per ordine: l'invio passa dalla fila della richiesta, non provato). Il negozio Pane Quotidiano (id c0b240c0…) riceve 3 campanelle e 3 email. Gli amministratori solo in caso di errore.

**Soldi:** 3 ordini contanti, totale 46,70 € (13,90 + 14,80 + 18,00), mai incassati. Nessun rimborso, nessun movimento Stripe. Il payout `AWAITING_REMITTANCE` resta com'è: non l'ho verificato dopo l'annullo.

**Effetto collaterale da sapere:** la veloce non confermata e tutti gli altri lavori restano fermi. Questo giro sblocca solo la scadenza ordini.

## L'azione per Nicola (ROSSA, da accodare)

**Titolo:** Annulla a mano i 3 ordini fermi da giorni nel negozio Pane Quotidiano

**Contenuto:** Prerequisito: su Vercel devono esserci `SUPABASE_SERVICE_ROLE_KEY` e `CRON_SECRET`, già impostate. Se la chiave manca, prima va fatta la card #154 (le chiavi su Vercel) e un nuovo rilascio: senza, il comando risponde 503 e non annulla niente. Lancia una sola volta (da terminale con il segreto):

```
curl -X POST "https://mycity-marketplace.com/api/cron/expire-stale-orders?a_mano=1" \
  -H "Authorization: Bearer $CRON_SECRET"
```

Risposta attesa: `{"ok":true,"canceled":3,"refunded":0,"failed":0,...}`. Una risposta con `"fermo":true` vuol dire che `?a_mano=1` è stato perso (virgolette dimenticate). Una 503 vuol dire chiave mancante. Una 401 vuol dire segreto sbagliato.

Controllo dopo, sul database (sola lettura):

```
select id, delivery_status, payment_status, canceled_at, stock_restored_at
from orders
where id in ('c04fc6cc-7bf0-561f-a83b-f5ccefbfb16b','210f7d33-6bdf-52d2-8af1-206370a73e3d','0c967187-160e-5e7c-8780-c03a4b305f3e');
select name, last_run_at from cron_heartbeats where name = 'expire-stale-orders';
```

Atteso: tutte e 3 `CANCELED`, `payment_status = FAILED`, `canceled_at` di oggi; battito di `expire-stale-orders` aggiornato (colonne `name` e `last_run_at`, lette dall'AD sul database l'11/12).

**Cosa cambia:** i 3 ordini in contanti di Pane Quotidiano (13,90 + 14,80 + 18,00 = 46,70 €), fermi da 25, 18 e 10 giorni, vengono annullati. La merce torna a scaffale. Il cliente 9262fa38… e il negozio ricevono un avviso reale per ciascun ordine. Nessun rimborso, non c'era niente di pagato.

**Se va bene:** `expire-stale-orders` ha un battito di oggi, e hai la prova che il codice gira in produzione. Il passo dopo è il giro a mano degli altri lavori, uno alla volta (con `process-deletions` solo con `cancella=1` e a parte), poi `LAVORI_A_ORARIO=accesi`.

## Impegno t-c1e084
La data passa dal 14/12 al 16/12, ed è il secondo spostamento. Il perché: il giro a mano dipende da te (chiave di servizio su Vercel e via alla card rossa), non dal codice. Parte il giorno stesso della tua conferma.

---
## Dettagli tecnici
- Repo: `/home/user/mycity` (sola lettura). Righe citate: `vercel.json:31`; `lib/cron/fermo-dei-lavori.ts:62-63` (regola), `:22-24` (niente battito); `app/api/cron/expire-stale-orders/route.ts:156` (fermo), `:157-163` (503), `:238` (scadenza), `:300-310` (annullo), `:467` (merce), `:519-538` (campanelle), `:554` e `:576` (email), `:591` (stato 500); `lib/api/middleware.ts:713-729` (segreto), `:790` e `:804` (battito); `lib/ordini/scadenza-accettazione.ts:50` (3 ore) e `:196-205`.
- Dati: database del marketplace letti dall'AD, 11/12/2026 12:17-12:23. Io non ho interrogato il database.
- Il route accetta POST e GET (righe 607-608).
