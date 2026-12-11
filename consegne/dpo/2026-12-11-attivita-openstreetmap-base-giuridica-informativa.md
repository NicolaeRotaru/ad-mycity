---
tipo: parere-dpo
reparto: dpo
data: 2026-12-11 17:35
colore: rosso
lavoro: t-95d18b
stato: bozza tecnica, da validare da un legale o DPO abilitato
---

# Le 671 attività prese dalla mappa: con che diritto le teniamo, e cosa dire quando le chiamiamo

In due righe: la fila degli agenti può restare, se firmi il bilanciamento e pubblichi un avviso entro il 28/12/2026.
Le telefonate a freddo invece si fermano finché ogni numero non è controllato.

## In parole semplici
Ogni lunedì un flusso automatico prende da OpenStreetMap le attività vicine a Pane Quotidiano. OpenStreetMap è la mappa aperta che chiunque può correggere.
Oggi sono 671 attività in una tabella del sito. Gli agenti le vedono e possono chiamarle o andarci.
Molte sono ditte individuali: il nome del negozio e il telefono portano a una persona vera.
Per quelle persone vale la legge sulla privacy (GDPR), anche se il negozio è pubblico sulla mappa.
Oggi mancano tre cose: il motivo scritto per cui le teniamo, l'avviso a chi le riguarda, e le regole per chi chiama.
Questo file contiene tutte e tre, pronte da firmare.

## Cosa cambia per te
Con queste regole la fila delle attività può restare e gli agenti possono continuare a visitarle.
Le telefonate a freddo invece si stringono: si chiama solo un numero controllato, gli altri si visitano di persona.
Esempio: dei 89 telefoni che abbiamo su 671 attività, i 14 cellulari non si chiamano finché non sono controllati.
C'è anche una scadenza vera. Chi non riceve l'avviso a voce deve trovarlo pubblicato entro un mese da quando abbiamo preso i dati.
Il flusso si è acceso il 28/11 alle 02:00, quindi la data prudente è il 28/12/2026.

## Cosa devi fare
- Firmare il bilanciamento del legittimo interesse (sezione 3): è il documento che giustifica la tabella.
- Decidere la regola sulle telefonate (sezione 4). Io raccomando: visita di persona sempre ammessa, telefonata solo dopo i controlli.
- Far pubblicare la sezione nuova della pagina privacy (sezione 5b) entro il 28/12/2026. Prima servono i dati veri del titolare, chiesti da un'altra card già in coda.
- Far dare agli agenti lo script, il biglietto e le istruzioni scritte (sezioni 5a e 7).
- Far validare il tutto da un avvocato o DPO abilitato: io preparo, la firma legale resta umana.

## Cosa non ho verificato
- Non ho letto i 160 dossier scritti dall'AI. Non so se qualcuno contiene già dati sulla persona del titolare. Va controllato prima di firmare.
- Il fornitore AI che scrive il dossier: penso sia Anthropic, perché l'AD gira su Claude, ma non ho trovato il flusso n8n che lo scrive. È un'ipotesi.
- Il ruolo esatto degli agenti dipende dal loro contratto, che non ho letto.
- La regola delle telefonate sui numeri presi dalla mappa (non dagli elenchi telefonici) è un dubbio vero. Va chiarito con un legale prima di chiamare.
- La licenza di OpenStreetMap (ODbL) riguarda il diritto d'autore, non la privacy. Non ho verificato se mostrare la fila agli agenti esterni conti come «uso pubblico» della banca dati.
- Le ricerche web di oggi non sono Google: le fonti sono indicative, citate in fondo.
- Confidenza sul metodo e sul bilanciamento: 75 su 100.
- Confidenza sulle telefonate: 55 su 100.

---

## 1. I numeri da cui parto
Tutti letti dall'AD con una SELECT sul database del sito, oggi 11/12/2026 tra le 17:12 e le 17:15.
- 671 righe in tutto. Create tra l'1/12 e il 2/12 (ora UTC). Ultimo giro del flusso: 7/12 alle 06:13.
- 667 su 671 sono ancora nella fila, quasi tutte.
- Stati: 657 da visitare, 14 escluse, 0 visitate. Una sola è prenotata da un agente.
- Telefono: 89 su 671, circa una su otto. Di questi 75 sono fissi e 14 cellulari.
- Sito web: 29 su 671. Dossier scritto dall'AI: 160 su 671, circa una su quattro. Con dossier e telefono insieme: 23.
- Segmenti: bar e ristoranti 243, altri negozi 201, cura della persona 104, regali 65, fresco 47, artigiani 10, pescheria 1.
- Agenti nel database: 5, di cui 4 attivi.

## 2. Quando la legge sulla privacy si applica davvero qui
**La regola.** Il GDPR protegge le persone fisiche. Una società (srl, snc, spa) non è una persona: i suoi dati aziendali restano fuori.
Ma i dati di una ditta individuale portano a una persona sola, il titolare. Per lui sono dati personali.

**Il caso nostro, riga per riga.**
- *Società di capitali con insegna generica e telefono del centralino:* fuori dal GDPR. Resta però la legge italiana sulle telefonate (sezione 4), che vale anche per le società.
- *Ditta individuale:* dentro. Il nome dell'insegna, l'indirizzo e il telefono identificano il titolare.
- *Insegna con nome e cognome* (per esempio «Parrucchiere» seguito da un nome proprio): dentro, sempre.
- *Cellulare:* dentro, quasi sempre. Un cellulare in una scheda di negozio è spesso quello personale del titolare.
- *Dossier dell'AI:* dentro, se parla della persona e non solo del negozio.

**Perché scelgo la via prudente.** Dalla mappa non sappiamo se un'attività è una società o una ditta individuale.
Controllarlo una per una costerebbe più di trattarle tutte allo stesso modo.
Quindi tratto **tutte le 671 righe** come dati personali. Le regole sotto valgono per tutte, senza eccezioni.

Questo conferma quanto già scritto nell'analisi legale del 4/12 (punto 1 della leva 2). Non la ripeto qui.

## 3. Il bilanciamento del legittimo interesse
**A cosa serve.** Non abbiamo il consenso di queste persone. L'unica base possibile è il «legittimo interesse» (art. 6.1.f GDPR).
Il legittimo interesse vale solo se un test in tre passi, scritto prima, dice sì. Questo è il test.

### Passo 1 · La finalità è legittima?
**Finalità:** proporre a negozi e locali vicini di entrare nel marketplace MyCity, con una visita o una telefonata di un agente.
È un interesse economico lecito, reale e attuale: MyCity ha 4 agenti attivi e un negozio faro già in vendita.
Il considerando 47 del GDPR dice che il marketing diretto può essere un legittimo interesse. **Esito: sì.**

### Passo 2 · Il trattamento è necessario?
Per proporre un servizio a un negozio serve sapere che esiste, dove sta e che cosa vende. Questo è necessario.
Il resto va ridotto. Ecco il confronto campo per campo.

| Campo | Si tiene? | Perché |
|---|---|---|
| chiave osm | Sì | Serve a non duplicare e a ricordare chi ha detto no |
| nome dell'insegna, tipo, segmento | Sì | Serve a sapere chi visitare |
| indirizzo, posizione, distanza | Sì | Serve a organizzare la visita |
| telefono fisso | Sì, con il pulsante «Chiama» spento finché il numero non è controllato | Serve solo se la telefonata è ammessa, vedi sezione 4 |
| telefono cellulare (14) | Sì, ma nascosto all'agente finché non è controllato | È il dato più vicino alla persona |
| sito web | Sì | È un dato del negozio, pubblicato da lui |
| punteggio, «perché», offerta | Sì | Ordinano la fila; non decidono niente sulla persona |
| link a Google Maps | Sì | È solo un indirizzo; i dati non si prendono da Google |
| dossier dell'AI | Sì, con regole strette (sotto) | Prepara la visita |
| chi l'ha prenotata, stato | Sì | Serve a non chiamare due volte |

**Cosa può stare nel dossier dell'AI.** Solo fatti del negozio: categoria, cosa vende, orari, presenza online, perché MyCity gli servirebbe, che cosa proporre.
**Cosa non ci deve stare mai:** nome, età o vita privata del titolare. Né salute, opinioni o profili social personali.
Né stime sul suo reddito, né giudizi sulla persona. Neanche recensioni che parlano di lui come persona.
Il dossier non deve contenere niente che il titolare si stupirebbe di leggere su di sé.
Il punteggio ordina la fila e basta: non è una decisione automatica con effetti sulla persona (art. 22 GDPR).
**Esito: sì, con questi tagli.**

### Passo 3 · Il bilanciamento con le aspettative della persona
Che cosa si aspetta un negoziante?
Chi ha un negozio su strada si aspetta clienti e fornitori che passano o telefonano.
Una visita al negozio, in orario di apertura, è nelle sue aspettative ragionevoli.
Una telefonata al numero del negozio lo è in parte. Una chiamata al cellulare personale lo è molto meno.
Un'email, un SMS o un WhatsApp a freddo no: lì serve il consenso (analisi legale del 4/12, leva 2).

**Il rischio per la persona.** Basso: i dati sono già pubblici e riguardano l'attività.
Il danno possibile è il fastidio di contatti ripetuti, o un dossier sbagliato che gira tra persone esterne.

**Le misure che fanno reggere il bilanciamento:**
1. *Minimizzazione:* i tagli del passo 2.
2. *Avviso al primo contatto:* l'informativa breve della sezione 5a, a voce e su un biglietto.
3. *Avviso pubblico:* la sezione della pagina privacy (5b), pubblicata entro il 28/12/2026.
4. *Opposizione facile e rispettata subito:* chi dice «non contattatemi» esce dalla fila per sempre (lista sotto).
5. *Un contatto, non una campagna:* al massimo una visita e un richiamo; dopo un «no» non si torna per 12 mesi.
6. *Chi vede i dati:* solo i 4 agenti attivi e l'amministrazione. Il browser non legge la tabella: passa dal server, che controlla prima chi chiede.
7. *Conservazione a tempo* (tabella sotto).

**Tempi di conservazione per stato.**
«Archiviare» qui non vuol dire tenere tutto. Vuol dire tenere solo la chiave osm, lo stato e la data, e togliere il resto.
È il modo di rispettare insieme la regola «non si cancella, si archivia» e la legge, che vieta di tenere dati personali oltre lo scopo.

| Stato | Cosa resta | Per quanto |
|---|---|---|
| Mai contattata, ancora nella fila | Tutta la riga | Finché resta nella fila; il dossier al massimo 90 giorni dalla settimana in cui è stato scritto |
| Mai contattata, uscita dalla fila | Solo chiave osm e stato | Dati tolti dopo 90 giorni dall'uscita |
| Esclusa (14 oggi) | Solo chiave osm e stato | Dati tolti entro 30 giorni dall'esclusione |
| Ha detto «no» | Chiave osm, stato e giorno del no | 12 mesi senza nuovi contatti. Poi la riga torna normale |
| Si è opposta («non contattatemi») | Chiave osm, telefono, data dell'opposizione | Finché MyCity lavora così: serve a non richiamarla mai |
| Ha detto «sì» o si è iscritta | Diventa un negozio cliente | Valgono le regole del contratto venditore; la riga della fila si archivia dopo 12 mesi |

**La lista di chi si è opposto.** Oggi la tabella non ha uno stato «opposta». Gli stati sono sei: da visitare, visitata, sì, no, iscritta, esclusa.
Senza quello stato, un'opposizione finisce dentro «no» e dopo 12 mesi la persona verrebbe ricontattata. È proprio l'errore da evitare.
Serve un settimo stato «opposta», che il flusso del lunedì non rimetta mai in fila. È una modifica al sito: la deve fare il reparto tecnico, non io.

**Esito del passo 3:** con le sette misure sopra, gli interessi di MyCity prevalgono. Senza, no.
In particolare non reggerebbero la telefonata al cellulare non controllato e il dossier che parla della persona.

## 4. Le telefonate e le visite
**La regola italiana.** L'art. 130 del Codice privacy regola il marketing per telefono. Vale per persone e società insieme.
- Chiamata con una persona vera al telefono: ammessa senza consenso **solo** verso numeri presi dagli elenchi telefonici pubblici e non iscritti al Registro pubblico delle opposizioni.
  Il Registro è l'elenco nazionale di chi non vuole chiamate commerciali.
- Il Registro va consultato prima di ogni giro di chiamate, e comunque una volta al mese. La consultazione si paga.
- Chi chiama deve dire subito chi è e per conto di chi.
- Email, SMS, WhatsApp e chiamate registrate: serve sempre il consenso prima.
Tutto questo è già nell'analisi legale del 4/12, leva 2, che lo dà per verificato. Io lo cito e non lo riscrivo.

**Il dubbio vero, da far chiarire a un legale.**
I nostri numeri vengono da OpenStreetMap, non dagli elenchi telefonici pubblici.
La regola del «si può chiamare se non è nel Registro» copre i numeri degli elenchi. Per i numeri presi altrove il Garante tende a chiedere il consenso.
Il Garante l'ha detto anche per contatti presi da internet o comprati da terzi (provvedimento del 14 maggio 2026).
L'analisi del 4/12 dice anche che dal 27/7/2022 il Registro copre tutti i numeri, cellulari e numeri delle imprese compresi. Non l'ho riletto oggi alla fonte.
**Quindi la mia raccomandazione prudente:**
1. Un numero si chiama solo se compare anche negli elenchi telefonici pubblici **e** non è iscritto al Registro, controllato quel mese.
2. Se non compare negli elenchi, o il controllo non è fatto, niente telefonata: si va di persona.
3. I 14 cellulari restano nascosti agli agenti finché non passano tutti e due i controlli.
4. Il pulsante «Chiama» va acceso solo sulle righe controllate. È una modifica al sito, da chiedere al reparto tecnico.

**La visita di persona.** È la strada più sicura. La legge sulle telefonate non la riguarda.
Servono tre cose: l'agente dice chi è e per chi lavora, dà l'informativa breve (5a), e segna subito un eventuale «no» o «non tornate».
La visita si fa nell'orario di apertura e senza insistere. Questo è anche il paletto di MyCity: il primo contatto lo fa una persona.

## 5. L'informativa (art. 14 GDPR), pronta in due forme
Quando va data?
Al primo contatto. Se il contatto non arriva, al più tardi un mese dopo aver preso i dati.
Per le circa 650 attività che nessuno contatterà a breve, mandare un avviso una per una sarebbe uno sforzo sproporzionato.
La legge allora accetta di pubblicare l'avviso, purché la scelta sia scritta. Questo paragrafo è quella scelta scritta.
Va pubblicato entro il 28/12/2026.

### 5a. La forma breve, al primo contatto

**Script per l'agente (a voce, 6 righe).**
> Buongiorno, sono [nome dell'agente] e collaboro con MyCity, il marketplace dei negozi di Piacenza.
> Ho trovato il vostro negozio su OpenStreetMap, la mappa libera, con indirizzo e telefono pubblicati lì.
> Vorrei mostrarvi in due minuti come vendere anche online con MyCity, senza app nuove da imparare.
> I dati del negozio li usiamo solo per questa proposta: le regole sono sul biglietto e su mycity.it/privacy.
> Se preferite non essere più contattati, ditemelo ora: vi togliamo dalla lista e nessuno vi richiamerà.
> Posso lasciarvi il biglietto?

Al telefono la frase sull'opposizione si dice comunque, e il biglietto si lascia alla prima visita.

**Biglietto da lasciare (fronte e retro, formato biglietto da visita).**

*Fronte:*
> MyCity — il marketplace dei negozi di Piacenza
> Ti ha visitato: [nome dell'agente]
> Abbiamo trovato il tuo negozio su OpenStreetMap, la mappa libera.

*Retro, con il diritto di opposizione separato e ben visibile:*
> **Non vuoi essere ricontattato? Hai diritto di opporti, in ogni momento e senza dare motivi.**
> Scrivi a [email privacy del titolare] o dillo all'agente: ti togliamo dalla lista entro 48 ore.
>
> Chi tratta i dati: [nome e sede del titolare].
> Quali dati: nome, indirizzo, telefono e tipo del negozio, presi da OpenStreetMap.
> Perché: proporti di vendere su MyCity (nostro legittimo interesse).
> Tutte le informazioni: mycity.it/privacy, sezione «Attività che contattiamo».

### 5b. La sezione completa per la pagina privacy del sito
Testo pronto da incollare. Va nella pagina privacy come sezione a sé. I campi tra parentesi quadre dipendono dalla card già in coda sui dati veri del titolare.
Non ho toccato il sito: la pubblicazione la decide Nicola.

> **Attività che contattiamo per proporre MyCity**
>
> **Chi è il titolare.** [Ragione sociale, sede legale, partita IVA, email privacy di MyCity]. [Contatto del responsabile della protezione dei dati, se nominato].
>
> **Da dove prendiamo i dati.** Da OpenStreetMap, una mappa libera e pubblica scritta da volontari, distribuita con licenza Open Database License (ODbL). © OpenStreetMap contributors. Prendiamo solo le attività aperte al pubblico entro circa 5 km dalla nostra zona di partenza a Piacenza. Non prendiamo dati da Google Maps né da altri elenchi.
>
> **Quali dati.** Nome dell'insegna, tipo di attività, indirizzo e posizione sulla mappa, telefono e sito web se pubblicati su OpenStreetMap. Aggiungiamo un punteggio di priorità e una breve nota sul perché MyCity può servire. Per alcune attività c'è anche una scheda preparatoria, scritta con l'aiuto di un sistema di intelligenza artificiale. La scheda parla solo dell'attività, mai della vita privata del titolare. Se l'attività è una ditta individuale o porta il nome di una persona, questi dati riguardano il titolare: per questo li trattiamo come dati personali.
>
> **Perché li usiamo.** Per proporre all'attività di vendere su MyCity, con una visita di persona o una telefonata di un nostro collaboratore. Non mandiamo email, SMS o messaggi WhatsApp a chi non ce lo ha chiesto.
>
> **Base giuridica.** Il nostro legittimo interesse a far conoscere MyCity ai negozi della città (art. 6, par. 1, lett. f del GDPR). Abbiamo messo per iscritto il bilanciamento tra il nostro interesse e i tuoi diritti: puoi chiederne una copia.
>
> **Il punteggio.** Serve solo a decidere l'ordine delle visite. Non produce decisioni automatiche con effetti su di te.
>
> **Chi vede i dati.** I collaboratori commerciali di MyCity autorizzati e istruiti per iscritto, e il personale di MyCity. Fornitori che li trattano per nostro conto: Supabase Inc. (database, dati nell'Unione europea); n8n (il sistema che aggiorna la lista ogni settimana) [nome del fornitore e luogo dei server, da completare]; [fornitore del sistema di intelligenza artificiale che scrive la scheda, da confermare] (Stati Uniti, con clausole contrattuali standard). Il collegamento alla mappa apre Google Maps sul dispositivo del collaboratore con l'indirizzo dell'attività.
>
> **Per quanto tempo.** Finché l'attività è nella nostra lista. Se esce dalla lista o non la contattiamo, togliamo i dati entro 90 giorni e teniamo solo un codice della mappa. Se ci dici «no», non ti ricontattiamo per 12 mesi. Se ti opponi, teniamo solo il codice e il numero, per non contattarti mai più.
>
> **I tuoi diritti.** Puoi chiedere di vedere i dati, correggerli, cancellarli o limitarne l'uso. Puoi chiedere una copia del bilanciamento. Puoi proporre reclamo al Garante per la protezione dei dati personali (garanteprivacy.it).
>
> **Il tuo diritto di opporti.** Puoi opporti in ogni momento, senza dare motivi, all'uso dei tuoi dati per proporti MyCity. Basta dirlo al collaboratore o scrivere a [email privacy]. Entro due giorni esci dalla fila e nessuno ti cercherà più.

## 6. La scheda per il registro dei trattamenti (art. 30 GDPR)
Il registro di MyCity oggi non esiste. Questa scheda è pronta da copiare quando nascerà.

| Voce | Contenuto |
|---|---|
| Nome del trattamento | Ricerca e primo contatto delle attività locali (fila degli agenti) |
| Titolare | [dati veri del titolare, dalla card in coda] |
| Finalità | Proporre a negozi e locali vicini di vendere su MyCity, con visita o telefonata di un agente |
| Base giuridica | Legittimo interesse, art. 6.1.f. Il bilanciamento scritto è la sezione 3 di questo file |
| Interessati | Titolari di ditte individuali e persone il cui nome compare nell'insegna; referenti delle attività |
| Categorie di dati | Insegna, tipo, indirizzo, posizione, telefono, sito, punteggio, nota «perché», offerta, scheda AI sull'attività, stato del contatto. Nessun dato particolare (salute, opinioni ecc.) |
| Fonte | OpenStreetMap (licenza ODbL), fonte accessibile al pubblico |
| Destinatari | Agenti autorizzati: 4 attivi su 5. Amministrazione di MyCity. Responsabili: Supabase, il fornitore di n8n, il fornitore AI del dossier, da confermare |
| Trasferimenti fuori UE | Fornitore AI negli Stati Uniti, con clausole contrattuali standard [da confermare] |
| Conservazione | Per stato, come nella tabella della sezione 3 |
| Misure di sicurezza | Nessuna lettura diretta dalle pagine del sito. Si passa solo dal server, che controlla che chi chiede sia un agente attivo o l'amministrazione. Se un agente cancella l'account, le sue prenotazioni tornano libere |
| Valutazione d'impatto (DPIA) | Non necessaria: niente dati particolari, niente monitoraggio sistematico, niente decisioni automatiche. Da rivedere se la fila supera la città o se il dossier inizia a profilare le persone |
| Informativa | Art. 14. Forma breve al primo contatto, sezione 5a. Sezione pubblica, sezione 5b |
| Data della scheda | 2026-12-11 17:35, bozza del DPO |

## 7. Le regole per gli agenti
### Che ruolo privacy hanno
Gli agenti usano solo lo strumento di MyCity, per uno scopo deciso da MyCity, e non usano i dati per sé.
Per questo li tratto come **persone autorizzate** dal titolare (art. 29 GDPR e art. 2-quaterdecies del Codice privacy). Ricevono istruzioni scritte e le firmano.
**Eccezione:** se un agente è un'agenzia con propri dipendenti o propri strumenti, diventa **responsabile del trattamento** (art. 28 GDPR). Allora serve un contratto apposito.
Lo si decide guardando il contratto di ciascun agente, che non ho letto.

### Le istruzioni scritte, da consegnare e far firmare
> **Istruzioni per il trattamento dei dati delle attività da visitare**
>
> 1. Usi i dati delle attività solo per proporre MyCity. Non li usi per altro, neanche per un tuo lavoro.
> 2. Non copi numeri o indirizzi nella rubrica del telefono, in fogli tuoi o in chat. I dati restano nell'area agenti di MyCity.
> 3. **Prima di chiamare:** chiami solo se nell'area agenti il numero risulta controllato. Se non lo è, vai di persona.
> 4. Non mandi mai email, SMS, WhatsApp o messaggi vocali registrati a un'attività che non ti ha dato il suo contatto.
> 5. **Cosa dici:** il tuo nome, che collabori con MyCity, che hai trovato l'attività su OpenStreetMap, e la frase sul diritto di non essere ricontattati (script fornito). Lasci il biglietto.
> 6. **Se dice «no, non mi interessa»:** segni «no» subito. Nessuno la ricontatta per 12 mesi.
> 7. **Se dice «non contattatemi più» o qualcosa di simile:** segni «opposta» subito, entro la giornata. È un diritto, non una trattativa: non provi a convincerla.
> 8. **Se chiede quali dati abbiamo o vuole cancellarli:** non rispondi tu. Scrivi entro 24 ore a [email privacy] con la chiave dell'attività. La risposta parte entro 30 giorni.
> 9. Non aggiungi note sulla persona del titolare (età, carattere, vita privata, salute). Solo fatti sul negozio.
> 10. Se perdi il telefono con l'area agenti aperta, o pensi che qualcuno abbia visto la lista, lo dici a MyCity entro 24 ore.
> 11. Queste regole valgono anche dopo la fine della collaborazione.
>
> Firma dell'agente: ______ Data: ______

## 8. Il testo per la card della coda
**Titolo:** Firma le regole per chiamare e visitare le attività prese dalla mappa

**Cosa cambia:** le 671 attività della fila agenti (89 con telefono, 14 cellulari) avranno una base legale scritta e un avviso pubblico entro il 28/12. Le telefonate a freddo si fanno solo su numeri controllati.

**Se va bene:** il reparto tecnico aggiunge lo stato «opposta» e spegne «Chiama» sui numeri non controllati. Il legale rilegge il testo. Poi si pubblica la sezione privacy e i 4 agenti attivi ricevono script e istruzioni.

**Contenuto (cosa firma Nicola):**
1. Adotta il bilanciamento del legittimo interesse della sezione 3 come documento di MyCity.
2. Approva i tagli ai campi: cellulari nascosti finché controllati; il dossier AI parla solo del negozio.
3. Approva i tempi di conservazione per stato (tabella della sezione 3).
4. Approva la regola telefonate: si chiama solo un numero presente negli elenchi pubblici e non iscritto al Registro delle opposizioni, controllato quel mese.
5. Oggi nessuno dei 14 cellulari e dei 75 fissi è controllato: fino al controllo, solo visite di persona.
6. Decide se pagare la consultazione del Registro delle opposizioni, oppure restare solo sulle visite.
7. Pubblica la sezione privacy 5b entro il 28/12/2026, dopo aver completato i dati veri del titolare.
8. Consegna ai 4 agenti attivi lo script, il biglietto e le istruzioni scritte da firmare.
9. Fa rileggere il tutto a un avvocato o DPO abilitato prima della pubblicazione.
10. Chiede al tecnico due modifiche: un settimo stato «opposta», mai rimesso in fila, e «Chiama» acceso solo sui numeri controllati.
Il file con tutti i testi: consegne/dpo/2026-12-11-attivita-openstreetmap-base-giuridica-informativa.md

---

## Dettagli tecnici
- Lavoro trovato: t-95d18b (rosso). Chiude anche t-acb868 (sezione 5b: chi riceve la fila e da dove viene). Il registro intero resta t-fbf8f2.
- Card collegata già in coda: #165 «Scrivi i dati veri del titolare: l'informativa privacy esce col nome MyCity e basta». I segnaposto tra parentesi quadre di 5a, 5b e 6 dipendono da lei.
- Analisi legale citata: `consegne/strategia/2026-12-04-negozi-tramite-altri/D-verifica-legale.md`, righe 75-79 (GDPR, ditte individuali, art. 14 e 21) e 141-173 (art. 130, Registro opposizioni, script della telefonata).
- Tabella: `public.clienti_da_visitare`, definita in `migrations/999i_la_mappa_dei_clienti_da_visitare.sql` (repo mycity, origin/main). Stati ammessi oggi: `da_visitare, visitata, si, no, iscritta, esclusa` (vincolo CHECK). Manca `opposta`. Il browser non ha regole di lettura (anon e authenticated esclusi); le rotte `/api/agente/clienti` usano la chiave di servizio e controllano l'agente attivo.
- Pagina agenti: `app/agente/clienti/page.tsx`, riga 7 (il primo contatto lo fa una persona) e righe 59-86 (pulsante con link `tel:` e dossier visibile). Attribuzione ODbL: `components/agenti/Scheda.tsx` riga 268.
- Pagina privacy: `app/privacy/page.tsx`. OpenStreetMap compare solo come fornitore di mappe (righe ~329-331). Anthropic PBC è elencato alla riga 311, ma per altre funzioni AI, non per il dossier delle attività.
- Data della scadenza art. 14.3: flusso n8n 16 acceso il 2026-11-28 alle 02:00 (quaderno `memoria-squadra/builder-automazioni.md`, riga 28). Righe del database create tra 2026-12-01 e 2026-12-02: la data prudente è quella dell'accensione.
- Il fornitore di n8n (cloud o server proprio) e il nodo che scrive il dossier non li ho trovati in questa repo: da confermare con builder-automazioni.
- Norme: art. 6.1.f, 13-14, 21, 22, 28, 29, 30 GDPR (Regolamento UE 2016/679, EUR-Lex); considerando 14 e 47; art. 130 e 2-quaterdecies del d.lgs. 196/2003 (Normattiva).
- Fonti web lette l'11/12/2026 (ricerca indicativa, non Google):
  - Garante, provvedimento del 14 maggio 2026, contatti da lead generation: https://www.garanteprivacy.it/home/docweb/-/docweb-display/print/10263918
  - Garante, «No al telemarketing con numeri casuali», 3 dicembre 2009: https://garanteprivacy.it/garante/doc.jsp?ID=1679436
  - Garante, provvedimenti su telemarketing e consultazione mensile del Registro: https://www.garanteprivacy.it/garante/doc.jsp?ID=9577371 e https://garanteprivacy.it/garante/doc.jsp?ID=9435753
  - Codice privacy, art. 130: https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legislativo:2003-06-30;196~art130
- Bozza tecnica del DPO digitale: la validità legale finale è di un avvocato o DPO abilitato umano.
