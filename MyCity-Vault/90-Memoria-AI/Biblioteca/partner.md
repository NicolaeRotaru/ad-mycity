---
tipo: biblioteca
scaffale: partner
data: 2026-11-28 14:30
senior: partner-management
---
# Scaffale: come si sceglie, si misura e si paga un partner commerciale

**In due righe:** come si sceglie, si controlla e si paga chi lavora per noi fuori dallo schermo. La regola che ne esce: contano gli esiti che il cliente vede, non le ore o i metodi.

## Il punto adesso
- **Fatto:** lo scaffale raccoglie 21 fonti su contratti di servizio, controllo dei fornitori, flotte di consegna e foto, con 10 mosse proposte per MyCity.
- **In corso:** niente.
- **Tocca a te:** leggi «Cosa cambia per MyCity». La mossa 2 (accordo di una pagina con scattiDG) e la consulenza legale di poche ore sono le due cose da decidere per prime.

**Cosa non ho verificato:** quasi tutto viene da riassunti di ricerca, e solo la guida Stripe è stata scaricata intera. I dettagli sono in fondo, nella sezione omonima.

## In parole semplici
MyCity non ha dipendenti e non li avrà mai. Online fa tutto la macchina. Nel mondo fisico lavorano i partner: oggi scattiDG per foto e video, domani un'azienda di consegne con i suoi rider.

Un partner è l'unica mano di MyCity fuori dallo schermo. Se lavora male, il cliente vede MyCity che lavora male.

Ho studiato tre cose: i contratti di servizio delle aziende grandi, il controllo di un fornitore senza dirigerne le persone, e come le piattaforme affidano le consegne ad altri.

La cosa più utile in pratica: **paghi e misuri l'esito che vede il cliente, mai le ore o i metodi di chi lavora**. Così la macchina controlla con numeri. E non rischia di comportarsi da datore di lavoro, che è un rischio vero anche per la legge.

## Gli esperti e perché proprio loro
| Chi | Di cosa è esperto | Perché è autorevole | Cosa ho letto | Gratis? |
|---|---|---|---|---|
| Google SRE (Beyer, Jones, Petoff, Murphy e altri) | indicatori, obiettivi e promesse di servizio (SLI, SLO, SLA), budget d'errore | hanno scritto il libro di riferimento di chi gestisce servizi che non si devono fermare | cap. 4 del libro e capitolo «Implementing SLOs» del workbook, in forma di riassunto da ricerca; whitepaper su IT e SRE | sì |
| Gartner | valore reale dei fornitori oltre i numeri di contratto | società di analisi usata dalle grandi imprese; ho visto solo l'abstract | abstract 7114530 | abstract sì, ricerca no |
| Kate Vitasek e Università del Tennessee (Vested Outsourcing) | contratti che pagano il risultato, non l'attività | modello nato da ricerca finanziata dall'aeronautica militare USA. Lo usano oltre 50 organizzazioni, dato degli autori | sintesi su Wikipedia e SupplyChainBrain | sintesi sì, libro a pagamento |
| Peter Kraljic | dividere gli acquisti per importanza e rischio | articolo originale del 1983 su Harvard Business Review, citato ovunque in logistica e acquisti | spiegazioni su Wikipedia, Zoho, CIPS | sì, spiegazioni |
| SPS Commerce, ERPNext (Frappe) | schede di valutazione fornitori in pratica | produttori di software per catene di fornitura; sono anche venditori, quindi un po' di parte | guide «supplier scorecard» | sì |
| Amazon, programma Delivery Service Partner | come una piattaforma grande dà consegne a imprese esterne e le valuta | è il caso più grande al mondo. Dettagli da consulenti e giornalisti (CNBC), non da Amazon | articoli giornalistici e di settore | sì |
| Glovo, Just Eat Takeaway, Stuart | flotte di consegna esterne (3PL: logistica affidata a terzi) | piattaforme che lo fanno ogni giorno. Parlano da aziende, non da revisori | pagine di aiuto Glovo, comunicato JET, blog Stuart (via riassunto) | sì |
| Stripe | come un marketplace paga i suoi venditori | è il nostro processore dei pagamenti | guida «Build a marketplace», letta intera | sì |
| PPA, LegalZoom, Sprintlaw | contratti fotografici | associazione dei fotografi professionisti e studi legali. Testi USA/UK/Australia, non italiani | articoli e modelli | sì |
| Lex italiana (L. 192/1998, D.Lgs. 81/2015, art. 29 D.Lgs. 276/2003) | subfornitura, dipendenza economica, appalto genuino | sono le leggi. Ho letto commenti, non i testi ufficiali | sintesi di diritto.it, Ipsoa, bosettiegatti.eu | sì |

## Le idee, riscritte con parole nostre

### 1. Che promessa si fa: SLI, SLO, SLA
- **Tre parole, tre cose.** L'indicatore (SLI) è il numero che misuri. Per esempio: «percentuale di consegne arrivate entro la finestra promessa». L'obiettivo (SLO) è il valore che vuoi raggiungere. L'accordo (SLA) è il contratto che dice cosa succede se non lo raggiungi. Da: Google SRE. **Misurata?** No, è una definizione, ma è lo standard del settore. **Per MyCity:** nel contratto con un partner di consegne scriviamo prima l'indicatore. Per esempio «consegne entro la finestra scelta dal cliente», contate dal nostro sistema ordini. Poi l'obiettivo. Poi la conseguenza.
- **L'obiettivo interno deve essere più severo della promessa.** Un esempio di Google: obiettivo 99,5%, promessa contrattuale 99%. Così ti accorgi del problema prima di dover pagare penali o scusarti. Da: whitepaper Google. **Opinione di esperti.** **Per MyCity:** promettiamo al negozio «consegna in giornata nel 95% dei casi». Internamente il partner di consegna deve stare sopra il 97%. Altrimenti scopriamo il guaio quando il negoziante già si lamenta. I numeri sono di esempio. Quelli veri vanno in `registro-fatti.json`.
- **Una percentuale senza definizione non vale niente.** L'IBM e altre guide ripetono un punto. Una percentuale si può discutere in mille modi se il contratto non dice periodo di misura, esclusioni, fonte dei dati e formula. **Opinione.** **Esempio:** «puntualità 95%» con quale orologio? Quello dell'app del rider, o quello del cliente che firma? Scrivilo prima. La fonte è il nostro sistema, non il report del partner.
- **Misura risultati, non attività.** Meglio «ordine arrivato intero e in tempo» che «rider usciti in giro». Da: guide SLA e Gartner. Gartner dice anche che i numeri operativi da soli perdono il valore vero del fornitore. **Opinione.**
- **Metriche che si raccolgono da sole.** Se per misurare un numero serve qualcuno che compila un foglio, quel numero presto sarà falso o mancante. Da: CIO.com. **Opinione.** **Per MyCity:** zero dipendenti vuol dire che solo i numeri automatici sopravvivono.
- **Il contratto standard del fornitore protegge il fornitore.** Si parte da quello, ma si negozia. Da: UpCounsel e altre guide. **Opinione.** Per MyCity oggi i due partner sono piccoli, quindi la leva è bassa. Le clausole vanno lette lo stesso.

### 2. Come si controlla senza dirigere le persone del partner
- **Tu decidi il «cosa», il partner decide il «come».** È la prima regola del Vested Outsourcing: concentrati su quello che vuoi ottenere, non su come si fa. Il partner è pagato in base al risultato, non alle ore. Da: Vitasek. **Opinione, con evidenza degli autori.** **Per MyCity:** a scattiDG chiediamo «dieci foto del banco e un video da 30 secondi». Devono arrivare entro 5 giorni dallo scatto ed essere usabili sui social del negozio. Non diciamo «arrivate alle 9, usate questa luce».
- **Qui c'è anche un motivo legale, non solo di metodo.** In Italia un appalto di servizi è «genuino» se l'appaltatore ha una vera organizzazione d'impresa. Deve decidere lui come lavorano i suoi. Se il committente dirige di fatto le persone dell'appaltatore, il contratto può essere riqualificato come somministrazione illecita di manodopera. Le conseguenze sono economiche e, nei casi gravi, penali (art. 29 D.Lgs. 276/2003 e art. 38 bis D.Lgs. 81/2015). Esiste anche l'etero-organizzazione dell'art. 2 D.Lgs. 81/2015, per le collaborazioni organizzate dal committente. Da: diritto.it, Ipsoa, dottrina (ho letto riassunti). **Opinione di commentatori. Non ho il testo ufficiale né una consulenza.** **Per MyCity (importante):** la macchina non deve mandare ordini diretti ai singoli rider. Non deve dire a un fotografo come inquadrare. Scrivi al referente del partner, sul risultato. Da far vedere a un legale prima di firmare il contratto di consegne.
- **Controlla il prodotto, non le persone.** Tre livelli di controllo, da guide di agenzie che rivendono lavoro altrui: il lavoro consegnato, il sistema con cui lavora, il rischio per il cliente. È un'opinione di operatori. Prendila come buon metodo, non come legge. **Esempio:** per le foto controlla le immagini prima che arrivino al negozio. Lo facciamo noi, in anteprima. Per le consegne conta gli ordini arrivati in tempo.
- **Regole di revisione scritte.** Scrivi quanti giri di correzioni sono compresi. Scrivi anche cosa è una correzione, cioè un errore del partner. E cosa è un cambio di idea, cioè un nuovo lavoro. Senza questa distinzione nascono le liti. Da: guide sulle agenzie white label. **Opinione.**
- **Scheda del partner con pochi numeri.** Da cinque a dieci indicatori. Ognuno ha una formula e un obiettivo, non impressioni. Qualità e puntualità pesano di più. Prezzo e comunicazione dopo. I pesi pubblicati sono molto diversi: qualità 30-35%, puntualità 20-30%, costo 15-20%. Sono esempi di venditori, non standard. Da: SPS Commerce, lapasar, business-in-a-box. **Opinione.** **Per MyCity:** una scheda sola, 5 righe, per scattiDG. Una analoga per il partner di consegne.
- **Il prezzo basso può nascondere un costo alto.** Conta il costo totale, includendo i rifacimenti e i ritardi. Un partner che costa meno ma sbaglia di più, alla fine costa di più. Da: ERPNext, Rework. **Opinione.**

### 3. Chi è critico e chi no: dividere i partner per importanza
- **Quattro caselle (Kraljic).** Non critico. Di leva: importante, ma se ne trovano molti. Collo di bottiglia: vale poco, ma se manca ti ferma. Strategico: importante e difficile da sostituire. Da: Kraljic. **Opinione di metodo, ma classica.** La stessa fonte avverte che il modello classifica gli **acquisti**, non i fornitori. Uno stesso partner può stare in due caselle.
- **Per MyCity:** le foto sono un acquisto «di leva» se a Piacenza ci sono altri fotografi. Diventano un collo di bottiglia se solo scattiDG conosce il formato richiesto. La **consegna** è strategica: senza consegne non incassa nessun ordine. Per i colli di bottiglia la regola è avere un secondo partner già qualificato, anche se non lo si usa.
- **Perché serve la regola del piano B.** Una guida sul white label elenca tra i rischi «dipendenza da un solo fornitore» e «fornitore che sparisce». **Opinione di operatori.**

### 4. Glovo, Just Eat e Amazon: chi consegna per loro
- **Glovo, il modello 3PL:** dà le consegne a imprese esterne con bici elettriche. Ogni impresa riceve un importo fisso per ordine. Le penali per consegne mancate valgono per tutta la flotta. Secondo le sue pagine di aiuto, la piattaforma non distingue il corriere 3PL dall'indipendente. I clienti valutano partner e corriere. **Fonte: pagine aziendali, quindi non verificate da terzi.**
- **Just Eat Takeaway (JET Go):** mix di corrieri dipendenti, autonomi e, in misura variabile per Paese, di terzi. Dichiara consegna confermata via API e il 98% di affidabilità. **Cifra di marketing, non verificata.**
- **Amazon (Delivery Service Partner):** imprese piccole gestiscono la flotta. Ogni impresa è valutata su consegne completate, sicurezza e giudizi dei clienti. Il punteggio decide l'accesso ai percorsi migliori. Gli autisti denunciano controlli automatici ingiusti (telecamere) e giudizi dei clienti falsati da pregiudizi. **Dettagli da consulenti e giornalisti, non da Amazon.** **Lezione per noi:** un punteggio che il partner vede e che sposta lavoro futuro funziona. Un controllo troppo invasivo però logora il rapporto. E fa nascere proprio il rischio legale del punto 2.
- **Cosa misurano tutti:** consegna riuscita al primo tentativo (le guide indicano oltre il 95% come eccellente, da venditori di software). Puntualità: 98% o più, mentre sotto il 95% si sentono assistenza e recensioni. Danni e resi. Costo per consegna. Si guarda a settimana, così si corregge nello stesso ciclo. **Cifre di blog di venditori: indicative.** Una guida avverte di misurare la puntualità contro la promessa fatta al cliente, non contro lo SLA del corriere. È la stessa idea del punto 1.
- **Il pericolo del controllo ridotto.** Un articolo di settore (The Grocer) racconta che i rider possono farsi sostituire da persone che la piattaforma non ha mai controllato. Lo stesso blog di Stuart ricorda che affidare la consegna fuori riduce il controllo sull'esperienza del cliente. **Fonti con interesse commerciale.** **Per MyCity:** nel contratto vanno vietati i sostituti non comunicati. Va chiesto anche un elenco dei rider abilitati.
- **Non ho trovato** clausole vere di penale o rimedio (cure period) per corrieri locali. Lì serve un legale.

### 5. Come si paga un partner
- **Prima si decide chi è il «venditore ufficiale».** Su Stripe Connect il marketplace può essere il merchant of record. Allora il cliente paga il marketplace e vede il suo nome sulla ricevuta. Il marketplace è responsabile di beni e servizi, paga le commissioni Stripe e gestisce contestazioni e rimborsi. Trattiene una commissione (application fee) e **decide lui quando pagare le somme ai partner**, con destination charges o addebiti e trasferimenti separati. Da: documentazione Stripe. **Misurata/ufficiale: è come funziona il prodotto.** **Per MyCity:** coerente con il paletto 7 (soldi dentro Stripe Connect). Il partner di consegne si paga per trasferimento dopo la consegna confermata dal nostro sistema, non in anticipo.
- **Pagamento legato al risultato.** Il Vested Outsourcing insiste su un punto. Non basta una penale o un premio su una scheda verde. Serve un guadagno del partner agganciato al risultato concordato. **Opinione degli autori.** **Per MyCity:** un componente fisso copre i costi del partner. Una quota sale con consegne in tempo e senza reclami. Nessuna penale pesante: i partner piccoli, se si sentono strangolati, se ne vanno.
- **Termini di pagamento e dipendenza economica.** Vale il diritto italiano. La subfornitura va scritta, a pena di nullità (art. 2 L. 192/1998). I pagamenti non devono superare i 60 giorni (art. 3). L'art. 9 vieta di sfruttare la dipendenza economica di un'altra impresa. Un commento segnala che ritardi di pagamento ripetuti possono mostrare proprio una dipendenza. **Fonte: commenti, non il testo ufficiale.** **Per MyCity:** MyCity sarà il grande rispetto a scattiDG o a un piccolo operatore di consegne. Pagare in orario e per iscritto protegge noi, non solo loro.

### 6. Foto e video: i partner creativi
- **Chi possiede le immagini?** Di norma l'autore detiene il copyright. Il cliente riceve una licenza d'uso definita dal contratto. Per un'agenzia che rivende il servizio (MyCity firma il preventivo, scattiDG fa il lavoro) conviene una licenza che copra: i social del negozio, il sito, il marketplace, le inserzioni a pagamento, e per quanto tempo. **Fonti: modelli USA/UK/Australia.** **La legge italiana sul diritto d'autore può cambiare le regole. Non l'ho verificata.**
- **Il prezzo dipende dall'uso.** Un uso illimitato per un prezzo fisso può valere molte volte la tariffa della sessione. Esempio: un'immagine che finisce in una campagna nazionale. **Opinione di operatori.** Per noi: negozio sotto casa, uso locale e online, non una campagna nazionale. Va scritto.
- **Liberatoria per le persone e per i luoghi.** Per usi commerciali serve una liberatoria firmata da chi è ripreso. Se è minorenne firma il genitore o il tutore. A volte serve anche per i locali riconoscibili. Una guida consiglia di non imporla al cliente se non la vuole. **Per MyCity:** il fotografo raccoglie le liberatorie. Noi controlliamo che esistano **prima** di pubblicare. Il rischio riguarda i dati di persone: vedi lo scaffale legale-privacy.
- **Cosa va nel contratto:** servizi, prezzo, date, tempi di consegna, giri di correzione. Poi cosa succede se la sessione salta: la penale di annullamento, o «kill fee». Le fonti la citano senza dire quanto. Infine l'uso che il fotografo tiene per il suo portfolio. Delle scadenze di consegna e dei giri di correzione le fonti dicono poco. Qui vale la mia deduzione dalle guide white label, non una fonte.
- **Il white label** è rivendere sotto il nostro nome il lavoro di un altro. Ha rischi noti: perdere qualità, tempi che non combaciano, il partner che si porta via il cliente, dati esposti, margine che si erode, dipendenza da uno solo. **Opinione di operatori, fonti commerciali.** **Per MyCity:** il nome di scattiDG compare solo nel servizio foto e video. Il preventivo lo firma MyCity (fatto `agenzia.nome`). Il rischio «il cliente va dritto dal partner» va coperto con un patto di non sollecitazione nel contratto.

## Cosa cambia per MyCity
In ordine di quanto presto si vede in cassa.

1. **Una scheda di 5 righe per scattiDG** (tempo di consegna, immagini scartate dal negozio, giri di correzione
   usati, ordini che le foto hanno aiutato a vendere, reclami). 🟢 La prepara la macchina da dati nostri. Passa le
   cinque domande: serve al negozio (foto migliori, vendite), nessuna fatica per lui, nessun paletto rotto,
   si vede in cassa nelle 2-4 settimane del primo servizio.
2. **Un «accordo di servizio» di una pagina con scattiDG:** cosa consegna, entro quando, quanti giri di correzione,
   licenza d'uso, liberatorie, divieto di contattare il cliente per conto proprio. 🟡 Bozza pronta, firma di
   Nicola, controllo di un legale. Protegge il paletto 2: i clienti restano nostri. Protegge anche il paletto 4: risultato
   in 2-4 settimane.
3. **Il test «chi dirige chi»** prima di ogni contratto di consegne: la macchina non assegna rider uno per uno e non
   detta come lavorare. 🔴 Prima di firmare, parere del legale-contrattualista. Evita la riqualificazione in
   somministrazione.
4. **Le consegne si misurano con tre numeri presi dal nostro sistema ordini**: consegna entro la finestra,
   consegna riuscita al primo tentativo, reclami per ordine. 🟢 Si mettono in `registro-fatti.json` quando
   ci sarà il partner. Passa i paletti: il cliente (negoziante e cittadino) lo sente subito.
5. **Pagare il partner di consegne dopo la consegna confermata**, via Stripe Connect, con una parte fissa e
   una parte legata al risultato. 🔴 Soldi veri: proposta a Nicola con importi, mai da sola. Coerente col paletto 7.
6. **Un secondo partner qualificato per le consegne e uno per foto e video**, anche se inattivi: elenco con nome,
   contatto, prezzo di prova. 🟡 Evita di fermarci se il primo salta. Il lavoro di scelta lo fa il reparto
   procurement; qui controlliamo che esista.
7. **Calendario di scadenze di ogni contratto partner** (rinnovo, preavviso, revisione trimestrale) in un solo file.
   🟢 Zero rinnovi a sorpresa.
8. **Revisione trimestrale col partner:** 30 minuti, solo con la scheda in mano, non per «sentirsi». 🟢 Si fa
   per iscritto; la macchina manda la scheda, il partner risponde.
9. **Clausola di sostituti non comunicati vietati** nel contratto di consegne, più elenco dei rider abilitati
   con aggiornamento periodico. 🟡 Parte del contratto; la verifica la fa il legale.
10. **Soglia per la lettera di richiamo:** due mesi di seguito sotto l'obiettivo = lettera scritta con piano di
    rientro; tre = si attiva il secondo partner. 🟡 La soglia vera la decide Nicola, io propongo la regola.

## Regole proposte per il quaderno del senior
(Testo pronto per `MyCity-Vault/07-Agenti/kit/partner-management-KIT.md`. **NON incollato:** lo decide Nicola.)

- Ogni partner con un compito fisico ha una scheda di massimo 5 indicatori, ognuno con formula, fonte dati
  nostra (mai il report del partner) e obiettivo. Senza questo non si dice che «va bene».
- Si scrive nel contratto il risultato che il cliente vede, mai come ci si arriva. La macchina non dà ordini
  a singole persone del partner: parla con il referente, per iscritto.
- L'obiettivo interno è più severo di quello promesso al cliente (esempio: 97% interno, 95% promesso).
- Per ogni indicatore dichiaro periodo, esclusioni, fonte e formula, o non lo uso.
- Ogni partner ha un secondo qualificato, anche inattivo. Se non c'è, lo segnalo come rischio 🟡 subito.
- Pagamenti ai partner solo dopo conferma dal nostro sistema e solo via Stripe Connect.
  Importi e cambi di condizioni passano da Nicola (🔴).
- Prima di ogni contratto di consegne, chiedo parere al legale-contrattualista su appalto genuino ed
  etero-organizzazione.
- Le cifre che ho letto in blog di venditori (95%, 98%, 99%) non sono target di MyCity: i target vivono in
  `registro-fatti.json`.

## Cosa non fa per noi
- **Sistema di punteggi con telecamere e app di controllo sul singolo rider (Amazon).** Controlla le persone, non il
  risultato: fa nascere il rischio di diventare datori di lavoro di fatto, e a volte dei controlli ingiusti.
- **Penali pesanti stile grandi aziende.** Con un partner piccolo e unico si rompe la relazione prima del contratto.
- **Acquisire una flotta o assumere rider.** Contro la regola «zero dipendenti» (`strategia.zero-dipendenti`).
- **Matrice di Kraljic completa e gare tra fornitori.** È lavoro di procurement, e con due partner serve solo una
  riga per partner.
- **Clausole sofisticate di guadagno condiviso.** Il Vested completo ha 10 elementi. Utile con contratti grossi e
  pluriennali. A Piacenza oggi abbiamo un negozio vero e due partner.
- **Cifre di benchmark dei blog (95-98%).** Sono pubblicità: non diventano nostri target senza dati nostri.
- **Pubblicità e lancio nazionale delle immagini.** Il negozio è locale, la licenza resta locale.

## Da comprare
- **«Vested Outsourcing», Kate Vitasek e altri (Palgrave).** Per scrivere contratti basati sul risultato. Solo se
  firmiamo un contratto pluriennale con il partner di consegne.
- **«Site Reliability Engineering» e «The Site Reliability Workbook» (Google, O'Reilly).** La parte sui capitoli
  SLO è anche online gratis: da comprare solo se serve il libro intero. Non urgente.
- **Una consulenza legale di poche ore** (non è un libro): contratto con il partner di consegne e liberatorie
  foto. È la spesa più utile di questo scaffale.

## Cosa non ho verificato
- **WebFetch non ha funzionato su nessun sito** (sre.google, docs di Stripe, nngroup, ibm.com, ecc. non si
  risolvevano da questa sessione). Con `curl` ho letto **solo la guida Stripe «Build a marketplace»**, intera.
  **Tutto il resto viene da riassunti di ricerca web**, non dalle pagine intere: le frasi tra virgolette sono
  quelle riportate dalla ricerca.
- Il capitolo 4 del libro SRE: non ho verificato la frase sul «non scegliere l'obiettivo dalla prestazione
  attuale». Il ragionamento sul budget d'errore viene da un whitepaper Google riassunto.
- Gartner: ho visto solo l'abstract. Amazon: nessun documento ufficiale, solo consulenti e stampa.
- Nessun contratto di partner reale è stato letto. Non so cosa c'è oggi scritto con scattiDG né se c'è un accordo
  firmato: è il primo buco da chiudere (carburante per partner-management).
- Diritto italiano: ho visto riassunti e commenti, **non i testi ufficiali** su Normattiva né una consulenza.
  La sentenza della Corte costituzionale 75/2026 (art. 9, comma 3, L. 192/1998) l'ho vista citata ma non so
  l'esito. Il diritto d'autore italiano sulle foto non è stato studiato.
- Nessun dato di Pane Quotidiano o di consegne reali: oggi consegne = 0 ordini consegnati, quindi le soglie
  sono solo di metodo.

## Fonti
Legenda: LETTA DAVVERO = pagina scaricata con curl e letta. "Solo risultati di ricerca" = ne ho visto il riassunto nei risultati del motore, non la pagina. Sono 21 voci e solo la n. 1 (Stripe) è letta davvero.
1. Stripe, guida marketplace: https://docs.stripe.com/connect/marketplace (LETTA DAVVERO con curl, 28/11/2026)
2. Google SRE book, cap. 4 Service Level Objectives: https://sre.google/sre-book/service-level-objectives (solo risultati di ricerca, non letta)
3. Google SRE workbook, Implementing SLOs: https://sre.google/workbook/implementing-slos/ (solo risultati di ricerca, non letta)
4. Google, whitepaper SRE e IT operations: https://services.google.com/fh/files/misc/sre-it-operations-whitepaper.pdf (solo risultati di ricerca, non letta)
5. Gartner, abstract: https://www.gartner.com/en/documents/7114530 (solo abstract nei risultati di ricerca, non letta)
6. IBM, SLA metrics: https://www.ibm.com/think/topics/sla-metrics (solo risultati di ricerca, non letta)
7. CIO.com, outsourcing SLA negotiation tips: https://www.cio.com/article/274740/outsourcing-sla-negotiation-tips.html (solo risultati di ricerca, non letta)
8. Mitratech, vendor performance e SLA: https://mitratech.com/resource-hub/blog/vendor-performance-sla-management/ (solo risultati di ricerca, non letta)
9. Wikipedia, Kraljic matrix: https://en.wikipedia.org/wiki/Kraljic_matrix (solo risultati di ricerca, non letta)
10. Wikipedia, Vested outsourcing: https://en.wikipedia.org/wiki/Vested_outsourcing; SupplyChainBrain: https://www.supplychainbrain.com/technology/sc-finance-revenue-management/blog/15873177/the-vested-approach-a-better-way-to-outsource
11. SPS Commerce, supplier scorecard: https://www.spscommerce.com/blog/how-to-build-an-effective-supplier-scorecard/ (solo risultati di ricerca, non letta)
12. Lapasar, supplier scorecards: https://lapasar.com/procurement/supplier-scorecards (solo risultati di ricerca, non letta)
13. ERPNext, supplier scorecard: https://docs.frappe.io/erpnext/supplier-scorecard (solo risultati di ricerca, non letta)
14. Glovo, pagine aiuto 3PL e comunicato corriere: https://about.glovoapp.com/press/glovo-sets-new-social-rights-standard (solo risultati di ricerca, non letta)
15. Just Eat Takeaway, logistics network: https://newsroom.justeattakeaway.com/en-WW/249514-successfully-scaling-on-demand-delivery-through-our-logistics-network/ (solo risultati di ricerca, non letta)
16. Stuart, outsourcing delivery: https://blog.stuart.com/en/last-mile-delivery/food-delivery-pros-cons-outsourcing; The Grocer: https://thegrocer.co.uk/analysis-and-features/are-delivery-apps-harming-both-riders-and-retailers/690012.article (solo risultati di ricerca, non letta)
17. CNBC, Amazon Mentor app: https://www.cnbc.com/2021/02/12/amazon-mentor-app-tracks-and-disciplines-delivery-drivers.html (solo risultati di ricerca, non letta)
18. Guide KPI consegne (nShift, Locus, Routific): https://nshift.com/blog/delivery-kpis, https://www.routific.com/blog/last-mile-delivery-metrics (solo risultati di ricerca, non letta)
19. Contratti fotografici (solo risultati di ricerca, non letta):
    - https://www.ppa.com/articles/updated-protect-your-photography-business-with-ppas-contract-templates
    - https://legalzoom.com/articles/14-things-to-include-in-your-photography-contract
    - https://www.sprintlaw.co.uk/articles/photography-contract-key-clauses-templates-and-legal-tips
20. Agenzie white label: https://www.prosemedia.com/blog/white-label-agency-process-qa-slas, https://www.dashclicks.com/blog/how-to-audit-white-label-seo-partner-work-without-micromanaging (solo risultati di ricerca, non letta)
21. Diritto italiano:
    - L. 192/1998: https://www.bosettiegatti.eu/INFO/norme/statali/1998_0192.htm
    - https://www.diritto.it/appalto-di-servizi-illecito-se-mancano-autonomia-e-risultato/
    - https://www.ipsoa.it/documents/quotidiano/2022/09/21/appalti-condotte-illecite-congruita-sanzioni
    (solo risultati di ricerca, non letta)
