---
data: 2026-12-04 23:13
tipo: passaggio di mano della regia
da: regia prima (session_015BmpnV8SN3vTPeUEWg55Dx), con 392 mila token di storia, oltre il tetto di 250 mila
---

# Passaggio della regia prima

## In parole semplici
Questo foglio dice alla regia nuova a che punto è l'onda 1 dei difetti del sito, così riparte senza rileggere niente.
Le 12 figlie dell'onda 1 sono aperte dalle 22:30; alle 23:13 quasi tutte sono al controllo finale o al referto.
Per esempio: R03 ha 6 voci, 3 riparate, una già a posto sulla base, una scelta di Nicola e una che si chiude con una migrazione.
Il prossimo passo è aprire i collaudatori, appena i referti sono finiti e verdi.

## Cosa cambia per te
Sei la regia seconda: riparti da REGIA.md, sessioni.json, diario-della-sorveglianza.txt e da questo foglio.
Non serve rileggere le trascrizioni delle figlie: giudica dai rami, dai referti e da `sorveglia.sh`.

## Cosa devi fare
- Rilancia la sorveglianza muta: `MARKETPLACE_REPO=<copia del sito> bash cervello/riparazione/sorveglia.sh --attendi consegne/riparazioni/2026-12-04-duecento 1` (in sottofondo). I segnali già gestiti sono in `rossi-noti.txt`.
- Quando un riparatore ha il referto finito, con `guardia-ramo` e `valida-referto` verdi, dallo a un collaudatore (F2 della skill). Sono 4 al massimo: K01-K04, fino a 3 riparatori ciascuno.
- Dopo il collaudo: unione sull'integrazione, `npm run verify`, controllore C01, **giro di correzione subito** (sotto, la lista).

## Cosa non ho verificato
Lo stato finale dei referti: alle 23:13 nessuno era ancora `finita: true` sul ramo. La prova di unione non è ancora misurata.

## Dettagli tecnici
**Spesa alle 23:10** (`usage.cost_usd`, letta con get_session): R01 15,91 · R02 40,01 · R03 21,52 · R04 23,63 · R05 21,57 · R06 12,13 · R07 40,04 · R08 35,86 · R09 21,87 · R10 15,95 · R11 24,86 · R12 21,61 → riparatori **circa 295 $**, regia prima 12,32 $. Oltre il limite di 25 $: **R02, R07, R08**. A tutte e tre detto: solo verify, referto e push, nessun altro giro. Al cambio di circa 30 $ per 1% (stima di una misura sola), l'onda vale circa il 10% della settimana.

**Le figlie, alle 23:13:**
- R01 (15,9 $): verify in corso, 4 revisori interni. R01-002/010 cambiano come la produzione va online: rosso, decide Nicola. Va fatto solo se il percorso dopo la CI è già completo; altrimenti parziale o scelta, con la nota in chiaro.
- R02: guardia verde dopo il ripristino di due prove comuni. R02-002 e R02-004 (grave di soldi, vetrina sponsorizzata) sono in serve_file_altrui: commit 64ecc6a e 9455687 recuperabili. Spesa oltre il limite.
- R03: ha consegnato all'86%. R03-002 rifatta senza toccare le prove comuni. R03-005 scelta di Nicola, R03-006 si chiude con la migrazione 999b.
- R04: consegna **senza revisori interni** (94%). Ha 8 gravi, di cui 4 di soldi (001, 002, 005, 006): il collaudatore li guarda tutti, con le due lenti, senza campione. Ripristino di due prove comuni chiesto (reviews-summary, pagella); voci 010, 011, 016 forse in serve_file_altrui.
- R05, R06, R09, R12: guardia verde, verify o referto in corso.
- R07: ripristino della prova comune r16 pronto ma non spinto; R07-008 in serve_file_altrui. Spesa oltre il limite.
- R08: guardia verde; R08-009 e R08-016 in serve_file_altrui (commit ff9cd06 e 0f56c99). Spesa oltre il limite.
- R10: R10-001 e R10-002 tutte e due fuori dal ramo per prove comuni (diff nel referto, ramo locale di riserva). Il ramo resta alla base con le voci minori.
- R11 (24,86 $): valida-referto rosso su due difetti nuovi senza file o gravità, correzione chiesta. Chiude quasi niente: 001 e 004 parziali, 003 e 005 serve_file_altrui.

**Regola dell'onda data a tutti (23:00):** una voce che fa cadere una prova COMUNE, perché la prova fissa il difetto, esce dal ramo e va in serve_file_altrui con la diff del codice e la riga della prova. Il giro di correzione le prende per prime, con `dividi --base <integrazione> --file-chiavi`, così codice e prova hanno un padrone solo. Elenco atteso: R02-002, R02-004, R07-008, R08-009, R08-016, R10-001, R10-002, R11-005, e forse R04-010/011/016.

**Da dire all'AD alla fermata:** il costo per voce chiusa. R11 ha speso 25 $ per nessuna chiusa. Sopra 12 $ a chiusa lo si dice col numero. #419 sul sito tocca file di R04 e R12: si ricuce all'unione. Le migrazioni partono da 999zq.
