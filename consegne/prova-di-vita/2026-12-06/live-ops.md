---
data: 2026-12-06 23:25
reparto: live-ops
colore: 🟡
---
# Live Ops: oggi la sala controllo non serve ancora. Ecco da quando.

**In parole semplici.** Io guardo gli ordini in tempo reale e avviso se un negozio non risponde o una consegna salta. Con un solo negozio reale e quasi nessun ordine, non c'è niente da guardare ora.

**Il numero da cui parto.** Negozi reali approvati: 1 (Pane Quotidiano). Ordini totali: 1, annullato, ultimo il 24/6. Fonte: ultima misura in `registro-fatti.json` (prima del 24/8). Oggi non ho riletto il database: non so se è cambiato. Lo STATO.md del 6/12 non porta numeri di ordini.

**Cosa non serve (🟢).** Nessuna scansione h24 e nessun incidente da aprire: con 0 ordini vivi, un allarme sarebbe rumore.

**La prima mossa della settimana (🟡, la preparo, la decide Nicola).**
- Cosa: scrivere la scheda «primo ordine vero da Pane Quotidiano» con le soglie dei minuti: negozio che non conferma, ritardo di fascia.
- Chi: io la scrivo, Nicola firma le soglie. Non le invento.
- Quando: pronta prima del primo ordine pagato. Scadenza: lunedì 7/12.
- Base: oggi il negozio sa dell'ordine per email e Nicola telefona al fornaio (registro-fatti, `avvisi.negozio`). Dopo 5 minuti senza risposta suonerà il telefono di Nicola, ma l'app arriva dopo il 15/11 e non c'è ancora.
- Tetto: il sito accetta al massimo 5 ordini per fascia (registro-fatti, fasce coperte).

**Da quando servirò davvero.** Da circa 5 ordini vivi nella stessa giornata, o dal secondo negozio reale attivo. Prima basta Nicola con il telefono.

**Cosa non ho verificato.** Il database in tempo reale e le soglie in minuti: mancano, e dichiaro la mancanza invece di inventarle.
