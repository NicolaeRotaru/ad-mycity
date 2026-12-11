---
tipo: conto-negozio
data: 2026-12-11 14:55
---
# Il conto della bottega: quanto spende e quanto incassa un forno o una pasticceria su MyCity

## In parole semplici
È la pagina che l'agente mostra al titolare di un forno o di una pasticceria, il tipo di Frolla Couture e La forneria. Dice quanto spende, quanto può incassare e quando conviene l'abbonamento. Oggi entrare costa zero euro: niente fisso e niente percentuale. I suoi numeri non li abbiamo: il conto si riempie al banco insieme a lui. Oggi non c'è nessun bando aperto, quindi non promettiamo contributi.

## Cosa cambia per te
L'agente ha un conto onesto da fare in cinque minuti, senza promesse. Lo scenario prudente è zero ordini in più: tutto MyCity ha fatto 5 ordini negli ultimi 30 giorni (database, 11/12).

## Cosa devi fare
Una sola decisione, più stretta di come l'avevo scritta. Il registro dice già che chi prende l'abbonamento oggi lo usa senza pagare, finché MyCity non apre la partita IVA. Resta aperto solo questo: il mese gratis conta da oggi o dal giorno della partita IVA? La domanda è nella carta che l'AD ha messo in coda. *(Correzione dell'AD, 11/12 14:45: prima diceva «finché non decidi, l'agente propone solo la versione gratis».)*

## Cosa non ho verificato
Le percentuali delle piattaforme vengono dal riassunto di una ricerca web. L'articolo non l'ho aperto e la sua data non l'ho vista. Scontrino, margine e confezione dell'esempio sono ipotesi, non numeri di un forno vero. Non ho letto gli ordini dei negozi già dentro.

## 1. Quanto spende entrando (condizioni dell'11/12/2026)
| Voce | Oggi | Il giorno che MyCity apre la partita IVA |
|---|---|---|
| Stare su MyCity | 0 euro, nessun fisso | 0 euro |
| Percentuale sugli ordini fatti su MyCity | 0: sospesa, il bonifico del lunedì arriva intero | 10% di ogni ordine fatto su MyCity |
| Servizi (foto, social, sito, scheda Google), versione gratis | 0 euro per sempre, con limiti al mese | 0 euro |
| Abbonamento ai servizi, solo se lo vuole | 100 euro al mese, primo mese gratis, disdetta con 30 giorni | uguale |

## 2. Cosa incassa in più (si riempie con i SUOI numeri)
- Incasso in più al mese = ordini in più a settimana × 4 settimane × scontrino medio.
- Quanto gli resta su un ordine, oggi = scontrino medio × margine lordo − costo della confezione.
- Da chiedere al negozio: scontrino medio, margine lordo, costo di sacchetto o scatola, quanti ordini arrivano oggi per telefono. Un cliente che passa dal telefono a MyCity non è incasso in più.

Esempio, tutto IPOTESI: scontrino 15 euro, margine lordo 50%, confezione 0,50 euro. Su un ordine restano 7,00 euro.
| Scenario (ipotesi) | Ordini in più al mese | Incasso in più | Gli resta oggi | Gli resta col 10% |
|---|---|---|---|---|
| Prudente | 0 | 0 euro | 0 euro | 0 euro |
| Atteso | 4, uno a settimana | 60 euro | 28 euro | 22 euro |
| Buono | 20, cinque a settimana | 300 euro | 140 euro | 110 euro |

## 3. Quando si ripaga l'abbonamento da 100 euro al mese
- Ordini al mese per ripagarlo = 100 euro ÷ quanto resta su un ordine. Esempio (ipotesi): 100 euro ÷ 7,00 euro = 14,3, cioè 15 ordini al mese. Il primo mese è gratis: zero ordini.
- Col 10% = 100 euro ÷ (quanto resta su un ordine − 10% dello scontrino). Esempio (ipotesi): 100 euro ÷ 5,50 euro = 18,2, cioè 19 ordini al mese.
- Il 10% riparte il giorno in cui MyCity apre la partita IVA: è una regola firmata da chi guida MyCity. Vale su tutti gli ordini fatti su MyCity, anche dei clienti già suoi e anche sul ritiro in negozio.
- Il consiglio: entri gratis. L'abbonamento ha senso se gli servono più foto e social, o quando gli ordini su MyCity passano il numero di pareggio.

## 4. Il confronto onesto con quello che ha già
| Alternativa | Percentuale | Su un ordine da 15 euro (ipotesi) | Cosa gli dà |
|---|---|---|---|
| Telefono e quaderno | 0 | 0 euro | i clienti che ha già; nessun cliente nuovo |
| Piattaforme di consegna | indicativo 25-35%, dato sui ristoranti | indicativo 3,75-5,25 euro | clienti nuovi e consegna |
| MyCity | 0 oggi, 10% dopo | 0 oggi, 1,50 euro dopo | vetrina, ritiro gratis per il cliente, bonifico il lunedì |
Il tempo risparmiato al telefono vale, ma lo teniamo a parte: non lo sommiamo agli euro.

## Azione da accodare
Titolo: Decidi da quando conta il mese gratis per chi prende l'abbonamento oggi. Testo: «Finché non apri la partita IVA chi ha l'abbonamento lo usa senza pagare (registro, sdg.pagamento). Il primo mese gratis conta da oggi o dal giorno della partita IVA?» *(L'AD l'ha unita alla domanda delle obiezioni in una carta sola.)*
Cosa cambia: l'agente può proporre l'abbonamento a Frolla Couture e La forneria con una data di pagamento vera.
Se va bene: la regola entra nel registro e l'agente la dice al banco.

## Dettagli tecnici
- Prezzi letti l'11/12/2026 alle 14:50 da registro-fatti.json: pricing.abbonamento (agg. 11/12 00:14, «per ora non si incassa niente»), pricing.commissione (sospesa dall'11/12 00:10, agg. 00:40), ritiro.in-negozio (1/11). Ordini da 00-fatti-di-oggi.md (database, 11/12 14:35-14:40). Conti rifatti con node -e: 15×0,5−0,5=7,00; 7,00−1,50=5,50; 100/7=14,29→15; 100/5,5=18,18→19; 4 settimane al mese per prudenza.
- Piattaforme: Gambero Rosso, «Quanto costa il food delivery ai ristoranti», circa 25% Glovo, 30% Just Eat, 30-35% Deliveroo, visto solo nel riassunto della ricerca dell'11/12/2026. Il dominio gamberorosso.it non è raggiungibile da questa sessione: va permesso per controllare data e cifre.
