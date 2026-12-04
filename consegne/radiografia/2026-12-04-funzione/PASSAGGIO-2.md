---
tipo: passaggio della regia
data: 2026-12-04 13:30
radiografia: consegne/radiografia/2026-12-04-funzione
da: session_015BmpnUsK2kbCA1fgiF8YMc (regista A, seconda)
---
# Passaggio 2 della regia A: le due onde sono chiuse, resta il controllo finale

**In breve.** L'onda 2 è finita: sei sessioni, 98 difetti tenuti in tutto, 3 gravi. È costata più del preventivo. Prima del controllore finale serve il via di Nicola.

**In parole semplici.** Le due onde di ricerca sul codice del sito sono finite, e ora un controllore indipendente deve ricontrollare quello che hanno trovato. Per esempio S06 ha trovato un grave: se un prodotto arriva dalla chat con una sottocategoria scritta male, finisce sotto «Alimentari» e il pane perde l'esclusione dal diritto di recesso.
**Cosa cambia per te.** L'onda 2 è costata 94,19 $ invece dei 74,02 $ previsti. Il conto della parte A resta sotto il tetto di 200 $.
**Cosa devi fare.** Dire se il controllore finale parte. Poi l'AD apre la regista nuova, che lo lancia.
**Cosa non ho verificato.** Il sito vero e il database vero: le sessioni guardano la copia al commit aa6954b. Non ho letto i 98 difetti uno per uno: li rilegge il controllore finale.

**Perché un passaggio.** La mia sessione è arrivata a 265 mila token di contesto, sopra i 250 mila della regola 5 della skill. Fino a qui è costata 5,74 $.

## I numeri dell'onda 2
| Sessione | Preventivo | Costo misurato | Cosa ha portato |
|---|---|---|---|
| S06 | 7,35 $ | 11,46 $ | 1 grave, 3 minori |
| S07 | 7,35 $ | 14,29 $ | 18 minori, 1 regressione |
| S08 | 7,35 $ | 10,45 $ | 10 minori |
| S09 | 7,35 $ | 8,35 $ | 2 gravi (uno è una falla riservata), 3 minori |
| S10 | 14,71 $ | 35,02 $ | 33 minori, 1 regressione |
| S12 | 22,06 $ | 14,62 $ | 13 minori |

Totale dell'onda 2: 94,19 $ contro 74,02 $ previsti, cioè il 27% in più. Supera anche la stima più alta, 86,04 $.
- Quasi tutto lo sforamento viene da S10, l'aspetto: 7 aiutanti, foto vere a due larghezze, e un aiutante rifatto dopo un blocco dei controlli di sicurezza del modello.
- Il costo di S10 è stato letto mentre chiudeva il turno. Può salire di poco: la regista nuova lo rilegge e archivia S10.
- I costi degli altri sono misurati all'archiviazione con `get_session`.

**Il conto della parte A finora.** Sessioni dell'onda 1 47,88 $, più quelle dell'onda 2 94,19 $, fa 142,07 $. Le due regie costano 6,11 $ e 5,74 $. Totale circa 154 $.
Restano la regista nuova e il controllore finale. Il preventivo dà alle regie e al controllore circa 14 $ in tutto. Con una stima prudente di 25 $ si arriva a circa 179 $, sotto i 200 $ del tetto firmato.

## Tutta la radiografia, dai programmi
- `doppioni` verde: 98 difetti letti e 98 tenuti, nessun uguale al registro e nessuna regressione per chiave. Due coppie simili restano da decidere.
- Per gravità: 3 gravi e 95 minori, nessun bloccante.
- `copertura-dopo` verde: 66 file del perimetro su 66 letti o eseguiti.
- I quattro file lasciati da S06 risultano letti da altre sessioni, per questo «S06 secondo» non è servito.

## Per il controllore finale
- **Le due coppie simili.** S08-007 e S09-002 sono la stessa cosa. L'autore della recensione nascosta non riceve il motivo né il modo di contestare. S08 la segna minore, S09 grave.
- S08-009 e S09-003 sono vicine. La decisione sulla segnalazione e lo stato vero della recensione possono non coincidere.
- **S07:** S07-011 e S07-013 toccano la stessa regola sull'abbigliamento. S07-017 è un altro posto delle due voci gravi aperte sulla demo.
- **S10:** due gravi sono scesi a minori dopo un verificatore. C'è una domanda per Nicola nel referto: se il venditore debba sempre dire l'abbonamento prima di aggiungere un'attività.
- **La risposta dell'AD sulla migrazione 999zl** è in `REGIA.md`, alle 12:53.
- Le note dell'onda 1 (S03-004 e la prova SQL rossa segnalata da S05) sono in `PASSAGGIO-1.md`.

## Dove stanno i dettagli delle falle (mai nel ramo pubblico)
- Le tre dell'onda 1: chat di S01, S04 e S05, elencate in `PASSAGGIO-1.md`.
- S09-001, grave: nella chat di `session_015BmpnYURV5XSC5x715uCFP`. Attenzione: anche il riassunto di quella sessione in `get_session` la descrive. Non va copiato in nessun file.

## Cosa fa la regista nuova, in ordine
1. Legge la skill `radiografia-sessioni`, `REGIA.md` e questo passaggio. Lega la copia del sito con `node cervello/collega-marketplace.mjs`, poi `git -C marketplace fetch --deepen=200 origin main`.
2. Rilegge S10 con `get_session` (`session_015BmpnUz8YEFgxkAfLUqMd7`): se ha finito il turno, la archivia e corregge il suo costo qui e in `REGIA.md`.
3. Con il via di Nicola: `grezzo --cartella consegne/radiografia/2026-12-04-funzione --data 2026-12-04`, commit e push, poi il controllore finale come dice la skill (F2, punto 2).
4. Poi F2 fino in fondo. Prima di `applica` avvisa la regista B (`consegne/radiografia/2026-12-04-quattro-repo/REGIA.md`) che il registro del sito è libero.

## Cose da sapere
- `piano.json` non si tocca: il cancello del commit legge un preventivo più basso come una soglia allentata.
- La PR in bozza non c'è ancora.
- Le sorveglianze sono spente. Le figlie dell'onda 2 sono archiviate, tranne S10.
