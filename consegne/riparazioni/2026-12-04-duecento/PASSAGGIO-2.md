---
data: 2026-12-05 00:16
tipo: passaggio di mano della regia
da: regia seconda (session_015BmpnXirNQVgP6NUGb6EMw), a 319 mila token di storia, oltre il tetto di 250 mila
---

# Passaggio della regia seconda

## In parole semplici
Questo foglio dice alla regia terza dove è arrivata l'onda 1 dei difetti del sito.
I 12 riparatori e i 4 collaudatori hanno finito: su 132 voci se ne chiudono 23 dopo l'unione.
L'unione dei 12 rami è fatta e verde nella prova, ma solo nella copia della regia seconda: spingere sul sito le era negato.
Il prossimo passo è rifare l'unione con la ricetta qui sotto, spingerla, lanciare il verify e aprire il controllore C01.

## Cosa cambia per te
Sei la regia terza. Riparti da REGIA.md, sessioni.json, `collaudi/K01-K04.json`, `referti/R01-R12.json` e `decisioni.json` (già scritti in questa cartella).
Non serve rileggere niente delle figlie: sono tutte finite. I collaudatori sono archiviati, i riparatori no (si archiviano dopo l'unione).

## Cosa devi fare
1. Rifai l'unione sul sito (ricetta sotto) e controlla che l'albero esca uguale: `git rev-parse HEAD^{tree}` = `26fa4870733d92ee31d8ef52d91299616533ffc1`.
2. Spingi il ramo `claude/epic-cori-yoitk2-duecento` sul sito, poi `npm run verify` sull'albero unito.
3. Apri il controllore C01 (F3 punto 3 della skill), limite 20 $.
4. Il giro di correzione e l'onda 2 partono solo col via dell'AD: il costo per chiusa misurato è 19 $, sopra i 12 $ (regola 1 del 21/11).

## Cosa non ho verificato
Il verify sull'albero unito: l'ho fermato a metà per togliere le ultime sei voci (typecheck e lint erano passati). La CI del sito non è partita perché il ramo non è spinto.

## Dettagli tecnici
**La ricetta dell'unione** (copia del sito, ramo nuovo da `aa6954b43ffa1b7f02044f0c3b88fd163b3a1398`):
```
for n in 01 02 03 04 05 06 07 08 09 10 11 12; do git merge --no-ff -m "Riparazione del sito del 4/12: unione del riparatore R$n" origin/claude/epic-cori-yoitk2-duecento-m$n; done
for p in "7e316035:R04-001" "100cbb2c:R04-015" "f42cd092:R03-001" "680b9100:R07-006" "2d180147:R07-007 e R07-012" "eeba1352:R11-001" "c2587291:R11-004" "7c2cdc21:R05-002"; do c=${p%%:*}; v=${p#*:}; git revert --no-edit --no-commit $c && git commit -m "$v esce dall'onda 1: il collaudo dice che rompe altro"; done
```
Zero conflitti nella prova della regia seconda; `prova-unione` dell'onda 1 verde. Punte dei rami alla consegna: R01 48713ea · R02 5f5e17c · R03 64dd84d · R04 7c1b918 · R05 15b38df · R06 68e2fed · R07 5e3db57 · R08 6aca5ea · R09 acb38a7 · R10 f54d47c · R11 695eb53 · R12 4571a1b.

**Collaudi** (70 voci giudicate, tutte a giudizio pieno, `valida-collaudo` verde, ricontrollati dalla regia): reggono 23, parziali 33, non reggono 5 (R02-001, R12-005, R01-001/006/007), rompono altro 9 (i revert sopra). `applica` a vuoto: 19 si chiudono + 4 già riparate, 109 restano aperte, 70 difetti nati. Nel piano scritto `campione_fino_a_40_dall_onda: 1`.

**Spesa misurata** (riga «in corso» in `cervello/riparazione/misure.json`): circa 440 $ → 19,1 $ a chiusa. Riparatori 329 $, collaudatori 82 $, regie 29 $.

**Per il giro di correzione** (dopo il via): le serve_file_altrui hanno le diff nelle note dei referti; i rami di riserva locali di R01, R05, R10, R11, R12 sono persi con i loro contenitori, le diff no. Gravi da guardare per primi: R09-001 (la guardia sul foglio non basta: overflow-x:hidden spegne lo sticky), R05-002 (cura stretta: chiave solo per 320_*), R11-001 (doppio storno senza la 126), R04-001. Difetto nuovo grave fuori voce: app/messages/[id]/page.tsx:231-233 (l'ultimo messaggio non si vede all'apertura della chat).
