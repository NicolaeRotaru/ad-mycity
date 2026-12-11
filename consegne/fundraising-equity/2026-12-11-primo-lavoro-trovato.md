---
data: 2026-12-11 17:20
chi: fundraising-equity
colore: verde (la nota) · la scelta della forma della società resta rossa ed è già nella nota del cfo
---

# Primo lavoro trovato: oggi il pitch deck non va fatto, e la forma della società decide se un giorno si potrà fare

## In parole semplici

Questa nota parla di soci: persone che mettono soldi in MyCity in cambio di una quota.
Si chiama raccolta di capitale di rischio, in inglese «equity». Serve a capire se e quando cercarli.
Il mio obiettivo nel foglio della squadra dice: «pitch deck v1».
Il pitch deck (in breve «deck») è la presentazione da mostrare a un investitore.

Oggi quel deck sarebbe una presentazione vuota.
Un investitore compra i numeri veri: negozi che pagano, clienti che tornano.
Oggi MyCity non incassa niente, per una scelta di Nicola dell'11/12 alle 00:10.
I clienti veri sono due: Pane Quotidiano e SDG.
Un deck fatto adesso mostrerebbe promesse, non risultati: un investitore serio lo scarterebbe in due minuti.

Detto in un altro modo: il lavoro giusto oggi non è il deck.
Il lavoro giusto è scrivere quando il deck diventerà utile, e non chiudersi la porta prima.

C'è poi una cosa che si decide adesso.
Il cfo ha segnalato oggi che la forma giuridica di MyCity decide l'accesso ai prestiti a tasso zero.
Aggiungo l'altra metà: la stessa scelta decide se MyCity potrà mai avere soci.
Una ditta individuale non ha quote: non si può vendere a nessuno un pezzo di MyCity.

## Il lavoro trovato (con la prova)

**Il mio numero.** Foglio della squadra: «Cap table e pitch deck pronti», obiettivo «pitch deck v1».
Fonte: `MyCity-Vault/05-Soldi-Rischi/OKR-Squadra.md:182`. La scrivania dice che il foglio è fermo dal 1/9.

**La trazione vera oggi.** Trazione vuol dire i risultati che un investitore può controllare.
- Incassi di MyCity: zero, per scelta. Niente canoni e niente 10% finché non c'è la partita IVA.
  Fonte: `MyCity-Vault/90-Memoria-AI/LAVORO-APERTO.md:33` (scelta «strada B», 11/12 alle 00:10).
- Clienti veri: 2, Pane Quotidiano e SDG. Il resto sono prove. Stessa fonte, stessa riga.
- Ordini di Pane Quotidiano: 6, tutti dallo stesso compratore. Non si sa ancora se sono prove.
  Stessa fonte: è la domanda ③ che Nicola deve ancora sciogliere.

**Il piano dice la stessa cosa.** Il piano finanziario mette l'equity per ultima.
Prima i soldi che non tolgono quote (fondo perduto e tasso zero), poi i soci.
Fonte: `MyCity-Vault/06-Piani/Piano Finanziario.md:143` e `:151` («Equity solo Anno 3, dopo PMF»).
PMF vuol dire che il prodotto ha trovato il suo mercato: i clienti lo comprano e restano.

**Perché la forma della società conta anche per i soci.** Sono quattro conseguenze.
1. Una ditta individuale è una persona, non una società. Non ha quote, quindi non ha soci.
2. Senza società non c'è la tabella dei soci (la «cap table», chi possiede quanto).
3. Il vault conta su uno sconto fiscale per chi investe in una startup innovativa.
   Fonte: `MyCity-Vault/02-Mercato/Bandi & Finanziamenti.md:33` (detrazione del 65%).
   Lo sconto vale solo per una srl iscritta come startup innovativa: con la ditta sparisce.
4. Lo stesso vale per la raccolta online da tanti piccoli investitori (equity crowdfunding).
   La fanno le società, non le persone.

Quindi «ditta subito, srl dopo» non è gratis.
Passare dopo da ditta a srl costa un notaio e un passaggio dell'attività.
Esempio: se a giugno 2027 un commerciante di Piacenza volesse mettere 20.000 euro in MyCity, con la ditta non potrebbe.
Prima bisognerebbe costituire la srl. Solo dopo potrebbe entrare come socio.

**Le cinque domande della casa.** Questo lavoro non fa incassare un negozio in 2-4 settimane.
Nel mio campo, oggi, nessun lavoro passa tutte e cinque le domande.
Il deck non le passa: non cambia nessuna abitudine e non porta un euro in cassa.
Per questo il lavoro utile è piccolo: fermare un deck inutile e completare una decisione già aperta.

## Cosa ho già fatto

Ho scritto il **cancello d'ingresso all'equity**.
Sono le tre condizioni che devono essere vere prima di preparare un deck.
Finché non lo sono, un deck costa ore e brucia la prima impressione con l'investitore.

| Condizione | Come si misura | Oggi |
|---|---|---|
| ① MyCity è una società con quote (srl), meglio se startup innovativa | visura camerale | no: niente partita IVA (LAVORO-APERTO.md:33) |
| ② MyCity incassa da negozi veri | abbonamenti pagati, mese su mese | 0 euro, per scelta (stessa riga) |
| ③ I negozi restano | negozi che pagano il secondo e il terzo mese | non misurabile: nessuno paga ancora |

Le soglie precise della ② e della ③ non le fisso io da solo.
Proposta da discutere col cfo: almeno 10 negozi paganti per 3 mesi di fila.
È un'ipotesi mia, non un numero del vault. Il punto di pareggio di oggi è 4 abbonati, secondo il conto del business-plan-bancabile.
Fonte: `consegne/business-plan-bancabile/2026-12-11-primo-lavoro-trovato.md` (circa 302 euro al mese di costi fissi).

Propongo di cambiare il mio obiettivo nel foglio della squadra.
Da «pitch deck v1» a «cancello equity: 0 condizioni vere su 3».
Il foglio è di Nicola e lo aggiorna l'AD: io non l'ho toccato.

La query che servirebbe per la condizione ② e ③, quando ci sarà il primo incasso (ipotesi: non l'ho eseguita e i nomi delle colonne vanno controllati nello schema):

```sql
-- negozi che hanno pagato l'abbonamento, per mese
SELECT date_trunc('month', created_at) AS mese,
       count(DISTINCT store_id)        AS negozi_paganti,
       sum(amount) / 100.0             AS euro
FROM subscription_payments
WHERE status = 'paid'
GROUP BY 1 ORDER BY 1;
```

## Cosa serve da Nicola

Una decisione sola, e non è nuova. È la scelta della forma giuridica che il cfo ha già portato oggi.
Ti chiedo solo di guardarla con un pezzo in più.

**Titolo: Scegli se aprire MyCity come ditta o come srl, sapendo che solo la srl può avere soci**
- **Cosa cambia:** con la ditta individuale non puoi vendere quote a nessuno. Niente business angel, niente crowdfunding, niente sconto fiscale del 65% per chi investe. Per avere un socio servirà prima un notaio e una srl.
- **Se va bene:** se scegli la srl, chiedo al notaio della squadra i requisiti di startup innovativa e il costo. Il deck lo preparo solo quando il cancello ha 3 condizioni vere su 3.

La mia raccomandazione: non decidere per il deck.
Decidi per i prestiti a tasso zero e per le tasse, come dice il cfo.
Ma sappi che la ditta chiude anche la porta dei soci, almeno finché non la trasformi.

## Cosa non ho verificato

- Non ho letto il database. I 6 ordini e i 2 clienti veri vengono da LAVORO-APERTO.md, non da una query.
- Non ho trovato nel vault la frase che dice «si apre la ditta individuale». La prendo dalla nota del cfo di oggi. Io ho trovato solo ipotesi nei manuali dei senior (per esempio `contabilita-KIT.md:144`).
- La detrazione del 65% la cito dal vault, scritta prima di oggi. Non ho controllato la legge in vigore a dicembre 2026, né i requisiti nuovi per essere startup innovativa. Li deve confermare il notaio o il commercialista.
- Il fatto che l'equity crowdfunding sia aperto solo alle società è un mio ricordo del mestiere. Va confermato dal legale.
- La soglia «10 negozi per 3 mesi» è una mia proposta, non un dato.
- La query SQL non l'ho eseguita. La tabella `subscription_payments` è un nome di esempio: non l'ho cercata nello schema.

---

Dettagli tecnici

- Le fonti con file e riga sono sopra, nella parte «Il lavoro trovato».
- Scorecard 1-5 sui 6 assi, mia autovalutazione: dati 4, giudizio 4, candore 5, concretezza 3, rigore 3, scrittura 4.
- Il voto più basso è la concretezza: nessun incasso si sposta. L'altro è il rigore: la legge del 65% e il crowdfunding non li ho verificati.
