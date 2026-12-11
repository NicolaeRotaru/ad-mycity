---
data: 2026-12-11 23:29
reparto: contabilita
promessa: t-2dc529 (entro il 19/12)
colore: verde (solo lettura e parere; il codice lo corregge il senior tech)
---

# Riquadro «Payout ai negozi»: cosa deve dire davvero

## In parole semplici
Il payout è il bonifico che MyCity fa al negozio per la sua parte di un ordine.
Nella Home del Pannello il riquadro dice 62,54 € già pagati ai negozi, con l'etichetta «fonte: Stripe».
È falso due volte: nessun euro è stato pagato, e il numero non viene da Stripe ma dalla tabella degli ordini.
Il conto giusto oggi è 0 € pagati: 5 ordini su 6 sono ancora da consegnare, 1 su 6 è annullato.
Detto in altro modo: oggi MyCity non deve ancora niente a nessun negozio, perché nessun contante è stato incassato.

## Cosa cambia per te
Quando il senior tech avrà corretto il codice, il riquadro mostrerà 0 € pagati al posto di 62,54 €.
I 50,89 € dei 5 ordini aperti diventeranno dovuti al negozio solo quando l'ordine viene consegnato e il fattorino incassa.
Gli 11,65 € dell'ordine annullato del 24/6 spariscono dal conto: non sono dovuti a nessuno.

## Cosa devi fare
Niente adesso. Il codice lo cambia il senior tech in un ramo; l'AD ti porterà la modifica da approvare.
Una sola cosa da decidere più avanti (non urgente): se sugli incassi fatti direttamente in negozio MyCity prende una commissione. Serve per sapere se lì nasce un credito verso il negozio.

> Nota dell'AD (11/12 23:34): questa domanda ha già una risposta nel codice del sito. Sul ritiro in negozio MyCity prende comunque la sua commissione, e la toglie dal bonifico del lunedì; il resto va in fattura (`lib/ritiro-in-negozio.ts` del marketplace, righe 10-20, letto in sola lettura). Quindi non c'è niente da decidere: il credito verso il negozio esiste e si compensa nel bonifico.

## Cosa non ho verificato
- I numeri degli ordini li ha letti l'AD dal database alle 22:27 UTC dell'11/12. Io non ho accesso al database da qui: li ho ricontati a mano, la somma torna (6.254 centesimi = 62,54 €).
- Stripe non l'ho guardato: da qui non è collegato. Lo zero dei bonifici poggia sul fatto che nessuno dei 6 ordini ha un codice di bonifico Stripe (stripe_transfer_id vuoto, cioè nessun trasferimento registrato).
- Non so quale importo appartiene ai 2 ordini «pronti» e quale ai 3 «nuovi»: non cambia il totale.
- Non ho provato il codice corretto del senior tech: il mio è il parere contabile sulla regola, non il collaudo.

---

## La riconciliazione: prima e dopo

Fonte di tutti i numeri: tabella degli ordini del marketplace, 6 ordini su 6, letti dall'AD alle 22:27 UTC dell'11/12/2026.
Tutti e 6 sono contrassegno (pagamento in contanti alla consegna), con pagamento ancora «in sospeso» e stato payout «in attesa dei contanti dal fattorino».

| Voce | Prima (riquadro di oggi) | Dopo (regola corretta) |
|---|---|---|
| Pagati ai negozi | 62,54 € su 6 ordini su 6, etichetta «Stripe» | **0 €**, 0 ordini su 6 |
| Dovuti adesso (consegnati, contante incassato) | non mostrato | **0 €**, 0 ordini su 6 (nessuno consegnato) |
| Previsti, non ancora dovuti (da consegnare) | non mostrato | **50,89 €**, 5 ordini su 6 (2 pronti, 3 nuovi) |
| Non dovuti (ordine annullato) | contato come pagato | **11,65 €**, 1 ordine su 6 (annullato il 24/6) |
| Totale di controllo | 62,54 € | 0 + 0 + 50,89 + 11,65 = **62,54 €**, quadra al centesimo |

Il conto degli importi, in centesimi (campo seller_payout_cents, cioè la quota del negozio): ordine annullato 1.165; ordini aperti 715 + 981 + 981 + 1.062 + 1.350 = 5.089.

Perché il riquadro sbagliava: il codice considera «pagato» ogni stato payout che contiene il pezzo di parola «remit».
Lo stato «in attesa dei contanti» si chiama AWAITING_REMITTANCE: contiene «remit», quindi veniva contato come pagato.
In più l'etichetta dice «Stripe», ma Stripe non c'entra: il numero esce dalla tabella degli ordini.

## Il parere contabile sulla regola data al senior tech

La regola è giusta nell'impianto. Ci sono due ritocchi, uno per domanda.

**(a) Contrassegno «in attesa dei contanti» su un ordine non ancora consegnato.**
Raccomandazione: è **non ancora dovuto**, non «payout in attesa».
Il debito di MyCity verso il negozio nasce quando il fattorino incassa il contante alla consegna. Prima, la vendita non è avvenuta: l'ordine può ancora essere annullato o rifiutato alla porta.
Esempio vero: l'ordine annullato del 24/6 aveva lo stesso stato «in attesa dei contanti» degli altri cinque. Se lo avessimo contato come dovuto, avremmo promesso 11,65 € a un negozio per una vendita mai fatta.
Quindi lo stato AWAITING_REMITTANCE da solo non basta: va letto insieme allo stato di consegna.
- Consegnato (DELIVERED) e non ancora pagato → **dovuto, in attesa**.
- Non consegnato (NEW, ACCEPTED, READY…) → **previsto, non ancora dovuto**: si mostra a parte e non si somma ai dovuti.
- Annullato (CANCELED) → **non dovuto**, qualunque sia lo stato payout.

**(b) Incassato in negozio (CASH_IN_STORE).**
Raccomandazione: **sì, fuori dai bonifici, e anche fuori da «in attesa»**.
Il cliente ha pagato direttamente il negozio: i soldi non sono mai passati da MyCity, quindi MyCity non deve bonificare niente. Per il payout la partita è chiusa.
Se su quegli ordini MyCity ha diritto a una commissione, il verso si rovescia: è il negozio che deve quella commissione a MyCity, da fatturare. Questo va deciso (vedi «Cosa devi fare»): con un paletto di MyCity (niente percentuale su ciò che il negozio già vendeva) potrebbe anche essere zero. *(Nota dell'AD: già deciso nel codice del sito, vedi la nota sotto «Cosa devi fare»: la commissione c'è e si toglie dal bonifico del lunedì.)*

## La regola stato per stato

Stato payout = il campo payout_status dell'ordine. Lo stato di consegna conta solo dove indicato.

| Stato payout | Come si conta | Perché |
|---|---|---|
| TRANSFERRED (bonifico Stripe fatto) | Pagato | Il denaro è uscito verso il negozio |
| PAID_MANUALLY (bonifico fatto a mano) | Pagato | Il denaro è uscito verso il negozio, fuori da Stripe |
| CASH_IN_STORE (incassato in negozio) | A parte: né pagato né in attesa | Il denaro non è mai passato da MyCity |
| AWAITING_REMITTANCE (contanti dal fattorino) | Dovuto solo se consegnato; altrimenti previsto | Il debito nasce all'incasso alla consegna |
| PENDING, HELD, PROCESSING, PENDING_SELLER_ONBOARDING | Dovuto se consegnato; altrimenti previsto | Stesso principio: niente consegna, niente debito |
| FAILED, REVERSAL_FAILED (non riuscito) | Fallito, da rilavorare | Il bonifico era dovuto e non è partito |
| REFUNDED, REVERSED (rimborsato, stornato) | Non dovuto | La vendita è stata annullata nei soldi |
| Qualunque stato, ordine CANCELED | Non dovuto | Vendita mai avvenuta |
| Stato sconosciuto o vuoto | Mai pagato: «da verificare» | Un pagamento si conta solo se lo stato lo prova |

---

## Dettagli tecnici (per il senior tech)

- Funzione: `pannello/src/lib/marketplace-db.ts`, `getRiconciliazionePayout` (righe 669-745). Oggi la select legge `payment_status, payment_method, seller_payout_cents, payout_status, payout_at, refunded_amount_cents, cash_collected_cents, total_price, created_at`: **manca `delivery_status`**, che serve sia per escludere gli annullati sia per il punto (a).
- Riga 692: `completo = o.payout_at != null || isOk(...)`. `payout_at` valorizzato non deve vincere su REFUNDED o REVERSED: prima si valuta lo stato, poi la data.
- Riga 720, testo dell'avviso giallo: oggi dice «€X dovuti ai negozi». Con la sola regola del tech direbbe «50,89 € dovuti», ancora falso per il punto (a). Deve contare solo i consegnati; i non consegnati vanno in un avviso «previsti» oppure in nessun avviso.
- Prova da `cash_collected_cents > 0`: utile come conferma dell'incasso alla consegna, ma il criterio principale è `delivery_status = 'DELIVERED'` (valore presente in `/home/user/mycity/lib/order-status.ts`, riga 8).
- Etichetta: `pannello/src/app/page.tsx` riga 265, `fonte: "Stripe"` → «ordini del marketplace». Il riquadro mostra `payout_completati_euro` (da `app/api/metriche/route.ts` riga 104).
- Prova che deve girare (asticella): un test con i 6 ordini di oggi (1 CANCELED, 2 READY, 3 NEW, tutti AWAITING_REMITTANCE) deve dare pagati 0, dovuti 0, previsti 50,89, non dovuti 11,65. Se torna 62,54 pagati, il test deve diventare rosso.
