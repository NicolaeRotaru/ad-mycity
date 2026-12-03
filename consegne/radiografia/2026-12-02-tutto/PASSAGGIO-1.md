---
tipo: passaggio di regia
data: 2026-12-03 00:15
da: session_01R8112LAjG5haaZNvdizDgE
radiografia: consegne/radiografia/2026-12-02-tutto
---

# Passaggio 1: dalla regia dell'onda 1 alla regia dell'onda 2

**In parole semplici.** L'onda di prova è finita e ha passato la soglia. La regia che l'ha seguita era vicina al
limite di 250 mila token, quindi passa la mano. La regia nuova parte solo se Nicola dice «via la seconda».
**Cosa cambia per te.** Niente da rifare: i referti, i doppioni e i conti dell'onda 1 sono già sul ramo.
**Cosa devi fare.** Leggi questo foglio e poi `REGIA.md`, nella stessa cartella. Poi apri l'onda 2.
**Cosa non ho verificato.** Il preventivo dell'onda 2 corretto con le misure dell'onda 1 è un conto a mano, non del programma.

## Come aprire la regia nuova (lo fa l'AD)
`create_session` con `source_url` = ad-mycity, `outcome_branch` = `radiografia-tutto-2026-12-02`,
`effort: "xhigh"`, `permission_mode: "auto"`. Il prompt è una riga sola, quella di F1 della skill, con un'aggiunta:
la regista legge prima questo foglio e poi `REGIA.md`.

## I primi passi della regia nuova
1. `get_session` senza id: quota `allowed` e niente overage, altrimenti ci si ferma. Scrivi il tuo id in `REGIA.md`.
2. `node cervello/collega-marketplace.mjs` (la copia del sito non è nel contenitore), poi
   `export MARKETPLACE_REPO=$PWD/marketplace`. Il commit del sito deve restare `81ae0ca93700328c5b55df471ea677f696b240ab`.
3. La partenza dell'onda 2 è lo SHA dell'ultimo commit che ha toccato `trovati.txt`:
   `git log -1 --format=%H -- consegne/radiografia/2026-12-02-tutto/trovati.txt`.
4. Apri S04, S04b, S05, S06, S06b e S07 senza ultracode, come dice F1 della skill. Per esempio S04 ha il ramo
   `radiografia-tutto-2026-12-02-s04`. Aggiungi id, ramo, onda 2, partenza e ora d'apertura in `sessioni.json`.
5. Sorveglianza muta, con `--battito 7000` perché il comando in sottofondo si ferma a due ore:
   `node cervello/radiografia-sessioni.mjs sorveglia --cartella consegne/radiografia/2026-12-02-tutto --onda 2 --attendi --battito 7000`.
   Il programma rilegge `rossi-noti.txt` a ogni giro: aggiungere lì un segnale già visto lo zittisce.
6. La validazione di un referto vuole il file come primo argomento:
   `valida-referto <file> --cartella <C>` e `guardia-ramo origin/<ramo> <SNN> --cartella <C>`.

## Il preventivo dell'onda 2, corretto con l'onda 1
- Preventivo del programma: 229 $ in tutto, di cui 151,5 $ per le sei sessioni (minimo 121 $, massimo 303 $).
- Le cercatrici dell'onda 1 sono costate 1,66 volte la stima: 62,96 $ contro 38 $.
- Con lo stesso rapporto, le sei sessioni costerebbero circa 250 $. La regia dell'onda 1 è costata 4,67 $,
  molto meno del 51% messo nel preventivo. L'onda 2 starebbe quindi intorno ai 265 $.
- A 30,5 $ per punto sono circa 9 punti della settimana: serve la percentuale letta in app da Nicola (regola ㉗).

## Le cose aperte che passano di mano
- Tre domande per Nicola stanno nei referti.
  - Sul rimborso in contanti ha ragione il fatto firmato o il codice?
  - Chi emette il documento per le spese di consegna?
  - Il canone da 50 euro al mese della sola vetrina vale ancora per qualcuno?
- Tre cose per il controllore finale.
  - Decidere se il grave di S02 va riservato.
  - La falla di S01 ha i dettagli solo nella chat di S01. Gli eventi sono scritti in `REGIA.md`.
  - Le prove di S03 stanno nel suo contenitore. Il referto ha comando ed esito di ognuna.
- S01, S02 e S03 non sono archiviate: si archiviano dopo il controllore finale.
