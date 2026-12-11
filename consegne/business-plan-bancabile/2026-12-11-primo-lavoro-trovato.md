---
data: 2026-12-11 17:18
chi: business-plan-bancabile
colore: verde (il conto) · giallo (la correzione della nota nel vault, che è di Nicola)
---

# Primo lavoro trovato: il conto per la banca nel vault è vecchio, e oggi una banca non ha niente da finanziare

## In parole semplici

Un business plan bancabile è il documento con cui si chiede un prestito a una banca. La banca guarda una cosa sola: se i soldi che entrano ogni mese bastano a pagare la rata.

Oggi MyCity non incassa niente, e lo fa apposta. Nicola l'11/12 alle 00:10 ha scelto la «strada B»: finché non apre la partita IVA, MyCity non prende canoni né commissioni.

Quindi un piano per la banca oggi non serve. Nessuna banca presta a un'attività senza partita IVA e senza incassi.

Però nel vault c'è un conto vecchio che dice «servono 120-180 mila euro». Quel conto poggia su un modello che non esiste più. Se qualcuno lo usa per un bando o una banca, chiede la cifra sbagliata per il motivo sbagliato.

Ho rifatto il conto sul listino di oggi. Con l'abbonamento da 100 euro al mese bastano 4 abbonati per pagare i costi fissi di oggi, circa 302 euro al mese.

## Il lavoro trovato (con la prova)

**1. Il conto del fabbisogno nel vault è superato.**

- `MyCity-Vault/05-Soldi-Rischi/Finanza & Unit Economics.md:36` dice: fabbisogno fino al pareggio «~€120-180k», da coprire con Smart&Start e ON Tasso Zero.
- Quel numero si regge su tre ipotesi della stessa nota, righe 6-7 e 19:
  - commissione del 10% su ogni ordine;
  - 3,50 euro di consegna che restano a MyCity;
  - costi fissi di circa 4.000 euro al mese.
- Oggi nessuna delle tre è vera:
  - la commissione è sospesa dall'11/12 alle 00:10 (`registro-fatti.json`, voce `pricing.commissione`);
  - la consegna non fa guadagnare MyCity: quello che paga il cliente va ai corrieri (voce `pricing.mycity_gratuita`);
  - i costi fissi misurati sono circa 302 euro al mese (voce `finanza.costi_infrastruttura`): Claude 200, Vercel 30, Supabase 50, server 20, dominio circa 2.
- 4.000 contro 302: il vecchio conto mette costi fissi 13 volte più alti di quelli veri.

**2. Una banca oggi non avrebbe niente da finanziare. Il numero che lo prova è il DSCR.**

- DSCR vuol dire «quante volte i soldi che entrano coprono la rata». La banca vuole almeno 1,2.
- Oggi i soldi che entrano sono zero, per scelta (voce `fiscale.partita-iva`: «finché non apre la partita IVA, MyCity non prende soldi veri»).
- Zero diviso qualunque rata fa zero. Il DSCR è 0 per qualsiasi prestito.
- Anche gli ordini dicono lo stesso: 0 ordini pagati da quando il sito esiste (`MyCity-Vault/90-Memoria-AI/STATO.md:1215`, letto il 16/11 alle 01:28).

**Le cinque domande, dette onestamente.** Questo lavoro non cambia un'abitudine di un negozio. Non porta cassa in 2-4 settimane. Serve a una cosa sola: evitare che MyCity chieda 120-180 mila euro su un modello morto. Per questo è piccolo e verde, e non vado oltre.

## Cosa ho già fatto

**Il punto di pareggio sul listino di oggi.** Il pareggio è il numero di abbonati che paga i costi fissi.

| Costi fissi al mese | Fonte | Abbonati se i 100 € sono senza IVA | Abbonati se i 100 € sono IVA compresa (81,97 € netti) |
|---|---|---|---|
| 302 € (oggi) | `finanza.costi_infrastruttura` | **4** (302 ÷ 100 = 3,02) | **4** (302 ÷ 81,97 = 3,68) |
| 620 €, con partita IVA: stima bassa | `consegne/finanza/2026-10-29-costi-e-commissioni.md:35` | **7** (6,2) | **8** (7,56) |
| 780 €, con partita IVA: stima alta | stessa riga | **8** (7,8) | **10** (9,52) |

Esempio concreto: con la partita IVA aperta e 8 negozi abbonati a 100 euro al mese, MyCity paga i suoi costi fissi. Con 10 abbonati li paga anche nel caso peggiore.

Detto in un altro modo: il pareggio non è a 160 ordini a settimana, come dice la nota vecchia. È a una decina di abbonati.

**Il cancello per il piano bancabile.** Il piano per la banca ha senso solo quando sono vere tre cose:

1. la partita IVA è aperta (voce `fiscale.partita-iva`);
2. ci sono almeno 3 mesi di canoni incassati, con l'estratto conto: è il primo dato che chiede un analista fidi;
3. i costi fissi sono scritti voce per voce, con le ricevute.

Prima di allora il piano sarebbe carta: driver a zero, DSCR a zero.

**Le query che servirebbero** (ipotesi: non ho il database, e i nomi delle colonne non li ho controllati):

```sql
-- quanti negozi pagano l'abbonamento (nome tabella da verificare)
select count(*) from subscriptions where status = 'active';
-- ordini pagati e loro valore
select count(*), sum(total) from orders where payment_status = 'paid';
```

## Cosa serve da Nicola

**Titolo: Segnare come superato il vecchio conto dei 120-180 mila euro nella nota sui soldi**

- È giallo perché la nota `Finanza & Unit Economics.md` è nel tuo vault, e lì non scrivo senza permesso.
- Il testo da mettere in cima alla nota, pronto:
  > «Superato dall'11/12/2026. Il modello a commissione e consegna non vale più: oggi MyCity ha costi fissi di circa 302 € al mese e vende un abbonamento da 100 € al mese. Pareggio: 4 abbonati oggi, 7-10 con la partita IVA aperta. Il fabbisogno di 120-180 mila euro non va usato per bandi o banche.»
- **Cosa cambia:** nessuno (l'AD, il CFO, chi scrive i bandi) potrà più citare 120-180 mila euro di fabbisogno su un modello che non esiste.
- **Se va bene:** quando apri la partita IVA e arrivano i primi 3 mesi di canoni, costruisco il piano vero per la banca su quei numeri.

Una domanda sola, che cambia il conto: **i 100 euro dell'abbonamento sono IVA compresa o più IVA?** Nella tabella ho fatto tutte e due le colonne.

## Cosa non ho verificato

- **Il costo di SDG per ogni abbonato.** SDG fa le foto e i video dentro l'abbonamento. Se prende una parte dei 100 euro, il pareggio sale. Quanto prende non l'ho trovato.
- **Se il server da 20 euro si paga ancora.** Il registro dice che il server dell'AD è spento per sempre dal 24/11. Se è anche disdetto, i costi fissi scendono a circa 282 euro. Il pareggio resta 4 abbonati.
- **Le stime con la partita IVA (620-780 euro al mese)** sono segnate «da verificare» nella loro fonte stessa.
- **I numeri degli ordini** sono quelli del 16/11 alle 01:28. Da qui non vedo il database: oggi potrebbero essere cambiati.
- **I requisiti di Smart&Start e ON Tasso Zero.** Per quello che ricordo, chiedono entrambi una società già costituita. Non l'ho controllato sul sito ufficiale.

---
Dettagli tecnici

- Fonti lette: `registro-fatti.json` (voci `fiscale.partita-iva`, `pricing.abbonamento`, `pricing.commissione`, `pricing.mycity_gratuita`, `finanza.costi_infrastruttura`), `MyCity-Vault/05-Soldi-Rischi/Finanza & Unit Economics.md` righe 6-7, 19-20, 36, `consegne/finanza/2026-10-29-costi-e-commissioni.md:35`, `STATO.md` righe 1209-1224, `OKR-Squadra.md:158`.
- Il mio obiettivo nel foglio OKR («piano proiezioni 3-5 anni pronto, bozza bancabile») è fermo dal 1/9 e oggi non vale: con zero incassi per scelta, la bozza bancabile andrebbe rinviata a dopo la partita IVA.
