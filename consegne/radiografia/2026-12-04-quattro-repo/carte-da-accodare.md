---
tipo: carte pronte da accodare
data: 2026-12-04 16:50
per: AZIONI-IN-ATTESA.md, accodate il 2026-12-04 17:35 coi numeri dal 297 al 302
radiografia: consegne/radiografia/2026-12-04-quattro-repo
---
# Le domande della radiografia delle quattro repo, pronte per la coda

## In parole semplici
Qui ci sono sei carte con le domande per Nicola nate dalla radiografia del 4 dicembre. Dovevano entrare nella coda delle azioni, ma la coda è piena: 199.825 caratteri su 200.000 che i controlli riescono a leggere. Con le sei carte arrivava a 209.785, e il cancello del lotto diventava rosso su due prove.

## Cosa cambia per te
Le domande sono le stesse: cambia solo il numero. Per esempio, la carta su chi fattura gli abbonamenti di SDG era la #293 e adesso è la #297.

## Cosa devi fare
Niente qui. Alle 17:35 la coda aveva posto, e l'AD le ha accodate coi numeri dal 297 al 302. Le copie qui sotto hanno già i numeri nuovi.

## Cosa non ho verificato
Le copie nella coda hanno qualche frase riscritta per leggerle meglio: fa fede la coda.

---

## Dettagli tecnici

Le 21 carte chiuse che la pulizia non vede sono in M05-002, doppione di AR-895. Le prove che cadevano: `cervello/test/l-archivio-dentro-il-file-che-doveva-alleggerire.test.mjs` (caso 9) e `cervello/test/un-punto-cieco-che-si-scopre-di-rimbalzo.test.mjs` (caso 18). Le carte vanno incollate in cima alla coda, prima della più nuova, nell'ordine qui sotto.

### 🔴 #302 — Dai il sì per scrivere i difetti nuovi nei due registri · ⏳ accodata 2026-12-04 16:25 · @ad

**In parole semplici.** La radiografia delle quattro repo ha trovato 506 difetti. Sono 244 nella macchina, 179 nel codice del sito, 59 in N8N e 24 nel sito di SDG. Niente è ancora scritto nei registri: c'è solo il prospetto di cosa entrerebbe.

**Cosa cambia per te.** Col tuo sì, il cantiere della macchina prende 244 voci nuove, chiude 36 voci non più vere e ne riapre 9 tornate vere. Il registro del sito prende 179 voci nuove. Sedici voci aperte del cantiere sono falle e diventano riservate.

**Cosa devi fare tu.** Scrivere all'AD «ok 302», oppure dire quali parti no. Il registro del sito si scrive solo dopo il controllo finale della parte del sito.

**Cosa non ho verificato.** 71 voci nuove del sito toccano lo stesso file di una voce già aperta: prima di scrivere vanno confrontate a una a una, per non fare doppioni.

Cosa cambia: i difetti trovati oggi diventano lavoro da riparare, con un numero ciascuno.
Se va bene: l'AD scrive i registri con le regole del cantiere, poi lancia il controllo d'integrità e il riassunto del registro del sito una volta sola.

Dettagli: `consegne/radiografia/2026-12-04-quattro-repo/registri-a-vuoto.json`, resoconto `consegne/audit/2026-12-04-radiografia-quattro-repo.md` §7. Le voci nuove partono da AR-1198. La bloccante riservata di M04 è una riapertura.

---

### 🟡 #301 — Dimmi quali flussi di n8n sono accesi e chi vede il foglio Clienti · ⏳ accodata 2026-12-04 16:25 · @ad

**In parole semplici.** Dal codice non si vede quali flussi di n8n girano davvero. Da questo dipende quanto pesano alcuni difetti: per esempio l'avviso degli errori che sparisce quando si ricarica un flusso.

**Cosa cambia per te.** Con la risposta, i 9 gravi di N8N si mettono in ordine giusto.

**Cosa devi fare tu.** Due risposte: quali flussi sono accesi oggi su n8n, e se il foglio Clienti è condiviso con «chiunque abbia il link». Conviene che non lo sia.

**Cosa non ho verificato.** n8n vero e Google Drive: da qui non si vedono.

Cosa cambia: si riparano prima i flussi accesi.
Se va bene: l'AD mette i difetti dei flussi accesi in `LAVORO-APERTO.md`, in cima.

Dettagli: domande di N01 nel referto `consegne/radiografia/2026-12-04-quattro-repo/referti/N01.json`.

---

### 🔴 #300 — Firma i lavori del sito che toccano il database o archiviano pezzi · ⏳ accodata 2026-12-04 16:25 · @ad

**In parole semplici.** Le sessioni che hanno letto il codice del sito «da vero senior» hanno proposto 422 semplificazioni. Quasi tutte si possono fare senza di te. Nove cose invece toccano il database vero o archiviano pezzi del sito, e una riaccende il pagamento con carta: quelle dieci le firmi tu.

**Cosa cambia per te.** Per esempio: le prime 71 migrazioni si possono unire in una base sola. Le sessioni hanno provato che il database ricostruito esce identico.

**Cosa devi fare tu.** Rispondere, anche una alla volta:
1. Le migrazioni 124, 126, 412 e 620 (e la 180, la 363 e la 999zb) sono tutte applicate in produzione? Se sì, si tolgono centinaia di righe di ripieghi fra bonifici, carrello e resi.
2. Lo sconto del ritiro in negozio vale sempre zero: lo togliamo o resta pronto?
3. Due funzioni nuove del database (tutti gli ordini di un carrello in contanti in una volta sola; il turno sugli avvisi di Stripe in un viaggio solo): sono migrazioni, partono solo con la tua firma.
4. Comprimere le prime 71 migrazioni in una base unica, scrivendo una riga nel registro delle migrazioni della produzione prima del rilascio?
5. Storybook non lo costruisce nessuno, pesa il 30% dei pacchetti e porta 8 avvisi di sicurezza: lo archiviamo con le sue 19 storie?
6. Dodici documenti alla radice, cinque in docs, 131 mockup su 149 e 16 MB di foto delle consegne sono storia: li archiviamo fuori dal sito?
7. Il listino degli abbonamenti dell'agenzia vive in quattro posti: lo spostiamo in una casa sola che cambi dal pannello?
8. Dopo la 999zo restano 11 nomi di migrazione: come proseguiamo (per esempio con la data davanti)?
9. Il sito resta solo in italiano? Se sì, i pezzi della traduzione si archiviano.
10. Il pagamento con carta si riaccende solo dopo aver sistemato il suo percorso? Oggi, con la carta, un indirizzo vecchio della rubrica risulta fuori zona. La voce è già aperta nel registro del sito.

**Cosa non ho verificato.** Il database vero: le sessioni hanno ricostruito il database da zero su una copia.

Cosa cambia: il codice del sito si accorcia di migliaia di righe, e le pulizie del database partono.
Se va bene: l'AD mette i lavori firmati nel piano in `consegne/audit/2026-12-04-qualita-codice-mycity.md` e li fa riparare una richiesta alla volta.

Dettagli: domande da Q01 (1-3), Q04 (4-8), Q03b (9), Q02b (10) in `consegne/radiografia/2026-12-04-quattro-repo/referti/`.

---

### 🟡 #299 — Decidi otto cose della macchina che può firmare solo tu · ⏳ accodata 2026-12-04 16:25 · @ad

**In parole semplici.** Tre sessioni diverse hanno trovato lo stesso buco: lo strumento con cui una sessione scrive ai suoi aiutanti non ha nessuna guardia. Il file che lo aggancia lo puoi cambiare solo tu.

**Cosa cambia per te.** Sono decisioni sulla macchina, non sul sito che vende.

**Cosa devi fare tu.** Rispondere:
1. Lo strumento SendMessage: lo agganciamo a un freno in `.claude/settings.json` o lo dichiariamo esente col motivo?
2. Le richieste di unione che toccano solo la memoria (il briefing del giro) le può unire l'AD senza la tua firma? Il giro dice di sì, il manuale e il programma dicono di no.
3. Quale metro risponde a «come sto?» nella Cabina: il voto della salute o il voto pieno, mai misurato?
4. I 3.032 commit del server rimasti in 57 rami non uniti si archiviano o si recuperano?
5. Le regole del ramo principale su GitHub rendono obbligatorio il cancello delle richieste di unione? Da qui non si vede.
6. Per chiudere una voce basta leggere le colonne del database vero: la fa una sessione col permesso di leggerlo?
7. Una voce ha la prova automatica verde ma il difetto c'è ancora: chi assegna i proprietari, e si alza la prova prima del prossimo giro che chiude da solo?
8. Vuoi un inventario «chi girava dove», prima di riparare i guardiani che giravano solo dal server spento?

**Cosa non ho verificato.** Le impostazioni di GitHub e il database vero.

Cosa cambia: la macchina smette di dire verde su controlli che non gira più nessuno.
Se va bene: l'AD apre il lavoro scelto nel cantiere.

Dettagli: M02, M03, N01 (1); M05 (2); M01 (3-6: AR-175, AR-982, AR-518, AR-825, AR-346, AR-801); M01b (7: AR-351); M03 (8).

---

### 🟡 #298 — Rispondi alle domande sulle regole vecchie di soldi e calendario · ⏳ accodata 2026-12-04 16:25 · @ad

**In parole semplici.** In più posti la macchina e il sito dicono ancora regole che hai cambiato. Per esempio, il registro dice ancora che il sito è pronto entro domenica 15 novembre.

**Cosa cambia per te.** Finché non rispondi, i senior lavorano sulla regola vecchia.

**Cosa devi fare tu.** Rispondere, anche poche alla volta:
1. Nel registro dei fatti la linea di ricavo dice ancora il canone mensile del venditore di prima. Vale quella o i tre abbonamenti di oggi?
2. Gli euro in più della consegna veloce e della spesa sotto i 10 euro restano a MyCity o vanno al corriere? Due fatti del registro si contraddicono.
3. Il server dell'AD spento per sempre si paga ancora? Il registro conta 20 euro al mese, e cinque carte chiedono ancora di riaccenderlo.
4. Qual è la data nuova del lancio?
5. Il paletto «nessuna app nuova, si lavora su WhatsApp» in CLAUDE.md è cambiato il 1/11: va corretto anche lui?
6. La regola «la macchina si riaccende quando sono risolti tutti i difetti» vale ancora, col server spento per sempre?
7. Il canone vecchio per i negozi è ancora nel codice, spento: lo togliamo?
8. La pagina «chi siamo» non dice cosa succede quando su MyCity compra un cliente che il negozio aveva già: va precisato?
9. L'aiuto del fattorino promette un WhatsApp dalle 7 alle 23 tutti i giorni: c'è qualcuno che risponde?
10. «Contatta il negozio» dalla scheda prodotto resta la chat del sito o va su WhatsApp, come deciso il 31/10?

**Cosa non ho verificato.** Se qualcuna di queste è già nella card «Fai sistemare quattro righe vecchie del registro» del 3/12: in quel caso basta una risposta sola.

Cosa cambia: il registro dei fatti torna a dire una cosa sola, e i senior la seguono.
Se va bene: l'AD registra le risposte col guardiano dei fatti e riscrive i file vivi che citano la regola vecchia.

Dettagli: M03 (1), M05 (2-6), Q03 (7-9, Q03-051 e Q03-075), G01 (10).

---

### 🔴 #297 — Decidi chi fattura gli abbonamenti di SDG e cosa scrive il suo sito · ⏳ accodata 2026-12-04 16:25 · @ad

**In parole semplici.** Il sito di SDG non può andare online davvero così. Non dice chi è l'azienda, non ha un'email e non ha l'informativa privacy. Sono tre dei sette bloccanti trovati oggi.

**Cosa cambia per te.** Diventano veri il giorno che si accende l'email del modulo. Oggi il sito è solo su un indirizzo di prova, col modulo spento.

**Cosa devi fare tu.** Rispondere a quattro domande:
1. Chi vende gli abbonamenti e fa la fattura: MyCity con la tua partita IVA, o una SDG con una partita IVA sua? Servono nome legale, sede e numero.
2. Il commercialista ha confermato il regime IVA? I 100 euro del Base sono il prezzo finale o più IVA?
3. Le righe delle fasce (visita nel locale ogni mese, referente, risposta in 4 ore) sono confermate? Chi le fa?
4. Le bozze dei tre abbonamenti dicono al titolare «solo canone» e mettono la vetrina su MyCity dentro il canone. Il registro dice che MyCity è una scelta a parte, col 10% sul venduto. La frase viene dal sito: quale testo vuoi?

**Cosa non ho verificato.** Niente di legale: le risposte sono tue e del commercialista.

Cosa cambia: il sito di SDG potrà dire chi vende, a quale prezzo e cosa fa coi dati.
Se va bene: l'AD prepara i testi del sito e delle bozze, e li porta in anteprima prima di accendere l'email.

Dettagli: G01-001, G01-002, G01-003, G01-004, N01-003, G01-025 nei referti G01 e N01; card #269.

---

