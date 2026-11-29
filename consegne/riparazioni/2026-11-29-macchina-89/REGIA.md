---
data: 2026-11-29 14:00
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
Niente, per ora: su R01, R02 e R03 hai scelto ultracode (13:37, «ho sbagliato: R A»). La prossima domanda arriva alla fermata dopo l'onda 1.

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
- R01 ha 15 voci, con 2 che bloccano e 10 gravi. R02 ne ha 16, con 11 gravi. R03 ne ha 16, con 12 gravi.
- In R02 c'è anche un minore delicato: AR-1022, i token visibili nell'ambiente delle prove.
- R04 ha 12 voci, R05 10, R06 12: soli medi e minori, senza ultracode.
- Alla regia restano 8 voci sui file di Nicola (CLAUDE.md, MANUALE-AD, COMANDI, settings, malattie): dopo l'onda 1, con la sua firma.
- `gia-riparate.json`: AR-618 è già riparata (120 senior su 120 col modello). R03 non la lavora.

## Le regole da tenere
- Lotti da 12-16 voci, anche nei giri di correzione.
- Ultracode solo con un grave o un tocco a soldi, dati o permessi.
- Niente id di altre voci nei messaggi di commit.
- La regia passa la mano a 350 mila token, non 250: Nicola, «S B» verso le 13:50. Legge il suo `get_session` a ogni risveglio.
- Chi ripara non collauda. Un collaudatore ogni 3 riparatori. Un controllore per onda, più uno finale.
- A fine giro la riga in `cervello/riparazione/misure.json`.

## I rami
- AD: `claude/great-dijkstra-2yfhmx`. La regia non tocca `consegne/ad/2026-11-29-risposte-di-nicola.tsv`.
- Regia: `claude/great-dijkstra-2yfhmx-riparazione`. Riparatori `…-mNN`, collaudatori `…-kNN`, controllori `…-cNN`.

## Il costo per chiusa (regola 1 del 21/11)
- R04-R06 senza ultracode: circa 95 $ per 10-15 chiuse, circa 7,5 $ a chiusa.
- R01-R03 con ultracode (A): circa 18 $ a chiusa, campagna circa 310 $. È la scelta di Nicola: il tetto nuovo è questo.
- R01-R03 senza ultracode (B): circa 11 $ a chiusa, campagna circa 225 $. Consiglio B.

## Stato (2026-11-29 14:00, regia terza)
- Piani di R04, R05 e R06 approvati dalla seconda alle 13:33. Tutte e tre scrivono a me.
- R05: il test comune con R02 rimesso com'era, guardia verde alle 13:50 (aedba22). R05-002 resta serve_file_altrui.
- La cura di R05-002 resta nel codice: il caso 40 di `ondata-sito.test.mjs` è rosso sul ramo apposta. Va detto a K01.
- 13:37, Nicola all'AD: «ho sbagliato: R A». R01-R03 con ultracode, tetto 310 $.
- La seconda ha archiviato le vecchie R01-R03: 4,93 $ spesi, niente spinto. Alle 13:46 ha aperto le «secondo», id in `sessioni.json`.
- Ultracode è spento: `create_session` dal 29/11 rifiuta un prompt che comincia con «/». Lo accende Nicola dall'app.
- Il loro compito sta nel prompt di sistema. Il via: prima riga «ruolo-freno: riparatore-gravi», poi «Via. Lavori con ultracode…».
- A R03 secondo va il piano della R03 vecchia, già letto: due deroghe approvate (due sensori di soldi in un lotto, revisori per lotto).
- PR #1149 abbonata alla regia terza. La sorveglianza muta gira in sottofondo, con un giro di riserva alle 14:16.
- Costi verso le 14:00: R04 10,30 $, R05 7,09 $, R06 11,28 $ su 25 ciascuna. R04 e R06 avvisate: modello piccolo sui minori, stop a 17,5 $.
- Regia terza (id in `sessioni.json`) alle 14:00: 297 mila token e 6,01 $. Passa la mano a 350 mila.

## Cosa resta
1. Quando l'AD dice che l'ultracode è acceso: get_session di ognuna, il via, la riga all'AD. Poi i piani di R01 e R02 contro le schede.
2. R03-015 è già riparata: nel referto di R03 deve uscire come tale, col comando di `gia-riparate.json`.
3. A ogni giro: `sorveglia.sh`, list_sessions per le figlie ferme, costo delle figlie con get_session.
4. F2: K01 per R04-R06, K02 per R01-R03. F3 unione: subito dopo m05 la diff di R05-002 al test comune, poi le prove, controllore C01, FERMATA 2 all'AD.
5. Dopo l'onda 1: le 8 voci sui file di Nicola, il controllore finale, la riga in `misure.json`.
