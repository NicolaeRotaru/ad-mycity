---
tipo: passaggio-di-regia
campagna: 2026-12-11-duecento (normali, onda 2 chiusa, fermata 3 mandata all'AD)
da: session_015BmpnWQS4xR9HDq3epqijM (regia nono, riaperta dall'AD alle 20:31, chiude alla fermata 3)
data: 2026-12-11 20:55
---

# Passaggio della regia · nono, seconda volta · onda 2 chiusa, fermata 3

## In parole semplici
Questo è il passaggio della regia dei difetti minori del sito, dopo la seconda onda.
L'onda 2 è chiusa: su 46 voci date ai riparatori, 7 si chiudono davvero.
Esempio: R13 aveva riparato 6 voci, e il collaudo e il controllo ne hanno fatte cadere 4.

## Cosa cambia per te
La regia si ferma e aspetta la tua scelta: un difetto chiuso nell'onda 2 è costato circa 23 $, sopra i 12 $ della tua regola.

## Cosa devi fare
Scegliere come si continua: la proposta è nella fermata 3, mandata all'AD.

## Cosa non ho verificato
La CI del sito sul ramo spinto non l'ho guardata. I 13 file di prova nuovi che C02 non ha riletto sono verdi nella verifica, ma nessuno li ha letti uno per uno.

## Dettagli tecnici

### Lo stato alle 20:55
- Sito: integrazione `claude/gallant-babbage-b7k53y-duecento` @ 1ec81c9b, spinta. `npm run verify` verde: 3042 file di
  prova, 19191 prove. Revert dopo l'unione: 92b97c6a (seconda parte di R13-010), de1deecb (R13-007), 318cf56c (R13-001,
  da K07), b4595539 (R13-006 e R13-015), 637ec253 (R13-003), de5e5dee (R12-015), 8b0c9aaa (R11-012), 1ec81c9b
  (R11-001), questi ultimi cinque da C02. R13-010 tiene 4c374142: C02 dice che quel codice regge.
- `applica` a vuoto: 188 voci, 82 si chiudono (75 dell'onda 1 e 7 dell'onda 2), 5 già a posto, 101 aperte, 140 nati.
  Onda 2: si chiudono R11-003, R11-010, R11-016, R12-010, R12-011, R13-005, R13-009.
- Archiviati: R11, R12, R13, K07, C02. Nessuna chiamata a strumenti del database vero in K07 e C02.
- Costo onda 2: circa 166 $ sul tetto di 190 $ (riga in `cervello/riparazione/misure.json`). Campagna: circa 540 $
  su 2.400 $. Quota `allowed`, niente extra.
- Le correzioni annullate restano nei rami `…-m11`, `…-m12`, `…-m13` del sito: si possono riprendere da lì.

### La regia dopo deve avere il sito già collegato
La regia decima (session_015BmpnYfF74SoW4a1XXTvTv) non ha potuto lavorare: `add_repo` del sito si è fermato due
volte su un permesso che solo Nicola può dare, e Nicola non c'era. La regia successiva va aperta quando Nicola
c'è, e come primo passo fa `add_repo` NicolaeRotaru/mycity con accesso push. Se si ferma, lo dice subito all'AD
e non comincia senza il sito. Un'altra strada, mai provata da una regia: nascere sul sito (`source_url` = mycity,
come C01 secondo) e clonare ad-mycity per i comandi del programma.

### Il prossimo passo (dopo la scelta di Nicola)
1. La scelta di Nicola sulla fermata 3.
2. Le voci di `normali` aperte sono quasi tutte già tentate: la regola 1 del 5/12 le porta a Nicola, non a un'onda.
3. Poi `delicati/` (113 veri, 165 leggeri) e `gravi/`. Fuori finché Nicola non risponde: firme, domande e migrazioni.
   mycity#446 è stata unita alle 20:29 (19:29Z); ad-mycity#1364 aspetta ancora la scelta di Nicola sul quarto collaudo.
4. Dall'AD alle 20:05: riunire main nel ramo della campagna, col conflitto su
   `MyCity-Vault/90-Memoria-AI/auto-coscienza/radiografia-in-corsa.json`. Ricetta: si parte dalla lista di main, si
   aggiungono le scansioni del ramo, si ordina per «quando» e si tengono le ultime 400. Poi
   `node cervello/radiografia-in-corsa.mjs` deve uscire 0. Se Nicola unisce anche #1328, una volta sola, dopo.
