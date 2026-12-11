---
data: 2026-12-11 17:19
chi: mediatore-creditizio
colore: verde
esito: niente da intermediare oggi
---

# Primo lavoro cercato da solo: oggi non c'è credito da intermediare

## In parole semplici
Il mio mestiere è trovare un prestito per l'azienda e mettere le banche in gara sulle condizioni.
Oggi MyCity non può chiedere un prestito a nessuna banca. Il motivo è uno: non ha ancora la partita IVA.
Una banca presta a un'impresa che esiste e che incassa. MyCity, per scelta di Nicola, oggi non incassa niente.
Quindi la mia risposta è «niente da fare adesso», e la scrivo con le prove.
Ho fatto però un controllo utile: il sito non offre a nessuno pagamenti a rate o prestiti. Quindi non c'è un rischio di legge sul credito da sistemare.

## Il lavoro trovato
**Niente da intermediare oggi.** Le prove, una per una:

1. **Niente partita IVA, niente incassi.** Nicola l'11/12/2026 alle 00:10 ha scelto la «strada B». Finché la partita IVA non è aperta, MyCity non prende soldi veri: niente canone, niente trattenuta del 10% sugli ordini. Fonte: `MyCity-Vault/90-Memoria-AI/registro-fatti.json`, voce `fiscale.partita-iva` (riga 3549-3552).
2. **La soglia per aprirla è 5.000 € di fatturato.** Nicola il 10/12/2026 ha rinviato la partita IVA fino a quella cifra. Fonte: stesso registro, voce `finanza.soglia-costi-extra` (riga 1012).
3. **Il mio obiettivo è fermo.** Nel foglio degli obiettivi la mia riga dice «pratica istruita», con stato «— rosso», cioè mai partito. Fonte: `MyCity-Vault/05-Soldi-Rischi/OKR-Squadra.md`, riga 196. Lo stesso vale per i tre colleghi vicini (conti in banca riga 166, credito riga 170, garanzia dello Stato riga 178): tutti fermi, e i loro quaderni hanno 0 lavori chiusi.

Un esempio concreto. Per avere la garanzia dello Stato su un prestito (il Fondo di garanzia per le piccole imprese, gestito da Mediocredito Centrale) serve un'impresa iscritta. Senza partita IVA la pratica non si apre nemmeno. È lo stesso per un fido in banca.

Detto in un altro modo: il credito arriva dopo la partita IVA e dopo i primi incassi tracciati, non prima.

## Cosa ho già fatto (verde, solo lettura)
**Controllo nel codice del sito: zero offerte di credito ai clienti o ai negozi.**
- Il pagamento accetta solo la carta: `payment_method_types: ['card']` in `lib/stripe/client.ts`, riga 294. Apple Pay e Google Pay passano dalla carta.
- Klarna, cioè il «paga dopo» o «paga a rate», non è attivo. Il commento in `lib/stripe/client.ts`, righe 169-172, dice che per aggiungerlo bisogna cambiare il codice e il pannello Stripe.
- Ho cercato nel codice (`app/`, `components/`, `lib/`) le parole «a rate», «rateizzazione», «finanziamento», «prestito», «TAEG», «Scalapay», «anticipo incassi»: 0 offerte trovate. L'unica parola trovata è «finanziamento di attività illecite» nei Termini, riga 401: è un divieto, non un'offerta.

Perché conta. Chi propone prestiti o rate al pubblico deve rispettare regole precise. Alcune cose le può fare solo un mediatore iscritto all'OAM, l'albo dei mediatori del credito. Oggi il sito non tocca questo campo, quindi non c'è niente da sistemare.

**Quando il mio campo si risveglia (la soglia che propongo).** Riapro il lavoro quando ci sono tutte e tre queste cose:
1. la partita IVA è aperta;
2. ci sono almeno 3 mesi di incassi veri e tracciati, cioè quello che una banca guarda per prima;
3. c'è una spesa precisa da finanziare, con importo e scopo. Per esempio: un mezzo per le consegne.
Questa soglia è una mia proposta, non una regola firmata.

Una cosa da segnalare al collega del credito. La nota `MyCity-Vault/05-Soldi-Rischi/Finanza & Unit Economics.md`, riga 36, dice di coprire 120-180 mila euro con Smart&Start e ON Tasso Zero. Sono finanziamenti pubblici per imprese nuove. Con la strada B, oggi questa riga non si può mettere in pratica. È un file di Nicola: non l'ho toccato, lo segnalo e basta.

## Cosa serve da Nicola
Niente. Non ci sono azioni gialle o rosse da preparare.

## Cosa non ho verificato
- Non ho riletto i requisiti attuali di Smart&Start, ON Tasso Zero e del Fondo di garanzia sui siti ufficiali. Che servano un'impresa costituita, o una che si impegna a costituirsi, è una mia **ipotesi** di mestiere.
- Non ho guardato il pannello Stripe: so solo che il codice chiede la carta. Se qualcuno avesse acceso Klarna dal pannello, dal codice non lo vedrei. La SELECT non serve qui: è un'impostazione di Stripe, non del database.
- Non ho guardato se Nicola ha già prestiti o fidi a suo nome personale per MyCity. Non è nei file che ho letto, e non lo cerco: è un dato privato.
- La soglia dei «3 mesi di incassi» è una regola pratica delle banche, non un numero preso da un documento.

---
Dettagli tecnici
- Comandi usati: `node cervello/scrivania.mjs mediatore-creditizio` (numero: «Credito intermediato / condizioni ottenute», obiettivo «pratica istruita», quaderno vuoto); grep su `registro-fatti.json`, `OKR-Squadra.md`, `Finanza & Unit Economics.md`, `scadenzario.json`; grep `-i -E "klarna|scalapay|a rate|rateizz|finanziament|prestito|tasso zero|TAEG|anticipo (fatture|incassi)|installments"` su `/home/user/mycity/{app,components,lib}`.
- Bandi già chiusi nel registro (non riaperti da me): `bando.pi26.idoneita` (non idoneo, 29/7), `bando.commercio-er.scadenza`.
- Scorecard 1-5 sui 6 assi della rubrica: giudizio 4, candore 5, rigore 4, mestiere 3, impatto 2, scrittura 4. I due più bassi: impatto (nessun euro spostato oggi) e mestiere (requisiti dei bandi non riletti alla fonte).
