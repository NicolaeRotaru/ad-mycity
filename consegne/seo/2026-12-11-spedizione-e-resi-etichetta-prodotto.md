---
data: 2026-12-11 12:45
lavoro: t-dae794
colore: giallo
reparto: seo
---
# Spedizione e resi veri nell'etichetta prodotto

**In breve.** Google ora legge su ogni prodotto il costo vero della consegna e se si può rendere. Tre alimenti freschi aspettano una risposta del fornaio.

## In parole semplici
Su ogni scheda prodotto c'è un'etichetta che legge solo Google: si chiama «dati strutturati». Ora dice anche quanto costa la consegna, dove arriva e in quanto tempo. Dice anche se il prodotto si può rendere. I valori non sono scritti a mano: vengono dalla cassa e dalla pagina Resi.

Per esempio: per il kefir di Pane Quotidiano Google legge il costo della consegna e «niente reso», perché il kefir va in frigo.

## Cosa cambia per te
Niente sul sito che vedi. Cambia solo il codice nascosto che legge Google, nel ramo di lavoro: non è in produzione.

## Cosa devi fare
Niente adesso. Il commit e la PR li fa l'AD.

## Cosa non ho verificato
- **Il test è girato, ma non con vitest** (aggiornamento AD, 12:28). L'installazione delle dipendenze non si può fare: la rete di questa sessione blocca registry.npmjs.org (risposta 403 del proxy), quindi vitest non c'è. L'AD ha fatto girare lo stesso file di prova con Node 22 e un piccolo sostituto di vitest (describe/it/expect): 7 prove su 7 verdi sul codice vero. Senza la correzione la prova cade (il modulo non esiste, uscita 1). Con la tariffa scritta a mano a 3,00 € cade la prova da 5 € («ricevuto 3.00»): la prova morde. Niente typecheck: TypeScript non è installato. La CI della PR farà girare vitest vero.
- **Una lettura in più a ogni visita della scheda** (la riga del prodotto e le categorie), partita insieme al precarico: non allunga la fila, ma la velocità non è misurata.
- Non ho provato la pagina in un browser né col Rich Results Test di Google. Vanno confermati lì: i nomi `customerRemorseReturnFees` / `itemDefectReturnFees` e i due metodi di reso insieme (al negozio e per posta).
- Su 5 alimenti freschi, 2 sono già esclusi dal reso: i due kefir, che hanno conservazione «Frigorifero», e la regola della scheda (`esclusiAncheDallaCategoria`) li toglie. Altri 3 oggi verrebbero dichiarati a Google «reso 14 giorni»: il pudding, l'hummus e il pesto. I loro codici nel database sono e6ba0473…, faa5f3ac… e 034d599d…. La loro categoria radice è `alimentari`, la conservazione non è scritta, `non_recedibile` è falso. Se vadano tenuti in frigo è un'ipotesi: lo sa il fornaio. Il dato va corretto alla fonte, con la card #354 accodata dall'AD e collegata alla #337. La funzione segue il dato, senza eccezioni scritte a mano. (Dati letti dall'AD nel database l'11/12.)

## Cosa dichiariamo a Google, e da dove viene
| Campo | Valore | Fonte |
|---|---|---|
| Tariffa consegna | 3,00 € (4,00 € se il prodotto costa meno di 10 €) | `tariffaConsegnaCents` in `lib/ordini/prezzi.ts`. Conta il prezzo che il cliente paga ora, sconto incluso. Confermata da operations. |
| Destinazione | solo il paese, Italia | operations: il confine è 5 km dal singolo negozio, i CAP sarebbero un'ipotesi |
| Tempi | preparazione 0-1 giorni, viaggio in giornata | `QUANDO_ARRIVA_SENZA_NEGOZIO` e `NEGOZIO_CHIUSO_COSA_SUCCEDE` |
| Reso normale | 14 giorni dalla consegna, al negozio o per posta, rimborso pieno; spese: cambio idea a carico del cliente, difettoso o sbagliato gratis | `app/returns/page.tsx` (righe 48, 62, 86, 106-108), parere legale-privacy dell'11/12 |
| Reso escluso | «reso non permesso» | stessa regola della scheda: spunta `non_recedibile` + categoria freschi + frigorifero |
| Servizi (abbonamenti) | nessuna spedizione e nessuna politica di reso | colonna `tipo = 'servizio'`; un abbonamento non si riporta al negozio né per posta |
| Lettura caduta | nessuna politica di reso | meglio niente che 14 giorni promessi su un pane |

Limite noto: «Italia» è più largo del vero (5 km dal negozio). Lo schema non sa dire un raggio.

## Dettagli tecnici
- Nuovo: `/home/user/mycity/lib/seo/spedizione-e-resi-per-google.ts` (funzione pura `spedizioneEResiPerGoogle`).
- Modificato: `/home/user/mycity/app/product/[id]/layout.tsx` (lettura `resoEServizio` con `*` in parallelo al precarico, un viaggio in più a ogni visita; spread nell'`offers`).
- Prova: `/home/user/mycity/tests/unit/spedizione-e-resi-per-google.test.ts` (7 casi, esegue la funzione). Da lanciare: `npx vitest run tests/unit/spedizione-e-resi-per-google.test.ts`.
- Nessuna prova che il layout usi la funzione: non riuscita nel tempo.

## Lavori trovati per strada (parere legale-privacy, 11/12)
- La legge vuole che con il recesso si restituiscano anche le spese di consegna standard (art. 56 Codice del Consumo). Il sito non lo dice e la cifra del rimborso la scrive a mano il venditore: niente garantisce che il cliente riabbia i 3 €.
- Le liste dei prodotti esclusi dal recesso non sono uguali fra la pagina Resi, le Condizioni e la frase della scheda.
