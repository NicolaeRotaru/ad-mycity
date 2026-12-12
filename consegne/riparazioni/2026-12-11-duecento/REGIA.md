---
tipo: quaderno-di-bordo
campagna: 2026-12-11-duecento
aggiornato: 2026-12-11 23:50
ad: session_015BmpnUrZdc8y6gYFW9ACsd (Nicola parla lì: fermate ed esiti con send_message, nei quattro blocchi)
---

# Regia · 200 (e oltre) difetti del sito, 11/12

In breve: la regia ripara i difetti del sito a onde, senza aspettare un tuo «via» fra un'onda e l'altra.
Si ferma e ti scrive tramite l'AD se un difetto chiuso costa più di 12 $.

## In parole semplici
È il quaderno della regista: la sessione che divide i difetti fra i riparatori, li sorveglia e unisce il lavoro.
Esempio: l'onda 1 dà 142 difetti minori a dieci riparatori, circa 14 a testa.

## Cosa cambia per te
Niente da leggere qui: la regista ti scrive tramite l'AD a ogni fine onda.

## Cosa devi fare
Niente. Le tue scelte sono già scritte qui sotto, con le tue parole.

## Cosa non ho verificato
I numeri attesi sono stime dalle campagne passate: il conto vero arriva a fine onda.

## Le scelte di Nicola (chat all'AD, 11/12 fra le 10:40 e le 11:00)
- «sito, sì prove comuni, sì migrazioni, sì sessione unica», poi: «ho sbagliato, usa le sessioni separate».
- «il limite settimanale è 1%» (usato, letto da lui in app alle 10:45 circa).
- «prova a risolvere anche le 250 che non hanno bisogno della mia firma, risolvine tantissime, se riesci arriva
  anche a 500 (risolte), dai il massimo di te». Vuol dire: tutte le voci lavorabili senza di lui, onda dopo onda.
- Le 138 voci che aspettano lui (63 domande, 75 già tentate) le risponde all'AD, 20 alla volta. L'AD ti manda le
  chiavi con risposta: entrano nell'onda dopo con `perimetro --risposte`.

## Cosa c'è e in che ordine
La base del sito è il commit 4234c206f52c35f69dc2019a417e34c5bde74b3a (mycity#434).
Ci sono tre sotto-campagne. Ognuna ha la sua cartella, il suo perimetro e il suo piano, come la settimana dei 700.
1. `normali/` · 156 minori senza soldi, dati o permessi. **Divisa: onda 1 = R01-R10, 142 voci, 14 all'onda dopo.**
2. `delicati/` · 278 minori che il filtro a parole segna delicati. Prima di `dividi` rileggi il testo (regola 4
   del 21/11). Quelle che non toccano davvero soldi, dati o permessi vanno in sessioni senza ultracode.
3. `gravi/` · 57 gravi, onda a parte con ultracode e due lenti. Prima le 21 già pagate: gruppi B, D, E di `classi.json`.
Atteso (analisi-prima.md, capitolo 3): circa 62 chiusi dall'onda 1, circa 175 in tutto (121-249).
Fuori, e non si toccano: 131 falle riservate (i dettagli sono solo nei referti privati), 21 senza file.

## Le regole di questa campagna
Valgono sopra la skill, dove la stringono.
- **Prove comuni, firmate:** `eccezioni_firmate` di `prove_comuni` in ogni `piano.json`, onde 1-3 (in `normali/` già
  scritta). Il collaudo controlla due cose: la prova adattata non è più debole e torna rossa togliendo la
  correzione. Due rami sulla stessa prova comune = `prova-unione` rossa: la prova la tiene un ramo solo.
- **Migrazioni, firmate ma bloccate** finché Nicola non unisce mycity#446 e ad-mycity#1364 (nomi oltre 999zz, lavoro
  di B01): l'AD lo dice. Intanto nessuna migrazione nuova: la voce esce `non_fatto` con «serve migrazione:» e lo SQL.
- **Ultracode** solo con un grave o un tocco vero a soldi, dati o permessi; chi si ferma non si riavvia, si apre un «secondo».
- **Lotti da 16**, collaudo su tutti i minori, `nuovi_difetti_visti` nei collaudi, niente id di altre voci nei commit.
- Armonia: chi tocca un file che si vede lo lascia un passo più in armonia, solo nella parte che ripara.

## Soldi e fermate
- Tetto onda 1: **500 $** (preventivo 310-500 $). Spesi 374,02 $.
- **Tetto di campagna: 2.400 $, confermato da Nicola** in chat all'AD alle 2026-12-11 16:54: «confermo 2.400, fai
  partire la seconda onda». Spesi finora circa 374 $.
- **Onda 2 dei normali: tetto 190 $** (stima della fermata 2: attesi circa 135 $, al massimo 190 $). Oltre, la regia
  si ferma e lo dice all'AD. Le voci sono 46 su 48 (le 45 della bozza più le 3 tolte da C01): circa 10 $ in più attesi.
- **Onda 3 (strada A, Nicola 23:18): tetto 430 $.** Sono 165 delicati leggeri, nessuno già tentato. Nell'onda ne entrano 126, divisi fra D01 e D11. Gli altri 39 vanno all'onda dopo. A parte c'è il difetto legale, che ripara G01. Il preventivo segue la regola 2 del 5/12: si chiude circa una voce su quattro, cioè circa 32. Il costo atteso è circa 355 $: 2,63 $ a voce data come nell'onda 1, più G01. Fa circa 11 $ a chiuso, sotto i 12 $. Col tasso vero dell'onda 1 (75 chiuse su 142) fa circa 5 $.
- Per figlia: riparatore 35 $, collaudatore 30 $, controllore 20 $, regia 60 $ per onda.
- Fra un'onda e l'altra si va avanti **senza aspettare un «via»**. Nicola ha detto: «risolvine tantissime».
  Tre condizioni: costo per chiuso sotto 12 $, quota `allowed` senza overage, nessuna fermata della skill; se no, all'AD.
  I numeri da mandare: chiusi, nati, costo, costo per chiuso, percentuale stimata del limite (1% alle 10:45).
- I due costi in ogni messaggio: la tua sessione e il lavoro dell'onda.

## Rami
- ad-mycity: `claude/gallant-babbage-b7k53y-duecento` (della regia), PR in bozza ad-mycity#1331. Collaudatori e controllori: `…-kNN`, `…-cNN`.
- mycity: integrazione `claude/gallant-babbage-b7k53y-duecento`, riparatori `…-mNN`. Titoli N.. normali, D.. delicati, G.. gravi; tag `riparazione-2026-12-11-duecento` e `onda-N-<ruolo>`.

## Il prossimo passo (della regista nuova)
**Leggi `leggeri/passaggio-regia-12.md`.** Se serve più storia, c'è anche `passaggio-regia-11.md`. Onda 3 aperta alle 23:44: G01 (il difetto legale, cartella `legale/`) e D01-D11 (i leggeri, cartella `leggeri/`, nomi del programma R01-R11, rami `…-duecento-leggeri-mNN`, partenza aa6ec049). I piani arrivano alla regia: approvarli contro la scheda. Sorveglianza ogni 30 minuti con `sorveglia.sh consegne/riparazioni/2026-12-11-duecento/leggeri 1`. Poi collaudi a catena (un collaudatore per 2-3 riparatori, senza ultracode; G01 con un collaudatore suo), unione nell'integrazione, verify, controllore. G01 e D01-D11 sono nati senza ultracode: `create_session` non accetta più un prompt che apre con «/». I riparatori leggono LEGGIMI e scheda dal clone di ad-mycity (prompt corti), non incollati nel primo messaggio: se uno non riesce a clonare, va mandato il testo.
Fuori fino alle risposte di Nicola: tre firme, domande 5, 9, 11, 12, 20, 21, migrazioni (ad-mycity#1364).
Passaggi di mano: regia 1 a 626 mila token, secondo a 272 mila, terzo a 377 mila, quarto a 412 mila, quinto a 324 mila, sesto a 268 mila, settimo a 265 mila, ottavo a 278 mila, nono a 283 mila (riaperta alle 20:31 per la fermata 3), decimo ferma senza il sito, undicesimo a 362 mila, dodicesimo (aperta alle 00:19) a 340 mila.

## Fatto finora
- 2026-12-11 10:15-12:55 onda 1: schede, R01-R10, collaudi K01-K04, voci che rompevano annullate. Rilettura dei delicati: 113 veri, 165 leggeri.
- 13:02-14:00 regia quarto: unione dei dieci rami senza conflitti, verify verde, controllore C01 sul sito unito: 3 voci rosse annullate col revert. Onda 1: 80 reggono su 142 (75 chiuse + 5 già a posto), 62 aperte, 99 nati minori, 374,02 $ (4,68 $ per voce che regge). Fermata 2 all'AD, passaggio 4.
- 17:00-19:40 regie quinto-ottavo: onda 2 divisa e aperta (R11-R13), revert delle voci già cadute, R11 collaudato da K05 (5 reggono, 4 parziali), R12 e R13 da K06 (R12: 3 reggono, 4 parziali; R13: 4 reggono, 2 rompono altro, 2 senza verdetto), passaggi 5-8.
- 19:40-20:05 regia nono: K06 copiato e archiviato, K07 aperto per tre voci di R13, R11-R13 uniti senza conflitti con due revert (R13-010 seconda parte, R13-007), verify verde (19231 prove), C02 aperto, passaggio 9.
- 20:31-20:55 regia nono riaperta: K07 e C02 letti, otto voci annullate col revert, verify verde su 1ec81c9b, onda 2: 7 chiuse su 46 per circa 166 $, fermata 3 all'AD, passaggio 10.
- 23:18-23:50 regia undicesimo: sito collegato, main unito nel ramo della campagna (7 conflitti, tenute le due parti), perimetro dei 165 leggeri verde (nessuno già tentato), preventivo sotto 12 $ a chiuso, G01 aperta per il difetto legale, 126 leggeri divisi e D01-D11 aperti.
- 23:47 regia undicesimo: approvati i piani di G01 e di D01-D05, D07-D11. Il piano di D06 è arrivato alle 23:47 ed è approvato. Una scelta per Nicola, da portare a fine onda: le voci fatte solo di prove escono parziali, perché la regola «rimessa_a_mano» non è firmata per quest'onda. Sono almeno R01-007, R02-005, R02-007, R05-008, R07-006, R07-008, R09-008, R10-006, R11-001, R06-007 e R06-008. Se Nicola la firma, rientrano chiuse col mutante scritto nella nota.
- 00:14 D06: la correzione di R06-008 sta in una prova che non è nei suoi file, e la deroga per le prove altrui non è firmata. La regia approva l'annullamento con un revert. La voce esce «serve file altrui» e si riprende all'unione.
- 00:16-00:18 sorveglianza: i referti dei normali nella base danno falsi «ha finito», riparatori avvisati. La regia undicesimo passa la mano a 362 mila token (`leggeri/passaggio-regia-11.md`).
- 00:20-00:31 regia dodicesimo (session_015BmpnVTDU4xFfiCSWWCecn): sito collegato (clone /home/user/mycity), id mandato a G01 e D01, D03-D09 (D02, D10, D11 già finite e archiviate, referto verde), primo giro di sorveglianza (prova-unione verde; R01, R03, R04, R06, R07, R09 col referto vecchio dei normali), catena propria `trig_01KAGYJreRT8vN3RJhAbM4so` ogni 30 minuti; la riserva `trig_01Rwdt3hoE9UTrwpDd35Hk7s` era già cancellata.
- 00:31-01:01 regia dodicesimo: collaudi a catena, quattro collaudatori.
  - K08 ha collaudato R02, R10 e R11. K10 ha collaudato R06. K09 collauda R07, R08 e R03.
  - K11 ha trovato che G01 rompe altro. G01, D02 e D11 sono riaperte per un giro di correzione.
  - Main è unita nel ramo (e0fa89b3f). C'è una fermata legale da portare a Nicola: i gravi nuovi trovati da K11.
  - Passaggio a 340 mila token: `leggeri/passaggio-regia-12.md`.
- 02:07-02:40 regia quattordicesimo (session_015BmpnZZgGEWf8NHAf54rr8): ricollaudo R09-007 chiesto a K10 (regge, d240b3c), unione fatta dalla regia dodicesimo sul sito (bf9af882, base 1ec81c9b, revert R03-011/012/015 e R11-004, g01 fuori, verify 19647 verdi, harness 172/172). conti: 82 si chiudono, 6 già riparate, 38 aperte, 78 nati. Lavoro dell'onda circa 323 $ (tetto 430), circa 3,9 $ a chiuso, circa 11% della settimana. C03 aperto (session_015BmpnYN9CaiXA2QFmCkhPb). Fermata di fine onda all'AD alle 02:40, con le tre strade di G01, la firma delle prove comuni e le voci di sole prove.
- 08:01 Nicola (tramite l'AD) sceglie la strada A sul gioco d'azzardo: G01-001 resta fuori dall'unione e aperta, con la nota «lavoro a parte, lista dei marchi decisa da Nicola»; non entra in nessuna onda finché la lista non c'è. Prove comuni e voci di sole prove: senza risposta, restano aperte. 07:58 giro di correzione sulle mail aperto (D04 bis).
- 08:36-10:08 regia quattordicesimo: correzione della mail persa (D04 bis, 12a25f8) collaudata da K12: regge. Passaggio a circa 330 mila token: leggeri/passaggio-regia-14.md.
- 10:20-11:05 regia quindicesimo, chiusura chiesta da Nicola all'AD alle 11:19 del 12/12: «Chiudi adesso la campagna».
  - Sito: `.riparazione/` tolta nel commit 40f11876. Verify verde con 19648 prove. Costo 0,93 $.
  - CF: verify e SQL verdi, 467 file su 467. Tre voci rosse: normali/R11-016, leggeri/R05-005, leggeri/R04-014. Costo 6,71 $.
  - CF ha visto un grave non nato dalla campagna: «Riattiva» senza patente, regole-approvazione.ts:270. Più 5 minori.
  - applica a vuoto: normali 81 chiuse, 5 già riparate, 102 aperte; leggeri 81, 6, 39. Voci uniche: 162 + 11 + 107 su 280.
  - Nessuna migrazione nuova. Testo della richiesta di unione: richiesta-di-unione-sito.md. K12 spostato in leggeri/collaudi-aggiuntivi.
  - Registro NON scritto: le chiusure dopo l'unione di Nicola. I 6 nati del CF sono in tutte e due le cartelle: si scrivono una volta sola.
  - Sessioni: regia session_015BmpnYpt3XtESicXMj4s6i, CF session_015BmpnZd5fTigTE81xFbVHh.
- 12:48-13:05 main unito nel ramo del sito su richiesta dell'AD: commit 9f4801c5, un solo conflitto (app/near/page.tsx), verify verde con 19743 prove. Costo 0,95 $. Richiesta di unione: mycity#449. Chiusura in tutto 13,86 $ su 40.
