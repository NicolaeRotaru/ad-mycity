---
tipo: passaggio-di-regia
campagna: 2026-12-11-duecento (onda 3: leggeri e difetto legale, aperta)
da: session_015BmpnXiajzWaDorpNyMkV4 (regia undicesimo, aperta alle 23:18, passa la mano a 362 mila token)
data: 2026-12-12 00:18
---

# Passaggio della regia · undicesimo · onda 3 al lavoro

## In parole semplici
Questo è il passaggio della regia dei difetti del sito, a onda 3 aperta.
Dodici riparatori stanno lavorando: G01 sul difetto legale, D01-D11 su 126 difetti leggeri.
Esempio: D06 ha già riparato i suoi due lotti e il suo collaudo interno è in corso.

## Cosa cambia per te
Niente: la regia nuova continua da qui, senza fermate finché un chiuso costa meno di 12 $.

## Cosa devi fare
Niente adesso. A fine onda ti arriva una scelta: le voci fatte solo di prove.

## Cosa non ho verificato
Il codice dei riparatori: nessun ramo è ancora finito davvero. La CI della richiesta di unione dopo gli ultimi commit.

## Dettagli tecnici

### Lo stato alle 00:18 del 12/12
- ad-mycity: ramo `claude/gallant-babbage-b7k53y-duecento`, main unito (dcc7b344), PR in bozza ad-mycity#1331.
  Sopra: cancello dello stop con le schede in sotto-cartella (383cbd8d, riesaminato da un revisore nuovo, 0 difetti,
  registrato in radiografia-in-corsa), STATO.md dell'AD ripreso (b56880ae).
- Sito: integrazione `claude/gallant-babbage-b7k53y-duecento` ferma a 1ec81c9b. Clone in /home/user/mycity (superficiale).
- Onda 3, cartella `leggeri/` (onda 1 del programma), partenza aa6ec049, base del sito 1ec81c9b:
  D01-D11 = R01-R11, rami `claude/gallant-babbage-b7k53y-duecento-leggeri-mNN`, id in `leggeri/sessioni.json`.
  39 leggeri restano per l'onda dopo. Tetto onda 430 $, atteso circa 355 $.
- G01 in `legale/` (scheda scritta a mano, fuori dal programma: valida-referto non si applica), ramo `…-duecento-g01`,
  session_015BmpnXKYufGub7z4gFx6va. Va collaudata da un collaudatore suo (K nuovo, sul ramo g01).
- Tutti i 12 piani approvati. Nessuna figlia ha ultracode: create_session rifiuta un primo messaggio con «/».
- Costo di questa regia: 6,26 $ (cost_usd alle 00:16). Quota «allowed», niente extra.

### I due inciampi da sapere
1. **Referti con lo stesso nome.** La base 1ec81c9b ha `.riparazione/referto-R01.json` … `R13.json` dei normali.
   I leggeri si chiamano R01-R11: finché un riparatore non sostituisce il suo, `sorveglia.sh` dice «ha finito» con
   chiavi sbagliate. Avvisati tutti alle 00:17: sostituire per intero. All'unione dei leggeri questi file
   sull'integrazione cambiano: le copie dei normali stanno in `normali/referti/`.
2. **Voci fatte solo di prove.** rimessa_a_mano non è firmata: escono parziali, col mutante nella nota. Sono almeno
   R01-007, R02-005, R02-007, R05-008, R06-007, R06-008, R07-006, R07-008, R09-008, R10-006, R11-001. A fine onda
   si porta a Nicola una scelta sola. R06-008 esce invece «serve file altrui» (prova di un'altra sessione, revert).

### Il prossimo passo (regia dodicesimo)
1. Scrivi a G01 e D01-D11 il tuo id: i loro messaggi oggi arrivano alla regia undicesimo.
2. Cancella la catena di riserva `trig_01Rwdt3hoE9UTrwpDd35Hk7s` (delete_trigger) e fai partire la tua, ogni 30 minuti.
3. Collaudi a catena senza ultracode (un K per 2-3 riparatori, `normali/collaudi/` come stampo), K a parte per G01.
4. Unione nell'integrazione, `npm run verify`, controllore, `applica`, riga in `misure.json`, esito all'AD.

### Dopo le 00:18 (aggiunto alle 00:29, prima di passare la mano davvero)
- Finiti e archiviati (prima del collaudo, per liberare posti alla regia nuova; si riaprono con unarchive se K chiede correzioni):
  D10 (R10) testa 825172ab, 6 riparati su 9, 9,22 $ · D02 (R02) testa 84fd41e, 3 riparati su 10, 8,46 $ ·
  D11 (R11) testa 6856d03a, 9 riparati su 14, 9,52 $. Righe nel diario della sorveglianza.
- D03: due commit con due voci ciascuno citavano un id solo (R03-002 e R03-012 mancanti nel messaggio). Strada data:
  revert e cherry-pick con i due id nel messaggio, campo commit sul cherry-pick, rimessa e verify rifatti.
- D06: revert di R06-008 (serve_file_altrui) e di R06-002 (scelta di Nicola), guardia verde, giro di correzione in corso.
- Alle 00:28 la regia dodicesimo (session_015BmpnVTDU4xFfiCSWWCecn) ha preso i riparatori. La catena di riserva
  trig_01Rwdt3hoE9UTrwpDd35Hk7s l'ha cancellata la regia undicesimo.
