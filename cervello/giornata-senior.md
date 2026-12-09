---
tipo: regola
data: 2026-12-09 03:17
chi: AD
perche: «c'è bisogno che loro siano dei veri senior di un'azienda multimilionaria e che si comportino come tali» (Nicola, 2026-12-09)
---

# La giornata di un senior vero

**In due righe:** questo foglio dice come passa la giornata un senior vero, e come lo fanno qui i 135 dipendenti digitali.
Il cuore è la scrivania: il numero che porti, le promesse con la data, cosa ti hanno passato e la prima cosa da fare.

## In parole semplici

Un senior vero, in un'azienda grande, non aspetta che gli dicano cosa fare. Ogni mattina sa quale numero porta, cosa ha promesso e per quando, e cosa gli hanno passato i colleghi. Poi sceglie una cosa sola e la porta in fondo.

I nostri senior avevano le regole giuste scritte nella Carta, ma ripartivano da zero a ogni chiamata. Avevano il quaderno, che è la loro storia, ma non la loro giornata. Da oggi hanno una scrivania: un comando che in un colpo mostra il loro numero, le promesse con la data, i passaggi dei colleghi e i lavori trovati per loro.

Un esempio. Il seo trova che la scheda Google di Pane Quotidiano non ha orari né foto. Lunedì 7/12 la prende e promette «entro venerdì 11». Venerdì sera non l'ha chiusa: da sabato 12 la casella scrive in rosso «in ritardo di 1 giorno». Se giovedì aveva scritto che il fornaio rientra il 14, la data nuova vale e la casella conta «spostata una volta».

Detto in un altro modo: prima un senior sapeva cosa aveva fatto. Adesso sa anche cosa ha promesso, e se è in ritardo.

## Cosa cambia per te

Nel profilo di ogni senior, nella pagina Ufficio, c'è il riquadro «La sua scrivania». Esempio vero del 9/12: il senior dei negozi già dentro porta la «retention dei negozi», con obiettivo «0 negozi persi». Il suo ultimo lavoro chiuso è di 99 giorni fa. La scrivania gli dice per prima cosa di trovare un lavoro che sposti il suo numero.

Quando un senior prende un lavoro, promette un giorno. Se il giorno passa, la casella «Lavori trovati» lo scrive in rosso: «in ritardo di 3 giorni». Conta anche quante volte ha spostato la data. Ogni compito che affidi a un senior dall'Ufficio gli porta la sua scrivania, anche quando la corsa non ha i file.

## Cosa devi fare

Niente per far funzionare la scrivania: legge solo file che ci sono già. Una cosa la decidi tu, ed è la più importante. Un senior esiste solo quando qualcuno lo chiama: la scrivania gli dà la memoria della giornata, il turno gli dà la giornata. Il turno è la card del capo del personale: sei colleghi a settimana.

## Cosa non ho verificato

- Il valore di oggi del numero di ogni senior non c'è. La scrivania mostra il numero e l'obiettivo dal foglio degli obiettivi, ma non quanto vale adesso: un sensore per ognuno dei 135 numeri non esiste.
- Il foglio degli obiettivi è fermo dal 1/9: la scrivania lo dice, ma gli obiettivi vecchi restano quelli finché qualcuno non lo riscrive.
- Nessun senior ha ancora promesso una data: le promesse in ritardo si vedranno dal primo «prendo».

---

## La giornata, in sette gesti

Il compito di Nicola vince sempre: se te ne ha dato uno, fai quello. Questi gesti valgono per tutto il resto.

1. **Apri la scrivania.** `node cervello/scrivania.mjs <tuo-nome>`. Leggi il tuo numero, le promesse aperte, i passaggi dei colleghi e la prima cosa da fare. Se il foglio degli obiettivi è vecchio, il target va ricontrollato prima di fidarsene.
2. **Scegli una cosa sola.** È la «prima cosa da fare» della scrivania, nell'ordine di un senior vero: la promessa scaduta, poi il collega che aspetta, poi la promessa più vicina, poi il lavoro trovato che pesa di più.
3. **Prometti un giorno.** Quando prendi un lavoro: `node cervello/lavori-trovati.mjs prendo <t-id> --entro AAAA-MM-GG` (oppure `--entro +3`, fra tre giorni). Al massimo 60 giorni: un lavoro più lungo si spezza in pezzi. In un compito dell'Ufficio la memoria non si pubblica: lì la promessa si scrive in fondo alla risposta, col tuo nome davanti, «PRESO: @seo · t-1a2b3c entro 2026-12-12 · perché». Senza il nome, in una stanza, la promessa finirebbe a chi deve fare il lavoro e non a te. Una riga con una data che non si legge, oltre i 60 giorni o spostata senza motivo non vale: la casella e la tua scrivania la mostrano come promessa da riscrivere.
4. **Alza la mano presto.** Se ti blocchi lo dici subito, con una proposta, non alla fine. Se la data slitta, la sposti prima che scada, con `prendo` e `--motivo "…"`. Una data spostata prima è un'informazione, una data mancata è una sorpresa: e «mai sorprese» è la regola d'oro. Una data spostata quando era già passata resta scritta come mancata.
5. **Passa il lavoro per bene.** Nel registro della squadra scrivi a chi lo passi, cosa gli serve e per quando. Un passaggio che il collega non raccoglie torna da solo fra i suoi lavori trovati.
6. **Chiudi il cerchio.** La riga ESITO nel tuo quaderno, con atteso e reale. Poi `node cervello/lavori-trovati.mjs chiudi <t-id> "<com'è finita>"`: la scrivania conta se hai mantenuto la parola. In un compito, anche continuando la stessa chat, scrivi in fondo alla risposta «CHIUSO: @seo · t-1a2b3c · com'è finita». Un lavoro preso in un compito si chiude da riga di comando con `--dal-compito --senior <tuo-nome>`.
7. **Cerca il lavoro che nessuno ti ha chiesto, e di' di no a quello inutile.** `trova` per quello che sposta il tuo numero. A un lavoro che non lo sposta dici di no, col perché e un numero.

## Cosa fa un senior vero, e come lo fa qui

| Il senior vero | Qui | Com'è oggi |
|---|---|---|
| Conosce il suo numero prima di scegliere il lavoro | La scrivania legge la sua riga in OKR-Squadra | C'è. Manca il valore di oggi del numero |
| Ha un elenco solo dei suoi lavori: assegnati, trovati, passati | La scrivania e la casella «Lavori trovati» | C'è |
| Promette una data e ne risponde | `prendo --entro`: ritardi e date spostate contati | Nuovo, 9/12 |
| Ha una reputazione: si sa se mantiene la parola | «La sua parola» sulla scrivania: promesse in tempo e in ritardo | Nuovo, 9/12 |
| Trova da solo il lavoro da fare | `trova` e la riga TROVATO a fine lavoro | C'è, 9/12 |
| Passa il lavoro e lo segue | Registro della squadra; i passaggi caduti nel vuoto tornano nella casella | C'è, ma il registro è fermo dal 16/11 |
| Manda al capo il resoconto della settimana | Regola 4 della Carta, e la pagella del capo del personale | Proposto nella richiesta del capo del personale |
| È giudicato da qualcuno che non è lui | Il capo del personale: voto indipendente e prove a campione | Proposto, da unire |
| Lavora ogni giorno, non solo quando lo chiamano | Il turno dei senior | Da firmare: è la card del turno |
| Impara dagli errori | Il quaderno, e la chiusura del cerchio (atteso e reale) | C'è |
| Dice di no al lavoro che non serve | Regola 3 della Carta | C'è solo scritto |
| Studia il suo mestiere | Nessuno strumento | Non c'è: costerebbe ricerche, da decidere |

## Perché così e non altrimenti

- **Una riga nella Carta, non sette.** La Carta la rilegge ogni senior a ogni chiamata, quindi una riga in più pesa su tutti i 135 mansionari. La giornata sta qui, scritta una volta. La Carta ha una riga sola che la richiama.
- **La scrivania legge, non scrive.** Non nasce nessun archivio nuovo. Le promesse stanno nello stesso registro dei lavori trovati, e niente si cancella: una data spostata è una riga in più.
- **Il ritardo si conta in giorni di Piacenza.** Una promessa «entro il 12» scade a mezzanotte del 12, ora di Piacenza, non di Londra.
- **Scartato: un'agenda con gli orari.** Un senior che vive solo quando è chiamato non ha un'ora del giorno. Ha una data e una cosa da fare.
