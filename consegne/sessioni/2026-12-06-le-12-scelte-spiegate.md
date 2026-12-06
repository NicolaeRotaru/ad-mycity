---
tipo: quaderno
data: 2026-12-06 22:26
fonte: AD digitale, session_015BmpnW6t8BrLHEaThP5nBw («Tre abbonamenti invece di uno»)
stato: 12 risposte firmate il 2026-12-06 alle 22:46; aspetta la firma sui limiti e il tetto
---

# Le 12 scelte sul listino nel sito, e la spesa, spiegate a Nicola

> **In breve.** Il testo originale delle 12 scelte stava in un messaggio della sessione del sito che non si apre più.
> Qui c'è la ricostruzione fatta da quattro agenti sul codice e sulla memoria, ognuna ricontrollata da un altro agente.
> Serve alla regista del sito che parte al via di Nicola, al posto di quel messaggio.

## In parole semplici
Oggi il sito conosce solo Base, Business e Premium. Per riscriverlo deve sapere dove va ogni pezzo delle tre fasce
vecchie, adesso che i livelli sono due: Gratis e Abbonamento. Ognuna delle 12 scelte è uno di questi pezzi.
Per tutte e 12 l'AD propone «sì», con quattro attenzioni scritte sotto (scelte 3, 5, 8 e 10).
Un esempio: oggi il Caffè di Piacenza ha un Business da 200 euro al mese. Con la scelta 4 diventa «Abbonamento» da 100 euro, dal 27/12.

## Cosa cambia per te
Quando rispondi, la regista del sito sa cosa scrivere senza tornare a chiederti nulla. Con «ultracode sì» (detto il
06/12 alle 22:03) la spesa probabile sale da circa 150 a circa 300 dollari del limite settimanale.

## Cosa devi fare
Rispondere alle 12 scelte, anche solo con «sì a tutte», oppure coi numeri su cui non sei d'accordo. Poi dare il tetto di
spesa: la proposta è scritta in fondo, nella parte sulla spesa.

## Cosa non ho verificato
Il messaggio originale della sessione del sito (06/12 alle 01:04) non si apre: le scelte sono ricostruite.
Il database non è stato riletto il 06/12: canoni, negozi in demo e quanto ha pagato il Caffè vengono da letture del 2 e del 5/12.
I 300 dollari sono un conto dell'AD (il preventivo raddoppiato per ultracode), non una misura.

## Le 12 scelte
1. **La versione gratis basta per far vedere un negozio sul sito?** Oggi chi si iscrive da solo resta nascosto finché non
   sceglie un abbonamento. Col sì si vede appena Nicola lo approva. Va cambiata anche la regola dell'«assaggio» dell'analisi
   (`analisiPerChiNonHaPagato` in `lib/agenzia/rapporto.ts`), perché il gratis promette l'analisi intera. Proposta: sì.
2. **Sito e analisi: il gratis prende il vecchio Business, l'abbonamento il vecchio Premium?** Gratis: sito fino a 5 pagine,
   analisi una volta al mese con 3 concorrenti vicini più 3 sui social e sul web. Abbonamento: sito fino a 7 pagine, analisi
   ogni settimana con 3 vicini più 5, modifiche quando le chiede. Le pagine in più sono Novità, In città e Domande.
   Ci sono solo se hanno qualcosa di vero da dire (`lib/agenzia/sito-finito/standard.ts`). Va letta insieme alla 6. Proposta: sì.
3. **SDG passa ogni mese per le 30 foto e i 10 video del gratis, o una volta all'iscrizione?** Nicola ha scritto «al mese»,
   non «ogni mese». Proposta: ogni mese. **Attenzione:** il sito prenota oggi una visita sola per preventivo
   (`preventivi_con_codice.visita_il`), con 3 orari al giorno, domenica e feste escluse: circa 72 visite a dicembre, da
   dividere con gli appuntamenti «Solo MyCity». Le visite di ogni mese oggi non le prenota nessuno.
4. **Cosa diventano le righe già nel database?** `business` e `premium` → abbonamento, `base` → gratis; chi non ha righe è
   gratis senza scriverlo. Il vincolo sui tre nomi sta in tre tabelle: `abbonamenti_servizi`, `preventivi_con_codice`
   (`fascia_scelta`) e `ordini_sdg`. Caffè di Piacenza a 100 euro dal canone del 27/12 (card 327 firmata), e la prova
   «PROVA - Raquel Cafè» a 100. Restano da decidere quattro righe vecchie.
   La prima è l'abbonamento fermo di Te La Do Io La Merenda, da 600 euro al mese.
   La seconda è il preventivo di Alla Piazza Koya.
   La terza è l'ordine Premium da 900 euro al mese dell'attività di prova di SDG.
   La quarta è il «Premium incluso» di SDG, scritto nel codice (`lib/agenzia/abbonamento-di-sdg.ts`). Proposta: sì e sì.
5. **Si può disdire anche durante il mese gratis?** Proposta: sì. Il sì si legge «nel mese gratis il preavviso di 30 giorni
   non conta»: va confermato. **Attenzione:** così un negozio può usare un mese di tutto e andarsene senza pagare; il freno
   è la scelta 10. Oggi la disdetta in contanti la segna Nicola col tasto «Ferma l'abbonamento», e il sito non conta i 30 giorni.
6. **Nel gratis ci sono limiti oltre i quattro numeri?** I quattro numeri: una storia al giorno, 15 contenuti, 30 foto e 10
   video al mese. Spariscono i limiti delle fasce vecchie (8, 12 e 20 post al mese, risposta su WhatsApp entro 4 ore, settimane
   in evidenza). Proposta: sì, solo i quattro numeri più sito e analisi della scelta 2.
7. **Il sito conta i limiti o li scrive soltanto?** Proposta: solo scritti. Il sito non conta e non blocca.
   Non è scritto chi guarda il limite: SDG sul posto, l'AD che prepara i contenuti o Nicola. Un contatore vorrebbe dire dati nuovi nel database
   e un preventivo più alto.
8. **Il negozio «Solo MyCity» è nella versione gratis?** È la vetrina gratis col 10% sui prodotti venduti. Nel codice si chiama già `gratis`
   (`lib/agenzia/solo-mycity.ts`). Proposta: sì. **Attenzione, proposta dell'AD in più:** SDG passa solo da chi chiede i
   servizi, non da tutti in automatico. Senza questo freno, con la 3, ogni negozio su MyCity avrebbe una visita al mese.
   Il 2/12 Nicola aveva detto che vetrina e servizi sono due scelte separate («uno non esclude l'altro»).
9. **Chi nasce dal flusso 20 parte dal gratis?** Oggi il link obbliga a una delle tre fasce, e il server rifiuta l'ingresso
   senza abbonamento. Col sì il link si apre sul gratis. Va costruito apposta che i servizi partano anche senza abbonamento:
   oggi partono solo con un abbonamento. Ripara anche il buco della skill `scheda-da-foto`, che manda «Solo MyCity» al
   flusso 20 (Frolla Couture, il 3/12, è passata dalla pagina dell'agente). Il flusso 20 non ha copia in `N8N/flussi`.
   Proposta: sì.
10. **Il mese gratis vale una volta sola, e non all'indietro?** Proposta: sì. Il «non all'indietro» va scritto nel codice
    apposta: oggi il sito tratta Caffè e Raquel Cafè come ancora al primo mese, perché le righe sono `active` col rinnovo
    vuoto. **Attenzione:** il sito conta come «già avuto» anche un abbonamento fermato e mai pagato, quindi Te La Do Io La
    Merenda, se riaperta, perderebbe il mese gratis.
11. **I nomi sono «Gratis» e «Abbonamento»?** Sono quelli delle proposte rifatte il 5/12. Proposta: sì. **Attenzione:** la
    pagina del link mostra già «Gratis» sul riquadro della vetrina su MyCity: il sito deve tenere distinte le due cose.
12. **Nella vetrina di SDG resta un solo abbonamento in vendita?** Oggi tre schede (100, 200, 300 euro, migrazione 999g).
    Col sì resta quella da 100 euro, le altre due archiviate, mai cancellate, con l'«ok migrazioni». Se la scheda che resta
    scende di prezzo parte la notifica «Prezzo abbassato» a chi l'ha nei preferiti (zero il 2/12). Proposta: sì.

## La spesa
- **Cosa compra:** una regista e quattro sessioni («Listino mycity», «Listino SDG», «Listino flussi», «Collaudo listino»),
  circa 10 agenti, 3 giorni. Non compra unione, deploy e migrazioni: restano firme di Nicola.
- **Non è in fattura:** è il consumo delle sessioni a prezzo di listino, che scala dal limite settimanale dell'abbonamento
  Claude. Diventa spesa vera solo con l'uso extra a pagamento, mai risultato in uso nelle letture in bacheca.
- **Il numero:** il preventivo della sessione del sito è circa 150 dollari (fra 110 e 230, 15 milioni di token), quasi
  certamente senza ultracode. A novembre ultracode costava 4,16 dollari a voce contro 2,22: circa il doppio. Conto
  dell'AD: circa 300 dollari, fra 220 e 460. A novembre un punto del limite settimanale valeva circa 30 dollari: 300
  dollari sono circa 10 punti su 100.
- **Come sono andati i preventivi passati:** il 4-5/12 si sono spesi circa 670 dollari, tutto il preventivo, per meno della
  metà del lavoro. A novembre l'onda 2 con ultracode ha speso 1.627 dollari contro 435 detti, anche per le 12 registe.
- **Il tetto:** è una regola che la regista fa rispettare, non un interruttore. Il 4-5/12 otto sessioni su dodici hanno
  passato il loro tetto personale; il tetto della campagna ha retto. Al tetto ci si ferma e il lavoro fatto resta.
- **Perché dopo il 9/12 alle 2:00:** il limite settimanale è in avviso fino ad allora. Se finisce si ferma tutto, anche le
  chat di Nicola. Prezzo dell'attesa: almeno sei giorni senza preventivi dei servizi, e il sito di SDG coi prezzi vecchi.
- **Regola sopra i 100 dollari:** prima del via serve la percentuale del limite che Nicola legge nell'app.
- **Proposta:** tetto 300 dollari, partenza il 9/12 dopo le 2:00.

## Le risposte di Nicola (2026-12-06 22:46)
Sì alle scelte 1, 3, 4, 5, 8, 9, 10 e 11. Tre risposte cambiano il lavoro:
- **Scelta 2:** l'abbonamento vale 10 volte la versione gratis. Non è più «tutto illimitato».
  Il gratis comprende il sito web, i social (30 storie e 15 contenuti al mese), Google e l'analisi di business e di mercato.
- **Scelte 6 e 7:** i limiti li propone l'AD (tabella sotto). Il sito li conta con una funzione nuova.
  SDG carica in MyCity le foto e i video, e la macchina li usa per fare i contenuti con l'AI.
- **Scelta 12:** le tre schede di SDG si archiviano. Al loro posto vanno quattro servizi: Foto e video, Sito web,
  Gestione social, Analisi di mercato. Google sta dentro Gestione social, come nel menu del negozio.

## La proposta dei limiti (da firmare)
Ogni numero vale per un mese. Esempio: il Caffè di Piacenza, con l'abbonamento, riceve due visite di SDG e 300 foto.

| Servizio | Gratis | Abbonamento da 100 euro |
|---|---|---|
| Foto e video di SDG | 1 visita: 30 foto e 10 video | 2 visite: 300 foto e 100 video |
| Storie | 30, una al giorno | 300, fino a 10 al giorno |
| Contenuti: post, caroselli, reel | 15, su Instagram e Facebook | 150, su Instagram, Facebook, TikTok e Google |
| Google | risposte a 10 recensioni, 1 aggiornamento della scheda | risposte a 100 recensioni, 10 aggiornamenti |
| Sito web | fino a 5 pagine, 2 modifiche | fino a 7 pagine, 20 modifiche |
| Analisi | 1 rapporto con 6 concorrenti, 1 domanda | 1 rapporto a settimana con 8 concorrenti, 10 domande |

Dove non c'è il 10 volte, c'è un motivo:
- **Visite di SDG, 2 e non 10.** Una squadra fa circa 70 visite al mese. Il materiale invece cresce 10 volte: in due ore si fanno 150 foto.
- **Pagine del sito, 7 e non 50.** A un negozio non servono. Il 10 volte va sulle modifiche: 20 invece di 2.
- **Concorrenti, 8 e non 60.** Oltre gli 8 l'analisi diventa rumore. Il 10 volte va sulle domande: 10 invece di 1.
- **Contenuti su quattro canali.** 150 contenuti su Instagram soltanto vorrebbero dire 5 post al giorno, che fanno calare la
  visibilità. Divisi su quattro canali sono circa uno al giorno per canale.

Tre conseguenze da sapere:
- **Costo della macchina.** Le immagini costano da 0,017 a 0,045 dollari l'una (misura di `contenuti-premium`). I 450 pezzi
  al mese di un abbonato costano circa 10-20 dollari di immagini. Testi, voci e clip su vast.ai non sono misurati.
- **Fatica del negoziante.** 450 anteprime al mese da approvare sono troppe. Proposta: una sola anteprima a settimana
  su WhatsApp, con il calendario intero da approvare in blocco. Così resta il paletto «nessuna app nuova».
- **Tempo di SDG.** Con una squadra e circa 70 visite al mese ci stanno, per esempio, 30 abbonati e 10 negozi gratis.
  Per 100 abbonati servono circa 200 visite al mese, cioè tre squadre.

## Il lavoro diviso in due, e la spesa aggiornata
La regola del brief dice: una funzione per volta, al massimo due ondate. Le risposte aggiungono una funzione nuova, quindi
il lavoro si divide.
1. **Listino nel sito, dal 9/12 dopo le 2:00.** Due livelli, limiti scritti, quattro servizi di SDG, migrazioni.
   Preventivo della mappa: circa 150 dollari senza ultracode, quindi circa 300 con ultracode. Le risposte aggiungono poco:
   proposta di tetto 350 dollari.
2. **Foto di SDG e contatore, dopo il listino.** SDG carica foto e video per ogni negozio, il sito conta i limiti di ogni mese,
   la macchina legge le foto. Servono un archivio delle foto, i permessi e le pagine per SDG. Non è stimato: prima una mappa
   da circa 20 dollari, poi il preventivo da firmare.
3. **La memoria e le proposte della macchina.** «Tutto illimitato» si riscrive coi numeri firmati: registro dei fatti,
   proposte, scheda della visita, testi social. Parte appena Nicola firma la tabella. Fino ad allora le proposte e la scheda
   della visita dicono ancora «tutto illimitato».

## Prossimo passo
Alla firma di Nicola su tabella e tetto: registrare i numeri nel registro dei fatti, riscrivere i file vivi, aprire la regista
del sito col brief `consegne/sessioni/2026-12-05-listino-gratis-e-abbonamento.md` e questo foglio. La regista «Listino sito
primo» (`session_01R8112KUU5ZpHhYeUujS5BK`) da questa chat risulta non trovata. Ultracode lo accende Nicola dall'app.
