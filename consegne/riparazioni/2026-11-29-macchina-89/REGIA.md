---
data: 2026-11-29 13:25
tipo: quaderno della regia
campagna: 2026-11-29-macchina-89
---

# Regia · riparazione dei difetti della macchina (89 voci)

## Il via e le scelte di Nicola
- **Via:** 2026-11-29 12:54, in chat all'AD: «Tu mi hai detto di darti il via per i 89 difetti rimasti, inizia a risolverli mentre io rispondo alle domande».
- **Voci a prova umana:** fuori (273, comprese le 123 riaperte). Consiglio dell'AD, Nicola ha dato il via sugli 89 senza includerle.
- **Quota:** la percentuale del limite settimanale Nicola non l'ha data. `get_session` dell'AD alle 12:55: `allowed_warning`, nessun extra in uso.
- **Tetto: 300 $ di listino** per tutta la campagna (stima_usd: minimo 170, atteso 260-300, massimo 700). Oltre i 300 $ ci si ferma e si chiede all'AD, che chiede a Nicola. Il tetto non si alza a metà onda (regola 2 del 15/11).
- **Unioni:** Nicola ha autorizzato l'AD a unire le richieste pronte e fatte giuste (DECISIONI 2026-11-29 02:40). La regia NON unisce: apre la PR in bozza, e a campagna chiusa (controllore finale letto da `applica`, CI verde) lo dice all'AD, che unisce.

## Il perimetro (fatto dall'AD, F0 passi 1-4)
- Casa: macchina (`ad-mycity`). BASE = `35b75adb80716c2077c418f1aa15b18f5ef36036`.
- `perimetro --profilo tutto`: 89 lavorabili (3 bloccanti, 37 gravi, 12 medi, 37 minori). Fuori: 273 umane, 11 sospese.
- `dividi --per-sessione 16`: onda 1 con 6 sessioni e 77 voci, 4 voci all'onda dopo, 8 alla regia.
  - R01 guardrail-semaforo 12 (4 gravi) · R02 sensori-e-misure 11 (4) · R03 senza dimensione 16 (14) · R04 allineamento-northstar 11 (4) · R05 cadenza-esecuzione 14 (4) · R06 calibrazione-onesta 13 (3).
- File: `perimetro.json`, `piano.json` in questa cartella.
- **Ridivisa dalla regia (2026-11-29 13:20)**, prima di aprire qualunque sessione: con la divisione di `dividi` tutte e 6 le sessioni avevano gravi, quindi tutte con ultracode. Impaccate per gruppi di file in comune (nessun file con due padroni, le 4 rimandate entrano): `copertura-prima` e `segnaposti` verdi.
  - R01 15 (2 bloccanti, 10 gravi) · R02 16 (11 gravi) · R03 16 (12 gravi): gravi, bloccanti e il delicato AR-1022 (token nell'ambiente delle prove) → ultracode se Nicola lo conferma (vedi sotto).
  - R04 12 · R05 10 · R06 12: soli medi e minori, testo riletto voce per voce, nessun delicato → senza ultracode.
  - Alla regia restano 8 voci che toccano i file condivisi (CLAUDE.md, MANUALE-AD.md, COMANDI.md, settings.json, malattie.json): una corsia sola sul ramo unito, dopo l'onda 1, perché quei file sono di Nicola (🟡 con firma).

## Le regole da tenere (le lezioni scritte nella skill `riparazione`)
- Lotti da 12-16 voci, anche nei giri di correzione: `--per-sessione 16` o meno.
- Ultracode solo sulle sessioni con un grave, un bloccante o un tocco a soldi, dati o permessi. Oggi tutte e 6 hanno gravi: prima di aprirle valuta se spostare i gravi in 3 sessioni e lasciare le altre di soli medi e minori senza ultracode. Se il costo per voce chiusa atteso supera 12 $, lo dici all'AD col numero prima di partire.
- Delicati (permessi, sicurezza della macchina) in sessioni loro, letti dal testo della voce e non solo dalla dimensione.
- Niente id di altre voci nei messaggi di commit.
- La regia passa la mano a 250 mila token: legge il suo `get_session` a ogni risveglio.
- Chi ripara non collauda; un collaudatore ogni 3 riparatori (al massimo 4); un controllore per onda più uno finale.
- A fine giro scrivi la riga in `cervello/riparazione/misure.json`.
- Due voci sembrano già riparate e vanno provate con un comando, non con un agente: AR-618 (0 senior su 120 senza `model:`) e AR-047 (una sola cartella `memoria-squadra/`).
- Le 20 voci a metà o senza indirizzo hanno ora il campo `dove` (PR #1145): le 9 senza indirizzo sono dentro le 89.

## I rami
- AD: `claude/great-dijkstra-2yfhmx`. L'AD continua a scriverci le risposte di Nicola alle 68 domande (`consegne/ad/2026-11-29-risposte-di-nicola.tsv`): la regia non tocca quel file.
- Regia: `claude/great-dijkstra-2yfhmx-riparazione`. Riparatori `…-riparazione-mNN`, collaudatori `…-riparazione-kNN`, controllori `…-riparazione-cNN`.

## Chi parla con Nicola
- L'AD, nella sessione `session_015BmpnWFwbHRBXuK9B7HRYz`. Le fermate e l'esito gli arrivano con `send_message`, nei quattro blocchi, coi due costi (la tua sessione e il lavoro) e la percentuale stimata della settimana.
- La FERMATA 1 è già fatta: Nicola ha visto perimetro, squadre, stima e tetto, e ha dato il via.

## Il costo per chiusa (regola 1 del 21/11), calcolato dalla regia alle 13:25
- R04-R06 senza ultracode: circa 95 $ per 10-15 chiuse, circa 7,5 $ a chiusa.
- R01-R03 con ultracode: circa 215 $ per circa 12 chiuse, circa 18 $ a chiusa; campagna circa 310 $, sopra il tetto.
- R01-R03 senza ultracode: circa 130 $, circa 11 $ a chiusa; campagna circa 225 $, dentro il tetto.
- Sopra 12 $ decide Nicola: chiesto all'AD. Intanto partono R04-R06.

## Cosa resta (da qui riparte la regia)
1. ~~F0 passi 5-6~~ fatti (regista `session_015BmpnXbfHGRgmfetKM2erg`). PR in bozza: vedi `sessioni.json`.
2. F1: aperti R04-R06; R01-R03 aspettano la risposta di Nicola su ultracode. Poi sorveglianza, F2 collaudi (K01 per R04-R06, K02 per R01-R03), F3 unione, FERMATA 2 all'AD.
3. Dopo l'onda 1: la corsia delle 8 voci sui file condivisi, poi il controllore finale.
