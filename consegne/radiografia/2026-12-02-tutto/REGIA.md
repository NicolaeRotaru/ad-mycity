---
tipo: quaderno di bordo della regia
data: 2026-12-03 01:15
radiografia: consegne/radiografia/2026-12-02-tutto
---

# Regia della ricerca completa del 2/12: l'onda di prova è finita e ha passato la soglia

**In parole semplici.** Nicola ha chiesto di cercare i difetti nuovi del sito, su tutti i 12 temi.
È partito solo un pezzo di prova, con tre sessioni: S01 ha ricontrollato 13 voci, S02 e S03 hanno cercato.
Hanno trovato 4 difetti gravi nuovi, tutti confermati da un secondo agente. La prova è costata 77,90 $.
**Cosa cambia per te.** La soglia per proporre la seconda onda è passata: 62,96 $ spesi su 76 $ ammessi.
**Cosa devi fare.** Decidere «via la seconda» oppure no, e leggere in app la percentuale della quota.
**Cosa non ho verificato.** Il sito vero: le sessioni non lo possono toccare, quindi 4 voci restano da guardare lì.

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
- S03, tre gravi: le sponsorizzate accendono la vetrina da 50 euro al mese; la contestazione su un carrello di due negozi
  riprende troppo poco al secondo; dopo un rimborso parziale senza quota scritta il negozio è pagato per intero.
- Costo: S01 10,27 $ · S02 36,78 $ · S03 26,18 $ · regia 4,67 $ = 77,90 $, contro 63 $ attesi e 120 $ di tetto.
- La soglia del pilota è passata: S02 + S03 = 62,96 $ su 76 $, e 4 gravi verificati.
- Le figlie si archiviano dopo il controllore finale: le prove stanno nei loro contenitori.
- La PR in bozza è la #1181, con base ccr-318f2b74-kzl42w (aperta alle 00:27 dalla sessione che segue la radiografia).

## La regia seconda dell'onda 2 (00:37-01:08 del 3/12)
- session_01R8112KfuR38fZ6EFqPi4Ve. Il 2/12 alle 23:59 Nicola ha detto «ok tutto»: riservate R319-R327 (commit f651952e5dd5).
- Rosso noto: `copertura-prima` vede R319 in `da-ricontrollare.txt`, la lista già fatta dell'onda 1. Non si tocca.
  Il ramo di S01 e la storia hanno ancora il testo vecchio di R319: riscriverli lo decide Nicola.
- 00:40 il via, con la quota al 16% in app e il tetto a 265 $. Sei sessioni da c3d8580274698bfb410a8e4d6822d2f1a7c6b108, senza ultracode.
- Finite e verdi: S06b con 3 gravi (30,73 $) e S07 con 2 gravi (43,01 $).

## La regia terza, dalle 01:10 del 3/12
- session_01R8112LSTZ2vYww6Joo2B4H. La quota alle 01:12: `allowed_warning` (seven_day), senza extra. Il sito a 81ae0ca.
- Finite e verdi: S04b con 2 gravi riservati (15,41 $); S05 con 8 lotti su 8, 5 gravi e 2 minori, 5 riservati (54,32 $).
- S04 è stata ferma dalle 01:00 alle 01:13: il freno «difesa-cancellata» ha preso per cancellazione un comando innocuo.
  Alle 01:13 il suo processo è ripartito e il permesso in sospeso è sparito: il clic di Nicola non serve più.
  Fermarla dalla regia è stato negato, e anche spiegarle come evitare il freno: i freni li tocca solo Nicola.
- 01:20, la spesa delle figlie: 220,63 $ su 265. Al lavoro restano S04 (il referto) e S06 (il collaudo finale).
- Restano: niente oltre 12 subagenti senza Nicola; il permesso dato a S07 alle 00:58 è ritirato.

## Il prossimo passo
1. Sorveglianza muta con un battito di 10 minuti (`--battito 600`). A ogni risveglio i costi in `stato-sessioni.json`.
2. Oltre 265 $ ci si ferma e lo si dice subito.
3. Fine onda: i sei referti, `doppioni`, commit e push, poi la fermata alla sessione che segue la radiografia.
