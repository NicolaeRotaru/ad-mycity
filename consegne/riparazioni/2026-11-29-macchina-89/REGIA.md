---
data: 2026-11-29 16:20
tipo: quaderno della regia
campagna: 2026-11-29-macchina-89
---

# Regia · riparazione dei difetti della macchina (89 voci)

In breve: sei sessioni riparano 81 difetti della macchina, la regia ne tiene 8 sui file di Nicola.
R04, R05 e R06 sono collaudate: R04 e R06 sono nel giro di correzione («R04 secondo», «R06 secondo»). R01-R03 aspettano ancora l'ultracode per partire.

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

## Stato (2026-11-29 18:00, regia sesta)
- R01-R03 «secondo» sono ferme dalle 13:46. Alle 18:00 get_session le dà con l'ultracode attivo e 0 token: resta solo la domanda sui soldi.
- Proiezione rifatta dalla sesta e mandata all'AD alle 18:00: con ultracode circa 345 $, oltre il tetto di 310 $; senza circa 260 $. Risposta attesa: «R A» (tetto nuovo, quindi onda nuova col suo preventivo) o «R B».
- I via sono pronti in `via-secondo.txt`. Al posto dell'id della quarta va quello della regia che li manda.
- Spesa alle 18:00: circa 151 $ (103 alle 15:28, poi R04 secondo 5,53, R06 secondo 26,19, K02 secondo 5,08, quinta 9,78, sesta 2,42). I giri di correzione sono costati circa 40 $ contro i 25-30 previsti.
- **La regola della campagna sulla verifica.** A volte i soli rossi di cancello-lotto stanno fuori dal territorio di chi ripara.
  - Esempi: la radiografia, la riga ESITO, `.riparazione/` in allocazione-check, una diff serve_file_altrui.
  - Allora chi finisce scrive `verifica.esito` "rosso_dichiarato". Mai «verde» scritto su un rosso.
  - All'unione la regia fa quei passi e rilancia il cancello sull'albero unito. Se esce verde, il riparatore cambia l'esito con lo SHA dell'integrazione.
- R05 (punta 138c95a): K01, 7 reggono, 2 parziali (004: la diff di stampo-check va corretta, manca la stampa delle scadute; 008: chiusa nella sostanza, la rimessa esce 2).
- R04: K02, 8 reggono e 3 rompe_altro. **R04 secondo** (session_015BmpnYF2pT72mT8Wm9GxQy) ha consegnato alle 15:40: punta 0ea566e, testa 3d1cc21. Per K02 secondo 006 e 011 reggono. 007 resta parziale, con due diff applicabili.
- R06: K02, 4 reggono, 4 parziali (002, 003, 005, 007) e 3 rompe_altro (006, 011, 012 che non compila). 008 è serve_file_altrui, con la diff applicabile. **R06 secondo** (session_015BmpnXugjg8pfAdcQ4R56q) ha consegnato alle 17:56: punta a3dd01b, testa 4bea5d1, 26,19 $. 012, 006, 011, 002, 003 riparate; 005 parziale (esegui-azione.mjs, uscite-reali.json, porte-pubbliche.mjs insieme); 007 parziale (.gitignore). Guardia verde, solo il rosso_dichiarato. Alle 16:17 la sesta l'ha interrotta: il suo revisore C era fermo su un permesso Bash.
- **K02 secondo** (session_015BmpnVxCjajHRJmq4nqMdE, ramo k02, punta 8057d53): ha giudicato R04 secondo. R06 secondo gli è stata mandata alle 17:58, con attenzione su 006, 011 e 003.
- **Limite della sorveglianza muta:** un secondo «finita» della stessa sessione non suona, perché «finita R06» era già fra i noti. Il «finita» dei giri di correzione arriva solo dal messaggio della figlia.
- Le tre sessioni di prima sono archiviate. K02 è costato 16,34 $, R04 18,52 $, R06 22,55 $.

## Passaggio (2026-11-29 16:20, regia quinta → regia sesta)
- La quinta passa la mano a 318 mila token, prima della soglia di 350 mila.
- La quinta ha detto a R06 secondo, K02 secondo e all'AD di scrivere alla sesta. Si è tolta dalla PR #1149 e ha spento la sua sorveglianza muta: la sesta si abbona e la rilancia.

## Cosa resta
0. Fatto dalla sesta (16:16): id, PR #1149, sorveglianza muta.
1. R06 secondo a K02 secondo: fatto (17:58). Al «finita» di K02 secondo: copia `collaudi/K02.json`, valida-collaudo, archivia R04 secondo, R06 secondo e K02 secondo.
2. Al sì dell'AD sull'ultracode (o «R B»): il via alle tre «secondo» da `via-secondo.txt`, con il tuo id. R03 riparte dal piano vecchio approvato. Poi i collaudatori dei gravi (K03, e K04 se serve).
3. F3 unione: prima scrivi `campione_fino_a_40_dall_onda: 1` nel piano (oggi manca), poi rami in ordine, poi le diff serve_file_altrui già collaudate (R05-002 caso 40, R05-009, R04-007 kpi e la diff nuova su sentinelle.ts e api/alert/route.ts, R06-008, R06-005 (tre file insieme), R06-007 (.gitignore); R05-004 solo dopo averle aggiunto la stampa delle scadute; azioni.md:97 col nuovo id del «non misurato»), i registra della radiografia, le righe ESITO, `.riparazione/` via. Poi cancello-lotto e radiografia-in-corsa, C01 e la FERMATA 2.
4. Dopo l'onda 1: le voci parziali e serve_file_altrui rimaste (dividi --file-chiavi dall'integrazione), le 8 voci sui file di Nicola, il controllore finale, la riga in `misure.json`.
