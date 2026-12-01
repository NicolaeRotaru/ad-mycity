---
tipo: mappa
data: 2026-12-01 21:24
fonte: AD digitale, su domanda di Nicola in chat il 2026-12-01
---

# Cosa fa l'AD, cosa è già un flusso n8n e cosa non può diventarlo

> **In due righe.** Questa pagina serve a sapere dove sono finiti i lavori che faceva il server dell'AD, e le analisi di mercato.
> Il mercato di MyCity è fermo al 16/11 nella memoria; l'analisi di ogni singola attività è già un flusso n8n acceso.

## In parole semplici

Fino al 21/11 un server faceva girare l'AD a orari fissi: il giro dei numeri, il radar del web, il piano del mattino.
Il 24/11 hai deciso di non riaccenderlo più. I lavori a regole fisse passano a n8n.
I lavori che chiedono di ragionare li fa l'AD sul piano Max, chiamato da n8n con «Chiedi all'AD».
Questa pagina dice, lavoro per lavoro, dove è finito.

## Cosa cambia per te

Le analisi di mercato sono in due posti diversi.
Quelle su MyCity tutta (concorrenti, eventi, bandi, buchi di mercato) stanno ancora nella memoria dell'AD.
Sono ferme: l'ultimo aggiornamento è del 16/11, perché le scriveva il server.
Quelle su ogni singola attività sono diventate un flusso n8n, e finiscono sul sito nella pagina «Analisi di mercato» del cliente.

## Cosa devi fare

Due scelte tue, nessuna urgente.
Prima: accendere i quattro controlli pronti dal 25/11 (sentinella dei dati, sito che risponde, radar, numeri del mattino e della sera).
Seconda: dire se il radar deve anche riscrivere la memoria di mercato, oltre a mandarti i titoli su Telegram.

## Cosa non ho verificato

Da questa sessione non ho la chiave di n8n: gli stati «acceso» e «spento» vengono dalla memoria, l'ultima volta scritta il 27-28/11.
Il documento «Piano n8n e AD» del 24/11 da qui non si apre: questa mappa l'ho rifatta dalla memoria e dal repository dei flussi.

---

## 1 · Dove sono le analisi di mercato

| Cosa | Dove sta | Ultimo aggiornamento | Chi la aggiorna |
| --- | --- | --- | --- |
| Concorrenti di MyCity (Glovo, CompraPiacenza, supermercati, Cortilia) | memoria dell'AD, cartella Intelligence (vale per le cinque righe sotto) | 16/11 01:30 | nessuno: lo faceva il server |
| Eventi e picchi di domanda a Piacenza | stessa cartella | 16/11 01:30 | nessuno |
| Buchi di mercato (categorie e zone scoperte) | stessa cartella | 10/10 | nessuno |
| Leve esterne (bandi, enti, associazioni) | stessa cartella | 1/9 | nessuno |
| Reputazione (cosa si dice di MyCity) | stessa cartella | 1/9 | nessuno |
| Mercato, numeri, contesto, bandi, casi studio, mappa delle botteghe | le tue note nel vault, cartella Mercato | giugno 2026 | tu |
| Studi una tantum (radar di Piacenza, perlustrazioni, orari dei negozi, Callegari) | consegne dell'AD | giugno-novembre | nessuno: sono fotografie |
| Analisi di mercato di ogni attività (concorrenti a meno di 400 metri dal locale, meteo, eventi, bandi, piano dei 30 giorni) | database del sito, pagina «Analisi di mercato» del cliente | a ogni attività nuova | flusso n8n «Nuovo cliente da MyCity», acceso |
| Mappa delle attività da visitare entro 5 km | tabella n8n e mappa dei venditori sul sito | ogni lunedì 7:10 | flusso n8n «Attività da visitare», acceso dal 28/11 |

Un esempio. Se oggi apri la scheda «Mercato» del Pannello, i concorrenti che vedi sono quelli del 16/11.
Se invece si iscrive un bar nuovo, in pochi minuti la sua pagina «Analisi di mercato» ha i concorrenti di quella via.

## 2 · I lavori del vecchio server, uno per uno

| Lavoro dell'AD | Quando girava | Dove è andato | Stato |
| --- | --- | --- | --- |
| Il giro: numeri e allarmi | ogni 2 ore, 6-22 | flusso «Analisi del marketplace», alle 8:10 | pronto, spento |
| Il giro: proposte e decisioni | ogni 2 ore | resta all'AD: chiede di ragionare | si fa quando apri una sessione |
| La sentinella di ordini, pagamenti, carrelli | in continuo | flusso «Sentinella dei dati», ogni 15 minuti | pronto, spento |
| Il controllo che il sito risponde | ogni giorno | flusso «Sito che risponde», ogni 5 minuti | pronto, spento |
| Il radar del web | 6:30 | flusso «Radar del web», 6:30 | pronto, spento; manda solo i titoli su Telegram, non riscrive la memoria |
| Piano del mattino e report della sera | 6:00 e 18:00 | flusso «Numeri del mattino e della sera»: numeri dal codice, testo dall'AD | pronto, spento |
| Punto di mezzogiorno | 12:00 | nessuno | non rifatto |
| Review e retrospettiva del venerdì | venerdì 15:00 | nessuno | non rifatto: chiede di ragionare, si può far partire da n8n con «Chiedi all'AD» |
| Le azioni approvate nel Pannello | a ogni «ok» | flusso «Mani del Pannello» | pronto, non caricato: aspetta il segreto |
| La salute di n8n | ogni giorno | flusso «Salute di n8n», dentro il messaggio delle 8:10 | pronto, spento |
| I controlli del server stesso (worker, motore, lavori orfani, allineamento) | in continuo | nessuno | non servono più: il server è spento |
| La scrittura con l'IA dentro i flussi (testi, ricerche, commenti) | a richiesta | «Chiedi all'AD», sul piano Max | acceso dal 25/11 |

## 3 · Cosa non può diventare un flusso

- **Ragionare su tutta l'azienda:** strategia, priorità, cosa costruire. Serve una sessione con la memoria intera.
- **Toccare il codice:** radiografie, riparazioni, collaudi, richieste di unione. Servono i repository e molti passi.
- **Ricerche lunghe che riscrivono più file:** «Chiedi all'AD» riceve al massimo 64 KB, non ha i repository e apre solo n8n.
- **Le cose che restano umane:** il primo contatto con un negozio (lo vieta la legge sulla privacy), le firme, i soldi, le relazioni.
- **Le persone vere:** fotografo, videomaker, fattorino, commercialista. L'AD prepara il loro lavoro, non lo sostituisce.

La regola che separa: un lavoro che segue sempre le stesse regole va in n8n, a 0 token.
Un lavoro che chiede di scegliere va all'AD: n8n lo può far partire, ma lo fa l'AD.

## 4 · L'anello che manca

La memoria di mercato non la riscrive più nessuno.
Il radar del web, anche acceso, porta i titoli su Telegram e poi li perde.
La proposta: una volta a settimana il radar passa all'AD le novità sui concorrenti, e salva la sua sintesi dove la legge il Pannello.
Costo: una corsa di «Chiedi all'AD» a settimana, su 40 al giorno disponibili. Colore giallo: è una modifica della macchina.

---

## Dettagli tecnici

- Memoria di mercato: `MyCity-Vault/90-Memoria-AI/Intelligence/` (radar-concorrenti.md, eventi-picchi.md, buchi-mercato.md, leve-uscita.md, reputazione.md); note di Nicola in `MyCity-Vault/02-Mercato/`; studi in `consegne/intelligence/` e `consegne/strategia/`.
- Chi la scriveva: `cervello/monitora.md` con le fonti `cervello/radar-fonti.json`, timer `cervello/vps/mycity-monitora.timer` (6:30).
- Timer del vecchio server: `cervello/vps/*.timer` (giro, monitora, ritmo mattino/mezzogiorno/sera/settimana, salute, sentinella, sentinella-dati, sentinella-motore, verifica, watch-main).
- Flussi n8n (repository N8N, `flussi/`): 17 analisi del marketplace, 21 sentinella dei dati, 22 sito che risponde, 23 mani del Pannello, 24 radar del web (`24-radar-web/codice/fonti.json`, solo Telegram), 25 numeri del mattino e della sera, 98 salute di n8n, 90 Chiedi all'AD, 26 nuovo cliente da MyCity con il rapporto dell'imprenditore, 16 attività da visitare.
- Pagina «Analisi di mercato» standard per ogni cliente: mycity#380, fatti `agenzia.analisi-standard` e `agenzia.social-standard`.
- Stato dei flussi: `LAVORO-APERTO.md` (voce del 27/11 01:46 e del 25/11 14:10), `MAPPA-AZIENDA.md` del 25/11.
- Documento del 24/11 non leggibile da qui: https://claude.ai/artifact/AAKeTdJsE3btJydWfKUdxj
