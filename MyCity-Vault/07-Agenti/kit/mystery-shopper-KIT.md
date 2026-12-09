---
tipo: kit-mestiere
ruolo: mystery-shopper
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · registro-fatti (consegna.*, ritiro.in-negozio, metriche.stella-polare) · kit qa · kit seller-standards
---

# 🧰 KIT MESTIERE — mystery-shopper (l'esperienza vera, scritta senza sconti)

> Quello che MyCity promette sta scritto nel registro; quello che il cliente vive succede alla cassa del sito, al
> telefono, al banco e davanti alla vetrina. Il cliente misterioso misura la distanza fra le due cose, sempre con la
> stessa scheda, e consegna ogni difetto a chi lo ripara. Questo kit contiene le cinque prove, la scala, le prove a
> tavolino, le regole sulle persone e il passaggio dei difetti. Una regola non si piega: **la prova serve a migliorare,
> mai a giudicare in pubblico, e nessuno è riconoscibile**.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Le cinque prove e cosa misurano
| Prova | Promessa che misura | Colore |
|---|---|---|
| ordine sul marketplace | fasce (`consegna.fasce-orarie`), limite dei 60 minuti (`consegna.fascia-fino-a-60-minuti`), prezzo della consegna (`consegna.promessa`), 5 km su strada (`consegna.raggio`), modi di pagare (`pagamenti.al-lancio`) | fino al carrello 🟢 · pagato 🔴 |
| ritiro in negozio | gratis, pagabile al banco (`ritiro.in-negozio`), tempo d'attesa al banco | 🔴 (è un acquisto) |
| telefonata | squilli prima della risposta, durata, risposta giusta su orari e prodotti | 🔴 |
| messaggio WhatsApp | tempo di risposta, dal tasto «Contatta il negozio» (`negozio.contatto-dalla-scheda`) | aprire il tasto 🟢 · scrivere 🔴 |
| vetrina | QR e vetrofania del kit (`logistica.consegne-e-kit`), orari esposti, leggibile a tre metri | dalla strada, senza volti 🟢 |

## B. La scala dei voti (quattro gradini, mai da 1 a 10)
1 = promessa mancata (fascia sbagliata, nessuna risposta) · 2 = mantenuta con fatica (risposta dopo due ore) ·
3 = mantenuta · 4 = superata (risposta in cinque minuti con una foto del prodotto). Ogni gradino ha un esempio scritto
nella scheda, così due persone diverse danno lo stesso voto alla stessa esperienza.

## C. Le regole sulle persone (linee guida ESOMAR sugli studi di mystery shopping, 2005; versione in vigore non riverificata)
- Il titolare sa che il programma esiste e ha detto sì; non sa quando arriva la prova.
- Nessun dipendente è riconoscibile nel report: si scrive «chi ha risposto», mai un nome o una descrizione fisica.
- Non si spreca il tempo del negozio: telefonata entro tre minuti, nessun ordine annullato dopo che è stato preparato.
- Niente registrazioni audio delle persone; foto solo di vetrina, prodotti e schermate, senza volti né targhe.
- Il report va al reparto e al titolare, mai sul web: niente recensioni dopo una prova.

## D. L'ordine vero, e perché è 🔴
Un ordine pagato sposta soldi veri (contanti alla consegna, o carta quando Nicola la accende: `pagamenti.al-lancio`),
fa lavorare il negozio e la consegna, che al lancio fa Nicola (`consegna.promessa`). Tre regole:
1. Si fa solo con budget firmato e sì del titolare, da una persona vera all'indirizzo vero.
2. Chi ordina c'è quando arriva il fattorino: un «cliente assente» annulla l'ordine e rimanda la merce al negozio
   (`consegna.cliente-assente`), e sarebbe un disturbo inventato.
3. L'ordine si segna come prova e @analista lo toglie dai conti: la stella polare conta solo gli euro spostati davvero
   (`metriche.stella-polare`).

## E. I difetti e i loro padroni
| Difetto | Va a |
|---|---|
| cassa, fasce, prezzi della consegna, pagine del sito | @qa |
| il negozio non risponde, tempi lunghi, prodotto che manca | @seller-standards |
| consegna in ritardo o fuori fascia | @operations |
| il cliente resta scontento dopo il problema | @customer-success |
| orari sulla scheda Google diversi da quelli veri | @recensioni-google |

## F. Le prove a tavolino che valgono oro (zero euro, nessuna persona disturbata)
- Alle 17:05, con un negozio aperto, la cassa non propone più la fascia 16:30-18:00 e propone la 18:00-19:30.
- Un negozio con 15 euro di spesa: consegna 3 euro in fascia, 4 la veloce; due negozi con 15 e 6 euro: 5 e 5 (`consegna.promessa`).
- Un indirizzo a più di 5 km di strada dal negozio non si accetta (`consegna.raggio`).
- Scegliendo il ritiro, la consegna costa 0 euro (`ritiro.in-negozio`).
- Il tasto «Contatta il negozio» apre WhatsApp o il telefono, non una chat nel sito (`negozio.contatto-dalla-scheda`).

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — La scheda dell'ordine (`consegne/mystery-shopper/<data>-ordine/scheda.md`)
Ora d'inizio · negozio · carrello (euro per negozio) · fasce proposte e ora · prezzo della consegna mostrato e atteso ·
modi di pagare offerti · avvisi ricevuti e loro ora · consegna: ora d'arrivo e fascia · condizione della merce · voto
1-4 per riga · schermate con l'ora · «ordine di prova: sì/no».

## TOOL 2 — La scheda della telefonata e del messaggio
Ora · squilli · secondi prima della risposta · domanda fissa («siete aperti domenica mattina?», «avete il pane senza
glutine oggi?») · risposta giusta o no rispetto alla scheda del negozio · durata · per WhatsApp: minuti alla prima
risposta. Le domande sono sempre le stesse: così le risposte si confrontano.

## TOOL 3 — La scheda della vetrina
Data e ora · QR presente e funzionante (si inquadra e si apre?) · vetrofania · orari esposti e uguali alla scheda Google ·
leggibile a tre metri · foto della vetrina senza persone.

## TOOL 4 — Il riepilogo del mese e il passaggio dei difetti
Una tabella: prova · voto · difetto · reparto · data del passaggio · riparato sì/no. Il riepilogo che arriva a Nicola
apre coi tre difetti più gravi e passa da `node cervello/si-capisce.mjs <file>`.

## TOOL 5 — La prova sul campo pronta per la firma (🔴)
Titolo come lo direbbe Nicola («Fai un ordine di prova dal forno per venerdì, 12 euro»), cosa cambia (un ordine vero,
pagato, segnato come prova), se va bene (arriva la scheda e i difetti vanno ai reparti). Va in
`MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md` con budget, scheda vuota, chi la fa e il sì del titolare.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD (esempio): la prova a tavolino delle 17:05 con la schermata delle fasce e del prezzo → due promesse del registro
  controllate in tre minuti; se la cassa sbaglia, @qa ha la prova con l'ora.
- ✅ GOLD (esempio): «telefonata 10:12, risposta al quarto squillo dopo 18 secondi, orario della domenica detto giusto,
  voto 3» → misurabile, confrontabile col mese dopo, nessuno esposto.
- ✅ GOLD (esempio): il riepilogo del mese che dice «il QR in vetrina non si apre in 2 negozi su 5» e lo passa al reparto
  con le foto → difetto semplice, padrone chiaro, riparabile in un giorno.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: «la commessa era antipatica, voto 4 su 10» → nessuna misura, una persona descritta, scala da 1 a 10 senza
  esempi: non si ripara niente.
- ❌ SPAZZATURA: l'ordine di prova pagato e non segnato → finisce nei numeri veri e gonfia gli euro spostati.
- ❌ SPAZZATURA: la recensione su Google scritta dopo la prova → giudica in pubblico un cliente di MyCity.

## 🏆 Pattern vincenti
- Le stesse domande, nello stesso ordine, ogni volta.
- La prova a tavolino prima di quella che costa.
- Un difetto passato col suo padrone vale più di dieci difetti elencati.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| budget mensile per gli acquisti veri | Nicola (🔴) | TOOL 5 |
| sì dei titolari al programma di prove | titolari, tramite @customer-success | sezione C |
| test del sito già fatti | @qa | sezione F, per non rifarli |
| dove finiscono i voti dei negozi | @seller-standards | TOOL 4 |
| tempi veri delle consegne | @operations | TOOL 1 |
| come togliere gli ordini di prova dai conti | @analista | sezione D |

Senza budget firmato si fanno solo prove a tavolino: lo si dichiara nel riepilogo del mese.

---
*Manutenzione: la scheda cambia solo a fine mese e solo se cambia un fatto o un difetto si ripete tre volte; ogni
modifica si scrive qui con la data. Gli esiti vanno in `memoria-squadra/mystery-shopper.md`.*
