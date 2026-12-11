---
data: 2026-12-11 17:24
chi: loyalty-membership
---

# I punti dei clienti: oggi costerebbero tutto a MyCity e non entrerebbe niente

## In parole semplici

Il sito ha un programma a punti per i clienti. È spento dal 31/10/2026, e va bene così.
Ho fatto il conto di cosa costerebbe se qualcuno lo riaccendesse com'è scritto oggi.
Il programma restituisce al cliente 5 euro ogni 100 euro spesi, cioè il 5% di ogni ordine.
Dall'11/12/2026 MyCity non trattiene nessuna commissione, finché non apre la partita IVA.
Quindi oggi ogni punto lo pagherebbe MyCity per intero, senza incassare niente.
In breve: il programma è spento, ma è caricato col tasso sbagliato.
Per riaccenderlo oggi basta un interruttore, e nessuna regola controlla quanto restituisce.

Un programma per gli abbonati («consegna inclusa per chi si iscrive») oggi non ha senso.
Gli ordini consegnati sono 0, secondo il registro dei fatti.
Senza ordini non si misura il riacquisto, e un beneficio non si ripaga.
Questa è la risposta onesta sul mio campo: oggi non c'è niente da lanciare.
C'è da proteggere la cassa per quando si lancerà.

## Il lavoro trovato

**Lavoro 1 (verde, fatto qui): il conto di pareggio dei punti, con i numeri del codice.**

Le prove:
- Il tasso di guadagno è 1 punto per ogni euro di ordine consegnato. Lo dice il commento della migrazione 168, righe 14-16 (`/home/user/mycity/migrations/168_niente_regali_in_euro_e_punti_spenti.sql`).
- Il cambio è 100 punti = 5 euro. Lo dice il codice, `/home/user/mycity/lib/loyalty.ts` righe 29-30.
- Quindi il cliente riceve indietro 5 euro su 100 spesi: il 5% di ogni ordine.
- La commissione, quando c'è, è il 10% su tutti gli ordini. Copre sito, cassa, consegna e strumenti. Fonte: `registro-fatti.json`, voce `pricing.commissione`.
- Dall'11/12/2026 verso le 00:10 la commissione è sospesa: MyCity trattiene 0 euro. Stessa voce del registro.
- La regola per riaccendere i punti chiede due cose: almeno 5 negozi reali che incassano, e una percentuale approvata dalla finanza («ipotesi 2%»). Fonte: migrazione 168, righe 3-5.

Il conto di pareggio, cliente per cliente. Chiamo S la spesa che il cliente farebbe comunque, ed E la spesa in più che i punti gli fanno fare.
- Costo dei punti: 5% di tutta la spesa, cioè 0,05 × (S + E).
- Guadagno di MyCity: 10% della sola spesa in più, cioè 0,10 × E.
- Pareggio: 0,10 × E = 0,05 × (S + E). Risolto, dà E = S.
- Vuol dire che il cliente deve **raddoppiare** la spesa perché i punti si ripaghino.
- Esempio: un cliente spende 40 euro al mese. Coi punti deve arrivare a 80 euro al mese solo per andare in pari.

Con il tasso al 2% (l'ipotesi della regola), il conto cambia così.
- Pareggio: 0,10 × E = 0,02 × (S + E). Risolto, dà E = 0,25 × S.
- Lo stesso cliente da 40 euro deve arrivare a 50 euro al mese. È un quarto in più, non il doppio.

Il caso peggiore è quello in cui il cliente non cambia abitudini e prende i punti sugli ordini che avrebbe fatto comunque.
- Al 5% MyCity perde 5 euro ogni 100 spesi.
- Oggi, con la commissione a zero, MyCity perde 5 euro ogni 100 spesi in ogni caso, anche se il cliente raddoppia la spesa.

Attenzione: questo è il caso migliore. La commissione del 10% paga già la consegna e tutto il resto. Il margine vero che resta per pagare i punti è più basso del 10%, quindi il pareggio vero chiede ancora più spesa in più.

C'è un buco nella regola per riaccendere i punti.
- Non chiede che la commissione sia attiva. Oggi la commissione è zero.
- Non dice che il tasso del codice (5%) va abbassato prima. Se qualcuno accende solo l'interruttore, parte il 5%, non il 2%.
- I punti entrano anche da badge, serie di visite, recensioni e inviti, non solo dagli ordini. Fonte: migrazione 168, righe 24-26. Quei punti costano senza un ordine dietro.

**Lavoro 2 (verde, piccolo difetto da passare a chi ripara il sito): la voce «Punti» resta nel menu del cliente.**
- Nella barra laterale del computer e nella striscia del telefono c'è la voce «Punti», sotto «Premi». Non dipende dall'interruttore. Fonte: `/home/user/mycity/components/account/voci-account.ts` riga 35.
- Il menu a tendina invece la nasconde quando i punti sono spenti. Fonte: `/home/user/mycity/lib/account-menu.ts` riga 34.
- Chi clicca trova una pagina che dice «I punti non sono ancora attivi». Fonte: `/home/user/mycity/app/profile/loyalty/page.tsx` riga 191.
- Non è una bugia, perché la pagina dice il vero. È una voce che porta in un vicolo cieco, e due menu che non dicono la stessa cosa.

Le cinque domande, per il Lavoro 1, dette con onestà.
- Abitudine che cambia: nessuna oggi. È una protezione, non una funzione nuova.
- Negozio che incassa il primo mese: nessuno in più. Evita che MyCity regali il 5% del venduto.
- Paletti: non ne rompe nessuno. La lista delle cose da non costruire vieta la moneta alternativa all'euro: un credito largo da punti ci va vicino, e questo conto lo tiene piccolo.
- Fatica in più: zero, per negozio e cliente.
- Cassa in 2-4 settimane: non porta soldi. Evita di perderne il giorno in cui si riaccende.

## Cosa ho già fatto

- Ho letto il codice del sito in sola lettura: il programma punti, l'interruttore e i menu.
- Ho fatto il conto di pareggio qui sopra, al 5% e al 2%, con i numeri del codice e del registro.
- Ho trovato il difetto del menu. Non ho toccato il codice del sito.
- Ho scritto le due domande al database che servono per i numeri che non ho. Sono in fondo, e sono ipotesi finché qualcuno non le lancia.

## Cosa serve da Nicola

Una decisione gialla. Oggi non cambia niente per nessuno, perché i punti sono spenti.

**Titolo: Decidi che i punti dei clienti si riaccendono solo con la commissione attiva e al 2%**
- Cosa cambia: oggi niente. Il giorno in cui qualcuno riaccende i punti, non può partire il 5% del codice attuale. Al 5% MyCity restituirebbe 5 euro ogni 100 spesi da un cliente, e con la commissione sospesa ne incasserebbe 0.
- Se va bene: l'AD aggiunge le due condizioni alla regola per riaccendere i punti. Chi ripara il sito aggiunge una prova che diventa rossa se il tasso del codice è sopra il 2%. Il prezzo finale dei punti lo decide il senior di growth-monetizzazione con la finanza: io porto il pareggio.

Il difetto del menu non serve a Nicola: va a chi ripara il sito, ed è minore.

## Cosa non ho verificato

- Il tasso «1 punto per euro» l'ho letto nel commento della migrazione 168, non nella funzione che accredita i punti (migrazione 045). Fidati al 85%.
- Non so quanti punti hanno già i clienti. Quei punti, alla riaccensione, diventano credito spendibile: è un debito che dorme. Serve la prima domanda al database qui sotto.
- Gli ordini consegnati a 0 vengono dal registro dei fatti, che potrebbe essere vecchio. Non ho il database.
- Non ho controllato se le voci «Inviti» e «Gift card» dello stesso menu portano a pagine coerenti con i loro interruttori spenti.
- Non ho aperto il sito vero nel browser: il difetto del menu viene dalla lettura del codice.
- Il conto di pareggio ignora il costo vero della consegna. Lo sa la finanza: lo rende più severo, mai più facile.

---

## Dettagli tecnici

Domande al database (ipotesi, non lanciate; nomi delle colonne da controllare sullo schema):

```sql
-- 1. Il debito che dorme: punti già in mano ai clienti e il loro valore al cambio di oggi (100 pt = 5 euro).
SELECT count(*) AS clienti_con_punti,
       sum(points_balance) AS punti_totali,
       floor(sum(points_balance) / 100.0) * 5 AS euro_se_convertiti_max
FROM loyalty_accounts
WHERE points_balance > 0;

-- 2. Il riacquisto vero: su chi ha ricevuto almeno un ordine, quanti ne hanno ricevuti almeno due.
--    È il numero che il cancello della fase 0 chiede sopra il 40% (registro, metriche.stella-polare).
SELECT count(*) FILTER (WHERE n >= 2) AS clienti_ricorrenti,
       count(*) AS clienti_con_un_ordine,
       round(100.0 * count(*) FILTER (WHERE n >= 2) / nullif(count(*), 0), 1) AS riacquisto_pct
FROM (SELECT buyer_id, count(*) AS n FROM orders WHERE status = 'delivered' GROUP BY buyer_id) t;
```

File citati: `migrations/168_niente_regali_in_euro_e_punti_spenti.sql` righe 3-5, 14-16, 24-26 · `lib/loyalty.ts` righe 29-30 · `lib/funzioni-al-lancio.ts` riga 162 (`INVITI_E_PUNTI_ACCESI = false`) · `lib/account-menu.ts` riga 34 · `components/account/voci-account.ts` riga 35 · `app/profile/loyalty/page.tsx` righe 161 e 191 (riga 161: il valore in euro del pulsante è scritto a mano `* 5`, non legge la costante del cambio: se il tasso cambia, il pulsante mostra la cifra vecchia) · `registro-fatti.json` voci `pricing.commissione`, `northstar.consegnati`, `metriche.stella-polare`. Codice del sito letto al commit 4234c20 dell'11/12/2026 08:57.

Passaggi: il prezzo dei punti va a growth-monetizzazione e alla finanza · il difetto del menu e la cifra scritta a mano vanno a chi ripara il sito (tech o qa).

Voto su me stesso (1-5): dati 4 · giudizio 4 · mestiere 4 · chiarezza 4 · impatto 2 · completezza 3. I due più bassi: impatto (protegge la cassa, non la fa crescere) e completezza (mancano i due numeri dal database).
