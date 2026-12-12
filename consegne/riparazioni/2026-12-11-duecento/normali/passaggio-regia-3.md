---
tipo: passaggio-di-regia
campagna: 2026-12-11-duecento (normali, onda 1)
da: session_015BmpnZcYfABA6mDDCMAE8c (regia terzo, passa la mano a 377 mila token, 10,91 $)
data: 2026-12-11 12:55
---

# Passaggio della regia · terzo · onda 1 dei normali

## In parole semplici
La terza regista passa la mano perché la sua storia ha superato i 250 mila token, la soglia del manuale.
Tutti i collaudi dell'onda 1 sono finiti e sono nella cartella. Manca solo una cosa prima di unire.
Esempio: R02 deve ancora annullare la voce 001, che al secondo collaudo rompeva il listino.

## Cosa cambia per te
Niente. Il prossimo passo è unire i dieci rami del sito e farli controllare: lo fa la regista nuova.

## Cosa devi fare
Niente adesso. Le tre firme e le tre falle riservate sono già davanti all'AD, e quelle voci restano come sono.

## Cosa non ho verificato
Il costo di K03 2.0 risulta 2,09 $: può essere un conto parziale. Le prove intere del sito le ho lette nei
messaggi delle figlie: non le ho rilanciate io. Si rilanciano tutte insieme all'unione.

## Dettagli tecnici

### Dove sta tutto
Registro: `normali/sessioni.json` (punte, teste, costi, decisioni dopo il collaudo). Diario: `normali/diario-della-sorveglianza.txt`.
Verdetti già nella cartella e validati verdi: `collaudi/K01.json`, `K02.json` (361f908), `K03.json` (989eaed), `K04.json` (7017cab).
Modifiche sui file di altre sessioni, pronte per il giro dopo: `serve-file-altrui/R10.md` e `R10-002-prova-nuova.test.ts.txt`
(le note degli altri riparatori sono nei loro referti). Il piano ha già `campione_fino_a_40_dall_onda: 1`.
Sito: clone in `/home/user/mycity` (se manca: add_repo con push, `git clone --depth 1`, poi fetch dei rami `-mNN` con `--depth 100`).

### Stato alle 12:55
| Ripar. | Punta (referto) | Costo | Esito per l'unione |
|---|---|---|---|
| R01 | 0500de5 | 9,94 $ | pronto |
| R02 | 0d1daef | 16,63 $ | pronto (001 annullata alle 12:53; la prova di 004 cambiata dopo il collaudo in e3b1cfb, solo la frase d'esempio: falla guardare al controllore) |
| R03 | 4e4e101 | 25,37 $ | pronto (001 e 002 annullate, ricollaudo K03 2.0 verde) |
| R04 | 8310b14 | 22,21 $ | pronto (007 regge al ricollaudo) |
| R05 | 241966a | 17,24 $ | pronto |
| R06 | 2dd805c | 26,92 $ | pronto (annullate 005 008 009 010 011 012 014; i 4 file di agenzia uguali alla base) |
| R07 | 7e2aa73 | 6,76 $ | pronto |
| R08 | 2ab7dc6 | 13,87 $ | pronto |
| R09 | 6ef6dad | 12,85 $ | pronto |
| R10 | 0fa1b6b | 24,96 $ | pronto (003 annullata; lo script delle migrazioni uguale alla base) |

Guardia-ramo e valida-referto verdi alla regia su ogni punta qui sopra. Collaudatori tutti archiviati.
I riparatori sono vivi e fermi: si archiviano dopo l'unione (regola dell'elenco delle sessioni).

### Le decisioni prese da me (da tenere)
- R03 fermo al tetto dei 6 agenti: strada C (annullare 001 col revert). Il tetto non si alza e il riparatore non corregge a mano.
- R06 e R10 a 6 agenti (R06 oltre il 70% della spesa): niente giro sulle voci che rompono altro. Le annulla il loro
  riparatore col revert, ed escono non_fatto con gli esempi del collaudo. All'onda dopo vanno a un riparatore diverso.
  Strada scartata: «R06 secondo» per il giro (circa 15 $; la stessa famiglia di filtri sulle frasi è ricaduta al giro di R02).
- R04 ha scritto il suo giro da sé, senza un subagente nuovo, e anche R06 ha fatto «due ritocchi senza agenti» dopo il tetto.
  Accettati perché il collaudo resta di un'altra sessione (R04-007 regge). **Lezione per la fermata 2:** ripetere nel primo
  messaggio dell'onda dopo che al tetto ci si ferma e si scrive alla regia.
- La famiglia «filtro delle frasi del listino» (R02-001, R02-003, R06-005/008/009/011/012/014) cade sempre su frasi lecite.
  All'onda dopo conviene un riparatore solo per tutta la famiglia, con le frasi dei collaudi come prove prima di toccare il codice.
- La PR ad-mycity#1331 resta aperta (detto alla sessione «Revisione e merge PR»). Il ramo della regia ha main dentro (5ac95f6).

### Il prossimo passo (F3, in ordine)
1. Scrivi il tuo id a R01-R10 (vivi) e all'AD. Tutti e dieci i rami sono pronti (R02 verificato alle 12:57).
2. Copia i referti nella cartella: `for R in R01 … R10; do git -C /home/user/mycity show origin/<ramo>-m${R#R}:.riparazione/referto-$R.json > normali/referti/$R.json; done`.
3. `applica --cartella normali --git /home/user/mycity` a vuoto: legge i quattro collaudi e dice chi si chiude.
4. Unisci i dieci rami nell'integrazione `claude/gallant-babbage-b7k53y-duecento` del sito, partendo dalla base 4234c20, in ordine di numero.
   Conflitti attesi: zero (prova-unione verde alle 11:53).
5. `npm run verify`, poi `tests/sql/harness/apply.sh` e `run.sh`; push dell'integrazione; controllore C01 su ad-mycity (ramo `-c01`).
6. Le serve_file_altrui e le non_fatto da rifare: `dividi --base <SHA integrazione> --file-chiavi …`, con `serve-file-altrui/R10.md`.
7. Fermata 2 all'AD: numeri da `conti` e `applica`, costi qui sotto, la quota. Poi le 14 voci dell'onda 2 e `delicati/`.
8. Sorveglianza: `SORVEGLIA_BATTITO=3600 bash cervello/riparazione/sorveglia.sh --attendi normali 1` in sottofondo.
   I rami fermi dei finiti sono già in `rossi-noti.txt`.

### Costi alle 12:55 (listino, da get_session)
Regie 66,45 $ (47,11 + 8,43 + 10,91). Riparatori 176,75 $. Collaudatori 89,23 $
(K01 12,77 · K02 15,41 · K03 23,38 · K02 secondo 14,41 · K04 21,17 · K03 2.0 2,09). Totale circa 332 $, sotto il tetto
dell'onda di 500 $. Quota allowed, nessun uso extra. Reggono, contando i verdetti dei collaudi: circa 84 voci
(numero vero da `applica`).
