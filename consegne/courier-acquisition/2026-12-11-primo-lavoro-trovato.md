---
data: 2026-12-11 17:22
chi: courier-acquisition
---

# Il primo lavoro trovato da courier-acquisition

## In parole semplici

Il mio mestiere è trovare fattorini e farli restare. Oggi cercarne altri non serve. Il sito ha 5 ordini aperti in tutto, e nessuno è stato consegnato. Il problema non è che mancano fattorini. Il problema è che l'unico fattorino previsto, Nicola, non è ancora attivo nel sito.

Però ho trovato una cosa che non torna. Le pagine pubbliche del sito invitano ancora le persone singole a scrivere per fare i fattorini. Il 28/11 Nicola ha deciso che MyCity non avrà mai dipendenti. Le consegne, quando cresceranno, andranno a un'azienda di consegne partner. Quindi oggi il sito raccoglie candidati che poi non possiamo prendere.

Detto in un altro modo: la porta per i fattorini è aperta verso le persone, ma la decisione dice aziende.

## Il lavoro trovato

**Lavoro 1: cercare fattorini nuovi. Risposta: niente, oggi.** Le prove:

- 5 ordini aperti sul sito, tutti in contanti, nessuno consegnato. Il più vecchio è «pronto» dal 13/11. Fonte: `MyCity-Vault/90-Memoria-AI/STATO.md:25` (giro del 9/12).
- Le consegne si fanno in proprio fino a circa 30 ordini al giorno. I fattorini esterni servono solo per i picchi. Fonte: `registro-fatti.json`, fatto `logistica.consegne-e-kit` (scritto l'11/8).
- Al lancio il fattorino è solo Nicola, in bici, entro 5 km dal negozio. Fonte: fatti `consegna.veloce-per-fattorino` e `logistica.bici-consegna`.
- Nel sito i fattorini approvati sono 0 su 1 iscritto. Fonte: `AZIONI-IN-ATTESA.md:129` e card #259 (`AZIONI-IN-ATTESA.md:1055`, accodata il 16/11).

Conto finale: 5 ordini in circa 4 settimane, contro una soglia di 30 al giorno. Siamo sotto la soglia di molte volte. Un fattorino in più oggi non avrebbe consegne da fare, e se ne andrebbe dopo due turni vuoti.

Il mio numero è «1 rider attivo». Quel rider è Nicola. Lo sbloccano due card che esistono già e non sono mie: la #210 (attivare il suo account da fattorino) e la #259 (cosa fare dell'ordine del 13/11).

**Lavoro 2: allineare la porta dei fattorini alla decisione «niente dipendenti». Colore: giallo.** Le prove:

- `app/fattorini/page.tsx:34-38` dice a chiunque: «Ti interessa consegnare? Scrivici due righe: chi sei, con che mezzo ti muovi… patente e assicurazione le guardiamo insieme».
- `app/lavora-con-noi/page.tsx:35-38` ha la scheda «Consegnare a Piacenza», che manda alla stessa pagina.
- La frase base sta in `lib/fattorini-di-persona.ts:23`: «Per ora i fattorini li cerchiamo di persona, qui a Piacenza.»
- Il commento nel codice dice che queste frasi nascono dalla «decisione 1 del 26/10» (`app/lavora-con-noi/page.tsx:36-37`). La decisione «niente dipendenti» è arrivata dopo, il 28/11 alle 12:20 (`LAVORO-APERTO.md:120`).
- Lo scaffale legale della Biblioteca segnala il decreto legislativo 208/2026. Secondo quella nota, dal 2/12/2026 chi lavora tramite un'app si presume dipendente. Lo scaffale propone di comprare le consegne da un'azienda, mai da persone singole (`LAVORO-APERTO.md:112`).

Una cosa va detta chiara: questo lavoro **non porta soldi in cassa in 2-4 settimane**. Non passa la quinta domanda di CONTESTO_BUSINESS. È una protezione. Evita due danni:

1. una persona che scrive, aspetta e non riceve niente, e poi lo racconta agli altri fattorini di Piacenza;
2. un fattorino singolo preso «caso per caso», che secondo quella nota rischia di essere considerato un dipendente.

La parte buona: le pagine di oggi **non promettono guadagni**. Dicono «non promettiamo né turni né un compenso fisso». Su questo sono già pulite.

## Cosa ho già fatto

Ho fatto due cose, entrambe verdi e scritte qui sotto.

**1. Il testo nuovo delle due pagine, pronto da incollare.** Vale solo se Nicola sceglie la strada dell'azienda partner. Non ho toccato il codice del sito.

Pagina «Consegnare con MyCity» (`app/fattorini/page.tsx`, il riquadro «Ti interessa consegnare?»):

> **Hai un'azienda di consegne a Piacenza?**
> Oggi le consegne di MyCity le facciamo noi, in bici, entro 5 km dal negozio. Non cerchiamo fattorini singoli. Quando gli ordini cresceranno, lavoreremo con un'azienda di consegne o una cooperativa di Piacenza, con i suoi fattorini. Se ne guidi una, scrivici: chi siete, quanti fattorini avete, con che mezzi e in che orari.

Frase base (`lib/fattorini-di-persona.ts:23`):

> Oggi le consegne le facciamo noi: non cerchiamo fattorini singoli.

Scheda in «Lavora con noi» (`app/lavora-con-noi/page.tsx:35-38`):

> Titolo: **Hai un'azienda di consegne?**
> Testo: Oggi consegniamo noi. Quando gli ordini cresceranno, lavoreremo con un'azienda di consegne di Piacenza, non con fattorini singoli. Se ne hai una, scrivici.

Il riquadro per chi ha già un account da fattorino (`app/fattorini/page.tsx:52-62`) resta com'è: parla anche a Nicola e all'account sospeso.

**2. La scheda per scegliere l'azienda partner.** È l'elenco delle domande da fare a un'azienda di consegne prima di firmare. Serve il giorno in cui Nicola non riesce più a coprire le fasce da solo.

1. **Chi sono i fattorini per legge?** Dipendenti dell'azienda o soci della cooperativa, con la posizione INAIL (fatto `logistica.fattorino-esterno`). Il contratto lo guarda prima un avvocato del lavoro (`LAVORO-APERTO.md:120`).
2. **Quanto costa un giro?** Oggi il fattorino prende 3 € per un negozio e 1 € per ogni negozio in più (fatto `logistica.compenso-fattorino`). Se l'azienda chiede di più, ogni consegna costa margine: il conto lo fanno rider-fleet e finanza.
3. **Paghiamo solo i giri fatti?** Niente minimo fisso al mese: oggi gli ordini sono pochi.
4. **Coprono le 7 fasce, dalle 7:30 alle 21:00?** Fonte: fatto `consegna.fasce-orarie`.
5. **Con che mezzo e fino a che distanza?** Oggi è la bici entro 5 km.
6. **Chi tiene i contanti?** Tutti e 5 gli ordini aperti sono in contanti (`STATO.md:25`). Serve sapere chi li incassa e quando ce li gira.
7. **Chi risponde se una consegna va storta?** Merce rotta, cliente assente, ritardo: un nome e un orario.
8. **In quanti giorni partono dalla firma?**

## Cosa serve da Nicola

Il lavoro 2 aspetta una tua scelta che è già aperta. Nella pagina del lavoro aperto c'è scritto «Tocca a te. Prima la scelta sui rider» (`LAVORO-APERTO.md:112`). Finché non scegli, non tocco niente.

**Titolo della card: Scegli se le consegne, quando crescono, andranno solo a un'azienda partner**

- **La mia raccomandazione:** sì, solo un'azienda partner. È coerente con «niente dipendenti» e con quello che propone lo scaffale legale.
- **Cosa cambia:** le pagine «Consegnare con MyCity» e «Lavora con noi» smettono di cercare persone singole e cercano aziende di consegne di Piacenza. Oggi non cambia nessuna consegna: consegni tu, in bici.
- **Se va bene:** il reparto tech mette i tre testi qui sopra in un branch del sito e te li fa vedere prima di unirli. Il fatto `logistica.consegne-e-kit` (che dice ancora «rider a 3-5 euro a consegna») va riscritto nello stesso lavoro.

Il passo che sposta davvero il mio numero non è questo. È attivare il tuo account da fattorino (card #210) e decidere dell'ordine fermo dal 13/11 (card #259). Quelle card ci sono già.

## Cosa non ho verificato

- **Il database:** non l'ho letto. I numeri sugli ordini e sui fattorini vengono da `STATO.md` del 9/12 e dalla card del 16/11. Potrebbero essere cambiati. La conta che servirebbe è scritta sotto, ed è un'ipotesi: i nomi delle colonne non li ho controllati.
- **Il decreto 208/2026:** l'ho letto solo nella nota della Biblioteca. Non ho controllato il testo della legge. Lo deve confermare legale-privacy, o un avvocato del lavoro.
- **Le email arrivate:** non so quante persone abbiano già scritto per fare i fattorini. Le candidature arrivano per email, non nel database. Se ce ne sono, meritano una risposta onesta.
- **Le aziende di consegne a Piacenza:** non ho cercato quali esistono. È il passo dopo, se scegli la strada del partner.
- **La scheda «Dai una mano»** (`app/lavora-con-noi/page.tsx:43-47`) chiede «candidature spontanee» per prodotto, operazioni e supporto. Anche questa sembra in contrasto con «niente dipendenti». Non è il mio campo: la segnalo all'AD.

---

## Dettagli tecnici

- Conta dei fattorini (ipotesi, colonne da verificare in `lib/auth/decisione-portiere.ts` e nelle migrazioni):
  `SELECT role, approved, count(*) FROM profiles WHERE role = 'rider' GROUP BY role, approved;`
- Ordini fermi senza fattorino (ipotesi sui nomi):
  `SELECT id, status, payment_method, created_at FROM orders WHERE status IN ('ready','pronto') AND rider_id IS NULL ORDER BY created_at;`
- File letti: `STATO.md:25`, `LAVORO-APERTO.md:112,120`, `AZIONI-IN-ATTESA.md:129,1055,1300`, `registro-fatti.json` (fatti `logistica.*`, `consegna.fasce-orarie`, `consegna.veloce-per-fattorino`), `app/fattorini/page.tsx:1-62`, `app/lavora-con-noi/page.tsx:28-50`, `lib/fattorini-di-persona.ts:23`.
- Passaggi: la scelta del numero di fattorini e il conto del costo per giro → @rider-fleet. Il contratto con l'azienda → @legale-privacy. Il cambio dei testi nel sito → @tech, in un branch, solo dopo la scelta di Nicola.
- Scorecard sui 6 assi (1-5), dichiarata da me: dati 3 · diagnosi 4 · azione 3 · rigore 4 · scrittura 4 · altitudine 3. I due più bassi: dati (niente database, numeri del 9/12) e azione (il pezzo che conta aspetta una scelta).
- Effetto atteso: sul mio numero «1 rider attivo» nessuno, finché non parte la #210. Su CAC e abbandono: evita di spendere tempo su candidati singoli che non possiamo prendere, oggi a costo zero.
