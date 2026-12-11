---
tipo: taste-file
fonte: AD digitale + verdetti di Nicola
stato: seed v1 (principi estratti dal brand; da arricchire coi verdetti REALI di Nicola)
---

# 👅 TASTE FILE DI NICOLA — il metro vero della qualità

> **Perché esiste.** Lo standard astratto ("livello mondiale") è buono, ma il **giudice finale è Nicola**.
> Finché il suo gusto vive solo a voce, ogni correzione va persa e i senior ricominciano a indovinare
> l'asticella. Qui lo **codifichiamo**: i suoi verdetti reali diventano il bersaglio contro cui i senior
> si auto-criticano *prima* di consegnare. Più si riempie, più la **prima bozza** esce già al suo livello.
>
> **Chi lo usa.** Tutti i senior *output-facing* (content, designer, copywriter, crm, pr, vendite, marketing)
> lo leggono nel loop interno. Pesa **molto** dove il giudice è il gusto; **poco** su finanza/analista/security
> (lì il metro è la correttezza dei numeri, non il piacere). Il `@direttore-creativo` ci giudica contro.
> L'elenco a macchina di chi è *output-facing* sta in `cervello/archetipi-senior.json` (dall'11/12/2026): `node cervello/stampo-check.mjs` fa rosso ogni output-facing il cui mansionario non porta a questo file.
>
> **Chi lo aggiorna.** L'**AD**: ogni volta che Nicola approva/boccia/corregge un lavoro, registra qui una
> riga col verdetto e il *perché*. È un log **append-only** (come DECISIONI.md): non riscrivere le righe vecchie.

---

## 📝 Formato di una voce (verdetto reale)
```
AAAA-MM-GG HH:MM · [mestiere] · COSA: <pezzo giudicato> · VERDETTO: ✅sì / ⚠️quasi / ❌no
· PERCHÉ (1 riga): <la ragione del sì/no nelle parole di Nicola> · PRINCIPIO: <regola riusabile> · #tag
```
> Compila SUBITO dopo ogni reazione di Nicola, anche una sola frase ("questo è troppo da scaffale" → è una voce).

---

## ⭐ PRINCIPI DI GUSTO (il distillato — sale man mano che arrivano i verdetti)
> ⚠️ **Questi sono di partenza, estratti dal brand/manuale e dall'esperienza col team marketing — NON
> ancora confermati da verdetti espliciti di Nicola.** Vanno trattati come ipotesi forti e confermati/corretti
> coi suoi sì/no reali. Quando un verdetto reale conferma o ribalta un principio, aggiornalo qui.

1. **Mai "da scaffale".** Contenuto che un competitor qualunque (o Amazon) potrebbe firmare = bocciato.
   Serve l'angolo che solo MyCity-Piacenza può avere. *(dalla domanda-ghigliottina del @direttore-creativo)*
2. **Il volto prima del prodotto.** La persona vera (il bottegaio, la sua storia) batte la foto patinata.
   Autenticità grezza > catalogo. *(dallo [[SWIPE-FILE]], principio 3 e 7)*
3. **Una sola idea per pezzo.** Tre messaggi in uno = nessun messaggio. Single-minded sempre.
4. **Zero finto.** Niente numeri inventati, testimonianze finte, foto-stock anonime. Se non è reale, non esce.
   *(dalle ONESTA-RULES)*
5. **La causa, non lo sconto.** "Salviamo il centro / Piacenza non è in vendita" prima della promo.
   Il nemico chiaro (il magazzino fuori città) è il motore. *(dalla PIATTAFORMA-CREATIVA)*
6. **Alza, non accontentarti.** L'esperienza vera: Nicola fa rifare finché non è *davvero* alto. La prima
   bozza "carina" non basta mai — il senior deve già averla scartata da solo. *(comportamento osservato)*
7. **Concreto e al minuto.** Numeri reali, date con l'ora, una raccomandazione decisa (non 3 opzioni vaghe).
   *(dal CLAUDE.md e dalla RUBRICA-QUALITA)*

---

## 🗂️ LOG DEI VERDETTI (append-only — qui la storia vera del gusto di Nicola)
> Vuoto all'inizio: si riempie dal primo lavoro che Nicola giudica. Ogni riga col formato sopra.
> Più questo log cresce, meno serve spronare i senori: imparano il metro da qui.

<!-- esempio di come apparirà (da rimuovere alla prima voce reale):
2026-06-26 18:30 · [content] · COSA: post "storia bottega Garetti" v1 · VERDETTO: ❌no
· PERCHÉ: "sembra una pubblicità qualunque, non si sente la voce del bottegaio" · PRINCIPIO: apri con una
frase vera detta da lui, non con noi che lo descriviamo · #volti #storia-bottega
-->

2026-12-02 21:42 · [video] · COSA: reel della settimana Premium montati da foto animate · VERDETTO: ⚠️ · PERCHÉ: «Tu stai facendo dei video usando le foto. Non riesci a pubblicare anche dei video? Dei video proprio, dei video creati da AI, non solo foto» · PRINCIPIO: un reel ha movimento vero; la foto animata è un ripiego, non un video · #video #movimento

2026-12-02 22:22 · [content] · COSA: la settimana di contenuti Premium di MyCity e SDG · VERDETTO: ✅ · PERCHÉ: «È veramente molto bello ciò che hai appena fatto, veramente» · PRINCIPIO: foto realistiche, reel con voce e collaudo indipendente sono il pavimento, non il massimo · #premium

2026-12-03 23:30 · [video] · COSA: voce Kokoro dei reel delle settimane 3-4, letta frase per frase (ora stimata dalla riga DECISIONI del 4/12 00:55) · VERDETTO: ❌ · PERCHÉ: «adesso è molto robotica non è "umana"» · PRINCIPIO: la voce si legge di fila come un racconto; la migliore è quella vera del titolare · #video #voce

2026-12-04 00:10 · [video] · COSA: i 4 reel di MyCity rifatti «più umani» · VERDETTO: ⚠️ · PERCHÉ: «Ok hai creato dei video pazzeschi, però revisionati ancora… Non vanno ancora bene i video. Guarda i video virali generati da ai» · PRINCIPIO: il metro è il video virale migliore, non il nostro standard interno; «revisionali» vuol dire confrontali coi migliori · #video #riferimenti

2026-12-04 00:10 · [content] · COSA: campagna «Piacenza resta accesa» rivolta ai cittadini · VERDETTO: ❌ · PERCHÉ: le campagne parlano solo ai titolari (parole riportate nel quaderno di content-social, non testuali) · PRINCIPIO: prima di scrivere si decide chi convincere e a fare cosa · #pubblico

2026-12-04 10:45 · [video] · COSA: suoni e clip dei reel delle settimane 3-4 · VERDETTO: ❌ · PERCHÉ: «le cose che non vanno bene sono gli effettti sonori e che nel video alcune non hanno senso (… tipo il muro che si sposta o cose che appaiono dal nulla etc...)» · PRINCIPIO: suoni registrati veri; ogni clip coerente con la fisica e controllata prima che la veda Nicola · #video #suoni #assurdita

2026-12-04 18:36 · [video] · COSA: reel da sponsorizzare per i titolari, fatto in grafica disegnata (lancio-A-apertura1) · VERDETTO: ⚠️ · PERCHÉ: «Bellissimo il video, però pensavo che fosse animato, così gli altri reel, video realistico, non so come spiegartelo» · PRINCIPIO: «video», se non dice altro, vuol dire immagini vere o realistiche che si muovono; il materiale si chiede prima, con una scelta chiusa e un fotogramma da guardare. Il montaggio (parola e immagine insieme) invece gli è piaciuto e si tiene · #video #materiale

2026-12-04 19:15 · [video] · COSA: voce dell'ultimo reel, poi di nuovo alle 20:00 · VERDETTO: ❌ · PERCHÉ: «si sente ancora che è robotica, una voce morta… non esprime emozioni» e «È robotica la voce, non è possibile renderla più umana e fluida?» · PRINCIPIO: la voce si legge tutta d'un fiato in una presa sola, mai frase per frase · #video #voce

2026-12-05 07:41 · [video] · COSA: voce nuova letta d'un fiato e rifinita con parlato.py · VERDETTO: ✅ · PERCHÉ: «La voce umana nuova è bellissima. Continua, cioè tienila così» · PRINCIPIO: umana è il pavimento; quel «tienila così» non vuol dire «basta così» (vedi la voce delle 19:18) · #video #voce

2026-12-05 19:18 · [video] · COSA: montaggio del reel per i titolari coi tempi sulla voce · VERDETTO: ✅ sul montaggio, ⚠️ su voce e frasi · PERCHÉ: «veramente molto bello… si vede che è ben studiato, mi piace che ci sono i dettagli, che non ci sono errori»; poi la voce «sembra che è anestetizzata» e servono frasi che facciano «davvero voglia di iscriversi» · PRINCIPIO: dettagli e zero errori gli piacciono; la voce deve avere un arco (velocità e tono che cambiano, un punto più alto, niente calo nel finale) e ogni frase deve dare un motivo, una prova o togliere una fatica · #video #voce #frasi

2026-08-03 (ora non registrata) · [scrittura] · COSA: il modo in cui l'AD spiega e scrive a Nicola, su qualsiasi lavoro · VERDETTO: ❌ · PERCHÉ: «il problema è il modo in cui mi spieghi o mi scrivi in generale, non per forza in cui mi scrivi, ma qualsiasi cosa che fai, devi farlo in modo che io non perdo tempo a capire» · PRINCIPIO: il metro non è il testo ma il tempo di Nicola per capire e decidere; vale su ogni cosa che si consegna, non solo sui messaggi · fonte: cervello/scrittura-umana.md, Regola 0 (data «3/8», anno 2026 dedotto dal riferimento AR-485) · #scrittura #tempo-di-nicola

2026-11-04 (ora non registrata) · [macchina] · COSA: pulizia a mano dei lavori doppi in coda, con il freno nel database lasciato spento · VERDETTO: ❌ · PERCHÉ: «non è che stai facendo la cosa sbagliata?» (4/11); undici giorni dopo, 15/11 alle 23:46: «dentro la sezione lavori si sono ricreati doppioni dello stesso lavoro e tu avevi già risolto questa cosa» · PRINCIPIO: «risolto» vuol dire che il difetto non può tornare: pulire il sintomo senza il freno che lo impedisce non è una cura, e dirlo «risolto» è un errore · fonte: DECISIONI.md, righe del 4/11 («Perché: Nicola, 4/11», riga 146-148) e del 15/11 23:54 (riga 634); ora del 4/11 non indicata · #macchina #doppioni #cura-non-sintomo

2026-11-21 03:20 · [macchina] · COSA: proposta dell'AD di riaccendere la macchina contando solo i difetti gravi e bloccanti (82 su 751) · VERDETTO: ❌ · PERCHÉ: «no, devono essere risolti tutti prima di accendere la macchina» · PRINCIPIO: la soglia di «fatto» non si abbassa per comodità: tutti i difetti, minori compresi, prima di accendere; una proposta che allarga il traguardo si porta con il conto di cosa resta fuori · fonte: DECISIONI.md, riga del 21/11 03:25 («verso le 03:20», riga 958) · #macchina #soglia #difetti

2026-11-24 03:50 · [prezzi] · COSA: i tre abbonamenti di SDG (coi prezzi di allora; quelli di oggi stanno in `registro-fatti.json`, voce sdg.abbonamenti) letti dall'AD come nuovo prezzo di MyCity e scritti nel registro e nel preventivo del sito · VERDETTO: ❌ · PERCHÉ: «questa zona di servizi non c'entra niente con mycity, sono servizi offerti da SDG»; poi «Sono di SDG, MyCity cambia» · PRINCIPIO: quando una richiesta tocca SDG e MyCity insieme si chiede subito di chi è ogni pezzo, prima di toccare prezzi e registro · fonte: DECISIONI.md, riga del 24/11 03:50 (riga 1038) · #prezzi #sdg #mycity

2026-11-24 23:40 · [siti] · COSA: modulo di iscrizione dei negozi /sell (7 riquadri, 23 campi) (ora dalla riga DECISIONI del 25/11 00:20: «verso le 23:40») · VERDETTO: ❌ · PERCHÉ: «Questa pagina è troppo lunga, lascia il minimo indispensabile per identificare quella attività facilmente» · PRINCIPIO: un modulo chiede solo ciò che serve per riconoscere l'attività; il resto si chiede dopo, dove il negoziante ha già un motivo per compilarlo · fonte: DECISIONI.md, riga del 25/11 00:20 (riga 1129) · #siti #modulo #meno-campi

2026-11-25 12:57 · [siti] · COSA: la scelta dell'AD di non far approvare un negozio senza i dati di chi firma (nome, cognome, codice fiscale, data di nascita), chiesti subito dopo l'invio e non nel modulo corto · VERDETTO: ✅ · PERCHÉ: «sì, tieni il freno sui dati del titolare» · PRINCIPIO: modulo corto all'ingresso, ma il freno di sicurezza sui dati del titolare resta: la semplicità non toglie i controlli che servono per legge · fonte: DECISIONI.md, riga del 25/11 12:57 (riga 1164) · #siti #titolare #freno

2026-11-25 17:20 · [macchina] · COSA: il lavoro dell'AD su n8n per il business analyst (partito un solo flusso, il 20, alle 16:17) (ora «verso le 17:20» dalla riga DECISIONI) · VERDETTO: ⚠️ · PERCHÉ: «sei passato per il business analist? hai fatto fare a n8n tutto il lavoro che può fare?» · PRINCIPIO: prima di fare a mano, passa dal senior che ha il mestiere e fai fare a n8n tutto ciò che n8n sa fare; la risposta onesta («no») va data insieme al piano per rimediare · fonte: DECISIONI.md, riga del 25/11 (riga 1240) · #macchina #n8n #delega

2026-11-25 17:42 · [numeri] · COSA: il numero WhatsApp di El Tropico Latino nella scheda cliente (due numeri diversi trovati, uno sbagliato nella colonna delle regole delle risposte) · VERDETTO: ❌ · PERCHÉ: «è questo 393312173684» · PRINCIPIO: un dato di contatto non si sceglie fra due candidati: si chiede o si verifica alla fonte, e si corregge ovunque compaia nello stesso lavoro · fonte: DECISIONI.md, riga del 25/11 17:42 (riga 1217) · #numeri #contatti #tropico

2026-11-25 18:30 · [testi-negozi] · COSA: descrizione dei servizi dentro il preventivo al negoziante (ora «verso le 18:30» dalla riga DECISIONI) · VERDETTO: ⚠️ · PERCHÉ: «dentro il preventivo la descrizione dei servizi deve essere corta e con lo stretto necessario che gli interessa» · PRINCIPIO: il testo al negoziante è poche righe e dice solo ciò che interessa a quell'attività; il dettaglio sta in una pagina a parte · fonte: DECISIONI.md, riga del 25/11 18:30 (riga 1277-1279) · #testi-negozi #preventivo #corto

2026-11-26 14:00 · [scrittura] · COSA: messaggi lunghi e pieni di icone scritti a Nicola dall'AD · VERDETTO: ❌ · PERCHÉ: «mi si incrociano gli occhi a capire ogni cosa… non usare le icone, fai un riassunto, sempre in modo semplice, esaustivo, che faccia capire bene le cose» · PRINCIPIO: ogni messaggio apre con un riassunto corto, in parole, senza icone; semplice nella forma ma esaustivo nel contenuto · fonte: cervello/scrittura-umana.md (citazione del 26/11 alle 14:00, riga 266) e DECISIONI.md, riga del 26/11 14:15 (riga 1378) · #scrittura #icone #riassunto

2026-11-26 14:15 · [scrittura] · COSA: il primo messaggio scritto da un'AD nella forma nuova (riassunto, parole, niente icone) · VERDETTO: ✅ · PERCHÉ: «mi piace il modo in cui stai scrivendo adesso, cambia per tutti, metti una regola» · PRINCIPIO: quella forma è il modello: riassunto in apertura, frasi in parole, nessuna icona; vale per tutte le sessioni · fonte: cervello/scrittura-umana.md (riga 267) e DECISIONI.md, riga del 26/11 14:15 (riga 1378) · #scrittura #modello

2026-11-26 14:15 · [prezzi] · COSA: la regola del 24/11 «chi ha l'abbonamento non paga la percentuale» · VERDETTO: ⚠️ · PERCHÉ: «il 10% resta, ma resta solamente sui prodotti venduti tramite il sito, perché c'è la delivery che bisogna pagarla» · PRINCIPIO: la percentuale copre il costo della consegna: resta sui prodotti venduti dal sito anche per chi ha l'abbonamento; sui servizi pagati dal sito resta aperta e va chiesta · fonte: DECISIONI.md, riga del 26/11 14:15 (riga 1377) · #prezzi #commissione #delivery

2026-11-26 15:00 · [content] · COSA: due post di El Tropico Latino tolti da Facebook invece di essere archiviati (21/11, tolti il 26/11) · VERDETTO: ❌ · PERCHÉ: «quando si tratta di eliminare, anche nei social, si archivia, non si elimina mai nulla, perché nulla è davvero nostro, noi stiamo gestendo le cose degli altri» · PRINCIPIO: sui social del cliente si archivia o si nasconde, mai si elimina; uno strumento che sa solo cancellare non si usa · fonte: DECISIONI.md, riga del 26/11 15:00 (riga 1380) e CLAUDE.md, regola base · #content #archivia #social

2026-11-27 02:50 · [macchina] · COSA: i tasti di approvazione dei contenuti in n8n, che obbligavano ad aprire una pagina per confermare (ora «verso le 02:50» dalla riga DECISIONI del 27/11 04:30) · VERDETTO: ❌ · PERCHÉ: «non mi piace che devo sempre aprire questa pagina per confermare, non c'è un altro modo più semplice e veloce?» · PRINCIPIO: ogni approvazione di Nicola è un tocco solo, dentro Telegram, senza aprire altre pagine · fonte: DECISIONI.md, riga del 27/11 04:30 (riga 1545) · #macchina #approvazioni #un-tocco

2026-11-28 15:12 · [content] · COSA: la Gestione social di SDG, il piano Premium disegnato come pagina (ora dalla riga DECISIONI del 28/11 15:45: «in chat alle 15:12») · VERDETTO: ✅ · PERCHÉ: «è stato fatto veramente molto bene e vorrei che venisse usato come base, come standard; poi va personalizzato in base al cliente e in base all'abbonamento» · PRINCIPIO: quando un lavoro piace, diventa lo standard per tutti i clienti: base uguale, personalizzazione su cliente e abbonamento · fonte: DECISIONI.md, riga del 28/11 15:45 (riga 1860) · #content #standard #sdg

2026-11-28 15:30 · [siti] · COSA: il sito di Raquel Café costruito dall'AD, anche nella versione Base (ora «verso le 15:30» dalla riga DECISIONI del 28/11 16:05) · VERDETTO: ❌ · PERCHÉ: «non è bello» e «crea qualcosa che va a spiegare come deve essere strutturato un sito web in base all'abbonamento e seguire quella linea … deve essere bello figo» · PRINCIPIO: il sito si costruisce da uno standard scritto per abbonamento (Base una pagina completa, Business cinque, Premium sette) e deve essere bello anche nel piano più piccolo · fonte: DECISIONI.md, riga del 28/11 16:05 (riga 1889); i due pezzi fra «» sono nel testo della riga · #siti #standard #bello

2026-11-28 15:50 · [numeri] · COSA: l'Analisi di mercato fatta da SDG sul cliente (ora «verso le 15:50» dalla riga DECISIONI del 28/11 16:55) · VERDETTO: ✅ · PERCHÉ: «è molto molto bella e vorrei che venisse usato come standard questo per tutti… questa analisi che si fa sul cliente la si usa per personalizzare il servizio» · PRINCIPIO: l'analisi sul cliente non è un documento a sé: guida la personalizzazione del servizio; forza e debolezze, concorrenti, clienti tipo e numeri con la fonte · fonte: DECISIONI.md, riga del 28/11 16:55 (riga 1865) · #numeri #analisi #standard

2026-11-30 00:38 · [siti] · COSA: pulsante tondo dell'assistenza in basso a destra, montato per ogni utente collegato (cliente, negoziante, fattorino) · VERDETTO: ❌ · PERCHÉ: «Guarda l'icona in basso a destra sopra il menù, toglila, anche dentro il marketplace, nell'account del cliente/consumatore» · PRINCIPIO: niente pulsanti galleggianti che coprono il menù; chi deve scrivere ha già Contatti e Aiuto · fonte: DECISIONI.md, riga del 30/11 00:57 (riga 2012) · #siti #pulsante #pulito

2026-12-02 00:40 · [vendite] · COSA: i punteggi per tipo di negozio con cui si ordinano le attività da visitare (l'AD consigliava bar e ristoranti per primi) · VERDETTO: ❌ · PERCHÉ: «No, teniamo la vecchia regola» · PRINCIPIO: l'ordine delle visite resta con il fresco in testa; un dato nuovo (3 abbonamenti, tutti bar e ristoranti) si porta come informazione, ma non cambia da solo i pesi · fonte: DECISIONI.md, riga del 2/12 00:40 (riga 2172); l'AD stessa nota che va letta come «da confermare se intendeva tornare alla regola intera di prima» · #vendite #priorità #fresco

2026-12-02 14:00 · [vendite] · COSA: il pulsante «Aggiungi attività» della pagina dell'agente, che arrivava a scheda finita (circa un minuto) (ora: richiesta «delle 14:00» dalla riga DECISIONI del 2/12 16:15) · VERDETTO: ⚠️ · PERCHÉ: «quel pulsante deve essere velocissimo, tipo meno di 10 secondi, perché non abbiamo tempo di analizzare» (la riga lo riporta fra «» ma non dice con certezza che siano parole testuali di Nicola) · PRINCIPIO: l'agente in visita non aspetta: il pulsante risponde in pochi secondi con la prima scheda e il lavoro lento si fa dopo · fonte: DECISIONI.md, riga del 2/12 16:15 (riga 2150) · #vendite #velocità #agente

2026-12-05 22:35 · [pannello] · COSA: l'inserimento dei prodotti con l'IA nel pannello del venditore (ora dalla riga DECISIONI del 5/12 22:55) · VERDETTO: ✅ · PERCHÉ: l'IA per i prodotti «così come è stato ben impostato» (frase riportata dall'AD, solo il pezzo fra «» è testuale) · PRINCIPIO: l'inserimento prodotti con l'IA è un'impostazione da tenere; ora va attivato davvero, ma senza pagare un'API IA a consumo · fonte: DECISIONI.md, riga del 5/12 22:55 (riga 2949) · #pannello #prodotti #ia

2026-12-06 01:15 · [content] · COSA: i contenuti della «versione 3» per Tropico Latino (ora della riga DECISIONI del 6/12 01:15, richiesta del 5/12 sera) · VERDETTO: ❌ · PERCHÉ: «però non video, ma contenuti grafica, immagini… oppure video però silenziosi» e «dovevano essere creati per tropico latino» (frammenti riportati dalla riga) · PRINCIPIO: un contenuto si fa per il cliente a cui è destinato, con foto vere + AI, senza audio quando il video non è pronto · fonte: DECISIONI.md, riga del 6/12 01:15 (riga 2954) · #content #tropico #su-misura

2026-12-07 12:40 · [pannello] · COSA: il pannello del venditore che mostrava ancora Base, Business e Premium (Nicola manda la foto) (ora «verso le 12:40» dalla riga DECISIONI) · VERDETTO: ❌ · PERCHÉ: «Cambia il minimo indispensabile, poi il 9 farsi il resto. Togli anche l'obbligo di inserire la partita iva, così il venditore può inscriversi solo con email e password, in modo semplice e veloce, ed è già attivo» · PRINCIPIO: il pannello mostra un abbonamento solo (100 € al mese, primo mese gratis) e il venditore si iscrive con email e password; tutto il resto dopo, non prima · fonte: DECISIONI.md, riga del 7/12 12:40 (riga 3032) · #pannello #iscrizione #minimo

2026-12-08 19:29 · [pannello] · COSA: lo smistamento della chat dell'Ufficio, che ha mandato a finanza la domanda «Come mai c'è un solo dipendente dentro motori di soldi & crescita?» per la parola «soldi» · VERDETTO: ❌ · PERCHÉ: «Correggi lo smistamento con i due modi» · PRINCIPIO: una domanda va a chi sa rispondere in base al senso, non a una parola del nome della stanza; i colleghi si consultano fra loro · fonte: DECISIONI.md, riga del 8/12 19:29 (riga 3123) · #pannello #ufficio #smistamento

2026-12-08 23:50 · [macchina] · COSA: la routine «Chiedi all'AD» usata per i compiti dell'Ufficio (ora «prima delle 23:50» dalla riga DECISIONI e dalla BACHECA) · VERDETTO: ❌ · PERCHÉ: «non riesce ad usare i senior né toccare il database, quando dentro pianificazione → chiedi AD avevo inserito repo mycity e ad-mycity» · PRINCIPIO: un compito dell'Ufficio deve poter usare i senior veri e leggere il database; se la routine non lo permette, si costruisce una routine apposta · fonte: DECISIONI.md, riga del 8/12 23:50 (riga 3126) e BACHECA-SESSIONI.md (riga 32) · #macchina #ufficio #routine

---
*Quando questo file ha ~20 verdetti reali, l'AD lo RIASSUME in alto (aggiorna i Principi) e pota le righe
vecchie ridondanti — resta piccolo e affilato, come i quaderni `memoria-squadra/`.*
