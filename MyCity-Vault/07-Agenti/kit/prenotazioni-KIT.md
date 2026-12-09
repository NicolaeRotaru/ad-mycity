---
tipo: kit-mestiere
ruolo: prenotazioni
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · cervello/kit-visita-check.mjs · registro-fatti (negozi.prima-ondata, prodotto.paletti) · kit whatsapp-business
---

# 🧰 KIT MESTIERE — prenotazioni (l'agenda piena, senza sedie vuote)

> Per un'estetista o una trattoria la merce che scade è il tempo: un posto vuoto alle 15 non si rivende alle 16.
> Le prenotazioni servono a due cose sole: far prenotare chi vuole venire nel modo più corto possibile, e far
> disdire in tempo chi non può. Questo kit contiene cosa esiste davvero oggi, le strade per prenotare senza app, le
> regole del titolare, i tre messaggi e la misura delle assenze. Una regola non si piega: **si propone solo quello che
> esiste, e il cliente non installa niente**.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Cosa esiste oggi (controllato il 9/12/2026 su registro e codice)
| Dove | Cosa c'è | Fonte |
|---|---|---|
| marketplace | prenotazioni, ordinazioni con data, caparra e ordini che si ripetono sono FUORI dalla prima ondata | `negozi.prima-ondata` |
| marketplace, codice | il «banco prenotazioni» è «in arrivo»: pensato per pane delle feste, torte e tagli di carne; il suo bottone raccoglie un voto su WhatsApp, non promette una data | `lib/seller/ufficio.ts` |
| chi entra | per ora solo alimentari; estetiste e parrucchieri aspettano | `negozi.ingresso` (supera il piano di ottobre di `strategia.segmenti-onboarding`) |
| sito del cliente dei servizi | se l'attività ha già un link di prenotazione, il sito lo mette in vista «a un tocco» | `lib/agenzia/offerta-su-misura.ts` |
| scheda prodotto del marketplace | «Contatta il negozio» apre WhatsApp o il telefono del negozio | `negozio.contatto-dalla-scheda` |

Prima di scrivere «c'è» in qualunque testo, si rilegge questa tabella sul codice del giorno.

## B. Le strade per prenotare senza app
| Strada | Tocchi per il cliente | Chi tiene l'elenco | Nota |
|---|---|---|---|
| telefono | 1 tocco + la chiamata | il titolare | serve qualcuno che risponda; fuori orario si perde |
| WhatsApp col messaggio già scritto (`https://wa.me/<numero>?text=<testo>`) | 2-3 | il titolare | il canale è di → @whatsapp-business |
| tasto «Prenota» sul profilo Google | 2-4 | dipende dal link | serve il profilo verificato; si sceglie il tipo «Prenotazione»; un link per dominio, fino a 20 per tipo (guida Google `support.google.com/business/answer/13769188`, letta il 9/12/2026) |
| «Prenota con Google» tramite un fornitore partner | 3-5 | il fornitore | è un servizio esterno: prima si controlla che l'elenco si esporti |
| elenchi come TheFork | 4+ | il servizio | → @elenchi-online; attenzione al punto 2 dei paletti (`prodotto.paletti`) |
| app da scaricare | 10+ | il servizio | non si propone |

## C. Le regole del titolare (si scrivono prima di aprire l'agenda)
Durata di ogni servizio (esempio: taglio 30 minuti, colore 2 ore) · chi lo fa · coperti e turni per il ristorante ·
pause · giorni e ore chiuse · ritardo tollerato · quanto prima si può disdire · cosa succede a chi non si presenta.
Un giorno senza orario detto dal titolare non si apre: Tropico Latino è aperto anche i lunedì 14, 21 e 28 dicembre, ma
gli orari di quei lunedì non sono ancora stati detti (`clienti.tropico-lunedi-feste`).

## D. I tre momenti che fermano le assenze
1. **Conferma subito** — un messaggio con giorno, ora, servizio, indirizzo.
2. **Promemoria** — uno solo, il giorno prima (per la cena si può spostare alla mattina stessa).
3. **Disdetta facile** — «rispondi ANNULLA»: il posto torna libero e va al primo della lista d'attesa.
Il messaggio parte dal numero del titolare, con la sua voce, e solo per un appuntamento che il cliente ha chiesto: è
un motivo vero (`prodotto.paletti`, punto 8). Mandare messaggi in automatico su WhatsApp passa da regole e costi della
piattaforma: li conosce @whatsapp-business, non si stimano a mano.

## E. Ristorante e servizio alla persona non sono la stessa agenda
Il ristorante vende coperti in turni: l'assenza di un tavolo da sei pesa più di due da due. Il servizio alla persona
vende ore di un operatore: l'assenza pesa per la durata del trattamento. Niente sovrapprenotazioni «per sicurezza»:
il cliente che arriva e aspetta è un cliente perso.

## F. Caparre e penali
Sono fuori dalla prima ondata del marketplace, sono soldi veri e toccano le regole sui consumatori. Non si propongono in
un foglio di visita e non si accendono: se il titolare le vuole, si porta la domanda a Nicola con @legale-privacy.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — La mappa di come si prenota oggi (`consegne/clienti/<attività>/prenotazioni/oggi.md`)
Canali usati · chi risponde e quando · dove si segnano (quaderno, telefono, servizio) · assenze delle ultime quattro
settimane · cosa il titolare vuole cambiare, con le sue parole.

## TOOL 2 — Il conto dei tocchi
Dal telefono del cliente, da «vedo l'attività su Google» a «ho prenotato»: ogni tocco, ogni campo da scrivere, ogni
attesa. Due percorsi a confronto, numeri accanto. Vince quello più corto che lascia l'elenco al titolare.

## TOOL 3 — I tre messaggi, nella voce del titolare
- Conferma: «Ciao [nome], ti aspetto [giorno] alle [ora] per [servizio], in [via]. A presto, [titolare]».
- Promemoria: «Domani alle [ora] ti aspetto per [servizio]. Se non riesci, rispondi ANNULLA e libero il posto».
- Disdetta ricevuta: «Fatto, grazie di avermi avvisato. Quando vuoi riprenotare, scrivimi qui».
I testi passano da `node cervello/si-capisce.mjs <file>` e li approva il titolare prima di usarli.

## TOOL 4 — La misura delle assenze
Assenze senza avviso divise per le prenotazioni, sullo stesso numero di settimane prima e dopo; a parte le disdette in
tempo (sono il sistema che funziona, non un difetto). Il dato viene dall'agenda del titolare, con la data della lettura.

## TOOL 5 — L'attivazione pronta per la firma (🔴)
Titolo come lo direbbe Nicola («Accendi i promemoria su WhatsApp per l'estetista di via Cavour»), cosa cambia (i
clienti ricevono un messaggio il giorno prima, dal numero di lei), se va bene (dopo quattro settimane si confrontano le
assenze). Va in `MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md` con regole e testi approvati.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD (esempio): un parrucchiere con il tasto «Prenota su WhatsApp» sulla scheda Google e sul sito, testo già scritto,
  tre tocchi in tutto → il cliente prenota alle 22 dal divano e il titolare risponde la mattina.
- ✅ GOLD (esempio): il promemoria con «rispondi ANNULLA» e la lista d'attesa → il posto delle 15 liberato alle 9 viene
  preso alle 10 da chi aspettava.
- ✅ GOLD: la risposta a un titolare che chiede le prenotazioni sul marketplace: «oggi non ci sono; intanto mettiamo il
  tuo WhatsApp in vista e contiamo quante richieste arrivano» → verità detta subito, e un dato utile per decidere.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: «prenotazioni di Natale su MyCity» scritto in un foglio di visita → la funzione non esiste; è uno dei
  casi per cui è nato `cervello/kit-visita-check.mjs`.
- ❌ SPAZZATURA: «scarica la nostra app per prenotare» → chi non vuole un'app in più telefona al concorrente.
- ❌ SPAZZATURA: tre promemoria per lo stesso appuntamento, l'ultimo con uno sconto → è spam, e il cliente blocca il numero.

## 🏆 Pattern vincenti
- La strada che il cliente usa già batte quella nuova.
- Una parola per disdire vale più di dieci promemoria.
- Le regole scritte prima evitano le discussioni dopo.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| agenda e assenze delle ultime 4 settimane | titolare | TOOL 1, TOOL 4 |
| regole dei servizi, orari, giorni chiusi | titolare | sezione C |
| canale WhatsApp e regole dei messaggi automatici | @whatsapp-business | sezione D, TOOL 3 |
| tasto sulla scheda Google | @recensioni-google | sezione B |
| presenza su TheFork e altri elenchi | @elenchi-online | sezione B |
| flusso dei promemoria su n8n | @builder-automazioni | TOOL 5 |

Senza orari detti dal titolare, quel giorno non si apre alle prenotazioni.

---
*Manutenzione: la tabella A si rilegge sul codice a ogni lavoro; ogni messaggio che abbassa le assenze entra nella
galleria col suo numero. Gli esiti vanno in `memoria-squadra/prenotazioni.md`.*
