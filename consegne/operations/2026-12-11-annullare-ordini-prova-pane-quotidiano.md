---
tipo: consegna
data: 2026-12-11 12:20
reparto: operations
lavoro: t-85f9a0
colore: rosso
stato: preparata, non eseguita (serve la firma di Nicola)
---

# Annullare i 5 ordini fermi di Pane Quotidiano (probabili prove)

## In parole semplici
Nel sito ci sono 5 ordini mai chiusi, tutti di Pane Quotidiano, tutti dello stesso account compratore. Il più vecchio è fermo dal 13/11 (27 giorni), il più nuovo dal 1/12 (9 giorni). Valgono 72,55 € in tutto, da pagare in contanti: nessun euro è mai stato incassato. Tutto fa pensare a ordini di prova. La conferma può darla solo Nicola, perché sa se quell'account è suo. Annullarli è un passo che non si disfa: per questo non l'ho fatto io.

## Cosa cambia per te
- Il pannello Ordini torna pulito: niente più 5 ordini "vivi" che nessuno consegnerà.
- **Pane Quotidiano, negozio vero, riceve un avviso per ognuno dei 5 annullamenti**: una notifica nella campanella del sito e un'email ("Ordine #XXXXXX annullato"). In tutto 5 notifiche e 5 email. Nel codice non c'è un modo per spegnerle (cercato, non trovato).
- Anche l'account compratore riceve campanella ed email per ogni ordine. Se è il tuo, arrivano a te.
- La merce degli ordini torna in magazzino, ma solo dove il negozio tiene un conteggio dei pezzi.
- Soldi: nessun rimborso, nessun credito da restituire, nessun coupon (dai dati già letti).

## Cosa devi fare
1. Confermare che l'account compratore (profilo 9262fa38) è tuo o di una persona che conosci, e che gli ordini erano prove. Se non lo sai, **non andare avanti**.
2. Avvisare a voce il titolare di Pane Quotidiano che arriveranno 5 email di annullo di ordini di prova. Questo messaggio a un negozio vero lo mandi tu: io non l'ho mandato.
3. Fare i passi qui sotto, uno ordine alla volta.

## I 5 ordini (tutti contanti, da pagare, nessun fattorino)
| Ordine | Importo | Fermo dal |
|---|---|---|
| 0d5c8c5c (stato READY, pronto) | 11,95 € | 13/11 |
| c04fc6cc (stato NEW, mai accettato) | 13,90 € | 16/11 |
| a7a4dab6 (stato READY, pronto) | 13,90 € | 21/11 (accettato e pronto il 23/11) |
| 210f7d33 (stato NEW) | 14,80 € | 23/11 |
| 0c967187 (stato NEW) | 18,00 € | 1/12 |

Totale 72,55 € (11,95 + 13,90 + 13,90 + 14,80 + 18,00). Fonte: lettura del database dell'11/12 alle 12:10. Il sesto ordine della storia (58094956, 19,05 €) è già annullato dal 3/7: non va toccato.

## Perché sono ordini di prova (le prove che reggono)
- Tutti e 6 gli ordini della storia del sito sono dello stesso compratore e dello stesso negozio. Un cliente vero non ordina 6 volte, mai una consegnata, in 5 mesi.
- L'account compratore è nato il 24/05/2026, prima che il negozio entrasse (15/06): è un account di collaudo.
- L'ordine del 21/11 è stato creato alle 02:23 e accettato alle 02:51 del 23/11, di notte: orari da chi sta provando.
- L'ordine del 13/11 è stato accettato e segnato pronto a 9 secondi di distanza (14:57:32 e 14:57:41): lo fa una persona che clicca, non un forno.
- Il primo ordine è già stato annullato a luglio (stock rimesso).
- Nessun fattorino assegnato, 0 consegnati su 6, nessun pagamento Stripe.
**Limite:** sono indizi. Nessuno di loro prova che l'account sia tuo. Solo tu puoi dirlo.

## Passi esatti (dopo la tua conferma)
Prima: apri il pannello dei prodotti di Pane Quotidiano e annota le quantità dei pezzi nei prodotti di questi ordini (serve al controllo finale).
1. Entra nel sito come amministratore e apri **Ordini** (indirizzo `/admin/orders`).
2. Nel filtro per stato scegli **READY** poi **NEW**, o cerca i codici in elenco: `#0D5C8C`, `#C04FC6`, `#A7A4DA`, `#210F7D`, `#0C9671` (le prime 6 lettere dell'id, maiuscole).
3. Sulla riga dell'ordine, a destra, clicca **Annulla** (rosso). In alternativa apri l'ordine (clic sul codice) e clicca **Annulla ordine**.
4. Compare la finestra «Annullare questo ordine? Se pagato con carta verrà rimborsato al cliente.» Clicca OK. Il testo parla di carta: qui non c'è nessuna carta, non verrà rimborsato niente.
5. Deve comparire il messaggio verde **«Ordine annullato»** (senza la parola "rimborsato"). Se compare un errore rosso, ferma tutto e dimmi cosa dice.
6. Ripeti per gli altri 4, uno alla volta (non esiste un annullo multiplo).

**Controlli dopo:**
- Filtro **CANCELED**: devono comparire 6 ordini (i 5 + quello di luglio).
- Filtro NEW e READY: nessuno dei 5.
- Aprendo un ordine annullato, la riga "Annullato" ha la data di oggi.
- Le quantità dei prodotti annotate prima sono salite del numero di pezzi dell'ordine. **Attenzione:** se il negozio le aveva già corrette a mano, ora potrebbero essere troppo alte (+quantità): da sistemare nel pannello prodotti.
- Se l'account è il tuo, nella tua campanella e nella tua posta trovi 5 avvisi di annullo.

## Se invece uno è un cliente vero
- **Non annullare.** Un annullo non si disfa.
- Se è consegnato a mano: serve chiuderlo come consegnato, non annullarlo (strada (b) della card #259).
- Se è un cliente reale in attesa: avvisare prima il cliente e il negozio, poi decidere con loro. Annullando, il cliente riceve email e campanella "Ordine annullato" senza altre spiegazioni.
- Gli ordini non vanno tutti insieme: puoi annullare solo quelli sicuri e lasciare gli altri.

## Sulla card #259 e su t-c1e084
- La card #259 (16/11) riguarda solo 0d5c8c5c. Questa nuova card la assorbe: la #259 va chiusa insieme.
- Far girare a mano la scadenza (expire-stale-orders, t-c1e084) annullerebbe solo i 3 ordini NEW, non i 2 READY. Manda gli stessi avvisi a negozio e compratore. Non la consiglio come strada: ti lascia comunque 2 ordini da annullare a mano.
- Però rivela un difetto: quel lavoro gira ogni 30 minuti da calendario (vercel.json riga 31), e i 3 NEW sono scaduti da 9-25 giorni. Non li ha annullati. **Ipotesi (non verificata):** i lavori a orario sono ancora fermi per scelta (variabile LAVORI_A_ORARIO, fermo-dei-lavori.ts righe 6-13). Se è così, nessun ordine mai accettato si annulla da solo in produzione, e un cliente vero resterebbe ad aspettare.

## Cosa non ho verificato
- Che l'account compratore sia tuo: nessuno strumento lo dice, solo tu.
- Se i lavori a orario sono accesi oggi in produzione (non ho accesso a Vercel).
- Se le quantità di magazzino dei prodotti di questi ordini sono già state corrette a mano.
- Se l'email al negozio parte davvero ora (dipende dal servizio di posta e dall'indirizzo del negozio): letto solo nel codice, mai provato.
- Il testo esatto che il negozio vede nella campanella: l'ho letto nel codice, non nel sito.
- I dati sugli ordini sono quelli letti dall'AD l'11/12 alle 12:10: non riletti.

## Dettagli tecnici
- Pulsante lista: `app/admin/orders/page.tsx` righe 279-291 (testo «Annulla», conferma alla riga 283); chiamata alle righe 105-117; filtri stato riga 51.
- Pulsante scheda: `app/admin/orders/[id]/page.tsx` righe 218-230 («Annulla ordine»), chiamata righe 131-145.
- Rotta: `POST /api/admin/orders/[id]/cancel`, `app/api/admin/orders/[id]/cancel/route.ts`.
  - Riga 90: rifiuta un ordine già annullato. Righe 99-101: un ordine in contanti già CONSEGNATO non si annulla (non è il nostro caso).
  - Righe 113-119: `annullaERimborsa`; la merce torna a scaffale perché lo stato non è PICKED_UP/OUT_FOR_DELIVERY/DELIVERED.
  - Righe 166-175: campanella al compratore. Righe 177-196: campanella al negozio (`order.seller_id`) e al fattorino se c'è (qui nessuno). Frase al negozio: «L'amministrazione ha annullato l'ordine: non va più preparato né consegnato.»
  - Riga 198: `avvisaIlNegozioDellAnnullo` = email al negozio. Righe 200-206: registro azioni `order.force_cancel`.
- `lib/ordini/annulla.ts`: `annullaERimborsa` righe 289 e seguenti (stato → CANCELED, payment_status PENDING → FAILED, righe 563-583); merce rimessa riga 605 via `rimettiLaMerceDellAnnullo` (riga 653, funzione database `restore_stock_for_order`: somma le quantità solo se `stock` non è nullo, `migrations/062_atomic_stock_reservation.sql` righe 66-80); email al compratore `avvisaIlClienteDellAnnullo` (riga 688); email al negozio `avvisaIlNegozioDellAnnullo` (riga 908), modello `lib/email/templates.ts` riga 541.
- Giro scadenze: `app/api/cron/expire-stale-orders/route.ts`. Legge solo `delivery_status = 'NEW'` (riga 207): i 2 READY non li tocca. Annulla, rimette merce, campanella al compratore (righe 519-526) e al negozio (righe 529-537), email al negozio (riga 554). Calendario: `vercel.json` riga 31, ogni 30 minuti. Chiamata a mano: `POST` con segreto del calendario e `?a_mano=1`.
- Fermo dei lavori: `lib/cron/fermo-dei-lavori.ts` righe 6-26 (acceso per difetto, finché `LAVORI_A_ORARIO` non vale «accesi»); letto nel codice del sito aggiornato all'11/12 alle 09:57; se in produzione la variabile è accesa non è verificato.
- Id: profilo compratore 9262fa38, venditore c0b240c0; ordini 0d5c8c5c, c04fc6cc, a7a4dab6, 210f7d33, 0c967187; già annullato 58094956. Lavoro t-85f9a0; lavoro trovato t-c1e084; card correlata #259.
