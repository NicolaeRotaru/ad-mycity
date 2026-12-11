---
tipo: coda-azioni
fonte: senior dell'AD
---

# ⏳ AZIONI IN ATTESA — pronte a partire, aspettano il via di Nicola

> 🧹 **Housekeeping 2026-12-11 10:23** — Automatico: **103 aperte · 184 chiuse in archivio**.
>
> *Nota AD 11:15: questo banner era ripetuto 4 volte identiche, residuo di un giro interrotto. Unificato in uno solo.*

> Qui i senior accodano le azioni **🟡/🔴 già PRONTE** (testo esatto, destinatario, importo, canale).
> Le **🟢** non passano di qui: i senior le fanno e basta.
> Nicola dà l'ok → l'azione passa a ✅ FATTO e parte (via i canali del marketplace o a mano).

## Come approvare
Ogni card ha un **numero fisso**, scritto prima del titolo (es. `#41`). Il numero non cambia mai. Una card nuova prende il numero successivo al più alto mai usato, contando anche le card chiuse dell'archivio.
Per dare il via scrivi all'AD: **«ok 41»** (o «ok a tutte le 🟡»). L'AD esegue, segna FATTO qui e lascia la traccia in [[DECISIONI]].
Le card più nuove stanno in alto. Ogni card porta la data di nascita accanto al titolo.

<!-- write-vs-edit-settings-local -->

---

<!-- trigger-esterno-anti-churn -->


<!-- pausa-scaduta-risveglio -->

<!-- radiografia-totale-sito-3-9 -->

<!-- fasce-nuove-della-cassa -->


<!-- sensore-cieco:sito_uptime -->

### 🔴 #371 — Controlla se il sito dei negozi risponde: il controllo è fermo dal 16/11 · ⏳ accodata 2026-12-11 11:13

**Numero cambiato l'11/12 alle 20:43:** nella richiesta dei difetti della macchina questa card era la #340. Quel numero era già della card di Search Console, accodata alle 10:28: questa prende il primo numero libero.

**Cosa cambia:** il controllo `sito_uptime` guarda se il sito dei negozi risponde. Ha ricevuto un errore per 219 giri di fila: HTTP 503 su https://mycity-marketplace.com, dopo 3 tentativi. L'ultima volta che ha risposto bene è stata il 2026-07-30 08:20. L'ultima misura è del 2026-11-16 01:35: da allora nessuno l'ha rifatta, quindi oggi potrebbe anche essere tornato a posto. Finché è così, chi segue un link verso quel servizio trova un errore, e nessun guardiano te lo stava dicendo.

**Se va bene:** controlla tu con un clic (per il sito: apri mycity-marketplace.com dal telefono). Se funziona, dimmelo e rimetto in moto il controllo; se non funziona, il senior devops-sre cerca la causa e ti porta la riparazione da firmare.

**Nota tecnica:** difetto AR-588. Questa card la scrive `node cervello/sensori-spenti-check.mjs --accoda`. Lo fa quando un sensore è cieco da almeno 10 giri e nessuna card lo nomina. Il dato viene da `MyCity-Vault/90-Memoria-AI/auto-coscienza/sensori-cecita.json`. Non si ripete: la marca in testa alla card dice che il guasto ha già un padrone.
- **Colore:** 🔴 (un servizio che deve incassare non risponde)
- **Reparto:** devops-sre
- **Origine:** `{origine:sensori-spenti-check, difetti:AR-588}`

---

### 🟡 #370 — Fai bloccare il ritiro degli ordini di cibo fresco rimasti pronti da settimane · ⏳ accodata 2026-12-11 17:27 · @food-safety

L'audit del 9/12 ha contato 2 ordini di Pane Quotidiano segnati «pronti» e mai ritirati: uno dal 13/11 e uno dal 23/11. Il sito non ha nessun limite di tempo fra «pronto» e ritiro: il giorno in cui un fattorino viene approvato, potrebbe consegnare pane di un mese.
- La regola: prodotti da frigo al massimo 2 ore. Pane, verdura e dolci entro la chiusura dello stesso giorno. Dispensa senza limite nuovo. Oltre la soglia l'ordine sparisce dalla bacheca dei fattorini e arriva a te.
- Per i 2 ordini vecchi decidi tu se annullarli: sono in contanti, quindi nessun rimborso. È la stessa domanda della card #259.
- Dettagli: `app/api/cron/expire-stale-orders/route.ts:207` (guarda solo NEW), `app/api/cron/operational-alerts/route.ts:365-386`, `lib/ordini/recesso-per-categoria.ts:18-25`. File `consegne/food-safety/2026-12-11-primo-lavoro-trovato.md`.
- **Cosa cambia:** nessun cliente riceve pane o fresco preparato settimane prima.
- **Se va bene:** il reparto tecnico scrive la regola in un ramo, il collaudo la prova, tu unisci.

---

### 🔴 #369 — Decidi che nessun fattorino esterno si approva prima di sapere come pagarlo e assicurarlo · ⏳ accodata 2026-12-11 17:27 · @consulente-lavoro · @avvocato-lavoro · @medico-competente · @capacity-planning

Sei senior, ognuno dal suo campo, sono arrivati allo stesso punto. Oggi i fattorini approvati sono 0 su 1 iscritto (dato del 16/11). Il sito però paga il fattorino 3 euro a consegna, lo segue col GPS ogni 30 secondi e lo fa votare dai clienti. Per un fattorino autonomo esterno la paga a consegna è vietata, e GPS più voti lo fanno sembrare un dipendente. Il 28/11 hai scelto: niente dipendenti, consegne a un'azienda partner. La pagina d'aiuto promette anche «senza INAIL non si consegna», ma l'approvazione non lo controlla.
- La decisione: il primo fattorino esterno arriva solo tramite un'azienda partner; prima di approvare chiunque servono documento dei rischi, INAIL e il parere di un consulente del lavoro abilitato.
- A Natale le consegne restano tue (con INAIL) o il ritiro in negozio, che è già acceso. Le card #210 e #259 restano quelle per sbloccare te come fattorino e l'ordine fermo dal 13/11.
- Dettagli: `lib/constants.ts:110`, `lib/stripe/payout.ts:243`, `app/rider/orders/[id]/page.tsx:316-328`, `app/rider/help/page.tsx:86`, `lib/admin/regole-approvazione.ts:37-70`; art. 47-quater e 47-septies D.Lgs. 81/2015; i file di oggi in `consegne/consulente-lavoro/`, `consegne/avvocato-lavoro/`, `consegne/medico-competente/`, `consegne/capacity-planning/`.
- **Cosa cambia:** nessuno viene approvato come fattorino con un contratto che la legge vieta, e MyCity non rischia una causa di lavoro alla prima consegna esterna.
- **Se va bene:** il reparto tecnico aggiorna in un ramo le pagine «fattorini» e «lavora con noi». Il consulente-lavoro prepara la scheda per il contratto col partner entro il 18/12.

---

### 🟡 #368 — Fai togliere il limite di un pezzo al pane, così non risulta esaurito dopo il primo ordine · ⏳ accodata 2026-12-11 17:27 · @demand-forecasting

Ogni prodotto nuovo nasce con 1 pezzo disponibile, se il negoziante non spunta «illimitata». Ogni ordine scala il conto e, arrivato a 0, il sito rifiuta l'ordine e mostra «esaurito». Nessuno rimette il pezzo il giorno dopo. Per un forno vuol dire: il primo pane venduto chiude la vetrina di quel pane. Che oggi i prodotti di Pane Quotidiano risultino esauriti è un'ipotesi da controllare con una lettura del database.
- Due passi. Primo: il reparto tecnico fa nascere «illimitati» i prodotti freschi, in un ramo con collaudo. Secondo, rosso, solo col tuo via: chiedere al fornaio se mettere «disponibilità illimitata» sul suo pane.
- Dettagli: `components/seller/ProductForm.tsx:330`, `lib/products/draftFromVision.ts:205`, `migrations/062_atomic_stock_reservation.sql:38-42`, `components/ProductCard.tsx:142`. SELECT in `consegne/demand-forecasting/2026-12-11-primo-lavoro-trovato.md`.
- **Cosa cambia:** il pane di Pane Quotidiano resta ordinabile anche dopo il primo ordine del giorno.
- **Se va bene:** dopo l'unione, i negozi nuovi di cibo fresco non incontrano più il problema; per il fornaio serve solo il suo sì.

---

### 🟡 #367 — Fai riparare il bollino DOP che il sito accende anche sui prodotti che non lo sono · ⏳ accodata 2026-12-11 17:27 · @authentication-prodotti · @brand-protection

Il sito mette da solo il bollino «DOP», «DOC» o «IGP» se trova la sigla nel nome o nella descrizione, senza leggere la frase. Due senior hanno rifatto la regola e l'hanno provata su 4 frasi: 3 bollini sbagliati su 4. «Coppa stagionata (non DOP)» riceve il bollino DOP. Così è MyCity a dichiarare un marchio protetto che il negozio non ha dichiarato.
- La riparazione: il bollino si accende solo dal nome e dalle parole chiave, mai dalla descrizione, e salta la sigla se prima c'è «non», «senza», «tipo», «come». Con 4 prove nuove.
- Dettagli: `lib/products/qualityMarks.ts` righe 82-90, uso in `app/product/[id]/page.tsx:1100`; testo della riparazione in `consegne/authentication-prodotti/2026-12-11-primo-lavoro-trovato.md` e `consegne/brand-protection/2026-12-11-primo-lavoro-trovato.md`.
- **Cosa cambia:** nessuna scheda mostra più un DOP falso; prima della prima salumeria su MyCity il rischio di una contestazione di un Consorzio sparisce.
- **Se va bene:** il reparto tecnico apre il ramo, il collaudo lo prova, tu unisci; poi si conta quante schede vere avevano il bollino sbagliato.

---

<!-- prima-caccia-senior-mai-usati-2026-12-11 -->

### 🔴 #366 — Controlla a mano il bonifico di lunedì 14/12 al fornaio: il sito toglie ancora il 10% · ⏳ accodata 2026-12-11 17:27 · @consulente-bancario

Da stanotte alle 00:10 vale la strada B: la merce va intera al negozio, la commissione è sospesa. La pagina dell'admin che dice quanto versare al negozio toglie però ancora il 10% sui ritiri. Esempio, da verificare nel database: un ordine da 18 euro di merce darebbe 16,20 euro al fornaio invece di 18.
- Prima del bonifico di lunedì 14/12: confronta la cifra della pagina con il totale della merce. Se è più bassa, versa il totale della merce.
- Poi il reparto tecnico mette a zero il 10% nel sito, in un ramo, senza aspettare l'accensione della carta. È legata alla card «Scegli come arrivano al negozio i soldi dei contanti quando accendiamo la carta».
- Dettagli: `app/admin/payouts/page.tsx` righe 156 e 196-213 (`application_fee_cents`), fatto `pricing.commissione`. La SELECT di verifica è in `consegne/consulente-bancario/2026-12-11-primo-lavoro-trovato.md`.
- **Cosa cambia:** il fornaio riceve lunedì il 100% della merce venduta, come promesso con la strada B, e non il 90%.
- **Se va bene:** il reparto tecnico toglie il 10% dal calcolo in un ramo, il collaudo lo prova, e dal bonifico dopo non serve più il controllo a mano.

---

### 🔴 #365 — Decidi come trattiamo i dati delle attività che gli agenti vanno a trovare · ⏳ accodata 2026-12-11 17:18 · @dpo

La pagina privacy del sito ha una parte nuova. Dice alle attività mai iscritte da dove prendiamo i loro dati: la mappa libera OpenStreetMap. E dice chi li vede: gli agenti sul telefono, l'amministratore, tre fornitori tecnici. Per essere vera fino in fondo servono tre tue decisioni e un controllo prima delle telefonate.
- **Avvisarle una per una: il dpo raccomanda di no.** Sono 671, e 582 non hanno nemmeno un telefono. Basta la pagina pubblica più una frase detta a voce dall'agente al primo contatto (testo pronto nella consegna).
- **Per quanto teniamo le attività uscite dalla lista: il dpo propone 12 mesi, poi si cancellano.** Oggi non si cancella niente e la pagina lo dice. Dopo il tuo sì serve una piccola modifica tecnica.
- **Una lettera di riservatezza firmata dai 4 agenti attivi.** La pagina dice che sono «tenuti alla riservatezza»: senza lettera è vero a metà. Si manda solo col tuo via.
- **Il controllo del Registro pubblico delle opposizioni prima di chiamare gli 89 numeri presi dalla mappa.** Telefonare per proporre il servizio è pubblicità con operatore. Il dpo chiede il parere di legale-privacy prima di partire.

**Collegata alla #346, alla #359 e alla #360.** Una risposta sola le chiude tutte: i dettagli sono nella card #346.

Cosa cambia: una ditta individuale che riceve la telefonata di un agente trova online chi l'ha cercata e come dire di no. Così evitiamo che quella telefonata diventi un reclamo al Garante.
Se va bene: il dpo scrive la frase finale per gli agenti e la lettera da firmare, e tech mette la cancellazione dopo 12 mesi nella pulizia notturna del sito.

Dettagli: consegna `consegne/dpo/2026-12-11-informativa-fila-attivita.md`. Sezione 10 di `app/privacy/page.tsx` nella richiesta di unione NicolaeRotaru/mycity#447. Tabella `clienti_da_visitare` letta l'11/12 alle 17:12 (671 righe, 89 telefoni). Lavoro t-acb868: chiuso. Lavoro t-fbf8f2: registro dei trattamenti, preso dal dpo entro il 15/1/2027. Da verificare anche chi ospita n8n (il server di n8n risponde da sliplane.app) e se la lista che arriva su Telegram contiene telefoni: oggi la pagina non nomina né l'uno né l'altro.

---

### 🟡 #364 — Fai scrivere il contratto per i dati che trattiamo per conto dei negozi · ⏳ accodata 2026-12-11 17:20 · @dpo

Su due cose MyCity lavora per conto dei negozi: le note del negozio sui suoi clienti, e i siti e le schede delle attività clienti dei servizi. La legge chiede un contratto scritto fra i due (art. 28 del GDPR). Oggi non c'è.

Cosa cambia: è scritto chi risponde dei dati dei clienti di un negozio, e cosa MyCity può farne.
Se va bene: il legale aggiunge un capitolo ai Termini dei negozi e al contratto dei servizi. Ogni cambio dei Termini va nella lista della prossima versione, così gli iscritti riaccettano una volta sola.

Dettagli: registro, parte B, in `consegne/legale/2026-12-11-registro-trattamenti.md`. Oggi 0 note sui clienti e 12 schede di attività (database, 11/12 17:15).

---

### 🟡 #363 — Raccogli i contratti privacy degli altri 10 fornitori del sito · ⏳ accodata 2026-12-11 17:20 · @dpo

Il sito passa dati a 10 fornitori: Supabase, Stripe, Resend, Cloudflare, Anthropic, Vercel, Upstash, PostHog, Sentry e Google. Per nessuno sappiamo se il contratto privacy è accettato. In un controllo del Garante è il secondo documento che chiedono, dopo il registro.

Cosa cambia: il registro passa da «da confermare» a «firmato sì o no» per ogni fornitore.
Se va bene: il dpo scarica i contratti pubblici e ti segna solo quelli che chiedono un tuo clic nel pannello del fornitore.

Dettagli: registro, parte C buco 4, in `consegne/legale/2026-12-11-registro-trattamenti.md`.

---

### 🟡 #362 — Leggi la regione del server n8n e accetta il contratto privacy di Sliplane · ⏳ accodata 2026-12-11 17:20 · @dpo

Sliplane può tenere il server in Germania, in Finlandia, negli Stati Uniti o a Singapore: lo sceglie chi lo crea. Il nostro non è scritto da nessuna parte. Il contratto privacy di Sliplane (DPA, cioè l'impegno del fornitore a proteggere i dati) non parte da solo: si accetta con un clic nel loro pannello. Lo puoi fare solo tu.

Cosa cambia: sappiamo se i dati delle attività restano in Europa, e il fornitore è vincolato per contratto.
Se va bene: mi scrivi la regione; il dpo aggiorna il registro e passa la riga al legale per la card #361.

Dettagli: parere di @builder-automazioni dell'11/12 17:20, da ricerca web in sintesi (sliplane.io bloccato dalla rete della sessione): Sliplane GmbH, Berlino; regioni UE su Hetzner, backup a Francoforte. Da confermare sulla pagina vera.

---

### 🔴 #361 — Aggiungi n8n e Sliplane tra i fornitori scritti nell'informativa privacy · ⏳ accodata 2026-12-11 17:20 · @dpo

Il servizio di automazioni n8n, ospitato da Sliplane, riceve i dati delle attività clienti dei servizi per la loro pagella. La pagina privacy del sito elenca i fornitori, ma n8n e Sliplane non ci sono: 0 volte su 511 righe.

Cosa cambia: chi legge l'informativa sa che i dati delle attività passano anche da n8n, e in quale paese.
Se va bene: dopo la card #362 si sa il paese del server; il legale scrive la riga e il reparto tecnico la mette in un ramo del sito, che pubblichi tu.

Dettagli: `app/privacy/page.tsx` righe 306-345 (fornitori) e `lib/agenzia/abbonamento-attivo-n8n.ts:18-36`. Registro, scheda 8, in `consegne/legale/2026-12-11-registro-trattamenti.md`.

---

### 🔴 #360 — Decidi con l'avvocato come avvisare le 671 attività da visitare entro il 1° gennaio · ⏳ accodata 2026-12-11 17:20 · @dpo

Dal 1/12 il sito tiene 671 attività di Piacenza prese da OpenStreetMap: nome, indirizzo, sito e, per 89 su 671, il telefono. Per una ditta individuale il nome è quello del titolare, quindi è un dato personale. La legge chiede di avvisarle al primo contatto, e comunque entro un mese: circa il 1/1/2027. Con 5 agenti non si visitano tutte in tempo. Il parere della squadra: lettera per posta con la sola informativa, oppure togliere il nome della persona finché non c'è la visita. Fino ad allora niente email, SMS, WhatsApp o telefonate a freddo, nemmeno per prenotare la visita.

**Va decisa con la #346, la #359 e la #365.** Nella card #346 trovi su cosa non sono d'accordo.

Cosa cambia: le 671 attività vengono avvisate in regola prima del 1° gennaio, e chi non diventa cliente viene cancellato dopo un tempo scritto (proposta: 6 mesi se mai visitata, 12 mesi dalla visita, subito per chi dice no).
Se va bene: l'avvocato sceglie fra lettera e nome tolto e valida test, testo e tempi; il reparto tecnico scrive la cancellazione automatica in un ramo del sito.

Dettagli: registro dei trattamenti, scheda 7, in `consegne/legale/2026-12-11-registro-trattamenti.md`. Tabella `clienti_da_visitare` (migrazione 999i), nessuna colonna di scadenza. Lavori aperti collegati del dpo: t-95d18b e t-acb868. Pareri: @legale-privacy (WP260, art. 14.3, art. 130 Codice privacy) dell'11/12 17:20. Il parere è una bozza della squadra: lo valida un avvocato abilitato.

---

### 🔴 #359 — Firma le regole per chiamare e visitare le attività prese dalla mappa · ⏳ accodata 2026-12-11 17:20 · @dpo

Gli agenti hanno in mano 671 attività prese da OpenStreetMap, con un pulsante «Chiama» su 89 numeri. Molte sono ditte individuali, cioè persone: per la legge sulla privacy servono un motivo scritto per tenerle e un avviso che dica da dove le prendiamo. Oggi non ci sono né l'uno né l'altro. Il dpo li ha scritti; tu firmi cosa adottare.
- Il motivo legale (il bilanciamento del legittimo interesse) diventa un documento di MyCity.
- I campi si stringono: i 14 cellulari restano nascosti finché non sono controllati, e il dossier scritto dall'AI parla solo del negozio, mai della persona.
- I dati si tengono per un tempo diverso a seconda dello stato. «Archiviare» qui vuol dire tenere solo il codice della mappa e lo stato: la regola «non si cancella niente» cede alla legge sulla privacy.
- Le telefonate: si chiama solo un numero che è anche negli elenchi pubblici e non è iscritto al Registro delle opposizioni, controllato quel mese. Oggi nessuno degli 89 numeri è controllato: fino ad allora solo visite di persona.
- Decidi tu se pagare la consultazione del Registro delle opposizioni o restare solo sulle visite. Il dpo consiglia le sole visite finché un legale non scioglie il dubbio sui numeri presi dalla mappa.
- L'avviso pubblico va sulla pagina privacy entro il 28/12/2026, un mese dall'accensione della fila (28/11 alle 02:00). Prima vanno completati i dati veri del titolare: è la card #165.
- I 4 agenti attivi ricevono lo script di 6 righe, il biglietto con il diritto di opporsi e 11 istruzioni scritte da firmare.
- Un avvocato o un DPO abilitato rilegge tutto prima della pubblicazione: il testo è un parere tecnico in bozza.

**Da decidere insieme alla #346, alla #360 e alla #365.** Il perché è scritto nella card #346.

Cosa cambia: le 671 attività della fila degli agenti hanno una base legale scritta e, entro il 28/12, un avviso pubblico. Una telefonata a freddo parte solo verso un numero controllato; chi dice «non chiamatemi più» non viene più cercato.
Se va bene: il tecnico aggiunge alla fila lo stato «opposta», che non torna mai in fila, e spegne «Chiama» sui numeri non controllati. Poi si pubblica la sezione privacy e gli agenti ricevono script e istruzioni.

Dettagli: tutti i testi in `consegne/dpo/2026-12-11-attivita-openstreetmap-base-giuridica-informativa.md` (bilanciamento sezione 3, telefonate sezione 4, informativa breve 5a e completa 5b, scheda del registro dei trattamenti sezione 6, istruzioni agenti sezione 7). Tabella `public.clienti_da_visitare` (migrazione `999i`), pagina `app/privacy/page.tsx`, pagina agenti `app/agente/clienti/page.tsx`. Le due modifiche al sito sono da fare in un ramo di mycity e unire con la tua firma. Lavori trovati: t-95d18b chiuso, t-acb868 chiuso (manca la pubblicazione), t-fbf8f2 preso entro 2027-01-15.

---

### 🔴 #358 — Firma una volta le due mail che chiedono un gesto a tre alimentari iscritti · ⏳ accodata 2026-12-11 17:12 · @negoziatore

Hai chiesto di conquistare i negozi «senza che io e nessuno debba fare niente». Questa è la firma che toglie il lavoro a te e agli agenti: dopo, i negozi li chiama il sito con una mail. Il titolare fa un gesto dal telefono, nessuno va in negozio.
- **Mail A, solo a Frolla Couture:** fotografare i 5 dolci che vende di più e caricarli in «Manda le foto». La pagina per lei si apre già: è in verifica e ha mandato la richiesta il 3/12.
- **Mail B, a Torrefazione Pelizzeni e a La forneria:** aprire il link del proprio preventivo e toccare «Confermo». Poi il sito chiede partita IVA e dati di chi firma.
- **Canale:** solo email dal sito, all'indirizzo con cui il negozio si è iscritto. Una mail, più un solo promemoria dopo 7 giorni a chi non ha fatto il gesto.
- **Scadenza della firma:** 31/12/2026 alle 23:59.
- **Testi:** quelli della consegna, sezione 2, parola per parola.

Cosa NON autorizza: scrivere ad altri negozi. Restano fuori Te La Do Io La Merenda, il profilo doppione e Pane Quotidiano. Non autorizza nemmeno a cambiare i testi, a usare WhatsApp o telefono, a fare sconti o promesse fuori listino. Non autorizza ad approvare un negozio: Frolla resta sulla #320. E non autorizza a mettere online una scheda senza il sì del titolare su prezzo e allergeni e il tuo in Admin.

Cosa cambia: entro un giorno dalla firma 3 alimentari che oggi hanno 0 prodotti ricevono una mail con un solo gesto da fare. Frolla Couture manda le foto, torrefazione e forneria confermano il preventivo. Tu e gli agenti non fate niente; la visita degli agenti della #340 diventa il piano di riserva.
Se va bene: arrivano le foto e la macchina scrive le schede da sola. Il titolare conferma prezzo e allergeni, tu approvi la #320 e le schede in Admin. Venerdì 18/12 la macchina conta chi ha risposto e chi ha prodotti in vetrina.

Dettagli: consegne/vendite/2026-12-11-conquista-da-sola/02-una-firma-sola.md (sezione 2 i testi, sezione 3 la carta, sezione 4 la decisione su bdc183ed). Negozi della mail A: f84ba26a. Negozi della mail B: 88469da0 e 3fbd9e3c. Esclusi tre negozi. bdc183ed ha una decisione a parte. 31bb7d25 è il probabile doppione della torrefazione, da archiviare e mai eliminare. c0b240c0 è in attesa concordata fino all'1/1/2027. Controllato nel database alle 17:06 (sola lettura): solo f84ba26a ha approval_requested_at; gli altri hanno il preventivo «aperto». Codice: app/seller/layout.tsx:294 e lib/auth/decisione-portiere.ts:263 (le foto si aprono a chi è in verifica con la richiesta mandata). Il preventivo: app/api/preventivo/[codice]/accetta/route.ts:175. Prima dell'invio: legale-privacy rilegge i testi. Builder-automazioni prepara l'invio e il promemoria dal canale email del sito. Non ho verificato che oggi esista un comando pronto per mandarla. Chi esegue al via: l'AD, dal canale email del marketplace.

---

### 🔴 #357 — Decidi due frasi sulla partita IVA che gli agenti dicono al banco · ⏳ accodata 2026-12-11 14:52 · @gestione-obiezioni

**In parole semplici.** Gli agenti diranno che oggi la percentuale è sospesa finché MyCity non apre la partita IVA. Al banco nasceranno due domande. Serve una risposta tua, uguale per tutti.
Esempio: la titolare di La forneria chiede «ma siete in regola senza partita IVA?». Oggi l'agente improvviserebbe.

**Cosa cambia per te.** Le due frasi entrano nella pagina tascabile degli agenti come obiezione numero 8. La prima domanda tocca la carta #330, quella del commercialista.

**Cosa devi fare tu.** Rispondere in chat alle due domande qui sotto. La frase sulla regola la rilegge il legale prima delle visite.

**Cosa non ho verificato.** Come si muove la legge su un servizio gratuito senza partita IVA: è la domanda della #330, ancora aperta.

Cosa cambia: dal 15 dicembre ogni agente dà la stessa risposta vera alle due domande, invece di improvvisarla.
Se va bene: scrivo le due frasi nella pagina delle obiezioni e, se cambia un fatto, lo registro nel registro dei fatti.

Contenuto (le due domande per Nicola):
1. «Siete in regola senza partita IVA?» Proposta da far rileggere al legale: «Oggi MyCity non le chiede soldi e non trattiene niente sui suoi ordini. Quando cominceremo a incassare, apriremo la partita IVA e glielo diremo per scritto prima.» Va bene, e promettiamo l'avviso scritto prima che il 10% riparta?
2. Il registro dice che chi prende l'abbonamento oggi lo usa senza pagare, finché non c'è la partita IVA. Il primo mese gratis conta da oggi o dal giorno della partita IVA?

Dettagli: fogli `03-conto-della-bottega.md` e `04-obiezioni-di-dicembre.md` in `consegne/vendite/2026-12-11-conquista-negozi/`. Registro: `pricing.commissione`, `sdg.pagamento`, `fiscale.partita-iva`. Carta collegata: #330.

---

### 🔴 #356 — Manda agli agenti il ripasso dei quattro alimentari prima di Natale · ⏳ accodata 2026-12-11 14:52 · @negoziatore

**In parole semplici.** Quattro negozi di alimentari hanno già sentito un agente e sono fermi da 8 giorni con 0 prodotti. Uno ha già detto sì. Il messaggio dà a ogni agente un giorno, un negozio e un passo piccolo da chiedere.
Esempio: martedì 15 dicembre l'agente ripassa da Frolla Couture e mette online i 5 dolci che vende di più, con la foto. Prezzo e allergeni li conferma la titolare.

**Cosa cambia per te.** Prende il posto della scadenza del 12/12 della carta #321, che resta valida per gli altri preventivi. Prima va approvata Frolla Couture (carta #320).

**Cosa devi fare tu.** Scrivere «ok 356» e mandare il messaggio nel vostro canale con gli agenti. Insieme allega la pagina tascabile delle obiezioni e le frasi del Natale.

**Cosa non ho verificato.** Se la visita del 5/12 a Frolla Couture c'è stata. Se Te La Do Io La Merenda vende cibo da negozio: una scheda web vecchia la dice pizzeria da asporto.

Cosa cambia: fra martedì 15 e giovedì 17 dicembre quattro negozi ricevono un ripasso di 10 minuti, con una richiesta piccola ciascuno. Sono Frolla Couture, Torrefazione Pelizzeni, La forneria e Te La Do Io La Merenda.
Se va bene: venerdì 18 dicembre conto preventivi accettati e negozi con prodotti online. Tu archivi a mano il profilo doppione della torrefazione che il titolare non usa, mai eliminarlo.

Contenuto (testo che Nicola manda agli agenti):
> Ciao, prima di Natale quattro negozi di alimentari aspettano un vostro ripasso di 10 minuti. Frolla Couture, martedì 15, se è già approvata: 5 dolci con la foto, prezzo e allergeni li conferma la titolare. Torrefazione Pelizzeni, martedì 15: preventivo accettato dal suo telefono al banco; chiedete con quale profilo entra, ne risultano due. La forneria, mercoledì 16: preventivo accettato al banco, poi 5 prodotti con la foto. Te La Do Io La Merenda, giovedì 17: una domanda sola, cosa vende da portare via.
> Cosa offrite, e nient'altro: stare su MyCity non si paga. Oggi il bonifico arriva senza trattenute, perché la percentuale è sospesa finché MyCity non apre la partita IVA. Poi la percentuale riparte. Il cliente ritira in bottega senza spese. Niente sconti, prenotazioni o caparre: se le chiedono, rispondete «lo chiedo». L'ora la sceglie il titolare. Vi allego la pagina con le risposte alle obiezioni e le frasi per mestiere. Scrivetemi l'esito la sera stessa.

Dettagli: `consegne/vendite/2026-12-11-conquista-negozi/` (01 chiusura, 02 Natale, 04 obiezioni). Id: Frolla Couture `f84ba26a`, Torrefazione Pelizzeni `88469da0`, doppione probabile `31bb7d25`, La forneria `3fbd9e3c`, Te La Do Io La Merenda `bdc183ed`. Database letto l'11/12 14:35-14:44: preventivi aperti 10, gli stessi del 4/12.

---

### 🔴 #355 — Dimmi quanto costa una visita di SDG, poi decidi se la versione gratis tiene una visita al mese · ⏳ accodata 2026-12-11 14:35 · @controllo-gestione

Il conto del milione regge o crolla su un numero che non abbiamo: quanto costa a MyCity una visita di SDG sul posto. Con 900 abbonati e un'attività gratis per ogni abbonato, le visite sono circa 32.400 l'anno.
- A 20 euro a visita il milione lascia circa 123.000 euro prima delle tasse.
- A 35 euro a visita si perdono circa 363.000 euro.
- Sopra circa 24 euro a visita non si sta in piedi. Senza la visita mensile della versione gratis il limite sale a circa 36 euro.
La riga di costo più grande è la versione gratis con una visita al mese per sempre: ogni attività che non si abbona costa una visita al mese senza un euro di ricavo.
- Primo passo, tuo: dire come è pagata SDG (a visita, a ora o a mese) e quanto. Senza questo il conto resta un'ipotesi.
- Secondo passo, dopo la misura: scegliere se la versione gratis tiene la visita al mese, la tiene solo per i primi mesi, o la sostituisce con le foto mandate dal negoziante.
Cambiare la versione gratis cambia il listino firmato il 06/12: per questo è rosso e lo decidi tu.

Cosa cambia: sappiamo se ogni abbonato da 100 euro al mese porta un guadagno o una perdita, prima di cercarne altri cento.
Se va bene: controllo-gestione rifà il conto con il costo vero entro il 15/01/2027 e prepara la proposta sulla versione gratis da firmare.

Dettagli: conto completo in `consegne/controllo-gestione/2026-12-11-un-milione-e-autonomia.md`, sezione 2. Fatti del registro: `pricing.abbonamento`, `sdg.abbonamenti`. Non è un doppione: #330 e #297 riguardano partita IVA e fatturazione, non il costo della visita. Nessun messaggio a negozi o a SDG parte da questa card.

---

### 🔴 #354 — Chiedi al fornaio se pudding, hummus e pesto vanno in frigo, e segnali come freschi · ⏳ accodata 2026-12-11 12:40 · @seo

Da oggi la scheda di ogni prodotto dice a Google se si può restituire. Lo decide la stessa regola della pagina: spunta «non si restituisce», categoria di freschi o conservazione «Frigorifero». I due kefir di Pane Quotidiano sono già esclusi, perché hanno «Frigorifero». Gli altri tre prodotti no: pudding alla vaniglia, hummus e pesto stanno nella categoria generica «Alimentari», senza conservazione. Quindi direbbero a Google «reso entro 14 giorni». Se vanno in frigo, è falso: il sito scrive che i freschi sono esclusi.
- Che vadano in frigo è un'ipotesi: lo sa solo il fornaio. Il pesto in vasetto potrebbe anche essere da dispensa.
- Va chiesto insieme alle correzioni della #337: stesso messaggio, stessa visita. Non è una seconda richiesta.
- Testo da mandare (WhatsApp, dopo il tuo sì): «Ciao! Il pudding alla vaniglia, l'hummus e il pesto vanno tenuti in frigo? Se sì, nella pagina di modifica del prodotto scegli "Frigorifero" alla voce Conservazione (o la sottocategoria giusta): così il sito sa che non hanno i 14 giorni di recesso, come dice la legge per i freschi.»
- Nessuna scrittura nel database da parte nostra: la modifica la fa il negozio, o tu con lui.

Cosa cambia: la scheda dell'hummus da 2,95 € smette di promettere a Google un reso che il negozio per legge non deve dare.
Se va bene: le cinque schede alimentari dicono a Google la stessa cosa della pagina Resi.

Dettagli: letto dal database alle 12:3x dell'11/12: 8 prodotti in vendita, 3 servizi e 5 alimenti. Kefir 418b20af… e 90386a8f… hanno `conservazione: Frigorifero`; pudding e6ba0473…, hummus faa5f3ac…, pesto 034d599d… stanno sulla radice `alimentari`, senza conservazione e con `non_recedibile = false`. Regola: `lib/ordini/recesso-per-categoria.ts`. Lavoro t-dae794, consegna `consegne/seo/2026-12-11-spedizione-e-resi-etichetta-prodotto.md`.

---

### 🔴 #353 — Metti su Vercel la chiave che fa avvisare Bing delle pagine nuove · ⏳ accodata 2026-12-11 12:24 · @seo

Oggi Bing scopre un prodotto nuovo di MyCity solo quando ripassa la mappa del sito, e la mappa non dice quando una pagina è cambiata. Il codice che avvisa Bing appena nasce una pagina è pronto nella richiesta mycity#442, in bozza. Per accenderlo servono due cose, in quest'ordine.
- Primo: guarda che i controlli di GitHub sulla mycity#442 siano verdi. Le prove non hanno potuto girare nella sessione che l'ha scritta. Se sono verdi, togli la bozza e unisci. Senza la chiave il codice unito resta spento.
- Secondo: su Vercel, progetto mycity, Settings → Environment Variables, aggiungi `INDEXNOW_KEY`, solo Production. Il valore lo inventi tu: da 8 a 128 caratteri, solo lettere, cifre e trattino. Per esempio un codice lungo generato da un generatore di password, senza simboli. Poi rifai il deploy.
- La chiave non è segreta come una password: la pagina `/indexnow-key.txt` la mostra a tutti apposta. Non va comunque scritta in chat.

Cosa cambia: quando approvi una scheda dalle foto di Pane Quotidiano, l'indirizzo del prodotto parte verso Bing nello stesso minuto, invece di aspettare il suo prossimo passaggio sulla mappa.
Se va bene: apri mycity-marketplace.com/indexnow-key.txt e vedi la chiave. Dopo la prima scheda approvata, in Bing Webmaster Tools alla voce IndexNow trovi l'indirizzo arrivato.

Dettagli: https://github.com/NicolaeRotaru/mycity/pull/442 (ramo `claude/vibrant-planck-u1udnz`). Consegna `consegne/seo/2026-12-11-indexnow-avviso-automatico.md`. Lavoro t-6e2544. Agganci messi: POST `app/api/admin/products`, `app/api/admin/schede-dalle-foto`, `app/api/admin/users/[id]/moderate`. Mancano: il prodotto creato dal negozio nel suo pannello (scrive dal browser, nessuna rotta server), l'import a lotti, il PATCH verso `available`. Numero 348: su main la più alta è 339, e le richieste aperte usano già 340, 346 e 347.

---

### 🟡 #352 — Decidi se tenere in sospeso o archiviare due idee ferme per Pane Quotidiano · ⏳ accodata 2026-12-11 12:22 · @builder-automazioni

Ho smistato un file di mosse che il Pannello non mostrava: 39 voci scritte fra l'1 luglio e il 24 agosto. 36 su 39 erano superate o già passate da te. Restano due idee, mai arrivate su una tua card, tutte e due per Pane Quotidiano:
- A. Il kit per la vetrina: QR in cassa, adesivo sul vetro, sacchetti col marchio. I file sono pronti. Manca il preventivo della tipografia: la spesa la firmi tu, dopo.
- B. Il bollino «Negozio verificato»: cinque criteri scritti a luglio. Sono identità vera, negozio attivo, pagamenti sicuri, consegna provata, regole rispettate. Pane Quotidiano non li passa ancora: oggi alle 12:23 carta e versamenti sono spenti, e gli ordini consegnati sono 0 su 6 (letti dal database).
Tutte e due aspettano la stessa cosa: il primo ordine vero consegnato. «ok 352 A,B» le tiene in sospeso fino a quel giorno. «no 352» le archivia. Si può scegliere una lettera sola.

Cosa cambia: con il sì, il giorno del primo ordine consegnato di Pane Quotidiano ti arrivano subito le card della stampa e del bollino, senza ripartire da zero.
Se va bene: quel giorno chiedo un preventivo a una tipografia di Piacenza e ricontrollo i cinque criteri del bollino sui dati veri.

Dettagli: in `MyCity-Vault/90-Memoria-AI/AZIONI-PRONTE.md` erano A35, il kit. Il bollino era A24 più A39. I rimandi «#38», «#48», «#49», «#51» dentro quei blocchi usano la numerazione di luglio, oggi riusata da altre card. File pronti: `consegne/vendite/2026-07-20-playbook-capillarita.md`, `consegne/trust-safety/2026-07-20-playbook-badge-negozio-verificato.md`. Non ricontrollato oggi: se il sito mostra ancora «Verificato» a tutti i negozi (difetto scritto in A39 a luglio). Ricontrollato dall'AD l'11/12 alle 12:23 sul database del marketplace: `stripe_charges_enabled` e `stripe_payouts_enabled` false, 0 ordini `DELIVERED` su 6 del venditore. Smistamento intero: `consegne/builder-automazioni/2026-12-11-voci-ferme-azioni-pronte.md`.

---

### 🟡 #351 — Correggi il nome del sito in «MyCity Piacenza» in tutte le pagine, in un ramo separato · ⏳ accodata 2026-12-11 12:24 · @seo

Il sito oggi si presenta con due nomi. Il titolo della home dice «MyCity Piacenza», ma il campo «nome del sito» delle anteprime dice «MyCity» da solo in 25 file su 25. Anche 69 titoli di pagina su 82 finiscono con «· MyCity». «MyCity» da solo lo usano almeno 14 servizi diversi, contati con la ricerca web della sessione l'11/12. «Piacenza» è la parola che nessuno di loro ha.
- Esempio: la pagina «Come funziona» diventa «Come funziona · MyCity Piacenza».
- La modifica è scritta e pronta, con una prova che oggi fallisce. Non è stata applicata e non è stata fatta girare.
- Prima di aprire il ramo va sentito chi lavora già sullo stesso codice (due lavori aperti del senior SEO toccano già la mappa del sito e la pagina «Chi siamo»).
- **Attenzione, proposta opposta:** la PR del sito 443, nata alle 12:30, dice a Google il contrario: nome «MyCity», con «MyCity Piacenza» come nome alternativo. Prima di unire una delle due va scelto il nome: o questa card o la 443.

Cosa cambia: Google e i telefoni ricevono un nome solo, «MyCity Piacenza», in ogni pagina. Chi compra non vede differenze nelle pagine: cambiano i titoli nella scheda del browser e i dati che legge Google.
Se va bene: la messa online la firmi tu a parte. Dopo, si chiede a Google di rileggere la home, e dopo 4 settimane si misura la ricerca «mycity piacenza» in Search Console (card #340).

Dettagli: patch e prova in `consegne/seo/2026-12-11-proteggere-nome-mycity-piacenza.md`, sezione «Patch pronta» (lib/site-branding.ts con NOME_DEL_SITO, datiOrganizzazione, datiSitoWeb; app/layout.tsx:140,165,171,175,212-225; app/page.tsx blocco WebSite; 25 siteName; 10 titoli principali; components/Footer.tsx:424; public/manifest.json:2). Prova: tests/unit/il-sito-si-presenta-come-mycity-piacenza.test.ts. Niente SearchAction: corregge la patch 4 del 2026-12-09. Lavoro trovato t-22d950. Lavori aperti che toccano gli stessi file: t-fc50f2 e t-5f6b96. Da decidere prima: NicolaeRotaru/mycity#443 (aperta da un'altra sessione) fa la scelta opposta, nome «MyCity» e nome alternativo «MyCity Piacenza», in lib/seo/nome-del-sito.ts, e tocca gli stessi app/layout.tsx e app/page.tsx. Se vince questa card, la patch si scrive sopra lib/seo/nome-del-sito.ts e non accanto.

---

### 🔴 #350 — Chiedi a Pane Quotidiano l'accesso alla sua scheda Google e la conferma del codice postale · ⏳ accodata 2026-12-11 12:21 · @seo

**In parole semplici.** La scheda Google è il riquadro che compare su Google Maps quando qualcuno cerca un negozio. Quella di Pane Quotidiano non l'ha mai letta nessuno. Il flusso automatico non può: aspetta la tua decisione sui costi di Google (card 265). Il controllo a mano dell'11/12 non è riuscito: questa sessione non può aprire google.com. Nel frattempo è emerso un errore vero: nel marketplace Pane Quotidiano ha il codice postale 29100. Via Calzolai sta nel 29121, come un'altra attività registrata al civico 24.

**Cosa devi fare tu.** Prima, se puoi, due minuti su Google Maps dal telefono: cerca «Pane Quotidiano Via Calzolai Piacenza» e guarda se c'è la scheda, con che nome, indirizzo, categoria e orari. Poi scrivi «ok 350» e il messaggio qui sotto parte al negozio su WhatsApp.

Testo per il negozio (WhatsApp): «Buongiorno! Per aiutarvi a farvi trovare su Google Maps da chi cerca i vostri prodotti in centro, ci servirebbe un'occhiata alla vostra scheda Google. Se ce l'avete già, potete aggiungerci come gestori? Se non ce l'avete, la prepariamo noi e voi la confermate. Non cambiamo niente senza farvi vedere prima l'anteprima. Un'ultima cosa: il vostro codice postale è 29121? Sul nostro sito risulta 29100 e lo vorremmo correggere.»

**Cosa non ho verificato.** Se la scheda esiste: la ricerca web di questa sessione non la trova, ma non è Google. La categoria giusta: i 5 prodotti nel marketplace sono tutti alimentari bio (kefir, hummus, pesto, pudding), quindi «Negozio di alimenti biologici» è un'ipotesi da confermare col negozio.

Cosa cambia: Pane Quotidiano, l'unico negozio vero che vende sul marketplace, ha un indirizzo identico su MyCity e su Google, e possiamo sistemargli categoria, orari di Natale e foto della scheda.
Se va bene: il negozio ci aggiunge come gestori della scheda. L'AD prepara la scheda completa in anteprima e gliela manda da approvare. Il codice postale si corregge nel marketplace dopo il suo sì.

- **Colore:** 🔴. È un messaggio a un negozio reale. La scheda Google vera e il suo indirizzo cambiano solo col suo sì.
- **Reparto:** seo
- **Dettagli tecnici:** negozio `c0b240c0-2a86-4218-9d0f-5154f08ff929`, assente da `analisi_negozi`. Campo `profiles.store_address` = «Via Calzolai, 25, 29100 Piacenza PC» (SELECT dell'AD, 2026-12-11 12:18). Causa del canale Google vuoto: `mycity/lib/agenzia/analisi.ts:63-65`. Non duplica la card 265 (chiavi Google Places e DataForSEO): questa è il lavoro a mano sul solo negozio faro. Consegna: `consegne/seo/2026-12-11-schede-google-controllo-a-mano.md`. Lavoro trovato t-b2a5a7.
- **Riga unica dell'indirizzo, dopo il sì del negozio:** «Via Calzolai, 25 – 29121 Piacenza (PC)», identica su marketplace, pagina MyCity e scheda Google. Il senior SEO l'ha preparata alle 12:25 con le fonti (due botteghe della stessa via, civici 6 e 14, usano 29121): `consegne/seo/2026-12-11-indirizzo-pane-quotidiano.md`. Era una card a parte, unita qui l'11/12 alle 12:55 perché chiedeva la stessa cosa allo stesso negozio.

---

### 🔴 #349 — Decidi se contare le visite del sito senza cookie · ⏳ accodata 2026-12-11 12:10 · @cro

Oggi MyCity non sa quante persone aprono il sito. Il registro delle visite conta solo chi dice sì alle statistiche, e dal 3 dicembre nessuno l'ha detto: 6 no, 0 sì.
La proposta è un contatore che fa +1 per ogni pagina aperta, per giorno. Niente cookie, niente IP, niente codice del visitatore.
Il legale dice che si può fare senza chiedere il consenso, con cinque condizioni, ed è sicuro all'80%. Serve una frase nuova nella cookie policy, da far validare a un legale abilitato.
- «ok 349» vuol dire: cro e tech costruiscono il contatore in una richiesta sul sito, con la sua prova, più la frase per la cookie policy. Niente va online finché non unisci tu.
- «no 349» vuol dire: si resta così, e il numero delle visite resta sconosciuto.

Cosa cambia: dopo una settimana sai quante volte si apre la vetrina di Pane Quotidiano o la pagina di un prodotto, anche da chi rifiuta le statistiche.
Se va bene: con il totale delle visite e gli ordini veri si calcola il tasso di conversione, cioè quanti visitatori su cento comprano. È il numero di cro, oggi impossibile da misurare.

Dettagli: consegna `consegne/cro/2026-12-11-registro-visite.md` (prove, parere del legale con le condizioni). Il codice del filtro consenso: `app/api/track/route.ts:154`, `components/ActivityTracker.tsx:65`. Nessuna modifica al sito in questa corsa.

---

### 🔴 #348 — Decidi se i cinque ordini fermi del fornaio sono prove da annullare · ⏳ accodata 2026-12-11 12:07 · @dispatch

**In parole semplici.** Questa carta serve a chiudere in una volta sola i 5 ordini aperti del fornaio Pane Quotidiano. Sono fermi da 10 a 28 giorni e valgono 72,55 € in contanti, mai incassati. Vengono tutti dallo stesso account cliente, che ha fatto 6 ordini su 6 nella storia del sito. Consegne riuscite: 0. Un ordine è entrato alle 02:23 di notte, un altro è stato accettato alle 02:51. L'unico fattorino iscritto è sospeso. Sono indizi di ordini di prova, non prove: solo tu sai di chi è quell'account. Dati letti dal database l'11/12 alle 12:02. Questa carta sostituisce e assorbe la #259, che copriva solo l'ordine del 13/11.

**Cosa cambia per te.** Una risposta chiude tutti e 5. Attenzione: un annullo non è silenzioso. Per esempio, 5 annulli mandano al fornaio 5 email «ordine annullato», più un avviso nel sito. Anche il cliente riceve 5 email. Il fornaio è un negozio vero.

**Cosa devi fare tu.** Rispondi con una riga: «tutti prova» (la mia raccomandazione), «tutti veri» oppure «misto: veri #…». Se «tutti prova»: avvisi il fornaio a voce, poi nella pagina Ordini dell'amministratore premi «Annulla» su ognuno e confermi. I prodotti tornano in vendita e non si muovono soldi. Se «tutti veri»: dal pannello oggi non si possono segnare consegnati. Il bottone «Chiudi la consegna» compare solo con un fattorino assegnato, quindi si passa dalla carta del giorno della chiave (#210). Lì approvi il fattorino, lui porta gli ordini e i contanti vanno interi al fornaio.

**Cosa non ho verificato.** Non so se le email partono davvero in produzione: dipende dalla chiave del servizio email, che non ho letto. Non ho visto chi c'è dietro l'account. Il sito ha un controllo che annullerebbe da solo gli ordini mai accettati e scaduti, ma oggi è spento apposta, come tutti i lavori a orario del sito. Se lo accendi prima di decidere, i 3 ordini mai accettati si annullano da soli, con le stesse email.

Cosa cambia: i 5 ordini del fornaio, 72,55 € in contanti mai incassati, escono dal sospeso; con «tutti prova» il fornaio e il cliente ricevono 5 email di annullo ciascuno.
Se va bene: annulli i 5 ordini dalla pagina Ordini, gli ordini aperti tornano a 0 e i giri ripartono puliti dal primo ordine vero.

Dettagli: file `consegne/dispatch/2026-12-11-cinque-ordini-aperti.md` · ordini 0d5c8c5c, c04fc6cc, a7a4dab6, 210f7d33, 0c967187 · seller c0b240c0 · user_id 9262fa38 · rotta `app/api/admin/orders/[id]/cancel/route.ts` → `lib/ordini/annulla.ts` · lavori a orario fermi finché `LAVORI_A_ORARIO` non vale `accesi` (`lib/cron/fermo-dei-lavori.ts`) · assorbe #259 · collegate #210, #330 · lavoro t-97e8c3, collegato t-b5a994.

---

### 🟡 #347 — Controlla su Vercel che il sito viva a un indirizzo solo, poi fai mettere nel sito i ritocchi per i motori di ricerca · ⏳ accodata 2026-12-11 12:20 · @seo con @frontend-dev

**In parole semplici.** Otto senior hanno riletto il sito come lo legge un motore di ricerca: Google, Bing e gli assistenti con l'AI. Il sito è già in buono stato: niente stelle finte, prezzi giusti, link veri. Restano ritocchi piccoli. Cinque pagine-raccolta non dichiarano un indirizzo ufficiale: Novità, Promozioni, Tutte le categorie, I più recensiti, Piccoli prezzi. Due hanno lo stesso titolo della home. Preferiti, liste e carrello condiviso sono aperti ai motori. E il codice, se manca una variabile su Vercel, ripiega sul dominio senza «www», mentre il dominio vero è con il «www».

**Cosa cambia per te.** I motori smettono di vedere copie della home e pagine private. Esempio: oggi «Piccoli prezzi» si presenta sui motori col titolo della home; dopo, col suo titolo. Finché non unisci, online resta tutto com'è.

**Cosa devi fare tu.** Due passi. ① Su Vercel, 2 minuti: nelle variabili di Produzione `NEXT_PUBLIC_APP_URL` deve valere `https://www.mycity-marketplace.com`; nei domini, quello senza «www» deve rimandare al «www». Solo tu puoi entrare. ② Scrivi «vai» nella chat dell'Ufficio sulla SEO: una sessione con i pacchetti installati mette i ritocchi in un ramo del sito, fa girare le prove e apre la richiesta di unione. La unisci tu, entro venerdì 18/12, insieme alla 342.

**Cosa non ho verificato.** Nessuna prova è girata: qui i pacchetti del sito non sono installati. Il sito vivo non si apre da questa sessione. Il valore della variabile su Vercel non lo vedo. Il «falso 404» (pagina inesistente che risponde 200) l'ho letto nel codice, non misurato: lo dirà Search Console.

Cosa cambia: cinque pagine del sito smettono di sembrare copie della home ai motori, e le pagine private escono dai risultati.
Se va bene: dopo l'unione, in 2-4 settimane Search Console e Bing Webmaster mostrano meno pagine doppie e meno «falsi 404».

Dettagli: base mycity main 4234c20. ① `lib/env.ts:124` usa `DOMINIO_MYCITY` = `mycity-marketplace.com` senza www (`lib/contatti-pubblici.ts:59`). Il dominio vero è col www (`lib/dominio-unico.ts:5`). Nessun rimando www in `next.config.js`/`vercel.json`. Lo dice consegne/devops-sre/2026-12-11-indirizzo-unico-e-intestazioni.md, con le card rosse su `next.config.js`, non accodate. ② Patch `consegne/frontend/2026-12-11-pagine-inesistenti-e-doppioni.patch` (6 file, +90 −3, `git apply --check` OK alle 12:17, prova vitest non eseguita): usare i testi di `consegne/copy/2026-12-11-titoli-e-descrizioni-pagine-fisse.md` al posto di quelli della patch. Poi, nello stesso ramo, tre cose. Il noindex su /favorites, /lists, /shared-cart e su /search con parametri (frontend §2-4). Le tre etichette di `consegne/seo/2026-12-11-dati-strutturati-e-canonical.md`: briciole delle categorie nel layout del server, stelle del negozio solo se la sezione recensioni è accesa `app/store/[id]/page.tsx:117`, niente `image: []`. Le patch del mattino accessibility e platform-infra, con le correzioni di `consegne/qa/2026-12-11-collaudo-patch-seo.md`: manca la prova che fallisce senza la patch. Il 404 vero (togliere `app/loading.tsx`) è una scelta tua, non entra. Le 7 risposte pronte di `consegne/guide-e-aiuto/2026-12-11-domande-che-la-gente-fa-ai-motori.md` entrano solo dopo la card #325. Il motivo: la frase del prezzo ai negozi dice ancora il 10%. Non tocca `app/sitemap.ts`, `app/robots.ts`, `lib/negozi-di-prova.ts` (sono nella 437).

---

### 🔴 #346 — Fai firmare agli agenti un impegno di riservatezza prima della fila delle attività · ⏳ accodata 2026-12-11 11:25 · @dpo

Ogni agente ha sul telefono la fila dei posti da visitare: 671 attività, di cui 89 col numero di telefono. Molte sono ditte di una persona sola, quindi quel numero è un dato personale del titolare. Oggi l'agente entra spuntando solo condizioni e privacy: nessun foglio gli dice cosa può fare con quei numeri. Il testo dell'impegno è pronto, si legge in un minuto. Prima servono 4 tue risposte, una parola ciascuna: lavorano da soli sotto le tue istruzioni? vuoi una penale? la firma chiude tutte le 6 pagine dell'agente o solo la fila? il telefono si vede solo dopo «Ci vado io»?
- «ok 346» con le 4 risposte: il reparto tecnico costruisce la seconda spunta e la porta chiusa su un ramo di prova del sito. Niente va online.
- La modifica al database (la categoria nuova nel registro dei consensi) la applichi tu, prima del codice. Al contrario la fila si chiude per tutti.
- Prima dell'uso vero, il testo va riletto da un avvocato o da un DPO abilitato: l'hanno scritto due senior, non un professionista.

**Da decidere insieme: card #346, #359, #360 e #365.** Parlano tutte delle stesse 671 attività della fila degli agenti, e vengono da tre lavori diversi dell'11/12. Su due punti dicono cose diverse. Il primo è per quanto tenerle: la #360 propone 6 mesi se mai visitate e 12 dalla visita, la #365 dice 12 mesi. Il secondo è se avvisarle una per una: la #360 lo lascia scegliere all'avvocato, la #365 dice di no. Basta una risposta sola per tutte e quattro.

Cosa cambia: i 4 agenti attivi, al primo accesso dopo la modifica, firmano prima di rivedere le 671 attività. Ogni firma resta a verbale con giorno, ora e versione del testo: è la prova da mostrare al Garante.
Se va bene: con le tue 4 risposte preparo la richiesta di unione del sito con le sue prove; tu applichi la modifica al database e unisci.

Dettagli: `consegne/dpo/2026-12-11-impegno-riservatezza-agenti.md` (testo dell'impegno in sezione 2, specifica e prove in sezione 3, domande in sezione 5). Codice letto: `app/invito-agente/InvitoAgente.tsx` 121-122, `app/api/invito-agente/attiva/route.ts`, `lib/agenti/rotta.ts` (`conAgente`, 6 rotte), `lib/agenti/clienti.ts` 64 e 79 (il telefono arriva a ogni agente anche sulle attività prese da altri). Vincolo `consent_log_categoria_check` in `migrations/127_minori_22_agosto.sql` 695-699: serve una migrazione per `riservatezza_agenti` (rossa). Numeri: database letto 2026-12-11 11:11 (Piacenza). Lavoro trovato t-103b31. Collegati, non doppi: t-acb868 (informativa: chi riceve la fila e da dove viene) e t-fbf8f2 (registro dei trattamenti).

---

### 🔴 #345 — Scegli il nome della scheda Google di MyCity e dai l'indirizzo per la verifica · ⏳ accodata 2026-12-11 11:20 · @seo

**In parole semplici.** Il riquadro che vede chi cerca MyCity su Google o su Maps si chiama scheda Google. Il testo è pronto da incollare: categorie, descrizione di 555 caratteri su 750, servizi, zona, primo post. Mancano due cose che puoi dare solo tu: il nome e un indirizzo per la verifica.

**Cosa cambia per te.** Con la scheda aperta, MyCity può comparire su Maps a Piacenza. Poi arrivano Bing, Apple e Pagine Gialle, con gli stessi dati.

**Cosa devi fare tu.** Tre scelte. Il nome: il senior seo consiglia «MyCity», perché Google vieta la città nel nome se non fa parte del marchio; il registro dei fatti e il senior degli elenchi dicono «MyCity Piacenza». L'indirizzo per la verifica: Google lo chiede, ma resta nascosto. Quando aprirla: il senior consiglia dopo la prima consegna vera, perché Google sospende le schede di consegna che non lavorano.

**Cosa non ho verificato.** I nomi italiani delle categorie Google sono scritti a memoria. Non so se Apple accetta un'attività senza sede aperta al pubblico. Il telefono aziendale non c'è nel codice del sito.

Cosa cambia: MyCity ha la sua scheda su Google Maps, e gli elenchi online partono tutti con gli stessi dati.
Se va bene: si apre la scheda, poi Bing Places si importa da Google con un clic, dopo la card 340.

Dettagli: testo in `consegne/seo/2026-12-11-scheda-google-mycity-e-parole.md`, parte 1. Dati per gli elenchi e ordine (Bing Places, Apple Business Connect, Pagine Gialle base) in `consegne/elenchi-online/2026-12-11-scheda-dati-mycity-per-elenchi.md`. Nome nel codice: `app/layout.tsx:140` «MyCity Piacenza», `:171` siteName «MyCity». Registro: `social.profili-mycity`. Chiude t-seo-gbp (la pubblicazione aspetta Nicola).

Nota dell'AD: 2026-12-11 12:05. Nicola nell'Ufficio alle 11:55: «quando dicevo google mi riferivo al motore di ricerca in generale e non alla maps». Questa card riguarda solo Maps: la propongo ferma finché non la chiedi tu di nuovo. Non serve firmarla adesso. Se vuoi toglierla dalla vista, archiviala dal Pannello: niente si cancella.

---

### 🟡 #344 — Correggi i link social in fondo al sito: oggi portano a profili che non sono di MyCity · ⏳ accodata 2026-12-11 11:20 · @elenchi-online

**In parole semplici.** In fondo a ogni pagina del sito ci sono 6 link ai social, tutti col nome «mycitypiacenza». I profili veri di MyCity, aperti da te l'8/12, sono altri: si chiamano mycity.pc su Instagram e @mycity054 su TikTok. Su Facebook la pagina di MyCity si chiama «mycity». Se il nome «mycitypiacenza» è libero, chiunque può prenderlo e ricevere i clic di chi arriva dal nostro sito.

**Cosa cambia per te.** Chi clicca Instagram, TikTok o Facebook in fondo al sito arriva ai profili veri. X, LinkedIn e YouTube, che non abbiamo, spariscono. Anche Google legge quei link per capire quali profili sono di MyCity.

**Cosa devi fare tu.** Dai l'indirizzo esatto della pagina Facebook «mycity» e dì se va bene nascondere i tre profili che non abbiamo. Poi una sessione fa la correzione in un ramo del sito, con la sua prova, e la unisci tu.

**Cosa non ho verificato.** Non so di chi sono oggi i profili «mycitypiacenza». Li ho cercati sul web da qui senza trovarli, ma questa ricerca non è Google.

Cosa cambia: i link del sito portano ai profili veri di MyCity, e nessun estraneo riceve i suoi clic.
Se va bene: lo stesso nome compare nel sito, nella scheda Google e negli elenchi.

Dettagli: `components/Footer.tsx` righe 34-84, gli href con «mycitypiacenza». Profili veri nel registro, `social.profili-mycity` (fonte: tre schermate di Nicola, 2026-12-08 00:23). Testo completo in `consegne/elenchi-online/2026-12-11-scheda-dati-mycity-per-elenchi.md`.


Nota dell'AD: 2026-12-11 12:05. Resta valida anche dopo la correzione di Nicola delle 11:55 (la SEO è il motore di ricerca, non Maps). I link in fondo al sito dicono a Google e a Bing quali profili sono di MyCity. Se va bene, gli stessi tre profili entrano anche nei dati strutturati di tutto il sito (il campo sameAs, oggi presente solo nella pagina di un negozio, `app/store/[id]/page.tsx:113`, e assente in `app/layout.tsx`).

---

### 🔴 #343 — Chiedi al titolare di Pane Quotidiano il sì sui nomi nuovi dei suoi 5 prodotti e sulla sua scheda Google · ⏳ accodata 2026-12-11 11:20 · @qualita-schede

**In parole semplici.** Le pagine dei 5 prodotti di Pane Quotidiano sono quelle che Google legge già oggi. Alcuni nomi non contengono la parola che la gente cerca. Esempio: il prodotto si chiama «Pudding alla vaniglia bio», ma la sua descrizione dice «Budino». I due kefir stanno in due categorie diverse. I testi nuovi sono pronti e usano solo quello che c'è già nei dati.

**Cosa cambia per te.** Le pagine dei prodotti diventano più facili da trovare per chi cerca kefir, hummus, pesto o budino a Piacenza. Sono cose del negozio: senza il sì del titolare non si tocca niente.

**Cosa devi fare tu.** Falle tutte nella stessa visita, insieme alla card 341 e alla card 337. La 341 è la descrizione del negozio, la 337 sono allergeni e ingredienti. Chiedi al titolare il sì sui nomi e sulle descrizioni nuove. Chiedigli se il pesto è in vasetto o in carta: i dati dicono tutte e due. Chiedigli anche se vuole prendere in mano la sua scheda Google: il messaggio è pronto.

**Cosa non ho verificato.** Due senior hanno proposto nomi un po' diversi per gli stessi prodotti. Consiglio la versione di qualita-schede: toglie anche due frasi sulla salute («benessere della flora intestinale», «ricca di probiotici»), che potrebbero essere vietate sulle etichette. Che lo siano è un'ipotesi: lo deve dire il senior dell'etichettatura. Le ricerche indicate per ogni prodotto sono ipotesi: i numeri veri arrivano solo da Search Console. Non so se Pane Quotidiano ha già una scheda Google rivendicata.

Cosa cambia: i 5 prodotti di Pane Quotidiano su Google hanno nomi e descrizioni con le parole che la gente cerca, e le due card del titolare si chiudono in una visita.
Se va bene: si incollano i testi; dopo 2-4 settimane Search Console dice per quali ricerche compaiono le schede.

Dettagli: nomi e descrizioni in `consegne/copy/2026-12-11-schede-pane-quotidiano-per-google.md`. Categorie, foto doppie e abbonamenti senza categoria in `consegne/qualita-schede/2026-12-11-schede-per-google.md`. Messaggio per la scheda Google in `consegne/seo/2026-12-11-scheda-google-mycity-e-parole.md`, parte 4. Prodotti: 418b20af-…, faa5f3ac-…, 90386a8f-…, 034d599d-…, e6ba0473-… del negozio c0b240c0-2a86-4218-9d0f-5154f08ff929. Scrittura con `node cervello/marketplace.mjs` dopo il sì, backup della riga prima.

Nota dell'AD: 2026-12-11 12:05. Nicola alle 11:55 ha precisato che la SEO guarda Google come motore di ricerca e non Maps. Quindi nella visita la domanda sulla scheda Google del titolare non si fa. Al posto dell'ultima frase di «Cosa devi fare tu» (quella sulla scheda Google del titolare) vale: «La scheda di Pane Quotidiano su Google Maps non si chiede in questa visita: resta ferma finché Nicola decide sulla card 345.» Nomi e descrizioni dei prodotti restano utili: li leggono Google e Bing allo stesso modo. Secondo qualita-schede, nella versione consigliata i prodotti che cambiano nome sono 4 su 5, perché l'hummus resta com'è.

---

### 🟡 #342 — Firma le correzioni piccole del codice che aiutano Google a leggere il sito · ⏳ accodata 2026-12-11 10:28 · @seo

**In parole semplici.** Le correzioni sono pronte in un file, controllate ma non ancora provate coi test. Nella mappa del sito c'è ancora il negozio finto, perché il codice lo cerca con un numero che non è il suo. La mappa dà a Google anche la ricerca interna e i negozi senza prodotti. Le regole per i motori non chiudono tre pagine private, per esempio i preferiti.

**Cosa cambia per te.** Google riceve una mappa pulita: oggi i negozi dentro sarebbero 2, Pane Quotidiano e SDG Agenzia, senza il negozio di prova. Il sito vero non cambia finché tu non unisci.

**Cosa devi fare tu.** Nella chat dell'Ufficio sulla SEO basta un «vai». Una sessione mette le correzioni in un ramo del sito, esegue i test e apre la richiesta di unione. Poi la unisci tu, entro venerdì 18/12.

**Cosa non ho verificato.** I test non sono stati eseguiti: qui l'installazione dei pacchetti si è rotta tre volte. Si eseguono nel ramo, prima dell'unione. Il percorso «Home › Negozio» letto da Google resta con indirizzi a metà: sistemarlo chiede un cambio più grande.

Cosa cambia: la mappa del sito smette di mandare Google sul negozio di prova, sui negozi vuoti e sulla pagina di ricerca, e le pagine private restano chiuse.
Se va bene: Search Console mostra una mappa senza errori, e il lavoro sui prodotti preparati dal server parte su una base pulita.

Dettagli: patch `consegne/seo/2026-12-11-correzioni-seo-piccole.patch` (8 file, +154 −15, base mycity 4234c20, `git apply --check` OK alle 10:28), nota `consegne/seo/2026-12-11-correzioni-seo-piccole.md`. Test nuovo `tests/unit/a-google-solo-pagine-che-servono.test.ts`, atteso 3 rossi su 4 sul codice vecchio: da eseguire. Correzioni a-e fatte (elenco negozi di prova in `lib/negozi-di-prova.ts` con l'id ffb27af9-ad17-42a5-8215-a7ad3dfe0224, negozi senza prodotti fuori dalla mappa, `/search` fuori, robots su `/admin` `/seller` `/rider` `/favorites` `/shared-cart` `/accetta-condizioni`, schema prodotto con `itemCondition` e indirizzo del venditore). La f (Breadcrumb con indirizzi assoluti) non fatta: il componente gira nel browser e `env.appUrl()` lì non funziona. Da valutare nel ramo: `'@type': 'Store'` più preciso in `app/store/[id]/page.tsx:95` (resto della A22). La card 282 resta separata: archivia il negozio nel database.

---

### 🔴 #341 — Chiedi a Pane Quotidiano il sì alla sua descrizione nuova e mettila online · ⏳ accodata 2026-12-11 10:28 · aggiornata 2026-12-11 12:19 · @seo

Oggi la vetrina di Pane Quotidiano dice che vende pane e miele. I suoi 5 prodotti su 5 sono kefir, hummus, pesto e pudding biologici (database, 11/12 alle 12:13). Quel testo è anche la descrizione che Google mostra e l'anteprima del link su WhatsApp. Il testo nuovo ha 152 caratteri su 160, esce intero e dice solo fatti controllati:

> Pane Quotidiano è la bottega di alimenti biologici di Via Calzolai 25, nel centro di Piacenza. Su MyCity ordini i suoi prodotti bio con consegna a casa.

È la vetrina del negozio: prima serve il suo sì al testo. Conviene chiederlo nello stesso messaggio delle correzioni delle schede (card #337), così il fornaio riceve un messaggio solo. Poi il negozio incolla il testo nel suo Profilo. Se preferisce che lo faccia MyCity, scrive da «Scrivi all'AD» e tu premi «Approva» in Admin. «ok 341» vale per il messaggio al negozio; il resto lo fa lui.

Cosa cambia: chi apre la vetrina di Pane Quotidiano legge nome, Via Calzolai 25, centro di Piacenza e consegna a casa. Vale da Google e da un link su WhatsApp. Oggi invece legge pane e miele, che online non ci sono.
Se va bene: si apre la vetrina e si controlla il testo parola per parola; fra 2-4 settimane Search Console dice quante volte esce e quanti la cliccano.

Dettagli: `consegne/seo/2026-12-11-descrizione-pane-quotidiano.md` (testo vecchio di 133 caratteri come backup, conti fatti sulla funzione `descrizioneDelNegozio` in `lib/queries/metadati-vetrina.ts:88`, titolo in `app/store/[id]/layout.tsx:93-95`). Negozio `c0b240c0-2a86-4218-9d0f-5154f08ff929`, campo `store_description`. Tolti «dal 1976» e «dietetici» della proposta del 20/7: nessuna fonte affidabile. Il comando `marketplace.mjs aggiorna profiles` del 20/7 scrive sul database: non va usato. Lavoro t-040deb.

---

### 🟡 #340 — Collega il sito a Search Console e manda a Google la mappa del sito · ⏳ accodata 2026-12-11 10:28 · @seo

**In parole semplici.** Search Console è lo strumento gratuito di Google che dice quante pagine di MyCity conosce e quante volte le mostra. Non è mai stato collegato. Senza, nessuno sa se Google ci ha visti.

**Cosa cambia per te.** Google riceve la lista delle pagine del sito e noi vediamo numeri veri. Bing arriva insieme, con un'importazione sola. Per la lettura automatica ogni lunedì serve poi una chiave di sola lettura, che crei tu: è una decisione a parte.

**Cosa devi fare tu.** Circa 10 minuti, entro mercoledì 16/12. Aggiungi la proprietà «Dominio» per mycity-marketplace.com, metti il record TXT su Vercel, premi «Verifica», invia sitemap.xml, poi importa su Bing Webmaster. Scrivi «fatto» qui e parto io con la lettura.

**Cosa non ho verificato.** Non so se il sito è già verificato in un altro modo: nella home non c'è il segno di verifica, ma un record TXT da qui non si vede. Non so se il dominio è gestito da Vercel o da chi l'ha venduto.

Cosa cambia: Google riceve la mappa del sito e MyCity ha il primo numero SEO vero, dopo sei mesi senza.
Se va bene: lunedì 28/12 il primo cruscotto, e sapremo se Google conosce la pagina di Pane Quotidiano.

Dettagli: passi completi in `consegne/seo/2026-12-11-seo-chi-fa-cosa-e-quando.md` §«I passi di Search Console». Proprietà di tipo Dominio (copre www e senza www). Nessuna chiave API: quella resta una decisione separata. Origine: piano del 9/12 punto 4.8, `consegne/seo/2026-12-09-prima-pagina-google-dieci-senior.md`.

Nota dell'AD: 2026-12-11 12:05. Nicola alle 11:55 ha chiarito che per SEO intende tutti i motori di ricerca, non Maps. Per questo la card resta la prima mossa e vale per Google e per Bing insieme. Il senior seo aggiunge un passo: dopo l'importazione su Bing Webmaster, apri il riquadro «AI Performance». Dice quando Copilot e le risposte AI di Bing citano le nostre pagine. Piano: `consegne/seo/2026-12-11-seo-motori-di-ricerca-non-maps.md`, punto 2.d.

---

### 🟡 #338 — Accendi la sveglia dei senior: prima in prova, poi davvero · ⏳ accodata 2026-12-10 19:40 · @builder-automazioni

I 5 senior di prova si accendono da soli quando c'è un loro lavoro da fare adesso: un ordine fermo, un lavoro trovato, una promessa scaduta. Oggi è tutto costruito e spento. Si accende in due tempi.
- «ok 338 prova» si può già: unisci le due richieste, io carico il flusso nuovo su n8n in prova. Per qualche giorno il Pannello dice solo chi sveglierebbe. Non parte nessun compito e non si spende niente.
- «ok 338 vero» non ancora. Il ricollaudo ha trovato un modo in cui la sveglia si ricaricherebbe da sola: un senior registra un lavoro durante la sveglia, e dopo l'unione viene risvegliato per quello. Prima va riparato.
- Accesa davvero: al massimo 7 sveglie in 24 ore, circa 175 mila token l'una, cioè 1,2 milioni nel giorno peggiore.

Cosa cambia: un ordine di Pane Quotidiano fermo da due ore sveglia operations, che prepara la telefonata al negozio senza aspettare il turno del lunedì.
Se va bene: dopo una settimana di prova guardiamo chi avrebbe svegliato e perché, e decidiamo se passare al vero e se allargare il gruppo oltre i 5.

Dettagli: le due richieste del ramo `claude/happy-mccarthy-1pc0ak`, NicolaeRotaru/ad-mycity#1323 e NicolaeRotaru/N8N#62. L'ordine conta. Primo, il flusso 28 ricaricato da main, perché conosca la fonte «sveglia». Secondo, il Pannello con la porta nuova. Terzo, il 28c caricato spento e in prova, poi acceso. Quarto, il 21 ricaricato con `--manda`: tiene la MODALITA vera del flusso vivo, e la SVEGLIA resta spenta. Dopo la prova: `MODALITA=vero` nel 28c, e se vuoi `SVEGLIA=accesa` nel 21. Contratto: `consegne/automazioni/2026-12-10-sveglia-dei-senior/SPEC.md`; collaudi: `consegne/audit/2026-12-10-collaudo-sveglia/`.

---

### 🔴 #337 — Accendi il controllo delle schede e fai correggere quelle di Pane Quotidiano · ⏳ accodata 2026-12-10 00:45 · @qualita-schede

Il flusso 21b guarda ogni mattina tutte le schede; ti scrive su Telegram se qualcosa cambia. È spento. Ha trovato tre alimenti di Pane Quotidiano in vendita senza allergeni né ingredienti. «ok 337 accendi» per il controllo, «ok 337 schede» per le correzioni al fornaio. Il controllo è già allineato alle regole nuove del sito. La mycity#433 e la N8N#60 sono entrate stanotte, e il flusso è ricaricato su n8n, spento. «ok 337 accendi» si può dare adesso.

Cosa cambia: una cliente allergica al latte vede «Latte» sul budino e sul pesto prima del carrello.
Se va bene: il controllo del mattino dopo dice cosa è risolto.

Dettagli: `consegne/audit/2026-12-09-schede-pane-quotidiano-da-correggere.md`.

---

### 🟡 #335 — Spegni i due appuntamenti del Pannello che mettono in coda lavori che nessuno fa · ⏳ accodata 2026-12-09 03:15 · @devops-sre

Il battito delle 10:00 e il report delle 20:07 accodano lavori al server dell'AD, spento dal 24/11. Oggi 1 giro e 15 compiti aspettano per niente.
- Strada A, consigliata: spegnerli su Vercel, da Impostazioni e poi Cron Jobs.
- Strada B: farli fare all'AD col piano Max. Strada C: il flusso 25 al posto del report.
- Scrivi «ok 335 A», o la lettera che scegli.

Non ho verificato perché il report non nasce dal 5/8, né se il pulsante di Vercel c'è ancora.

Cosa cambia: niente più lavori fantasma ogni mattina, e il Pannello smette di mostrare un cuore che batte a vuoto. Nessun dato si cancella: i lavori in attesa diventano «annullato».
Se va bene: segno «annullato» i 16 lavori in attesa e il giorno dopo alle 10:05 controllo che non ne sia nato nessuno.

Dettagli: `pannello/vercel.json`, tabella `lavori` del database della memoria; strade e numeri nella stessa consegna della card #336. Lo segnala anche la radiografia dell'Ufficio del 9/12: `consegne/audit/2026-12-09-radiografia-ufficio-squadra-azioni.md`, riga 206.

---

### 🟡 #334 — Scegli come far uscire i video su TikTok · ⏳ accodata 2026-12-09 03:58 · @builder-automazioni

**Scelta.** Il collegamento ufficiale di TikTok chiede un esame difficile per un uso interno. Consiglio: video e testo su Telegram all'ora giusta, e pubblichi tu. «ok 334» per questa, «334 esterno» per un programma a pagamento. Dettagli: `consegne/social/mycity/collegamento-social-2026-12-09.md`.

Cosa cambia: i reel di MyCity escono anche su TikTok all'ora del calendario, gratis.
Se va bene: aggiungo al calendario il promemoria TikTok su Telegram.

---

### 🔴 #333 — Collega Instagram e la pagina di MyCity al pubblicatore automatico · ⏳ accodata 2026-12-08 01:25 · aggiornata 2026-12-09 03:58 · @builder-automazioni

**In parole semplici.** Il pubblicatore automatico è il flusso di n8n che fa uscire da solo i post dei clienti dell'agenzia. Oggi non può pubblicare per MyCity: Meta deve dargli la pagina «mycity» e mycity.pc.

**Cosa cambia per te.** Esempio: il carosello di mercoledì 9 alle 13:00 esce da solo, anche se sei in giro. Senza questo passaggio lo pubblichi tu dal telefono, ogni volta.

**Cosa devi fare tu.** Circa dieci minuti, dal computer.
1. Nell'app di Instagram trasforma mycity.pc in un account professionale (Impostazioni, Tipo di account) e collegalo alla pagina Facebook «mycity».
2. In Meta Business Suite, Impostazioni: aggiungi al tuo portafoglio la pagina «mycity» e l'account Instagram mycity.pc.
3. Nella stessa pagina, alla voce Utenti di sistema: assegna pagina e Instagram all'utente di sistema che usa già per Tropico Latino, col controllo completo.
4. Scrivi «ok 333».

**Cosa non ho verificato.** Il tuo portafoglio su Meta non lo vedo. La chiave ha già i permessi per pubblicare: non va rigenerata, salvo per la pubblicità.

Cosa cambia: i post e le storie di MyCity escono da soli all'ora scritta nel calendario, anche quando consegni.
Se va bene: attivo MyCity nel foglio dei clienti, provo una storia di prova e poi carico le uscite del pacchetto (card #332) con data e ora.

Dettagli: flussi, ID, permessi e controlli nello stesso file della card #334.

---

### 🔴 #332 — Pubblica il lancio di MyCity: 9 post, 15 storie e 3 reel, dall'8 al 22 dicembre · ⏳ accodata 2026-12-08 01:25 · aggiornata 2026-12-08 13:18 · @content-social

**In parole semplici.** Hai chiesto 9 post, 15 storie e 3 reel, e di pubblicarli. Sono tutti montati e li trovi in una pagina sola, con la didascalia da copiare. Il feed esce a pranzo; le storie della rubrica «A serranda giù» ogni sera alle 20:30. Ognuno parla ai titolari delle botteghe di alimentari e finisce con «Scrivi ENTRO».

**Cosa cambia per te.** Esempio: stasera alle 20:00 esce «La tua bottega, anche dal telefono», alle 20:15 «0 € per entrare, 0 € per restare», alle 20:30 il primo reel e la prima storia. Chi apre il profilo trova già una riga piena della griglia, non un profilo vuoto.

**Cosa devi fare tu.**
1. Guarda la pagina «Lancio social MyCity» (il collegamento è nel messaggio di oggi) e scrivi «ok 332».
2. Prima delle 20:30: nome, bio e foto dei tre profili, da `consegne/social/mycity/profili-2026-12-08.md`.
3. Stasera pubblica a mano i quattro pezzi delle 20:00-20:30, oppure programma tutto da Meta Business Suite. TikTok va a mano: i post come carosello di foto, i reel come video.
4. Dimmi quale storia esce domenica 13: «Quanti clienti mi porta? Nessuna promessa» oppure la riserva «A gennaio qui non entra nessuno».
5. Lunedì 21 esce «E i prezzi, chi li mette? Li confermi sempre tu». La versione «Una storia al giorno, gratis» esce al suo posto solo se mi scrivi che la si può promettere: il listino del 5/12 la dà, la regola dei negozi del 7/12 dice «niente contenuti social per i negozi, per ora».

**Cosa non ho verificato.** I pezzi non li ho visti su un telefono vero. Non so se l'adesivo link apre la chat privata di mycity.pc. Una risposta automatica a ENTRO oggi non c'è: rispondi tu col link. Il collaudo indipendente (`consegne/social/campagne/2027-01-piacenza-accesa/collaudo-pacchetto-lancio-2026-12-08.md`) ha trovato 7 difetti gravi: li ho corretti tutti e ho rimontato i pezzi toccati.

Cosa cambia: dal primo giorno chi arriva sul profilo trova una risposta al suo dubbio e un solo gesto da fare, scrivere ENTRO.
Se va bene: con la card #333 fatta carico io le uscite dal 9 in poi nel calendario automatico; dopo 24 ore ogni storia va nelle «In evidenza»; il 22 dicembre conto i messaggi ENTRO arrivati.

Dettagli: piano `consegne/social/mycity/PARTENZA-2026-12-08.md`. Testi e scalette in `consegne/social/campagne/2027-01-piacenza-accesa/storie-v2/`: `post-partenza.json` (8 post), `carosello-fregatura.json` (il nono), `a-serranda-giu.json` (15 storie e le riserve del 13 e del 21), `reel-partenza.json` (3 reel). File in `creativi/studio-social/output-v2/mycity/pacchetto-lancio/`, fuori dal deposito. I 3 reel sono nuovi: gli spot A, B e C restano in riserva perché nei testi avevano «Hai un'attività», «ti ordinano online», «una signora ordina da te» ed «Enoteca/Torrefazione» (da correggere nella sessione dei video). `controlla-reel.mjs` verde sui 3 reel: primo taglio 2,2 s, mediana 2,6 s, −14 LUFS.

---

### 🔴 #331 — Quando approvi il primo fattorino, firma la mappa dei rischi e compra le sue protezioni · ⏳ accodata 2026-12-06 23:58 · @rspp

**In parole semplici.** Oggi non c'è nessun fattorino approvato: 0 su 1 iscritto, e consegni tu in bici. Dal primo fattorino approvato la legge chiede la mappa scritta dei pericoli del suo lavoro, firmata da te.

**Cosa cambia per te.** Il primo fattorino esce in strada protetto e formato. Esempio: a dicembre 3 fasce di consegna su 7 cadono col buio.

**Cosa devi fare tu.** Niente fino a quel giorno. Prima di approvarlo scrivi «ok 331»: firmi la mappa e compri casco, giubbotto, luci e guanti.

**Cosa non ho verificato.** Se MyCity è una società con soci che consegnano: allora la mappa serve già oggi.

Cosa cambia: il primo fattorino approvato esce in strada protetto, e tu sei in regola dal primo giro.
Se va bene: entro venerdì 11/12 il senior della sicurezza scrive il pacchetto del primo fattorino.

Dettagli: `consegne/prova-di-vita/2026-12-06/rspp.md`.

---

### 🔴 #330 — Chiedi a un commercialista se MyCity può lavorare senza partita IVA finché non incassa niente · ⏳ accodata 2026-12-06 23:58 · @commercialista

**Aggiornamento 2026-12-11 00:15:** hai scelto la strada B. Finché non apri la partita IVA, MyCity non incassa niente: niente canoni, niente 10%, contanti interi al negozio. È scritto nel registro, e le tre voci qui sotto sono sospese. Resta da fare la domanda a un commercialista abilitato.

**Aggiornamento 2026-12-10 14:05:** otto senior hanno letto la notizia e hanno risposto. La tua scelta fra A e B sistema anche tre voci del registro che oggi si contraddicono. La prima è il pagamento in contanti dal secondo mese (`sdg.pagamento`). La seconda è il listino, che dice «per ora si paga in contanti» (`pricing.abbonamento`). La terza è il 10% tolto dal bonifico o messo nella fattura del mese (`pricing.commissione`). Con la A restano come sono, dopo aver aperto la partita IVA. Con la B si sospendono finché non la apri. Finanza e contabilita consigliano la A prima del primo incasso vero. Il commercialista consiglia la B adesso, che costa 0 euro, e la A prima del primo canone vero. Restano due domande. I 5.000 euro sono all'anno, al mese o in tutto? SDG ha una partita IVA sua?

**In parole semplici.** Il 10/12 hai detto due cose. Caffè di Piacenza era una prova: MyCity non incassa ancora niente. E la partita IVA la apri solo quando il fatturato arriva a 5.000 euro. Contabilita e il commercialista della squadra dicono che quella soglia vale per il lavoro occasionale, non per un'impresa come MyCity.

**Cosa cambia per te.** Sai se la strada B regge davvero, prima che arrivi un soldo. Esempio: l'ordine di Pane Quotidiano del 1/12 vale 18 euro, e con la B il negozio li riceve tutti. Il cliente però paga anche da 3 a 8 euro di consegna. Il commercialista deve dire se quella parte conta già come incasso.

**Cosa devi fare tu.** La scelta è fatta: strada B, l'11/12. Adesso porta a un commercialista abilitato la domanda qui sotto.

**Cosa non ho verificato.** Il parere viene da due senior, non da un professionista. Sanzioni e contributi del 2026 vengono da siti specializzati, non dalla Gazzetta Ufficiale.

Cosa cambia: sai se MyCity può aspettare il primo incasso per aprire la partita IVA, e cosa fare coi soldi della consegna.
Se va bene: la risposta entra nel registro dei fatti, alla voce della partita IVA, e i senior la leggono da lì.

Dettagli: fatti `fiscale.partita-iva` e `clienti.reali` in `registro-fatti.json`. La domanda per il commercialista, strada B (dal kit del commercialista, 2026-12-11 00:18): «MyCity è un marketplace di negozi di Piacenza. Lo gestisce Nicola da privato, senza partita IVA e senza società. Ha deciso di non incassare niente finché non apre la partita IVA: niente canoni, niente commissione, la merce pagata intera al negozio. ① Così l'attività conta già come iniziata ai fini IVA, o si può aspettare il primo incasso per aprire la partita IVA? ② La consegna: oggi il cliente paga da 3 a 8 € e il fattorino, cioè Nicola, ne tiene una parte. È un ricavo che obbliga ad aprire subito? ③ Nicola raccoglie i contanti della merce e li gira al negozio con un bonifico il lunedì. Se un ordine viene annullato, rimborsa il cliente con un bonifico dal suo conto e si fa restituire la cifra intera dal negozio. Va bene senza partita IVA? ④ Un fattorino esterno: la posizione INAIL si apre senza partita IVA? ⑤ DAC7: un privato che gestisce una piattaforma deve comunicare i venditori entro il 31 gennaio? ⑥ Quando si apre: forfettario, con quale codice ATECO e quale gestione INPS, commercianti o separata? Il ricavo è il 10% o lo scontrino intero? ⑦ SDG fa le foto e i video dell'abbonamento ai servizi: se ha una partita IVA sua, chi lo fattura, MyCity o SDG? E se il cliente paga un servizio di SDG dal sito di MyCity?». La domanda di prima (canoni e 10% sotto i 5.000 €) è superata dalla strada B. Le quattro domande ancora precedenti, superate, restano in `consegne/prova-di-vita/2026-12-06/commercialista.md`. Il parere intero di contabilita è la risposta al compito dell'Ufficio del 10/12 alle 12:50 (tabella `lavori`, id fc6924aa).

---

### 🔴 #329 — Compra un tablet Samsung usato per vedere gli ordini sul banco del negozio · ⏳ accodata 2026-12-05 23:50 · @operations

**In parole semplici.** Hai chiesto uno schermo sotto i 50 euro che mostri gli ordini in negozio. La scelta è il Galaxy Tab A da 8 pollici del 2019, usato. Ha Google Play e Android 11, quindi riceve gli avvisi del sito.

**Cosa cambia per te.** Il negoziante vede l'ordine accanto alla cassa senza usare il suo telefono. Usato costa circa 48-64 euro più spedizione: sotto i 50 ci si sta comprandolo in zona o trattando.

**Cosa devi fare tu.** Scrivere «ok 329» e dire per quale negozio. Poi scegli l'annuncio su Subito.it a Piacenza o su eBay, controllando le sei cose della scheda prima di pagare.

**Cosa non ho verificato.** I prezzi di oggi: eBay e Subito non si aprono da questa sessione. Che suoni davvero col nostro sito: si prova il primo giorno con un ordine di prova.

Cosa cambia: il negozio ha uno schermo fisso per gli ordini, per meno di 50 euro.
Se va bene: lo prepariamo con la pagina degli ordini aperta e le notifiche accese, e facciamo un ordine di prova.

Dettagli: alternativa alla carta 328, che costa meno. Scheda completa in `consegne/operations/2026-12-05-schermo-ordini-sotto-50-euro.md`. Modello SM-T290 o SM-T295. Scartati due modelli. Il Fire 7 non ha Google Play. I tablet nuovi costano da circa 90 euro.

---

### 🔴 #328 — Scegli lo schermo-campanello da 10-20 euro per gli ordini, al posto del tablet · ⏳ accodata 2026-12-05 23:55 · @builder-automazioni

**In parole semplici.** Una schedina con uno schermo a colori da 2,8 pollici fa solo quello che serve: ogni 20 secondi chiede al sito se ci sono ordini nuovi, poi suona e li mostra. Costa 10-20 euro e consuma meno di 1 watt.

**Cosa cambia per te.** Spendi meno che col tablet, e il negozio sa prima degli ordini. Oggi la notifica parte ogni 5 minuti, e un ordine «Adesso» va confermato entro 10.

**Cosa devi fare tu.** Tre scelte, anche con una riga sola. Dove comprarla: Amazon a circa 20 euro in pochi giorni (consigliato) o AliExpress a circa 10 euro in 3 settimane. Cosa mostra: niente nomi né indirizzi (consigliato) o anche il nome. Il tasto «Conferma» sulla schedina: per ora no (consigliato) o sì.

**Cosa non ho verificato.** Il consumo, stimato dai dati del chip e non misurato. I prezzi su Amazon Italia. Il programma non esiste ancora: si prova solo con la scheda in mano.

Cosa cambia: il negozio ha un campanello degli ordini da 10-20 euro, che avvisa entro 20 secondi.
Se va bene: costruisco la porta sul sito in un ramo e il programma della schedina, poi il collaudo con un ordine di prova.

Aggiornamento 2026-12-06 00:20: Nicola ha trovato su Amazon la Freenove ESP32 Display CYD da 2,8 pollici con schermo ST7789, a 17,95 € con consegna il 7/12. È quella giusta. L'altoparlante non è nella confezione: serve uno da 8 ohm e 1 W, con presa PH1.25. Costa circa 4-11 euro, quindi il totale è circa 22-29 euro. Il tocco serve a spegnere il suono: niente pulsanti da aggiungere. Restano aperte le scelte su nomi e tasto «Conferma».

Dettagli: proposta in `consegne/operations/2026-12-05-schermo-campanello-esp32.md`. Scheda Freenove FNK0103, della stessa famiglia della ESP32-2432S028R: il programma si scrive sui suoi piedini. Se scegli questa, la carta 329 del tablet decade.

---

### 🟡 #326 — Decidi se rendere riservata una voce del registro del sito che si è rivelata una falla · ⏳ accodata 2026-12-04 22:05 · @ad

**In parole semplici.** Il controllo finale della ricerca sul codice nuovo del sito ha trovato una voce del registro del sito scritta in chiaro da tempo. Adesso si sa che è una falla. Le falle si scrivono solo in forma riservata, senza dettagli: questa no, perché quando è nata non lo si sapeva.

**Cosa cambia per te.** Con il sì, la voce prende un titolo generico e i dettagli restano solo in chat. Per esempio, si leggerà «Falla di sicurezza da chiudere: i dettagli restano fuori dal deposito pubblico».

**Cosa devi fare tu.** Dire all'AD «ok 326», oppure no. Se vuoi sapere prima di quale voce si tratta, chiedilo all'AD nella chat della radiografia.

**Cosa non ho verificato.** Se la falla è ancora aperta sul sito vero: la ricerca ha guardato una copia del codice.

Cosa cambia: chi legge il deposito pubblico non trova più scritto come funziona quella falla.
Se va bene: l'AD rende riservata la voce nel registro e copre il suo titolo anche nei file della radiografia.

Dettagli: l'elenco è `consegne/radiografia/2026-12-04-funzione/da-riservare.txt`, una voce sola, trovata da S01. La storia della repo resta com'è: riscriverla è nella carta #274.

---

### 🔴 #325 — Decidi come il sito dice il prezzo ai negozi · ⏳ accodata 2026-12-04 16:05 · @pricing-scientist

**Aggiornamento 2026-12-11 00:15:** con la strada B la card si sblocca. La frase resta senza il 10%, che oggi MyCity non trattiene.

**Aggiornamento 2026-12-10 14:05:** la frase proposta prima prometteva un 10% da pagare. Senza partita IVA non si scrive (`fiscale.partita-iva`). Finché non scegli fra A e B nella card #330 questa card resta ferma.

**In parole semplici.** Su tutto il sito, e anche nella nuova pagina d'ingresso, la frase del prezzo dice: «Nessun canone finché non incassi con MyCity». Chi la legge capisce che dopo il primo incasso arriva un canone. Ma il 2 dicembre hai deciso che stare su MyCity non costa niente: gli abbonamenti sono i servizi, a parte.
Esempio: la titolare di una merceria arriva dal link della sua associazione e legge «entrare è gratis». Subito sotto legge «nessun canone finché non incassi», e si chiede quanto pagherà dopo.

**Cosa cambia per te.** Con la frase giusta il messaggio delle associazioni e la pagina dicono la stessa cosa. Il negozio non scopre un dubbio sul prezzo proprio quando decide se entrare.

**Cosa devi fare tu.** Scegliere la frase. Finché non c'è la partita IVA propongo solo: «Entrare su MyCity è gratis, senza canone.» Il 10% torna nella frase il giorno in cui apri la partita IVA. Poi decidere se cambiarla anche nei Termini del sito, che usano la stessa frase.

**Cosa non ho verificato.** Se nei Termini la frase ha un peso legale diverso. Va chiesto al legale prima di cambiarla lì.

Cosa cambia: la frase del prezzo dice «gratis, senza canone» su tutte le pagine dei negozi, invece di lasciar intendere un canone dopo il primo incasso.
Se va bene: il reparto tecnico cambia la frase in un ramo del sito. I Termini aspettano il parere del legale. Il 10% torna nella frase solo dopo l'apertura della partita IVA.

Dettagli: la frase viene da `fraseCanone` in `app/seller/earnings/commissione.ts`, nel ramo con l'abbonamento spento. La usano `FRASE_PREZZO_NEGOZI` e `CANONE_NEGOZI`. Compare su home, `/sell`, FAQ, aiuto, area venditori, Termini e `/entra`. Il fatto è `pricing.mycity_gratuita` nel registro. L'ha trovata il collaudo del 4/12 sulla pagina `/entra`.

---

### 🔴 #324 — Fai rileggere a un avvocato le due bozze di contratto per chi porta i negozi · ⏳ accodata 2026-12-04 15:50 · @legale-contrattualista

**In parole semplici.** Sono pronte due bozze. La prima è il contratto per un fornitore che ci segnala dei negozi, per esempio la torrefazione. La seconda è la convenzione con un'associazione. Le ha scritte un agente, non un avvocato: prima di usarle serve una rilettura vera.
Esempio: la torrefazione segnala un bar che prende il Base. Il bar paga 50 € a gennaio e 100 € a febbraio, e a marzo la torrefazione riceve 100 € una volta sola.

**Cosa cambia per te.** Con la rilettura puoi firmare con la torrefazione e con le associazioni senza il rischio che il rapporto diventi un contratto d'agenzia, con contributi e indennità.

**Cosa devi fare tu.** Tre risposte e un avvocato. Le risposte: il compenso di 100 € è più IVA o IVA compresa? Il tetto di 10 negozi pagati per contratto va bene? Il mese gratis per i soci delle associazioni si somma ad altre promozioni? Poi scegli l'avvocato a cui mandare le bozze.

**Cosa non ho verificato.** Gli articoli del codice civile citati e il trattamento fiscale: da qui Normattiva non si apre. Non so se MyCity è una società o una ditta individuale, e cambia ritenuta e IVA.

Cosa cambia: la torrefazione e le associazioni possono firmare un accordo scritto e controllato, invece di una stretta di mano.
Se va bene: con le tue tre risposte aggiorno le bozze, scrivo la lettera di accompagnamento per l'avvocato e segno l'esito nel quaderno legale.

Dettagli: le bozze sono `consegne/strategia/2026-12-04-negozi-tramite-altri/contratti/segnalazione-occasionale.md` e `contratti/convenzione-associazione.md`. In cima a ciascun file ci sono i punti da guardare per primi. Il primo è il tetto contro il rischio agenzia, all'art. 5 della segnalazione. Seguono l'indennità all'art. 9.5, ritenuta e IVA all'art. 4.6, la privacy all'art. 7.3 e la contitolarità all'art. 4.3 della convenzione.

---

### 🔴 #323 — Cerca sei agenti nuovi, dopo aver deciso il compenso · ⏳ accodata 2026-12-04 15:50 · @people-talent

**In parole semplici.** Gli agenti sono l'unico canale che produce già qualcosa. Per arrivare a 10 servono 6 persone nuove. Le cerchiamo fra i rappresentanti di commercio, i negozianti in pensione e gli studenti della Cattolica di Piacenza.
Esempio: un rappresentante che passa già ogni mese in 40 botteghe del centro porta MyCity nello stesso giro, senza fare strada in più.

**Cosa cambia per te.** Con sei agenti in più il canale può raddoppiare. Solo però se i preventivi si fanno accettare al banco (carta #321): oggi ne è stato accettato 1 su 11.

**Cosa devi fare tu.** Prima decidere il compenso, con la carta #317. Poi scrivere «ok 323». Partono tre cose gratuite: la registrazione di MyCity sul portale stage della Cattolica, l'annuncio su Indeed e una telefonata a Confcommercio per sapere se a Piacenza c'è un gruppo di agenti di commercio.

**Cosa non ho verificato.** Il recapito attuale del servizio stage della Cattolica: quello trovato è del 2019. I listini di Subito vengono da recensioni.

Cosa cambia: entro fine gennaio la squadra degli agenti può passare da 4 a 10 persone.
Se va bene: preparo il testo finale dell'annuncio col compenso deciso e la traccia della telefonata di selezione, da dieci minuti.

Dettagli: piano completo in `consegne/strategia/2026-12-04-negozi-tramite-altri/H-agenti-da-4-a-10.md`. Prima di cercarne di nuovi conviene capire cosa fa l'agente che ha fatto 6 preventivi su 11 (file `I-dove-si-fermano-i-preventivi.md`).

---

### 🔴 #322 — Firma un buono di 5 euro sul primo ordine nei negozi nuovi · ⏳ accodata 2026-12-04 15:50 · @growth-monetizzazione

**Aggiornamento 2026-12-11 00:24 (growth-monetizzazione):** con la strada B il consiglio è fermare questa card. Senza il 10% ogni buono costa 5 euro pieni a MyCity, che non incassa niente. Prima, su 20 euro di pane, il buono costava 3 euro netti. In più i codici sconto del sito sono spenti: se si riaccendono, oggi lo sconto lo paga il negozio. Per fermarla basta scrivere «no 322».

**In parole semplici.** Il rischio più grande del piano è un negozio che entra e non riceve ordini. Lo racconta alla sua associazione, e l'associazione smette di aiutarci. Un buono di 5 € sul primo ordine aiuta i primi clienti a provare.
Esempio: una cliente abituale della gastronomia riceve dal titolare il link «ordina da me». Al primo ordine ha 5 € di sconto, pagati da MyCity. La gastronomia incassa il prezzo pieno.

**Cosa cambia per te.** Il costo massimo è 1.000 €, cioè 200 primi ordini. Si ferma da solo al tetto. Vale solo per il primo ordine di un cliente in un negozio nuovo.

**Cosa devi fare tu.** Scrivere «ok 322», oppure cambiare la cifra o il tetto.

**Cosa non ho verificato.** Che il sito sappia già fare uno sconto pagato da MyCity sul primo ordine, con un tetto. Va controllato prima di prometterlo. La verifica legale dice che uno sconto sul primo ordine si può fare; un buono regalo invece sarebbe un concorso a premi.

Cosa cambia: nel periodo di Natale i primi negozi ricevono i primi ordini, e a gennaio le associazioni vedono negozi che vendono.
Se va bene: il reparto tecnico controlla come attivarlo nel sito; se serve codice, lo fa in un ramo e te lo porta da unire.

Dettagli: proposta 2 della sezione 1 di `consegne/strategia/2026-12-04-negozi-tramite-altri/G-revisione-da-esperti.md`. Il tetto di 1.000 € è una stima dell'esperto, non un calcolo sui dati.

---

### 🔴 #321 — Di' agli agenti di far accettare il preventivo al banco e di ripassare dai dieci aperti · ⏳ accodata 2026-12-04 15:50 · @sales-ops

**In parole semplici.** Gli agenti hanno fatto 11 preventivi a negozi veri in otto giorni. Ne è stato accettato 1, al banco, 27 minuti dopo. Gli altri 10 sono ancora aperti: nessuno li ha accettati dopo che l'agente era uscito. Quattro sono stati scritti di sera o di notte, quando il titolare non c'era.
Esempio: l'agente fa il preventivo con il titolare davanti, e il titolare lo accetta dal suo telefono prima che l'agente esca. Se non ha tempo, si fissa il giorno in cui l'agente ripassa.

**Cosa cambia per te.** I dieci negozi aperti hanno già ascoltato un agente: sono i più vicini al sì. Se ne accettano tre entro il 12 dicembre, i negozi che hanno accettato passano da 1 a 4.

**Cosa devi fare tu.** Scrivere «ok 321». Il messaggio agli agenti lo mandi tu, nel vostro canale. È pronto qui sotto.

**Cosa non ho verificato.** Se il link del preventivo è arrivato davvero ai titolari e se l'hanno aperto: il sito non lo registra. Il conto è piccolo, 11 preventivi: è una tendenza, non una legge.

Cosa cambia: entro sabato 12 dicembre ognuno dei 10 negozi col preventivo aperto riceve una seconda visita, e chi dice no viene segnato.
Se va bene: lunedì 14 dicembre conto quanti preventivi sono stati accettati e per quale agente, e lo scrivo nel quaderno di vendite.

Contenuto (messaggio agli agenti):
> Ciao, una cosa che abbiamo visto nei numeri di questa settimana. L'unico preventivo accettato è stato accettato al banco, con te davanti. Quelli lasciati da accettare dopo sono ancora tutti aperti.
> Da oggi due regole. 1. Il preventivo si fa e si accetta lì, con il titolare e il suo telefono; se non ha tempo, fissi il giorno in cui ripassi. 2. Entro sabato 12 dicembre ripassi dai tuoi preventivi aperti e li fai accettare al banco, oppure mi dici perché no.
> Grazie, il lavoro di questi giorni conta.

Dettagli: analisi in `consegne/strategia/2026-12-04-negozi-tramite-altri/I-dove-si-fermano-i-preventivi.md`. Fonte: tabelle `profiles` e `preventivi_con_codice`, lette il 4/12 verso le 15:35. Preventivi per agente: 6, 2, 2, 1.

---

### 🟡 #320 — Approva il negozio che ha accettato il preventivo, prima della visita di domani alle 10 · ⏳ accodata 2026-12-04 15:50 · @onboarding-negozi

**In parole semplici.** Il 3 dicembre alle 12:50 un negozio ha accettato il preventivo di un agente e ha chiesto l'approvazione. È l'unico negozio vero arrivato dagli agenti fino in fondo. La sua richiesta aspetta da più di un giorno.
Esempio: domani, sabato 5 dicembre alle 10:00, c'è la visita che il titolare ha scelto. Se arriva lì con la pagina già approvata, vede subito che MyCity mantiene quello che dice.

**Cosa cambia per te.** Il negozio diventa visibile e può cominciare a vendere. È il secondo negozio vero sul sito, dopo Pane Quotidiano.

**Cosa devi fare tu.** Aprire la pagina admin degli utenti, controllare i dati e approvarlo. Il nome è nella chat e nella pagina privata.

**Cosa non ho verificato.** Se i dati del negozio sono completi: partita IVA e IBAN risultano vuoti, come per tutti gli altri. Non so se per l'approvazione servono.

Cosa cambia: il negozio che ha accettato il 3 dicembre è online prima della visita di sabato 5 alle 10:00.
Se va bene: dopo la visita il negozio aggiunge i prodotti, e lo seguo fino al primo ordine.

Dettagli: `profiles.approval_status = pending` dal 3/12 12:50, `preventivi_con_codice.visita_il` 5/12 10:00. Approvare un venditore non lo può fare la macchina: il database è in sola lettura.

---

### 🔴 #319 — Decidi chi va ai cinque o sei incontri con chi porta i negozi · ⏳ accodata 2026-12-04 14:53 · @ad

**In parole semplici.** Con la strategia dei portatori nessuno va più nei negozi. Restano cinque o sei incontri fra dicembre e gennaio, con chi i negozi li ha già: Vita in Centro, Confesercenti, la torrefazione col preventivo aperto, poi Unione Commercianti, CNA e Libera Artigiani. Sono incontri da venti minuti, non visite di vendita.
Esempio: il 15 dicembre, venti minuti con il presidente di Vita in Centro. Si ascolta cosa serve ai soci, si mostra la pagina di Pane Quotidiano dal telefono e si chiede una cosa sola: un messaggio ai soci col loro nome, la prima settimana di gennaio.

**Cosa cambia per te.** Se vai tu, preparo per ogni incontro il foglio con le tre domande, le obiezioni e le risposte, e l'allenatore delle visite ti fa provare prima. Se mandi un agente, lo stesso foglio va a lui.

**Cosa devi fare tu.** Dirmi «vado io» oppure il nome dell'agente.

**Cosa non ho verificato.** Che i presidenti accettino l'incontro: le richieste partono solo con la carta #316.

Cosa cambia: cinque o sei incontri da venti minuti fra il 14 dicembre e la fine di gennaio, al posto delle visite in negozio.
Se va bene: per ogni sì preparo il foglio dell'incontro e, se vai tu, una prova con l'allenatore il giorno prima.

Dettagli: il foglio base è la sezione 7 di `consegne/strategia/2026-12-04-negozi-tramite-altri/KIT-PORTATORI.md`; l'allenatore è il senior `allenatore-vendita`.

---

### 🔴 #317 — Decidi cosa diamo a chi porta i negozi · ⏳ accodata 2026-12-04 14:53 · @growth-monetizzazione

**Aggiornamento 2026-12-11 00:24 (growth-monetizzazione):** con la strada B la regola «paghiamo solo quando incassiamo» resta, e oggi vuol dire zero soldi a tutti. Cadono i 100 euro alla torrefazione e il mese gratis ai soci delle associazioni, perché oggi è tutto gratis per tutti. La proposta nuova è: nessun compenso in denaro, nemmeno promesso per dopo. Nel kit dei portatori la frase sul 10% è già riscritta: oggi il negozio non paga niente.

**In parole semplici.** Chi porta i negozi deve averci un guadagno, altrimenti non lo fa. La regola è una sola: paghiamo solo quando incassiamo, e una volta sola. La verifica legale ha cambiato la mia prima idea, una percentuale per un anno: un compenso che continua, a chi porta negozi con regolarità, per la legge somiglia a un contratto da agente di commercio, con contributi e indennità.
- Un'azienda che segnala, come una torrefazione o il tecnico della cassa, riceve 100 € una volta sola per ogni attività che prende un abbonamento e paga il secondo mese. Serve un contratto di segnalazione occasionale di una pagina.
- Un'associazione non riceve soldi, così resta neutrale. Ai suoi soci diamo il primo mese di servizi gratis invece che a metà, e a lei un resoconto ogni tre mesi.
- Un negozio che porta un collega riceve un mese di Base gratis per ogni collega che entra e accende la vetrina.
- Un commercialista non riceve soldi: il suo codice glielo vieta. Può consigliarci gratis, e lo sconto va ai suoi clienti.
Esempio: la torrefazione porta un bar che prende il Base. Il bar paga 50 € il primo mese e 100 € il secondo. Dopo il secondo pagamento la torrefazione riceve 100 €. Nel primo anno quel bar porta a MyCity 1.150 €.

**Cosa cambia per te.** I portatori hanno un motivo per parlare di MyCity. Il costo c'è solo quando un negozio paga davvero. Sui negozi entrati gratis non paghiamo nessuno.

**Cosa devi fare tu.** Scrivere «ok 317», oppure cambiare la cifra. Tocca i prezzi, quindi decidi tu. E dirmi tre cose sugli agenti che hai già: li paghi una volta per negozio o con una percentuale che continua? Quanti negozi ha portato ciascuno? MyCity è una società o una ditta individuale? Servono per inquadrarli bene.

**Cosa non ho verificato.** Il parere è di un agente, non di un avvocato, e i siti ufficiali di Garante e Normattiva da qui non si aprivano. Prima di firmare i contratti veri serve un avvocato.

Cosa cambia: ogni portatore sa cosa riceve prima di cominciare. MyCity paga un'azienda solo dopo aver incassato due mesi dal negozio che ha portato.
Se va bene: scrivo il registro dei fatti, le bozze del contratto di segnalazione e della convenzione con le associazioni per l'avvocato, e le righe dell'offerta nei messaggi della carta #316.

Dettagli: sezioni 7 e 8 di `consegne/strategia/2026-12-04-negozi-tramite-altri/STRATEGIA.md`. Il parere è in `D-verifica-legale.md`, leve da 3a a 3d. Le norme sono gli art. 1742 e 1751 del codice civile, Enasarco, il codice dei commercialisti dal 1/4/2024 e la ritenuta dell'art. 25-bis del DPR 600/73. Dal 05/12/2026 il primo mese dell'abbonamento è gratis per tutti (`pricing.abbonamento`).

---

### 🔴 #316 — Fai i primi tre contatti: la torrefazione col preventivo aperto, Vita in Centro e Confesercenti · ⏳ accodata 2026-12-04 14:53 · @relazioni-istituzionali

**In parole semplici.** Sono i primi tre portatori, scelti perché sono i più veloci a dire sì. La torrefazione ha già il preventivo di un agente, non ancora accettato, e porta il caffè a tanti bar. Vita in Centro ha oltre 200 soci, tutti nel centro. Confesercenti ha una presidente nuova che cerca progetti per i negozi di vicinato.
Il primo contatto con le due associazioni è una telefonata all'ufficio, non un'email. La verifica legale lo dice chiaro: un'email a chi non ci conosce è già pubblicità, anche se va a un'associazione. L'email parte dopo, quando ci dicono «mandateci una mail».
Esempio: chiami la segreteria di Vita in Centro, chiedi venti minuti col presidente e poi mandi l'email che ti chiedono, già pronta.

**Cosa cambia per te.** Se dicono sì, la prima settimana di gennaio le associazioni scrivono ai loro soci col loro nome. È proprio quando le luci di Natale si spengono e il bando del Comune chiude.

**Cosa devi fare tu.** Scrivere «ok 316». I numeri delle due associazioni sono quelli pubblici dei loro uffici. La torrefazione si chiama solo dopo che ha accettato il preventivo al banco (carta #321). La chiami tu o l'agente che l'ha visitata.

**Cosa non ho verificato.** I numeri delle associazioni sui loro siti ufficiali, che da qui non si aprono, e il nome del referente della torrefazione. E se l'offerta fra parentesi quadre resta: dipende dalla carta #317.

Cosa cambia: tre portatori sanno di MyCity entro l'11 dicembre, e possono parlarne ai loro soci e clienti a gennaio.
Se va bene: per ogni risposta preparo l'incontro (carta #319) e lo segno nel quaderno di relazioni istituzionali.

Dettagli: i testi sono nelle sezioni 2, 3 e 4 di `consegne/strategia/2026-12-04-negozi-tramite-altri/KIT-PORTATORI.md`. Le schede degli enti sono in `A-moltiplicatori-piacenza.md`. La regola sui contatti è la leva 2 di `D-verifica-legale.md`, cioè l'art. 130 del Codice privacy. Nomi e recapiti completi stanno nella pagina privata di Nicola, non nel repository pubblico.

---

### 🔴 #315 — Chiedi al Comune se il bando dei negozi del centro paga anche sito e social · ⏳ accodata 2026-12-04 14:53 · @relazioni-istituzionali

**In parole semplici.** Il Comune ha aperto un bando da 400.000 € per negozi, botteghe e bar del centro. Rimborsa il 60% delle spese, da 3.000 a 20.000 € per attività, e chiude alle 18 di lunedì 11 gennaio 2027. Le associazioni stanno già telefonando ai negozi per farli aderire all'Hub urbano, che è la condizione per chiederlo.
Otto fonti confermano il bando e citano la «digitalizzazione» fra le spese ammesse. Però il bando paga investimenti: non sappiamo se un canone mensile conta.
Esempio: se rientrano, un negozio che prende il Premium potrebbe metterlo fra le spese del suo progetto, accanto alla vetrina o agli arredi.

**Cosa cambia per te.** Se la risposta è sì, abbiamo il motivo più forte per cui un negozio del centro entra adesso. Se è no, lo sappiamo e non lo diciamo a nessuno. In nessun caso si promette l'esito del bando.

**Cosa devi fare tu.** Scrivere «ok 315». L'email è pronta: la mandi tu, o mi dici di mandarla dall'indirizzo di MyCity.

**Cosa non ho verificato.** Il testo ufficiale del bando: il sito del Comune da questa sessione non risponde. Il recapito dell'ufficio va preso dalla pagina del bando prima di mandare. In alternativa alla mail c'è lo sportello tecnico del Comune, il giovedì in via Beverora.

Cosa cambia: sappiamo se possiamo dire ai negozi del centro che il bando del Comune copre anche i servizi digitali.
Se va bene: con il sì scrivo la frase giusta nei messaggi ai soci. Preparo anche il preventivo della parte digitale per chi fa domanda. Con il no tolgo il bando da tutti i testi.

Dettagli: testo nella sezione 1 di `consegne/strategia/2026-12-04-negozi-tramite-altri/KIT-PORTATORI.md`. Fonti: comune.piacenza.it/it/news/bando-imprese, piacenzasera.it (ottobre 2026), unionecommerciantipc.it. Il recapito dell'ufficio è quello indicato nella pagina del bando. Domande su digital-desk.it/piacenza.

---

### 🔴 #314 — Firma la regola di neutralità per l'anno delle elezioni comunali · ⏳ accodata 2026-12-04 17:00 · @ad

**In parole semplici.** Fra metà aprile e metà giugno 2027 si vota per il Comune. La regola ha quattro righe. Stessi dati a maggioranza e opposizione. Niente eventi o foto col Comune da fine febbraio al voto. Nessun candidato usa il nome di MyCity. Gli accordi si fanno con le associazioni. Esempio: un candidato chiede i numeri dei negozi per un comizio, e li riceve come chiunque altro.

**Cosa cambia per te.** Nessuno può dire che MyCity sta con qualcuno, e il lavoro regge a un cambio di giunta.

**Cosa devi fare tu.** Scrivere «ok 314».

**Cosa non ho verificato.** Il giorno del voto non è fissato: fine febbraio è una data prudente.

Cosa cambia: MyCity resta fuori dalla campagna elettorale.
Se va bene: la regola entra nel registro dei fatti (`istituzioni.neutralita-elezioni-2027`).

Dettagli: sezioni 5 e 10 di `consegne/strategia/2026-12-04-chi-comanda-i-negozi/PIANI-ALTI.md`.

---

### 🟡 #313 — Fai preparare «il conto del commercio», senza pubblicarlo · ⏳ accodata 2026-12-04 17:00 · @bi-lead

**In parole semplici.** È un resoconto ogni tre mesi dei negozi di Piacenza su MyCity: quanti sono, quanti ordini, quanti euro spesi in città, via per via. Solo numeri sommati, e una via solo se ha almeno cinque negozi. Esempio: a maggio dice quanti negozi del centro vendono anche online.

**Cosa cambia per te.** Ai piani alti porti una cosa da dare, uguale per tutti.

**Cosa devi fare tu.** Scrivere «ok 313». Preparo il modello sui dati veri, privato, e faccio controllare il contratto coi negozi. Pubblicarlo è un'altra carta, con almeno dieci negozi vivi.

**Cosa non ho verificato.** Se il contratto coi negozi permette già di usare i numeri sommati.

Cosa cambia: il numero che manca agli enti è pronto.
Se va bene: ti porto una prova privata del primo resoconto.

Dettagli: sezione 7 del documento dei piani alti. Parere sul contratto: @legale-privacy. Dati in sola lettura da `orders` e `profiles`.

---

### 🔴 #311 — Telefona in una settimana alle quattro associazioni e alla Camera, per ascoltarle · ⏳ accodata 2026-12-04 17:00 · @relazioni-istituzionali

**In parole semplici.** Prima di proporre qualcosa, chiediamo cosa devono dimostrare quest'anno. Sono cinque telefonate nella stessa settimana: i direttori di Unione Commercianti, Confesercenti, CNA e Libera Artigiani, e il Punto Impresa Digitale della Camera. Nelle associazioni decide il direttore. Esempio: chiedi venti minuti al direttore e fai le cinque domande, sempre le stesse.

**Cosa cambia per te.** Sapremo cosa vuole ogni ente, e nessuna associazione si sentirà seconda.

**Cosa devi fare tu.** Scrivere «ok 311». Allarga la carta #316: quelle telefonate restano, con le sue condizioni.

**Cosa non ho verificato.** I nomi dei direttori vengono da fonti fino a luglio 2026: possono essere cambiati.

Cosa cambia: entro l'11 dicembre sappiamo cosa deve dimostrare ogni ente.
Se va bene: scrivo le risposte nel quaderno del reparto.

Dettagli: sezioni 4 e 8 del documento dei piani alti; i nomi solo sulla pagina di Nicola. Prima la telefonata, l'email solo se la chiedono.

---

### 🔴 #304 — Decidi come chiudere la falla di privacy trovata dalla radiografia · ⏳ accodata 2026-12-04 17:35 · @ad

**In parole semplici.** La radiografia del 4 dicembre ha trovato una falla che riguarda i dati di una persona. I dettagli non li scrivo qui, perché questo deposito è pubblico. Te li dice l'AD in chat, quando li chiedi.

**Cosa cambia per te.** Se è una violazione di dati personali, la legge dà 72 ore per avvisare il Garante. Le 72 ore partono dalla scoperta, il 4 dicembre verso le 12:50. Scadono quindi domenica 7 dicembre verso le 12:50.

**Cosa devi fare tu.** Prendere tre decisioni, anche in giorni diversi. La prima è rendere privato il deposito della memoria: è già la carta #274, e copre anche i dettagli di otto falle rimasti nella storia di alcuni rami pubblici. La seconda è dare il via a togliere quel dato dai file e dal Pannello, con un lavoro in un ramo che poi firmi. La terza è decidere col senior della privacy se avvisare il Garante, entro domenica 7 dicembre alle 12:50.

**Cosa non ho verificato.** Chi ha già visto quei file: da qui non si vedono le visite al deposito.

Cosa cambia: la falla si chiude e la scadenza di legge non passa in silenzio.
Se va bene: l'AD toglie il dato in un ramo e prepara col senior della privacy la valutazione per il Garante.

Dettagli: i dettagli stanno solo nella chat dell'AD della radiografia (`session_015BmpnW4QoDwhmAxcHqAVrd`), mai nei file. Le sessioni figlie non sono archiviate per non perdere le loro chat.

---

### 🟡 #301 — Dimmi quali flussi di n8n sono accesi e chi vede il foglio Clienti · ⏳ preparata 2026-12-04 16:25, accodata 2026-12-04 17:35 · @ad

**In parole semplici.** Dal codice non si vede quali flussi di n8n girano davvero. Da questo dipende quanto pesano alcuni difetti: per esempio l'avviso degli errori che sparisce quando si ricarica un flusso.

**Cosa cambia per te.** Con la risposta, i 9 gravi di N8N si mettono in ordine giusto.

**Cosa devi fare tu.** Due risposte: quali flussi sono accesi oggi su n8n, e se il foglio Clienti è condiviso con «chiunque abbia il link». Conviene che non lo sia.

**Cosa non ho verificato.** n8n vero e Google Drive: da qui non si vedono.

Cosa cambia: si riparano prima i flussi accesi.
Se va bene: l'AD mette i difetti dei flussi accesi in `LAVORO-APERTO.md`, in cima.

Dettagli: domande di N01 nel referto `consegne/radiografia/2026-12-04-quattro-repo/referti/N01.json`.

---

### 🔴 #300 — Firma i lavori del sito che toccano il database o archiviano pezzi · ⏳ preparata 2026-12-04 16:25, accodata 2026-12-04 17:35 · @ad

**In parole semplici.** Le sessioni che hanno letto il codice del sito «da vero senior» hanno proposto 422 semplificazioni. Quasi tutte si possono fare senza di te. Nove cose invece toccano il database vero o archiviano pezzi del sito, e una riaccende il pagamento con carta: quelle dieci le firmi tu.

**Cosa cambia per te.** Per esempio: le prime 71 migrazioni si possono unire in una base sola. Le sessioni hanno provato che il database ricostruito esce identico.

**Cosa devi fare tu.** Dieci risposte, che puoi dare a gruppi:
1. Le migrazioni 124, 126, 412 e 620 (e la 180, la 363 e la 999zb) sono tutte applicate in produzione? Se sì, si tolgono centinaia di righe di ripieghi fra bonifici, carrello e resi.
2. Lo sconto del ritiro in negozio vale sempre zero: lo togliamo o resta pronto?
3. Due funzioni nuove del database. La prima registra in una volta sola tutti gli ordini di un carrello pagato in contanti. La seconda gestisce gli avvisi di Stripe in un viaggio solo. Sono migrazioni: partono solo con la tua firma.
4. Comprimere le prime 71 migrazioni in una base unica, scrivendo una riga nel registro delle migrazioni della produzione prima del rilascio?
5. Storybook non lo costruisce nessuno, pesa il 30% dei pacchetti e porta 8 avvisi di sicurezza: lo archiviamo con le sue 19 storie?
6. Dodici documenti alla radice, cinque in docs, 131 mockup su 149 e 16 MB di foto delle consegne sono storia: li archiviamo fuori dal sito?
7. Il listino degli abbonamenti dell'agenzia vive in quattro posti: lo spostiamo in una casa sola che cambi dal pannello?
8. Dopo la 999zo restano 11 nomi di migrazione: come proseguiamo (per esempio con la data davanti)?
9. Il sito resta solo in italiano? Se sì, i pezzi della traduzione si archiviano.
10. Il pagamento con carta si riaccende solo dopo aver sistemato il suo percorso? Oggi, con la carta, un indirizzo vecchio della rubrica risulta fuori zona. La voce è già aperta nel registro del sito.

**Cosa non ho verificato.** Le sessioni hanno ricostruito il database da zero su una copia: quello in produzione nessuno l'ha aperto.

Cosa cambia: il codice del sito si accorcia di migliaia di righe, e le pulizie del database partono.
Se va bene: l'AD mette i lavori firmati nel piano in `consegne/audit/2026-12-04-qualita-codice-mycity.md` e li fa riparare una richiesta alla volta.

Dettagli: le domande 1-3 vengono da Q01, le 4-8 da Q04, la 9 da Q03b, la 10 da Q02b. I referti sono in `consegne/radiografia/2026-12-04-quattro-repo/referti/`.

---

### 🟡 #299 — Decidi otto cose della macchina che può firmare solo tu · ⏳ preparata 2026-12-04 16:25, accodata 2026-12-04 17:35 · @ad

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

**Cosa non ho verificato.** Da qui non vedo né le regole di GitHub né la produzione.

Cosa cambia: la macchina smette di dire verde su controlli che non gira più nessuno.
Se va bene: l'AD apre il lavoro scelto nel cantiere.

Dettagli: la domanda 1 viene da M02, M03 e N01. La 2 viene da M05. Le 3-6 vengono da M01, sulle voci AR-175, AR-982, AR-518, AR-825, AR-346 e AR-801. La 7 viene da M01b, sulla voce AR-351. La 8 viene da M03.

---

### 🟡 #298 — Rispondi alle domande sulle regole vecchie di soldi e calendario · ⏳ preparata 2026-12-04 16:25, accodata 2026-12-04 17:35 · @ad

**In parole semplici.** In più posti la macchina e il sito dicono ancora regole che hai cambiato. Per esempio, il registro dice ancora che il sito è pronto entro domenica 15 novembre.

**Cosa cambia per te.** Finché non rispondi, i senior lavorano sulla regola vecchia.

**Cosa devi fare tu.** Ci sono dieci domande: va bene anche qualche risposta per volta.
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

Dettagli: la domanda 1 viene da M03, le 2-6 da M05, le 7-9 da Q03 (voci Q03-051 e Q03-075), la 10 da G01.

---

### 🔴 #297 — Decidi chi fattura gli abbonamenti di SDG e cosa scrive il suo sito · ⏳ preparata 2026-12-04 16:25, accodata 2026-12-04 17:35 · @ad

**Aggiornamento 2026-12-10 14:05 (contabilita):** le domande 1 e 2 erano superate, perché davano per scontata la tua partita IVA e la fascia Base, che non si vende più. Sono riscritte qui sotto.

**In parole semplici.** Il sito di SDG non può andare online davvero così. Non dice chi è l'azienda, non ha un'email e non ha l'informativa privacy. Sono tre dei sette bloccanti trovati oggi.

**Cosa cambia per te.** Diventano veri il giorno che si accende l'email del modulo. Oggi il sito è solo su un indirizzo di prova, col modulo spento.

**Cosa devi fare tu.** Rispondere a quattro domande:
1. Oggi MyCity non ha partita IVA e non può fare fatture. Gli abbonamenti di SDG li vende e li fattura una SDG con partita IVA sua? Servono nome legale, sede e numero. Oppure, con la strada B che hai scelto l'11/12, chi ha l'abbonamento lo usa senza pagare finché MyCity non la apre?
2. Fino ad allora il sito mostra l'abbonamento a 100 euro al mese senza scrivere «IVA inclusa» né «più IVA», e senza un pulsante per pagare: va bene?
3. Le righe delle fasce (visita nel locale ogni mese, referente, risposta in 4 ore) sono confermate? Chi le fa?
4. Le bozze dei tre abbonamenti dicono al titolare «solo canone» e mettono la vetrina su MyCity dentro il canone. Il registro dice che MyCity è una scelta a parte, col 10% sul venduto. La frase viene dal sito: quale testo vuoi?

**Cosa non ho verificato.** Niente di legale: le risposte sono tue e del commercialista.

Cosa cambia: il sito di SDG potrà dire chi vende, a quale prezzo e cosa fa coi dati.
Se va bene: l'AD prepara i testi del sito e delle bozze, e li porta in anteprima prima di accendere l'email.

Dettagli: G01-001, G01-002, G01-003, G01-004, N01-003, G01-025 nei referti G01 e N01; card #269.

---

### 🔴 #296 — Approva i 100 € di pubblicità per i negozianti · ⏳ accodata 2026-12-04 00:10, riscritta 2026-12-04 01:02 · @ads-performance

> **Nota dell'AD, 2026-12-06 22:12.** Nicola ha chiesto se le sponsorizzazioni posso farle io. Oggi no. La chiave Meta di n8n legge i risultati ma non crea inserzioni, non ha un account pubblicitario e non vede la pagina di MyCity. I tre passi che servono a Nicola sono nel lavoro aperto, alla voce della campagna. Finché mancano, le fa partire lui da Gestione inserzioni.

**In parole semplici.** Hai deciso 100 € di pubblicità per «Piacenza resta accesa», tutti in sponsorizzazioni. La campagna parla solo ai titolari, quindi la pubblicità va solo a chi ha un'attività a Piacenza o entro 10 km.
Esempio: il reel del lancio, lunedì 7 dicembre, va in pubblicità per sette giorni a 3 € al giorno, cioè 21 €. Chi lo guarda trova un pulsante per scriverci ENTRO in privato.

**Cosa cambia per te.** Il lancio arriva a negozianti che non ci conoscono ancora. Contiamo i messaggi ENTRO e i negozi entrati, non i mi piace.

**Cosa devi fare tu.** Leggere il piano e scrivere «ok 296». Prima del 7 dicembre servono i profili aperti (card #285), un account Meta Business e un tuo metodo di pagamento. Ogni sponsorizzazione la fai partire tu da Gestione inserzioni: io ti dico quando e con quali impostazioni.

**Cosa non ho verificato.** Il numero di titolari raggiunti e il prezzo di ogni messaggio: Meta li mostra solo con l'inserzione pronta. E i nomi dei gruppi di titolari su Meta, che cambiano spesso.

Cosa cambia: 100 € in tutto, al massimo 3 € al giorno, solo ai titolari di Piacenza. Una sponsorizzazione si ferma se un messaggio costa più del doppio che nel lancio. Il finale del 28 gennaio si sponsorizza solo se le vetrine accese sono più di una: se no, i suoi 4 € tornano nella riserva.
Se va bene: lunedì 7 dicembre alle 20:30, appena esce il lancio, ti mando le impostazioni della prima sponsorizzazione.

Dettagli: il piano è `consegne/social/campagne/2027-01-piacenza-accesa/PIANO-PUBBLICITA.md`. Il budget è nel registro dei fatti, `social.ritmo`.

---

### 🔴 #294 — Chiedi a Pane Quotidiano il sì per la prima vetrina accesa · ⏳ accodata 2026-12-03 23:20, riscritta 2026-12-04 01:43 · @content-social

**In parole semplici.** Nella campagna c'è una via disegnata: ogni vetrina accesa è un negozio entrato su MyCity. Giovedì 10 dicembre esce il benvenuto a Pane Quotidiano (card #287). La stessa sera la sua vetrina può diventare la prima accesa, col nome sulla tenda. Serve il suo sì, e conviene chiederlo nello stesso messaggio della #287.

**Cosa cambia per te.** Per un negoziante vedere un collega già dentro conta più di qualunque frase. La prima vetrina accesa è la prova che MyCity c'è davvero.

**Cosa devi fare tu.** Mandargli il messaggio già scritto entro mercoledì 9 dicembre. Lo trovi nel documento della campagna, sezione «I messaggi pronti». Poi dimmi cosa ha risposto.
Se non risponde entro mercoledì 9 alle 20:00, propongo che il silenzio valga come no: la storia del 10 dicembre esce senza il suo nome, rifaccio le voci dei reel del 7 e del 28 gennaio, e se poi dice sì rimonto tutto. Se preferisci un'altra regola, dimmelo.

**Cosa non ho verificato.** Che Pane Quotidiano voglia anche ripubblicare la storia: il messaggio glielo chiede, ma è facoltativo.

Cosa cambia: la prima vetrina accesa nella via di MyCity è un negozio vero, già dal 10 dicembre.
Se va bene: segno il sì con data e ora, e si montano i sette pezzi col suo nome, che fino ad allora restano da parte. Se dice no, cambio il file delle vetrine e i testi della via cambiano da soli: la via resta buia e lo dice, finché un altro negozio non entra. Rifaccio intere le voci dei reel del 7 e del 28 gennaio, con lo stesso strumento del resto. Se entra un altro negozio e dice sì, il suo nome va in tutti i testi della via al posto di Pane Quotidiano.

Dettagli: il numero e i nomi stanno in `consegne/social/campagne/2027-01-piacenza-accesa/vetrine.json` (`confermato: false` finché non risponde); poi `bash rimonta-tutto.sh --solo-via`. Con `N = 0` cambiano `mc-2026-12-10-storia-4`, `mc-2027-01-06-feed` (scena 3), `mc-2027-01-07-feed` (voce della scena 3), `mc-2027-01-28-feed` e `mc-2027-01-28-storia-2`; i post della via (`dicembre-via-se-cresce.json`, `gennaio-riserve.json`) non escono.

---

### 🔴 #293 — Ricarica vast.ai di 10 $ per le foto e le clip della campagna · ⏳ accodata 2026-12-03 23:20, riscritta 2026-12-04 01:02 · @ad

**In parole semplici.** Per la campagna servono foto realistiche e clip video da 5 secondi: 102 foto e 41 clip in tutto. Dicembre ne chiede 9 di foto e 5 di clip, gennaio 93 di foto e 36 di clip. Si fanno su vast.ai, come le settimane 3 e 4 di dicembre.
La stima resta al massimo 10 $: le settimane 3 e 4 sono costate circa 4,69 $ per 112 pezzi. Il credito su vast.ai era 5,18 $ il 3 dicembre alle 23:20.
Questa spesa è a parte dai 100 € di pubblicità, che hai detto sono solo per le sponsorizzazioni.

**Cosa cambia per te.** Con la ricarica la campagna esce con le foto realistiche, come chiede lo standard Premium. Per il lancio del 7 dicembre le foto servono entro domenica 6.

**Cosa devi fare tu.** Ricaricare vast.ai di 10 $ e scrivere «ok 293». Le foto e le clip le fa la sessione nuova che rifà i video col metodo nuovo.

**Cosa non ho verificato.** Il costo vero delle clip: la stima di 3-4 minuti a clip non è ancora provata.

Cosa cambia: le foto realistiche e le clip della campagna, per al massimo 10 $.
Se va bene: la sessione nuova parte dalle foto del 7 e dell'8 dicembre, poi fa gennaio.

Dettagli: le foto sono nei campi `foto_ai` dei calendari, le clip in `video_ai`.

---

### 🔴 #292 — Dimmi se la campagna per i negozianti parte il 7 dicembre · ⏳ accodata 2026-12-03 23:20, riscritta 2026-12-04 01:17 · @ad

> **Nota dell'AD, 2026-12-04 14:53.** Nicola oggi ha chiesto di far entrare i negozi tramite altri, senza andare lui nei negozi. Quindi la riga «passare in negozio da chi dice sì» qui sotto non vale più. Chi scrive ENTRO riceve il link per iscriversi da solo, oppure lo richiama un agente. La campagna resta com'è. Strategia: `consegne/strategia/2026-12-04-negozi-tramite-altri/STRATEGIA.md`, carte #315-#319.

**In parole semplici.** «Piacenza resta accesa» ora parla solo ai titolari, come hai deciso alle 00:10: deve convincere i negozi a entrare su MyCity. Parte lunedì 7 dicembre e va fino al 31 gennaio.
La frase è: le luci di Natale si spengono il 6 gennaio, la tua vetrina può restare accesa. Ogni pezzo risponde a una paura del negoziante con un fatto: quanto costa, chi fa il lavoro, chi consegna, di chi sono i clienti. L'invito è sempre lo stesso: scrivere ENTRO in privato.
Esempio: lunedì 7 dicembre alle 20:30, a negozio chiuso, esce il reel del lancio. Si apre con «Il 6 gennaio queste luci si spengono», per chi ha un negozio a Piacenza. Dice che i clienti possono ordinare anche a negozio chiuso, che entrare non costa niente e che pagina e consegne le facciamo noi.
La versione per i cittadini è archiviata. SDG resta com'è: lo rifai tu in una sessione nuova.

**Cosa cambia per te.** Ogni messaggio ENTRO è un titolare che vuole sapere di più. Il tuo lavoro è rispondere coi messaggi pronti e passare in negozio da chi dice sì. A dicembre molti diranno «a gennaio»: la campagna lo prevede.
Il ritmo resta quello che hai deciso. La campagna prende il posto dei pezzi del 7 e dell'8 dicembre, e di una delle tre storie di ogni sera. La via di MyCity esce solo quando si accende una vetrina nuova.

**Cosa devi fare tu.** Leggere il documento della campagna e scrivere «ok 292» entro domenica 6 dicembre, oppure dirmi cosa cambiare. Poi, quando vuoi, tre decisioni.
- L'app da installare e lo scarico dei contatti dei clienti: oggi sul sito non ci sono, e i pezzi non li dicono più. Se li fai costruire, li rimetto.
- L'avviso sul telefono a ogni ordine: su Android funziona, su iPhone non è provato. Oggi i pezzi dicono solo che l'email si legge anche dal telefono. Se lo provi su un iPhone vero e arriva, lo rimetto.
- Il paragone con le piattaforme di consegna, che chiedono dal 15 al 30%: è pubblicità che confronta, e l'ho tolto. Con il tuo ok lo rimetto in cinque pezzi.

**Cosa non ho verificato.** Il collaudo indipendente ha trovato 7 errori gravi e 18 minori. Il ricontrollo ne ha trovati altri 11, nati dalle correzioni. Sono corretti tutti, e un secondo ricontrollo è in corso. Il sito l'ho letto com'era il 3 dicembre alle 22:22. Le voci rifatte non le ho ascoltate. Foto e video non li ho visti: sono quelli della card 293, qui sopra.

Cosa cambia: dal 7 dicembre MyCity ha una campagna di otto settimane che chiede ai negozi di Piacenza di entrare, e ti porta i messaggi di chi è interessato.
Se va bene: la sessione nuova monta i video col metodo nuovo prima del 7.

Dettagli: il documento è `consegne/social/campagne/2027-01-piacenza-accesa/CAMPAGNA.md`. Dicembre: `consegne/social/mycity/calendario-campagna-dicembre-2026.json`, 28 pezzi tutti con `sostituisce`. I 3 post della via: `dicembre-via-se-cresce.json`. Collaudo: `consegne/social/collaudo-campagna-titolari.md`. Interruttore del paragone: `CONFRONTO` nei due generatori. Gennaio: `consegne/social/mycity/calendario-gennaio-2027.json`. L'archivio dei cittadini: `campagne/2027-01-piacenza-accesa/archivio-versione-cittadini/`.

---

### 🔴 #288 — Guarda la prima settimana dei social e dimmi cosa può uscire · ⏳ accodata 2026-12-02 20:10 · @content-social

**Aggiornamento 2026-12-10 14:05:** i clienti veri sono solo Pane Quotidiano e SDG, gli altri nomi erano prove. Nessun pezzo cita IVA, fattura o quei negozi. I prezzi non cambiano. Finché non c'è la partita IVA, nessun testo parla di fatture o di pagamenti da fare adesso.

**Aggiornamento 2026-12-08 01:25:** per MyCity la settimana che parte è quella dell'8-15 dicembre, nella card #332. Le storie della sera e il carosello della campagna sono stati rifatti; i pezzi base 3-7/12 mai usciti fanno da riserva.

**Aggiornamento 2026-12-03 00:25:** tre pezzi di SDG del 5 dicembre erano montati coi prezzi vecchi (300, 600 e 900 euro). Sono il carosello «Quanto costa…» e due storie, il quiz e la storia sullo sconto del primo mese. Il 3/12 il calendario era passato a 100, 200 e 300 euro. **Dal 05/12/2026 il listino è cambiato ancora:** versione gratis con un limite al mese e un abbonamento solo da 100 euro, primo mese gratis (`pricing.abbonamento`). I testi del calendario si riscrivono, e i file già montati coi prezzi vanno rifatti prima di uscire. I due pezzi del 15 dicembre non sono ancora montati: nasceranno già coi prezzi nuovi.

**In parole semplici.** La prima settimana dei social di MyCity e di SDG è montata: dal 3 al 9 dicembre, un contenuto nel feed e tre storie al giorno per ogni marchio. Sono 56 pezzi: 14 nel feed e 42 storie. Ogni pezzo ha il suo file con la didascalia per Instagram e Facebook, il testo per TikTok e gli hashtag.
Esempio: giovedì 3 dicembre alle 18:30 MyCity apre col reel «Una città resta accesa a turno».

**Cosa cambia per te.** Niente è uscito. Esce solo quello che approvi, e solo dopo che i profili esistono (card #285).

**Cosa devi fare tu.** Guardare i pezzi e rispondere «ok 288», oppure dirmi la data dei pezzi da cambiare. Per gli adesivi delle storie (sondaggi, quiz, link) nel file di ogni storia c'è scritto quale mettere dall'app.

**Cosa non ho verificato.** La musica non l'ho ascoltata: da qui non sento l'audio, ho misurato solo il volume. Le foto sono fatte con l'AI e portano la scritta «Foto creata con l'AI»: all'uscita va accesa anche l'etichetta della piattaforma. Il collaudo indipendente ha fermato 10 pezzi su 56, e sono stati corretti tutti (`consegne/social/collaudo-settimana-1.md`). Resta una sola scelta tua: cosa include ogni abbonamento di SDG, nel carosello del 5 dicembre. Finché non lo confermi, il testo resta senza quantità.

Cosa cambia: dal 3 dicembre MyCity e SDG pubblicano ogni giorno un reel o un carosello e tre storie, su Instagram, Facebook e TikTok, senza spendere in pubblicità.
Se va bene: preparo la seconda settimana (10-16 dicembre) con le foto realistiche, se la chiave c'è.

Dettagli: file in `creativi/studio-social/output/<marchio>/<giorno>/<id>/` (non nel deposito: sono video pesanti), calendari `consegne/social/mycity|sdg/calendario-30-giorni.json`, strategia `consegne/social/STRATEGIA-SOCIAL.md`.

---

### 🔴 #287 — Chiedi a Pane Quotidiano se possiamo presentarlo sui social · ⏳ accodata 2026-12-02 20:10 · @content-social

**In parole semplici.** Tre contenuti di MyCity nominano Pane Quotidiano, l'unico negozio vero. Sono la presentazione del 10 dicembre e due prodotti della settimana: il kefir di capra il 17 e il pesto bio il 28. Usano solo il nome, l'indirizzo e le pagine del negozio su MyCity, senza prezzi e senza persone. Prima di nominarlo serve il suo sì.

**Cosa cambia per te.** Se dice sì, il video può uscire anche sul suo profilo come post in collaborazione, e lo vedono i suoi clienti.

**Cosa devi fare tu.** Mandargli il messaggio già scritto, a voce o su WhatsApp: `consegne/social/mycity/messaggio-pane-quotidiano.md`. Poi dirmi cosa ha risposto.

**Cosa non ho verificato.** Se Pane Quotidiano ha un profilo Instagram o Facebook suo.

Cosa cambia: il primo negozio di MyCity diventa il volto dei social, e il suo pubblico scopre MyCity.
Se va bene: segno il sì con data e ora; se dice no o non risponde entro il 9 dicembre, cambio i tre pezzi con pezzi senza nome.

**Aggiunta 2026-12-04 12:30 (@regista-virale).** Chiedi anche tre riprese verticali col telefono: mani al lavoro, pane in vetrina, una frase del titolare col suo consenso scritto.

---

### 🔴 #285 — Apri i profili social di MyCity e di SDG · ⏳ accodata 2026-12-02 20:10 · @marketing

**Aggiornamento 2026-12-08 01:25:** i profili di MyCity sono nati l'8/12 alle 00:23: Instagram mycity.pc, TikTok @mycity054, pagina Facebook «mycity» (fatto `social.profili-mycity`). Nome, bio e foto pronti in `consegne/social/mycity/profili-2026-12-08.md`. Restano da aprire quelli di SDG. Il collegamento al pubblicatore è la card #333.

**In parole semplici.** Per pubblicare servono sei profili: Instagram, Facebook e TikTok per MyCity, e gli stessi per SDG. Non so se qualcuno esiste già. Per MyCity ho proposto `@mycity.piacenza`.

**Cosa cambia per te.** Con i profili aperti si comincia il 3 dicembre, o il giorno dopo che li apri. I calendari slittano da soli.

**Cosa devi fare tu.** Aprire i profili come «account aziendale» e pubblico, con «Piacenza» nel nome e nella bio. Su Instagram e Facebook collega le pagine a Meta Business Suite, così un solo caricamento esce su tutti e due. Poi dimmi i nomi scelti, così li scrivo nei contenuti e nel sito di SDG.

**Cosa non ho verificato.** Se i nomi sono liberi.

Cosa cambia: MyCity e SDG hanno una casa sui social e possono pubblicare ogni giorno.
Se va bene: aggiorno i nomi nei file, e quando le pagine sono collegate a Meta propongo di farle pubblicare dal flusso che già pubblica per i clienti.

---

### 🔴 #284 — Crea la chiave anti-robot vera di Cloudflare e mettila su Vercel · ⏳ accodata 2026-12-02 21:06 · @ad

**In parole semplici.** Quando entri nel sito, un riquadro di Cloudflare controlla che sei una persona e non un programma. Oggi quel riquadro usa la chiave di prova di Cloudflare. È la scritta «Solo per test» che si vede nella pagina di accesso. Una chiave di prova lascia passare tutti, quindi oggi il controllo non ferma nessun programma.

**Cosa cambia per te.** Con la chiave vera, i programmi che provano mille password vengono fermati all'accesso, alla registrazione e ai contatti. Le persone vere non vedono differenze.

**Cosa devi fare tu.** Primo passo, su Cloudflare: nel menu Turnstile aggiungi un widget. Nome «MyCity», dominio www.mycity-marketplace.com, modalità «Managed». Cloudflare ti dà due chiavi: quella del sito e quella segreta. Secondo passo, su Vercel nel progetto mycity: la chiave del sito va in `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, quella segreta in `TURNSTILE_SECRET_KEY`. Solo Production, e sulla segreta la spunta Sensitive. Terzo passo: rifai la pubblicazione, perché la chiave del sito entra nelle pagine solo con un rilascio nuovo. Le chiavi non vanno mai in chat.

**Cosa non ho verificato.** La scritta «Solo per test» l'ha vista la sessione che ha riparato l'accesso, nella tua foto del login. Io non ho letto i valori su Vercel, quindi non so se anche la chiave segreta oggi è quella di prova.

Cosa cambia: l'accesso, la registrazione e i contatti fermano davvero i programmi automatici, e la pagina di accesso non dice più «Solo per test».
Se va bene: apro la pagina di accesso e controllo che la scritta sia sparita.

Dettagli: le chiavi si leggono in `lib/env.ts` (`turnstileSiteKey`, `turnstileSecretKey`) e `lib/captcha.ts`. Segnalato nella NicolaeRotaru/mycity#406, unita il 2026-12-02 alle 20:57.

---

### 🔴 #283 — Cancella la palestra, il database di prova acceso dal 7 novembre · ⏳ accodata 2026-12-02 16:30 · @ad

**In parole semplici.** La palestra è il database finto che usavamo per provare il sito. Il suo database esiste dal 7/11 e costa circa 0,32 $ al giorno: finora circa 8 $. È fermo a 178 migrazioni su 291, e da questa sessione non si raggiunge. Così com'è non serve a niente.

**Cosa cambia per te.** La spesa si ferma. Per il giro con l'ordine vero la rifarei apposta, al passo col codice di oggi, solo quando la vuoi.

**Cosa devi fare tu.** Scrivi «ok 283» e la cancello io dal pannello del database. Oppure scrivi «tienila» se la vuoi usare a breve.

**Cosa non ho verificato.** Non ho guardato se il progetto Vercel della palestra ha altre spese: di solito un'anteprima non ne ha.

Cosa cambia: smette la spesa di circa 0,32 $ al giorno sulla fattura di Supabase.
Se va bene: tolgo anche la riga «Alla fine, con Nicola: cancellare il ramo del database di prova» dal lavoro aperto.

Dettagli: è il ramo Supabase `palestra` del progetto Mycity, `yilfozxodylguhcjdqvy`. La carta 232, firmata il 7/11, diceva: «la copia del database si cancella appena le prove sono finite». Cancellarlo è irreversibile: i dati finti si perdono, il codice no.

---

### 🔴 #282 — Archivia il negozio di prova «PROVA - Raquel Cafè», che i clienti vedono · ⏳ accodata 2026-12-02 16:30 · @ad

**In parole semplici.** Fra i 3 negozi che vede un cliente c'è «PROVA - Raquel Cafè». È il negozio della prova del 28/11: è approvato, non ha prodotti e dice «Chiuso ora» a ogni ora.

**Cosa cambia per te.** Il cliente vede solo i negozi veri: Pane Quotidiano e SDG Agenzia. Non si cancella niente: il negozio si sospende e si riattiva quando vuoi.

**Cosa devi fare tu.** In Admin → Utenti trovi «PROVA - Raquel Cafè» e premi «Sospendi». Oppure scrivi «ok 282» e lo sospendo io dal pannello di amministrazione.

**Cosa non ho verificato.** Non so se il sito di prova del Raquel Cafè, nato dall'abbonamento di prova, serve ancora a qualcuno per le prove dei siti dei clienti.

Cosa cambia: «PROVA - Raquel Cafè» sparisce dalla vetrina e dalla ricerca dei clienti; i suoi dati restano.
Se va bene: nella vetrina restano solo i negozi veri, finché non arriva il prossimo approvato.

Dettagli: profilo seller approvato il 28/11, 0 prodotti, `store_hours` vuoto, abbonamento Business di prova in `abbonamenti_servizi`. Letto in sola lettura il 2/12 alle 15:10.

---

### 🟡 #281 — Unisci la riparazione del titolare in verifica e scegli tre cose sul percorso del negozio · ⏳ accodata 2026-12-02 16:30 · @ad

**In parole semplici.** Mi hai chiesto di occuparmi di tutto il percorso, dall'agente al cliente che compra. Il percorso si ferma dopo la conferma del titolare: dei 2 che hanno confermato dal link, nessuno ha poi scritto partita IVA, chi firma, orari o prodotti. La parte che dipendeva dal sito l'ho riparata: il titolare in verifica apre «Dati del negozio» e legge cosa manca per essere approvato. Due collaudatori indipendenti l'hanno provata; le due bocciature sono corrette.

**Cosa cambia per te.** Al prossimo accesso il titolare di Te La Do Io legge: «Per approvare il tuo negozio ci manca la partita IVA e i dati di chi firma». Poi scrive tutto in una pagina sola. Il tuo avviso dice «ora si può approvare» solo quando è vero.

**Cosa devi fare tu.** La richiesta del sito è già unita, il 2/12 alle 21:05. Resta da rispondere a tre scelte, bastano le sigle. A1: la vetrina si compila da sola con orari, telefono e posizione che la scheda dell'agente ha già trovato (consiglio sì, in una sessione a parte col suo preventivo). A2: un negozio si vede sul marketplace solo con almeno un prodotto e gli orari (consiglio sì). A4: gli abbonamenti di SDG fuori dalle liste della home per i clienti (consiglio sì).

**Cosa non ho verificato.** Non l'ho visto in un browser vero: le pagine le hanno montate le prove con profili finti. L'ordine vero sul sito non l'ho fatto, per non scrivere un ordine finto nel database.

Cosa cambia: il titolare entrato dal link sa cosa scrivere per essere approvato, e tu sai quando puoi approvarlo.
Se va bene: con A1 parte la sessione della vetrina che si compila da sola; con A2 e A4 due riparazioni piccole sul sito.

Dettagli: richiesta del sito https://github.com/NicolaeRotaru/mycity/pull/408 · referto `consegne/audit/2026-12-02-percorso-intero.md` · storia in DECISIONI 2026-12-02 16:30.

---

### 🔴 #278 — Dai ai siti dei clienti il loro indirizzo nome.vercel.app · ⏳ accodata 2026-11-29 15:55 · @ad

**In parole semplici.** Hai scelto alle 15:10 che ogni cliente abbia un indirizzo tutto suo, per esempio raquel-cafe.vercel.app. Il codice è pronto e collaudato da due collaudatori diversi: tutti e due dicono che regge. Quando il sito di un cliente è pronto, il marketplace aggiunge il suo indirizzo al progetto su Vercel. A quell'indirizzo si vede solo il sito del cliente, e Google lo può mostrare. In più un lavoro automatico ogni 10 minuti raccoglie i siti finiti: prima andavano online solo quando aprivi «Ordini di SDG».

**Cosa cambia per te.** Il titolare vede e manda ai clienti l'indirizzo nuovo. Le attività di prova (il nome comincia con «PROVA») restano all'indirizzo vecchio, nascosto a Google. Oggi l'unico sito pronto è «PROVA - Raquel Cafè», quindi per adesso nessun sito prende l'indirizzo. Il primo indirizzo arriverà con un cliente che ha detto sì.

**Cosa devi fare tu, in quest'ordine.** La richiesta mycity numero 390 è già unita: il codice è online e aspetta la chiave. Primo passo, su Vercel: la tua foto in alto a destra → Account Settings → Tokens → Create. Nome «siti dei clienti», Scope «nicolaerotaru's projects», scadenza 1 anno. Secondo passo: nel progetto mycity apri le variabili d'ambiente (Environment Variables) e aggiungi `SITI_VERCEL_TOKEN`. Ambiente solo Production, con la spunta su Sensitive. La chiave non va mai in chat. Terzo passo: «Migrazioni a mano» con la 999zh. Finché non c'è la chiave non cambia niente: i siti restano all'indirizzo vecchio.

**Cosa non ho verificato.** Non ho mai chiamato Vercel davvero. Due cose si vedranno solo con un cliente vero. La prima: se Vercel accetta un nome .vercel.app scelto da noi. La seconda: se l'indirizzo è aperto a tutti. Se rifiuta, il lavoro automatico diventa rosso e lo scrive: non si rompe niente. La chiave apre tutti i progetti del tuo account Vercel, non uno solo.

Cosa cambia: ogni cliente vero che accetta ha il sito online da solo, al suo indirizzo nome.vercel.app, entro 10 minuti da quando l'AD finisce i testi (appena i lavori automatici sono accesi).
Se va bene: al primo cliente vero controllo che il suo indirizzo risponda, poi si passa al dominio vero per chi lo vuole.

Dettagli: https://github.com/NicolaeRotaru/mycity/pull/390 — `lib/agenzia/sito-finito/dominio.ts`, `indirizzo-vercel.ts`, `portiere.ts`, `app/sito-del-dominio/`, `app/api/cron/siti-dei-clienti/`, migrazione `999zh`. Il lavoro automatico rispetta il fermo `LAVORI_A_ORARIO`: finché è spento, l'indirizzo arriva aprendo «Ordini di SDG», un sito per volta. Storia in DECISIONI 2026-11-29 15:55.

---

### 🟡 #276 — Dimmi il sito del Raquel Cafè e scegli se ripariamo l'analisi che non trova i siti · ⏳ accodata 2026-11-28 13:23 · @ad

**Stato:** ▶️ VIA 2026-11-28 13:24 («Parti con la riparazione gratis nel sito e nei tenant»). La riparazione è nel sito: mycity#382, da unire. Restano a te: l'indirizzo del sito del Raquel (prova finale) e la chiave del browser di Google su Vercel.

**In parole semplici.** Il venditore incolla il link Google di un'attività e la macchina prepara la scheda da portare in negozio. Per la caffetteria di prova, Raquel Cafè in Piazza Duomo 23, la scheda ha scritto «sito: nessuno». Il sito invece c'è. L'analisi ha quattro modi per trovarlo, e qui sono andati a vuoto tutti e quattro. Il quinto modo, le fonti ufficiali di Google e Instagram, è spento perché mancano le chiavi.
Esempio vero: stamattina alle 10:02 e alle 10:04 la scheda del Raquel ha scritto «Instagram: non trovato». Alle 13:05 è successo lo stesso al Movida Cafè, il secondo bar di prova.

**Cosa cambia per te.** Oggi ogni attività che non sta sulla mappa libera esce «senza sito», anche quando il sito c'è. Così la scheda consiglia l'abbonamento sbagliato. E la bozza del sito nasce senza telefono, email e profili veri del locale.

**Cosa devi fare tu.** Tre cose, in ordine di importanza. Prima: scrivi all'AD l'indirizzo del sito del Raquel, e il profilo Instagram se lo conosci. Serve come prova per collaudare la riparazione. Seconda: metti la chiave del browser di Google su Vercel, nel progetto del sito. Il riquadro Google si accende da solo e il venditore vede il bottone del sito. Terza: scrivi «ok 276» se vuoi le riparazioni A e B del referto.

**Cosa non ho verificato.** Il sito vero del Raquel non l'ha trovato nemmeno l'AD: 14 ricerche sul web, e nessuna delle 14 lo mostra. Una guida di viaggio cita il profilo @raquel_cafe23, ma da qui Instagram è chiuso dalla rete. Non so se è il profilo giusto.

Cosa cambia: la scheda del venditore trova il sito e i profili che ci sono, e consiglia l'abbonamento giusto.
Se va bene: l'AD apre due richieste di unione, una nel sito e una in n8n. Le collauda sul sito del Raquel che gli scrivi tu.

Dettagli: referto `consegne/audit/2026-11-28-sito-e-social-non-trovati.md` (ad-mycity#1126). Riparazione A nel sito: `lib/agenti/sito.ts`, campo facoltativo «Sito o Instagram» nella pagina del venditore, passaggio del sito trovato dall'AD a `app/api/agente/aggiungi/route.ts`. Riparazione B: passo «pagine da leggere» nel flusso 14 di n8n. La chiave è `NEXT_PUBLIC_GOOGLE_MAPS_CHIAVE`, limitata al dominio. Instagram con l'API di Meta resta 🔴 a parte.

---

### 🟡 #275 — Guarda quanto del limite settimanale hai usato, prima di far ripartire la campagna dei 200 · ⏳ accodata 2026-11-27 06:21 · @ad

**Stato:** ⏳ in attesa.

**In parole semplici.** La campagna «i 200 risolti» ripara i difetti del sito con più sessioni in parallelo. Ha una regola: non usare più della metà del limite settimanale dell'account. Oggi è ferma, perché aspetta la tua autorizzazione a lavorare sul sito.
Esempio vero: alle 06:21 la scheda del collaudatore K01 mostrava il limite settimanale «in avviso». Da qui la percentuale non si vede. Verso le 02:00 avevi risposto all'AD «meno del 50%», con l'avviso già acceso. Da allora la campagna ha speso ancora, quindi l'AD te la richiede insieme all'autorizzazione.

**Cosa cambia per te.** Se sei sopra la metà, far ripartire adesso l'unione e i collaudi consuma la parte del limite che ti serve per il resto della settimana.

**Cosa devi fare tu.** Leggi la percentuale nello stesso posto indicato dalla carta 243 e scrivila all'AD. Sotto il 50%: la campagna riparte quando autorizzi la regia. Sopra il 50%: aspetta il rinnovo del limite.

**Cosa non ho verificato.** Non so se l'avviso scatta prima o dopo la metà del limite. Non so nemmeno quanto la campagna abbia pesato sul limite. I costi contati dalla regia sono circa 300 $ sui 3.000 del tetto, ma il limite si misura in un altro modo.

Cosa cambia: sai se la campagna dei 200 può ripartire adesso o deve aspettare il rinnovo del limite settimanale.
Se va bene: con la percentuale sotto la metà e la tua autorizzazione, la regia unisce i sette rami verdi e fa collaudare gli ultimi quattro.

Dettagli: scheda di K01 (`session_015BmpnXZw6B1LCCHKMiTyZb`), `rate_limit_info` seven_day `allowed_warning`. Diario: `consegne/riparazioni/2026-11-27-duecento/REGIA.md`, riga delle 06:21. Nata come 267 alle 06:21 sul ramo della campagna; all'unione con main il 267 era già preso, quindi diventa 275. La carta 243 chiedeva la stessa lettura per la settimana fino al 19/11: è superata da questa, e la chiude l'AD.

---

### 🔴 #274 — Decidi se rendere privati i repository della memoria e del sito · ⏳ accodata 2026-11-27 18:40 · @security

**Stato:** ⏳ in attesa di Nicola

**In parole semplici.** Il collaudo ha scoperto che tre repository su GitHub sono pubblici. Sono la memoria dell'AD, il sito MyCity e i flussi di n8n. Chiunque su internet può leggerli. Dentro la memoria ci sono le tue decisioni, i prezzi, i nomi dei clienti, le schede delle attività e, da oggi, l'analisi interna di SDG coi suoi punti deboli.
Per esempio: l'analisi di SDG dice «pochissimi clienti paganti» e nomina sette concorrenti. Oggi la può leggere anche uno di loro.

**Cosa cambia per te.** Con i repository privati li leggete solo tu e le sessioni dell'AD. Il sito e il Pannello continuano a pubblicarsi su Vercel, che legge anche i repository privati.

**Cosa devi fare tu.** Su GitHub, per ogni repository: Settings → General → Danger Zone → Change visibility → Private. Ti consiglio subito ad-mycity, che ha tutto. Per mycity e N8N controlla prima i minuti dei controlli automatici: sui repository privati il piano gratuito ne dà un numero limitato al mese, e quelli del sito sono tanti.

**Cosa non ho verificato.** Non so da quando sono pubblici, né se qualcuno li ha copiati: chi li ha già scaricati tiene la sua copia. Non ho guardato il tuo piano GitHub né i minuti usati dai controlli automatici.

Cosa cambia: la memoria dell'azienda e le analisi interne smettono di essere leggibili da chiunque.
Se va bene: riguardo se i flussi di lavoro e Vercel funzionano ancora coi repository privati, e te lo scrivo.

- **Colore:** 🔴. Quello che è già stato letto non torna indietro. Si toccano le impostazioni dei tuoi account.
- **Reparto:** security
- **Dettagli tecnici:** visibilità letta il 27/11 alle 18:35: mycity public, ad-mycity public, N8N public, SDG private. Collaudo: `memoria-squadra/security.md`, riga del 27/11. Alternativa più lunga: tenere i JSON del lavoro consegnato in una tabella Supabase con RLS invece che nel codice. La riscrittura della storia dei rami non basta, perché l'analisi è anche in ad-mycity, `consegne/sdg-premium/`.

---

### 🟡 #270 — Dimmi quali profili social ha SDG, o aprili, per far partire il piano di dicembre · ⏳ accodata 2026-11-27 18:20 · @content-social

**Stato:** ⏳ in attesa di Nicola

**In parole semplici.** Il piano Premium di dicembre per i social di SDG è pronto: 57 pezzi, tutti da approvare. Per pubblicarli servono le pagine. Cercando sul web non ho trovato né un profilo né una scheda Google di SDG.

**Cosa cambia per te.** Con le pagine collegate, i contenuti ti arrivano su Telegram come quelli del Tropico. Esce solo quello che approvi.

**Cosa devi fare tu.** Quattro risposte.
1. Quali pagine esistono già: Instagram, Facebook, LinkedIn, TikTok.
2. Il numero WhatsApp di SDG.
3. Se apriamo la scheda Google. È gratis, e ti serve un indirizzo vero per la verifica.
4. Se lunedì 14/12 mattina fai la «diagnosi dal vivo» per i titolari, e dove.

**Cosa non ho verificato.** I profili li ho cercati solo sul web aperto: se sono privati o nuovi, non li vedo. I tre post «prima e dopo» vogliono il consenso scritto del cliente, oppure un lavoro di SDG stessa.

Cosa cambia: SDG comincia a usare su di sé la stessa tecnologia che vende, col piano Premium.
Se va bene: produco i primi sette contenuti coi colori del sito SDG e li metto nel Calendario da approvare.

- **Colore:** 🟡
- **Reparto:** content-social
- **Dettagli tecnici:** piano in `consegne/sdg-premium/social.json` e `social.md`. Per produrre si usa la skill `contenuti-cliente`, che crea `clienti/sdg.json` nel repo N8N. La pubblicità su Meta (circa 150 € proposti) resta 🔴 a parte.

---

### 🔴 #269 — Metti i contatti veri nel sito SDG prima di pubblicarlo · ⏳ accodata 2026-11-27 18:20 · @ad

**Stato:** ⏳ in attesa di Nicola

**In parole semplici.** Il sito SDG rifatto per il Premium è pronto: parla alle attività locali di Piacenza, ha ancora i tre abbonamenti del 2/12 (nella SDG#3): col listino del 05/12/2026, versione gratis e un abbonamento solo da 100 euro, la pagina dei prezzi va rifatta prima di unire. Non c'è niente di inventato. Ma email e WhatsApp sono vuoti, quindi il modulo dei contatti resta spento.

**Cosa cambia per te.** Con i contatti veri, chi apre il sito può chiedere la diagnosi gratuita e scriverti su WhatsApp.

**Cosa devi fare tu.** Tre cose.
1. Dimmi l'email e il numero WhatsApp di SDG.
2. Dimmi il dominio, se ce l'hai.
3. Dimmi se i prezzi sono con l'IVA o senza.
Per Vercel: la sessione del sito del Caffè di Piacenza ti ha chiesto un token e dice di avere il tuo via a pubblicare. Pubblicare è un tuo via, e va dato dall'ultimo commit del ramo.

**Cosa non ho verificato.** Il modulo non l'ho provato su una posta vera. Nessun controllo coi validatori di Google.

Cosa cambia: il sito SDG può andare online con contatti che funzionano.
Se va bene: metto i dati, rifaccio il collaudo e il sito si pubblica dal ramo, poi la sua pagina compare dentro «Sito web» di SDG su MyCity.

- **Colore:** 🔴 (pubblicazione e dati veri)
- **Reparto:** ad
- **Dettagli tecnici:** repo NicolaeRotaru/SDG, ramo `ccr-3e25a9cc-8rdzdt`, ultimo commit 1fb96b3. Campi in `src/lib/site.ts`: `email`, `whatsapp`, `phone`, `socials`; su Vercel la variabile `NEXT_PUBLIC_SITE_URL`.

---

### 🟡 #267 — Carica su n8n i controlli sui contenuti già usciti o cambiati · ⏳ accodata 2026-11-27 15:21 · @builder-automazioni

**Stato:** ⏳ in attesa di Nicola

**In parole semplici.** Parlo del flusso di n8n che mette nel Calendario i contenuti dell'AD da approvare su Telegram. Oggi, se l'AD ripropone un contenuto già uscito con lo stesso nome di riga, il flusso lo rimette da approvare. Un tocco su Approva lo farebbe uscire due volte.
Per esempio: un post del Tropico pubblicato sabato e riproposto domenica tornerebbe in coda come nuovo.

**Cosa cambia per te.** Col controllo caricato, un contenuto già uscito ferma il flusso con «riga già pubblicata: usa un id nuovo». Un contenuto già approvato e riproposto torna da approvare, come hai deciso oggi verso le 14:50, e la domanda su Telegram te lo dice. Le note di prima restano.

**Aggiunta delle 21:02.** Anche il tasto Approva cambia. Un tasto vecchio non approva più una didascalia cambiata. Rifiuta vale sempre. I tasti Approva dei contenuti già in attesa smettono di valere: per quelli usi «Approva tutti».

**Cosa devi fare tu.** Scrivere «ok 267». Se vuoi, prima guarda le richieste di unione NicolaeRotaru/N8N#34 e NicolaeRotaru/N8N#37.

**Cosa non ho verificato.** Il flusso nuovo non è mai girato sul Calendario vero: le prove usano un foglio finto con il codice vero di n8n. Dopo il caricamento faccio una prova sola, su una riga di prova, e te la mostro.

Cosa cambia: il flusso vivo «AD · Proponi nel Calendario» guarda la riga prima di scriverla, e un contenuto già uscito non può più tornare da approvare.
Se va bene: l'AD prova il flusso su una riga di prova già pubblicata, ti mostra l'errore che ferma tutto, poi ripropone i contenuti del Tropico come al solito.

- **Colore:** 🟡
- **Reparto:** builder-automazioni
- **Dettagli tecnici:** flusso n8n `q940FBnc4sfqdneZ` (resta spento, si avvia a mano). Al via, quattro passi. ① Si leggono foglio e chat dal flusso vivo. ② Si genera il flusso con `node flussi/ad-studio/consegna.mjs proponi --json --foglio … --chat …`, dal main del deposito N8N: contiene il commit `a05bbb7`, unito con la N8N#34. ③ Si aggiorna il flusso su n8n. ④ Si confrontano i 17 nodi con quelli generati. Con la N8N#37 cambia anche «AD · Tasti su Telegram» (`zSRD1vaX2SDyDgBm`, acceso). I due flussi si generano dallo stesso commit e si caricano insieme. Se ne entra uno solo, ogni tasto Approva risponde «non è più uguale».

---

### 🔴 #265 — Apri Google Cloud e DataForSEO per il rapporto dell'imprenditore, e di' se accetti il rischio sulle recensioni · ⏳ accodata 2026-11-26 14:55 · @builder-automazioni

**Stato:** ⏳ in attesa di Nicola (corretta alle 14:58 col parere legale)

**In parole semplici.** Il rapporto sulle attività che si iscrivono userà fonti a pagamento. Alle 14:45 del 26/11 ne hai approvate tre. Il parere legale delle 14:53 ne tiene due. Le sessioni costruiscono i pezzi spenti: si accendono quando ci sono le chiavi.
Per esempio: per La Ragazzetta il riquadro ufficiale di Google mostrerebbe la sua scheda, che il web non ha trovato.

**Cosa cambia per te.** Google resta gratis sotto le sue quote, ma i suoi dati non si salvano: si vedono solo nel riquadro di Google. TripAdvisor resta spento finché non arriva un sì scritto. DataForSEO chiede 50 dollari di ricarica, una volta sola, e il rischio verso Google resta nostro.

**Cosa devi fare tu.** Primo: dire se accetti il rischio di DataForSEO sulle recensioni; il legale consiglia sì, tenendo solo i temi. Secondo: su Google Cloud, nel progetto della chiave PageSpeed, attiva «Places API (New)» e «Places UI Kit», crea una chiave e metti un avviso di spesa a 10 euro. Terzo: apri DataForSEO e fai la ricarica. Le chiavi vanno nelle credenziali di n8n, mai in chat; i nomi esatti li porta la sessione dei flussi. Quarto: fai rileggere il parere a un legale abilitato.

**Cosa non ho verificato.** Il legale ha letto le pagine di TripAdvisor e DataForSEO solo di seconda mano. Il prezzo del riquadro di Google non l'ho controllato.

Cosa cambia: il rapporto di ogni attività nuova mostra la scheda Google in diretta e i temi di tutte le recensioni, invece del solo sito.
Se va bene: l'AD rifà l'analisi di La Ragazzetta e di Ora del Gusto e ti mostra la differenza.

---

### 🟡 #262 — Guarda la radiografia a onde e dimmi due scelte prima della prima radiografia · ⏳ accodata 2026-11-24 21:58 · @ad

**In parole semplici.** La radiografia del sito ora lavora come le onde della riparazione. Prima ricontrolla i difetti aperti, che è il modo più economico di chiuderli, poi cerca quelli nuovi.
Per esempio: il 21/11 il ricontrollo ha guardato 459 voci aperte e ne ha chiuse 117, a circa 1,1 $ l'una.

**Cosa cambia per te.** Nessuna radiografia parte da sola: la prima chiede il tuo «via» sul preventivo. Prima di quel via servono due tue scelte.

**Cosa devi fare.**
- Dire se tenere ultracode sulle sessioni che cercano difetti nei temi a rischio alto: soldi, accessi e dati. Costa circa il doppio per quelle sessioni.
- Dire se vuoi il freno sul numero di agenti anche nella macchina. Va incollato a mano nelle impostazioni, e puoi farlo solo tu.
- Unire la richiesta di unione della radiografia a onde, quando ti va bene.

**Cosa non ho verificato.** Nessuna radiografia vera ha ancora usato queste regole: le hanno provate 63 prove automatiche e due collaudi.

**Cosa cambia:** la radiografia si lancia con le regole delle onde: oggi un ricontrollo costerebbe circa 86 $ per circa 78 difetti chiusi.
**Se va bene:** al tuo «via» parte il primo ricontrollo, e la sua misura vera corregge il preventivo dopo.

- **Colore:** 🟡
- **Reparto:** ad
- **Dettagli tecnici:** `consegne/audit/2026-11-24-radiografia-a-onde/lezioni.md`, ramo `ccr-aa319319-23ibpz`.
- **Ultracode:** si spegne con `prepara --ultracode no`.
- **Il freno:** `cervello/riparazione/freno-subagenti.mjs`, ruolo `cercatore`. Si aggancia in `.claude/settings.json` di ad-mycity, come nel sito.

---

### 🔴 #261 — Accendi il collegamento fra MyCity e n8n, e incolla la chiave per l'analisi del mattino · ⏳ accodata 2026-11-24 03:40 · @builder-automazioni

**In parole semplici.** Hai chiesto due cose, e sono pronte su n8n. La prima: quando un'attività si iscrive su MyCity, entra da sola nella scheda Clienti col lavoro del modulo 12. La seconda: l'analisi del marketplace che fa l'AD ogni giro, senza la radiografia, ora è il flusso n8n «17 · Analisi del marketplace» e ti arriva ogni mattina alle 8:10 su Telegram.
Esempio vero: stanotte ho provato il primo con Pane Quotidiano in modalità prova. Claude ha trovato indirizzo, telefono e orari, e la scheda è arrivata fino a «avrei scritto la riga, attivo = no». Costo 0,39 $.

**Cosa cambia per te.** Le nuove attività di MyCity non vanno più inserite a mano nella scheda Clienti: arrivano con attivo = no, e tu le correggi col modulo 12. Per ognuna ti arriva anche l'analisi del suo business (flusso 18): a che punto è per il primo incasso, cosa le manca, le prossime mosse e cosa chiedere al titolare. Ogni mattina trovi su Telegram i numeri del marketplace, i segnali scattati e cosa propone l'AD.

**Cosa devi fare tu.**
- Unire le richieste del sito in quest'ordine: mycity#309, poi #310, poi #311. Sono quelle della sessione «Servizi SDG». La mia #308 va bene in qualunque momento. Poi «Migrazioni a mano» per la 706, la 707 e la 708. Poi scrivere in Vercel tre variabili: `N8N_NUOVO_CLIENTE_WEBHOOK_URL`, `N8N_NUOVO_CLIENTE_SEGRETO` e `N8N_SCHEDA_CLIENTE_SEGRETO` (24/11 08:50: n8n manda la scheda del cliente al sito, che la mostra al venditore da confermare). Il valore del segreto è nel file che ti ho indicato in chat (n8n non lo rimostra). Se lo perdi, scegline uno nuovo e scrivilo in due posti: la credenziale «MyCity - Segreto nuovo cliente» in n8n e la variabile in Vercel.
- In n8n aprire la credenziale «Supabase MyCity - Marketplace (lettura)», incollare la chiave del database di MyCity e accendere il flusso 17.
- Decidere sull'API di Claude a pagamento. La tua regola dell'1/11 dice «non si paga MAI un'API di IA» (registro dei fatti, ad.uso-e-crediti). La ricerca del modulo 12, e quindi del 16, usa proprio l'API a pagamento, e dal 24/11 alle 03:35 il credito è finito. Senza credito il 16 non scrive schede: avvisa e basta. Il commento di Claude nel 17 e nel 18 l'ho già spento di serie.

**Cosa non ho verificato.** La chiamata vera dal sito a n8n non l'ho fatta: serve il rilascio. Il flusso 17 ha girato una volta dentro n8n alle 03:35, ma senza la chiave: i numeri veri del marketplace non li ha ancora visti. Il saldo del credito di Claude non lo vedo: so solo che alle 03:23 una chiamata è passata e alle 03:35 no.

**Trovato strada facendo.** Il controllo «pronto» del sito risponde 200 ma si dice «degradato»: 11 lavori automatici su 11 fermi, fra cui payout, email e notifiche, da circa 117 giorni. Il flusso 17 ora lo segnala in giallo.

Cosa cambia: ogni attività che si iscrive su MyCity entra nella scheda Clienti con attivo = no, e ogni mattina alle 8:10 arriva il giro dei numeri su Telegram.
Se va bene: dopo il primo giro col database vero si confrontano i suoi numeri con quelli del Pannello, e si decide se salvare il riassunto anche nella card del Pannello.

Dettagli: flussi n8n `xu0RPgoSNsDaP7xn` (16, acceso, MODALITA vero), `C5DH4QtG2YgKqYvK` (18, acceso, chiamato dal 16) ed `E9yH0gDDPe37fA8g` (17, spento). Il 18 usa la stessa chiave del database del 17: finché non la incolli, scrive «non misurato». Sorgenti in NicolaeRotaru/N8N, cartella `flussi/` (`LEGGIMI.md`). Sito: `lib/agenzia/flusso-n8n.ts`, `app/api/seller/apply/route.ts`. Indirizzo del webhook: `https://n8n-shdy.sliplane.app/webhook/mycity-nuovo-cliente`.

---

### 🟡 #260 — Unisci l'onda 5 del sito e rispondi alle sue domande quando hai tempo · ⏳ accodata 2026-11-17 13:15

**In parole semplici.** L'onda 5 ha riparato i difetti del sito con quattro riparatori. Si chiudono 10 difetti nuovi, e altri 10 erano già a posto dall'onda 4. La richiesta di unione è mycity#294, fuori bozza, con tutte le prove verdi.
Esempio vero: un fattorino sospeso non può più confermare un incasso in contanti.

**Cosa cambia per te.** Unendola, il sito prende le riparazioni. Le tre migrazioni nuove (540, 541, 572) restano da applicare sul database solo col tuo «ok migrazioni».

**Cosa devi fare tu.** Unire mycity#294 se ti va bene. Le domande dei riparatori non bloccano l'unione: sono 21, nei referti R30-R33 e nel controllo C05. Le più importanti:
- Quante consegne veloci può avere insieme un fattorino.
- Se il negozio va riaccreditato dopo un rimborso respinto dalla banca.
- Se «Annulla» resta sugli ordini già in viaggio o consegnati.
- Dopo quanti mesi si tolgono i dati di chi fa una segnalazione.
- Se rimettere i campi dell'indirizzo nel profilo o cancellare le colonne.

**Cosa non ho verificato.** Le 14 modifiche scritte dai riparatori e applicate nella richiesta non hanno avuto un collaudo voce per voce: le hanno provate i riparatori, le prove intere e il controllore C05.

Cosa cambia: unendo, 10 difetti del sito si chiudono nel registro e altre 14 correzioni entrano nel codice.
Se va bene: dopo l'unione si segnano le chiusure col programma delle chiusure, e l'onda dopo controlla le 14 correzioni.

Dettagli: quaderno `consegne/riparazioni/2026-11-12-sito-tutto/REGIA-ONDA-5.md`, collaudi K17 e K18, controllo C05. Una falla riservata è stata data a Nicola solo in chat.

---

### 🟡 #259 — Dimmi cosa fare dell'ordine del 13 novembre, fermo nel negozio da venerdì · ⏳ accodata 2026-11-16 01:41 · @operations

**Aggiornamento 2026-12-11 12:07:** questo ordine adesso sta nella carta #348, insieme agli altri 4 ordini aperti dello stesso account. Rispondi lì: una risposta decide tutti e 5.

**Numero cambiato il 17/11:** nella richiesta del giro del 16/11 (#974) questa carta era la #256. Quel numero era già della carta dell'onda 3, accodata il 15/11 alle 11:35, e la 257 e la 258 sono nate dopo. Il primo numero libero è 259.

Sul sito c'è un ordine nuovo, il secondo in tutto. È entrato venerdì 13/11 alle 14:56 su Pane Quotidiano: 11,95 €, da pagare in contanti alla consegna, fascia «oggi 16:30-18:00». Il negozio l'ha accettato dopo 44 secondi e l'ha segnato pronto 8 secondi dopo. Da allora è fermo lì: nessun fattorino l'ha preso, perché nel sito non c'è nessun fattorino approvato.

Esempio di cosa vuol dire: se è un cliente vero, aspetta da venerdì un pane che non arriva, e nessuno lo ha avvisato. I lavori automatici che manderebbero gli avvisi sono fermi dal 30 luglio. Se invece è la tua prova, va chiusa, così non resta un ordine aperto per sempre.

L'ordine l'ha fatto lo stesso account cliente del primo ordine di giugno, iscritto il 24 maggio. Per questo penso che sia una tua prova, ma non lo so.

Scegli una strada. (a) È una prova: annullala dal pannello dell'amministratore. (b) L'hai consegnato a mano: dimmelo, e ti preparo i passi per segnarlo consegnato e incassato. (c) È un cliente vero: chiamalo oggi, poi approva il tuo account da fattorino (carta #210, 15 minuti) e consegna.

Di quanto fidarsi: l'ordine e i suoi orari li ho letti dal database del sito stanotte alle 01:28. Chi c'è dietro l'account non lo so. Non ho toccato niente.

Cosa cambia: l'unico ordine aperto del sito si chiude, oppure diventa la prima consegna vera.
Se va bene: con la strada (c) è il primo ordine consegnato. Il passo dopo è il primo pagamento con la carta sul conto Stripe del fornaio, carta #182.

---

### 🟡 #258 — Rispondi alla fermata dell'onda 3: due modifiche piccole e un difetto dei pagamenti · ⏳ accodata 2026-11-16 08:50

**In parole semplici.** Il primo pezzo dell'onda 3 è finito: tutti i riparatori e i collaudatori hanno consegnato. Nel sito entrano R26 per intero e 4 voci di R14, con le prove del sito verdi, 10.445 su 10.445. Un ultimo controllore sta ricontrollando il tutto. Restano due scelte tue, più due cose da sapere.
Esempio vero: K11 dice che tre riparazioni vecchie reggono (R04-021, R07-021, R07-022). Restano aperte lo stesso, perché il programma che chiude le voci sceglie sempre il giudizio più severo, anche se è più vecchio.

**Cosa cambia per te.** Con la «a» della domanda 1 si chiudono 5 voci in più per circa 25 $. Con la domanda 2 decidi come chiudere un difetto grave dei pagamenti, che due giri di riparazione non hanno chiuso.

**Cosa devi fare tu.** Rispondi all'AD della chat 5 con due lettere, per esempio «1a, 2a».
- 1, due modifiche piccole alla macchina, costruite insieme in una sessione corta e collaudate da un'altra:
  - a: le faccio tutte e due. La prima: la guardia accetta una tua eccezione firmata quando un messaggio cita il codice dell'onda 2 (è il falso allarme di R27). La seconda: fra due giudizi pieni vince il più recente, e a parità di data il più severo. Entrano R27-013 e R27-017, e si chiudono le tre voci di K11. Circa 25 $ in tutto: 15 $ per le due modifiche e il loro collaudo, il resto per togliere da R27 le 4 riparazioni rotte, sistemare una prova comune e ripassare il controllore. Lo consiglio.
  - b: solo la guardia, quindi solo le 2 voci di R27. Circa 20 $, col lavoro su R27 e il controllore.
  - c: nessuna delle due. Le 5 voci aspettano il resto dell'onda.
- 2, il difetto grave R25-001. In un carrello pagato fra due negozi, il negozio che ha consegnato può restare senza bonifico per qualche secondo:
  - a: subito un avviso agli amministratori, e il controllo nel database nell'onda dopo giovedì. Lo consiglio.
  - b: solo l'avviso agli amministratori.
  - c: solo il controllo nel database, nell'onda dopo giovedì.

Da sapere, senza risposta:
- La modifica 501 al database non si applica: va corretta prima. Oggi segna come chiusa la giornata del fattorino anche con ordini ancora in attesa. La 500 (le foto dei resi in un archivio privato) e le foto già caricate dal 24/5 al 17/8 arrivano con la richiesta di unione del sito, dopo il controllore.
- Il pezzo è costato circa 167 $ su 215 e chiude 7 voci nuove: circa 24 $ a voce, come l'onda 2. Il controllore finale è verde (0 difetti nuovi), e la richiesta di unione del sito è mycity#292, in bozza: la unisci tu quando vuoi il lavoro sul sito. I collaudatori hanno sforato tutti e tre: K11 19 $ su 18, K12 2,6 $ a voce su 1,5, K13 23,15 $ su 18. Prima del resto dell'onda ti porto un piano più economico, coi costi misurati qui.

**Cosa non ho verificato.** I numeri sono della regista: 204 voci chiuse in tutta la campagna, 7 da questa onda. Le stime di 25 $ e 20 $ sono mie, sul costo della correzione di AR-1184 e del controllore C03 (5,21 $).

Cosa cambia: con «1a» si chiudono 5 voci in più del sito; con «2a» il negozio che ha consegnato non resta senza soldi senza che un amministratore lo sappia.
Se va bene: una sessione corta costruisce le due modifiche, una collaudatrice prova a romperle, tu le unisci; la regista chiude le 5 voci e prepara l'avviso.

Dettagli: fermata della regia O3 quattro del 16/11 alle 08:40, in `consegne/riparazioni/2026-11-12-sito-tutto/REGIA-ONDA-3.md`. Guardia: `cervello/riparazione-sessioni.mjs`, riga 1187. Sito: ramo `claude/sito-onda-3` su `cb8effaa`. R27 su `claude/sito-onda-3-k13` (`d418e80`): reggono 013 e 017 (più una già riparata), fuori 005, 016, 018, 019 che «rompono altro».

---

### 🟡 #250 — Rivedi con l'AD le decisioni ancora aperte dell'onda 2 del sito · ⏳ accodata 2026-11-15 07:10

**In parole semplici.** La regista che ha guidato l'onda 2 del sito ha lasciato un resoconto con 18 decisioni per te. Alcune le hai già prese. Le altre aspettano ancora.

**Cosa cambia per te.** Ti faccio due esempi dal resoconto. La decisione 7, la deroga su R17, l'hai firmata il 15/11 verso le 06:05 ed è già applicata. La decisione 8 invece è ancora aperta: le modifiche al database dell'onda 2 si firmano una per una, e quella sugli allergeni non va firmata così.

**Cosa devi fare tu.** Niente di nuovo da solo. Chiedi all'AD «cosa resta dell'onda 2»: lui spunta le decisioni già prese e ti porta solo quelle aperte, una alla volta.

**Cosa non ho verificato.** Non so quali delle altre 17 decisioni siano già chiuse: le tue risposte delle 00:32 del 15/11 (carte 246, 247, 251, 252 e 253: fino al 15/11 erano le 243-247) non le ho confrontate una per una con la lista.

Cosa cambia: le decisioni rimaste aperte dell'onda 2 non si perdono in un file che nessuno rilegge.
Se va bene: l'AD aggiorna la lista e accoda solo quello che serve davvero, prima dell'onda 3.

- **Colore:** 🟡 (decisioni da rivedere, niente parte senza di te)
- **Reparto:** chief-of-staff
- **Dettagli tecnici:** `consegne/riparazioni/2026-11-12-sito-tutto/RESOCONTO-ONDA-2.md`, sezione «Le decisioni che aspettano Nicola». Il numero 250 è il primo libero sopra la #249 del ramo `claude/magical-hamilton-xouwr8`.

---

### 🟡 #241 — Di' sì ai sei passi per sistemare la radiografia del codice · ⏳ accodata 2026-11-13 05:25

**In parole semplici.** Vuoi portare a 9 su 10 i cinque voti del codice del sito, col metodo della radiografia. Prima la radiografia va sistemata e resa ibrida. I passi sono sei. I primi quattro cambiano la macchina. Il quinto prova la radiografia su una copia vecchia del sito. Il sesto è la radiografia vera.

**Cosa cambia per te.** Esempio: col quinto passo sai quanti difetti già noti trova, quanti falsi segnala, quanto costa e quante ore ci mette. Lo sai prima di spendere per la radiografia vera.

**Cosa devi fare tu.** Scrivi «ok 241» per il sì all'ordine dei sei passi. Poi servono altre due risposte, nella chat «Radiografia del codice · seguito 2». La prima è la data e il permesso per il sesto passo. Il permesso serve perché oggi la macchina chiude meno difetti di quanti ne apre, e allora non cerca difetti nuovi. La seconda è quali difetti minori entrano. Io propongo solo quelli che servono per arrivare al 9.

**Cosa non ho verificato.** Il costo del quinto passo non è ancora stimato. Lo porto prima di partire.

Cosa cambia: la radiografia si sistema in sei passi, e i primi quattro arrivano in una richiesta di unione che firmi tu.
Se va bene: preparo i primi quattro passi, ognuno con la sua prova, e ti porto il preventivo del quinto.

---

### 🟡 #240 — Fai aggiornare le quattro librerie del sito che hanno falle note, prima di domenica · ⏳ accodata 2026-11-13 05:25

**In parole semplici.** Le librerie sono pezzi di codice scritti da altri, che il sito usa. Quattro hanno falle note. Tre di queste falle sono classificate critiche. Due non si possono sfruttare sul nostro sito. La terza si può sfruttare solo in teoria, e farebbe poco danno. L'aggiornamento resta nelle stesse versioni principali, quindi è piccolo.

**Cosa cambia per te.** Esempio: la libreria che manda gli errori del sito a Sentry ha una falla che da noi si sfrutta solo in teoria. Con l'aggiornamento si chiude prima del lancio di domenica 15/11.

**Cosa devi fare tu.** Scrivi «ok 240». Il senior tech prepara l'aggiornamento in un ramo separato del sito. L'unione resta tua.

**Cosa non ho verificato.** Non ho provato l'aggiornamento. Le prove del sito le fa girare il senior tech, sul suo ramo.

Cosa cambia: le quattro librerie del sito passano alle versioni senza le falle note, prima di domenica 15/11.
Se va bene: il senior tech apre la richiesta di unione sul sito con le prove verdi, e tu la unisci.

Per chi esegue: next almeno 15.5.28, @sentry/nextjs almeno 10.75.2, dompurify almeno 3.4.17, sharp almeno 0.35.5. Il perché sta nel referto `consegne/audit/2026-11-13-giudizio-codice-sito.md`, alla voce «Avvisi delle librerie».

---

### 🔴 #234 — Prima di far partire il risolutore, di' dove sta il difetto dei contanti e scegli sugli allergeni · ⏳ accodata 2026-11-07 14:37

> ✅ 2026-11-08 07:55 — La prima domanda ha una risposta: il difetto dei contanti non è una delle falle riservate. La palestra lo ha rifatto davvero sul suo database, due volte, ed è entrato nel registro come grave. Resta a te solo la scelta sugli allergeni.

**In parole semplici.** Il risolutore è la macchina che ripara i difetti in sessioni parallele. Lavora solo sui difetti scritti nel registro. Oggi la palestra ha anticipato cinque difetti, e io li ho fatti verificare a due agenti per voce. Quattro sono nel registro. Il quinto, il registro dei contanti, non c'è.

**Cosa cambia per te.** Esempio: un fattorino consegna in contanti alle 12, versa alle 13, poi consegna di nuovo alle 14. Il registro segna già versati anche i soldi delle 14, che ha ancora in tasca. I pagamenti ai negozi restano giusti. Però il controllo che blocca la cancellazione di un fattorino con contanti da restituire si fida di quel registro. Se il difetto non entra nel registro, il risolutore non lo ripara.

**Cosa devi fare tu.** Due scelte. Uno: dimmi se questo difetto è una delle tre falle riservate che la palestra ti ha raccontato in chat. Se non lo è, lo aggiungo io al registro. Due: gli allergeni. Quattro alimenti di Pane Quotidiano si comprano senza allergeni, e il cliente non vede nessun avviso. Puoi toglierli dalla vendita finché il negozio non li compila. Oppure lasciarli in vendita e sbloccare solo il ritocco della scheda. È una scelta legale, quindi tua.

**Cosa non ho verificato.** Il database vero non l'ho letto. Nessuna prova del sito è stata eseguita: nella copia del sito mancavano le dipendenze.

Cosa cambia: il risolutore parte con tutti i difetti verificati dentro il registro, compreso quello dei contanti, e sa quale strada prendere sugli allergeni.
Se va bene: aggiungo il difetto dei contanti al registro, se serve, e alla tua frase «ripara subito i difetti del lancio» la regista prepara il piano e si ferma a chiederti «via?».

La verifica dei cinque difetti, con causa, correzione e prova per ognuno: `consegne/audit/2026-11-07-verifica-difetti-palestra/referto.md`. Il registro scritto dalla palestra è nella richiesta NicolaeRotaru/ad-mycity#940.

---

### 🔴 #233 — Firma l'accoglienza dei negozi nuovi, provata su Pane Quotidiano · ⏳ accodata 2026-11-07 03:41

**In parole semplici.** L'accoglienza è il lavoro che faccio quando entra un negozio. Lo guardo come un cliente e controllo gli obblighi. Preparo i suoi dati e provo il primo ordine in palestra. Poi lo seguo per 4 settimane. L'ho provata su Pane Quotidiano il 7/11.

**Cosa cambia per te.** Esempio vero: la vetrina di Pane Quotidiano promette pane e miele, ma vende kefir, hummus, pudding e pesto. Chi cerca «pane» trova l'hummus. 4 alimenti su 5 si comprano senza allergeni. Se il fornaio cambia anche solo un prezzo, il sito non salva finché non li scrive. E manca l'IBAN, ma il sito non ha una pagina dove scriverlo. Così il bonifico resterebbe fermo. In palestra il primo ordine in contanti è andato fino in fondo due volte, con i conti giusti.

**Cosa devi fare tu.** Tre scelte. Uno: firmare la procedura, nella versione leggera per i prossimi negozi. Due: dire chi scrive dati della ditta e IBAN di Pane Quotidiano. Tre: lasciarmi preparare l'avviso al fornaio con le correzioni da approvare.

**Cosa non ho verificato.** L'ho provata su un negozio solo, con 5 prodotti. Le norme le ho lette su fonti web, non le ha lette un legale. Hummus e pudding hanno l'etichetta illeggibile: lì ingredienti e allergeni vanno chiesti al negozio.

Cosa cambia: ogni negozio nuovo arriva al primo cliente con vetrina vera, obblighi in ordine e un ordine già provato; per Pane Quotidiano, 14 domande pronte da fargli.
Se va bene: preparo l'avviso a Pane Quotidiano con le correzioni e, alla tua firma, un controllo programmato che lancia l'accoglienza da solo quando entra un negozio.

La procedura: `consegne/accoglienza-negozi/00-come-funziona-l-accoglienza.md`. Il lavoro su Pane Quotidiano: `consegne/accoglienza-negozi/2026-11-07-pane-quotidiano/`.

---

### 🟡 #230 — Rispondi alle domande delle dodici sessioni della radiografia · ⏳ accodata 2026-11-06 19:17

**In parole semplici.** Le dodici sessioni hanno lasciato 33 domande per te, tolti i doppioni. Sono raccolte in un file solo, con la sessione che le ha fatte.

**Cosa cambia per te.** Esempio: il 29/10 hai deciso che il sito apre da solo il reclamo per un rimborso in contanti. Oggi non lo fa. Una domanda ti chiede cosa fare finché non è riparato.

**Cosa devi fare tu.** Rispondere quando vuoi, anche una alla volta: «domanda 6: …». Le più urgenti per il lancio sono la 5, la 6, la 21, la 25 e la 31.

**Cosa non ho verificato.** I doppioni li ha uniti un programma, sulle parole. Due domande simili scritte in modo diverso possono essere rimaste separate.

Cosa cambia: ogni risposta chiude un dubbio del referto, e alcune decidono se un difetto è grave o si chiude.
Se va bene: scrivo le risposte nel registro dei fatti e aggiorno i difetti che dipendono da loro.

Fonte: `consegne/audit/2026-11-06-radiografia-12-sessioni/domande-per-nicola.md`.

---

### 🟡 #227 — Scegli se riparare prima del lancio il conto dei soldi da dare al negozio · ⏳ accodata 2026-11-05 14:42

**In parole semplici.** Hai rimandato a dopo il marketplace i 123 difetti delle sei pagine «Approfondisci» del Pannello. Uno solo è bloccante, e conta già dal lancio. La scheda dei soldi al negozio legge «già pagato» i contanti che il fattorino deve ancora portare.

**Cosa cambia per te.** Esempio: un ordine in contanti consegnato domenica 15/11. Lunedì 16/11 la scheda lo darebbe «pagato al negozio», con la scritta «✅ Nessuna anomalia». Se fai il bonifico guardando il Pannello, a Pane Quotidiano manca quel pagamento.

**Cosa devi fare tu.** Scegli una delle due strade.
- «ok 227»: riparo solo questo difetto prima del 15/11, in una richiesta di unione piccola, con la sua prova.
- Oppure lasci tutto com'è, e il bonifico del lunedì lo conti dalla pagina dei guadagni del sito, non dal Pannello.

**Cosa non ho verificato.** Non ho visto la scheda accesa coi dati veri. Il conto è ricostruito applicando il codice all'unico ordine del database, quello di prova annullato a luglio.

Cosa cambia: il conto del bonifico del lunedì a Pane Quotidiano torna giusto dal primo ordine in contanti.
Se va bene: riparo una sola funzione con la sua prova; gli altri 122 difetti restano per dopo il marketplace.

Referto: `consegne/audit/2026-11-05-pannello-pagine-approfondisci.md` · scheda del registro: AR-1035 · codice: `pannello/src/lib/marketplace-db.ts` (riconciliazione dei payout)

---

### 🔴 #226 — Metti le tre chiavi su Vercel e premi il pulsante del database, poi scegli il «fatto» del rimborso · ⏳ accodata 2026-11-05 12:20

**In parole semplici.** La radiografia del 5/11 ha letto tutto il sito. Oggi il sito vero non prende ordini, e la causa sta in tre passi che solo tu puoi fare.

**Cosa cambia per te.** Senza la chiave del database il tasto «Ordina» fallisce sempre. Senza le chiavi della posta il fornaio non sa del nuovo ordine. Il pulsante del database porta i 15 aggiornamenti che mancano. Una copia ferma come la produzione li ha presi tutti. Oggi sul database vero non c'è nessun ordine che li fermerebbe: ho contato 0.

**Cosa devi fare tu.**
- Su Vercel: la chiave di servizio del database, la chiave della posta e il suo mittente.
- Premere il pulsante degli aggiornamenti del database, subito dopo.
- Dirmi quale regola vale per il rimborso in contanti al cliente. Il registro dice che tocchi «fatto» su un avviso. Il codice invece non ha nessun «fatto».
- Portare al commercialista una domanda: la consegna la incassa MyCity, ma per quei soldi non nasce nessun documento.

**Cosa non ho verificato.** La rete di questa sessione blocca il dominio del sito. Le pagine le ha provate una copia locale dello stesso codice.

Cosa cambia: il sito vero torna a prendere ordini, e il fornaio riceve l'email di ogni ordine nuovo.
Se va bene: apro la prima ondata di riparazioni, i soldi dei contanti e gli avvisi, prima del primo lunedì.

Referto: `consegne/audit/2026-11-05-radiografia.md` · memoria: https://github.com/NicolaeRotaru/ad-mycity/pull/927

---

### 🔴 #225 — Unisci il piano per aprire e fai i tuoi primi passi · ⏳ accodata 2026-10-31 09:15

**In parole semplici.** Ho ricontrollato sul codice tutte le 1.213 voci del registro del sito e ho scritto il piano per aprire: 7 ondate su due binari. Le prime due stanno già lavorando, l'ondata 1 qui e l'ondata 2 in una seconda sessione.

**Cosa cambia per te.** Il primo cliente in contanti arriva giovedì 5/11 sera o venerdì 6/11, se le tue pratiche partono lunedì. La carta si accende il giorno in cui Stripe verifica il conto del fornaio. Ogni giorno ti arrivano due richieste di unione del sito, una per binario.

**Cosa devi fare tu.**
- Oggi o domenica: la carta #203. I passi aggiornati sono in chat del 31/10.
- Unire la richiesta della memoria #906.
- Lunedì 2/11 mattina: partita IVA e PEC col commercialista. Lo stesso giorno il fornaio completa il suo conto Stripe.
- I segreti del rilascio su GitHub vanno messi dopo l'unione dell'ondata 1, non prima.

**Cosa non ho verificato.** Il sito pubblicato non si apre dalla rete di questa macchina. Le stime di tempo vengono dai giri del 29-30/10.

Cosa cambia: il sito arriva all'apertura con zero bloccanti e zero gravi raggiungibili, contanti e carta compresi, e i minori si riparano dopo.
Se va bene: lunedì unisci l'ondata 1, premi il pulsante delle migrazioni nuove e metti la chiave di servizio con il fermo dei lavori a orario.

Piano: `consegne/audit/2026-10-31-piano-difetti-sito.md` · memoria: https://github.com/NicolaeRotaru/ad-mycity/pull/906

---

<!-- chiave-anti-robot-prima-di-unire -->

### 🟡 #222 — Scegli a chi deve somigliare il sito per chi compra, e da quale mossa partire · ⏳ accodata 2026-10-30 00:50

> ✏️ **2026-10-30 01:55 — Nota dell AD, unendo la #900 nella #899 come hai chiesto.** Tre cose cambiano rispetto al testo qui sotto, che è dell altra sessione.
> - **Niente richieste di unione per ogni mossa.** Il marchio e gli scaffali vuoti sono già nell ondata 2 (schede 278 e 300). La merce in prima schermata tocca file che le ondate 13-15 hanno già cambiato: parte dopo l ondata 15, come pacchetto di un ondata.
> - **La scelta 3 si ricava dai dati:** negozi da regalo non ce ne sono, quindi a novembre è il fresco di Pane Quotidiano.
> - **Il giorno della cancellazione del negozio di prova** va spento anche «Trending ora», che darebbe le medaglie ai prodotti di Pane Quotidiano senza vendite. Foto e nome del titolare restano 🔴, col suo consenso scritto.

**In parole semplici.** Mi hai chiesto se il sito, visto da chi compra, è al livello di Amazon, eBay, Glovo e Deliveroo. Non ancora. Ho controllato 191 requisiti dei migliori, e 13 su 191 sono al livello. Altri 112 su 191 ci sono ma sotto, 14 mancano e 51 oggi fanno danno. Un esempio: il kefir di capra di Pane Quotidiano costa 2,95 €. Sul telefono la prima schermata della sua scheda mostra solo la foto. Prezzo e pulsante per comprare arrivano dopo aver scorso, mentre su Amazon e su Glovo stanno nella prima schermata.

**Cosa cambia per te.** Il referto propone dieci mosse, da fare una alla volta. Con le tue scelte parto da quelle che non chiedono firme. Sono tre: la merce nella prima schermata, via gli scaffali vuoti e le classifiche finte, il marchio che si legge intero.

**Cosa devi fare tu.** Rispondere a quattro scelte, scritte qui sotto. Per esempio: «Glovo più Etsy, codice sì, fresco, il titolare lo chiedo io». Prima di tutto resta la cancellazione del negozio di prova: è nella sua carta e tocca a te.

**Cosa non ho verificato.** Il sito vero non l'ho aperto in un browser, perché la rete della sessione lo blocca. Le pagine le ho fotografate ricostruendole qui, con le foto dei prodotti sostituite da un riquadro grigio. I siti dei concorrenti non li ho aperti: il confronto viene da ricerche web con le fonti.

**Le quattro scelte.**
1. **A chi somigliare nella prima schermata.** Glovo vuol dire negozi e categorie con le foto, per la spesa veloce. Amazon vuol dire ricerca e prezzi. Etsy vuol dire la bottega col volto di chi la tiene. Il mio consiglio: il gesto di Glovo con l'anima di Etsy.
2. **Il codice al posto della password.** Oggi un cliente nuovo deve registrarsi e uscire dal sito per aprire la posta. Con la mossa 5 riceve un codice di 6 cifre per email e lo scrive nella stessa pagina. Tocca la registrazione, quindi la firma è tua.
3. **Novembre: regali o fresco.** I regali hanno bisogno di almeno un negozio da regalo vero, come un'enoteca o un fiorista. Senza, la pagina Regali resta vuota. Il fresco di Pane Quotidiano c'è già.
4. **Il volto del titolare.** Pane Quotidiano ci darebbe una foto al banco e due righe sue? Servono il suo consenso scritto e qualcuno che vada a raccoglierle.

**Cosa cambia:** con le tue scelte parto dalle tre mosse senza firme, una alla volta, ognuna con la sua richiesta di unione.

**Se va bene:** preparo la prima mossa in un ramo del sito e te la porto da unire. Gli scaffali vuoti entrano nella seconda ondata del sito. Lì c'è già la tua scelta del 26 ottobre sulle categorie vuote.

Contenuto: referto `consegne/design/2026-10-29-esperienza-cliente-vs-migliori.md` (pagella, dieci mosse, prove `file:riga`); per ripartire in una sessione nuova `consegne/design/2026-10-29-come-riprendere.md` (mosse collegate alle schede del registro, prove, strumento delle foto); foto in `consegne/design/2026-10-29-foto-pagine/`, materiale grezzo collaudato in `consegne/design/2026-10-29-esperienza-cliente-raw.json`. Run `wf_b52be27a-121` (38 agenti). Mossa 1 = carta #201. Chiave di servizio ancora assente su Vercel, riletta il 2026-10-30 00:25 (carte #154 e #210): finché manca, la cassa non registra ordini. Richiesta di unione ad-mycity #900.

---

### 🔴 #210 — Il giorno della chiave: i tuoi passi, nell'ordine giusto · ⏳ accodata 2026-10-24 14:20

**In parole semplici.** Il sito oggi non prende ordini perché su Vercel manca la chiave di servizio del database. Quando la metti, partono insieme dieci lavori notturni e si accendono cose che oggi dormono. Per questo i passi vanno in fila, e alcuni solo dopo il mio via.

**Cosa cambia:** dopo questi passi un cliente può ordinare in contanti da Pane Quotidiano, il fornaio salva i prodotti, tu approvi i negozi, e le email partono davvero.

**Cosa devi fare tu, in ordine.**
- **Oggi, da soli:** cambia la password dell'amministratore e le chiavi del database, con le carte #202 e #203. Prima di cambiare la chiave, controlliamo insieme chi usa quella vecchia. *(La #202 è fatta, il 25/10 alle 11:50. Chi usa la chiave vecchia l'ho controllato il 25/10 all'01:25: il sito, il Pannello e il VPS. L'ordine dei passi te l'ho dato in chat.)*
- **Oggi, se vuoi:** accendi la regola «Main» su GitHub, carta #177, in 2 minuti. In Supabase accendi la protezione contro le password già rubate, in 2 minuti.
- **Lunedì:** dimmi com'è messo Stripe, in 10 minuti. Poi verifica il mittente delle email su Resend, carta #195, in 15 minuti.
- **Solo dopo il mio via:** togli l'approvazione al «Panificio Demo», carta #201. Poi copia su Vercel la chiave di servizio nuova e le caselle del titolare, carta #154, e fai un nuovo rilascio.
- **Subito dopo:** un ordine vero di pane da Pane Quotidiano, pagato in contanti e consegnato da te, fino alla rimessa registrata. Nello stesso giro, 5 minuti: carica una foto di copertina entrando come negoziante. La riparazione della carta 167 non è mai stata provata su un database vero.
- **Dopo le riparazioni del rilascio:** i segreti di Vercel su GitHub, carta #161, e le due firme sulle migrazioni.

**Se va bene:** controllo che ogni lavoro notturno parta come deve, e chiudo i difetti che la chiave risolve. Elenco completo con i minuti in `consegne/audit/2026-10-24-piano-riparazione-sito.json`, voce `passi_di_nicola`.

---

### 🔴 #207 — Dopo l'unione, due passi su Supabase: la password dal telefono e i contanti prima della consegna · ⏳ accodata 2026-10-16 12:40

> ✅ **2026-10-18 17:12 — La 163 l'ho lanciata io, con il tuo «sì».** Verificata in sola lettura: il controllo dell'incasso c'è, proprietario e permessi sono quelli di prima. Resta solo il passo dei due modelli email.

**In parole semplici.** Due riparazioni della #206 si completano solo dal pannello di Supabase, che vedi solo tu.

**Cosa cambia:**
- **Due modelli email.** Oggi chi chiede la nuova password dal computer e apre l'email dal telefono non riesce a cambiarla. Con i modelli nuovi ci riesce.
- **Un file da lanciare nel database.** Il controllo della pagina del fattorino entra anche nel database: un ordine in contanti non si chiude come consegnato senza l'incasso confermato.

**Cosa devi fare tu, solo dopo che la #206 è online.** Su Supabase controlla che «Site URL» sia l'indirizzo vero, col «www». Poi in Authentication → Emails → Templates metti il primo collegamento in «Reset Password» e il secondo in «Confirm signup»:

```
{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery
{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=signup&next={{ .RedirectTo }}
```

**Se va bene:** chiudo i due difetti dopo la prova vera, la password chiesta dal computer e cambiata dal telefono.

---

### 🟡 #188 — Dimmi dove vive il comando che ogni giorno mi chiede di controllare i negozi in calo · ⏳ accodata 2026-09-01 11:22

**Aggiornamento 2026-12-10 14:05:** il controllo dei negozi in calo ora guarda due soli negozi, Pane Quotidiano e SDG. Tutti gli altri venditori erano prove. Nel quaderno di account-negozi il compito giornaliero non compare più dal 1/9: se confermi che non arriva più, la card si archivia.

**In parole semplici.** Ogni giorno arriva un compito — "PLAYBOOK anti-churn negozi" — che mi chiede di
cercare negozi con ordini in calo e preparare telefonate di richiamo. L'ho eseguito 23 volte da inizio
luglio: risultato identico ogni volta, perché in tutto il marketplace c'è **un solo negozio vero**
(Pane Quotidiano) e un solo ordine mai pagato. Con un negozio solo non esiste un "calo" da misurare.

**Il problema vero non è il compito, è che non trovo chi lo manda.** Ho cercato in tutto il codice della
macchina (il file che fa girare i turni, le sveglie programmate, l'elenco dei compiti ricorrenti): non
c'è. Arriva da qualche parte fuori da questo repository — una scaletta o un'agenda che nessuna sessione
precedente è riuscita a localizzare. Te l'avevo già chiesto due volte (card #160 il 24/8, poi #187 il
27/8): entrambe sono sparite dalla coda senza una tua risposta, probabilmente in una pulizia automatica.

**Cosa devi fare.** Dimmi tu dove vive questo comando ricorrente (uno strumento esterno? un'agenda che
gestisci tu?), così posso proporti di metterlo in pausa finché non arriva il secondo negozio vero — oggi
mi limito a rifare la stessa verifica e scriverla in memoria, senza produrre nulla di nuovo.

**Se va bene:** o mi dici dove disattivarlo, o confermi di lasciarlo così finché non c'è un secondo
negozio — in entrambi i casi smetto di riproporti la stessa domanda ogni giorno.

- **Colore:** 🟡 (decisione operativa, nessun soldo/dato in gioco)
- **Reparto:** account-negozi / AD

> ✅ **Aggiornamento 2026-09-01 12:00.** Ho cercato in due posti nuovi, non controllati il 24/8.
> Primo: l'elenco delle sveglie programmate da questa sessione (`CronList`) — vuoto, nessuna sveglia
> registrata qui. Secondo: ho cercato la parola «PLAYBOOK» in tutti gli script del server
> (`cervello/vps/*.sh`, `cervello/worker.sh` e i suoi collaboratori) — non compare da nessuna parte.
> Il comando non nasce in questo repository e non nasce in questa sessione. Deve vivere fuori da
> entrambi: un'agenda o una routine che gestisci tu fuori da qui, oppure un pezzo del server che non
> scrive la sua fonte nel codice. Non riesco a guardare oltre da dove sono seduta ora.

---

<!-- cancello-del-sito-e-campo-prova -->

### 🟡 #186 — Decidi se costruire il cancello unico del sito, che oggi non esiste · ⏳ accodata 2026-08-28 21:40

**In parole semplici.** Ho scritto il metodo per chiudere tanti difetti del sito in una volta sola.
Scrivendolo ho trovato tre buchi veri, e non li ho tappati: te li porto perché la decisione costa
lavoro e la firma è tua.

**Il primo buco: sul sito non c'è un comando unico che dica «si consegna».** Sulla macchina c'è, e
un mansionario di casa spiega perché: cinque comandi da ricordare erano cinque occasioni di
dimenticarne uno. Sul sito oggi sono due comandi separati, da lanciare a mano.

**Il secondo buco: le schede dei difetti del sito non hanno il campo della prova.** Ce l'hanno 4
schede su 615, e nessun controllo lo legge. Vuol dire che per un difetto grave su una pagina non
posso dichiarare «questa la verifica un umano», come faccio sulla macchina.

**Per esempio.** Un difetto grave sulla pagina della cassa: le pagine non hanno test che le
importano come modulo. Oggi o riesco a scrivere una prova che gira, oppure quel difetto resta
aperto. Non c'è la terza strada.

**Il terzo buco: dopo l'unione, segnare i difetti come riparati è lavoro a mano.** Vuol dire aprire
un file da ottomila righe e scriverci dentro riga per riga. Se quel passo salta, il lotto successivo
rimette in lista roba già sistemata.

**Cosa cambia per te.** Se dici di sì, i lotti del sito si chiudono con un comando solo. E i
difetti delle pagine si possono chiudere dichiarando chi li ha guardati. Se dici di no, il metodo
funziona lo stesso. Ma resta il debito: due comandi a mano, e nessuna prova dichiarabile sulle
pagine.

**Cosa devi fare.** Rispondi «ok 185» se vuoi che lo costruisca, oppure dimmi di lasciarlo lì. Non
è urgente per il 1° settembre: i lotti si possono fare anche così.

**Se va bene:** costruisco tre cose. Il comando unico del cancello del sito. Il campo della prova
nello schema delle schede, col controllo che lo legge. Il comando che scrive le chiusure dopo
l'unione. Resta tutto in una richiesta di unione, e la firma resta tua.

---

<!-- parte-venditore-strada -->

### 🟡 #180 — Un post pronto per Pane Quotidiano: il pudding vaniglia come merenda, senza promettere la consegna · ⏳ accodata 2026-08-28 12:55

**In parole semplici.** Ho scritto il post del giorno per Pane Quotidiano: il pudding alla vaniglia
bio come merenda pronta di fine pomeriggio, un momento della giornata mai usato finora (finora solo
colazione e pranzo/cena). Testo, versione gruppi Facebook e idea grafica sono pronti in
`consegne/content/2026-08-28-post-del-giorno-merenda-pudding-PQ.md`.

**Cosa cambia per te.** A differenza dei post precedenti, la CTA qui NON promette «ti portiamo a
casa» — dice solo «scopri il catalogo su MyCity» — proprio per il blocco pagamenti spiegato nella
card #179 qui sopra. Puoi pubblicarlo anche prima di risolvere #179, senza rischio che un cliente
trovi un pagamento fallito.

**Cosa devi fare.** Scegli il visual (tipografico, pronto subito, o aspetta una foto reale del
prodotto — serve l'ok del titolare) e dammi il via.

Rispondi «ok 180» per pubblicare (IG feed + storia + pagina FB + gruppi FB, fascia consigliata
16:00–18:00).

**Cosa non ho verificato.** Non ho generato la grafica vera (serve la Content Factory/chiavi AI
attive); il layout è descritto ma non renderizzato.

**Cosa cambia:** un post pronto in più per Pane Quotidiano, con un angolo (merenda) mai usato prima.

**Se va bene:** pubblico secondo la checklist nel file, con UTM `merenda-2808`.

---

<!-- serratura-cancello -->

### 🔴 #177 — Il controllo che protegge il codice avvisa ma non ferma: decidi tu se dargli la serratura · ⏳ accodata 2026-08-26 08:05

> ⏰ **2026-10-26 09:05 — Hai scelto la B.** Adesso tocca a te accendere la regola «Main» su GitHub, prima sul sito e poi sulla macchina, in una seduta di 5-6 minuti. Prima ti porto i costi per rendere privati i repository: sul piano gratuito, in un repository privato la regola non vale.

> 🔁 **2026-10-16 12:40 — Sul sito la regola «Main» si può accendere, dopo la #206.** Il controllo che aspettava adesso esiste ed è verde. Oggi nessuno può scavalcarla, quindi accesa così è la strada C. I passi: referto della #206, «I passi dopo l'unione».

**In parole semplici.** Prima che una mia modifica entri nel codice buono, gira un controllo
automatico. Ricontrolla tutto: le prove, i conti, i guardiani. Quel controllo funziona bene. Legge,
misura, e dice sì o no.

Il problema è che il suo «no» non ferma niente. È come un cartello «lavori in corso» senza
transenna. Ti avvisa, e poi sta a te se passarci sopra.

**Cosa cambia per te.** Sono andato a contare. Dal 4 agosto a oggi sono entrate 141 modifiche nel
codice buono. Dieci sono passate senza il via libera. In nove casi il controllo aveva detto no. Nel
decimo non l'aveva proprio vista.

Dieci su 141 fa il 7%. Cioè circa una ogni due settimane.

Un esempio vero, il più recente. Il 24 agosto è entrata la modifica numero 840. Il controllo era
rosso su quella modifica. Il titolo dice che serviva proprio a rimettere a posto un guardiano che
si lamentava. Quindi probabilmente unirla era la cosa giusta da fare.

Ed è esattamente il punto. Non ti sto dicendo che quelle dieci fossero sbagliate. Ti sto dicendo che
oggi nessuno le distingue. Non resta traccia di quando è stato uno scavalco giusto e quando una
distrazione.

**Cosa devi fare.** Dirmi quale delle tre strade qui sotto vuoi. Nessuna è gratis: ognuna ti costa qualcosa di diverso.

**Strada A — lasciamo com'è, e teniamo il numero d'occhio.** Ho preparato il comando che lo conta.
Oggi sono dieci. Da adesso quel dieci diventa un tetto. Se sale, qualcosa suona. Tu continui a unire
come hai sempre fatto, senza niente che ti freni. *Costo: se un giorno passa una modifica rotta, lo
scopriamo dopo.*

**Strada B — obbligatorio, ma tu puoi scavalcarlo.** Il pulsante si blocca per tutti. A te, che sei
il proprietario, resta il modo di forzare quando serve davvero. *È quella che consiglio: ferma le
distrazioni e non ti toglie l'ultima parola.*

**Strada C — obbligatorio e basta, nessuna deroga.** *Attenzione a un caso che capita davvero. Se un
giorno il codice buono è rosso per conto suo, il pulsante è bloccato per tutti. Bloccato anche per
la correzione che lo rimetterebbe verde. Per uscirne bisogna rientrare qui a mano e togliere
l'obbligo.*

Scrivimi la lettera che scegli e basta: A, B o C.

La B e la C le devi fare tu con le tue mani. È un'impostazione del tuo account su GitHub. Da qui non
ho il permesso di toccarla: ci ho provato, e GitHub mi ha risposto di no. Ed è giusto così.

**Se va bene:** con la B o la C ti scrivo i passaggi esatti. Sono tre clic dentro le impostazioni
del progetto. Con la A non devi fare niente. Il conto parte da solo, e ti avviso solo se quel dieci
sale.

**Cosa non ho verificato.** L'impostazione com'è messa adesso non l'ho potuta leggere. GitHub non me
la fa vedere da qui. Quindi il «non è obbligatorio» lo deduco dal comportamento, non dall'averlo
letto: nove modifiche col controllo rosso sono entrate lo stesso, e se fosse obbligatorio non
avrebbero potuto.

E non sono andato a vedere una per una se quelle dieci fossero giuste o sbagliate. I registri di
quelle giornate GitHub li ha già cancellati. Quella domanda oggi non ha più risposta.

> 🔒 **Aggiornamento AD 2026-09-07 22:35 — ho fatto la mia parte.**
>
> **Perché conta doppio.** Vale anche per il sito. Lì del codice con una prova rossa può ancora andare online, e quello che scegli qui lo chiude alla radice, senza segreti.
>
> **Una cosa che non sapevamo.** Sopra c'è scritto che non la potevo leggere. Ho riprovato da un'altra porta, e si legge. Sul sito una regola esiste già, dal 26 maggio. Non ha mai protetto niente: è spenta, non punta a nessun ramo, e pretende un controllo di nome «Main» che non esiste. **Attento:** accesa così, il pulsante «unisci» resta bloccato per sempre, ad aspettare un controllo che non arriva.
>
> **La A l'ho fatta.** Contavo solo la macchina; del sito non contava nessuno. Misurato oggi: sette lavori su 110 entrati con la prova rossa, il 6,4%, l'ultimo il 20 luglio. Quel sette adesso è un tetto.
>
> **La B e la C sono sei clic.** Un comando ti scrive i passi esatti sui due repo, coi nomi veri dei controlli. Cambia un punto solo: nella B ti aggiungi a chi può scavalcare, nella C lasci vuoto.
>
> **Cosa serve da te.** La lettera, e girare tu l'interruttore: l'ho riprovato oggi, GitHub ha detto no su tutti e due. Consiglio la B.
>
> **Di quanto fidarti.** Che tu riesca davvero a scavalcare si vede solo al primo lavoro dopo averla accesa.
>
> `node cervello/serratura-ramo.mjs --istruzioni`

---

### 🟡 #172 — Centoquarantotto difetti sono chiusi con una prova che non può diventare rossa · ⏳ accodata 2026-08-24 11:45

**In parole semplici.** Il collaudo di ieri ha misurato una cosa che nessuno aveva contato: **148
difetti risultano chiusi, ma la prova che dovrebbe sorvegliarli non può diventare rossa**. Settantotto
non hanno nessun comando da eseguire, settanta hanno solo una parola cercata dentro un file. Se uno
di quei 148 si riapre domani, non se ne accorge nessuno: nella Cabina resta scritto «chiuso».

In più il cancello conta **98 schede riparate la cui prova non è mai stata rotta apposta**. Nessuno ha
mai visto quella prova diventare rossa, quindi nessuno sa se funziona.

**Un esempio di cosa vuol dire.** Il 23 luglio un difetto chiuso a giugno si era riaperto e l'ha
scoperto un collaudatore un mese dopo, per caso: è la scheda AR-142, i permessi della sessione più
larghi del dovuto. La sua prova c'era ed era buona — solo che nessun processo la rilanciava.

**Cosa cambia per te.** Il numero di difetti chiusi che vedi nella Cabina è più ottimista della
realtà: dentro ci sono 148 chiusure che nessuno sta sorvegliando. Non vuol dire che siano tornate —
vuol dire che se tornassero, lo scopriresti tu e non la macchina.

**Cosa devi fare.** Scegliere quanto vale la pena spendere, perché sono lavoro a mano:

- **(a) Tutte e 148**, riaperte e riprovate una per una. È il lavoro più lungo e non entra nei sei
  giorni che restano al 29 agosto.
- **(b) Solo le gravi e le bloccanti**, che sono quelle che se tornano fanno danno vero.
- **(c) Nessuna adesso.** Da oggi però il cantiere non chiude più un difetto grave senza una prova
  a comando. Così il numero smette di crescere mentre pensiamo al resto.

**Se va bene:** la mia raccomandazione è **(c) subito e (b) dopo il 29**. Il tappo prima
dell'asciugatura: la regola nuova è già scritta nel mansionario del cantiere, manca solo la tua parola
per applicarla ai lotti di questi giorni.

**Cosa non ho verificato.** I 148 li ho contati leggendo il cantiere, non li ho riaperti uno per uno:
alcuni potrebbero essere davvero risolti e non avere bisogno di niente. E il conteggio delle 98 mai
rotte apposta viene dal cancello, che lo stampa a ogni consegna — non l'ho ricalcolato a mano.

**Dettagli tecnici.** Fonte: lettura di `cantiere-difetti.json` del 23/8 (578 chiusi con
`verifica.comando`, di cui 561 dentro la suite che il cancello rilancia; 78 senza comando; 70 con
`file+pattern`) e riga `mutazione-mancante` del cancello. Referti del collaudo:
`consegne/audit/2026-08-23-collaudo-tre-freni/`. Regola nuova: `.claude/skills/cantiere/SKILL.md` ⑦ter.

---

<!-- muro-negozi-due-sql-in-ordine -->

### 🔴 #168 — Riaccendi il server che fa lavorare la macchina: tace dal 25 settembre · ⏳ accodata 2026-08-22 20:25 · riscritta 2026-10-16 18:30

**In parole semplici.** Il server è il computer affittato da Hetzner che fa lavorare la macchina da sola. Non prende lavori dal
25 settembre. Il 7 ottobre si è svegliato per 25 secondi, poi più niente. Nelle ultime 24 ore il database della memoria l'ha
chiamato solo la Cabina. In coda aspettano 72 lavori, il più vecchio del 26 settembre.

**Cosa cambia per te.** Finché resta spento non parte niente da solo: né il giro, né i ritmi del giorno, né le sentinelle.
La macchina lavora solo quando apri una sessione. Il 24 settembre avevi firmato questa card dal Pannello, ma il Pannello l'ha
messa «in coda» come se partisse da sola. Non è partito niente: questi passi si fanno solo con le tue mani.

**Cosa devi fare.** In quest'ordine, senza saltare.

- **Prima, la console Hetzner.** Guarda se il server è acceso e se il conto è pagato. Se è spento, leggi lì il motivo prima di riaccenderlo.
- **Poi salva il suo lavoro, prima di toccare i servizi.** Riavviare aggiunge modifiche e rischia di perdere quelle che ha sul disco.
- **Infine aspetta la riparazione del freno sulla spesa, prima di far ripartire il worker.** Dall'11 al 25 settembre quel freno
  ha rifiutato 269 lavori, e alla riaccensione scatterebbe di nuovo. La riparazione arriva in una richiesta di unione.
- **Dimmi cosa hanno stampato i comandi**, e riparto da lì.

**Se va bene.** Recupero io in una richiesta di unione il lavoro salvato. Poi il server riprende i lavori arretrati e la memoria
torna a pubblicarsi da sola.

**Cosa non ho verificato.** Il server non lo vedo da qui: non so se è acceso, se il disco è pieno o se ha ancora le credenziali
del motore AI. Vedo solo che non chiama più il database.

**Dettagli tecnici** (per chi esegue, dal terminale del server):

```bash
ssh root@162.55.51.250
systemctl status mycity-worker mycity-worker-chat --no-pager
systemctl list-timers 'mycity-*' --no-pager
# se una delle sei sveglie risulta disabled o not-found (dalla carta #143, archiviata il 2026-10-29 20:10);
# la seconda riga serve davvero: il copione del ritmo non rimette in piedi il monitoraggio
sudo bash /opt/mycity/ad-mycity/cervello/vps/install-ritmo-timers.sh
sudo systemctl enable --now mycity-monitora.timer
journalctl -u mycity-worker -n 50 --no-pager
df -h ; last reboot | head -5
sudo bash /opt/mycity/ad-mycity/cervello/vps/diagnostica-completa.sh
# salva il lavoro chiuso sul disco, senza forzare:
cd "$(systemctl show -p WorkingDirectory --value mycity-worker)"
git log --oneline origin/main..HEAD | wc -l
git push origin HEAD:refs/heads/memoria/vps-2026-10-16
ls -la .git/MYCITY_RUN_LOCK-* 2>/dev/null   # lucchetto del giro rimasto appeso?
```

Fonti, lette il 15-16/10 in sola lettura dal database della memoria: `worker:ultimo` = 2026-10-07 15:37:09; ultima attività
continua 2026-09-25 12:32:56; ultimo lavoro vero dalla coda 2026-09-09 12:17; 72 lavori in attesa e un giro orfano «in corso»
dal 25/9. Il ramo di salvataggio `memoria/vps-2026-09-03` chiesto il 3/9 non è mai nato. Il lavoro dal 2/9 al 10/9, 377 commit,
è su `origin/fix/ar-046-mutazione-cieca`, mai unito. L'aggiornamento del 10/10, «ha lavorato fino al 28/9», era sbagliato: il
28/9 hanno chiamato solo Vercel e Amazon. Il giro orfano si tratta con `cervello/vps/recupera-lavori-orfani.sh`. Se il motore
AI risponde «auth»: `bash cervello/vps/collega-claude.sh`. Schede: AR-518, AR-978, AR-980, AR-981, AR-982, AR-983. Referto completo:
`consegne/salute/2026-10-16-visita-completa-macchina.md`. Le versioni precedenti di questa card sono nella storia di git.

---

### 🔴 #165 — Scrivi i dati veri del titolare: l'informativa privacy esce col nome «MyCity» e basta · ⏳ accodata 2026-08-22 14:10

**Cosa cambia:** l'informativa privacy, i termini e la pagina dei contatti leggono il nome, la sede,
la partita IVA, il numero camerale, la PEC e il capitale sociale da nove caselle di configurazione.
Nessuna delle nove era dichiarata. Il codice ripiega su un generico «MyCity» e le righe che non ha
le salta, quindi la pagina esce senza errori e sembra a posto.

Un'informativa privacy senza i dati di chi tratta i dati non è un'informativa. È la prima cosa che
un'ispezione guarda.

Adesso le nove caselle sono dichiarate, ma vuote, e la pagina di salute del sito risponde
«degradato» finché restano vuote: almeno la cosa si vede.

**Cosa devi fare:** darmi i valori veri. Servono: denominazione esatta, indirizzo della sede,
partita IVA, numero REA se c'è, PEC, capitale sociale, l'indirizzo email per le questioni di
privacy, e il nome di chi risponde (tu, se resta come hai detto il 20 agosto).

⚠️ **Una cosa importante sui tempi:** questi valori entrano dentro il sito nel momento in cui viene
**ricompilato**, non quando li scrivi. Vanno messi **prima** della prossima pubblicazione,
altrimenti restano vuoti nel sito pubblicato anche se sono scritti nel pannello.

**Se va bene:** li metto fra le variabili del progetto e faccio ripubblicare. Poi controllo
l'informativa e i termini a schermo, e la pagina di salute torna verde.

---

### 🟡 #164 — Guarda cosa dice Supabase sulle copie di sicurezza: sono cinque minuti e chiudono quattro righe vuote · ⏳ accodata 2026-08-22 14:10

**Cosa cambia:** il documento che spiega come si ripristinano i dati ha quattro righe che dicono
«da verificare», e la data del controllo dice «mai fatto». Sono le righe che rispondono alla
domanda più importante del documento: se domani succede qualcosa ai dati, da dove si riparte.

Oggi ho tolto da quel file una contraddizione: in cima diceva «sul piano gratuito il ripristino al
minuto non c'è», e venti righe più sotto lo elencava fra le cose che ci sono. Due righe che si
escludono, nello stesso documento. Adesso ne resta una sola. Ma resta un buco: cosa c'è davvero non
lo sa nessuno.

Nello stesso giro ho scoperto che **la copia notturna del database non partiva più**, e l'ho
riparata: il programma che la fa era di una versione più vecchia del database e si rifiutava di
lavorare. Il primo collaudo vero è stanotte.

**Cosa devi fare:** aprire Supabase, andare su **Settings → Billing** e poi su **Database →
Backups**, e dirmi tre cose: che piano abbiamo, se c'è il ripristino al minuto, quante copie
giornaliere conserva.

**Se va bene:** riempio le quattro righe con la data del controllo, e da lì si vede se conviene
passare al piano a pagamento oppure no.

> 📌 **19/10 18:58:** il piano adesso è il Pro (lettura di Supabase alle 18:50). Restano da guardare in «Database → Backups» le copie giornaliere e il ripristino al minuto.

---

### 🔴 #162 — Un posto dove tenere una copia delle foto dei prodotti · ⏳ accodata 2026-08-22 09:20

**Cosa cambia:** le immagini dei prodotti **non hanno nessuna copia**. Né uno script, né un passo
del lavoro notturno, né un secchio nostro. La documentazione diceva il contrario: «perdita zero,
ripristino immediato». È il tipo di riga più pericoloso in un documento di emergenza. Chi la legge
smette di cercare la copia. Quella riga adesso dice la verità.

Se il progetto Supabase sparisce, spariscono con lui tutte le foto, e con loro ogni scheda del
catalogo: rifarle vuol dire richiamare **ogni** negoziante a rifotografare tutto.

**Cosa devi fare:** dire dove metterle. Serve un secchio di destinazione (un altro fornitore, non
lo stesso) e le sue chiavi. Il comando di copia è già scritto in `docs/backup-restore.md`, sezione
«Storage backup»: oggi è un piano, non una rete.

**Se va bene:** aggancio la copia delle foto al lavoro notturno che già copia il database. Poi la
prova di ripristino mensile, che da oggi gira da sola, comincia a coprire anche le immagini.

---

### 🔴 #161 — Le tre chiavi di Vercel, e poi una parola: così in produzione ci va solo ciò che ha passato i controlli · ⏳ accodata 2026-08-22 09:20 · 🔁 riscritta 2026-10-16 12:40

> 🔓 **2026-10-24 01:30 — Il database è allineato, e il segreto del database su GitHub adesso funziona.** Il passo 2 qui sotto, `"main": false`, non aspetta più la carta #191. Per il passo 1 mancano ancora le tre chiavi di Vercel.

> ⚠️ **2026-10-16 12:40 — Prima unisci la #206.** La guardia che aspettavi è lì dentro. Poi accendi la regola «Main»: è la carta #177.

**Cosa cambia:** oggi ogni unione su `main` fa partire una pubblicazione di produzione entro pochi secondi, **senza aspettare i controlli**. Un test rosso finisce in produzione lo stesso. Il lavoro che dovrebbe pubblicare dopo i controlli è rosso a ogni unione dal 1° settembre, perché gli mancano i segreti.

**Cosa devi fare, in questo ordine** (al contrario il sito smette di aggiornarsi e basta):

1. GitHub → Settings → Secrets → Actions. Servono quattro segreti.
   · `VERCEL_TOKEN`: lo crei su Vercel, in Account Settings → Tokens. È una password: non devo vederla.
   · `VERCEL_ORG_ID` = `team_O5b1EUNnEQWvcXSNlos567lo` e `VERCEL_PROJECT_ID` = `prj_XvKD8R89QzA7qVyOhltfS85SH4k9`, letti da me sul progetto.
   · `SUPABASE_DB_URL`: la riga del «Session pooler» (Supabase → Connect), la stessa della #134. Senza, dopo la #206 il rilascio si ferma con un errore invece di pubblicare codice su un database vecchio.
2. **Solo dopo aver allineato il database (carta #191)**, in `vercel.json`: `"main": true` diventa `"main": false`.

**Se va bene:** l'unica strada per la produzione diventa «controlli verdi → migrazioni applicate → pubblicazione».

**Cosa non ho verificato.** Che i due identificatori bastino per un rilascio vero: li ho letti, non provati. Gli aggiornamenti vecchi, del 28/8 e del 7/9, li trovi nel registro delle decisioni.

---

### 🔴 #154 — Copia su Vercel le nove chiavi di Supabase, Stripe, Resend e Upstash: senza, il sito non registra un ordine · ⏳ accodata 2026-08-22 09:56 · riscritta 2026-10-10 15:50

> ⏸️ **2026-10-24 14:20 — La chiave di servizio, aspetta il mio via.** Oggi alle 13:40 in produzione c'erano 12 variabili, e la chiave di servizio non c'era. Senza, ogni rotta che chiede l'accesso risponde «non disponibile». Ma il giorno che arriva, partono insieme dieci lavori notturni e si svegliano cose che oggi dormono. Prima le preparo io: i passi in ordine sono nella #210.

> ➕ **2026-10-19 08:45 — Dopo la richiesta 259 del sito, la chiave di servizio serve anche al profilo pubblico.** Senza, la pagina del profilo dice «non trovato». Oggi nessuno l'ha acceso, quindi non tocca nessuno.

> ➕ **2026-10-16 12:40 — Dopo la #206 le chiavi di Stripe sono due:** la seconda è `STRIPE_CONNECT_WEBHOOK_SECRET`, per gli avvisi sui conti dei negozi. Passi nella stessa guida.

> ⚠️ **2026-10-12 17:55 — La chiave di Supabase nasce con la #203:** è la nuova `sb_secret_`. Mai ricopiare la vecchia «Legacy», neanche da Render. Qui restano 8 chiavi.

**Cosa cambia:** con la tua firma «Fai la #154» ho messo su Vercel le 8 chiavi che potevo creare
io: l'indirizzo del sito con il «www», quattro chiavi interne, la coppia per le notifiche e il tetto
di spesa per l'AI. Adesso ce ne sono 12 su 21. Le 9 che mancano le rilascia un servizio esterno, e
le vede solo chi entra nel suo pannello. La più importante è la chiave di servizio del database:
senza, Stripe incassa ma l'ordine non nasce. Quando ripartono i lavori automatici partono anche 7
email vecchie, ferme da giugno e agosto, e 3 promemoria di carrelli. Soldi non se ne muovono: non
ci sono ordini fermi né versamenti da fare.

**Se va bene:** copi le 9 chiavi seguendo i passi in `consegne/salute/2026-10-10-chiavi-vercel.md`,
una decina di minuti. Su Stripe l'indirizzo degli avvisi di pagamento deve avere il «www», perché
Stripe non segue i rimandi. Poi mi scrivi «fatto 154»: ripubblico la stessa versione di oggi e
controllo che il sito risponda e che i lavori automatici ripartano. Se vuoi, scrivi anche «annulla
le email vecchie».

> Storia: accodata il 22/8, quando dopo il passaggio da Render il sito scriveva «localhost» come suo
> indirizzo. Il 10/10 alle 09:30 ho letto la lista vera: 4 chiavi su 21. Alle 15:43 ne ho aggiunte 8.

---

### 🟡 #150 — Il server tornerà a parlare con GitHub, e poi guardiamo cosa c'è nei 7.849 cassetti · ⏳ accodata 2026-08-21 20:05

**In parole semplici:** questa carta parla del server, la macchina accesa che lavora quando tu non ci
sei. Ogni minuto controlla se su GitHub è arrivato qualcosa di nuovo e se lo prende. Stasera abbiamo
scoperto che ha smesso di farlo, e ho trovato il perché.

Quando deve aggiornarsi e trova del lavoro a metà, il server lo mette in un cassetto per fare spazio.
Poi dovrebbe riaprirlo. Non l'ha mai riaperto. Ne aveva **7.849**, e se n'è accorto da solo stasera.

**Un esempio di cosa vuol dire.** Alle 19:31 hai lanciato il comando che allinea il server. Ha
provato, ha messo un cassetto da parte, non ce l'ha fatta lo stesso, e ha lasciato lì il cassetto.
Un minuto dopo ha rifatto la stessa cosa. Così dal 18 agosto.

**Cosa cambia per te:** il server è indietro rispetto a GitHub e non riesce a recuperare. Ha quattro
suoi lavori fermi che non ha mai pubblicato. Finché resta così, tutto quello che unisci non gli
arriva — ed è il motivo per cui stasera nessun comando funzionava.

**Cosa c'era rotto, in due pezzi.** Il primo: il server metteva nel cassetto le cose sbagliate.
L'ostacolo vero restava dov'era, e l'aggiornamento falliva comunque. Il secondo è peggiore. Nessuno
riapriva mai quel cassetto. In tutto il programma non esisteva una riga che lo facesse.

**Cosa devi fare.** Prima metti in pausa le sentinelle per due minuti. Girano ogni minuto e usano
git: è quello che ha fatto fallire il tuo commit di stasera.

```
sudo systemctl stop mycity-watch-main.timer mycity-sentinella.timer mycity-sentinella-dati.timer mycity-sentinella-motore.timer
cd /opt/mycity/ad-mycity
git fetch origin main && git checkout origin/main -- cervello/vps/aggiorna-cervello.sh cervello/allineamento-esito.sh
sudo bash cervello/vps/aggiorna-cervello.sh
```

Cerca in fondo la frase **«✓ Commit pendenti pubblicati su GitHub»**. Se compare, il server è tornato
in linea e i suoi quattro lavori sono salvi.

**Poi guardiamo nei cassetti, senza buttare niente:**

```
cd /opt/mycity/ad-mycity
node cervello/stash-dimenticate.mjs --riassunto
```

Ti dice quanti contengono **memoria vera**, cioè lavoro scritto dal server, e quanti solo file che si
riscrivono da soli. I primi non si toccano finché non decidiamo insieme. Con quel numero ti dico io
cosa recuperare.

**Alla fine riaccendi le sentinelle:**

```
sudo systemctl start mycity-watch-main.timer mycity-sentinella.timer mycity-sentinella-dati.timer mycity-sentinella-motore.timer
```

**Cosa non ho verificato:** che sul server funzioni. Da qui non ci arrivo. Ho provato la riparazione
su copie vere costruite apposta: rimettendo il difetto la prova diventa rossa e conta i cassetti che
crescono, uno, due, tre. Con la riparazione restano zero e il server pubblica.

**Se va bene:** il server torna a ricevere quello che unisci e a pubblicare quello che scrive. E da
domani un guardiano suona da solo se i cassetti ricominciano ad accumularsi.

*(La #144 e la #142 nel frattempo si sono chiuse per conto loro: le trovi segnate ✅ più sotto.)*

---

### 🟡 #120 — Avvisa il fornaio: c'è un circuito welfare gratis a cui può iscriversi subito · ⏳ accodata 2026-08-17 14:05

**Cosa cambia:** a Piacenza esiste già un programma chiamato "Piacenza Pay". Lo gestisce
360Welfare, un'azienda nazionale di buoni pasto, insieme alle 4 associazioni di commercianti
della città. Il programma fa arrivare ai negozi i soldi del welfare aziendale dei dipendenti:
buoni pasto, buoni acquisto. Per il negozio aderire è **gratis**. Paga solo una piccola parte
quando un cliente spende davvero. Non c'entra niente con MyCity: Pane Quotidiano potrebbe
iscriversi oggi stesso, senza aspettare che i nostri pagamenti Stripe siano accesi. È un canale
di soldi in più che il fornaio oggi non sta prendendo.

**Testo pronto da inoltrare (WhatsApp o di persona):**
> «Ciao! Volevo segnalarti una cosa che ho trovato. A Piacenza c'è un programma gratuito chiamato
> "Piacenza Pay". Lo gestisce 360Welfare insieme a Confindustria, Confapi, Confesercenti e
> Confcommercio Piacenza. Fa arrivare ai negozi i buoni pasto e i buoni acquisto welfare dei
> dipendenti delle aziende della zona. Per il negozio è gratis iscriversi, non c'è nessun canone.
> Paghi solo una piccola percentuale quando un cliente spende davvero. Basta scrivere a
> piacenzapay@360welfare.it per iscriverti. Non c'entra con MyCity, è un programma separato — ma
> ti porta clienti e soldi in più senza costo, quindi ti conviene comunque farlo. Fammi sapere se
> vuoi che ti aiuti a scrivere la mail.»

**Se va bene:** lo mandi tu al fornaio. Hai il suo numero, 0523388601 — quando preferisci: ora,
oppure quando riprendi il lavoro operativo il 24/8-1/9. Non costa niente a MyCity e non tocca
nessun paletto: è un consiglio a un partner su un servizio esterno.

**Cosa non ho verificato:** due cose. Se Piacenza Pay ha già negozi come panetterie o gastronomie
bio nel suo circuito. E se la percentuale sulla transazione è alta o bassa — l'articolo dice solo
"nessun costo di ingresso", non parla della commissione sulla vendita.

- **Colore:** 🟡. È un messaggio a una persona reale fuori da MyCity (il fornaio), anche se il
  costo e il rischio sono quasi zero.
- **Reparto:** intelligence
- **Origine:** `{origine:playbook-intelligence-17-8, fonte:piacenza24.eu+ilpiacenza.it+360welfare.it, briefing:90-Memoria-AI/Briefing/2026-08-17-intelligence.md}`

---

### 🟡 #119 — Una tua guardia non si sveglia mai prima che io deleghi lavoro a un senior · ⏳ accodata 2026-08-17 13:35

**Cosa cambia:** ho trovato un buco piccolo ma reale nei tuoi controlli automatici. Il file
`.claude/settings.json` dice a una guardia (`pre-scrittura.mjs`) di svegliarsi prima che io usi lo
strumento chiamato "Task". Ma in questa sessione lo strumento che uso per delegare lavoro a un senior
si chiama "Agent", non "Task". La guardia non riconosce il nome e non si sveglia mai: ogni volta che
delego un compito a un senior, quella guardia salta senza che nessuno se ne accorga. Non è grave da
solo — un'altra guardia (`cancello-senior.mjs`) controlla comunque il risultato quando il senior
finisce — ma il controllo PRIMA della delega manca sempre, silenziosamente, da quando esiste questo
file.

**Se va bene:** incolli tu il blocco corretto (non posso scrivere `.claude/settings.json` da sola, è
bloccato apposta). Basta aggiungere `Agent` accanto a `Task` nella riga del matcher. Nel file, cerca
la sezione `"PreToolUse"` e sostituisci questo pezzo:
```
"matcher": "Bash|Task|mcp__.*",
```
con:
```
"matcher": "Bash|Task|Agent|mcp__.*",
```
È l'unica riga da cambiare, dentro il primo gruppo di `PreToolUse` (quello agganciato a
`pre-scrittura.mjs`).

**Cosa non ho verificato:** non ho controllato se altri repository o altre sessioni con questo stesso
file di permessi hanno lo stesso problema — l'ho trovato solo qui, lavorando su un'altra cosa.

- **Colore:** 🟡 — tocca la configurazione dei tuoi controlli di sicurezza interni, non soldi né dati
  di clienti; è comunque un file che io non posso scrivere da sola per regola tua.
- **Reparto:** AD (trovato dal cancello di fine turno, non da un senior)
- **Origine:** `{origine:cancello-stop-turno-17-8, file:.claude/settings.json, sezione:hooks.PreToolUse}`

---

### 🔴 #118 — Manda il comunicato di lancio a un giornale, ma prima dammi due citazioni vere · ⏳ accodata 2026-08-17 13:20

**Cosa cambia:** ho scritto il comunicato per raccontare alla stampa che MyCity sta nascendo e che Pane
Quotidiano, in Via Calzolai, è il primo negozio a bordo. L'ho controllato un'ora fa sul database vero.
Il negozio esiste. Ha 5 prodotti veri in vendita: per esempio l'hummus di ceci a 2,95€ e il pesto
genovese a 5€. Ma oggi un cliente non può ancora pagare. I pagamenti Stripe sono spenti sul suo
profilo, esattamente come il 10 agosto. Per questo il comunicato NON dice "ordina ora": dice che il
progetto sta nascendo e i pagamenti si accendono nelle prossime settimane. È la versione onesta. Se
scrivessi "puoi già comprare" e un giornalista lo verifica, troverebbe un carrello che non si chiude.
In una città piccola, un errore così non si perdona una seconda volta.

**Se va bene:** appena mi dai le due cose che mancano (sotto), lo mando prima a un giornale online
(PiacenzaSera, il più adatto per una prima uscita leggera) per costruire il "già uscito su…". Tengo da
parte l'esclusiva più pesante per Libertà per quando ci sarà la notizia vera e grande: il primo ordine
pagato per davvero.

**Cosa devi fare — due cose, non posso farle io:**
1. **La tua citazione da fondatore.** Ho scritto una proposta di due frasi nel testo del comunicato
   (`consegne/pr-stampa/2026-08-17-comunicato-nasce-mycity-piacenza.md`). Leggila e dimmi se va bene
   così o riscrivila con le tue parole vere: una citazione finta o generica si vede subito.
2. **Una frase vera del titolare di Pane Quotidiano**, con il suo ok esplicito a comparire con nome e
   cognome sul giornale. Il numero del negozio letto oggi dal database è 0523388601. Bastano 2-3 frasi
   raccolte al telefono o passando in negozio — non posso inventarle io, sarebbe la cosa che brucia di
   più la fiducia di un giornalista se se ne accorge.

Ci sono altri 4 dettagli minori in fondo al file del comunicato: una foto vera, un contatto stampa
dedicato, la data precisa di attivazione pagamenti, e quale numero di desertificazione usare (ho
trovato due cifre diverse in due file del vault, -22,6% e -20,4%, non ancora riconciliate). Non
bloccano quanto le prime due, ma vanno chiusi prima dell'invio vero.

**Cosa non ho verificato:** il numero "-22,6% di negozi in 12 anni" viene dalla ricerca che hai
consegnato tu l'11/8. Non sono riuscita ad aprire il PDF originale per vederne la fonte primissima:
quale ente l'ha misurato, in che anno. Se un giornalista chiede "fonte esatta?", oggi non ho la
risposta pronta. Non ho nemmeno un contatto diretto di nessun giornalista di Piacenza. Ho verificato
solo le caselle email ufficiali delle redazioni (via web, il 17/8), non i nomi delle persone.

- **Colore:** 🔴 — è la voce pubblica dell'azienda verso un giornalista, in una città dove tutti si
  conoscono: resta ferma finché non dai le due citazioni e poi il via libera esplicito.
- **Reparto:** pr-stampa
- **Origine:** `{origine:playbook-stampa-settimana-17-8, invocazione:6, gate:invariato-dal-2026-06-24, file:consegne/pr-stampa/2026-08-17-comunicato-nasce-mycity-piacenza.md}`

---

### 🟡 #104 — Correggi 5 righe nelle tue regole di permesso: è il motivo per cui il giro fallisce da quasi due settimane · ⏳ accodata 2026-08-16 07:20 · 🔄 refresh 2026-08-21 14:50

*Nota: rinumerata da #81 alle 11:12 (collideva col vecchio #81 tabellare "Merge PR #714", mai riutilizzabile).*

**Cosa cambia:** il 4 agosto avevo trovato perché i giri restavano bloccati o scadevano. Cinque righe nel file dei miei permessi dicono "Write" invece di "Edit". Il controllo dei permessi riconosce solo "Edit" per chi scrive file. Per questo, ogni volta che il giro prova a scrivere in memoria, consegne, creativi, cervello o Pannello, il permesso non scatta. Te l'avevo segnalato allora. Non potevo correggerlo da sola: è una protezione voluta, contro il rischio che mi allarghi i permessi da sola. Sono passati 12 giorni. Le righe sono ancora "Write". Ho ricontrollato oggi, 16 agosto. Il giro continua a fallire con lo stesso identico errore. L'ultimo fallimento registrato è del 14/8 alle 11:16. Prima ancora, uno ogni due ore circa, per giorni. Il checkup di salute della macchina è fermo per lo stesso motivo, da oltre 26 ore: non riesce più a scrivere il suo referto.

**Se va bene:** il giro torna a scrivere la memoria regolarmente. Il checkup di salute torna a pubblicarsi da solo. Il Pannello smette di mostrare dati vecchi spacciati per dati di oggi.

**Cosa fare.** Apri `.claude/settings.local.json` sul VPS e in queste 5 righe cambia la parola "Write" in "Edit" (lascia tutto il resto uguale):
```
Write(MyCity-Vault/90-Memoria-AI/**)  →  Edit(MyCity-Vault/90-Memoria-AI/**)
Write(consegne/**)                    →  Edit(consegne/**)
Write(creativi/**)                    →  Edit(creativi/**)
Write(cervello/**)                    →  Edit(cervello/**)
Write(pannello/**)                    →  Edit(pannello/**)
```
Il file non è nel repo: è dentro `.gitignore`. Va modificato a mano sul VPS, non con una PR.

**Cosa non ho verificato:** non ho potuto testare il giro dopo la correzione. Serve il VPS, e io scrivo da un ambiente cloud senza quei permessi. Non so nemmeno se qualcos'altro, oltre a queste 5 righe, contribuisce ai fallimenti. Ho verificato solo che questo stesso errore compare in ogni fallimento registrato dal 12/8 in poi.

**Riconferma 21/8 14:50 — ancora aperta, 5 giorni dopo, e si allarga.** La sentinella macchina segnalava "6 cadenze ferme da quasi 14 giorni" (ritmo-mattino, giro, monitora, ritmo-mezzogiorno, ritmo-sera, ritmo-settimana). Ho controllato che non fosse un falso allarme (mi era già capitato con altri sensori): non lo è. `auto-coscienza/esito-cadenze.json` mostra davvero ogni cadenza ferma al 18/8 (l'ultima riga fresca è "giro" delle 08:36 di quel giorno), anche se il file stesso risulta toccato oggi e anche se in queste ore la memoria si sta pubblicando lo stesso (ultimi commit 14:40/14:44/14:48) — segno che il giro "leggero" di oggi gira, ma il passo che scrive il proprio esito in quel file resta bloccato, stessa causa di questa card. Prova in più di oggi: ho provato a lanciare `systemctl list-timers` per controllare i timer del ritmo sul VPS, come chiede questa stessa card, ed è stato respinto dal controllo permessi prima ancora di partire — il buco non blocca più solo le mie scritture in memoria/cervello/pannello, blocca anche i comandi con cui verificherei se i timer sono vivi. Non ho toccato altro: nessuna nuova card, la diagnosi e la cura restano quelle di sopra.

(dettaglio: vedi memoria `project-settings-local-write-vs-edit-blocca-lavori.md`; prova: `MyCity-Vault/90-Memoria-AI/auto-coscienza/motore-errori.json`, `MyCity-Vault/90-Memoria-AI/auto-coscienza/esito-cadenze.json`)

**Riconferma 21/8 15:35 — stesso blocco, e il freno verificabile esiste già.** Ho riprovato io stessa `node cervello/salute.mjs`: respinto subito, "richiede approvazione", nessuna scrittura possibile. Il file `.claude/settings.local.json` ha ancora le stesse 5 righe `Write(...)` alle righe 24-28. Non serve costruire un nuovo controllo: `cervello/permessi-check.mjs` (regola `forma-file-non-applicata`, AR-562) individua già esattamente questo pattern e diventa rosso se lo trova — è il freno che la card chiede, ma può leggerlo solo chi gira SUL VPS (il file è locale, fuori dal repo). **Cosa fare in più, in un solo giro:** dopo aver cambiato le 5 righe, lanciare sul VPS `node cervello/permessi-check.mjs` — se esce pulito (exit 0) la correzione è confermata dal proprio guardiano, non solo "a occhio".

<!-- posthog-off-vps -->

---

### 🟡 #76 — Apri gli occhi delle sessioni cloud su Cabina e marketplace · ⏳ accodata 2026-08-13 00:30

**Cosa cambia:** quando lavoro da una sessione cloud (come stasera), 7 controlli della visita restano pallini bianchi: «non l'ho potuto vedere da qui». Il motivo è doppio. L'ambiente cloud non ha la rete per raggiungere la Cabina e i database. E non ha le chiavi per leggerne i dati. La parte che non richiedeva niente da te l'ho già fatta: l'indirizzo della Cabina ora è scritto nel repo, la variabile non serve più. Restano due cose che può toccare solo il proprietario dell'ambiente, cioè tu. Si fanno dalle impostazioni dell'ambiente su claude.ai/code (rotellina dell'ambiente → rete e variabili):

**1) Rete (allowlist di uscita).** Aggiungi questi tre host: servono alla visita per bussare alla Cabina e ai database. Ho misurato stasera: oggi il proxy risponde «Host not in allowlist».
```
ad-mycity.vercel.app
clmpyfvpvfjgeviworth.supabase.co
xjljcsorpbqwttrejqte.supabase.co
```
Solo con questo, i 2 pallini della Cabina diventano verdi (o rossi veri, se un giorno è giù davvero): l'indirizzo ora lo trova da sola.

**2) Variabili d'ambiente — facoltativo, servono solo per la vista sui DATI.** Due livelli, scegli tu fin dove arrivare:
- **Minimo (rischio basso):** `MARKETPLACE_SUPABASE_URL = https://clmpyfvpvfjgeviworth.supabase.co` e `MARKETPLACE_SUPABASE_KEY = <la chiave “anon/publishable” del progetto Mycity>`. La chiave la trovi su supabase.com → progetto Mycity → Project Settings → API Keys → anon. È la chiave PUBBLICA di sola lettura, la stessa che gira nel browser del sito. Accende il pallino «La macchina vede i dati veri».
- **Completo (fidati di più):** anche `SUPABASE_URL = https://xjljcsorpbqwttrejqte.supabase.co` e `SUPABASE_SERVICE_KEY = <service key del progetto ad-mycity>`. Accende anche coda e battito del worker visti dal cloud. ⚠️ Questa però è una chiave PADRONA: scrive tutto. Darla alle sessioni cloud è una scelta di fiducia, non un dovere. Senza, quei controlli restano pallini dichiarati e li legge comunque il VPS.

**Se va bene:** la prossima visita da una sessione cloud passa da copertura ~63% a ~85-100%. E i pallini spariscono per il motivo giusto: perché ho guardato davvero, non perché ho smesso di dichiararli.

**Serve da te:** i tre host in allowlist (2 minuti). Le variabili solo se vuoi anche la vista sui dati dal cloud.

- **Colore:** 🟡 — impostazioni del TUO ambiente claude.ai. Le tocchi solo tu: io non posso e non devo.
- **Reparto:** devops-sre + security
- **Origine:** `{origine:salute-2026-08-12, controlli:cabina.viva+cabina.cuore+sensori.vista+worker.coda+worker.battito}`

<!-- permessi-push-e-supabase-da-rinominare -->

---

### 🟡 #74 — 5 righe nuove nel foglio dei permessi del server, nessuno le ha ancora dichiarate · ⏳ accodata 2026-08-12 22:35

**Cosa cambia:** il test che sorveglia i permessi è diventato rosso. Nel foglio dei permessi del server sono comparse cinque righe nuove. Tre permettono il push esplicito su main e sui rami. Due aprono gli strumenti Supabase che scrivono, coi nomi nuovi del server. Nessuna delle cinque aveva un perché scritto da nessuna parte. Il guardiano le ha viste comparire e ha bloccato la prova, come deve fare. I nomi esatti stanno qui sotto nella nota tecnica.

**Se va bene:** il perché di ogni riga l'ho già scritto nel registro del debito. Così il test torna verde senza fingere che il problema non esista. La decisione vera resta tua, su due domande. Prima domanda: il push diretto su main va bene così com'è? Il giro sul VPS lo fa già, ed è dichiarato nel manuale. Oppure va ristretto? Seconda domanda: i due strumenti Supabase che scrivono servono davvero alla macchina? O erano pensati solo per letture? Nel secondo caso vanno tolti, o sostituiti con la versione che legge soltanto.

**Serve da te:** una parola per ciascuna delle due domande. Io non posso toccare il foglio dei permessi: è negato in scrittura alla macchina, apposta.

**Nota tecnica:** trovato riparando il vincolo HARD test-cervello di questo giro (5 test rossi su 1096, uno era questo). File: `.claude/settings.local.json` righe `Bash(git push origin main/feature/*/fix/*:*)` + `mcp__supabase-memoria__execute_sql` + `mcp__supabase-marketplace__execute_sql`. Registro debito aggiornato nello stesso lavoro: `cervello/permessi-debito.json`.
- **Colore:** 🟡 — tocca solo la dichiarazione del debito. I permessi veri restano tuoi.
- **Reparto:** security
- **Origine:** `{origine:giro-2026-08-12, guardiano:permessi-di-guardia.test.mjs}`

<!-- avvisi-permessi-nelle-analisi -->

---

### 🟡 #69 — Dimmi quali piani riscrivo, e in che ordine · ⏳ accodata 2026-08-10 16:15

**Cosa cambia:** i tuoi dieci piani non vengono rivisti dal 24-25 giugno, e adesso so anche cosa dicono di sbagliato: **48 frasi smentite dai fatti**, su nove piani su dieci. Ho messo l'avviso in cima a ognuno, così quando lo apri lo vedi subito, ma **il testo non l'ho toccato**: riscrivere un tuo piano è una revisione tua. La più urgente è il **Piano Istituzionale**, che apre dicendo che il Bando Commercio ER è aperto fino al 21 luglio. Quel bando è chiuso dal 23 giugno — due giorni prima che tu scrivessi quel piano. E il **Piano Vendite** lo ha trasformato in una frase da dire al negoziante: «lo Stato rimborsa il 40%, ma chiude il 21 luglio». È l'unica di queste frasi che può uscire di casa e arrivare a un commerciante vero: se qualcuno la usa, promette soldi che non esistono più.
**Se va bene:** dimmi da quale partire e li rifaccio io, uno per volta, portandoti ogni volta la versione nuova da leggere prima che sostituisca la vecchia. Il mio ordine sarebbe: **① Piano Vendite** (15 frasi, ed è quello che parla ai negozianti) · **② Piano Istituzionale** (8, e apre con la frase sbagliata) · **③ Piano Editoriale** (8, tutte sul negozio-faro) · poi gli altri. Se invece preferisci rivederli tu, l'avviso in cima ti dice riga per riga cosa correggere. Se non facciamo niente, l'avviso resta lì: non è un problema tecnico, è che i piani restano vecchi.
**Nota tecnica:** motore `cervello/piani-verita.mjs` (gira a ogni giro, `--scrivi` riscrive gli avvisi). Le cinque famiglie di smentite: bando ER dato per aperto (17 frasi), negozio-faro ancora Garetti/Casa Linda invece di Pane Quotidiano (20), commissione 12% invece del 10% deciso il 20/7 (4), fotografia del 25/06/2026 presentata come «oggi» (4), PI26 dato per aperto (3, tutte dentro il blocco che rigenera l'AD). Ogni regola cita il fatto in `registro-fatti.json` e ne stampa la fonte. Solo il Piano Prodotto è pulito.
- **Colore:** 🟡 (riscrive testo del vault che è tuo: nessun invio a nessuno, ma la firma sul contenuto è tua)
- **Reparto:** AD + relazioni-istituzionali (bando) · vendite (pitch) · content-social (faro)
- **Origine:** `{origine:piani-verita, seguito-di:PR-690}`

<!-- sensori-spenti-senza-motivo -->

---

### 🟡 #66 — Dimmi se questi occhi della macchina li vuoi accesi o no · ⏳ accodata 2026-08-10 12:16 · 🔄 refresh 2026-08-16 23:52

**Cosa cambia:** ci sono strumenti già costruiti che non stanno guardando niente: `mcp_supabase`, `telegram_bot`. Non sono rotti — non sono mai stati accesi, e non risulta che tu abbia deciso di lasciarli spenti: semplicemente nessuno te l'ha chiesto. È già successo: i controlli che dicono se il sito e il Pannello sono in piedi sono rimasti spenti per 163 giri di fila, e nessuna card te l'ha mai detto.

**Se va bene:** mi dici per ognuno «acceso» o «lasciamolo spento». Se dici spento lo scrivo come una tua decisione e non te lo richiedo mai più. Se dici acceso ti dico l'unica riga che serve per farlo partire.

**Nota tecnica:** difetti AR-105 e AR-108. I motivi vivono in `cervello/sensori-motivi.json` e il guardiano `sensori-spenti-check.mjs` resta rosso finché uno spento non dice perché. Questa card non si ripete: se c'è già, non se ne accoda un'altra.
- **Colore:** 🟡 (accende un controllo in sola lettura, non manda niente a nessuno)
- **Reparto:** devops-sre
- **Origine:** `{origine:auto-radiografia, difetti:AR-105+AR-108}`

<!-- cancello-stop-ancora-ferma-al-4-8 -->

---

### 🟡 #42 — Togli alla macchina il permesso di eseguire qualunque programma si scriva da sola · ⏳ accodata 2026-07-29 18:50 · aggiornata 2026-11-25 12:55

**Cosa cambia:** nel foglio dei permessi (`.claude/settings.json`) ci sono due righe col jolly: `node cervello/*.mjs` e `bash cervello/*.sh`. Queste righe non dicono «può lanciare questi programmi». Dicono «può lanciare qualunque programma finisca in quella cartella» — e quella cartella la scrive la macchina stessa. I freni veri (la pausa, la tua firma, il controllo su chi riceve un messaggio) stanno dentro ai singoli programmi. Con il jolly si può arrivare a un programma senza passare dal freno che contiene. Non sto dicendo che sia già successo. Sto dicendo che oggi nessuno lo impedirebbe. **Novità 13/8:** il jolly non è solo un rischio — è anche il motivo per cui `test-cervello.mjs`, `gate-veri.mjs`, `pota-apprendimento.mjs` e altri restano bloccati da un'approvazione che in sessione chat non arriva mai (documentato ~16 volte in [[STATO]] dal 4/8). Applicare questa card li sblocca anche per questo.
**Se va bene:** sostituisci le due righe col jolly con i due blocchi qui sotto. Poi lanci `node cervello/permessi-check.mjs` e quella segnalazione sparisce. Da lì in avanti, se serve un programma nuovo, aggiungi il permesso a mano. Aggiungere una riga si vede. Il jolly no.

**⚠️ Aggiornato il 25/10: l'elenco qui sotto era indietro di 19 programmi** (il 23/8 lo era di 51). Dieci erano entrati nel documento ma non in questa card. Nove non li vedeva lo strumento che rifà l'elenco. Adesso una prova diventa rossa se questa card resta indietro rispetto a chi lancia.

Al posto di `"Bash(node cervello/*.mjs:*)"` — 156 righe:

```json
      "Bash(node cervello/adozione-medicine.mjs:*)",
      "Bash(node cervello/agent-registry-check.mjs:*)",
      "Bash(node cervello/allinea-scan-cantiere.mjs:*)",
      "Bash(node cervello/allocazione-check.mjs:*)",
      "Bash(node cervello/apprendimento-guardiano.mjs:*)",
      "Bash(node cervello/auto-fix.mjs:*)",
      "Bash(node cervello/avviso-telegram.mjs:*)",
      "Bash(node cervello/banco-ai.mjs:*)",
      "Bash(node cervello/battito-esterno.mjs:*)",
      "Bash(node cervello/bilancio-vivo.mjs:*)",
      "Bash(node cervello/bottega/scelta-worker.mjs:*)",
      "Bash(node cervello/bottega/testo-lavoro.mjs:*)",
      "Bash(node cervello/c4-cancelli.mjs:*)",
      "Bash(node cervello/calibrazione.mjs:*)",
      "Bash(node cervello/cancello-lotto.mjs:*)",
      "Bash(node cervello/cantiere-prove.mjs:*)",
      "Bash(node cervello/capacita.mjs:*)",
      "Bash(node cervello/chiudi-sito.mjs:*)",
      "Bash(node cervello/chiusura-loop.mjs:*)",
      "Bash(node cervello/ci-stato.mjs:*)",
      "Bash(node cervello/coerenza-fatti.mjs:*)",
      "Bash(node cervello/coerenza-rischi.mjs:*)",
      "Bash(node cervello/collega-marketplace.mjs:*)",
      "Bash(node cervello/conflitti-memoria.mjs:*)",
      "Bash(node cervello/consenso-azione.mjs:*)",
      "Bash(node cervello/contesto-lezioni.mjs:*)",
      "Bash(node cervello/conto-motore.mjs:*)",
      "Bash(node cervello/conto-token.mjs:*)",
      "Bash(node cervello/correzione-nicola-gate.mjs:*)",
      "Bash(node cervello/costo-ai.mjs:*)",
      "Bash(node cervello/cristallizza-apprendimento.mjs:*)",
      "Bash(node cervello/cronicita-allarmi.mjs:*)",
      "Bash(node cervello/deferral-agenti.mjs:*)",
      "Bash(node cervello/delta-gate.mjs:*)",
      "Bash(node cervello/due-case.mjs:*)",
      "Bash(node cervello/durata-copione.mjs:*)",
      "Bash(node cervello/entrate-senza-cancello.mjs:*)",
      "Bash(node cervello/errore-motore.mjs:*)",
      "Bash(node cervello/esegui-azione.mjs:*)",
      "Bash(node cervello/esito-cadenza.mjs:*)",
      "Bash(node cervello/esito-claim.mjs:*)",
      "Bash(node cervello/esito-scrittura.mjs:*)",
      "Bash(node cervello/esperimenti-check.mjs:*)",
      "Bash(node cervello/firma-check.mjs:*)",
      "Bash(node cervello/freno-costi.mjs:*)",
      "Bash(node cervello/freno-scattato.mjs:*)",
      "Bash(node cervello/freschezza-cadenze.mjs:*)",
      "Bash(node cervello/freschezza-checklist.mjs:*)",
      "Bash(node cervello/freschezza-intelligence.mjs:*)",
      "Bash(node cervello/freschezza-okr.mjs:*)",
      "Bash(node cervello/freschezza-rischi.mjs:*)",
      "Bash(node cervello/freschezza-segnali.mjs:*)",
      "Bash(node cervello/gate-veri.mjs:*)",
      "Bash(node cervello/git-merge.mjs:*)",
      "Bash(node cervello/git-pr.mjs:*)",
      "Bash(node cervello/glossario-kpi-check.mjs:*)",
      "Bash(node cervello/goku.mjs:*)",
      "Bash(node cervello/guardiani-check.mjs:*)",
      "Bash(node cervello/guardiano-capacita.mjs:*)",
      "Bash(node cervello/guardiano-tempo.mjs:*)",
      "Bash(node cervello/housekeeping-azioni.mjs:*)",
      "Bash(node cervello/housekeeping-stato.mjs:*)",
      "Bash(node cervello/intelligence-agenda.mjs:*)",
      "Bash(node cervello/istante-cancello.mjs:*)",
      "Bash(node cervello/keyword-owner-check.mjs:*)",
      "Bash(node cervello/kit-visita-check.mjs:*)",
      "Bash(node cervello/lavori-trovati.mjs:*)",
      "Bash(node cervello/letargo.mjs:*)",
      "Bash(node cervello/lezione-nuova.mjs:*)",
      "Bash(node cervello/macchina-del-tempo.mjs:*)",
      "Bash(node cervello/mappa-macchina.mjs:*)",
      "Bash(node cervello/marketplace.mjs:*)",
      "Bash(node cervello/metabolismo.mjs:*)",
      "Bash(node cervello/midollo-spinale.mjs:*)",
      "Bash(node cervello/no-path-cablati-check.mjs:*)",
      "Bash(node cervello/non-vacuita.mjs:*)",
      "Bash(node cervello/north-star-check.mjs:*)",
      "Bash(node cervello/notifica-approvazioni.mjs:*)",
      "Bash(node cervello/notizia.mjs:*)",
      "Bash(node cervello/onesta-check.mjs:*)",
      "Bash(node cervello/ora-non-futura.mjs:*)",
      "Bash(node cervello/pacchetti-lotto.mjs:*)",
      "Bash(node cervello/pagella-intelligenza.mjs:*)",
      "Bash(node cervello/pagella-squadra.mjs:*)",
      "Bash(node cervello/pausa-check.mjs:*)",
      "Bash(node cervello/percorsi-git.mjs:*)",
      "Bash(node cervello/peso-contesto.mjs:*)",
      "Bash(node cervello/peso-file-cabina.mjs:*)",
      "Bash(node cervello/piani-data.mjs:*)",
      "Bash(node cervello/piani-verita.mjs:*)",
      "Bash(node cervello/porte-check.mjs:*)",
      "Bash(node cervello/pota-apprendimento.mjs:*)",
      "Bash(node cervello/pota-memoria.mjs:*)",
      "Bash(node cervello/pota-quaderno.mjs:*)",
      "Bash(node cervello/prediagnosi.mjs:*)",
      "Bash(node cervello/prossima-card.mjs:*)",
      "Bash(node cervello/prossimo-ar.mjs:*)",
      "Bash(node cervello/prova-rimessa.mjs:*)",
      "Bash(node cervello/prova-sito.mjs:*)",
      "Bash(node cervello/prova-trigger.mjs:*)",
      "Bash(node cervello/prove-oneste.mjs:*)",
      "Bash(node cervello/quadro.mjs:*)",
      "Bash(node cervello/radiografia-in-corsa.mjs:*)",
      "Bash(node cervello/radiografia-marketplace-digest.mjs:*)",
      "Bash(node cervello/radiografia-sessioni.mjs:*)",
      "Bash(node cervello/registra-cadenza.mjs:*)",
      "Bash(node cervello/registro-scelte-check.mjs:*)",
      "Bash(node cervello/retry-policy.mjs:*)",
      "Bash(node cervello/riconcilia-perimetro.mjs:*)",
      "Bash(node cervello/riparazione-sessioni.mjs:*)",
      "Bash(node cervello/rotte-scriventi-check.mjs:*)",
      "Bash(node cervello/sala-voce-check.mjs:*)",
      "Bash(node cervello/salute.mjs:*)",
      "Bash(node cervello/sblocco-capacita.mjs:*)",
      "Bash(node cervello/scadenzario-check.mjs:*)",
      "Bash(node cervello/scan-segreti.mjs:*)",
      "Bash(node cervello/scheda-cliente.mjs:*)",
      "Bash(node cervello/schede-pacchetto.mjs:*)",
      "Bash(node cervello/scorecard-rubrica.mjs:*)",
      "Bash(node cervello/scritture-a-rischio.mjs:*)",
      "Bash(node cervello/scrivania.mjs:*)",
      "Bash(node cervello/senior-sola-lettura.mjs:*)",
      "Bash(node cervello/sensore-cassa.mjs:*)",
      "Bash(node cervello/sensori-spenti-check.mjs:*)",
      "Bash(node cervello/sentinella-budget.mjs:*)",
      "Bash(node cervello/sentinella-dati.mjs:*)",
      "Bash(node cervello/sentinella-fonti.mjs:*)",
      "Bash(node cervello/serratura-ramo.mjs:*)",
      "Bash(node cervello/si-capisce.mjs:*)",
      "Bash(node cervello/sicurezza-supabase.mjs:*)",
      "Bash(node cervello/sincronizza-proposte.mjs:*)",
      "Bash(node cervello/sistema-immunitario.mjs:*)",
      "Bash(node cervello/sonda-volano.mjs:*)",
      "Bash(node cervello/spazza-temporanei.mjs:*)",
      "Bash(node cervello/spazzata-fratelli.mjs:*)",
      "Bash(node cervello/stampo-check.mjs:*)",
      "Bash(node cervello/stash-dimenticate.mjs:*)",
      "Bash(node cervello/supervisione-negozi.mjs:*)",
      "Bash(node cervello/sync-worker-plugins.mjs:*)",
      "Bash(node cervello/tasso-chiusura.mjs:*)",
      "Bash(node cervello/tasso-lezioni.mjs:*)",
      "Bash(node cervello/taste-file.mjs:*)",
      "Bash(node cervello/test-cervello.mjs:*)",
      "Bash(node cervello/test-pannello.mjs:*)",
      "Bash(node cervello/test/battito-esterno.test.mjs:*)",
      "Bash(node cervello/test/i-freni-di-spesa-scollegati.test.mjs:*)",
      "Bash(node cervello/test/il-testo-di-bottega-non-porta-l-altro-negozio.test.mjs:*)",
      "Bash(node cervello/test/lotto-a-pacchetti-conto.test.mjs:*)",
      "Bash(node cervello/test/lucchetto-per-corsia.test.mjs:*)",
      "Bash(node cervello/test/pw-driver.mjs:*)",
      "Bash(node cervello/test/quadro.test.mjs:*)",
      "Bash(node cervello/turno-senior.mjs:*)",
      "Bash(node cervello/uscite-check.mjs:*)",
      "Bash(node cervello/utilizzo-senior.mjs:*)",
      "Bash(node cervello/valida-contratti.mjs:*)",
      "Bash(node cervello/vault-sanita.mjs:*)",
      "Bash(node cervello/verifica-avversariale.mjs:*)",
      "Bash(node cervello/verifica-sensori.mjs:*)",
```

Al posto di `"Bash(bash cervello/*.sh:*)"` — 18 righe:

```json
      "Bash(bash cervello/giro.sh:*)",
      "Bash(bash cervello/installa-bats.sh:*)",
      "Bash(bash cervello/installa-hooks.sh:*)",
      "Bash(bash cervello/riparazione/sorveglia.sh:*)",
      "Bash(bash cervello/ritmo.sh:*)",
      "Bash(bash cervello/vps/aggiorna-cervello.sh:*)",
      "Bash(bash cervello/vps/collega-claude.sh:*)",
      "Bash(bash cervello/vps/collega-cursor.sh:*)",
      "Bash(bash cervello/vps/diagnostica-completa.sh:*)",
      "Bash(bash cervello/vps/giro-ora.sh:*)",
      "Bash(bash cervello/vps/install-ritmo-timers.sh:*)",
      "Bash(bash cervello/vps/recupera-lavori-orfani.sh:*)",
      "Bash(bash cervello/vps/riconcilia-memoria.sh:*)",
      "Bash(bash cervello/vps/ritmo-ora.sh:*)",
      "Bash(bash cervello/vps/setup.sh:*)",
      "Bash(bash cervello/vps/test-agent.sh:*)",
      "Bash(bash cervello/vps/test-giro-prompt.sh:*)",
      "Bash(bash cervello/vps/watch-main.sh:*)",
```
**Aggiunto il 23/8: nello stesso foglio ci sono altre tre righe**, e con quelle si chiude anche **AR-142**, l'altro bloccante sui permessi. Una gesto sola per tutt'e due. ① Manca il divieto di spingere sul ramo principale: aggiungi al `deny` le righe `"Bash(git push origin main:*)"` e `"Bash(git push --force:*)"`. Ho scelto il divieto **mirato** e non `git push` intero, perché la macchina deve poter spingere sul suo ramo — altrimenti non può più aprirti una richiesta. ② Nell'`allow` c'è `mcp__Supabase__execute_sql`, che **modifica** il database: consiglio di toglierlo, ho controllato e nessuno script della macchina lo usa. ③ Cinque righe usano `Write(...)` dove il programma vuole `Edit(...)`: sono quelle che stampano l'avviso a ogni avvio, e la protezione vera è già lì accanto. Il dettaglio di tutt'e tre sta nel documento.

**Nota tecnica:** difetti AR-206 parte (a) e AR-142. Il documento intero, con il perché, sta in `consegne/sicurezza/2026-07-29-permessi-senza-jolly.md` — ed è GENERATO da `cervello/permessi-elenco.mjs`, non più tenuto a mano. Il lotto 33 ha verificato la parte (b). È la regola `no-jolly-su-cartella-scrivibile` in `cervello/permessi-check.mjs`. Esiste già e funziona: segnala correttamente entrambe le forme. La parte (a) non l'ho fatta io di proposito. `.claude/settings.json` è negato in scrittura alla macchina apposta (regola `no-auto-permessi`). Scavalcare quel confine per chiudere un difetto sul confine sarebbe stato assurdo. Restano fuori due parti, infrastrutturali, per un lotto a sé: il controllo di provenienza su ogni script, e le chiavi tenute fuori dall'ambiente del worker.
- **Colore:** 🟡 (restringe i permessi della macchina: non manda niente a nessuno, ma va provato che il giro continui a girare)
- **Reparto:** security + devops-sre
- **Origine:** `{origine:lotto-33-perimetri, difetto:AR-206}`

<!-- radiografia-comando-rotto -->

---

<!-- SUPERVISIONE-NEGOZI:INIZIO -->
## 🛡️ Supervisione negozi & prodotti — proposte di riempimento (aggiornato 2026-09-01 11:53)
Nessuna proposta di riempimento automatico in questo giro. Report: [[consegne/supervisione/2026-09-01-supervisione.md]].

> ⚠️ **Scritture al database: si approva un gruppo alla volta** (niente «ok a tutte»). Ogni gruppo
> è un valore DEDOTTO dalla macchina, non fornito dal negozio; per prezzo/orari/descrizione serve prima
> la conferma del dato dal negozio (restano «da procurare», non li scrive nessun autofill).

---

## Dimmi a cosa serve il video da 10 minuti e firma la prova da 2 dollari (aggiunta 2026-12-11 15:08)
- **Stato:** firmata da Nicola l'11/12 alle 15:35. Ha scelto la strada A con 10 scene sole, circa 28 secondi, e un tetto di 3,50 $. Fatto l'11/12 alle 19:00: il video è montato e sono stati spesi 1,97 $. Il seguito è nella scheda qui sotto.
- **Reparto:** @ai-video.
- **Colore:** 🔴. Il noleggio della scheda su vast.ai spende soldi veri.
- **Contenuto:** il preventivo con tre strade e il programma che rifà il conto, in consegne/video/2026-12-11-video-10-minuti/PREVENTIVO.md e preventivo.mjs. Tutto in movimento costa circa 58 $, metà movimento e metà foto circa 34 $, solo foto mosse circa 9 $. La prova consigliata dura 30 secondi: 5 scene in movimento e 5 foto, circa 1,85 $ e circa 1 ora e 45 di scheda, col generatore di oggi. Sul credito vast.ai ci sono 16,73 $ (11/12 15:05).
- **Cosa cambia:** la prova misura due cose che oggi sono stime: quanto dura portare una clip a 1080p e quante scene AI vanno buttate. Con quelle misure il prezzo dei 10 minuti diventa un numero vero, prima di spendere i 30-60 $ del video intero.
- **Se va bene:** rispondi con tre cose. La prima: a cosa serve il video, cioè chi lo guarda e dove esce. La seconda: la strada scelta, A, B o C. La terza: «ok prova video 2 $». Faccio scrivere testo e scaletta del primo capitolo dai senior, lancio la prova e ti mando la clip con il costo letto dal credito. Poi propongo le modifiche al generatore per il video lungo, in una PR.

---

## Firma 1 dollaro per rifare due scene del video Memento (aggiunta 2026-12-11 19:00)
- **Reparto:** @ai-video.
- **Colore:** 🔴. Si paga la scheda noleggiata su vast.ai. L'ultimo giro si è fermato a metà, quindi il freno chiede una firma nuova.
- **Contenuto:** il video corretto è consegne/video/2026-12-11-video-10-minuti/prima-memento-v2.mp4. Il collaudo è COLLAUDO.md accanto. Due scene su dieci sono bocciate. Nella prima la cornetta del telefono vola da sola. Nell'ultima telefono, cappotto e disco hanno colori diversi dalle scene prima. Si rifanno con le foto di partenza descritte meglio, insieme al bicchiere senza i cerchi d'acqua: circa 0,92 $ e circa 70 minuti di scheda. Della firma restano 1,47 $.
- **Cosa cambia:** il video apre senza l'oggetto che vola e chiude con la stessa stanza vista prima, tutta intatta. Così la frase «Guardalo di nuovo.» ha senso.
- **Se va bene:** rispondi «ok rifai 1 $». Lancio la prova corta e poi il giro. Rimonto e ti mando il video finale con il costo letto dal credito. Se rispondi «tienilo così», chiudo il lavoro con la v2.

---

## Fai partire la pubblicità del Tropico sui lunedì delle feste (aggiunta 2026-12-07 02:16)
- **Reparto:** @ads-performance.
- **Colore:** 🔴. Soldi veri del titolare (circa 80 euro a Meta) e una pubblicità che esce a nome del locale.
- **Contenuto:** lo spot «Il lunedì diventa venerdì», 14 secondi, verticale e 4:5, coi testi dell'inserzione, nella pagina https://claude.ai/artifact/HQfnAA7dXLWvyiSHSf13Ky. Campagna e tre controlli prima del via (musica, ore del fisso, etichetta dell'AI) in consegne/clienti/tropico-latino/2026-12-07-spot-lunedi-feste.md.
- **Cosa cambia:** chi abita a Piacenza e scorre Instagram, Facebook o TikTok vede che il Tropico, di solito chiuso il lunedì, apre il 7, 14, 21 e 28 dicembre, e può chiamare per prenotare con un tocco. Il titolare paga circa 80 euro in tutto, dentro i circa 150 previsti a dicembre.
- **Se va bene:** rispondi «ok spot Tropico» con le ore del fisso, e carichi lo spot in Gestione inserzioni coi testi della pagina. Prima del 12 preparo la versione senza il 7 (14, 21 e 28), gratis. Ogni martedì chiediamo al titolare quante chiamate e quanti tavoli sono arrivati.

---

## Approva la risposta automatica per chi scrive ENTRO su Instagram, poi attivala (aggiunta 2026-12-05 22:38)
- **Reparto:** @content-social.
- **Colore:** 🔴. Scrive a titolari veri, da lunedì 7 dicembre alle 20:30.
- **Contenuto:** il primo messaggio automatico alle parole chiave ENTRO ed ENTRA, e il secondo messaggio col link «Solo MyCity», che prepara l'AD e mandi tu. Testo e perché in consegne/social/campagne/2027-01-piacenza-accesa/video-sponsorizzato/RISPOSTA-ENTRO.md.
- **Cosa cambia:** chi scrive ENTRO dopo il video riceve subito una risposta. È gratis, senza abbonamenti, con le stesse promesse del video. Poi il titolare ti manda nome, via e cosa vende.
- **Se va bene:** rispondi «ok risposta ENTRO» e attivala in Meta Business Suite prima di lunedì sera. Poi prova con un messaggio da un altro profilo.

---

## Scegli come arrivano al negozio i soldi dei contanti quando accendiamo la carta (aggiunta 2026-12-05 22:55)
- **Reparto:** @marketplace-payments, con @finanza e l'AD.
- **Colore:** 🔴. Soldi veri dei clienti e dei negozi.
- **Contenuto:** Nicola, 5/12 verso le 22:50: «bisogna attivare il pagamento con la carta». L'interruttore nel codice è pronto, ma accenderlo da solo fa dire al sito una cosa falsa: «la tua parte passa sul conto Stripe un'ora dopo la consegna», anche per gli ordini in contanti. Serve una scelta:
  1. **Contanti come oggi (consigliata):** le carte passano da Stripe, i contanti restano col tuo bonifico del lunedì sull'IBAN. Io sistemo le frasi di «Guadagni», delle domande frequenti e della lista «pronto a incassare» per dire tutte e due le cose. Un negozio senza conto Stripe resta solo in contanti.
  2. **Tutto da Stripe:** anche i contanti li versa Stripe, dal giorno dopo il tuo ultimo lunedì a mano. Le frasi sono già giuste, ma ogni negozio deve aprire il conto Stripe per ricevere qualunque soldo, e tu devi caricare i contanti incassati sul saldo Stripe.
  Poi, in tutti e due i casi, su Vercel vanno quattro chiavi: `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_CONNECT_WEBHOOK_SECRET`. Oggi non ce n'è nessuna. Su Stripe va attivato Connect, per collegare i conti dei negozi, con i dati di chi incassa. Questa è ancora la domanda aperta su MyCity o SDG.
- **Aggiornamento 2026-12-11 00:15:** hai scelto la B. Quando accendi la carta, il negozio riceve tutto, senza trattenuta.
- **Aggiornamento 2026-12-10 14:05 (finanza):** prima va scelta la strada A o B della card #330. Con la B la carta si accende senza la trattenuta del 10%, e la prova del versamento al negozio si fa con commissione 0.
- **Cosa cambia:** un cliente di Pane Quotidiano paga la focaccia con la carta, appena il fornaio ha finito la verifica del suo conto Stripe. Fino ad allora per lui resta solo il contante.
- **Se va bene:** fai tu un pagamento vero da pochi euro e lo seguiamo fino al bonifico del negozio, prima di dirlo ai clienti.

---

## Rispondi alle domande sui difetti del sito (2026-12-05 08:40)
- **Contenuto:** 32 voci in consegne/riparazioni/2026-12-04-duecento/per-nicola.md.
- **Anche (5/12 23:50):** tre scelte per spendere meno, capitolo 6 di consegne/audit/2026-12-05-lezioni-duecento/analisi.md: «sì prove comuni», «sì migrazioni», «sì sessione unica».
- **Risposta 2026-12-11 10:40-11:00:** «sì prove comuni», «sì migrazioni»; la sessione unica no, sessioni separate. Le 138 voci le rispondi all'AD, 20 alla volta: restano qui finché non sono finite.
- **Aggiornamento 2026-12-11 10:35:** hai chiesto di risolvere 200 difetti. Le tre scelte decidono quanti: senza firme l'atteso è circa 175 chiusi, con «sì prove comuni» e «sì migrazioni» circa 200-210. «Sì sessione unica» è la tappa 1 della proposta. Analisi in consegne/riparazioni/2026-12-11-duecento/analisi-prima.md; la lista aggiornata è per-nicola.md nella stessa cartella, 138 voci.
- **Cosa cambia:** le voci entrano in riparazione.
- **Se va bene:** rispondi all'AD.

---

## Scegli cosa fare del controllo dei tagli nei reel, poi mettilo nel pacchetto (aggiunta 2026-12-04 18:30, accorpata 23:10)
- **Reparto:** @ai-video, con @qa.
- **Colore:** 🟡. Cambia uno strumento della macchina, senza soldi.
- **Il perché:** il programma che misura i reel regge su durata, formato, audio e volume, ma sui tagli è al terzo collaudo rosso. La scelta passa a te.
- **Contenuto:** «restringi» (consigliata): gancio e ritmo diventano un avviso da guardare a occhio. «semplifica»: si misurano solo su foto e clip a tutto schermo. «continua»: un quarto giro di riparazione. Referto: creativi/studio-social/test/collaudi/collaudo-3-controlla-reel.md. Dopo la scelta il controllo entra nel pacchetto dei reel (card delle 12:30, archiviata).
- **Cosa cambia:** ogni reel esce col controllo della forma.
- **Se va bene:** rispondi «restringi», «semplifica» o «continua».

---

## Guarda il video per far entrare i negozi (aggiunta 2026-12-04 18:12, aggiornata 21:10)
- **Reparto:** @ai-video.
- **Colore:** 🔴. Esce in pubblico, con 21 € di pubblicità.
- **Contenuto:** il reel del lancio di lunedì 7 dicembre alle 20:30, per i titolari: lancio-A-parlato.mp4, 29 secondi, verde, con la voce più umana che abbiamo (tua scelta delle 20:57). Cartella: consegne/social/campagne/2027-01-piacenza-accesa/video-sponsorizzato/ (inserzione in SCALETTA.md, voci in MONTAGGIO.md). La versione con immagini vere è in lavorazione.
- **Cosa cambia:** dal 7 dicembre i titolari vedono il video, e chi è interessato ti scrive ENTRO in privato.
- **Se va bene:** rispondi «ok parlato», oppure dimmi la frase che suona ancora finta.

---

## Scegli se rimettere al lavoro gli esperti una volta alla settimana, con una sessione nel cloud (aggiunta 2026-12-04 13:15)
- **Reparto:** @capo-del-personale, con @builder-automazioni.
- **Colore:** 🟡. Consuma ogni settimana una parte del piano Max. Gli esperti preparano bozze, e niente esce senza la tua firma.
- **Il perché:** il giro che metteva al lavoro 6 esperti ogni giorno ha fatto 26 briefing a luglio e 1 a novembre. Il server è spento per tua scelta dal 24/11. Gli esperti di marketing sono fermi da 102 giorni.
- **Contenuto:** un'attività programmata nel cloud, ogni lunedì mattina, lancia `cervello/turno-senior.mjs` e mette al lavoro i 6 di turno coi loro mansionari. Il lavoro giallo e rosso finisce in coda come sempre. Prima si toglie dalla rotazione chi oggi non può fare niente, per esempio retail-media con un negozio solo. Preventivo rifatto il 9/12: 4 esperti più il capo, 0,82-0,94 milioni di token a settimana. Referto: `consegne/audit/2026-12-04-senior-marketing-codice.md`.
- **Cosa cambia:** ogni lunedì 6 esperti lavorano e ti lasciano bozze pronte da firmare. In circa 5 mesi passano tutti e 136. Il capo del personale sceglie i compiti veri, guarda chi consegna e lo scrive nella pagella.
- **Se va bene:** rispondi «sì al turno del lunedì», oppure un altro giorno, oppure «3 esperti invece di 6». Creo l'attività e il primo lunedì guardo cosa consegnano.
- **Stato:** in attesa del tuo sì (2026-12-09 03:19). Il testo dell'attività è pronto in `consegne/personale/turno-del-lunedi.md`. I programmi che usa sono nella richiesta ad-mycity#1260. La creazione l'ha fermata il controllo dei permessi della sessione. Un senior costa fra 138 e 169 mila token, il capo 263 mila. Con 4 esperti si sta nel tetto, con 6 no.

---

## Scegli i volantini e il borsone da stampare, poi portali in copisteria (aggiunta 2026-12-04 01:10)
- **Reparto:** @designer, con @marketing, @direttore-creativo e @qa-designer.
- **Colore:** 🔴. Si spendono soldi veri per la stampa, e il materiale va in giro per la città.
- **Contenuto:** i file sono in `creativi/stampa-2026-12/pdf-per-tipografia/` e le anteprime in `creativi/stampa-2026-12/anteprime/`. Il riepilogo è in `consegne/marketing/2026-12-03-volantini-borsone/04-consegna.md`.
  - Volantino da banco A6, 300 copie. Bacheca A4 con 5 strisce da strappare, 40 fogli. Passanti A6, 500 copie. Sono le tirature proposte da @marketing: i prezzi li dà la copisteria.
  - Si stampa la serie «oggi», senza consegna né contanti, finché il sito non prende ordini. La serie «a sito aperto» si stampa all’apertura.
  - Borsone: consigliata la versione a un colore, terracotta su tela naturale. Prima servono le misure vere dal fornitore, soprattutto dove cade la piega del lato.
  - Prima della tiratura: stampa una prova al 100% e leggi i QR con due telefoni a 20, 30 e 50 cm.
- **Cosa cambia:** a Piacenza girano i primi materiali di MyCity, con un QR diverso per ogni pezzo. Così sapremo quale porta più visite al sito.
- **Se va bene:** dopo 14 giorni guardo quante visite ha portato ogni pezzo, ogni 100 copie distribuite. Poi ti dico cosa ristampare e cosa togliere.

---

## Scegli cosa fare del controllo sui fogli della visita, bocciato tre volte (aggiunta 2026-12-03 23:25)
- **Reparto:** @vendite, con l'AD.
- **Colore:** 🟡. Non tocca soldi, negozi o clienti.
- **Il perché:** su 33 frasi false scritte in modo nuovo il controllo ne ha prese 2. Al terzo rosso scegli tu.
- **Contenuto:** le tre strade sono in consegne/vendite/2026-12-03-due-scelte-squadra-conquista.md. Consiglio «restringi»: resta da lanciare a mano.
- **Cosa cambia:** con «restringi» il foglio si rilegge a occhio. Con «semplifica» un prezzo sbagliato non entra più.
- **Se va bene:** rispondi «restringi», «semplifica» o «continua».

---

## Fai sistemare quattro righe vecchie del registro e del contesto, che dicono il contrario di oggi (aggiunta 2026-12-03 23:25)
- **Reparto:** l'AD, con @vendite.
- **Colore:** 🟡. Sono righe che i senior leggono prima di proporre qualcosa ai negozi.
- **Contenuto:** le quattro righe sono nello stesso documento. Una dice che senza abbonamento la vetrina non si vede, ma il 1/12 hai detto «Sì, entra e vende».
- **Cosa cambia:** i senior trovano una risposta sola, invece di fermarsi a chiederti.
- **Se va bene:** rispondi «sì righe vecchie». I due file tuoi li tocco solo dopo il tuo sì al testo.

---

## Decidi se nascondere anche fuori dal registro le due falle rese riservate stasera (aggiunta 2026-12-03 22:55)
- **Reparto:** la regia sesta della radiografia completa, per l'AD.
- **Colore:** 🟡. Riscrivere file della memoria è reversibile, ma Nicola ha detto che la storia non si riscrive: si chiede prima.
- **Il perché:** alle 20:42 Nicola ha reso riservate due voci nel registro, solo lì. Oggi sono R343 e R344.
- **Contenuto:** il testo vecchio dei due titoli resta in file vivi che non sono storia. Sono una riga della bacheca delle sessioni del 3/12 20:42 e sette file della cartella consegne/radiografia/2026-12-02-tutto. L'elenco è nel referto consegne/audit/2026-12-03-radiografia.md, in fondo.
- **Cosa cambia:** con un sì riscrivo quei titoli con la forma «Falla di sicurezza R343» e «R344», senza toccare la storia né i rami vecchi. Con un no restano come sono.
- **Se va bene:** la regia controlla con una ricerca che i due titoli vecchi non compaiano più nei file vivi.

---

## Rispondi alle domande che sbloccano 68 difetti, anche poche alla volta (aggiunta 2026-11-29 03:25)
- **Reparto:** l'AD, con @segreteria-ea che ha diviso le schede.
- **Colore:** 🟢. Sono domande: rispondere non cambia niente da solo, ogni risposta la scrivo io nelle schede.
- **Il perché:** il 29/11 Nicola ha chiesto quali difetti a prova umana chiedono solo una sua risposta, senza gesti in altre app. Sono 68 su 341: 11 della macchina e 57 del sito.
- **Contenuto:** le domande numerate e divise per argomento stanno in consegne/ad/2026-11-29-domande-per-nicola.md. Si risponde col numero, per esempio «47: 90 giorni».
- **Cosa cambia:** ogni risposta sblocca un difetto. Con 47 la riga dell'informativa sul registro delle email dice per quanto lo teniamo, e il sito lo cancella dopo quel tempo.
- **Se va bene:** le voci sbloccate entrano nella prossima riparazione, insieme alle altre che riparo io.

---

## Correggi la didascalia di due post del Tropico che chiamano sangria il frozen alla fragola (aggiunta 2026-11-27 22:25)
- **Reparto:** @content-social, con l'AD.
- **Colore:** 🟡. Si cambia il testo di post già pubblicati sulle pagine di un cliente: niente si elimina, ma lo vedono i suoi clienti.
- **Il perché:** alle 21:48 Nicola ha detto che il drink rosso nella caraffa (foto 0307) è un margarita frozen alla fragola, non una sangria. Due post usciti il 26/11 lo mettono accanto alla parola sangria.
- **Contenuto, post 1 · il carosello «Bienvenidos al bancone» (26/11 14:55).** Nei testi si scrive solo «margarita frozen», senza «alla fragola» (Nicola, 27/11 verso le 22:35). Nella didascalia cambia una frase. Prima: «La sangria c'è anche in caraffa, da dividere al tavolo.» Dopo: «Anche il margarita frozen c'è in caraffa, da dividere al tavolo.» L'hashtag `#sangria` diventa `#margarita`. Link: instagram.com/p/DgNQvXNijOb · instagram.com/p/DgNRX1NioZ8 · facebook.com/122109746361543064/posts/122112444549543064 · facebook.com/1677537854385261/posts/1677560664382980
- **Contenuto, post 2 · il reel «Una sera al Tropico» (26/11 14:15).** Nella didascalia, «un margarita, la sangria,» diventa «un margarita classico e uno frozen,». Link: instagram.com/reel/DgNMJdltQtp · instagram.com/reel/DgNNWZtSOqc · facebook.com/reel/2380643796108279 · facebook.com/reel/1534300138526276
- **Come:** su Instagram la didascalia si cambia solo dall'app (tre puntini sul post → Modifica): quattro modifiche, due per account. Su Facebook la cambio io col flusso «AD · Calendario e Meta (a mano)», dopo il tuo via.
- **Cosa cambia:** chi guarda i due post del Tropico non legge più «sangria» accanto alla caraffa del margarita frozen, su nessuna delle quattro pagine.
- **Se va bene:** niente altro da fare: le nuove grafiche passano dal controllo dei nomi prima di uscire.

---

## Dai a Claude il permesso di pubblicare su Vercel (aggiunta 2026-11-27 17:35)
- **Reparto:** @devops-sre, con l'AD.
- **Colore:** 🟡. Il via a pubblicare i due siti l'hai già dato in chat il 27/11 verso le 17:05; manca solo il permesso tecnico.
- **Contenuto:** il collegamento Vercel di Claude è il tuo account, ma l'app collegata legge i progetti e non può crearne (errore 403 su «crea progetto» e su «crea pubblicazione»). Due strade, ne basta una:
  1. **La chiave (consigliata):** su vercel.com/account/tokens crea un token con scadenza 7 giorni. Poi aggiungilo nelle impostazioni dell'ambiente cloud, alla voce «Network secrets», per l'host `api.vercel.com`. Da lì faccio tutto io.
  2. **A mano:** vercel.com/new → importa il repository `SDG` → Deploy; poi Settings → Git → ramo di produzione `ccr-3e25a9cc-8rdzdt`. Per il Caffè: importa `ad-mycity` con cartella principale `consegne/clienti/caffe-di-piacenza/sito`, dopo aver unito la PR della memoria.
- **Aggiornamento 2026-12-10 14:05 (account-servizi):** Caffè di Piacenza era una prova di Nicola, come dice il fatto `clienti.reali`. Prima di pubblicare il suo sito, va rivisto con siti-clienti. Non c'è un titolare vero che confermi orari e menu. La parte di SDG resta valida.
- **Cosa cambia:** il sito del Caffè di Piacenza diventa visibile a un indirizzo suo e compare, dal vivo, nella voce «Sito web» del suo pannello MyCity. Il sito SDG va online coi prezzi nuovi.
- **Se va bene:** il titolare del Caffè vede il suo sito in anteprima e conferma orari e menu; poi tolgo la scritta «Anteprima» e lo apro a Google.

---

## Manda a Ora del Gusto il preventivo di SDG e fallo iscrivere su MyCity (aggiunta 2026-11-24 02:20, corretta 03:50)
- **Reparto:** @onboarding-negozi · **Colore:** 🔴 (preventivo a un cliente vero; iscrizione sul sito vero)
- **Contenuto:** preventivo di SDG Agenzia `consegne/preventivi/2026-11-24-ora-del-gusto/preventivo-sdg-ora-del-gusto.pdf` (⚠️ il PDF dice Base 300 · Business 600 · Premium 900 €/mese, i prezzi del 27/11: dal 2026-12-02 sono 100, 200 e 300, quindi va rifatto prima di mandarlo; nessun vincolo con 30 giorni di preavviso). Prima di mandarlo scrivi a mano email e WhatsApp di SDG e il nome del titolare. Iscrizione MyCity: il titolare da mycity-marketplace.com/sell con email, password e il nome «Ora del Gusto», obbligatorio dall'11/12; tipo «Bar o caffetteria», partita IVA e telefono si possono scrivere anche dopo, dal pannello.
- **Cosa cambia:** Ora del Gusto diventa il primo cliente degli abbonamenti di SDG. Col Business sono 200 euro al mese, il primo mese 100: i prezzi decisi da Nicola il 2/12. ⚠️ Il PDF dice ancora 300, 600 e 900 euro: prima di mandarlo va rifatto coi prezzi nuovi (la scheda e la proposta di Ora del Gusto sono già rifatte, 2026-12-02).
- **Se va bene:** firmato il preventivo, fissi l'incontro nel locale per foto, scheda Google e primi post.

---

> 🗄️ Le card chiuse stanno in [[AZIONI-archivio]]. Adesso sono 184.
> Il file è `MyCity-Vault/90-Memoria-AI/Archivio/AZIONI-archivio.md`.
