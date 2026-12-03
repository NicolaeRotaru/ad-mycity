---
tipo: quaderno di bordo della regia
data: 2026-12-03 18:25
radiografia: consegne/radiografia/2026-12-02-tutto
---
# Regia della ricerca completa del 2/12: i lotti rimasti e l'onda 4

> **In due righe.** Nicola alle 18:20 ha scelto la strada B: i 13 lotti rimasti di S10 e S10b più l'onda 4.
> Sono 33 lotti in cinque sessioni, con un tetto di 330 $ regia compresa. Poi il controllore finale e la chiusura.

**In parole semplici.** Si finisce la ricerca dei difetti del sito: i pezzi lasciati a metà alle 17:52 e l'ultimo tema.
**Cosa cambia per te.** Cinque sessioni lavorano insieme. La regia guarda costi e stato, e avvisa l'AD a ogni cambio.
**Cosa devi fare.** Niente fino alla fine, salvo un tetto passato o un clic che solo Nicola può dare.
**Cosa non ho verificato.** Il sito vero. Le sessioni guardano solo la copia del sito al commit 81ae0ca.

## Le scelte di Nicola
- 2/12 23:47: via all'onda 1 (tetto 120 $). 3/12 00:28: via all'onda 2 (tetto 265 $). 01:50: risposte agli undici dubbi, in `BACHECA-SESSIONI.md`.
- 3/12 17:12: via all'onda 3, con un tetto di 225 $. L'onda 4 doveva partire da sola. Non è partita, perché l'onda 3 è stata tagliata.
- **3/12 18:20, all'AD in session_015BmpnYcMyL3jWJEzFdfqMv: strada B.**
  - I 13 lotti rimasti: tutti gli 8 di S10; L03 L04 L05 L07 L08 di S10b. E l'onda 4: S12 S12b S12c, 20 lotti.
  - Poi il controllore finale e la chiusura (F2).
  - Quota letta in app: 10% del limite settimanale.
  - Onda nuova col suo preventivo: circa 300 $ (9 $ a lotto, verifica compresa). **Tetto 330 $ per i 33 lotti, regia compresa.**
  - Oltre il 100% del tetto ci si ferma e lo si dice all'AD. Il tetto non si alza a metà (regola 14).
  - A ogni battito lo stato e il costo di ogni figlia in `stato-sessioni.json`. Ogni cambio va all'AD subito, col nome della sessione.
  - Un cambio vuol dire: ferma, non partita, BLOCKED, oltre il 70% del tetto (231 $).

## Le scelte della regia quinta (session_015BmpnVbGtzW4tuu7h8Wf56, dalle 18:15)
- S10 e S10b non si riprendono: si aprono «S10 secondo» e «S10b secondo», nuove, dalla punta del loro ramo.
  - Perché: le loro storie sono lunghe, circa 190 mila token a turno, e ogni turno costerebbe di più.
  - E alle 18:00 S10 ha rifiutato un ordine arrivato da un'altra sessione. Il compito nel prompt d'apertura, invece, è passato.
  - Il banco di prova di S10b (il sito acceso in locale) si rifà, se serve.
- Le sessioni nuove scrivono sullo stesso ramo e sullo stesso referto. Rifanno solo i lotti `non_fatto`.
  - Verificano anche gli 8 gravi già scritti: costa meno qui che al controllore finale, e il referto torna verde.
- Il budget di ogni sessione è scritto nel prompt. Con al massimo 4 lotti insieme, prima di ogni lotto nuovo leggono il proprio costo.
  - S10 secondo 75 $ · S10b secondo 55 $ · S12 72 $ · S12b 72 $ · S12c 36 $. Fanno 310 $; restano 20 $ per la regia.
  - Un esempio: S12c ha 36 $. Se è a 20 $ con un lotto in corso, il conto è 20 + 9 + 9 = 38 $. Supera 36: il lotto nuovo non parte.
- Schede rifatte col mio id alle 18:22: `segnaposti` verde.
- 18:37: S10 secondo ha chiesto di passare il tetto di 12 subagenti. Concesso fino a 20, dentro il suo budget in dollari.
  - Lo stesso permesso è andato a S10b secondo, S12 e S12b alle 18:38. S12c ha 4 lotti e non ne ha bisogno.
  - Le sessioni non vedono il loro costo con get_session: glielo dice la regia.
- 18:43: la regia è a 259 mila token, sopra i 250 mila. Costa 5 $ in tutto. Resta fino alla fine dell'onda, verso le 19:30.
  - Le letture dei costi le fa un aiutante. Prima del controllore finale si passa la mano. Detto all'AD.
- 18:42: S12 era a 34 $ su 72 dopo 22 minuti, sopra la stima. Niente lotti nuovi finché non ne chiude uno.
- 19:49: L01 di S12c ha portato 6 gravi senza verificatore. S12c voleva verificarli da sé: no, chi trova non conferma.
  - Budget di S12c da 36 a 48 $ con soldi non usati da S10 e S10b, per 6 verificatori nuovi. Il tetto di 330 $ non cambia.

## Le scelte dell'AD, che restano
- Profilo `tutto` e ultracode spento.
- Niente minori nuovi: ne restano aperti 246, sopra la soglia di 100.
- Il sito resta a 81ae0ca93700328c5b55df471ea677f696b240ab. Il main del sito è 9 commit avanti (#399, #410-#417): il CF guarda se un difetto è già riparato lì.

## I numeri
- Onda 1: 77,90 $ con la regia. Onda 2: 237,35 $. Onda 3: 199,94 $ di sessioni più circa 10 $ di regia.
- Difetti tenuti dopo l'onda 3: 43 in `doppioni`. Gravi nuovi dell'onda 3: 17, di cui 8 non ancora verificati (S10 2, S10b 6).

## Da passare al controllore finale
- Il bollino DOP di S06b-003 e di S07-004 sembra lo stesso difetto, ma `doppioni` non lo vede.
- La falla di S01 ha i dettagli solo nella chat di S01 (eventi 44ca320a-57a3-463c-ab3b-5fcd1d7c7be3 e fdf6f801-cf06-465e-b365-3912a4289842).
- Le falle sugli accessi R7, R15, R263, R296 e R309 non hanno file nel registro: forse lo stesso tema delle due di S04b.
- S02: il ritiro pagato in contanti e poi rimborsato è pubblico come la gemella. Decide il CF.
- S05-007 non tocca la produzione (profili respinti: 0). S05-001: dettagli in `controlli-database-S05.md`.
- R319 ha ancora il testo vecchio nel ramo di S01 e nella storia: riscriverlo lo decide Nicola.
- La pista di S11 sulla posta: la pagina dello stato dice «Operativo», la voce «manca la chiave della posta» va ricontrollata.
- Domanda di S09: in produzione la verifica d'identità dei venditori passa da Onfido?
- 19:58, chiesto dall'AD: in S10-005 (copia nella cartella) la frase vecchia sul 10% è riscritta senza citarla. Il guardiano dei fatti era rosso sulla PR; ora è verde.
- S10 segnala che lo strumento SendMessage dei subagenti non ha una guardia nella macchina.
  - Anche la regia quinta l'ha usato una volta, alle 18:51, per una lettura dei costi. Poi più. Il freno o l'esenzione li decide Nicola.
- La falla riservata S12b-001 (minore) ha i dettagli solo nella chat di S12b, session_015BmpnWhXxkCiQWjgAvFsLE.
  - Alle 19:33 il riassunto di S12b nell'app ne nominava il tipo. Sul ramo s12b, alla punta 4401558, non c'è: controllato dalla regia.
- S12b-003, 004 e 005 sono scartati come minori perché stanno dietro interruttori spenti. Tornano gravi all'accensione.
- Se una sessione nuova non riesce a verificare un grave vecchio, lo verifica il CF (LEGGIMI-verificatore parte A, punto 4b).
- Nessuna figlia si archivia prima del CF: le prove stanno nei loro contenitori.

## La regia sesta (session_015BmpnZJTEGfb4phArr8QJ3, dalle 20:40): il CF e la chiusura
- 20:42: quota «allowed», niente extra. `grezzo` verde: 62 difetti, 54 gravi, 8 minori, 0 bloccanti. `conti` verde.
- 20:45: `gravi-sul-main.txt`, fatto da un programma: 14 gravi toccano file cambiati sul main del sito (7560b76). Il CF li riprova lì.
  - Gli altri 40 hanno i file fermi. Un grave riparato sul main si segna «già riparato dopo la base», non sparisce (AD, 20:20).
- Il CF ha un budget di 30 $ (gli ultimi due: 12,46 e 10,30 $). Con la regia sesta si resta sotto i 330 $.
- 20:33: CF finito, 9,44 $, conti verdi. Tolto S10b-001 (= S10-007): 61 difetti, 53 gravi. S07-004 = S06b-003 resta: il programma non lo toglie a mano.
  - Sul main: S10-003 già riparato (#416), S10b-014 in parte, 12 ancora veri. Due voci da riservare all'AD alle 20:35. `applica` rosso su due voci chiuse da altri: A o B, all'AD alle 21:00.
