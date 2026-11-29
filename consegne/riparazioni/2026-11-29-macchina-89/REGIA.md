---
data: 2026-11-29 14:14
tipo: quaderno della regia
campagna: 2026-11-29-macchina-89
---

# Regia · riparazione dei difetti della macchina (89 voci)

In breve: sei sessioni riparano 81 difetti della macchina, la regia ne tiene 8 sui file di Nicola.
R04-R06 lavorano senza ultracode dalle 13:33. R01-R03 sono riaperte alle 13:46 e aspettano l'ultracode per partire.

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

## Stato (2026-11-29 14:14, regia terza)
- 13:37, Nicola all'AD: «ho sbagliato: R A». R01-R03 con ultracode, tetto 310 $.
- La seconda ha archiviato le vecchie R01-R03: 4,93 $ spesi, niente spinto. Alle 13:46 ha aperto le «secondo», id in `sessioni.json`.
- Le «secondo» sono ferme. `create_session` dal 29/11 rifiuta un prompt che comincia con «/», quindi l'ultracode lo accende Nicola dall'app.
- get_session non mostra più `is_ultracode_active`. Il via: prima riga «ruolo-freno: riparatore-gravi», poi «Via. Lavori con ultracode…».
- R03 secondo riusa il piano della R03 vecchia: `piano-r03-vecchia.txt`, con le due deroghe approvate.
- R04, lotto 1 a 32ab980: un t.skip in una sua prova e un rosso suo di cancello-lotto, da correggere prima del «finita».
- R05, guardia verde a aedba22. Il caso 40 di `ondata-sito.test.mjs` è rosso apposta, fino alla diff di R05-002: va detto a K01.
- R06, lotto 1 a 6514d2a. R06-008 può modificare `un-totale-che-salta-uno-stato.test.mjs`: usa solo file suoi o senza padrone.
- Le cose fuori territorio (registra della radiografia in corsa, riga ESITO) stanno nei referti, in un campo per la regia.
- Costi verso le 14:00: R04 10,30 $, R05 7,09 $, R06 11,28 $ su 25. R04 e R06 avvisate: sonnet sui minori, stop a 17,5 $.

## Passaggio (2026-11-29 14:14, regia terza → regia quarta)
- La regia terza passa la mano a 336 mila token e 8,49 $, prima della soglia di 350 mila.
- Le figlie scrivono ancora a me. Le «secondo» hanno «la regista è la regia terza» nel prompt: nel via dille di scrivere a te.
- PR #1149 staccata dalla terza: abbonala tu. Sorveglianza muta e giro di riserva della terza sono spenti.

## Cosa resta
0. Il tuo id in `sessioni.json` → `regista`, la terza in `regista_terza`. Commit e push. Poi `sorveglia.sh --attendi`.
1. Al sì dell'AD sull'ultracode: il via alle tre «secondo», la riga all'AD, poi i piani di R01 e R02 contro le schede.
2. R03-015 è già riparata: nel referto di R03 come tale, col comando di `gia-riparate.json`.
3. A ogni giro: `sorveglia.sh`, list_sessions per le figlie ferme, costo delle figlie con get_session.
4. F2: K01 per R04-R06, K02 per R01-R03. F3 unione: dopo m05 la diff di R05-002, le cose fuori territorio, le prove, C01, FERMATA 2.
5. Dopo l'onda 1: le 8 voci sui file di Nicola, il controllore finale, la riga in `misure.json`.
