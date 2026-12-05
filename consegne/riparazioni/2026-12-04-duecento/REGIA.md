---
data: 2026-12-04 22:30
tipo: quaderno di bordo della regia
campagna: i 177 difetti lavorabili del sito, chiesti come «200 difetti esatti» il 4/12 (tetto 3.000 $)
---

# Regia · i difetti del sito del 4/12

## In parole semplici
Questo quaderno serve alla regia: dice da dove parte la riparazione dei difetti del sito e cosa resta da fare.
Il 4/12 alle 21:40 Nicola ha scritto «ripara 200 difetti esatti», poi «nel minor tempo possibile e nel modo giusto».
Sul sito sono aperte 375 voci su 3.745 del registro. Senza le sue risposte se ne lavorano 177, e Nicola ha scelto quelle.
Alle ultime misure regge circa una voce lavorata su tre: con 177 voci i chiusi attesi sono circa 55-75, non 200.
Per esempio: il riparatore R07 prende 16 difetti dei flussi d'acquisto, 15 gravi; se ne reggono 5 o 6, è nella media.
L'AD l'ha scritto a Nicola, e gli propone di aggiungere altri gruppi se a metà campagna resta tetto.

## Cosa cambia per te
Guidi la campagna dall'inizio: schede, riparatori, collaudi, unione, controllore, registro.
Le unioni sul sito le firma Nicola. Le figlie nascono senza ultracode, con lo sforzo alto (`effort` xhigh).

## Cosa devi fare
Segui «Il piano». Il via di Nicola copre tutte le onde dentro il tetto: alle fermate scrivi all'AD e vai avanti.
Conta il tempo: Nicola vuole il minor tempo possibile. Apri le 12 figlie dell'onda 1 tutte insieme.

## Cosa non ho verificato
Che la regia possa aprire sessioni sul sito. Il 28/11 una regia aperta da un'altra regia non ci riusciva.
Se `create_session` sul sito viene rifiutata, non insistere: scrivi all'AD, che le apre dalla sua sessione.

## Dettagli tecnici
- AD: `session_015BmpnWREw2a8k2ZGDnLCY7` (fermate ed esito con send_message). Tu sei la regia prima.
- Ramo ad-mycity della regia: `claude/epic-cori-yoitk2-duecento`. Sul sito: integrazione `claude/epic-cori-yoitk2-duecento`, riparatori `…-mNN`; collaudatori `…-kNN` e controllori `…-cNN` su ad-mycity.
- Base del sito: **main @ aa6954b43ffa1b7f02044f0c3b88fd163b3a1398** (mycity#418). Copia del sito: `$MARKETPLACE_REPO` o `../mycity`.
- Registro: quello di main di ad-mycity, nessuna copia a parte.
- Perimetro (`perimetro.json`, profilo tutto): 375 aperti, **177 lavorabili** (3 bloccanti, 54 gravi, 120 minori). Fuori: 116 riservate, 63 con domanda per Nicola, 19 senza percorso.
- Divisione (`piano.json`, `dividi --per-sessione 16`): **onda 1 = 12 sessioni, 132 voci**; 45 all'onda 2. R01 deploy-sre 11 · R02 privacy-legale 16 · R03 ai-endpoints 6 · R04 api-backend 16 · R05 architettura 13 · R06 dati-analytics 6 · R07 flussi-conversione 16 (15 gravi) · R08 frontend-ux 16 · R09 layout-responsive 6 · R10 microcopy 5 · R11 pagamenti-stripe 5 · R12 qa-flussi 16.
- Migrazioni: `dividi` dà fasce 1000-1119, ma sul sito l'ultima è `999zo` e i file si ordinano per byte (AR-1194). **Nelle onde 1-2 nessuna migrazione nuova**: chi ne ha bisogno lascia la voce `parziale` con l'SQL nel referto. Un'onda delle migrazioni alla fine, coi nomi `999zp` e seguenti, e «ok migrazioni» di Nicola.
- Regole da dare alle figlie: `regole-campagna.md` di questa cartella, intero nel primo messaggio insieme al LEGGIMI e alla scheda.

## Preventivo (dalle misure del 26/11 e del 27/11, senza ultracode)
26/11: 1.000 $ per 466 voci di perimetro, 97 chiuse (10,3 $ a chiusa). 27/11: preventivo 4,7 $ a voce di perimetro.
Su 177 voci: **minimo circa 400 $, atteso circa 650 $, massimo circa 850 $** (`stima_usd` 850). Chiusi attesi 55-75, cioè circa 9-12 $ a chiusa.
Tetto firmato **3.000 $**. Limite settimanale sotto il 50% (Nicola, 4/12 verso le 22:20); si rinnova il 10/12 alle 10:00.

## Il piano
1. Schede: `node cervello/riparazione-sessioni.mjs schede --cartella <C> --ramo claude/epic-cori-yoitk2-duecento --regista <il tuo id>`, poi `copertura-prima` e `segnaposti`, commit e push.
2. Onda 1: 12 riparatori senza ultracode, insieme. Limite per figlia: 25 $ se ha gravi, 20 $ se solo minori. Controllo a 10 minuti con `list_sessions`. Piani approvati da te.
3. Collaudatori in catena (4 al massimo), poi unione sull'integrazione, `npm run verify`, controllore C01.
4. Giro di correzione subito dopo l'unione: bocciate, parziali, file altrui (regola del 14/11).
5. Onda 2 con le 45 rimaste, dall'integrazione dell'onda 1 (`dividi --base <sha integrazione> --ultima`).
6. Cucitura, controllore finale CF, PR del sito in bozza, `applica`, carta per l'unione di Nicola. Dopo l'unione: `chiudi-sito`.
7. A metà spesa misurata, se restano più di 1.500 $ di tetto: scrivi all'AD. Nicola può aggiungere la macchina (89 voci), le riservate (116, sessioni private) o i difetti nuovi della radiografia del 4/12.

## Regole da tenere
Tetto 3.000 $ rigido: a 2.250 $ misurati non apri niente di nuovo senza l'AD. Sopra 12 $ a chiusa lo dici all'AD col numero.
Niente ultracode. Lotti al massimo da 16. Niente id di altre voci nei commit. La regia passa la mano a 250 mila token, e la regia nuova la apre l'AD, non tu.
Riga in `cervello/riparazione/misure.json` a fine onda. Voci che chiedono Nicola: in `per-nicola.md`, senza fermate.
Ti fermi solo per la lista «Quando ti fermi e chiedi a Nicola» della skill, tranne la conferma fra un'onda e l'altra, già data.

## Scelte di Nicola
- 2026-12-04 21:40 «ripara 200 difetti esatti»; poco dopo «nel minor tempo possibile e nel modo giusto».
- 2026-12-04 ~22:20, alle domande dell'AD: **solo il sito (177 voci)**, tetto **3.000 $**, limite settimanale **sotto il 50%**.

## Diario della regia
- 2026-12-04 22:30 Preparazione dell'AD: perimetro e divisione verdi, quaderno scritto. Prossimo passo: le schede.
- 2026-12-04 22:28 Regia: schede, `copertura-prima` e `segnaposti` verdi; SHA_REGISTA 73e78ea5. Istruzioni ai riparatori dal sito, ramo `claude/epic-cori-yoitk2-duecento-istruzioni` @ 8e70f8dc (come la settimana dei 700): prompt corti, storia leggera.
- 2026-12-04 22:30 Onda 1 aperta: R01-R12 insieme, xhigh senza ultracode, limite 25 $ ciascuna (tutte hanno almeno un grave). Id in `sessioni.json`. Quota: `allowed_warning`, niente uso extra.
- 2026-12-04 22:32 Dall'AD: alle 22:25 su main del sito è entrata mycity#419, e main è passato a 2eb8ba7b. Le figlie erano già aperte: si tiene la base aa6954b, e la differenza si ricuce all'unione. #419 tocca file di R04 (`app/api/seller/apply/route.ts`) e di R12 (`app/sell/page.tsx`, `lib/database.types.ts`): avvisati di tenere piccole le loro modifiche. **Migrazioni: 999zp è presa da #419, la prima libera è 999zq**, ma prima di dare il nome si guarda main.
- 2026-12-04 22:33 Piani approvati: R01, R03, R04, R05, R06, R09, R10, R11. Correzioni: cherry-pick e non merge (R01, R11); in R01 lo spegnimento del rilascio automatico va a Nicola, salvo un percorso già completo; in R04 L2 parte dopo L1 (lib/stripe/payout.ts). `cost_usd` si vede solo a turno chiuso: lo legge la regia.
- 2026-12-04 22:35 Approvati anche R02, R07, R08, R12: tutti e 12 i piani sono approvati. Deroghe accettate: in R07 il grave sensibile va primo nel suo lotto; in R12 le voci 002 e 004 stanno insieme. A R12 detto di #419 sui suoi due file. La bozza ad-mycity#1216 l'ha aperta l'AD; main unito nel ramo e la sezione «In parole semplici» presa dal commit 99d16b9 dell'AD.
- 2026-12-04 22:49 Dall'AD: con ad-mycity#1212 il registro del sito ha 653 voci aperte; sulla base 2eb8ba7b ci sono 263 lavorabili nuove (13 gravi, 250 minori). L'AD le chiede a Nicola: **finché l'AD non scrive, l'onda 2 resta quella delle 45.** Main unito di nuovo; in BACHECA e LAVORO-APERTO tenute le righe di tutte e due le parti.
- 2026-12-04 23:00 **Prove comuni che fissano il difetto** (R02, R03, R07, R08, R10 due volte): la riparazione giusta fa cadere una prova che usa anche file di altre sessioni. Regola dell'onda, data a tutti: la voce esce dal ramo e diventa serve_file_altrui, con nella nota la diff del codice e la riga della prova. **Il giro di correzione subito dopo l'unione le prende per prime**, dando a codice e prova un padrone solo. Scartata la deroga `prove_comuni` per tutta l'onda: la firma Nicola, e sarebbe valsa per qualunque prova comune.
- 2026-12-04 23:05 Spesa: R03 a 21,52 $ (86%), R04 a 23,63 $ (94%); tutte e due consegnano senza aprire altro. **R04 consegna SENZA revisori interni** (16 voci, 8 gravi, di cui 4 di soldi: 001, 002, 005, 006): il suo collaudatore guarda tutti i gravi, e quelli di soldi con le due lenti, senza campione.
- 2026-12-04 23:13 Spesa dei riparatori circa 295 $ (dettaglio in PASSAGGIO-1.md); **R02 40 $, R07 40 $, R08 36 $ oltre il limite di 25 $**: solo verify, referto e push. Regia prima a 392 mila token, oltre i 250 mila: **passaggio di mano in PASSAGGIO-1.md, la regia seconda la apre l'AD.**
- 2026-12-04 23:28 **Regia seconda** (session_015BmpnXirNQVgP6NUGb6EMw) prende la mano da PASSAGGIO-1.md; presentata alla regia prima. Copia del sito in `/home/user/mycity` (clone senza blob).
- 2026-12-04 23:38 Sorveglianza: R02, R03, R04, R06, R07, R08, R10, R11, R12 finiti con guardia e referto verdi. **R01** referto rosso (verify su 4386090, la punta afc86d5 cambia codice): chiesto verify sulla punta. **R09** guardia rossa (tre `ctx.skip` senza browser nella sua prova): chiesto di toglierli, la misura col browser va in `tests/e2e/` o esce. **R05** senza referto. A tutte e tre: scrivere alla regia seconda.
- 2026-12-04 23:40 **Collaudatori aperti**, limite 30 $: K01 = R04, R03, R10 (R04 tutti i gravi, i 4 di soldi con le due lenti) · K02 = R07, R06, R11 · K03 = R02, R08, R12. K04 per R01, R05, R09 appena verdi. Partenza SHA_REGISTA 73e78ea5.
- 2026-12-04 23:42 R01 verde (punta 48713ea, testa afc86d5; verifica della regia: guardia e referto ✅). **K04 aperto** su R01; R05 e R09 gli arrivano per messaggio appena verdi. Rami di riserva di R01 non spinti: le diff stanno nella nota del referto.
- 2026-12-04 23:53 R09 verde dopo la correzione (punta acb38a7, testa 3b3e712; tolti i ctx.skip, la misura in Chromium esce dalla prova): dato a K04 con R09-001 da guardare per intero. Spesa R09 26,08 $. Resta R05 (37,18 $, consegna in corso).
- 2026-12-04 23:55 R05 verde (punta 15b38df, testa 312242c; spesa 40,17 $): dato a K04, che ora ha R01, R09, R05. **Tutti e 12 i riparatori hanno consegnato.** prova-unione dell'onda 1: verde (nessun file conteso fra i rami).
- 2026-12-04 23:58 **K03 finito** (R02, R08, R12; 21 voci, giudizio pieno, 11,06 $): reggono 10 (R02 003/005/013, R08 010/011/013, R12 002/004/013/016); parziali 9; non reggono R02-001 (commit di soli commenti) e R12-005 (nessuno scrive la chiave: serve il file altrui). guardia e valida-collaudo ✅ dalla regia; nessuno strumento del database vero nei suoi ultimi ~200 eventi. Verdetto copiato in collaudi/K03.json, K03 archiviato. K04 anticipa: R01-001/006/007 non reggono, R01-008 parziale.
- 2026-12-04 23:59 **K01 finito** (R04, R03, R10; 19 voci, giudizio pieno, 17,69 $): reggono 7 (R04 009/010/013/014, R03 003/004, R10-005); parziali 9; **rompono altro 3: R04-001, R04-015, R03-001** → all'unione si tolgono col revert del loro commit. guardia e valida-collaudo ✅ dalla regia; nessuno strumento del database vero nei suoi ultimi ~100 eventi. K01 archiviato.
- 2026-12-05 00:02 Unione locale sul sito, ramo `claude/epic-cori-yoitk2-duecento` da aa6954b: R01-R12 uniti in ordine, **zero conflitti**; tolti col revert i tre rompe_altro di K01 (R04-001, R04-015, R03-001) @ 2006412. `npm run verify` in corso sull'albero unito. Non ancora spinto: aspetto K02 e K04.
- 2026-12-05 00:07 **K02 finito** (R07, R06, R11; 19 voci, giudizio pieno, 30,00 $, al limite): reggono 5 (R07 001/002/010/015, R06-001); parziali 9; **rompono altro 5: R07-006, R07-007, R07-012, R11-001, R11-004** (commit 680b910, 2d18014 che porta 007 e 012 insieme, eeba135, c258729) → revert sull'integrazione appena finisce il verify in corso. guardia e valida-collaudo ✅ dalla regia; nessuno strumento del database vero nei suoi ultimi ~100 eventi. K02 archiviato. Note dei suoi qa per memoria-squadra rimaste nel suo contenitore (non spinte).
- 2026-12-05 00:10 **K04 finito** (R01, R09, R05; 11 voci, 23,13 $): regge 1 (R09-006); parziali 6; non reggono 3 (R01-001/006/007); **rompe altro R05-002** (7c2cdc2: la chiave del guardiano dei profili accesa per tutte le migrazioni). R09-001: la guardia sul foglio non basta. guardia e valida-collaudo ✅; nessuno strumento del database vero nei suoi ultimi ~100 eventi. K04 archiviato. **Collaudi dell'onda 1 chiusi: 70 voci giudicate, 23 reggono, 33 parziali, 5 non reggono, 9 rompono altro.**
- 2026-12-05 00:16 Tolti anche i sei rompe_altro di K02 e K04 (R07-006, R07-007+012, R11-001, R11-004, R05-002): integrazione locale d44c6a2, albero 26fa487. **Spinta sul sito negata** dal classificatore dei permessi (il sito non è fra i depositi di questa sessione). applica a vuoto: 19 si chiudono + 4 già riparate su 132; 70 nati. Spesa ~440 $ → **19,1 $ a chiusa**, sopra i 12 $: giro di correzione e onda 2 solo col via dell'AD. Regia seconda a 319 mila token: **passaggio in PASSAGGIO-2.md**, la regia terza la apre l'AD.
- 2026-12-05 00:27 **Regia terza** (session_015BmpnYiwMtTLaxsYiDeord) prende la mano da PASSAGGIO-2.md. La richiesta di spinta col sito in scrittura è rimasta ferma sul permesso: l'AD l'ha interrotta e **ha fatto lei l'unione** con la ricetta, spinta sul sito nel ramo **claude/epic-cori-yoitk2 @ e4b318e1** (albero 26fa487, controllato qui: identico). Questo è il ramo di integrazione del sito (scritto in sessioni.json). Copia del sito in `/home/user/mycity`, sola lettura. `npm run verify` partito sull'albero unito; poi C01 (limite 20 $), `applica` a vuoto e fermata all'AD. Se dopo il verify una voce va tolta, la regia non spinge: dà lo SHA all'AD.
- 2026-12-05 00:29 **C01 aperto** (session_015BmpnXhEPgeFX5yWJ9VEYB, xhigh senza ultracode, limite 20 $) su claude/epic-cori-yoitk2 @ e4b318e1, base aa6954b, partenza 7afca19. Punte dei 12 rami dei riparatori controllate sul sito: uguali al passaggio. Quota: allowed_warning, niente uso extra.
- 2026-12-05 00:39 **Prove sull'albero unito e4b318e1:** `npm run verify` verde (tipi ✅, lint 0 errori e 57 avvisi, 2852 file di prova passati e 1 saltato). SQL su Postgres 16 locale: `apply.sh` 297 migrazioni, 0 fallite; `run.sh` 161 file verdi su 162, rosso solo `tests/sql/rls/onda3-r10-salva-prodotto-colonne-nuove.test.sql`, **preesistente sulla base** (l'onda non cambia migrazioni né quel file; R06 l'ha già fra i nati, visto sulla base). Detto a C01: non va in voci_rosse. Nessuna voce da togliere: niente SHA da dare all'AD. CI del sito non vista da qui (il sito non è fra i depositi della sessione).
- 2026-12-05 00:41 **C01 finito** (12,27 $, limite 20; nessuno strumento del database vero nei suoi eventi): verify verde, 7 voci rosse (R01-001, R01-006, R02-001, R02-006, R04-002, R04-005, R12-005), **tutte già fra le aperte**: l'unione non toglie nessuna chiusura. 12 difetti nuovi, tutti minori, 0 gravi. 89 file guardati su 136 (i 47 restanti: 12 referti e 35 prove già girate nel verify). Il rosso SQL preesistente: da C01 è verde perché le prove girano con l'utente postgres, che il grilletto di `migrations/999k_…lo_rimette_lo_staff.sql:68` lascia passare. Referto in controlli/C01.json (d31666c). **applica a vuoto: 19 si chiudono + 4 già riparate su 132, 109 restano aperte, 82 nati.** Archiviati C01 e R01-R12 (nessuna sessione viva dentro). **Spesa dell'onda 1: 465,66 $ → 20,2 $ a chiusa** (riga in misure.json). Fermata all'AD: giro di correzione e onda 2 solo col suo via.
- 2026-12-05 00:47 Dall'AD: main unito nel ramo della regia (`git merge`, merge cf70677, main e2a27a3 dentro il ramo). Unico conflitto: la riga `aggiornato` di LAVORO-APERTO, tenuta all'ora più recente; la voce della riparazione aggiornata con l'esito dell'onda 1. Promemoria trig_01UUKLjpeFMtw2E8rsHMrqvN: cancellarlo e disattivarlo sono negati, resta acceso e quando scatta non ha niente da fare. Lo stato della PR non si legge da qui (gh api negato): controllato con git che main è tutto dentro il ramo.
- 2026-12-05 00:48 Dall'AD: la PR della regia è clean; il promemoria di C01 l'ha disattivato lei. Sul sito ha unito main @ e3b4e39 nel ramo dell'onda, senza conflitti: **nuova punta claude/epic-cori-yoitk2 @ ae57f20** (controllato qui: dentro ci sono sia main sia l'onda 1 e4b318e1; scritto in sessioni.json). Main ha preso le migrazioni `999zp` e `999zq`: **l'onda delle migrazioni della campagna parte da `999zr`** (scritto anche in regole-campagna.md). La regia resta ferma finché l'AD non scrive la scelta di Nicola fra A, B e C.
- 2026-12-05 01:39 **Onda 1 chiusa nel registro.** Nicola ha unito mycity#421 alle 01:37 (a0291ac, squash su main e3b4e39: albero 1163294 identico alla punta dell'onda ae57f20; nota: dentro ci sono anche i 12 referti di `.riparazione/`). `applica --scrivi --git`: 8 frammenti, note sulle 132 voci, 4 già riparate confermate, 82 nati scritti. `chiudi-sito --pr 421 --commit a0291ac`: a vuoto 19 da chiudere, 0 orfane; applicato, 19 chiusure scritte (01:38). **conti prima:** 177 aperto · **dopo:** 154 aperto, 19 riparato, 4 gia_riparato_prima. Tre `si_chiude` a caso rilanciate su main del sito @ a0291ac9: R03-004 `npx vitest run tests/unit/riparazione-r03-si-con-abbonamento.test.ts` → 1 file, 3 prove passate, uscita 0 · R07-002 `npx vitest run tests/unit/riparazione-r07-prodotto-abbonamento-sdg.test.ts` → 1 file, 3 prove passate, uscita 0 · R12-013 `npx vitest run tests/unit/riparazione-r12-gps-mentre-cerca.test.tsx tests/unit/la-ricerca-arrivata-tardi-non-conferma-la-posizione-vecchia.test.tsx` → 2 file, 4 prove passate, uscita 0.
- 2026-12-05 01:40 Main di ad-mycity unito nel ramo (conflitto solo in memoria-squadra/ad.md: tenute tutte e due le righe, la più recente in cima). Regia terza a 307 mila token, oltre i 250 mila: **passaggio in PASSAGGIO-3.md**, la regia quarta la apre l'AD. Spesa della regia terza 6,95 $ (get_session).
- 2026-12-05 07:59 **Regia quarta** (session_015BmpnXYdDSnzDtcPU87w53) aperta dall'AD: **scelta C** di Nicola (5/12 alle 07:56), **tetto 450 $** per tutta l'onda (riparatori, collaudatori, controllore, regia). C = le 45 voci rimaste nel piano + le 62 voci dell'onda 1 senza collaudo. Il giro di correzione delle 47 lavorate e non chiuse NON fa parte di C. Base: main del sito @ ffc6eae5eeae. A 340 $ misurati nessuna sessione nuova. L'unione sul sito la fa l'AD con la ricetta.
