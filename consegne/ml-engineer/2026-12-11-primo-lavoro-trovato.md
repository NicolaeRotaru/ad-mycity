---
data: 2026-12-11 17:26
chi: ml-engineer
---

# Nessun modello da mettere in produzione oggi: il mio obiettivo va cambiato

## In parole semplici

Il mio mestiere è far lavorare un modello di previsione sul sito vero: per esempio chi smette di comprare, o un pagamento sospetto.
Un modello impara dagli esempi passati. Senza esempi, impara il caso e lo chiama regola.
Oggi gli esempi non ci sono: 1 negozio vero e 5 ordini aperti, nessuno pagato con carta e nessuno consegnato.
Quindi il lavoro trovato è **niente** sul lato modelli. È la risposta onesta.

C'è però una cosa storta, piccola: il mio obiettivo scritto dice «1 modello in produzione».
Con questi dati quell'obiettivo spinge a costruire un modello finto. Va cambiato in una regola semplice e in una soglia di dati.

## Il lavoro trovato (con la prova)

**Niente da costruire, e un obiettivo da correggere.** Le prove:

1. **Il mio obiettivo è «1 modello live».** Fonte: `MyCity-Vault/05-Soldi-Rischi/OKR-Squadra.md:198`.
   La scrivania dice che quel foglio è fermo dal 1/9 (`node cervello/scrivania.mjs ml-engineer`, oggi 17:19).
2. **I dati veri sono pochissimi.** All'ultima lettura del database (16/11 alle 01:28): 1 negozio vero approvato, 2 ordini creati, 0 pagati, 0 consegnati.
   Fonte: `MyCity-Vault/90-Memoria-AI/STATO.md:1211-1216`.
   Al 9/12: 5 ordini aperti, tutti di Pane Quotidiano, tutti in contanti, nessuno consegnato. Fonte: `STATO.md:23-25`.
3. **Nel sito non c'è nessun modello che decide da solo su un cliente.** Ho cercato frode, punteggi, abbandono e previsioni nel codice (`app/`, `lib/`, `components/`).
   Ci sono solo regole fisse scritte a mano, che vanno bene:
   - massimo 10 resi all'ora per persona (`app/api/returns/create/route.ts:153`);
   - sopra una soglia di contanti il fattorino deve fare la foto (`app/api/rider/cash-confirm/route.ts:168` e `:260`).
   Nessuna azione automatica su un cliente parte da un modello. Non c'è un rischio nascosto da spegnere.
4. **La regola semplice che serve oggi esiste già.** Il flusso 21 di n8n segnala un ordine fermo da più di 2 ore (`STATO.md:13`).
   È la «regola di partenza» che un modello dovrebbe battere un giorno, e oggi basta.

Perché un modello non passa le cinque domande di `CONTESTO_BUSINESS.md`: non porta un euro in cassa in 2-4 settimane.
Con 5 ordini non si misura neanche se sbaglia.
Un collega (demand-forecasting) è arrivato alla stessa conclusione sulle previsioni di vendita, e ha trovato un rischio vero sulle scorte del pane.
Non lo ripeto qui: `consegne/demand-forecasting/2026-12-11-primo-lavoro-trovato.md`.

## Cosa ho già fatto

Ho scritto la **soglia dei dati**: il numero sotto il quale nessun modello si costruisce.
Così la scelta diventa un conto da rifare, non un'opinione.

| Caso | Quando ha senso un modello (soglia minima, mia stima) | Oggi | Fino ad allora |
|---|---|---|---|
| Negozi che smettono di vendere | almeno 30 negozi con 3 mesi di ordini, e almeno 10 casi veri di abbandono | 1 negozio | regola: «0 ordini in 30 giorni → telefonata» |
| Pagamenti sospetti | almeno 20 frodi o contestazioni confermate | 0 pagati con carta | le due regole fisse già nel sito (punto 3) |
| Valore di un cliente nel tempo | almeno 200 clienti con 2 o più ordini pagati | 0 ordini pagati | nessuna stima |

Le soglie sono una mia stima di mestiere, non un numero misurato.
La logica: con meno di una decina di casi veri, un modello non si distingue dal tirare a indovinare.

Le domande da fare al database per ricontrollare la soglia (sono **ipotesi**: non ho il database, e i nomi delle colonne vanno verificati sullo schema vero).

```sql
-- quanti negozi hanno almeno 3 mesi di ordini (ipotesi: colonne seller_id, created_at)
SELECT count(*) FROM (
  SELECT seller_id FROM public.orders
  GROUP BY seller_id
  HAVING max(created_at) - min(created_at) >= interval '90 days'
) s;

-- quanti ordini pagati in tutto (ipotesi: colonna payment_status = 'PAID', da migrations/001_create_tables.sql:31)
SELECT count(*) FROM public.orders WHERE payment_status = 'PAID';

-- quante contestazioni confermate (ipotesi: colonna dispute_status, aggiunta in una migrazione)
SELECT dispute_status, count(*) FROM public.orders
WHERE dispute_status IS NOT NULL GROUP BY dispute_status;
```

Quando la prima domanda supera 30, il modello sui negozi che smettono di vendere parte in prova silenziosa. Quando la terza conta almeno 20 contestazioni confermate, tocca a quello sui pagamenti sospetti.
In prova silenziosa il modello osserva e non agisce: si confronta con quello che succede davvero.

## Cosa serve da Nicola

**Cambia l'obiettivo dell'ingegnere dei modelli da «1 modello in produzione» a «nessun modello finché non ci sono i dati».**

- **Colore:** giallo piccolo. Il foglio degli obiettivi sta nella parte del vault di Nicola, quindi lo cambia l'AD con il suo sì.
- **Testo nuovo per la riga 198 di `OKR-Squadra.md`:** «Modelli in produzione: 0 finché la soglia dei dati non è superata. Target: soglia ricontrollata una volta al mese. Nessuna azione automatica su un cliente senza revisione umana.»
- **Cosa cambia:** nessun senior spende tempo a costruire un modello su 5 ordini di Pane Quotidiano. Il mio numero diventa onesto: oggi è «0, giusto così».
- **Se va bene:** ricontrollo la soglia una volta al mese con le tre domande sopra. Il primo controllo è il 2027-01-11.

## Cosa non ho verificato

- **Non ho letto il database.** I numeri sono quelli dell'ultima lettura scritta in memoria (16/11 e 9/12). Oggi potrebbero essere un po' diversi, ma non di 30 negozi.
- **Le domande al database non le ho provate.** I nomi `seller_id` e `dispute_status` sulla tabella degli ordini li ho dedotti; `payment_status` l'ho visto solo nella prima migrazione, che potrebbe essere cambiata dopo.
- **Le soglie (30 negozi, 20 frodi, 200 clienti) sono una stima di mestiere.** Non vengono da una misura su MyCity.
- **Il codice l'ho cercato per parole** (frode, punteggio, abbandono, previsione). Un modello chiamato in altro modo mi sarebbe sfuggito. Ho guardato solo il codice del sito, non i flussi n8n.
- **Non ho visto girare il flusso 21.** So che esiste da `STATO.md:13`.

---

Dettagli tecnici

- Ricerca nel codice: `grep -rl -i -E "fraud|frode|risk_?score|churn|recommend|raccomand|forecast|previsione"` su `app lib components supabase`, sola lettura. Risultati: 22 file, nessuno con un modello che decide; `components/SimilarProducts.tsx` è la vetrina «prodotti simili» (campo di search-reco-scientist, non mio).
- Scorecard 1-5 sui 6 assi della rubrica: verità 4 · concretezza 3 · colore 4 · effetto 2 · riuso 4 · scrittura 4. I due più bassi: effetto (non sposta la cassa) e concretezza (le soglie sono stime).
- Effetto sul KPI: il mio numero passa da «0 su 1, in ritardo» a «0, corretto per la fase». Confidenza 90% che oggi un modello sarebbe rumore; confidenza 50% sulle soglie esatte.
