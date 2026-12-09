---
data: 2026-12-09 04:15
da: «Grafica ed efficienza pagina ufficio» (session_01R8112MoAXDdbKpFpqGaBJt)
per: la sua seconda sessione, «Grafica ed efficienza pagina ufficio — seconda»
ramo: claude/stoic-mayer-dc50q7 (ad-mycity)
---

# Passaggio: la nuova pagina dell'ufficio

> **In due righe.** Questo è il passaggio di consegne alla seconda sessione, che ha rifatto la pagina /ufficio del Pannello.
> Il lavoro è finito: è la richiesta #1280, collaudata, e Nicola ne ha firmato l'unione il 2026-12-09 alle 17:15.

> **Aggiornamento 2026-12-09 11:45 — si parte subito, senza aspettare l'ultima richiesta.** Nicola alle 11:40 circa:
> «Ma la nuova grafica non l'hai aggiunta?». In main è entrato tutto tranne la #1267 dei lavori autonomi, che è in
> bozza e aspetta una scelta di Nicola. Quindi:
> - **Adesso**, fai tutti i pezzi nuovi: `disegno/`, `Pianta.tsx`, `Scheda.tsx`, `posti-veri.ts` e il guscio nuovo, con
>   le loro prove. Questo ramo ha già main dentro, fino al commit della #1274.
> - **Non toccare** i file della #1267: l'elenco è sotto, nel coordinamento, alla voce dei lavori autonomi.
> - **Il cambio di `Ufficio.tsx`** si fa per ultimo. Prima scrivi alla coordinatrice. Se la #1267 è già entrata, fai il
>   merge di main e monta la sua casella nella colonna «Da guardare». Se non è entrata, lascia il posto pronto per la
>   casella e dillo nella richiesta: la #1267 aggiunge 46 righe a `Ufficio.tsx`, e il suo aggancio andrà rifatto
>   sulla pagina nuova.

## In parole semplici
Nicola ha approvato il nuovo disegno della pagina dell'ufficio del Pannello: «sì, procedi», il 9/12 alle 04:00 circa.
La pianta nuova è già scritta e provata. Resta da rifare la pagina: disegno, scheda, guscio e lettura dei dati.
Lo fai tu, partendo dal main con dentro le richieste delle altre sessioni.
Per esempio: alla larghezza di 112 quadretti la pianta ha 35 stanze e 136 posti, e il caffè più lontano è a 36,8 metri.

## Cosa cambia per te
Hai l'anteprima approvata, il prototipo che gira e la pianta già in TypeScript con le sue prove.
Il lavoro è un porting fedele, non un disegno nuovo: quello che si vede nell'anteprima è il contratto.

## Cosa devi fare
- Aspetta che la coordinatrice ti dica che le sei richieste prima di questa sono unite, poi fai il merge del main.
- Rifai la pagina nei pezzi elencati sotto, con le prove.
- Fai collaudare il lavoro da un agente separato, poi apri la richiesta di unione. Il merge lo fa Nicola, e non si rilascia niente da qui.

## Cosa non ho verificato
- Non so se il dato delle cabine (le card «Da approvare» con il loro canale) arriva fino a `/api/ufficio`.
- Nei dati il battito del server è vuoto (`wk.vivo` è null), quindi la stanza della macchina resta gialla.
- I numeri «Dopo» della tavola dei numeri sono obiettivi: vanno misurati a lavoro fatto.
- La pianta l'ho provata con 201 senior di prova in 33 squadre. I nomi veri delle 9 squadre nuove arrivano con la #1264.

---

## Coordinamento (leggere prima di toccare un file)
- **La coordinatrice** è `session_01R8112L5J5Chpf7sAHpqzYK`, «Coordinamento sessioni pagina ufficio». Le scrivi con send_message in tre momenti:
  - Una riga quando cominci il codice.
  - Una riga quando apri la richiesta.
  - Una riga **prima** di toccare un file che non è tuo.
- **I tuoi file:** `Ufficio.tsx` intero, `lib/ufficio/pianta.ts`, `lib/ufficio/sede.ts` e i pezzi nuovi della pagina.
- **I file delle altre sessioni:**
  - **La porta (#1262 con N8N#55):** `/api/ufficio/*`, `middleware.ts`, `serratura.ts`, `lib/ufficio/chat.ts`, `via-ad.ts`, `accesso*.ts`, `Accesso.tsx`. In `Ufficio.tsx` aggiunge la gestione della risposta 401 (+4 righe): **tienila**.
  - **Il capo del personale e i senior a 201** toccano `squadra.json`: sono la #1260 e la #1264. La pianta lo legge così com'è.
  - **I lavori autonomi** (ramo `claude/gallant-curie-m7vm42`, commit `edf2de7`): `CasellaLavoriTrovati.tsx`, `ScrivaniaSenior.tsx`, `lib/ufficio/caccia.ts`, `scrivania.ts`, `compito.ts`, `/api/ufficio/lavori-trovati`, `/api/ufficio/scrivania`.
    - **Monta** `CasellaLavoriTrovati` nella colonna «Da guardare»: non riscriverla dentro `Ufficio.tsx`.
    - Se monti `ScrivaniaSenior`, parti dalla versione di `edf2de7`.
- **La fila delle unioni:** #1263 (unita), #1262 con N8N#55, #1260, #1259, #1258, i lavori autonomi, #1264, e per ultima questa.
  - Prima di cominciare: `git fetch origin main && git merge origin/main`.
  - Lo stesso merge di nuovo prima di chiedere l'unione, poi rilancia le prove.
- **La memoria è vicina al tetto:** `LAVORO-APERTO.md` e `AZIONI-IN-ATTESA.md` stanno sotto i 200.000 caratteri per poco.
  - Niente carte nuove in coda senza toglierne altrettante.
  - In `LAVORO-APERTO.md` va bene una riga corta. Non spostare né archiviare voci: lo fa la sessione delle unioni.
- **Il contesto:** oltre i 400 mila token scrivi un passaggio e apri la sessione terza (regola 7 di `cervello/sessioni-insieme.md`).

## Cosa è già fatto su questo ramo
- `pannello/src/lib/ufficio/sede.ts` è la pianta nuova, il porting di `build_data5.py`. Alla larghezza 112 dà la stessa pianta del prototipo: H 76,3, 35 stanze, 136 posti, 11 angoli, caffè a 36,8 m.
  - `disponiSede(squadre, W)` costruisce la pianta a una larghezza data.
  - `costruisciSede(squadre, rapporto)` prova le larghezze da 104 a 232 quadretti, a passi di 2, e tiene quella con la forma più vicina allo schermo. Se si può, tiene il caffè entro 45 m da ogni scrivania. Il risultato resta in memoria.
  - Le squadre arrivano da `squadra.json` (`stanze[]`), la tinta di ogni squadra dall'angolo aureo come in `pianta.ts`.
  - Le forme sono tuple con gli **stessi indici del prototipo**, così il disegno si porta senza cambiare gli accessi:
    - `r` = `[titolo, tipo, x, y, w, h, tinta, portaX, membri, fila, interno, cols?, bande?]`;
    - `p[nome]` = `[sx, sy, dx, dy, dw, verso]`;
    - `vie` = `[x, y, w, h, 'm'|'v']`.
    - Gli altri campi sono `cy`, `n`, `ns`, `c`, `as`, `lobby`, `angoli`, `caffe` e `caffe_max_m`.
    - C'è anche `mancano`, che deve restare vuoto.
- `pannello/src/lib/ufficio-sede.test.mts` contiene 5 prove.
  - La squadra di oggi.
  - 201 senior in 33 squadre, su tre forme di schermo.
  - 300 senior.
  - La forma che segue lo schermo.
  - La pianta stabile.
  - Cosa verificano: nessuna sovrapposizione, ogni posto dentro la sua stanza, la piazza al centro, il caffè entro 45 m.
  - `node --test src/lib/ufficio-sede.test.mts` dà 5 su 5. `tsc --noEmit -p .` dà 0 errori.
- Il **prototipo** sta in `consegne/sessioni/2026-12-09-ufficio-nuovo-prototipo/`:
  - `render5.js` (743 righe): **tutto il disegno**. Funzioni da portare con lo stesso nome: `disegnaFermo`, `disegnaVivo`, `disegnaEdificio`, `disegnaVie`, `disegnaArredoVie`, `disegnaIngresso`, `disegnaStanza`, `disegnaZona`, `disegnaPiazza`, `disegnaBiblioteca`, `disegnaRelax`, `disegnaCabine`, `disegnaAngolo`, `disegnaOspite`, `disegnaSeduto`, `disegnaInPiedi`, `postiSpeciali`, `chiAlPosto`, `alPosto`, `strada`, `griglia`, `cammino`, `camTutta`, `camStanza`, `camMix`, `chiSotto`, `nomiCorti`, `statoMacchina`, `luce`, `oraPiacenza`.
  - `main5.tpl.html` è la tavola del computer, con la logica in `class Component`: `postoVero`, `prova`, `camera`, `disegna`, `cammina`, `affidaA`, `vociCmd`, `renderVals`. `tel5.tpl.html` è la tavola del telefono, `numeri.dc.html` quella dei numeri.
  - `abilita.js` contiene le abilità dei senior; `data5.js` è la fotografia dei dati del 9/12, già pronta.
  - `build_data5.py` è il generatore di riferimento, già portato. `build_data2.py` costruiva i dati: non serve rilanciarlo.
  - `costruisci.py` rimonta le tavole e i file della prova. `logica5.cjs`, `logicaTel.cjs` e `harness5.cjs` sono le prove con Playwright (oggi 0 errori).

## I pezzi da fare
1. **Il disegno.** Porta `render5.js` in TypeScript dentro `pannello/src/components/ufficio/disegno/`, in quattro file:
   - `edificio.ts`: edificio, vie, arredo delle vie, ingresso;
   - `stanze.ts`: stanza, zona, piazza, biblioteca, relax, cabine, angoli, lavagne e schermone;
   - `persone.ts`: seduti, in piedi, ospiti, griglia BFS, cammino, strada;
   - `camera.ts`: camera e `chiSotto`.
   Stessi nomi, stessi indici. Al posto di `UFF.D` leggi la `Sede`; i dati vivi (`S`, `P`, `E`, `B`, `H`, `coda`, `wk`) arrivano dalla risposta di `/api/ufficio`.
2. **`lib/ufficio/posti-veri.ts`**, una funzione pura con la sua prova:
   - **K**, il caffè: c'è un evento «consegna» nell'ultima ora;
   - **R**, la sala riunioni: le due parti di un evento con `verso` nell'ultima ora;
   - **I**, l'ingresso: `P.es === 1` e `P.q` nelle ultime 24 ore;
   - **T**, le cabine: si accendono solo se il dato arriva. Altrimenti restano in «Prova» e nella legenda «da collegare».
   - La capienza la decide `chiAlPosto`: chi non entra resta alla sua scrivania.
3. **`components/ufficio/Pianta.tsx`**, il canvas:
   - uno strato fermo, disegnato fuori schermo, con una chiave fatta di dimensioni, camera, cielo, chi cammina, extra, posto, `wk` e `codaPiu`;
   - uno strato vivo ogni 111 ms, che diventa ogni fotogramma solo mentre qualcuno cammina o la camera si muove;
   - la camera si sposta in 555 ms, con una curva cubica che rallenta alla fine;
   - IntersectionObserver e `visibilityState` fermano il ciclo quando la pianta non si vede;
   - densità dei pixel al massimo 2;
   - con `prefers-reduced-motion` niente animazioni: si salta subito all'arrivo.
4. **`components/ufficio/Scheda.tsx`**, la scheda del senior:
   - avatar, stato, stanza, descrizione, la striscia dei 30 giorni, l'ultima mossa;
   - «Cosa sa fare», «Passa il lavoro a», «Dai un compito a», che usa la coda vera di oggi (`/api/ufficio/compito`);
   - i profili arrivano solo quando apri la scheda: oggi sono 27 KB dentro il codice della pagina.
5. **`components/ufficio/Ufficio.tsx`**, il guscio, come la tavola del computer:
   - una testata di una riga: indietro, titolo, «dal vivo · dati delle HH:MM», la casella cerca/chiedi/affida, «Prova ▾», Giorno/Notte;
   - sotto, la pianta al 61,8% e una colonna al 38,2%;
   - nella colonna: le attese di Nicola, il battito dei 60 giorni, «Cosa lavora davvero», «Da guardare» (`CasellaLavoriTrovati`), le stanze più sveglie;
   - quando scegli un senior, la colonna diventa la sua scheda;
   - la chat «Chiedi alla squadra» resta con tutte le funzioni di oggi: più conversazioni, archivio, gli ultimi 6 scambi;
   - sotto i 900 px la pagina diventa la tavola del telefono.
   - Il menu «Prova» mette la scritta «Prova» su tutto quello che simula.
6. **I dati:** `/api/ufficio` risponde con ETag e 304. Quella rotta appartiene alla sessione della porta, che va avvisata.
   - La pagina legge 1 volta al minuto, invece di 2.
   - Se la risposta è 304, la pagina non ricalcola niente.
- `pianta.ts` resta finché qualcosa la importa: `percorso`, `chiStaQui` e la sua prova. Non cancellarla. Se resta senza usi, dillo nella richiesta.

## Le regole del disegno
- **L'armonia:**
  - spazi di 8, 13, 21 e 34 px, divisioni al 61,8 e al 38,2%;
  - tempi multipli di 111 ms;
  - la trama a quincunx al massimo all'8%, mai dietro al testo;
  - con riduci movimento non si muove niente;
  - nessun 14, 18, 88, 666 o 17 in misure, tempi e quantità.
- **Niente numeri inventati:** il movimento nasce da eventi veri. Le simulazioni portano la scritta «Prova».
- **I colori:**
  - fondo `#17130f`, pannelli `#221c18`, testo `#f3ebe0`, testo secondario `#b5a998`;
  - accento `#e9a084`, pulsante `#b35e44`, verde `#6cc17a`, ambra `#f4c25b`;
  - carattere Inter.

## Le misure da battere (dalla tavola dei numeri)
| Cosa | Oggi | Dopo |
|---|---|---|
| Processore occupato a pagina ferma | 21% di un processore | sotto il 3%, 0% fuori dallo schermo |
| Codice che la pagina scarica | 50 KB compressi | circa 25 KB |
| Dove comincia la pianta | a 690 px dall'alto | a circa 80 px |
| Lunghezza della pagina | 3.170 px | una schermata |
| Letture dei dati | 2 al minuto | 1 al minuto, con ETag |
| Il codice della pagina | 1 file da 2.124 righe | 6 pezzi |

Misura ogni riga a lavoro fatto e mettila nella richiesta.

## Prima della richiesta di unione
1. `node --test src/lib/ufficio-*.test.mts`, `node_modules/.bin/tsc --noEmit -p .` e `next build`, tutti in `pannello/`.
2. Un collaudatore separato (skill `collaudo`) con il mandato di distruggere. Deve provare:
   - La risposta 401 della porta.
   - I compiti che entrano nella coda.
   - La chat con più conversazioni.
   - Il menu «Prova».
   - Il telefono.
   - Riduci movimento.
   - 201 senior.
   - La pianta ferma quando non si vede.
3. `node cervello/radiografia-in-corsa.mjs`.
4. La richiesta di unione su ad-mycity: titolo detto a voce, corpo con i quattro blocchi, per ultima nella fila. Il merge è di Nicola, niente rilascio.
5. La riga ESITO: `node cervello/chiusura-loop.mjs registra frontend-dev …`.
6. La memoria: una riga corta in `LAVORO-APERTO.md`; avvisare la coordinatrice e Nicola.

## Anteprima
https://claude.ai/artifact/SdYSA3U8mvipz61zJbirW3. L'ultima versione pubblicata è la `1796784972-5e29`, con tre tavole: computer, telefono e numeri.
