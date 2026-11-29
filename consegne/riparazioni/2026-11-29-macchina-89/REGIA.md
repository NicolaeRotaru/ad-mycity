---
data: 2026-11-29 13:34
tipo: quaderno della regia
campagna: 2026-11-29-macchina-89
---

# Regia · riparazione dei difetti della macchina (89 voci)

In breve: sei sessioni riparano 81 difetti della macchina, la regia ne tiene 8 sui file di Nicola.
Tutte e sei lavorano senza ultracode: R04-R06 dalle 13:33, R01-R03 dalle 13:39.

## In parole semplici
La campagna chiude i difetti della macchina che si possono riparare senza una prova umana: sono 89.
Esempio: R05 ripara 10 difetti piccoli in due file, tra cui la ricerca di una frase che si ferma alla prima parola ripetuta.

## Cosa cambia per te
Niente finché la campagna non si chiude: il lavoro sta su rami a parte e nella PR #1149, in bozza.

## Cosa devi fare
Niente, per ora: la scelta su R01, R02 e R03 l'hai data (senza ultracode). La prossima domanda arriva alla fermata dopo l'onda 1.

## Cosa non ho verificato
Il costo delle sessioni lo leggo io con get_session: le figlie non lo vedono.

## Il via e le scelte di Nicola
- **Via:** 2026-11-29 12:54, in chat all'AD: «Tu mi hai detto di darti il via per i 89 difetti rimasti, inizia a risolverli mentre io rispondo alle domande».
- **Voci a prova umana:** fuori. Sono 273, comprese le 123 riaperte.
- **Quota:** la percentuale del limite settimanale Nicola non l'ha data. Alle 12:55 era «avviso», senza extra.
- **Tetto: 300 $ di listino** per tutta la campagna. Stima: minimo 170, atteso 260-300, massimo 700.
- Oltre i 300 $ ci si ferma e si chiede all'AD. Il tetto non si alza a metà onda (regola 2 del 15/11).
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
- La regia passa la mano a 250 mila token: legge il suo `get_session` a ogni risveglio.
- Chi ripara non collauda. Un collaudatore ogni 3 riparatori. Un controllore per onda, più uno finale.
- A fine giro la riga in `cervello/riparazione/misure.json`.

## I rami
- AD: `claude/great-dijkstra-2yfhmx`. La regia non tocca `consegne/ad/2026-11-29-risposte-di-nicola.tsv`.
- Regia: `claude/great-dijkstra-2yfhmx-riparazione`. Riparatori `…-mNN`, collaudatori `…-kNN`, controllori `…-cNN`.

## Il costo per chiusa (regola 1 del 21/11)
- R04-R06 senza ultracode: circa 95 $ per 10-15 chiuse, circa 7,5 $ a chiusa.
- R01-R03 con ultracode (A): circa 18 $ a chiusa, campagna circa 310 $, sopra il tetto.
- R01-R03 senza ultracode (B): circa 11 $ a chiusa, campagna circa 225 $. Consiglio B.

## Stato (2026-11-29 13:34, regia seconda)
- Regia seconda: `session_015BmpnZ2Mr5a2nTTZ8znMDV`, scritta in `sessioni.json`. La regia prima non tocca più il ramo.
- Piani di R04, R05 e R06 approvati alle 13:33. R04 a 1,71 $ su 25 alla consegna del piano.
- R05: i difetti del banco escono «parziale» col mutante nel referto. AR-908 esce serve_file_altrui (la prova importa un file di R04).
- PR #1149 abbonata alla regia seconda.
- Nicola ha scelto B alle 13:35 («R B», riportato dall'AD): R01-R03 senza ultracode. Aperte alle 13:39, tetto 35 $ ciascuna, id in `sessioni.json`.
- Il controllo «verdetti senza lettore» era rosso per questo file: un file nuovo deve avere zero punti difficili. Riscritto.

## Passaggio (2026-11-29 13:42, regia seconda → regia terza)
- La regia seconda passa la mano a 252 mila token e 4,71 $. Il suo pavimento era circa 165 mila: ha lavorato circa 87 mila token.
- Misura per la regola dei 250 mila: col pavimento a 165 mila ogni regia ha circa 85 mila token di lavoro. Detto all'AD, che decide con Nicola se alzarla.
- Le sei figlie scrivono ancora alla regia seconda: le ho avvisate dell'id nuovo. Un messaggio che arriva a me lo giro alla regia terza.
- PR #1149: staccata dalla regia seconda. Abbonala con subscribe_pr_activity (NicolaeRotaru, ad-mycity, 1149).
- I due controlli programmati della regia seconda (13:39 e 13:51) sono cancellati: la regia terza programma i suoi.

## Cosa resta
0. Il tuo id in `sessioni.json` → `regista` (la seconda va in `regista_seconda`). Commit e push.
1. Approva i piani di R01-R03 contro le schede. Il loro prompt (regole del giro e cose delicate per sessione) è nel primo evento di ognuna: per una sessione «secondo» si copia da lì.
2. R03-015 (AR-618) è già riparata: nel referto di R03 deve uscire come tale, col comando di `gia-riparate.json`.
3. Primo `send_later` di sorveglianza a 30 minuti dall'ultima apertura, e a 10 minuti una `list_sessions`. A ogni giro `sorveglia.sh` e il costo delle figlie con get_session.
4. F2: K01 per R04-R06, K02 per R01-R03. F3 unione, controllore C01, FERMATA 2 all'AD.
5. Dopo l'onda 1: le 8 voci sui file di Nicola, il controllore finale, la riga in `misure.json`.
