---
tipo: biblioteca
scaffale: clienti-assistenza
data: 2026-11-28 14:10
senior: customer-success
---
# Scaffale: tenere i clienti (cittadini e negozi) senza nessuno al telefono

## In parole semplici
Ho studiato come si assiste un cliente quando non c'è una persona che risponde: chatbot e handoff, primo ordine, primi 30 giorni di un abbonato, disdette, pagine di aiuto, reclami. Il tetto onesto: **ho letto davvero 5 pagine** (4 di nngroup.com e il saggio di Paul Graham, con curl); tutto il resto l'ho visto solo nei risultati di ricerca, e in Fonti ogni link dice quale delle due. Dove un numero viene da un blog di fornitori lo dico.
La cosa più utile per MyCity: **il cliente non vuole essere deliziato, vuole fare poca fatica**, e con un bot l'unica cosa che rovina tutto è un cliente chiuso in un giro senza uscita. Quindi: la macchina risolve il comune, ma ogni messaggio ha una porta verso un umano (Nicola o il partner), e quella porta si apre subito se il cliente la chiede.
Seconda cosa utile: i negozi disdicono, secondo la letteratura SaaS, perché non vedono valore entro il primo mese. Per MyCity il valore è «il primo incasso in 2-4 settimane»: il primo mese si cura come il primo ordine di un cittadino.

## Gli esperti e perché proprio loro
| Chi | Di cosa è esperto | Perché è autorevole | Cosa ho letto | Gratis? |
|---|---|---|---|---|
| Nielsen Norman Group (NN/g) | Usabilità, chatbot, messaggi d'errore, pagine di aiuto | Test su utenti veri, da decenni | Letti con curl: 5 qualità dei chatbot (lug 2026), linee guida errori (2023), modello hub-and-spoke (2018), pagina Contact Us (2019) | Articoli sì; report e-commerce a pagamento |
| Dixon, Freeman, Toman (CEB, poi Gartner) | Fatica del cliente (Customer Effort Score) | Indagine su circa 75.000 clienti, secondo un riassunto di terzi | Solo sintesi, non l'articolo HBR | HBR a pagamento |
| John Fleming (Gallup) | Gestione reclami e scuse | Gallup misura l'ingaggio dei clienti da anni | Sintesi di «Sorry seems to be the hardest word» e di uno studio 2016 | Sì |
| Baymard Institute | Test di e-commerce, tracciamento ordine | 1.102 utenti nello studio sull'autoassistenza | Sintesi dei loro articoli aperti | Parte gratis, il resto Premium |
| Meta (WhatsApp Business Platform) | Regole del canale | È il proprietario del canale | Pagina «getting opt-in» solo via ricerca, il resto da fornitori | Sì |
| Intercom | Assistente AI nel servizio clienti | Fa l'assistente Fin, ma vende il prodotto | Aiuto «Fin guidance» via ricerca; i numeri sono dichiarazioni sue | Sì |
| Berkeley CMR, Bain, Five9 (via IADS), Alibaba (arXiv) | Frustrazione da chatbot, passaggio all'umano | Mix: rivista accademica, società di consulenza, vendor, esperimento sul campo | Solo sintesi | Sì |
| Letteratura sul «service recovery paradox» (McCollough, Andreassen, Liao, Morgeson) | Se un reclamo risolto bene fa più fedeli | Studi accademici con risultati misti | Sintesi da ricerca web | Parte gratis |
| Blog SaaS (SaaStr, Freemius, Userpilot, Rework) | Disdette nei primi 30-90 giorni | Esperienza di operatori, spesso venditori di software | Sintesi da ricerca web | Sì |
| Italia: d.lgs. 26/2023 (direttiva Omnibus) | Recensioni dei consumatori | È la norma | Commenti di Agenda Digitale, Sole 24 Ore, Cleary Gottlieb, non il testo | Sì |

## Le idee, riscritte con parole nostre

### A. Assistenza fatta dalla macchina ma umana
1. **Chi chiede una persona la ottiene subito.** Il bot non fa da guardiano. Da: NN/g, articolo sulle dimensioni dei chatbot (sintesi). Evidenza: linea guida di esperti, **opinione** fondata su test. Per MyCity: se una cittadina scrive «voglio parlare con qualcuno», la macchina non prova a convincerla, avvisa Nicola o il partner e le dice entro quando riceve risposta. Esempio: Maria scrive il sabato alle 10 «dov'è il mio pane?»; la macchina guarda lo stato dell'ordine, e se è in ritardo dice «il tuo ordine è ancora dal fornaio, ti richiamiamo entro mezzogiorno». [FONTE: LETTA]
2. **Ma non portare tutto all'umano.** Passare troppo presto a una persona fa perdere fiducia nel bot e fa salire il costo del lavoro. Da: NN/g, stessa fonte. **Opinione.** Per MyCity, con zero dipendenti: la macchina risolve da sola le domande con risposta nei dati (stato ordine, orari, tempi di consegna) e tiene l'umano per ciò che richiede giudizio (rimborso, litigio, allergia). [FONTE: LETTA]
3. **Una via chiara verso una persona aumenta la fiducia nell'AI.** Uno studio Five9 riportato da IADS dice che circa 4 consumatori su 5 usano l'AI se esiste la via verso un umano. **Misurata ma di seconda mano e di un fornitore**: da verificare sul rapporto originale. Per MyCity: ogni messaggio automatico finisce con una frase fissa, «se preferisci una persona rispondi PERSONA». [FONTE: solo ricerca]
4. **Chi passa all'umano deve portarsi dietro il contesto.** Da: CX Today (stampa di settore, **opinione**). Il cliente non deve ripetere tutto. Per MyCity: quando la macchina avvisa Nicola, la card contiene nome, ordine, cosa è successo, cosa ha già detto il cliente. È già nello spirito della coda azioni. [FONTE: solo ricerca]
5. **L'umano che interviene dopo un errore dell'AI ricuce il rapporto.** Esperimento sul campo in Alibaba (arXiv 2605.14830): l'intervento umano scelto dalla persona ha risolto i problemi e ha recuperato in parte l'umore. **Misurata, ma in un contesto enorme e cinese**, quindi indicativa. Per MyCity: quando la macchina sbaglia (ordine sbagliato, ritardo), un messaggio firmato dal partner («sono Luca, il fornaio, mi dispiace») vale più di un bot che si scusa. [FONTE: solo ricerca]
6. **La macchina non si fa passare per una persona.** Il bot si dichiara. Da: sintesi NN/g e Intercom (le loro guide trattano l'AI come «assistente», con testi di passaggio scritti a mano). **Letto sul testo NN/g (luglio 2026)**: i tre tipi di trasparenza sono identità, capacità e motivazione; studio qualitativo su utenti, quindi misurata ma piccola. In più c'è il dovere di chiarezza verso il consumatore (da far vedere a @legale-privacy). Per MyCity: «Sono l'assistente di MyCity. Se serve, ti passo a una persona.» [FONTE: LETTA]
7. **Si scrive il tono una volta, bene, e si controlla spesso.** Intercom spiega che il comportamento del bot si regola con istruzioni scritte (esiti attesi, quando passare a un umano, parole del passaggio). **Opinione/dichiarazione del fornitore**; i loro numeri di risoluzione (67% medio) sono marketing, non li uso. Per MyCity: un solo documento di tono per tutti i messaggi automatici (single-source), non frasi sparse. [FONTE: solo ricerca]

### B. Il primo ordine del cittadino
8. **Ciò che il cliente vuole sapere dopo l'acquisto è: quando arriva.** Baymard: il dato più importante nel tracciamento è la data prevista di consegna; nei test il 25% dei siti non la mostrava in modo affidabile. **Misurata** (test su utenti). Forrester, via Baymard: l'80% degli acquirenti apprezza una conferma con data precisa, ma il dato intero è a pagamento. Per MyCity: la conferma dell'ordine dice «arriva domani tra le 10 e le 12», non «ordine ricevuto». [FONTE: solo ricerca]
9. **Il tracciamento deve stare dentro il tuo sito, non su un'altra pagina.** Baymard chiama «informazioni disconnesse» il link al corriere che non conosce l'ordine. **Misurata.** Per MyCity: la pagina dello stato ordine è sul sito MyCity e il messaggio WhatsApp porta lì (vedi cosa non fa per noi se la consegna è del partner). [FONTE: solo ricerca]
10. **Chi torna entro 30-60 giorni ha molte più probabilità di restare.** Blog di operatori dicono circa il triplo rispetto a chi torna dopo 120 giorni. **Non verificata**: i blog si citano a vicenda e non ho trovato lo studio primario. Direzione credibile, numero no. Per MyCity: il «secondo ordine» entro un mese è la misura da guardare, non il primo ordine. [FONTE: solo ricerca]
11. **Il messaggio dopo la consegna parte quando il cliente ha provato, non appena consegnato.** Guide di retention (Shopify, Brevo, ClickPost): «qualche giorno dopo che ha potuto provare». **Opinione.** Per il pane questo vuol dire la sera stessa o il giorno dopo, non dopo 5 giorni; per una spesa più grande, il giorno dopo. Il momento giusto cambia per categoria. [FONTE: solo ricerca]
12. **Il cliente premia chi gli fa fare poca fatica, non chi lo stupisce.** Dixon e colleghi (HBR 2010): il Customer Effort Score prevede la fedeltà meglio di soddisfazione e NPS. **Misurata** secondo il riassunto, ma non ho letto il metodo e il campione è di grandi aziende americane. Per MyCity: la domanda dopo la consegna è una sola, «È stato facile?» con 1-5 risposte, e non «quanto ci consiglieresti». [FONTE: solo ricerca]

### C. Il primo mese del negozio e perché disdice
13. **La maggior parte delle disdette precoci è «non ho visto il valore», non «non mi piace».** Blog SaaS (SaaStr, Robin Waite, Indie Hackers) con frasi come «la maggior parte del churn volontario nasce da chi non ha mai visto il valore». **Opinione** di operatori, nessuno studio. Per MyCity: il rischio più forte è un negozio che dopo 3 settimane non ha ancora incassato nulla dal sito. [FONTE: solo ricerca]
14. **Il tempo al primo valore si accorcia e si misura.** Fonti vendor: per piccole imprese 7-30 giorni, a seconda di chi scrive. **Opinione**, benchmark discordanti (una fonte dice 97% di ritenzione a 30 giorni: non fidarsi). Per MyCity il primo valore è già definito: il primo incasso in 2-4 settimane (paletto 4). Si misura come «giorni dall'attivazione al primo ordine pagato». [FONTE: solo ricerca]
15. **Il piccolo negozio non ha tempo né competenze per usare gli strumenti.** Un'indagine 2019 della National Small Business Association (USA) citata da un sito di pagamenti: la maggior parte delle PMI non ha tempo, competenze e risorse per usare a pieno il registratore di cassa; implementare la tecnologia era la prima difficoltà. **Misurata, ma USA e 2019.** Conferma il paletto 5 (setup concierge): il negozio non impara niente di nuovo. [FONTE: solo ricerca]
16. **I motivi di cambio fornitore: mancano funzioni (34%), assistenza scarsa (27%), prezzo solo terzo (26%).** Indagine su più di 400 commercianti riportata da North (partner di pagamenti, sito di un fornitore). **Misurata ma di un fornitore e su registratori di cassa.** Per MyCity: l'assistenza lenta pesa più del prezzo, quindi non si risparmia sulle risposte al negozio. [FONTE: solo ricerca]
17. **Nessuna fonte che ho trovato lega la disdetta alle poche vendite.** Lo dichiaro: quel legame per MyCity è una **ipotesi** (nostra), da misurare sui primi negozi, non un fatto. Con un solo negozio vero (Pane Quotidiano) non esiste ancora dato nostro. [FONTE: solo ricerca]
18. **Chiedere il motivo nel momento in cui disdice rende di più che chiederlo dopo.** Un fornitore (blog) lo sostiene. **Opinione.** Per MyCity, con pochi negozi: una telefonata o un messaggio del partner, non un modulo. [FONTE: solo ricerca]
19. **Fare le cose a mano per i primi, non per scalare.** Paul Graham, «Do Things That Don't Scale»: **letto oggi sul testo (paulgraham.com/ds.html, luglio 2013)**: i primi utenti si reclutano a mano uno per uno (Stripe: «dammi il tuo portatile» e li installa sul posto; Airbnb porta a porta), e si fanno stare bene con misure straordinarie, per esempio il biglietto scritto a mano di Wufoo. Il saggio dice anche che circa 30 giorni di contatto di persona decisero le sorti di Airbnb. **Opinione di un investitore, letta sul testo.** Attenzione: Graham dice di «deliziare» i primi utenti con misure straordinarie, Dixon dice di non puntare allo stupore. Non si contraddicono davvero: Graham parla dei primissimi utenti a mano (noi: il primo negozio), Dixon di un servizio che deve scalare (noi: tutti gli ordini dopo). Per MyCity è già la strada: concierge sul primo negozio, la macchina impara il copione dal primo caso. [FONTE: LETTA]

### D. Messaggi di aiuto e pagine di assistenza sul sito (nngroup.com)
20. **Il messaggio d'errore dice che cosa è successo, in parole normali, e come si sistema.** NN/g (linee guida sugli errori, 2023, **letta sul testo**): linguaggio normale, niente codici, descrivere il problema con precisione, consigliare un rimedio, tono positivo senza dare la colpa all'utente (evitare «non valido», «errato»), vicino al punto dell'errore, non troppo presto. Sono **linee guida di esperti con esempi di siti reali (opinione fondata)**, non una misura; la rubrica 1-4 su 12 criteri è loro, letta solo da ricerca. Esempio MyCity: non «Errore 402», ma «Il pagamento non è andato a buon fine. Controlla il numero della carta o prova con un'altra. Il tuo carrello è ancora qui.» [FONTE: LETTA]
21. **Non buttare via quello che il cliente aveva scritto.** NN/g, **letta**: «preserva l'input»; accelera la correzione proponendo una piccola lista di rimedi. Linea guida, **opinione fondata**. Per MyCity: indirizzo e carrello restano dopo un errore. [FONTE: LETTA]
22. **Un messaggio d'errore che manda a «contatta l'amministratore» è un messaggio inutile.** Esempio negativo di NN/g visto **solo in ricerca**; la guida letta dice di dare consigli costruttivi. Per MyCity: ogni errore dà una azione che il cliente può fare, o il bottone «scrivici su WhatsApp» con già dentro l'ordine. [FONTE: solo ricerca]
23. **Esiste una pagina-guida dell'assistenza che riunisce tutto.** NN/g, modello hub-and-spoke (2018, **letto**): una pagina centrale di assistenza che raccoglie tutto; nei test gli utenti trovavano le informazioni a tentativi perché ogni sito usava etichette diverse («Customer Service», «Help»). **Misurata ma piccola**: 8 sessioni da 90 minuti, 23 siti e-commerce americani. Per MyCity: una pagina «Aiuto» con 5 domande vere (dov'è il mio ordine, come cambio l'indirizzo, come si rimborsa, come si cancella, parla con una persona). [FONTE: LETTA]
24. **I contatti si cercano in alto a destra o nel piè di pagina; «Aiuto» da solo può non bastare.** NN/g (hub-and-spoke, **letto**): in un test il link «Help» non faceva pensare a come contattare l'azienda; gli utenti cercavano nel menù di servizio e nel piè di pagina. (Il «in alto a destra» viene solo dalla ricerca.) Test piccolo. Per MyCity: link «Aiuto e contatti» nel piè di pagina e nel menù del conto, con il numero WhatsApp visibile. [FONTE: LETTA]

21b. [FONTE: LETTA] **Non togliere il telefono e non sostituirlo con un modulo.** NN/G (Contact Us, 2019, studio su 20 professionisti B2B, quindi **misurata ma su aziende, non su cittadini**): gli utenti si aspettano telefono, email, indirizzo; non nasconderli dietro form o chat; dire se risponde una persona o un bot e quando arriva la risposta. Per MyCity, senza telefono: WhatsApp è il «numero», con scritto «risponde l'assistente, una persona entro le 18». È una **tensione da dichiarare**: la nostra scelta (zero telefono) va contro la regola NN/g, si regge solo se la promessa sui tempi è chiara e mantenuta.
21c. [FONTE: LETTA] **Riconosci le emozioni quando il problema l'ha causato l'azienda.** NN/g, qualità 4: nei contesti transazionali non serve molto, ma se il problema è nostro sì. **Studio qualitativo.** Per MyCity: il pane arrivato freddo merita una frase di scuse, la domanda sull'orario no.

23b. [FONTE: LETTA] **Aiuto prima del problema e aiuto dopo, e non il primo a caso.** NN/g, Help and Documentation (euristica 10, 2020, **letta**): l'aiuto preventivo (onboarding, suggerimenti) e quello reattivo (documentazione). Quello «push», che non c'entra con ciò che l'utente sta facendo, viene spesso ignorato. L'aiuto deve essere facile da cercare, legato al compito, con passi concreti, e breve. **Opinione di esperti.** Per MyCity: un messaggio d'aiuto compare solo nel momento in cui serve (dopo un ordine in ritardo, non all'ingresso del sito).
23c. **Dal libro di Basecamp, solo i titoli.** L'indice di *Getting Real* (**letto solo l'indice**, le pagine dei capitoli non le ho trovate all'indirizzo che ho provato) ha una sezione Support con capitoli «Answer Quick», «Tough Love», «Publicize Your Screwups», «One Month Tuneup». Il contenuto non l'ho letto: il titolo da solo non è una fonte. È una pista per la prossima ondata.

### E. Come si risponde a un reclamo
25. **Efficienza, empatia, facilità.** Gallup (2016): solo il 16% di chi ha avuto un problema (su 59%) ha avuto una risoluzione quasi perfetta; le tre qualità sono efficienza, empatia, facilità. **Misurata** (sondaggio nazionale USA). Per MyCity: la risposta al reclamo si giudica su queste tre cose, in quest'ordine. [FONTE: solo ricerca]
26. **Una scusa vera può rendere il cliente più fedele di prima, ma non è garantito.** Gallup (Fleming) lo sostiene; la ricerca accademica sul «paradosso del recupero» è **mista**: alcuni studi lo trovano, altri no, e uno dice che vale solo se il servizio era mediocre, non ottimo. **Evidenza discordante**: la tratto come direzione, non come ricetta. Per MyCity: non provocare un errore per poi rimediare, e non contare su «lo recuperiamo con le scuse». [FONTE: solo ricerca]
27. **Il giro: riconosci, scusati, aggiusta, ricontrolla.** Guide di pratica (HubSpot, Help Scout, SupportBee, Gallup): riassumere il problema con parole proprie, ammettere l'errore anche se in parte il cliente c'entra, dare un passo concreto entro 24-48 ore, richiamare se non risponde in 3 giorni lavorativi. **Opinione** di fornitori di software, coerente con Gallup. Esempio MyCity (testo di prova, non inviato): «Ciao Maria, hai ragione, il pane è arrivato freddo e non doveva. Ho detto a Luca del fornaio di farti arrivare domani una pagnotta nuova senza spese. Ti scrivo domani sera per sapere com'è andata.» [FONTE: solo ricerca]
28. **Prima di rispondere leggi la storia del cliente.** Una guida (CallCentreHelper) dice di non rispondere d'impulso. **Opinione.** La macchina ha un vantaggio: ha già lo storico degli ordini. Lo usa. [FONTE: solo ricerca]
29. **Recensioni: non si sceglie quali pubblicare e si dice come si controllano.** Il d.lgs. 26/2023 (direttiva Omnibus) obbliga a dire se e come si garantisce che le recensioni vengano da chi ha comprato davvero; sanzioni fino a 10 milioni di euro. **Norma**, ma letta solo da commenti, non dal testo. Per MyCity va passato a @legale-privacy prima di mostrare le recensioni. [FONTE: solo ricerca]

## Cosa cambia per MyCity
Ordinate dalla più veloce in cassa. Colore e come passa le cinque domande (abitudine, negozio, paletti, fatica, cassa in 2-4 settimane).
1. 🟢 **Stato ordine con data e fascia oraria, nella conferma e sulla pagina del sito.** Abitudine: «so quando arriva». Nessuna fatica in più per il negozio (lo stato è già nei dati). Paletti: ok. Effetto: meno domande «dov'è?».
2. 🟡 **Messaggio WhatsApp dopo la consegna, una sola domanda («è stato facile?»), a tempo giusto per categoria.** Passa i paletti solo se è un messaggio legato a un ordine reale (paletto 8) e con consenso. Prima passa da @legale-privacy. Effetto: dato sulla fatica e occasione per un secondo ordine.
3. 🟢 **Frase fissa «rispondi PERSONA» in ogni messaggio automatico.** Costa niente, evita il giro senza uscita. Rispetta i paletti.
4. 🟡 **Telefonata o messaggio del partner al negozio dopo 7, 14, 21 giorni dall'attivazione, fino al primo incasso.** È il «primo mese» concreto. Passa le domande: tocca il negozio con poca fatica, si vede in cassa. Il contatto parte con firma di Nicola.
5. 🟢 **Misurare «giorni dall'attivazione al primo ordine pagato» per ogni negozio.** Con un negozio solo è un dato singolo, ma comincia la serie.
6. 🟢 **Pagina «Aiuto e contatti» con 5 domande vere e il link WhatsApp**, e messaggi d'errore riscritti con la regola di NN/g (cosa è successo, cosa fare, non perdere i dati). Per il sito: passa a @ux-designer.
7. 🟡 **Uscita dal servizio: chiedere il motivo con una chiamata del partner, non con un modulo.** Si scrive in memoria come lezione.
8. 🟡 **Modello di risposta al reclamo (riconosci, scusati, aggiusta, ricontrolla) con la macchina che prepara la bozza e Nicola o il partner la firma.** Rimborsi e voucher restano 🔴.
9. 🟡 **Etichettare il bot come assistente e far rivedere la dicitura a @legale-privacy**, insieme alla regola sulle recensioni (d.lgs. 26/2023).
10. 🟢 **Un solo documento di tono** per tutti i messaggi automatici, versionato.

**Un'osservazione importante da decidere.** Il testo di richiesta dice «assistenza su WhatsApp con anteprima da approvare». Ma `CONTESTO_BUSINESS.md` §4.3, cambiato da Nicola l'1/11/2026, dice che il **negozio** approva le anteprime sul sito dopo un avviso via app o email, non su WhatsApp. Per i **cittadini** WhatsApp resta il canale di assistenza. Ho scritto lo scaffale con questa lettura: cittadini su WhatsApp, negozi sul sito più app. Se Nicola intendeva altro, va detto.

## Regole proposte per il quaderno del senior
Da incollare nel KIT di customer-success solo con la firma di Nicola. Non incollate.
- Ogni messaggio automatico al cliente ha una via esplicita verso una persona; se il cliente la chiede, si apre subito e si dice entro quando risponde.
- Ogni messaggio ha un dato vero (nome, ordine, data) o non parte.
- Ogni risposta a un reclamo segue: riconosci, scusati, aggiusta, ricontrolla; si giudica su efficienza, empatia, facilità.
- La domanda dopo la consegna è sulla fatica, non sul «consiglieresti».
- Per ogni negozio nuovo si traccia «giorni al primo incasso»; passati 14 giorni senza ordini, contatto del partner.
- Quando un numero viene da un blog di fornitori, nel testo si scrive «dichiarato da un fornitore».
- Mai promettere voucher o rimborsi: si propongono, decide Nicola (🔴).

## Cosa non fa per noi
- **Chatbot che «risolve» l'80-90% delle richieste** (numeri Intercom/Alibaba): sono di aziende con milioni di richieste e di fornitori. Noi abbiamo pochi ordini al giorno, il guadagno è nell'essere chiari, non nel deflettere.
- **Spesa per strumenti di assistenza a pagamento** (Intercom, Zendesk): non c'è volume, e il fornitore sale di costo. La macchina e WhatsApp bastano.
- **«Delight» costoso (regali a sorpresa, doni):** va contro Dixon, ed è un costo; inoltre regali in denaro sono 🔴.
- **Richiesta di recensione a freddo o pressante:** rischio legale (Omnibus) e di spremere il cliente.
- **Programmi punti, badge, NPS a tutti:** violano il paletto «mai vanity», e con pochi ordini l'NPS non ha significato statistico.
- **Messaggi di marketing su WhatsApp** al di fuori di un ordine: paletto 8, opt-out come metrica di salute.
- **Tracciamento sul sito del corriere** (Baymard): se la consegna la fa il partner a mano, non c'è un tracking esterno; basta lo stato sul sito.
- **Il paradosso del recupero come strategia:** le prove sono miste, non lo si cerca.

## Da comprare
- *The Effortless Experience* (Dixon, Toman, DeLisi, 2013): il libro dietro il Customer Effort Score. Vale perché dà l'elenco delle azioni che riducono la fatica, che è esattamente il nostro caso. Prima di comprare: la ricerca è del 2010 e su grandi call center, quindi serve giudizio.
- Non servono altri libri per ora. Il report NN/g «Ecommerce UX Vol. 06: Customer Service» è a pagamento: **solo se** il sito diventa il canale principale e @ux-designer lo chiede.

## Cosa non ho letto o verificato
- Ho riletto solo la parte iniziale (circa 5.000 caratteri) di ogni pagina letta: le sezioni 2-3 dei chatbot, il resto degli errori e dell'hub non le ho lette. Basecamp (Getting Real) e Baymard, Gallup, HBR non li ho aperti: sono solo da ricerca.
- Fuori dalle 5 pagine lette, le voci sono sintesi di ricerca. I numeri citati sono quelli dei riassunti.
- Tre numeri sono dichiarati **non verificati**: il «3 volte» sul secondo ordine, il «4 su 5» di Five9, i benchmark di ritenzione dei blog SaaS.
- Il d.lgs. 26/2023 e il suo art. 23 li ho visti solo tramite commenti. Una nota di un commento parla di una norma 2026 per ristorazione e turismo che non ho verificato.
- Costi WhatsApp: più fornitori dicono che dal 1 ottobre 2026 diventano a pagamento le risposte libere e certi modelli di messaggio. Non verificato sulle pagine Meta. Va controllato da @finanza prima di basarci un conto.
- Nessuna fonte trovata sul perché i negozi **di un marketplace locale** disdicono: i dati sono su POS e SaaS. Il nostro dato lo avremo dai primi negozi.
- Non ho verificato il dato interno su Pane Quotidiano né ordini reali: non era il compito, e senza il dato vero la lista «cosa cambia» resta a livello di regola.

## Fonti
Legenda: LETTA = pagina aperta e letta; solo ricerca = vista solo nel riassunto dei risultati.
1. https://www.nngroup.com/articles/dimensions-of-ai-chatbots/ [LETTA (curl)]
2. https://www.nngroup.com/articles/error-message-guidelines/ [LETTA (curl, prima parte)]
3. https://www.nngroup.com/articles/error-messages-scoring-rubric/ [solo ricerca]
4. https://www.nngroup.com/articles/hostile-error-messages/ [solo ricerca]
5. https://www.nngroup.com/articles/customer-service-model/ [LETTA (curl, prima parte)]
6. https://www.nngroup.com/articles/contact-us-pages/ [LETTA (curl, prima parte)]
7. https://www.nngroup.com/reports/ecommerce-ux-customer-service/ [solo ricerca]
7b. https://www.nngroup.com/articles/help-and-documentation/ [LETTA (curl, prima parte)]
7c. https://basecamp.com/gettingreal/ [LETTA solo l'indice]
8. https://baymard.com/research-articles/integrate-tracking-info [solo ricerca]
9. https://baymard.com/guidelines/913-key-order-tracking-details [solo ricerca]
10. https://news.gallup.com/businessjournal/760/sorry-seems-hardest-word.aspx [solo ricerca]
11. https://news.gallup.com/opinion/gallup/181982/three-necessary-steps-resolving-customer-problems.aspx [solo ricerca]
12. https://store.hbr.org/product/stop-trying-to-delight-your-customers/R1007L [solo ricerca]
13. https://arxiv.org/pdf/2605.14830 [solo ricerca]
14. https://cmr.berkeley.edu/2026/04/chatbot-frustration-is-real-hidden-costs-and-best-practices/ [solo ricerca]
15. https://www.iads.org/member/articles-reports/a-clear-path-to-a-live-agent-grows-trust-in-ai-customer-service [solo ricerca]
16. https://www.intercom.com/help/en/articles/10560969-fin-guidance-best-practices [solo ricerca]
17. https://link.springer.com/10.1057/s41262-025-00380-5 [solo ricerca]
18. https://developers.facebook.com/docs/whatsapp/overview/getting-opt-in [solo ricerca]
19. https://www.saastr.com/dear-saastr-we-have-more-than-20-churn-our-first-month-what-should-we-do [solo ricerca]
20. https://partners.north.com/blog/survey-smbs-value-inventory-employee-and-reporting-management-most-in-pos-systems [solo ricerca]
21. https://www.agendadigitale.eu/mercati-digitali/decreto-omnibus-ecco-che-devono-fare-le-aziende-per-adeguarsi-ed-evitare-sanzioni/ [solo ricerca]
22. https://blog.hubspot.com/service/respond-to-customer-complaints [solo ricerca]
23. https://www.omniconvert.com/blog/second-purchase/ [solo ricerca]
24. https://paulgraham.com/ds.html [LETTA (curl, prima parte)]
