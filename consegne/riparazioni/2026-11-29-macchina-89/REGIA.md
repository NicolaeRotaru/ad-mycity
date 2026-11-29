---
data: 2026-11-29 15:08
tipo: quaderno della regia
campagna: 2026-11-29-macchina-89
---

# Regia · riparazione dei difetti della macchina (89 voci)

In breve: sei sessioni riparano 81 difetti della macchina, la regia ne tiene 8 sui file di Nicola.
R04, R05 e R06 hanno finito e sono al collaudo (K01, K02). R01-R03 sono riaperte alle 13:46 e aspettano ancora l'ultracode per partire.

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

## Stato (2026-11-29 15:08, regia quarta)
- R01-R03 «secondo» ferme dalle 13:46: aspettano il clic di Nicola sull'ultracode. Via pronti in `via-R0N.txt` dello scratchpad della quarta (testo anche qui sotto, Cosa resta 1).
- `usage.cost_usd` in get_session compare solo a turno chiuso; l'AD legge i costi e li dà a richiesta. Freno dei collaudatori: 300 mila token. `is_ultracode_active` non compare più.
- **La regola della campagna sulla verifica.** A volte i soli rossi di cancello-lotto stanno fuori dal territorio di chi ripara.
  - Esempi: la radiografia, la riga ESITO, `.riparazione/` in allocazione-check, una diff serve_file_altrui.
  - Allora chi finisce scrive `verifica.esito` "rosso_dichiarato". Mai «verde» scritto su un rosso.
  - All'unione la regia fa quei passi e rilancia il cancello sull'albero unito.
  - Se esce verde, il riparatore cambia l'esito e scrive lo SHA dell'integrazione.
- R04 finita 14:40 (punta 7f49ef9, testa 3def718): 8 riparate, 3 parziali, 1 già, 1 sfa. Diff di `kpi-registro.json` in R04-007.
- R05 finita 14:23 (punta 138c95a, testa da83a06): 6 riparate, 2 parziali, 2 sfa. Diff del caso 40 in R05-002; R05-004 insieme al test del tempo.
- R06 finita 15:04 (punta 2a148df, testa 9d41507): 9 riparate, 1 già, 1 parziale (R06-007, dubbi sull'autopilota), 1 sfa (R06-008).
- K01 collauda solo R05 (245 mila token alle 15:02). K02 aperto alle 15:03 per R04 e R06.
- I subagenti si fermano su permessi Bash che nessuno vede (R04 due volte, K01 una): chiesto a K01 il comando, da girare all'AD.
- Costi misurati: R04 ≥ 12,97 $, R05 12,61 $, R06 21,84 $, archiviate 4,93 $, regia terza 8,49 $. Il resto non è leggibile.

## Cosa resta
1. Al sì dell'AD sull'ultracode (o «R B»): il via alle tre «secondo». Primo blocco: «ruolo-freno: riparatore-gravi / Via… / la regista è la regia quarta (id) / tetto 35 $, a 24,5 $ consegni». R03 riparte da `piano-r03-vecchia.txt`, approvato con le due deroghe; R03-015 nel referto come già riparata. R01 e R02 mandano il piano.
2. A ogni giro: `sorveglia.sh`, list_sessions per le figlie ferme.
3. Verdetti di K01 e K02: le bocciate tornano al loro riparatore per un giro solo (R05 e R06 oltre i 300 mila: sessione nuova dal referto). Poi i collaudatori dei gravi (K03, e K04 se serve) per R01-R03.
4. F3 unione: rami in ordine, poi le diff serve_file_altrui già collaudate (R05-002 caso 40, R04-007 kpi), i registra della radiografia, le righe ESITO, `.riparazione/` via; cancello-lotto e radiografia-in-corsa; C01; FERMATA 2.
5. Dopo l'onda 1: le 8 voci sui file di Nicola, il controllore finale, la riga in `misure.json`.
