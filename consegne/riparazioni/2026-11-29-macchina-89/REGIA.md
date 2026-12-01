---
data: 2026-11-29 16:20
tipo: quaderno della regia
campagna: 2026-11-29-macchina-89
---

# Regia · riparazione dei difetti della macchina (89 voci)

In breve: sei sessioni riparano 81 difetti della macchina, la regia ne tiene 8 sui file di Nicola.
**Nicola ha chiesto di unire anche questa PR («fai il merge di tutto»), ma non è unita: le verifiche sono rosse (2026-12-01 21:27).** Ho portato main nel ramo, ho rifatto `coerenza-fatti.json` e ho tolto i referti `.riparazione/`, che restano sui rami `…-m04` e `…-m05`. Sono rosse tre prove. `glossario-kpi`: il cruscotto consegna `carrelli_troncato`, che il registro dei KPI non conosce, e la riga nuova del glossario la conferma Nicola. `ondata-sito`: il caso AR-1015, il motivo di un riesame mancato. `riparazione-r04-ritorno-contenuti`: 2 casi su 3. Sono rossi anche la radiografia del perimetro toccato e la riga ESITO. Sono i passi dell'unione F3. **Alla ripartenza:** la regia li fa, rilancia il cancello e poi unisce.
**Ferma per limite settimanale al 96%, riparte dopo il rinnovo di giovedì 3/12 alle 10:00.** Lo ha detto Nicola verso le 18:25, tramite l'AD. La riaccensione la decide lui. Alle 18:56 nessuna figlia lavora: R04-R06 sono collaudate, R01-R03 mai partite. Spesa: circa 174 $ sui 310 $ del tetto. Sorveglianza muta spenta, PR #1149 non più seguita: le rilancia la regia che riparte.

## In parole semplici
La campagna chiude i difetti della macchina che si possono riparare senza una prova umana: sono 89.
Esempio: R05 ripara 10 difetti piccoli in due file, tra cui la ricerca di una frase che si ferma alla prima parola ripetuta.

## Cosa cambia per te
Niente finché la campagna non si chiude: il lavoro sta su rami a parte e nella PR #1149, in bozza.

## Cosa devi fare
Su R01, R02 e R03 hai scelto ultracode (13:37, «ho sbagliato: R A»). Serve il tuo clic sull'ultracode nell'app, nelle tre «secondo». La prossima domanda arriva alla fermata dopo l'onda 1.

## Cosa non ho verificato
Il costo delle sessioni lo leggo io con get_session: le figlie non lo vedono.

## Il via e le scelte di Nicola
- **Via:** 2026-11-29 12:54, in chat all'AD: «Tu mi hai detto di darti il via per i 89 difetti rimasti, inizia a risolverli mentre io rispondo alle domande».
- **Voci a prova umana:** fuori. Sono 273, comprese le 123 riaperte.
- **Quota:** la percentuale del limite settimanale Nicola non l'ha data. Alle 12:55 era «avviso», senza extra.
- **Il tetto di spesa è di 310 $ di listino** per tutta la campagna, e finisce con lei.
- Prima era di 300 $. Lo ha alzato Nicola alle 13:37 insieme a «R A», perché l'ultracode costa di più a chiusa.
- Stima: minimo 170 $, atteso 260-310 $, massimo 700 $.
- Oltre i 310 $ ci si ferma e si chiede all'AD. Il tetto non si alza a metà onda (regola 2 del 15/11).
- **Unioni:** le fa l'AD (DECISIONI 2026-11-29 02:40). La regia apre la PR in bozza e dice all'AD quando è pronta.

## Il perimetro
- Casa: macchina (`ad-mycity`). BASE = `35b75adb80716c2077c418f1aa15b18f5ef36036`.
- 89 lavorabili: 3 che bloccano, 37 gravi, 12 medi, 37 minori. Fuori: 273 umane, 11 sospese.
- Divisione della regia prima (13:20), per gruppi di file in comune: nessun file con due padroni.
- R01: 15 voci, 2 bloccano e 10 gravi. R02: 16 voci, 11 gravi, e il minore delicato dei token (AR-1022). R03: 16 voci, 12 gravi.
- R04 ha 12 voci, R05 10, R06 12: soli medi e minori, senza ultracode.
- Alla regia restano 8 voci sui file di Nicola (CLAUDE.md, MANUALE-AD, COMANDI, settings, malattie): dopo l'onda 1, con la sua firma.

## Le regole da tenere
- Lotti da 12-16 voci, anche nei giri di correzione. Niente id di altre voci nei messaggi di commit.
- La regia passa la mano a 350 mila token, non 250: Nicola, «S B» verso le 13:50. Legge il suo `get_session` a ogni risveglio.
- Chi ripara non collauda. Un collaudatore ogni 3 riparatori. Un controllore per onda, più uno finale.
- A fine giro la riga in `cervello/riparazione/misure.json`.

## I rami
- Regia: `claude/great-dijkstra-2yfhmx-riparazione`. Riparatori `…-mNN`, collaudatori `…-kNN`, controllori `…-cNN`.
- La regia non tocca `consegne/ad/2026-11-29-risposte-di-nicola.tsv`, sul ramo dell'AD.

## Il costo per chiusa (regola 1 del 21/11)
- R04-R06 senza ultracode: circa 7,5 $ a chiusa. R01-R03 con ultracode (A, scelta di Nicola): circa 18 $, campagna circa 310 $.
- Se Nicola torna a B, R01-R03 senza ultracode: circa 11 $ a chiusa, campagna circa 225 $.

## Stato (2026-11-29 18:20, regia sesta)
- R01-R03 «secondo» sono ferme dalle 13:46. Alle 18:00 get_session le dà con l'ultracode attivo e 0 token: resta solo la domanda sui soldi. I via sono in `via-secondo.txt`, con l'id della regia che li manda.
- Proiezione corretta dalla sesta e mandata all'AD alle 18:20: con ultracode circa 360 $, oltre il tetto di 310 $; senza circa 275 $. Risposta attesa: «R A» (tetto nuovo, quindi onda nuova col suo preventivo) o «R B».
- Spesa alle 18:20: circa 174 $ (103 alle 15:28, poi R04 secondo 5,53, R06 secondo 29,96, K02 secondo 20,61, quinta 9,78, sesta 5,05). I giri di correzione: 56 $ per 4 chiusure, circa 14 $ l'una, contro i 25-30 $ previsti.
- **La regola della campagna sulla verifica.** A volte i soli rossi di cancello-lotto stanno fuori dal territorio di chi ripara.
  - Esempi: la radiografia, la riga ESITO, `.riparazione/` in allocazione-check, una diff serve_file_altrui.
  - Allora chi finisce scrive `verifica.esito` "rosso_dichiarato". Mai «verde» scritto su un rosso.
  - All'unione la regia fa quei passi e rilancia il cancello sull'albero unito. Se esce verde, il riparatore cambia l'esito con lo SHA dell'integrazione.
- R05 (punta 138c95a): K01, 7 reggono, 2 parziali (004: la diff di stampo-check va corretta, manca la stampa delle scadute; 008: chiusa nella sostanza, la rimessa esce 2).
- R04 (punta 0ea566e): 10 reggono, 007 parziale con due diff applicabili. Campione accettato.
- R06 (punta a3dd01b): 6 reggono. 003 parziale: un giro senza numero conta nella quota ma non nella copertura (ritmo.sh:326). 005 parziale: le diff altrui fermano anche gli avvisi Telegram con orario o numero di PR, serve il metro di Nicola. 006, 007, 011 rompe_altro per la seconda volta: all'unione si tolgono col loro commit e vanno a Nicola alla FERMATA 2, con le cure di K02 in `sessioni.json`. 008 serve_file_altrui. Campione non passa (5 minori su 8).
- K02 secondo ha chiuso alle 18:16 (punta 0bfab2d, 20,61 $): `collaudi/K02.json` copiato, valida-collaudo verde. R04 secondo, R06 secondo e K02 secondo archiviati alle 18:18. Nessuna figlia lavora.
- Due revisori interni (in R06 secondo e K02 secondo) si sono fermati su un permesso Bash che nessuno può dare: nei prossimi via, dire di fermarli subito e giudicare da sé.
- **Limite della sorveglianza muta:** un secondo «finita» della stessa sessione non suona, perché «finita R06» era già fra i noti. Il «finita» dei giri di correzione arriva solo dal messaggio della figlia.

## Passaggio (2026-11-29 16:20, regia quinta → regia sesta)
- La quinta passa la mano a 318 mila token. R06 secondo, K02 secondo e l'AD scrivono alla sesta. I costi delle sessioni archiviate stanno in `sessioni.json`.

## Cosa resta
0. Fatto dalla sesta (16:16): id, PR #1149, sorveglianza muta.
1. Fatto (18:18): ricollaudo, K02.json, archivi.
2. Al sì dell'AD sull'ultracode (o «R B»): il via alle tre «secondo» da `via-secondo.txt`, con il tuo id. R03 riparte dal piano vecchio approvato. Poi i collaudatori dei gravi (K03, e K04 se serve).
3. F3 unione: prima scrivi `campione_fino_a_40_dall_onda: 1` nel piano (oggi manca), poi rami in ordine, poi le diff serve_file_altrui già collaudate (R05-002 caso 40, R05-009, R04-007 kpi e la diff nuova su sentinelle.ts e api/alert/route.ts, R06-008, R06-005 (tre file insieme), R06-007 (.gitignore); R05-004 solo dopo averle aggiunto la stampa delle scadute; azioni.md:97 col nuovo id del «non misurato»), i registra della radiografia, le righe ESITO, `.riparazione/` via. Poi cancello-lotto e radiografia-in-corsa, C01 e la FERMATA 2.
4. Dopo l'onda 1: le voci parziali e serve_file_altrui rimaste (dividi --file-chiavi dall'integrazione), le 8 voci sui file di Nicola, il controllore finale, la riga in `misure.json`.
