---
tipo: passaggio-di-regia
campagna: 2026-12-11-duecento (onda 3: leggeri e difetto legale, aperta)
da: session_015BmpnVTDU4xFfiCSWWCecn (regia dodicesimo, aperta alle 00:19, passa la mano a 340 mila token)
data: 2026-12-12 01:01
---

# Passaggio della regia · dodicesimo · onda 3 a metà collaudo

## In parole semplici
Questo è il passaggio della regia dei difetti del sito, con l'onda 3 a metà dei collaudi.
Sei riparatori su undici hanno finito e sono collaudati o in collaudo; quattro collaudatori sono aperti.
Esempio: D06 ha finito, K10 l'ha collaudato, ne reggono 7 voci su 10.

## Cosa cambia per te
Niente: la regia tredicesimo continua da qui. Il costo per chiuso resta sotto i 12 $.

## Cosa devi fare
Niente adesso. A fine onda arriva una lista di scelte, più una fermata legale (sotto).

## Cosa non ho verificato
Il giudizio dei collaudatori voce per voce: ho controllato solo che i loro referti passino il programma.
La CI della richiesta di unione ad-mycity#1331 dopo l'unione di main (e0fa89b3f).

## Dettagli tecnici

### Lo stato alle 01:00 del 12/12
- ad-mycity: ramo `claude/gallant-babbage-b7k53y-duecento`, main unita alle 00:58 (e0fa89b3f, conflitti su LAVORO-APERTO,
  STATO e radiografia-in-corsa.json risolti tenendo i due lati), cherry-pick dell'AD aa9f90b6b (LAVORO-APERTO 182 mila caratteri).
- Sito: clone in /home/user/mycity (superficiale). Integrazione ferma a 1ec81c9b.
- Catena di riserva: `trig_018MfeBJ9hwowWEKV93BVCqi` alle 01:30. **Cancellala** quando hai la tua catena.
  La mia catena `trig_01KAGYJreRT8vN3RJhAbM4so` è scattata alle 00:59 ed è finita.

### Riparatori (id in sessioni.json)
| | stato | collaudo |
|---|---|---|
| D01 R01 | al lavoro, referto ⏳ | — |
| D02 R02 | riaperta: giro di correzione su R02-003 (rompe_altro) e R02-004 | K08, poi ricollaudo da K08 |
| D03 R03 | finita, 15 su 16, punta 30746a30 | K09 (aggiunta per messaggio) |
| D04 R04 | al lavoro, referto ⏳ | — |
| D05 R05 | al lavoro, referto ⏳ | → K10 (mandale un messaggio) |
| D06 R06 | finita, punta 7556cd3b | K10 fatto: 7 reggono, 1 parziale |
| D07 R07 | finita, punta 2b0013ba; guardia rossa solo sulla prova del sorvegliante :179, approvata dalla regia | K09 |
| D08 R08 | finita, punta 40f15e8f | K09 |
| D09 R09 | referto ancora vecchio | → K10 (mandale un messaggio) |
| D10 R10 | finita e archiviata | K08 fatto: 6 reggono, 1 parziale |
| D11 R11 | riaperta: giro di correzione su R11-013 | K08 fatto: 9 reggono, 2 parziali, 1 non_regge (004, firma Nicola) |
| G01 | riaperta: giro di correzione sulle tre rotture di K11 | K11: rompe_altro, poi ricollaudo da K11 |

Collaudatori aperti: K08 (session_015BmpnW5cj2TY2NjWfzi9vF, aspetta i ricollaudi di D02 e D11), K09 (session_015BmpnZSip9Juj72RkCieFi,
R07 R08 R03, ramo non ancora spinto alle 00:59), K10 (session_015BmpnVUwPpzoWCqwNFaddk, libero per D05 e D09), K11
(session_015BmpnYQjUkyQXAyLQX9PSc, ricollaudo di G01). K11 sta in legale/sessioni.json, gli altri in leggeri/sessioni.json.
**Gli id dei collaudatori: scrivi anche a loro il tuo id**, oltre che a D01-D05, D07-D09, D11 e G01.

### Inciampo nuovo
`create_session` con lo sha abbreviato non parte (ref_not_found): il primo K10 è morto così, archiviato. Usa sempre lo sha intero.

### Per la lista di fine onda (scelte di Nicola)
- Voci fatte solo di prove (rimessa_a_mano non firmata): R01-007, R02-005, R02-007, R05-008, R06-007, R07-006, R07-008,
  R09-008, R10-006, R11-001.
- R11-004: prova comune che non torna rossa (come R05-004): serve una firma.
- R08-007 (cosa scrivere al negozio che si cancella col pagamento fermo), R06-002 (cosa vuol dire «online»),
  R03-006/011/015 (finestra di 3 ore, 500 sul giro scaduti, allarmi a 24 ore).
- **Fermata legale (G01):** K11 ha trovato due gravi nuovi. La lista delle parole del gioco lascia passare marchi
  (William Hill, PokerStars, sala giochi, quote, slots, vape, omoglifi, hashtag col trattino basso), e una sala intestata
  a un marchio si pubblicizza perché il nome si toglie prima del controllo. Allargare la lista è una scelta legale e di
  prodotto: va a Nicola. Più il grave visto da G01: lib/products/controllo-della-scheda.ts:164.

### Costi
- Regia dodicesimo: 9,49 $ (cost_usd alle 00:59). Regia undicesimo: 12,81 $.
- Riparatori finiti: D02 8,46 · D10 9,22 · D11 9,52 · D07 12,06 · D08 8,49 · D03 10,30 · D06 21,06 · G01 21,40.
- Lavoro noto dell'onda circa 123 $ (con le due regie), circa 4,1% della settimana. Tetto onda 430 $. Quota allowed.

### Il prossimo passo (regia tredicesimo)
1. Scrivi il tuo id a tutte le figlie aperte (sopra), cancella la riserva, fai partire la tua catena ogni 30 minuti.
2. D05 e D09 finiti → messaggio a K10 con ramo, punta e testa. D01 e D04 → un K nuovo (sha intero!) o K09 se libero.
3. Ricollaudi: D02 e D11 → K08; G01 → K11.
4. Unione nell'integrazione, `npm run verify`, controllore, `applica`, riga in `misure.json`, esito e lista delle scelte all'AD.
