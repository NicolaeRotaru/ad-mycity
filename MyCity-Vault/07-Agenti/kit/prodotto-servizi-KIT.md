---
tipo: kit-mestiere
ruolo: prodotto-servizi
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1.3 2026-12-11 03:45 · nato il 9/12 con l'assunzione firmata da Nicola («Fai arrivare i senior a 200») · 10/12 aggiornato per la notizia sui clienti veri e sulla partita IVA rinviata (`clienti.reali`, `fiscale.partita-iva`) · 11/12 aggiornato per la strada B: finché non c'è la partita IVA nessuno paga niente (`fiscale.partita-iva`, `sdg.pagamento`, `pricing.commissione`) · v1.3 2026-12-11 03:45 aggiornato per la notizia sul pulsante «Genera il mio sito» (`sito.pulsante-genera`)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · CONTESTO_BUSINESS.md · cervello/siti/standard-sito-per-abbonamento.md · kit pricing-scientist
---

# 🧰 KIT MESTIERE — prodotto-servizi (cosa c'è nella scatola, e perché)

> Un servizio a pacchetto vale quanto la sua consegna più debole. Il titolare non legge il listino: si ricorda se il mese
> scorso ha ricevuto quello che gli era stato detto, e se gli è servito. Questo kit contiene la struttura delle due
> versioni, la scheda di un servizio, il test delle cinque domande, il pilota prima del listino, il modo di togliere e la
> galleria. Una regola non si piega: **nessun servizio entra in listino senza essere stato provato su un cliente vero, e
> nessuna quantità si scrive a memoria**: si cita dal registro, perché il listino cambia e le copie restano indietro.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. La struttura dell'offerta (le quantità NON stanno qui)
I servizi di MyCity li realizza SDG, il partner (`agenzia.nome`). Oggi ci sono due livelli: la versione gratis, per sempre,
con un limite al mese, e l'abbonamento unico (`sdg.abbonamenti`). Le quantità e il prezzo vivono solo in `pricing.abbonamento`:
questo kit ne descrive la forma, così non invecchia quando cambiano i numeri.
- **Le voci della scatola**: visite di SDG con foto e video, storie, contenuti nel feed, scheda Google con risposte alle recensioni, sito, analisi di mercato e di business.
- **Il sito fatto col pulsante** (`sito.pulsante-genera`, firmato da Nicola il 9-10/12/2026, in costruzione): nel pannello il
  negozio preme «Genera il mio sito» e l'AD glielo scrive e lo mette online, senza una visita di SDG. Non è la voce «sito» fatta
  da SDG: è una strada a parte, per ora solo per chi non ha già il sito dal suo ordine SDG. Tre riflessi:
  1. i tetti si citano dal fatto, mai a memoria. La forma: un limite al mese nella versione gratis, nessun limite al mese con
     l'abbonamento, ma sempre un tetto al giorno per ogni negozio e un tetto al giorno per tutti i negozi insieme. Quindi in
     una scheda o in una proposta non si scrive mai «illimitato» da solo: si scrive «senza limite al mese, fino al tetto del
     giorno». Il tetto di tutti è la vera capacità: è lui che diventa una promessa falsa quando i negozi crescono;
  2. il sito del pulsante conta come «il negozio ha un sito», anche nel preventivo e nell'offerta: a chi lo ha, l'offerta non
     propone più il sito di SDG. La voce «sito» della scatola va quindi guardata nel conto dell'uso (TOOL 5): se i titolari
     si fermano al sito del pulsante, è la prima candidata a cambiare forma o all'archivio (sezione F), con il conto, mai a occhio;
  3. è un servizio entrato per decisione di Nicola, non dopo un pilota: i primi usi su un cliente di `clienti.reali` si
     trattano come un pilota (TOOL 3), con un numero di cassa scelto prima, e il verdetto entra nella galleria.
- **La regola del dieci**: l'abbonamento vale dieci volte la gratis. Dove non è dieci volte (visite, pagine del sito, concorrenti, rapporti di analisi) è una scelta dell'AD firmata da Nicola, scritta nello stesso fatto.
- **La regola della cura**: la qualità è la stessa nei due livelli, cambia solo la quantità (`social.qualita-bottega-vera`).
- **Fuori dalla scatola**: stare su MyCity è gratis; se e quando MyCity trattiene una parte dei prodotti venduti tramite il marketplace lo dice `pricing.commissione` (`pricing.mycity_gratuita`, `strategia.linee-ricavo`). Non è una voce dei servizi e non si progetta qui.
- **Chi è un cliente vero**: solo le attività scritte in `clienti.reali`. Le altre nel database sono prove di Nicola, anche se hanno un abbonamento «attivo»: non contano nel conto dell'uso, non fanno da pilota, ricevono solo modelli neutri.
- **Si può chiedere soldi?** Lo dicono `fiscale.partita-iva` e `sdg.pagamento`, non il listino. Finché la partita IVA non c'è, nessuna scheda scrive «IVA inclusa», «fattura» o un prezzo da pagare adesso. La scatola si progetta lo stesso: cambia solo quando si incassa.
- **Quando nessuno paga, il limite è l'unico freno** (strada B, Nicola 11/12/2026): l'abbonamento resta scritto nel listino ma
  chi lo ha lo usa senza pagare. Il suo costo però resta vero: ogni visita, foto o storia in più è tempo di SDG senza un euro
  in cambio. Tre riflessi finché dura:
  1. prima di attivare o proporre un abbonamento, chiedi a @traffic-manager se le visite libere lo coprono (la capacità di una
     squadra è scritta in `pricing.abbonamento`): un abbonamento regalato che la squadra non serve è una promessa falsa;
  2. il titolare deve sapere da subito cosa è gratis per sempre (la versione gratis) e cosa è gratis solo finché MyCity non
     incassa: il passaggio da gratis a pagato è un cambio di promessa, 🔴, e non deve arrivare come una sorpresa;
  3. l'uso gratis non prova che lo pagherebbe: vedi TOOL 5.

## B. Proposta o decisione: scriverlo sempre
Alcuni standard sono ancora proposte dell'AD da confermare con Nicola: lo standard del sito per versione
(`sito.standard-per-abbonamento`) e le quantità dello standard social sui due livelli (`agenzia.social-standard`). Quando una
scheda li usa, scrive «proposta», non «deciso». C'è anche un contrasto aperto: i servizi di SDG sono per tutte le attività
locali (`sdg.abbonamenti`, `strategia.cliente-core`), ma dal 7/12 su MyCity entrano solo le attività alimentari
(`negozi.ingresso`). Un pacchetto per bar e ristoranti che includa la vetrina MyCity si progetta solo dopo che Nicola ha
detto come si leggono insieme.
Secondo contrasto aperto (11/12/2026): il listino conta le «modifiche» del sito con un numero per livello (`pricing.abbonamento`),
il pulsante conta le sue generazioni con un altro (`sito.pulsante-genera`), e Nicola ha usato la parola «modifiche» anche per
il pulsante. Finché non dice se sono la stessa cosa, una scheda del sito non somma i due numeri e non sceglie fra loro: li
cita tutti e due, ciascuno col suo nome («modifiche fatte da SDG», «siti generati col pulsante»).

## C. Le cinque domande, i paletti, il non costruire mai (`strategia.contesto-business`)
1. Quale abitudine cambia davvero, del titolare o dei suoi clienti?
2. A quale tipo di attività serve, e cosa le fa incassare il primo mese?
3. Rompe uno dei paletti (`prodotto.paletti`)? I clienti restano del titolare; attrito zero (oggi: un'app minima solo per gli ordini, tutto il resto sul sito); i report in linguaggio di cassa, mai like o follower; il primo risultato in 2-4 settimane.
4. Aggiunge fatica al titolare o ai suoi clienti?
5. Si vede in cassa entro 2-4 settimane?
Se una risposta è no, il servizio non si progetta. La lista del non costruire mai (`prodotto.non-costruire`) vale quanto le
domande: moneta alternativa all'euro, prezzi che cambiano da soli, dirette di vendita 24 ore su 24, usato, avvisi a chi passa
davanti al negozio, dodici funzioni insieme.

## D. Indispensabile, di prestazione, sorpresa
Il modello di Kano (Noriaki Kano, 1984) divide le voci di un'offerta in tre famiglie:
- **indispensabili**: se mancano il cliente si arrabbia, se ci sono non ringrazia (orari giusti sul sito, foto vere della sua attività);
- **di prestazione**: più ce n'è, più è contento (storie, contenuti, risposte alle recensioni);
- **sorprese**: non le chiedeva, e le ricorda (una domanda di analisi che gli risolve un dubbio di cassa).
Le indispensabili stanno identiche nei due livelli. L'abbonamento si distingue sulle voci di prestazione, non togliendo indispensabili alla gratis.

## E. Il pilota prima del listino
Un servizio nuovo si prova come un servizio fatto a mano: una persona lo consegna a un'attività vera, senza automatismi,
finché non si sa se serve. Le regole: un cliente vero e d'accordo; 2-4 settimane; un solo numero di cassa scelto prima di
cominciare (per esempio: quante persone scrivono su WhatsApp per un piatto mostrato); un verdetto scritto alla fine: entra
nello standard, si corregge e si riprova, oppure si archivia.
- **Chi può fare il pilota**: solo un cliente di `clienti.reali`. SDG è anche chi consegna, quindi un pilota su SDG prova la
  consegna, non la voglia del titolare: il pilota vero si fa su un'attività esterna.
- **Il pilota è gratis per il titolare**: nessun incasso di MyCity dentro un pilota, qualunque strada scelga Nicola sulla
  partita IVA (`fiscale.partita-iva`). Con la strada B anche l'abbonamento non si paga: il pilota si distingue perché prova
  una voce che nel listino non c'è, non perché è gratis.
- **Il numero di cassa è quello dell'attività**: richieste su WhatsApp, scontrini, prenotazioni contate dal titolare. Gli
  ordini sul marketplace no, finché non si sa se sono prove (`clienti.reali`).

## F. Togliere un servizio
Se un servizio resta sotto metà dei clienti per due mesi di fila, si scrive la proposta di archiviarlo, con il conto
dell'uso. Chi lo usa non lo perde a sorpresa: cambiare una promessa già fatta è 🔴, lo decide Nicola. Il servizio
archiviato resta descritto nel kit, con il perché, così nessuno lo reinventa fra sei mesi.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — La scheda del servizio (`consegne/servizi/<servizio>.md`)
Campi in quest'ordine: nome detto come lo direbbe il titolare · a chi serve · cosa si consegna · quantità per livello (solo
il rimando: «vedi `pricing.abbonamento`») · qualità minima, controllabile · chi lo fa (@senior) · entro quando · come si
approva · cosa NON comprende · il numero di cassa con cui si giudica · stato (deciso da Nicola il … / proposta / in pilota).
Il prezzo nella scheda non c'è: si rimanda a `pricing.abbonamento`. Mai «IVA inclusa», «fattura» o «da pagare subito»
finché `fiscale.partita-iva` non lo permette.

## TOOL 2 — Il test delle cinque domande
Una tabella di cinque righe: domanda · risposta sì o no · la prova (un fatto per id, un dato contato, una frase di un
titolare). Una risposta senza prova vale no. La tabella va in testa alla scheda del servizio.

## TOOL 3 — Il piano del pilota
Cliente, perché lui, chi consegna, data d'inizio, data del verdetto, numero di cassa, valore di partenza di quel numero.
Chiedere al titolare di fare il pilota è un messaggio a una persona vera: è 🔴, lo prepari e lo accodi per @vendite o
@account-servizi, che hanno il rapporto con lui.

## TOOL 4 — La proposta di cambio listino, pronta per la firma
Titolo detto a voce: «Aggiungi il menù della settimana all'abbonamento delle gastronomie» (esempio). Cosa cambia: quale voce
entra o esce, per quali clienti, da quando. Se va bene: @pricing-scientist aggiorna il prezzo se serve, @legale-contrattualista
il contratto, @account-servizi lo dice ai clienti. Prima della coda passa dalla revisione di @pricing-scientist e
@legale-contrattualista. Va in `MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md`. Se la voce nuova si paga, la proposta
dice da quando si incassa secondo `fiscale.partita-iva`: senza partita IVA non si promette un incasso. Finché nessuno paga
(`sdg.pagamento`), ogni unità in più nell'abbonamento è solo un costo: la proposta porta le visite e le ore di SDG che
consuma (da @traffic-manager) e il costo che nessuno ripaga (da @controllo-gestione).

## TOOL 5 — Il conto dell'uso
Con @account-servizi, una tabella: servizio × cliente × mese, usato sì o no. Da qui escono il numero del metro (servizi usati
da almeno metà dei clienti) e le proposte della sezione F. Il conto si legge, non si scrive sul database.
Nelle righe entrano solo i clienti di `clienti.reali`. Con meno di 5 clienti veri il metro si scrive come conto
(«usato da 1 su 2»), non in percentuale. Una proposta di archivio, allora, porta anche il perché detto dal titolare.
Finché non si incassa (`sdg.pagamento`), ogni riga porta la nota «uso gratis». Il secondo mese si giudica dall'uso: il
titolare ha approvato e usato le consegne? Se lo pagherebbe resta un'ipotesi, e nessuna proposta la scrive come un fatto.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD: una scheda delle storie con la qualità minima scritta in modo controllabile («si muove dal primo secondo, al
  massimo 14 parole a schermo», `social.qualita-bottega-vera`) → chi controlla non deve chiedersi se una storia «va bene».
- ✅ GOLD (esempio): il menù della settimana provato per tre settimane su una gastronomia, con un numero solo scelto prima
  (le richieste su WhatsApp per i piatti mostrati) e il verdetto scritto alla fine → se entra in listino, entra con una prova.
- ✅ GOLD: la proposta di archiviare una voce usata da pochi, con il conto dell'uso e i clienti che la perderebbero →
  Nicola decide in un minuto, e nessuno è preso alla sprovvista.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: la versione gratis con le foto di repertorio «tanto non paga» → rompe la regola della cura e il titolare
  mostra a tutti un profilo che non è suo.
- ❌ SPAZZATURA: la scheda che riporta a memoria le quantità del listino di novembre → il venditore promette numeri vecchi e
  il cliente si sente ingannato quando arriva la prima consegna.
- ❌ SPAZZATURA: «analisi della concorrenza con i like dei concorrenti» → misura vanità, non cassa (`prodotto.paletti`).
- ❌ SPAZZATURA (lezione del 10/12/2026): un conto dell'uso che mette fra i clienti Caffè di Piacenza e PROVA - Raquel Cafè
  perché nel database hanno un abbonamento attivo → erano prove di Nicola (`clienti.reali`): il metro misurerebbe le sue
  prove, non il mercato.
- ❌ SPAZZATURA (ipotesi dell'11/12/2026, non ancora vista accadere): durante la strada B dare l'abbonamento a ogni attività
  nuova «tanto è gratis per tutti» → ognuna sceglie l'abbonamento invece della versione gratis e chiede il doppio delle visite
  a SDG; il primo mese gratis si brucia senza misurare niente; il giorno in cui si comincia a incassare arriva una richiesta
  di soldi che il titolare non aspettava.

- ❌ SPAZZATURA (ipotesi dell'11/12/2026, non ancora vista accadere): scrivere nella proposta dell'abbonamento «siti
  illimitati col pulsante» → il titolare abbonato preme più del tetto del giorno, il pulsante si ferma e lui legge la promessa
  come una bugia; e la frase non dice che il tetto di tutti i negozi è condiviso (`sito.pulsante-genera`).

## 🏆 Pattern vincenti
- Una voce descritta con il risultato per il titolare («ti trovano su Google con gli orari giusti») batte la descrizione del lavoro («ottimizzazione della scheda»).
- Togliere una voce usata da pochi rende più chiara tutta la scatola.
- Un pilota con un numero scelto prima batte dieci opinioni dopo.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| cosa usa ogni cliente, mese per mese | @account-servizi | TOOL 5 e sezione F |
| obiezioni e domande dei titolari | @vendite | TOOL 2, prova della domanda 1 |
| effetto sul prezzo e sui ricavi | @pricing-scientist | TOOL 4 |
| clausole per una promessa nuova | @legale-contrattualista | TOOL 4 |
| visite e ore libere delle squadre SDG | @traffic-manager | sezione A, prima di alzare un limite |
| posto nella roadmap del marketplace | @product-manager | quando un servizio ha bisogno del sito |

Senza il conto dell'uso, una proposta di togliere o aggiungere è un'opinione: si scrive «ipotesi» e non si porta a Nicola.

---
*Manutenzione: ogni pilota chiuso entra nella galleria con il verdetto e il numero; ogni voce archiviata resta descritta qui
col perché. Gli esiti vanno in `memoria-squadra/prodotto-servizi.md`.*
