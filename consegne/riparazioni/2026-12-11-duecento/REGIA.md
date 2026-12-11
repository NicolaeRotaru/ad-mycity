---
tipo: quaderno-di-bordo
campagna: 2026-12-11-duecento
aggiornato: 2026-12-11 11:05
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
- **Migrazioni, firmate ma non ancora pronte:** il sito è a 999zs e il programma dà fasce numeriche (1000+) che il
  sito non accetta. Le rende possibili la sessione **B01** (aperta dall'AD): nomi oltre 999zz nel sito e fasce per
  nome nel programma, con collaudo e PR. **Onda 1: nessuna migrazione nuova.** Una voce che ne ha bisogno esce
  `non_fatto` con lo SQL nella nota («serve migrazione»). Così non conta come tentativo fallito. Le onde con
  migrazioni partono dopo che Nicola ha unito le PR di B01: l'AD te lo dice.
- **Ultracode:** spento sui normali; acceso solo su sessioni con un grave o un tocco vero a soldi, dati o permessi.
  Una figlia con ultracode che si ferma non si riavvia: se ne apre una «secondo».
- **Lotti da 16** (`--per-sessione 16`), collaudo su tutti i minori, `nuovi_difetti_visti` nei collaudi.
- **Niente id di altre voci nei messaggi di commit** (`id_nel_commit`).
- Armonia: chi tocca un file che si vede lo lascia un passo più in armonia, solo nella parte che ripara.

## Soldi e fermate
- Tetto onda 1: **500 $** (preventivo 310-500 $, circa 2,2-3,5 $ a voce data come le onde 1, 7, 8 e il 26/11).
- Tetto di campagna proposto dall'AD: **2.400 $**, da confermare da Nicola. Prima di aprire l'onda 2 aspetta il
  messaggio dell'AD con il tetto confermato.
- Per figlia: riparatore 35 $, collaudatore 30 $, controllore 20 $, regia 60 $ per onda.
- Fra un'onda e l'altra si va avanti **senza aspettare un «via»**. Nicola ha detto: «risolvine tantissime».
  Servono tre condizioni. Il costo per chiuso dell'onda resta sotto 12 $. La quota è `allowed` senza overage.
  Non scatta nessuna fermata della skill. Altrimenti ti fermi e lo dici all'AD. A ogni fine onda mandi comunque all'AD i numeri: chiusi, nati,
  costo, costo per chiuso, la percentuale stimata del limite. Alle 10:45 Nicola ha letto 1%. Un punto vale fra 30 e 200 $.
- I due costi in ogni messaggio: la tua sessione e il lavoro dell'onda.

## Rami
- ad-mycity: questo ramo, `claude/gallant-babbage-b7k53y-duecento` (tuo). Apri subito la PR in bozza.
- mycity: integrazione `claude/gallant-babbage-b7k53y-duecento`. I riparatori lavorano su `…-duecento-mNN`.
- Collaudatori e controllori stanno su ad-mycity: `…-duecento-kNN` e `…-duecento-cNN`.
- Titoli delle sessioni: N01-N10 per i normali, D.. per i delicati, G.. per i gravi.
- In `sessioni.json` scrivi il nome del programma (R01…) accanto al titolo. Tag `riparazione-2026-12-11-duecento` e `onda-N-<ruolo>`.

## Il prossimo passo (tuo)
1. `get_session` su di te; `add_repo` mycity con accesso `push`.
2. `schede --cartella consegne/riparazioni/2026-12-11-duecento/normali --ramo claude/gallant-babbage-b7k53y-duecento --regista <tuo id>`,
   poi `copertura-prima` e `segnaposti` verdi. Commit, push, PR in bozza.
3. Apri N01-N10 (F1 della skill), sorveglianza muta, collaudo a catena, unione, controllore C01.
4. Intanto `perimetro`/`dividi` di `delicati/` (dopo la rilettura del testo) sulla base dell'integrazione unita.

## Fatto finora
- 2026-12-11 10:30 analisi (`analisi-prima.md`), ad-mycity#1328. 11:05 sotto-campagne e onda 1 dei normali divise.
