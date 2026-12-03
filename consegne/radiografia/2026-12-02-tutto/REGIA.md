---
tipo: quaderno di bordo della regia
data: 2026-12-03 01:31
radiografia: consegne/radiografia/2026-12-02-tutto
---
# Regia della ricerca completa del 2/12: l'onda 2 sta finendo

> **In due righe.** L'onda 2 è finita: sei sessioni, 22 difetti nuovi, 237,35 $ spesi su un tetto di 265 $.
> Adesso c'è la fermata 2. Le onde 3 e 4 partono solo col via di Nicola.

**In parole semplici.** Nicola ha chiesto di cercare i difetti nuovi del sito, su 12 temi in 18 sessioni. L'onda 1 era la prova.
**Cosa cambia per te.** Ogni sessione finita ha il referto verde sul ramo. Per esempio S05 ha 7 difetti, e 5 sono riservati.
**Cosa devi fare.** Nicola decide se far partire l'onda 3, e legge in app la percentuale della quota.
**Cosa non ho verificato.** Il sito vero. Le sessioni guardano solo la copia: i difetti legati alla produzione restano da guardare lì.

## Le scelte di Nicola
- 2/12 23:40 (nella sessione vecchia, dopo aver letto `consegne/audit/2026-12-02-spiegarsi-meglio/dopo.md`): la
  proposta era «partire solo con un primo pezzo di prova da circa 92 $, con un limite di 120 $» e la soglia qui sotto.
- 2/12 23:47 (sessione dell'AD session_01R8112L31fJmucFZHCncKHk): «risolvi ciò che devi risolvere e parti con la
  radiografia». L'AD lo legge come via all'onda 1 sola, col tetto di 120 $ e la soglia proposta.
- 3/12 00:28 (alla sessione che segue la radiografia, session_01R8112KPe7SVAxXo41DnPTp): «sì» alla seconda onda.
  Le sei sessioni si aprono solo quando arriva la percentuale della quota letta da Nicola in app (regola ㉗).
- NON firmato: le onde 3 e 4. Servono il loro via e la percentuale della quota letta in app (regola ㉗),
  perché da lì in poi la spesa supera i 100 $.

## La soglia del pilota (scritta prima del via, regola 4)
La seconda onda si propone a Nicola solo se tutte e due sono vere:
1. S02 e S03 insieme sono costate al massimo il doppio della loro stima: 2 × 38 $ = 76 $.
2. Hanno portato almeno un bloccante o un grave nuovo, verificato da un agente che non l'ha trovato.
Se una delle due manca, ci si ferma e si porta a Nicola il conto vero. Il tetto dell'onda 1 è 120 $ e non si alza.

## Le scelte dell'AD
- Profilo `tutto`, come nel passaggio. Il ricontrollo largo è appena fatto (2/12, PR #1172): qui S01 ha solo le 13
  voci che il prepasso non ha potuto decidere.
- Ultracode `no` su tutte: il 26/11 e il 2/12 `create_session` ha rifiutato «/effort», e mandato dopo arriva come testo.
- Minori aperti 246 (soglia 100): niente minori nuovi (regola ⑳). Si cercano solo bloccanti e gravi.
- Palestra: il profilo `tutto` non la chiede. Non fatta.
- Il ramo parte da `ccr-318f2b74-kzl42w` (PR #1172 non ancora unita), così il registro è quello del ricontrollo.

## I numeri
- Sito `81ae0ca93700328c5b55df471ea677f696b240ab` (lo stesso del preventivo della sessione vecchia).
- 18 sessioni in 4 onde: S01 S02 S03 | S04 S04b S05 S06 S06b S07 | S08 S09 S10 S10b S10c S11 | S12 S12b S12c.
- Prepasso: 23 voci, 10 tenute aperte dal programma, 13 agli agenti. 97 lotti, 36 verificatori attesi.
- Preventivo senza ultracode: 478 · 600 · 1.194 $, circa il 20% della settimana (30,5 $ a punto, da rimisurare).
- Per onda: 63 · 229 · 191 · 116 $. Onda 1: S01 3,67 $ · S02 21,5 $ (17-43) · S03 16,5 $ (13-33), più la regia.
- Quota alle 23:45: `status allowed`, `isUsingOverage false`.

## L'onda 1, finita alle 00:15 del 3/12
- Regia session_01R8112LAjG5haaZNvdizDgE. SHA_REGISTA b3642f9b6fef3d21a9b265052653c10b47ca9648. Gli id in `sessioni.json`.
- S01, S02 e S03 aperte alle 23:39 senza ultracode, finite fra le 23:54 e le 00:13. Referti verdi, `doppioni` verde.
- S01 ha ricontrollato 13 voci: nessuna chiusa, 7 cambiate, 2 ancora vere, 4 legate alla produzione. Una è una falla:
  i dettagli solo nella chat di S01, eventi 44ca320a-57a3-463c-ab3b-5fcd1d7c7be3 e fdf6f801-cf06-465e-b365-3912a4289842.
- S02, un grave: un ritiro pagato in contanti e poi rimborsato lascia i soldi al negozio. Pubblico come la gemella: decide il CF.
- S03, tre gravi. Le sponsorizzate accendono anche la vetrina da 50 euro al mese.
  Una contestazione su un carrello di due negozi riprende troppo poco al secondo negozio.
  Dopo un rimborso parziale senza la quota scritta, il negozio viene pagato per intero.
- Costo: S01 10,27 $ · S02 36,78 $ · S03 26,18 $ · regia 4,67 $ = 77,90 $, contro 63 $ attesi e 120 $ di tetto.
- La soglia del pilota è passata: S02 + S03 = 62,96 $ su 76 $, e 4 gravi verificati.
- Nessuna figlia, dell'onda 1 o della 2, si archivia prima del controllore finale: le prove stanno nei loro contenitori.
- La PR in bozza è la #1181, con base ccr-318f2b74-kzl42w (aperta alle 00:27 dalla sessione che segue la radiografia).

## La regia seconda dell'onda 2 (00:37-01:08 del 3/12)
- session_01R8112KfuR38fZ6EFqPi4Ve. Il 2/12 alle 23:59 Nicola ha detto «ok tutto»: riservate R319-R327 (commit f651952e5dd5).
- Rosso noto: `copertura-prima` vede R319 in `da-ricontrollare.txt`, la lista già fatta dell'onda 1. Non si tocca.
  Il ramo di S01 e la storia hanno ancora il testo vecchio di R319: riscriverli lo decide Nicola.
- 00:40 il via, con la quota al 16% in app e il tetto a 265 $. Sei sessioni da c3d8580274698bfb410a8e4d6822d2f1a7c6b108, senza ultracode.
- S06b ha finito, verde: 3 gravi, 30,73 $. Anche S07: 2 gravi, 43,01 $.

## La regia terza, dalle 01:10 del 3/12
- session_01R8112LSTZ2vYww6Joo2B4H. La quota alle 01:12: `allowed_warning` (seven_day), senza extra. Il sito a 81ae0ca.
- S04 è stata ferma dalle 01:00 alle 01:13: un freno ha preso per cancellazione un comando innocuo. Poi è ripartita.
  Fermarla dalla regia è stato negato, e anche spiegarle come evitare il freno: i freni li tocca solo Nicola.
- 01:30, l'onda 2 è finita. I sei referti sono verdi e stanno in `referti/`. `doppioni` è verde: 26 difetti tenuti.
- L'onda 2 ha 22 difetti: 15 gravi e 7 minori, nessun bloccante. 14 sono falle riservate, coi dettagli solo nelle chat.
  Per sessione: S04 7 (41,16 $), S04b 2 (15,41 $), S05 7 (54,32 $), S06 1 (39,18 $), S06b 3 (30,73 $), S07 2 (43,01 $).
- La spesa: figlie 223,81 $ più la regia seconda 13,54 $. Fa 237,35 $, contro 229 $ attesi e 265 $ di tetto.
- Per il controllore finale: il bollino DOP di S06b-003 e di S07-004 sembra lo stesso difetto, ma `doppioni` non lo vede.

## Il prossimo passo
1. La fermata 2 alla sessione che segue la radiografia, con le domande e le note per il controllore finale.
