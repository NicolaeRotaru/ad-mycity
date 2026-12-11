---
tipo: lista-per-nicola
data: 2026-12-11 10:20
fonte: perimetro.json della campagna, scritto da lista-per-nicola.mjs
---

# Le voci del sito che aspettano te

Sono le voci che nessun riparatore può chiudere da solo. Una tua risposta le fa entrare in riparazione.

## Hanno una domanda per te (63)

### privacy-legale (18)

- **Quando un negozio che ha venduto cancella l'account, partita IVA, codice fiscale, ragione sociale e IBAN si cancellano subito, anche se servono ai conti per di…** (minore) — domanda: Domanda per Nicola (col commercialista): per quanto teniamo i dati fiscali di un negozio che ha venduto e cancella l account (10 anni?), e in un archivio separato leggibile solo dall admin? Serve una tabella nuova (migrazione 235-239) e la copia di r…
- **I Termini promettono 30 giorni di preavviso via email prima di ogni modifica, ma la versione nuova è entrata in vigore il giorno stesso e nessuna email esiste** (minore) — domanda: Domanda per Nicola (col legale): costruiamo l email «I Termini cambiano dal …» con l entrata in vigore 30 giorni dopo l invio, oppure riscriviamo il §15 com è oggi (riaccettazione al primo accesso)? Per i negozi il P2B fa preferire la prima.
- **Le copie notturne del database passano da GitHub, che l'informativa non nomina, e non si dice quanto restano** (minore) — domanda: Domanda per Nicola: aggiungiamo GitHub (e il fornitore dello storico foto, se acceso) fra i responsabili nell'informativa, con «le copie durano 30 giorni»?
- **Il negozio continua a leggere telefono, indirizzo e note di casa dei clienti di tutti gli ordini passati, per dieci anni** (minore) — domanda: Dopo quanti giorni dalla consegna il negozio smette di vedere telefono, note e posizione del cliente (al fattorino oggi sono 7)? Poi è una potatura in SQL.
- **Le promozioni del negozio mostrano il prezzo barrato senza il prezzo più basso dei trenta giorni prima** (minore) — domanda: Domanda a Nicola: le promozioni in percentuale dei negozi restano accese al lancio senza il prezzo più basso dei 30 giorni (art. 17-bis Cod. Consumo), o le spegniamo dietro un interruttore come il Drop finché non c'è lo storico dei prezzi (serve una …
- **La copia di sicurezza delle foto tiene per sempre anche quelle che la persona ha fatto cancellare** (minore) — domanda: Domanda per Nicola: per quanto teniamo lo storico delle foto cancellate nella copia (proposta 30 giorni, come gli artefatti del database, da scrivere nell'informativa)?
- **La posizione del fattorino quando preme SOS resta salvata per sempre, e l'informativa non ne parla** (minore) — domanda: Per quanto teniamo la posizione dell'SOS del fattorino (e cosa scriviamo nell'informativa)? Poi è una potatura in SQL più una riga in app/privacy.
- **Il negozio può mettere qualunque «prezzo pieno» barrato e il sito scrive «Risparmi X €», senza guardare il prezzo più basso degli ultimi 30 giorni** (minore) — domanda: Domanda a Nicola: il campo «Prezzo pieno (barrato)» resta finché non c'è lo storico dei prezzi (migrazione + trigger), o lo nascondiamo al lancio come il Drop? Va deciso insieme alla 117.
- **Chi cancella l'account perde il credito MyCity senza avviso, anche quando quel credito è il rimborso di un reso o un buono regalo pagato** (minore) — domanda: Chi chiede la cancellazione con credito MyCity sopra zero: blocchiamo la cancellazione finché non lo spende/rimborsiamo, o gli facciamo il bonifico del saldo?
- **Sulla commissione i Termini dicono «10% IVA esclusa», il codice trattiene il 10% del prezzo lordo, e né commissione né abbonamento vengono mai fatturati al neg…** (minore) — domanda: Domanda per Nicola (col commercialista): chi emette ogni mese la fattura elettronica di commissioni (e, quando si accende, dell abbonamento) al negozio, e con quale strumento?
- **Il negozio accetta i Termini con una sola spunta: foro di Piacenza, limiti di responsabilità e sospensione non sono approvati per iscritto, quindi contro di lu…** (minore) — domanda: Domanda a Nicola: approvi il testo della seconda spunta «artt. 1341-1342 c.c.: §13, §14, §15, §17» dopo il parere di un legale? Serve anche dove salvarla (una categoria nuova in consent_log richiede una migrazione sul vincolo).
- **L'email di conferma d'ordine non è una conferma di contratto: niente prodotti, niente venditore, niente diritto di recesso** (minore) — domanda: Domanda per Nicola: che testo di recesso/garanzia e quali dati del venditore vuoi nella conferma d'ordine (lo approva il legale)?
- **L'informativa non dice ai venditori che dati fiscali e incassi vanno comunicati all'Agenzia delle Entrate (DAC7)** (minore) — domanda: Domanda per Nicola (col fiscalista): MyCity è «gestore di piattaforma» DAC7 (D.Lgs. 32/2023)? Se sì, servono una riga nella tabella delle finalità, l Agenzia delle Entrate fra i destinatari e due righe nel contratto del negozio.
- **La coda delle email non si svuota mai** (minore) — domanda: Domanda per Nicola: per quanto tempo teniamo il registro delle email spedite o annullate (proposta 90 giorni, da scrivere anche nell'informativa)? La potatura poi è una riga in lib/privacy/potature-ritenzione.ts.
- **L'avviso del bonifico da fare, con dentro l'email del cliente, resta fra le notifiche degli amministratori anche a bonifico pagato, e dal sito non si può cance…** (minore) — domanda: Domanda per Nicola: dopo quanti mesi dal bonifico pagato si cancella l avviso «Bonifico di rimborso da fare» con l email del cliente? Con la risposta: una potatura in lib/privacy/potature-ritenzione.ts e la durata nell informativa.
- **Il §4 dei Termini dice che la consegna si rifà «come se avessi ordinato solo dai rimasti», ma col codice e il tetto non è così** (minore) — domanda: Riguarda solo i codici sconto, spenti al lancio. Domanda per Nicola, prima di riaccenderli: col codice e il tetto la consegna dei rimasti può restare più bassa della regola; nei Termini scriviamo «come se avessi ordinato solo da loro, o meno se avevi…
- **Con più negozi, l'ordine rimasto costa di più dopo l'accettazione (frutta da 13 a 15 euro) e il cliente non può tirarsi indietro** (minore) — domanda: Domanda per Nicola (col legale): con la carta i 2 € di consegna in più si tolgono dal rimborso del pane dopo l accettazione: si tiene questa regola (rischio di clausola vessatoria, art. 33 c.2 lett. o Cod. Cons.) o la consegna dei rimasti non sale?
- **L'informativa privacy promette «ti rispondiamo entro un mese»: frase nuova che Nicola deve approvare** (minore) — domanda: Domanda per Nicola: approvi la frase «ti rispondiamo entro un mese» (art. 12.3 GDPR)? Se no, si toglie.

### pagamenti-stripe (16)

- **Con la carta il fattorino viene pagato o no su un ordine rimborsato a seconda dell'orario del rimborso** (minore) — domanda: Su un rimborso pieno con la carta prima del bonifico, il compenso del fattorino (consegna fatta) si paga sempre, oppure si segna REFUNDED e il giro non lo versa? Oggi dipende dall'ora del rimborso.
- **Su un rimborso parziale al negozio si toglie una quota sbagliata, anche quando si rimborsa solo la consegna** (minore) — domanda: Stessa regola del 635: la quota ripresa al negozio su un rimborso parziale va calcolata sulla merce (e zero se si rimborsa solo la consegna)? È una regola di soldi da firmare.
- **L'email «Nuovo ordine» dice al negozio 19 euro, cioè la sua merce più la consegna di MyCity, invece dei 15 della sua vendita** (minore) — domanda: Domanda per Nicola: nell'email «Nuovo ordine» al negozio vuoi «La tua vendita: 15,00 € · consegna MyCity 4,00 € · il cliente paga 19,00 € · ti versiamo 13,50 €»? Il netto dipende dalla commissione e va passato dalle due strade d'ordine.
- **La pagina di pagamento Stripe obbliga il cliente a riscrivere tutto l'indirizzo di fatturazione** (minore) — domanda: Passare billing_address_collection da 'required' a 'auto' nella pagina di pagamento Stripe (meno campi per il cliente, effetto da misurare)?
- **Nei resi parziali il negozio restituisce meno di quanto ha incassato su quel prodotto: la differenza la paga MyCity** (minore) — domanda: Nei resi parziali la quota del negozio si calcola sul subtotale prodotti (e consegna/spedizione rimborsate restano a MyCity) invece che sul lordo dell'ordine?
- **Se il cliente viene rimborsato dopo la consegna, al fattorino si riprendono i 3 euro senza dirglielo, e la sua pagina Guadagni li mostra ancora «in arrivo»** (minore) — domanda: Chi paga la consegna quando un ordine consegnato viene rimborsato: mai il fattorino (consegna fatta), il negozio se il problema è il prodotto, MyCity negli altri casi?
- **Se la banca rifiuta un rimborso, il negozio viene pagato di nuovo anche se la merce gli è già tornata** (minore) — domanda: Se la banca respinge il rimborso di un reso già tornato al negozio, il bonifico al negozio si riapre (oggi) o resta stornato con l'ordine segnato «rimborso da rifare»?
- **Il credito MyCity si spende solo pagando in contanti: chi paga con carta non può usare il buono regalo** (minore) — domanda: Il credito MyCity (buoni regalo) va reso spendibile anche pagando con la carta? È una funzione nuova del percorso carta (scalare il credito prima di Stripe e restituirlo alla scadenza), con la carta spenta al lancio.
- **Un solo metodo di pagamento elettronico: la carta, per scelta scritta nel codice** (minore) — domanda: Aprire altri metodi di pagamento oltre alla carta (togliere payment_method_types: ['card'] e lasciarli al cruscotto Stripe)? La scheda stessa dice «proposta con dati, non implementata di sl…».
- **Rimborso parziale con la carta prima dei bonifici: a negozio e fattorino va più di quanto resta del pagamento, su ogni spesa fino a 30 € col codice «Spedizione…** (minore) — domanda: Su un rimborso parziale con la carta prima dei bonifici, negozio + fattorino possono superare il residuo dell'addebito: la differenza la copre MyCity col suo saldo (bonifico senza source_transaction) o si riduce il compenso/il netto?
- **Al negozio che si collega a Stripe il sito chiede anche il permesso di incassare carte, che con questo schema non gli serve** (minore) — domanda: Al negozio basta la capacità transfers (Separate Charges & Transfers): togliere card_payments dal collegamento Stripe? Da confermare con la documentazione Stripe Connect; il codice oggi lo tiene apposta per non rifare la verifica a chi ha già un cont…
- **Col codice e il tetto la piattaforma paga di tasca sua una parte dei bonifici, e nessuna prova guarda i bonifici dopo un annullo** (minore) — domanda: Col codice e il tetto, la piattaforma deve coprire di tasca sua la parte di bonifici che supera l'addebito dopo un annullo (80 cent sulla frutta), o il tetto va cambiato?
- **L'euro torna sul credito prima della scrittura della fascia: se il negozio accetta in quell'istante, un annullo dopo rende 1 € in più** (minore) — domanda: Stessa corsa della 2342 sul credito MyCity (l'euro torna sul credito prima della scrittura della fascia; se il negozio accetta in quell'istante e poi l'ordine si annulla, al cliente torna 1 € in più). Domanda per Nicola: accetti questo euro di rischi…
- **Se il negozio conferma mentre parte il rimborso, MyCity perde 1 € a ogni corsa (scelta dichiarata, avviso agli admin)** (minore) — domanda: È una scelta dichiarata nel codice, con l'avviso agli amministratori «Veloce confermata dopo il rimborso dell'euro». Domanda per Nicola: va bene che, nella corsa di millisecondi fra il rimborso e la conferma del negozio, MyCity perda l'euro della vel…
- **Le due rotte accettano ancora le sei fasce di prima che Nicola ha tolto** (minore) — domanda: Domanda: da che giorno le rotte smettono di accettare le sei fasce di prima (FASCE_DI_PRIMA)? Servono solo alle schede della cassa aperte prima del 30/10: una data di fine (es. 15/11, giorno del lancio) e si tolgono.
- **«Cliente assente» annulla e rimborsa con un tocco, senza traccia delle telefonate; il controllo dello stato vive solo nella rotta** (minore) — domanda: La prima metà è la scelta di Nicola del 31/10 (nessuna traccia dei tentativi di telefonata): domanda per Nicola, vuoi che «Cliente assente» registri almeno l'ora della chiamata o un numero di tentativi? La seconda metà (la UPDATE in lib/ordini/annull…

### architettura (8)

- **Se manca la posizione del negozio o dell'indirizzo, il confine dei 10 km non scatta: l'ordine passa a qualunque distanza** (minore) — domanda: Domanda per Nicola: un ordine con l'indirizzo (o il negozio) senza coordinate deve passare come oggi (scelta documentata in lib/ordini/zona-di-consegna.ts), o essere rifiutato finché l'indirizzo non si geolocalizza? Intanto: verificare che Pane Quoti…
- **Il codice «Spedizione gratuita» sotto 30 € a negozio fa pagare parte della consegna (1 € su 20 €): il nome promette gratis** (minore) — domanda: Il codice «Spedizione gratuita» sotto 30 € per negozio lascia al cliente 1 € di consegna: si paga la differenza col saldo MyCity, si cambia nome al codice o si mette una soglia?
- **Col codice, sotto 30 € a negozio la piattaforma resta a zero e paga di tasca la commissione Stripe di ogni addebito** (minore) — domanda: Col codice «Spedizione gratuita» sotto 30 € per negozio la piattaforma resta a zero e paga la commissione Stripe: si mette una spesa minima al codice o si accetta la perdita?
- **Per le fasce di domani non conta il ritiro di oggi: lunedì alle 17 «Domani · 7:30–9:00» non si offre** (minore) — domanda: Domanda: la merce ritirata oggi e tenuta da parte la notte può servire una fascia di domani mattina (lunedì 17:00 → «Domani · 7:30–9:00»)? Il codice oggi dice di no, per prudenza.
- **La cassa accetta un ordine che il negozio deve accettare entro lo stesso minuto** (minore) — domanda: Domanda: un ordine che il negozio deve accettare nello stesso minuto in cui nasce (lunedì 19:15, fascia 19:30–21:00) va ancora accettato? Il tuo caso 7 dice di sì; serve un margine (es. 5 minuti) prima dell'ultimo ritiro?
- **Con un indirizzo senza coordinate il confine dei 5 km non si controlla, e la veloce 30-60 min si vende a qualunque distanza** (minore) — domanda: Stessa domanda della 1939 per la veloce: senza coordinate il confine dei 5 km non si controlla e la veloce 30-60 min si vende a qualunque distanza. Rifiutare la veloce (solo lei) senza coordinate?
- **Veloce al confine dei 5 km: i 55 minuti contano la linea d'aria, sulla strada (6-7 km, lo dice constants.ts) sono circa 61** (minore) — domanda: Domanda: al confine dei 5 km in linea d'aria la strada è 6-7 km e in bici, con l'andata al negozio, sono circa 61 minuti: la veloce «30-60 minuti» va offerta fino a 5 km, solo fino a 4 km, o la promessa diventa 30-70?
- **«AI per i negozi» spenta ferma anche l'AI dei clienti (riassunto recensioni, risposte, ordine da foto)** (minore) — domanda: Le funzioni AI per i clienti (riassunto recensioni, risposta alle domande, ordine da foto) devono restare spente insieme all'AI per i negozi, o avere un interruttore loro?

### qa-flussi (7)

- **Un prodotto caricato da Nicola per un negozio va in vendita subito, senza che il negoziante confermi prezzo e allergeni** (minore) — domanda: Domanda: i prodotti che carichi tu dal pannello per un negozio vero devono nascere in bozza finché il negoziante non conferma prezzo e allergeni (come dice il fatto negozi.prima-ondata), anche al lancio per Pane Quotidiano?
- **Il fattorino resta «online» per sempre: la mattina dopo il sito vende la consegna veloce anche se nessuno è in servizio** (minore) — domanda: Domanda per Nicola: dopo quante ore l'interruttore «online» del fattorino deve spegnersi da solo (o a che ora la sera), perché la veloce non si venda la mattina dopo con nessuno in servizio? Serve anche una colonna con l'ora dell'accensione (migrazio…
- **Il negozio sospeso non vede più gli ordini aperti e non li può né preparare né rifiutare** (minore) — domanda: Domanda a Nicola: quando sospendi un negozio, gli ordini non ancora partiti si annullano e rimborsano da soli, oppure il negozio sospeso deve poterli ancora vedere e rifiutare?
- **Se il cliente non ha il codice di consegna sotto mano, l'ordine non si chiude più: nessuna alternativa e nessun allarme** (minore) — domanda: Domanda per Nicola: quando il cliente non ha il codice di consegna, vuoi un'uscita per l'amministratore («segna consegnato» con motivo e traccia) e/o il codice mandato anche per SMS/email al recapito di consegna? (Il sorvegliante sui «ritirato» fermi…
- **Fra «il negozio ha accettato» e «consegnato» il cliente non ha nessuna via d'uscita** (minore) — domanda: Domanda per Nicola: fra «il negozio ha accettato» e «consegnato» vuoi un «annulla col consenso del negozio» (il cliente chiede, il negozio conferma con un tocco) o una finestra di ripensamento di 2 minuti dopo l'accettazione? Intanto il no dell'annul…
- **Un negozio sospeso con il profilo pubblico acceso: cliente e fattorino non ne vedono più nome e indirizzo** (minore) — domanda: Domanda a Nicola: «Quando sospendi un negozio con ordini in viaggio, va bene che cliente e fattorino non ne vedano più nome e indirizzo, e che sia l'assistenza ad avvisare i fattorini?» (la scheda stessa propone di chiuderla così).
- **Con una fascia oraria l ordine passa anche senza nessun fattorino approvato: il controllo del fattorino vale solo per la veloce** (minore) — domanda: Domanda per Nicola: vuoi che il sito rifiuti gli ordini a domicilio con fascia oraria quando non esiste nessun fattorino approvato (anche offline), come già fa la veloce con il fattorino online?

### flussi-conversione (3)

- **«Vendi su MyCity» è solo un muro di accesso: niente prezzo, niente vantaggi, nessuna persona da contattare** (minore) — domanda: Domanda a Nicola: /sell deve diventare una pagina aperta a tutti con prezzo, vantaggi e un «Ti richiamiamo», al posto del muro «Accedi o registrati»?
- **Chi sceglie il ritiro in negozio non dice mai a che ora passa** (minore) — domanda: Domanda: chi sceglie il ritiro in negozio deve dire a che ora passa (fasce come la consegna) o basta «entro l'orario di chiusura di oggi/domani»? Oggi il ritiro è spento in codice (RITIRO_IN_NEGOZIO_ATTIVO = false).
- **Il confine dei 10 km è in linea d'aria, ma la bici va per strada: 10 km in linea d'aria possono essere 12-14 km da pedalare** (minore) — domanda: Domanda per Nicola: il raggio di consegna in bici è in linea d'aria (oggi, haversine) o in chilometri di strada?

### deploy-sre (2)

- **La copia «notturna» e il controllo «del mattino» partono con sette-otto ore di ritardo** (minore) — domanda: Domanda per Nicola: vuoi che copia notturna e controllo della deriva partano da un calendario esterno affidabile (VPS o un lavoro Vercel che chiama workflow_dispatch) invece che dal calendario di GitHub, che li fa partire con 5-8 ore di ritardo?
- **Il ritorno indietro del rilascio riporta il codice ma non il database** (minore) — domanda: Domanda per Nicola: vuoi la regola «ogni migrazione nuova ha il suo gemello di ritorno in migrations/giu/ oppure la riga -- RITORNO: non necessario»? Oggi farebbe rosse 151-154.

### frontend-ux (2)

- **Il piè di pagina porta a sei profili social che nessuno ha confermato, e il nome non è quello usato dal marchio** (minore) — domanda: Domanda per Nicola: quali dei sei profili social (Facebook, Instagram, TikTok, X, LinkedIn, YouTube) esistono davvero, e il nome è «mycitypiacenza» o «mycity.piacenza»? Con la risposta il piede li legge da una costante e mostra solo quelli veri.
- **La cassa non salva l'indirizzo: al secondo ordine il cliente riscrive tutto da capo** (minore) — domanda: Domanda: dopo il primo ordine la cassa deve salvare l'indirizzo nella rubrica del cliente da sola, o chiedere con una casella «salva questo indirizzo»? (dati personali: serve dirlo nell'informativa).

### ai-endpoints (2)

- **Due funzioni AI sono pubblicate ma nessuna pagina le usa: la bozza di risposta ai clienti e il riassunto delle recensioni** (minore) — domanda: Le due funzioni AI senza pagina (bozza di risposta alle domande, riassunto delle recensioni): si collegano alle pagine del negozio o si tolgono le rotte?
- **Un solo venditore può bruciare da solo il budget AI giornaliero di tutto il sito e lasciare gli altri negozi a «riprova domani»** (minore) — domanda: Quanto può spendere al giorno in AI un singolo negozio (la scheda propone 2 € al giorno, sul tetto di sito di 20 €)? Con la cifra si aggiunge un secondo conto per (giorno, negozio), con una migrazione.

### microcopy (2)

- **Il cambio di lingua è un interruttore finto: il sito accetta la scelta, la salva e poi la ignora** (minore) — domanda: Il sito in inglese si riaccende (traduzioni da completare) oppure /api/locale risponde 404 finché resta solo l'italiano?
- **La riga dice «Il tempo per accettarlo è finito, si sta annullando» mentre l'ordine si può ancora accettare** (minore) — domanda: Domanda a Nicola: passato il tempo per accettare, il negozio può ancora accettare l'ordine finché il controllo automatico (ogni 30 minuti) non lo annulla? Se sì, la frase in lib/ordini/scadenza-accettazione.ts va cambiata in «puoi ancora accettarlo p…

### api-backend (2)

- **Dopo la 184 il compenso del fattorino parte anche con un reclamo interno aperto: è un cambio non dichiarato nella migrazione** (minore) — domanda: Domanda: con un reclamo interno aperto (tabella disputes) il compenso del fattorino con carta deve restare fermo come prima della 184, o si paga perché la consegna è fatta (commento attuale «niente blocco su resi»)?
- **Un negozio storico sospeso senza partita IVA non si può più riattivare, se nel profilo non è scritto chi l'aveva approvato** (minore) — domanda: Domanda: un negozio storico sospeso senza «approvato da» e senza partita IVA lo lasciamo riattivare senza partita IVA, o resta fermo finché non esiste una pagina dove inserirla?

### navigazione-gerarchia (1)

- **Il menu del negoziante ha quattordici voci, fra cui sponsorizzate a pagamento e storie, per un fornaio solo** (minore) — domanda: Domanda a Nicola: al lancio nascondiamo dal menu del negozio Sponsorizza, Storie e Analisi (AI Studio è già spento), lasciando Ordini, Prodotti, Guadagni, Clienti, Profilo e Aiuto?

## Già tentate: una campagna ha scritto che serve te, o due tentativi falliti (75)

### qa-flussi (14)

- **Gli orari dei negozi non conoscono i festivi: a Natale e al patrono la cassa vende consegne come in un giorno qualunque** (minore) — perché: riparazione_15_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **Nel reclamo non si può allegare la foto del prodotto rotto, mentre nel reso sì** (minore) — perché: riparazione_onda3: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **Due ordini dello stesso carrello possono finire a due fattorini diversi, e il secondo fa un viaggio intero per 1 euro** (minore) — perché: riparazione_15_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **L'interruttore online/offline e le zone preferite del fattorino non cambiano niente: gli avvisi arrivano a tutti** (minore) — perché: riparazione_onda3: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **Le email «ordine pronto» e «ordine consegnato» in produzione non partono mai: il grilletto che le accoda non c'è** (grave) — perché: riparazione_13_11: «non_codice»: aspetta una risposta di Nicola o non è codice
- **Il modulo contatti e la porta Cancella account giudicano SUPPORT_EMAIL in due modi** (minore) — perché: riparazione_15_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **Indirizzo, CAP e città del profilo non si correggono più** (minore) — perché: riparazione_17_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **Due regole diverse per il tetto del portiere sulla sessione** (minore) — perché: riparazione_15_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **Il precarico proposto nel layout pesa su ogni pagina (costo dichiarato, da far decidere a chi lo applica)** (minore) — perché: riparazione_17_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **il fattorino nuovo non può finire l'iscrizione: la pagina dei documenti lo tiene fuori finché non è approvato** (minore) — perché: riparazione_26_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **una migrazione che aggiunge una colonna non si può consegnare da sola: i tipi generati vanno rigenerati nello stesso commit** (minore) — perché: riparazione_24_11: «non_codice»: aspetta una risposta di Nicola o non è codice
- **Due veloci pagate con la carta nello stesso momento con un fattorino solo passano tutte e due** (minore) — perché: riparazione_26_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **un negozio che chiude solo uno o due giorni resta «sempre aperto» negli altri** (minore) — perché: riparazione_05_12: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **Il campanello del sito conta ancora gruppi e aggiornamenti d'ordine di chi li ha spenti** (minore) — perché: riparazione_28_11: «serve_nicola»: aspetta una risposta di Nicola o non è codice

### architettura (14)

- **Gli strumenti degli sviluppatori portano altre 19 falle note, 10 alte, ma nessuna arriva al sito** (minore) — perché: riparazione_21_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **audit_logs, il registro delle azioni amministrative, diventa il lucchetto delle email, scritto fuori da lib/audit.ts e dal catalogo** (minore) — perché: riparazione_26_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **Il finto ClienteAvvisi è riscritto in quattro posti e la prova da 1033 righe mescola rotte, notte e una scansione del sorgente** (minore) — perché: riparazione_05_12: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **Senza la casella vera, l'unico recapito del titolare nell'informativa e nella cookie policy è il modulo web** (minore) — perché: riparazione_13_11: «non_codice»: aspetta una risposta di Nicola o non è codice
- **Il codice PGRST204 su una colonna della 124 ora fa scattare il ripiego per tutti: con la cache dello schema di PostgREST vecchia, la scrittura salta gross_tota…** (minore) — perché: riparazione_17_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **Da controllare sui dati: un negozio che oggi ha salvato 7 giorni vuoti diventa chiuso sempre appena esce la modifica** (minore) — perché: riparazione_13_11: «non_codice»: aspetta una risposta di Nicola o non è codice
- **Ferie salvate con l'editor di prima su 3 giorni o meno: il negozio resta aperto a qualunque ora** (minore) — perché: riparazione_13_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **La scrittura della contestazione vinta toglie il numero del tentativo del bonifico anche quando a mancare è solo la cache di PostgREST** (minore) — perché: riparazione_26_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **Due migrazioni citano una migrazione 426 sui profili che nel deposito non c'è** (minore) — perché: riparazione_onda3: «fuori_dal_codice»: aspetta una risposta di Nicola o non è codice
- **zod, resend, @sentry/nextjs, minimatch e glob, librerie che vanno nel sito, hanno 10 avvisi pubblici di npm audit (zod alto) che si chiudono solo con aggiornam…** (minore) — perché: riparazione_22_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **Il conto della cassa riceve ancora le coordinate di negozio e consegna, che non entrano più in nessun conto** (minore) — perché: riparazione_26_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **Le schede degli agenti restano in n8n dopo la cancellazione dell'account** (minore) — perché: riparazione_28_11: «non_codice»: aspetta una risposta di Nicola o non è codice
- **Un negozio entrato gratis che poi prende un abbonamento tiene scheda e pagella aperte senza pagare** (minore) — perché: riparazione_05_12: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **Un negozio entrato con «Solo MyCity» che poi prende un abbonamento resta segnato «gratis»: alla disdetta la vetrina resta visibile** (minore) — perché: riparazione_05_12: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice

### privacy-legale (12)

- **Nel riquadro «Venduto da» il cliente non trova l'email del negozio** (minore) — perché: riparazione_13_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **I Termini chiamano i tempi di consegna «stimati e non vincolanti», mentre in cassa il cliente sceglie la sua fascia oraria** (minore) — perché: riparazione_13_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **La consegna è un incasso di MyCity, ma per quei soldi non nasce nessun documento fiscale e i Termini mandano il cliente a chiedere la fattura al negozio** (grave) — perché: riparazione_13_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **Le domande sotto i prodotti si pubblicano subito, non si possono segnalare una per una e nessuno può toglierle** (minore) — perché: riparazione_28_11: «serve_nicola»: aspetta una risposta di Nicola o non è codice
- **I nomi di sedici account cancellati restano nel registro delle azioni** (minore) — perché: riparazione_15_11: «non_codice»: aspetta una risposta di Nicola o non è codice
- **L'informativa non dice quanto teniamo i messaggi dei Contatti e della chat, e per l'email con l'IBAN scrive «finché non la cancelliamo»** (minore) — perché: riparazione_26_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **Chi cancella l'account da negozio o da fattorino lascia aperto il suo conto Stripe collegato, e noi perdiamo il codice per chiuderlo** (minore) — perché: riparazione_onda3: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **Il sito non dice chi c'è dietro: niente nome, sede, partita IVA né PEC, il titolare risulta solo «MyCity»** (bloccante) — perché: riparazione_13_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **Il sito suggerisce di cercare il vino ma non controlla mai i 18 anni: non lo chiede all'iscrizione, non lo segnala sul prodotto e non lo fa verificare alla con…** (minore) — perché: riparazione_onda3: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **Sugli alimenti confezionati il peso netto è facoltativo e il prezzo al chilo non compare mai** (minore) — perché: riparazione_17_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **Il campo città della cassa è testo libero** (minore) — perché: riparazione_28_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **Il link «Ho già un account» lascia nome, indirizzo e telefono nel browser senza scadenza** (minore) — perché: riparazione_27_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice

### deploy-sre (10)

- **Sul sito vero manca la chiave della posta: il negozio non riceverà l'email del nuovo ordine e il cliente nessuna conferma** (grave) — perché: riparazione_13_11: «non_codice»: aspetta una risposta di Nicola o non è codice
- **Il pulsante delle migrazioni si ferma a metà se nel database c'è anche un solo ordine chiuso con la posizione del fattorino rimasta e senza fattorino** (minore) — perché: riparazione_13_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **La notifica sul telefono per un nuovo ordine arriva fino a 5 minuti dopo, non in pochi secondi** (minore) — perché: riparazione_20_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **La regola che dovrebbe fermare il codice rosso esiste su GitHub ma è spenta, non guarda nessun ramo e aspetta un controllo che non esiste** (grave) — perché: riparazione_13_11: «non_codice»: aspetta una risposta di Nicola o non è codice
- **Il giorno del lancio un errore del sito non lo vede nessuno: il registratore degli errori è spento e l'unico allarme dipende dalla chiave che manca** (minore) — perché: riparazione_20_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **Il negozio di prova è ancora pubblico: su Google, nella mappa del sito e nel conteggio dei negozi** (minore) — perché: riparazione_13_11: «non_codice»: aspetta una risposta di Nicola o non è codice
- **Ogni unione su main pubblica in produzione senza aspettare la CI** (bloccante) — perché: riparazione_13_11: «non_codice»: aspetta una risposta di Nicola o non è codice
- **Il rilascio non applica le migrazioni: il codice nuovo arriva su un database vecchio** (bloccante) — perché: riparazione_13_11: «non_codice»: aspetta una risposta di Nicola o non è codice
- **Con il rilascio automatico acceso il ritorno indietro automatico non scatta quasi mai** (minore) — perché: riparazione_15_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **L'avviso «registratore degli errori acceso solo sul server» resta finché non si rifà il deploy** (minore) — perché: riparazione_21_11: «non_codice»: aspetta una risposta di Nicola o non è codice

### frontend-ux (9)

- **Mancano «finito per oggi» e «chiuso fino al…», promessi ai negozi della prima ondata** (minore) — perché: riparazione_13_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **Il cliente legge «Il tuo rider» e il negozio legge «Cliente» al posto dei nomi, perché le due strade nuove per i nomi non esistono nel database vero** (minore) — perché: riparazione_15_11: «non_codice»: aspetta una risposta di Nicola o non è codice
- **Le pagine di prodotti, negozi e categorie che non esistono rispondono «tutto ok» invece di «non trovato»** (minore) — perché: riparazione_20_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **La pagina Clienti del negozio mostra solo i nomi, senza contatti né esportazione, e consiglia offerte che non si possono mandare** (minore) — perché: riparazione_13_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **La pagina di richiesta reso accetta il ripensamento anche su ordini di pane** (grave) — perché: 5 tentativi falliti (riparazione_13_11 riparato, riparazione_27_11 parziale, riparazione_28_11 parziale, riparazione_onda3 parziale, riparazione_05_12 parziale): un altro giro alle stesse condizioni non rende
- **Lo scheletro del negozio impedisce il 404 vero sulle pagine dei negozi anche senza lo scheletro della radice** (minore) — perché: riparazione_17_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **Altri percorsi di Facebook non elencati possono essere salvati come nome del profilo** (minore) — perché: 7 tentativi falliti (riparazione_22_11 riparato, riparazione_24_11 parziale, riparazione_26_11 parziale, riparazione_27_11 parziale, riparazione_28_11 parziale, riparazione_onda3 parziale, riparazione_05_12 parziale): un altro giro alle stesse condizi…
- **Un tasso di conversione fra il 50% e il 99% resta verde anche se gonfiato dal consenso ai cookie** (minore) — perché: riparazione_26_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **In Admin «contanti da ritirare» resta per sempre: manca «incassato» e il promemoria del mese** (minore) — perché: riparazione_onda3: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice

### pagamenti-stripe (3)

- **Il codice sconto di MyCity lo paga il negozio: su 20 euro di pane con 5 euro di sconto incassa 13,50 invece di 18** (grave) — perché: riparazione_onda3: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **Il webhook della carta non rifà il controllo della veloce (fattorini online, 8-21) quando arrivano i soldi** (minore) — perché: riparazione_17_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **Col pagamento online acceso il «Sì» sblocca ancora in contanti e la cassa rifiuta** (minore) — perché: riparazione_onda3: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice

### sicurezza-auth (2)

- **La registrazione non passa ancora dal server: niente freno sulle iscrizioni e niente verifica anti-robot** (minore) — perché: riparazione_onda3: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **Il freno contro chi prova mille password vale per ogni copia del sito, perché manca il contatore condiviso** (minore) — perché: riparazione_onda3: «fuori_dal_codice»: aspetta una risposta di Nicola o non è codice

### performance (2)

- **Ogni pagina scarica due caratteri in corsivo che quasi nessuna pagina usa** (minore) — perché: riparazione_27_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **Quasi tutte le pagine del sito nascono vuote e le riempie il browser con chiamate al database, non solo la home e la scheda prodotto** (minore) — perché: riparazione_26_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice

### coerenza-brand (2)

- **La scala tipografica è aggirata 330 volte con misure a mano** (minore) — perché: riparazione_20_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
- **La primitiva Card è usata in 10 file, mentre 141 card sono ridisegnate a mano con quattro raggi diversi** (minore) — perché: riparazione_26_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice

### api-backend (2)

- **Il cron degli ordini scaduti ricopia la logica di annullo invece di usare annullaERimborsa** (minore) — perché: 2 tentativi falliti (riparazione_28_11 parziale, riparazione_05_12 parziale): un altro giro alle stesse condizioni non rende
- **la chiave di cifratura del link di disiscrizione si ricava con lo stesso calcolo usato per firmare i link vecchi** (minore) — perché: riparazione_27_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice

### flussi-conversione (1)

- **Nel pannello del negozio non c'è un posto dove vedere e approvare le anteprime** (minore) — perché: riparazione_13_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice

### tipografia (1)

- **La scala delle dimensioni del testo viene scavalcata circa trecentotrenta volte** (minore) — perché: riparazione_onda3: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice

### mobile-pwa (1)

- **Il manifest blocca l'app in verticale e non ha le schermate per la finestra d'installazione** (minore) — perché: riparazione_26_11: «non_codice»: aspetta una risposta di Nicola o non è codice

### immagini-media (1)

- **next.config.js ammette ancora le immagini di placehold.co, che il sito non usa più** (minore) — perché: riparazione_17_11: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice

### rls-database (1)

- **Senza la migrazione 999b la stessa ora della visita si dà a due attività** (minore) — perché: riparazione_onda3: «scelta_di_nicola»: aspetta una risposta di Nicola o non è codice
