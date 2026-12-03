---
tipo: quaderno di bordo della regia
data: 2026-12-03 02:07
radiografia: consegne/radiografia/2026-12-02-tutto
---
# Regia della ricerca completa del 2/12: l'onda 2 sta finendo

> **In due righe.** L'onda 2 è finita: sei sessioni, 22 difetti nuovi, 237,35 $ spesi su un tetto di 265 $.
> La fermata 2 è fatta. Alle 01:50 Nicola ha risposto ai referti, ma non ha ancora deciso sulla terza onda.

**In parole semplici.** Nicola ha chiesto di cercare i difetti nuovi del sito, su 12 temi in 18 sessioni. L'onda 1 era la prova.
**Cosa cambia per te.** Ogni sessione finita ha il referto verde sul ramo. Per esempio S05 ha 7 difetti, e 5 sono riservati.
**Cosa devi fare.** Nicola decide se far partire l'onda 3, e legge in app la percentuale della quota.
**Cosa non ho verificato.** Il sito vero. Le sessioni guardano solo la copia: i difetti legati alla produzione restano da guardare lì.

## Le scelte di Nicola
- 2/12 23:47 (sessione dell'AD session_01R8112L31fJmucFZHCncKHk): «risolvi ciò che devi risolvere e parti con la radiografia».
  Vale come via all'onda 1 sola: una prova da circa 92 $, col tetto di 120 $ e la soglia del pilota.
- 3/12 00:28 (alla sessione che segue la radiografia, session_01R8112KPe7SVAxXo41DnPTp): «sì» alla seconda onda.
  Le sei sessioni si aprono solo quando arriva la percentuale della quota letta da Nicola in app (regola ㉗).
- NON firmate: le onde 3 e 4. Alle 01:50 del 3/12 Nicola non ha ancora deciso: servono il via e la quota letta in app.

## Le scelte dell'AD
- Profilo `tutto`, come nel passaggio. Il ricontrollo largo è appena fatto (2/12, PR #1172): qui S01 ha solo le 13
  voci che il prepasso non ha potuto decidere.
- Ultracode `no` su tutte: il 26/11 e il 2/12 `create_session` ha rifiutato «/effort», e mandato dopo arriva come testo.
- Minori aperti 246 (soglia 100): niente minori nuovi (regola ⑳). Si cercano solo bloccanti e gravi.

## I numeri
- Sito `81ae0ca93700328c5b55df471ea677f696b240ab` (lo stesso del preventivo della sessione vecchia).
- 18 sessioni in 4 onde: S01 S02 S03 | S04 S04b S05 S06 S06b S07 | S08 S09 S10 S10b S10c S11 | S12 S12b S12c.
- Preventivo senza ultracode: 478 · 600 · 1.194 $, circa il 20% della settimana. Per onda: 63 · 229 · 191 · 116 $.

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
- La soglia del pilota, scritta prima del via: al massimo 76 $ per S02 e S03, e almeno un grave verificato.
  È passata: 62,96 $ e 4 gravi verificati.
- Nessuna figlia, dell'onda 1 o della 2, si archivia prima del controllore finale: le prove stanno nei loro contenitori.
- La PR in bozza è la #1181, aperta alle 00:27. La base è ccr-318f2b74-kzl42w, il ramo del ricontrollo della PR #1172.

## La regia seconda dell'onda 2 (00:37-01:08 del 3/12)
- session_01R8112KfuR38fZ6EFqPi4Ve. Il 2/12 alle 23:59 Nicola ha detto «ok tutto»: riservate R319-R327 (commit f651952e5dd5).
- Rosso noto: `copertura-prima` vede R319 nella lista già fatta dell'onda 1. Nel ramo di S01 e nella storia R319 ha ancora il testo vecchio: riscriverlo lo decide Nicola.
- 00:40 il via, con la quota al 16% in app e il tetto a 265 $. Sei sessioni da c3d8580274698bfb410a8e4d6822d2f1a7c6b108, senza ultracode.

## La regia terza, dalle 01:10 del 3/12
- session_01R8112LSTZ2vYww6Joo2B4H. La quota alle 01:12: `allowed_warning` (seven_day), senza extra. Il sito a 81ae0ca.
- S04 è stata ferma dalle 01:00 alle 01:13: un freno ha preso per cancellazione un comando innocuo. Fermarla mi è stato negato.
- 01:30, l'onda 2 è finita. I sei referti sono verdi e stanno in `referti/`. `doppioni` è verde: 26 difetti tenuti.
- L'onda 2 ha 22 difetti: 15 gravi e 7 minori, nessuno del livello più alto. 14 sono falle riservate, coi dettagli solo nelle chat.
  Per sessione: S04 7 (41,16 $), S04b 2 (15,41 $), S05 7 (54,32 $), S06 1 (39,18 $), S06b 3 (30,73 $), S07 2 (43,01 $).
- La spesa: figlie 223,81 $ più la regia seconda 13,54 $. Fa 237,35 $, contro 229 $ attesi e 265 $ di tetto.
- Per il controllore finale: il bollino DOP di S06b-003 e di S07-004 sembra lo stesso difetto, ma `doppioni` non lo vede.

## Le risposte di Nicola ai referti (3/12 01:50): per il controllore finale e la gravità
- S01, il rimborso in contanti: resta aperto. Nicola ha chiesto «il 90% di cosa?».
- S01, il documento fiscale delle spese di consegna: lo emette MyCity.
- S03, il canone da 50 euro della sola vetrina non esiste più: la vecchia cassa va tolta prima delle sponsorizzate.
- S05, l'ordine SDG era una prova.
- S06b, il secondo reso sullo stesso ordine: si permette entro i 14 giorni, come vuole la regola.
- S07, chi si iscrive da solo è visibile solo se sceglie «MyCity», ma l'abbonamento non è obbligatorio.
- S07, la frase «Nessun canone finché non incassi» va riscritta.
- S07, «Contatta il negozio» e «Prenota» passano da WhatsApp o dal telefono, senza chat.
- S07, il prezzo barrato resta acceso: il fatto è aggiornato in ad-mycity#1188.
- S07, la vetrina dei negozi in verifica: «penso di sì, non lo so». Da confermare.
- S07, lo strumento senza freno va messo sotto controllo.
- 02:05, i 10 controlli sul database vero chiesti da S05, fatti solo leggendo: `controlli-database-S05.md`. Due contano.
  S05-007 non tocca la produzione: i profili respinti sono 0. Resta un rischio solo per un database ricostruito.
  S05-001: rilanciare le semine cancellerebbe l'unica quadratura del fattorino demo, che nel database vero esiste.

## Il prossimo passo
1. La fermata 2 è fatta (01:31). L'onda 3 aspetta il via di Nicola; poi il controllore finale.
