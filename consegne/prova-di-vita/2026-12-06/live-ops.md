---
data: 2026-12-06 23:25
reparto: live-ops
colore: 🟡
---
# Live Ops: oggi la sala controllo non serve ancora. Ecco da quando.

**In parole semplici.** Io guardo gli ordini mentre succedono e avviso se un negozio non risponde o una consegna salta. Con un solo negozio reale e quasi nessun ordine, oggi non c'è niente da guardare.

**Cosa cambia per te.** Il primo ordine vero di Pane Quotidiano non ti coglie di sorpresa. Esempio: se il negozio non conferma entro un certo numero di minuti, sai subito chi chiamare e quando. Quei minuti però li decidi tu.

**Cosa devi fare.** Entro lunedì 7/12 ti porto la scheda del primo ordine. Tu firmi le soglie in minuti: io non le invento.

**Cosa non ho verificato.** Il database di oggi: i numeri sono dell'ultima misura nel registro dei fatti, prima del 24/8. Le soglie in minuti: mancano, e lo dichiaro invece di inventarle.

## Il numero da cui parto
Negozi reali approvati: 1, Pane Quotidiano. Ordini in tutto: 1, annullato, l'ultimo il 24/6. Lo STATO del 6/12 non porta numeri di ordini, quindi non so se è cambiato.

## Cosa non serve
Nessuna sorveglianza giorno e notte e nessun incidente da aprire (🟢). Con 0 ordini vivi, un allarme sarebbe rumore.

## La prima mossa della settimana
La preparo io, la decide Nicola (🟡).
- Cosa: la scheda «primo ordine vero da Pane Quotidiano». Dentro, le soglie: dopo quanti minuti un negozio che non conferma è un problema, e quando una fascia è in ritardo.
- Chi: io la scrivo, Nicola firma le soglie.
- Quando: pronta prima del primo ordine pagato, entro lunedì 7/12.
- Da dove parto: oggi il negozio sa dell'ordine per email, e Nicola telefona al fornaio. Dopo 5 minuti senza risposta dovrà suonare il telefono di Nicola, ma l'app che lo fa non c'è ancora.
- Tetto: il sito accetta al massimo 5 ordini per fascia.

## Da quando servirò davvero
Da circa 5 ordini vivi nella stessa giornata, o dal secondo negozio reale attivo. Prima basta Nicola col telefono.

---

**Dettagli tecnici**

Registro dei fatti: `avvisi.negozio` per l'avviso al negozio, fasce coperte per il tetto di 5 ordini per fascia. Fonte dei numeri: `registro-fatti.json`, misura prima del 24/8.
