---
tipo: quaderno-di-bordo
campagna: 2026-12-11-duecento
aggiornato: 2026-12-11 20:55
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
Leggi `normali/passaggio-regia-10.md`. L'onda 2 è chiusa: 7 voci si chiudono su 46, il sito unito è a 1ec81c9b con la verifica verde. La fermata 3 è all'AD: un chiuso è costato circa 23 $, sopra i 12 $, quindi si riparte solo con la scelta di Nicola. La regia che arriva deve avere il sito già collegato prima di partire. Fuori fino alle risposte di Nicola: tre firme, domande 5, 9, 11, 12, 20, 21, migrazioni (ad-mycity#1364).
Passaggi di mano: regia 1 a 626 mila token, secondo a 272 mila, terzo a 377 mila, quarto a 412 mila, quinto a 324 mila, sesto a 268 mila, settimo a 265 mila, ottavo a 278 mila, nono a 283 mila (riaperta alle 20:31 per la fermata 3), decimo ferma senza il sito.

## Fatto finora
- 2026-12-11 10:15-12:55 onda 1: schede, R01-R10, collaudi K01-K04, voci che rompevano annullate. Rilettura dei delicati: 113 veri, 165 leggeri.
- 13:02-14:00 regia quarto: unione dei dieci rami senza conflitti, verify verde, controllore C01 sul sito unito: 3 voci rosse annullate col revert. Onda 1: 80 reggono su 142 (75 chiuse + 5 già a posto), 62 aperte, 99 nati minori, 374,02 $ (4,68 $ per voce che regge). Fermata 2 all'AD, passaggio 4.
- 17:00-19:40 regie quinto-ottavo: onda 2 divisa e aperta (R11-R13), revert delle voci già cadute, R11 collaudato da K05 (5 reggono, 4 parziali), R12 e R13 da K06 (R12: 3 reggono, 4 parziali; R13: 4 reggono, 2 rompono altro, 2 senza verdetto), passaggi 5-8.
- 19:40-20:05 regia nono: K06 copiato e archiviato, K07 aperto per tre voci di R13, R11-R13 uniti senza conflitti con due revert (R13-010 seconda parte, R13-007), verify verde (19231 prove), C02 aperto, passaggio 9.
- 20:31-20:55 regia nono riaperta: K07 e C02 letti, otto voci annullate col revert, verify verde su 1ec81c9b, onda 2: 7 chiuse su 46 per circa 166 $, fermata 3 all'AD, passaggio 10.
