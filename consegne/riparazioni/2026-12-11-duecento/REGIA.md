---
tipo: quaderno-di-bordo
campagna: 2026-12-11-duecento
aggiornato: 2026-12-11 19:40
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
- Per figlia: riparatore 35 $, collaudatore 30 $, controllore 20 $, regia 60 $ per onda.
- Fra un'onda e l'altra si va avanti **senza aspettare un «via»**. Nicola ha detto: «risolvine tantissime».
  Tre condizioni: costo per chiuso sotto 12 $, quota `allowed` senza overage, nessuna fermata della skill; se no, all'AD.
  I numeri da mandare: chiusi, nati, costo, costo per chiuso, percentuale stimata del limite (1% alle 10:45).
- I due costi in ogni messaggio: la tua sessione e il lavoro dell'onda.

## Rami
- ad-mycity: `claude/gallant-babbage-b7k53y-duecento` (della regia), PR in bozza ad-mycity#1331. Collaudatori e controllori: `…-kNN`, `…-cNN`.
- mycity: integrazione `claude/gallant-babbage-b7k53y-duecento`, riparatori `…-mNN`. Titoli N.. normali, D.. delicati, G.. gravi; tag `riparazione-2026-12-11-duecento` e `onda-N-<ruolo>`.

## Il prossimo passo (della regista nuova)
Leggi `normali/passaggio-regia-8.md`: R12 e R13 finiti e collaudati da K06 (verdetto 726a241). Su R13 due voci
rompono altro (010, 007: revert o un giro solo) e due sono senza verdetto (001, 005). Poi unione, controllore C02 e
fermata 3. Circa 132 $ sui 190 dell'onda 2. Restano fuori fino alle risposte di Nicola: le tre firme (prove comuni
con un finto, rimessa a mano, contratto n8n), le domande 5, 9, 11, 12, 20, 21, e le migrazioni (mycity#446, ad-mycity#1364).
Passaggi di mano: regia 1 a 626 mila token, secondo a 272 mila, terzo a 377 mila, quarto a 412 mila, quinto a 324 mila, sesto a 268 mila, settimo a 265 mila, ottavo a 278 mila.

## Fatto finora
- 2026-12-11 10:15-12:55 onda 1: schede, R01-R10, collaudi K01-K04, voci che rompevano annullate. Rilettura dei delicati: 113 veri, 165 leggeri.
- 13:02-14:00 regia quarto: unione dei dieci rami senza conflitti, verify verde, controllore C01 sul sito unito: 3 voci rosse annullate col revert. Onda 1: 80 reggono su 142 (75 chiuse + 5 già a posto), 62 aperte, 99 nati minori, 374,02 $ (4,68 $ per voce che regge). Fermata 2 all'AD, passaggio 4.
- 17:00-17:20 regia quinto: tetto scritto, rosso della scheda R10 tolto, onda 2 divisa e aperta, passaggio 5.
- 17:20-18:08 regia sesto: piano di R13 confermato, cinque prove comuni dell'onda 2 date, due voci di R12 già cadute nell'onda 1 tolte col revert (ceeab34, 126cb57 sul ramo m12), guardie e unione di prova verdi, passaggio 6.
- 18:08-18:48 regia settimo: R11 finito e collaudato da K05 (5 reggono, 4 parziali), K05 archiviato, sì condizionato a R13-004, main unito nel ramo, passaggio 7.
- 18:38-19:40 regia ottavo: R12 e R13 finiti con guardie verdi, K06 aperto e collaudo chiuso (R12: 3 reggono, 4 parziali; R13: 4 reggono, 2 rompono altro, 2 senza verdetto), K06 sbloccato da un permesso, passaggio 8.
