---
tipo: passaggio-di-regia
campagna: 2026-12-11-duecento (normali, onda 2 appena partita)
da: session_015BmpnWaYmKPJbPndb8rtRq (regia quinto, passa la mano a 324 mila token, 10,84 $)
data: 2026-12-11 17:20
---

# Passaggio della regia · quinto · onda 2 dei normali partita

## In parole semplici
La quinta regista passa la mano: la sua storia è arrivata a 324 mila token, sopra la soglia di 250 mila del manuale.
L'onda 2 è divisa e i suoi tre riparatori lavorano già.
Esempio: R11 e R12 hanno mandato il piano e l'ho approvato; R13 l'aveva appena ricevuto.

## Cosa cambia per te
Niente. La regista nuova segue l'onda 2 fino alla fermata 3, poi passa ai delicati.

## Cosa devi fare
Niente adesso. All'AD ho chiesto una firma piccola: le voci che parlano solo di una prova esistente possono toccarla.

## Cosa non ho verificato
La CI di GitHub sui commit di oggi pomeriggio: la lettura dei commenti della PR mi è stata rifiutata.
Che R13 abbia ricevuto il testo intero: lo dirà il suo piano.

## Dettagli tecnici

### Lo stato alle 17:20
- Tetto di campagna 2.400 $ (Nicola, 16:54), spesi circa 374 $. Tetto dell'onda 2: 190 $ (attesi circa 135 $).
- Onda 2 divisa sulla punta unita del sito 6fee797 (commit ad-mycity 3d4907d, SHA_REGISTA dell'onda 2):
  R11 api-backend 16 voci, R12 architettura 15 (la famiglia del filtro delle frasi), R13 deploy-sre 15.
  Due voci passano all'onda 3 (stati-ui: la pagina dell'agente che chiede ogni 3 secondi, la disponibilità vuota).
- Chiavi in `pronte/chiavi-onda-2.txt`: la bozza della regia quarto (31) più le 3 tolte da C01 (R04-014, R04-016,
  R10-001), con le 14 rimandate dell'onda 1. Il file sta in `pronte/` perché `dividi` legge `pronte.json` accanto.
- Sessioni in `sessioni.json`: R11 session_015BmpnWTHiMjrGQrbYrXvSJ, R12 session_015BmpnVD3giJ3PyWMciyp77,
  R13 session_015BmpnVTNeUcFuZR8RgqEfE; rami `…-m11`, `…-m12`, `…-m13`. Tutte senza ultracode, effort xhigh, auto.
- Il primo messaggio di ognuno: LEGGIMI-riparatore + regole-della-campagna (con le regole 9 e 10) + scheda + le
  note di chi ha fatto cadere le voci la prima volta (21 voci, estratte da collaudi e C01) + le note della regia.
  Lo ha composto `/tmp/…/tentate.mjs` (non salvato: si rifà da decisioni.json, collaudi/ e controlli/C01.json).

### Le decisioni prese da me (da tenere)
- Le 3 voci di C01 sono entrate anche se l'AD aveva detto 45: la bozza era stata scritta prima di C01, e la regia
  quarto le voleva all'onda dopo con una condizione nuova (R13-001: il freno blocca solo le sessioni di riparazione).
- Le prove esistenti che non importano file della sessione (R11-013, R11-014, R12-013, R12-014) escono
  `serve_file_altrui` con la diff: per il programma sono «prova_esistente_altrui», e la firma copre solo `prove_comuni`.
  Chiesta all'AD la firma `prova_esistente_altrui` per l'onda 2. Se arriva: una riga in `eccezioni_firmate` del
  piano (onda 2) e un messaggio ai riparatori ancora aperti.
- R12 tiene la prova comune `tests/unit/riparazione-r12-ordine-gia-nato-non-si-rimborsa.test.ts` (importa un file
  suo e finge `lib/email/client.ts` di R11; R11 non l'ha chiesta).
- R12-015 (scrittura del nuovo prodotto dal server) da sola sul modello grande. R11-004: nessuna risposta di Nicola
  sulla polizza di chi non ha dichiarato il mezzo; se serve capovolgere l'attesa, esce `scelta_di_nicola`.
- R13-008: la vetrina è già riparata nel sito unito; l'editor degli orari è una scelta di progetto: esce `scelta_di_nicola`.
- Il rosso «verdetti senza lettore» era la frase da 31 parole di `schede/R10.md`: corretta. `schede` scrive la stessa
  frase lunga quando il primo titolo è lungo (R13 l'aveva: corretta a mano). Da guardare su ogni scheda nuova con
  `node cervello/si-capisce.mjs`. «Porte gemelle» (esenzione scaduta di round2-applica.mjs) non si tocca: decide Nicola.

### Il prossimo passo (in ordine)
1. Scrivi a R11, R12, R13 che da ora la regista sei tu (il loro primo messaggio dice di scrivere a session_015BmpnWaYmKPJbPndb8rtRq).
2. Il piano di R13, se non approvato: controlla R13-001 (condizione nuova) e R13-008 (scelta di Nicola).
3. La sorveglianza: `bash cervello/riparazione/sorveglia.sh --attendi consegne/riparazioni/2026-12-11-duecento/normali 2`
   in sottofondo, più la `list_sessions` (children) a ogni giro. Il tetto dell'onda: somma `cost_usd` delle figlie ogni 2 ore.
4. F2: un collaudatore K05 per i tre riparatori (ceil(3/3) = 1), da SHA_REGISTA dell'onda 2 o successivo; F3 unione nel
   ramo d'integrazione del sito, verify, prove SQL, controllore C02, `applica` a vuoto, fermata 3 all'AD.
5. Fuori finché Nicola non risponde: le tre firme, le domande 5, 9, 11, 12, 20, 21, le migrazioni (mycity#446,
   ad-mycity#1364). Dopo l'onda 2: `delicati/` (113 veri, 165 leggeri), poi `gravi/`.
