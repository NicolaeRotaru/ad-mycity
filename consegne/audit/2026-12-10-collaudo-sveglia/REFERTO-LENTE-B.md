# Collaudo lente B: «nasce rotto?», la sveglia dei senior

Collaudati: AD `397d72173` (con main unito) e N8N `55d9a6f`, gli stessi commit del ramo pubblicato `claude/happy-mccarthy-1pc0ak`.
Collaudatore: QA, che non ha costruito il pezzo. Data: 2026-12-10, dalle 18:05 alle 18:45 circa, ora di Piacenza (l'orologio della macchina segna un'ora in meno).

## Verdetto

**BOCCIATO.** Il codice regge: con la sveglia spenta il 21 e il 28 fanno esattamente quello che facevano prima, e il build passa. La bocciatura viene dalle istruzioni di montaggio. Il piano chiede di ricaricare il flusso 21, oggi in vero. Fatto con il comando scritto nel LEGGIMI, il 21 torna in prova e smette di mandare su Telegram gli avvisi degli ordini fermi. Si ripara con due righe di documentazione.

## In parole semplici
Questo è il referto di chi ha provato a rompere la sveglia dei senior montandola sul serio.
Il codice regge: con la sveglia spenta, la sentinella e il flusso dei compiti fanno quello che facevano prima.
Il guaio stava nelle istruzioni. Chi ricaricava la sentinella come scritto la rimetteva in prova, e gli avvisi degli ordini fermi si spegnevano.
Un esempio: i 5 ordini di Pane Quotidiano fermi da giorni non sarebbero più arrivati su Telegram.

## Cosa cambia per te
Niente, finché non si accende. I difetti trovati qui sono stati riparati la sera stessa; il ricollaudo ha il suo referto in questa cartella.

## Cosa devi fare
Niente: questo referto serve ai costruttori e al ricollaudo.

## Cosa non ho verificato
Il collaudatore non ha chiamato n8n vero né il Pannello vero. L'elenco completo è nell'ultima sezione.

---

## Dettagli tecnici

## Il montaggio

| Comando | Sul ramo | Su main | È colpa nostra? |
|---|---|---|---|
| `node cervello/test-cervello.mjs` | exit 1, 3 rossi su 561 file, più 30 ⚪ (manca bats) | exit 1, **gli stessi 3 rossi** su 560 file, gli stessi 30 ⚪ | no |
| ↳ i 3 rossi | `due-case` (2 casi: 15 e 16), `il-banco-che-provava-una-difesa-su-sei` (caso 7), `il-numero-di-una-card-archiviata-resta-speso` (caso ⑬) | identici, caso per caso, sia nella suite intera sia lanciati uno alla volta | no (ambiente o già su main) |
| `node cervello/test-pannello.mjs` | ✅ 33 file su 33 | ✅ 32 file su 32 | no |
| `cd pannello && npx tsc --noEmit -p .` | exit 0. Rifatto con `--incremental false` (7,9 s), exit 0. Un file di prova con un errore apposta dava exit 2: il controllo funziona | exit 0 | no |
| `node cervello/sveglie-senior.mjs --check` | ✅ «201 senior, 615 sveglie attive, 28 scritte» | non c'è (il file è nuovo) | — |
| `node cervello/coerenza-fatti.mjs` | exit 0 | exit 0 | no |
| `node cervello/cancello-lotto.mjs` | **exit 1, «NON SI CONSEGNA»** (dettaglio nelle tre righe sotto) | non lanciato intero; i suoi passi rossi lanciati da soli su main: radiografia exit 0 (⚪ «non applicabile»), cancello-stop exit 2 (⚪) | in parte |
| ↳ test del cervello | i 3 rossi qui sopra | gli stessi | no |
| ↳ radiografia del perimetro toccato | ❌ «5 file mai riguardati e 4 riguardati prima dell'ultima modifica» | ⚪ | **sì** (passo 3 del PIANO non ancora fatto) |
| ↳ verdetti senza lettore | ❌ un allarme scritto nello SPEC senza una card in AZIONI-IN-ATTESA · nessuna riga ESITO in nessun quaderno · PIANO con 7 punti difficili in più e SPEC con 30 (regola AR-478) | ⚪ | **sì** (passi 3 e 4 del PIANO) |
| ↳ mutazioni del lotto | ⚪ 9 non misurate: il link `node_modules/node_modules` messo da chi ha preparato la copia non si copia (EISDIR) | — | no (ambiente) |
| ↳ mutazioni rifatte a parte (link spostato, poi rimesso) | AR-234 «la serratura lascia entrare tutti»: misurata, la prova diventa rossa ✅. I 6 casi AR-801: ⚪, manca `tsx` | — | no |
| `cd pannello && npm run build` (tetto 20 minuti) | ✅ exit 0 in 27,7 s. Il prebuild stampa «✅ Scritto pannello/src/lib/ufficio/sveglie.json: 201 senior». Le rotte `/api/ufficio/sveglia` e `/api/ufficio/sveglie` sono nell'elenco. Nessun file tracciato cambiato, 0 file toccati in `node_modules` | non lanciato: serviva solo se il ramo falliva | no |
| N8N: `node --test "flussi/test/*.test.mjs"` | 548 passati, 0 rossi, 2 saltati (550) | 531 passati, 0 rossi, 2 saltati (533) | no |
| N8N: costruzione con `--scrivi` | 21: 16 nodi · 28: 13 nodi · 28c: 11 nodi, in prova e in vero. Controlli a posto | 21: 12 nodi · 28: 13 nodi | no |

### Rompe quello che oggi funziona? Le misure

- **21 con `SVEGLIA` di serie (spenta).** Ho costruito il 21 da main e dal ramo e li ho fatti camminare con gli stessi ingressi (`prove/confronta-21.mjs`). Sei casi: prova e vero, per «payout e carrello», «niente» e «giro cieco».
  - In tutti e sei: stessa uscita di «Valuta le sentinelle», stessi messaggi Telegram, stessa memoria del flusso, **0 chiamate HTTP**.
  - L'unica differenza: gira un nodo in più, il bivio «Sveglia accesa?», e il ramo si ferma lì.
  - Differenze nel JSON costruito: due chiavi nuove nel Config (`SVEGLIA=spenta`, `PANNELLO_URL`), il testo della nota, 4 nodi nuovi e un collegamento nuovo da «Valuta le sentinelle».
  - L'avviso parte prima della sveglia: «Sveglia accesa?» sta a y=200, «Avviso da mandare?» a y=0, e l'ordine è v1.
- **28 con una fonte diversa da «sveglia».** Ho provato nove fonti: assente, `pannello`, `turno`, `Turno`, `""`, `null`, `altro`, `SVEGLIA` (`prove/confronta-28.mjs`). Le uscite di «Controlla il compito» sono **identiche byte per byte** fra main e ramo. Cambia solo `fonte: "sveglia"`.
- **Ricaricare il 21 seguendo il LEGGIMI** lo rimette in prova. È il difetto D1 qui sotto.

### La serratura (`prove/serratura-vicini.mts`, e `pannello-serratura.test.mjs`: 11 casi su 11 verdi)

- **Passano senza login e senza token:** `/api/ufficio/sveglia`, `/api/ufficio/sveglia/` e `/api/ufficio/sveglia/x`.
  - I sottopercorsi sono esenti come per ogni voce di ESENTI.
  - Sotto `sveglia/` non esiste nessuna rotta, quindi Next risponde 404.
- **Chiedono il login, con GET e con POST:** `/api/ufficio/sveglie`, `/api/ufficio/sveglie/`, `/API/UFFICIO/SVEGLIE`, `/api/ufficio/svegliax` e `/api/ufficio/sveglia.json`. Lo stesso per `..`, `%2e%2e` e `%2F..%2F` verso `sveglie` o `lavori-trovati`.
- **`GET /api/ufficio/Sveglia` passa il middleware.** Il confronto per l'esenzione mette tutto in minuscolo, ma il router di Next distingue le maiuscole: non c'è una rotta dietro. Le altre esenzioni si comportano allo stesso modo, quindi non è una cosa nuova.
- **La rotta stessa:** senza segreto risponde 401 e non legge né scrive niente. Lo provano i casi «senza il segreto giusto» di `porte-n8n-dell-ufficio`, verdi.

## I difetti

### D1 · GRAVE · Ricaricare il 21 come dice il LEGGIMI lo rimette in prova, e Telegram tace

- **Cosa succede.**
  - Il 21 è in vero dalle 17:27 di oggi: è stato caricato con `--manda --vero` (DECISIONI, ad-mycity#1319).
  - Per portare su n8n il ramo della sveglia va ricaricato. Il passo 5 del PIANO dice «ricarico del 21 e del 28 da main».
  - Il comando del LEGGIMI, riga 582, non ha `--vero`. Questo lotto quella riga l'ha toccata: ne ha cambiato solo il commento.
  - Il costruttore mette allora `MODALITA=prova`, e il PUT di `creaOAggiorna` sostituisce tutti i nodi.
  - Risultato: il flusso resta acceso ma non manda più gli avvisi degli ordini fermi (card #336). Sono quelli che il 9/12 mancavano, quando 5 ordini di Pane Quotidiano sono rimasti fermi da 8 a 26 giorni.
  - Il paragrafo nuovo del LEGGIMI, riga 539, rassicura chi ricarica: «Spenta, il 21 fa esattamente quello che faceva prima».
- **Comando.**
  ```
  cd N8N && node flussi/21-sentinella-dati/costruisci.mjs --scrivi /tmp/x.json && node -e 'const w=require("/tmp/x.json");console.log(w.nodes.find(n=>n.name==="Config").parameters.assignments.assignments.find(a=>a.name==="MODALITA").value)'
  grep -n "21-sentinella-dati/costruisci.mjs --manda" flussi/LEGGIMI.md
  ```
- **Uscita vera.**
  ```
  21 costruito: 16 nodi, controlli a posto.
  MODALITA=prova SVEGLIA=spenta
  582:N8N_API_KEY=… node flussi/21-sentinella-dati/costruisci.mjs --manda   # la chiave del database dal 17, il segreto della sveglia dal 28
  PIANO.md:25: 5. Dopo l'unione (firma di Nicola): rilascio del Pannello, carico del 28c spento e in prova, ricarico del 21 e del 28 da main.
  ```
- **Capita da solo?** Sì: al primo ricarico fatto seguendo le istruzioni di questo lotto. La riga senza `--vero` c'era già su main, ma su main nessuno doveva ricaricare il 21. È questo lotto che lo chiede.
- **Rimedio.** Scrivere `--manda --vero` nella riga 582 del LEGGIMI e nel passo 5 del PIANO. Meglio ancora: con `--manda`, il costruttore tiene la MODALITA del flusso vivo.

### D2 · GRAVE, ma non al montaggio (nasce spento) · Con il 28 che rifiuta, ogni chiamata in vero scrive una riga nuova in errore

- **Cosa succede.**
  - Una sveglia rifiutata da n8n con una risposta certa va in errore come «La sveglia non è partita». Capita con il 404 del 28 spento e con il 401 di un segreto sbagliato.
  - Quella riga non conta nei tetti e non blocca la stessa chiave: è voluto, ed è il caso 13 dello SPEC.
  - Così la chiamata dopo sceglie di nuovo lo stesso lavoro e scrive un'altra riga. Il 28c chiama 4 volte all'ora. Il 21 chiama ogni 15 minuti finché una sentinella è accesa, e oggi lo è: 5 ordini fermi.
  - In 2 ore si accumulano 16 righe e 16 invii a n8n. Sulle 24 ore fanno fino a 192 righe.
  - A 200 righe la porta risponde 503 a tutti, anche dopo che il 28 è tornato, finché le righe non escono dalla finestra di 24 ore.
  - Le righe si vedono nella coda dell'Ufficio. Riempiono anche i 120 compiti più recenti che la caccia rilegge (`leggiRigheCompitiUfficio(120)`): l'effetto sulla caccia non l'ho misurato.
- **Comando.** Copia della prova delle porte, con un caso in più e il database e n8n finti:
  ```
  cd ad-mycity && node --test --test-name-pattern=COLLAUDO ../prove/porte-collaudo.test.mjs
  ```
- **Uscita vera.**
  ```
  # COLLAUDO esiti: 502/502 502/502 502/502 502/502 502/502 502/502 502/502 502/502 | righe nella coda: 16 | stati: errore | invii a n8n: 16
  # COLLAUDO 200 righe: 503 nella coda ci sono almeno 200 sveglie dell'ultimo giorno: i conti non sono interi, nessuna sveglia
  ```
- **Capita da solo?** Sì, dopo l'accensione in vero, ogni volta che il 28 è spento o ricaricato o che n8n rifiuta. Al montaggio non succede, perché tutto nasce spento e in prova.
- **Rimedio.** Una sveglia «non partita» blocca la stessa chiave per un'ora: un 28 spento dà al massimo una riga all'ora per problema, non otto. Va fatto prima di accendere in vero.

### D3 · MINORE, ma blocca la consegna di questo lotto · Il cancello del lotto oggi è rosso per passi non ancora fatti

- **Cosa succede.** Mancano quattro passi:
  - la radiografia in corsa: 5 file mai riguardati e 4 riguardati prima dell'ultima modifica;
  - una riga ESITO in un quaderno;
  - la card in AZIONI-IN-ATTESA per l'allarme scritto nello SPEC;
  - la leggibilità di PIANO e SPEC: 7 e 30 punti difficili in più.

  Su main i due controlli escono ⚪. Il PIANO li elenca come passi 3 e 4, quindi è lavoro non finito, non un guasto.
- **Comando.** `node cervello/radiografia-in-corsa.mjs` (exit 1) e `node cervello/cancello-stop.mjs` (exit 1).
- **Uscita vera.**
  - «❌ 5 file mai riguardati e 4 riguardati prima dell'ultima modifica».
  - «❌ ho committato 15 file di lavoro e non ho lasciato una riga di esito in nessun quaderno (AR-154)».
- **Capita da solo?** Sì, a ogni lancio del cancello finché i passi non sono fatti.
- **Rimedio.** Fare i passi 3 e 4 del PIANO, poi rilanciare `cancello-lotto`.

### D4 · MINORE · Toccare la tabella delle sentinelle o la squadra ora fa diventare rossa la suite di tutti

- **Cosa succede.**
  - La prova `sveglie-senior.test.mjs` pretende che `sveglie.json` sia identico a quello che il generatore scriverebbe adesso.
  - Per romperla basta un ritocco normale: una riga nuova in `cervello/sentinelle.md`, un `|` dentro una cella, o un senior aggiunto in `squadra.json`.
  - Da quel momento la suite resta rossa per tutti finché qualcuno non lancia `--scrivi`. La suite è un vincolo duro nel giro e gira nella CI.
  - Nel build il prebuild va avanti con il file vecchio (`|| true`). Se ne accorge solo la prova.
  - Dal 1/11 `sentinelle.md` è cambiata 6 volte e `squadra.json` 7. Un precedente c'è già: `squadra-ufficio.test.mjs` fa lo stesso per `squadra.json`.
- **Comando.** Su una copia in `sim/`, con una riga a 6 colonne:
  ```
  cd sim/pannello && sh -c 'node ../cervello/sveglie-senior.mjs --scrivi || true'; echo $?; node ../cervello/sveglie-senior.mjs --check; echo $?
  ```
- **Uscita vera.**
  ```
  ❌ Il registro delle sveglie non si genera: cervello/sentinelle.md, riga 75: la tabella deve avere 5 colonne, qui ne ha 6
  prebuild-step exit=0   (sha1 del file prima e dopo: 4e79edb57a62471f15d50af7578401386414b4ba, uguale)
  check exit=1
  ```
- **Capita da solo?** Sì, al prossimo ritocco della tabella senza rigenerare. Non serve nessuna malafede, e il rimedio viene stampato.
- **Rimedio.** Una riga in testa alla tabella di `sentinelle.md` che dice di lanciare `node cervello/sveglie-senior.mjs --scrivi` dopo ogni modifica. Oppure farlo rigenerare a `genera-squadra-ufficio`.

### D5 · MINORE · Conflitto con la sessione che sta per unire `via-ad.ts`

- **Cosa succede.** Il ramo `origin/claude/optimistic-brahmagupta-p9qw9k` modifica la stessa riga `fonte:` e la firma di `corpoPerN8n`, per gli allegati. Chi unisce per secondo deve risolvere a mano.
  - Con `adoring-turing-2wx40q` l'unione è pulita.
  - Con `gracious-dijkstra-58qk90`, la sessione della notizia, c'è conflitto solo in `BACHECA-SESSIONI.md`. La sua `squadra.json` lascia verde `--check`.
- **Comando.** `git merge-tree --write-tree --name-only 397d72173 refs/remotes/origin/claude/optimistic-brahmagupta-p9qw9k`, lanciato su una copia `--mirror --shared` in scratch.
- **Uscita vera.** `CONFLICT (content): Merge conflict in pannello/src/lib/ufficio/via-ad.ts`, exit 1.
- **Capita da solo?** Sì, al momento dell'unione. È testuale e si risolve in fretta. Va però rifatta la prova `ufficio-via-ad` dopo.
- **Rimedio.** Unire prima l'altra sessione, poi riprendere `via-ad.ts` e rilanciare `test-pannello`.

### D6 · MINORE · `--check` lanciato da un percorso con un link esce 0 senza guardare niente

- **Cosa succede.** Il controllo «sono io il programma lanciato?» confronta `import.meta.url` con `file://argv[1]`.
  - Da un percorso che passa per un link simbolico il confronto fallisce.
  - Il programma allora non fa niente ed esce 0: un verde muto.
  - Lo stesso schema è in 93 programmi di `cervello/`. Nella CI e su Vercel non ci sono link.
- **Comando.** `ln -s ad-mycity link-ad && node link-ad/cervello/sveglie-senior.mjs --check; echo $?`
- **Uscita vera.** Nessuna riga, `exit via link: 0`. Lanciato direttamente stampa «✅ … allineato», exit 0.
- **Capita da solo?** Solo se qualcuno lancia da un percorso con un link.
- **Rimedio.** Confrontare con `pathToFileURL(realpathSync(process.argv[1]))`.

### D7 · MINORE · Con il login scaduto il riquadro resta su «Leggo la sveglia…» per sempre

- **Cosa succede.** Su una risposta 401 il riquadro esce prima di cambiare stato, e alla prima apertura resta nel caricamento. Gli altri guasti non fanno cadere la pagina:
  - un errore di rete, un 503, un 504 o una pagina HTML al posto dei dati, un corpo vuoto: `r.json()` lancia oppure `r.ok` è falso, e appare «Non riesco a leggere la sveglia…»;
  - una coda non letta: appare «I conti di oggi non si leggono».

  Il componente usa solo campi che la GET mette sempre, è montato una volta sola e non legge niente sul server.
- **Comando.** Lettura del codice, `RiquadroSveglia.tsx` righe 23-30. Non l'ho provato in un browser.
- **Capita da solo?** Sì, quando il login scade, ma la riga in alto della pagina lo dice già.
- **Rimedio.** Sul 401, mettere un testo «entra di nuovo per vedere la sveglia».

### D8 · MINORE · Pannello nuovo con il 28 vecchio: la sveglia arriva all'AD come «scritta da Nicola»

- **Cosa succede.** Il 28 di main tratta una fonte che non conosce come `pannello`. Se si accende la sveglia in vero prima di ricaricare il 28, l'AD legge «un compito che Nicola ha scritto lui stesso».
- **Comando.** `prove/confronta-28.mjs`, caso `fonte="sveglia"` sul codice di main.
- **Capita da solo?** Solo se l'ordine di accensione è sbagliato.
- **Rimedio.** Nella card di accensione: prima il 28 ricaricato, poi `MODALITA=vero` nel 28c.

## Le altre domande del mandato

- **La porta quando le cose vanno male.**
  - **Coda illeggibile:** 503, nessuna scrittura e nessun invio (prova verde).
  - **Caccia più lenta di 8 secondi:** con un ritardo finto di 9,5 s la porta ha risposto in 8.005 ms con l'avviso «la caccia ai lavori non si legge: svegliano solo i segnali». Il segnale rosso ha svegliato operations, una riga in corso.
  - **File della notizia:** assente o rotto, non frena nessuno (prova verde). Un `quando` che non si legge frena per sempre i senior di quel giro, ma solo sui gialli. È voluto («nel dubbio si sveglia di meno»), e il programma della notizia sul suo ramo scrive il formato giusto, «AAAA-MM-GG HH:MM».
  - **Registro `sveglie.json` assente:** è importato direttamente nel codice, quindi il build si ferma con un errore chiaro e anche `--check` è rosso.
  - **Registro vecchio:** il prebuild lo rifà a ogni build. Se il generatore fallisce, il build va avanti con quello salvato nel repo (D4).
- **Convivenza col 28b.**
  - Gli orfani si chiudono dopo 60 minuti dall'ultimo aggiornamento. La sveglia passa «in corso» appena n8n la prende, n8n aspetta al massimo 30 minuti e all'AD si chiedono 25 minuti. Nel caso normale non si incrociano.
  - Una sveglia chiusa come orfana porta «Chiuso dal giro degli orfani.»: continua a contare nei tetti e blocca la stessa chiave per 24 ore. Niente sveglie doppie e conti giusti.
  - La ricerca del turno non prende le righe della sveglia: provato sul testo peggiore, 13.463 byte. La sveglia riconosce le sue righe dalla prima riga.
- **Allineamento.** In tutti e due i depositi il ramo è indietro di 0 commit rispetto a `origin/main`. Vale con i riferimenti presi alle 17:03: non ho fatto un fetch nuovo.

## Cosa NON ho potuto verificare

- **n8n vero:** non l'ho chiamato. Restano da vedere sull'istanza:
  - come gira il bivio nuovo;
  - se il PUT conserva la memoria del flusso (la DECISIONE delle 17:27 dice di sì);
  - il nome dell'intestazione nella credenziale.

  Ho camminato i flussi con `percorri-flusso.mjs`, che imita l'ordine v1.
- **Il riquadro in un browser:** l'ho solo letto (D7).
- **Il build su Vercel:** ho provato solo il build locale. Su Vercel i file fuori da `pannello/` sono raggiungibili anche per gli altri due generatori, e non c'è un `.vercelignore`.
- **Main oltre le 17:03:** non ho fatto fetch.
- **Il cancello intero su main:** non l'ho lanciato. Ho lanciato su main la suite intera e i due controlli rossi, uno per uno.
- **Mutazioni e prove in bash:** 6 mutazioni AR-801 non misurate (manca `tsx`) e 30 prove `.bats` non eseguite (manca `bats`). È lo stesso su main.
- **Il filtro della ricerca:** il `like` di Supabase vero non l'ho provato. L'ho simulato con la stessa espressione della prova.
- **I 3 rossi della suite:** sono identici su main. La causa non l'ho cercata.
- **D2 sulla caccia:** l'effetto delle righe in errore sui 120 compiti che la caccia rilegge non l'ho misurato.

## Tracce che ho lasciato

- In `/tmp/claude-0/s/179154724192/scratchpad/collaudo-b/` ci sono:
  - il worktree `ad-main` su `origin/main`, registrato in `/home/user/ad-mycity/.git/worktrees` come chiesto (si toglie con `git worktree remove --force …/ad-main`);
  - le copie `mirror.git` e `n8n-mirror.git` (`--shared`, solo lettura sull'originale), `n8n-main`, `sim`, `build`, `prove` e i file `out-*`.
- Nelle copie:
  - i file di `auto-coscienza/` sono stati riscritti dalle prove;
  - un file di prova `.ts`, creato per il controllo dei tipi, è stato tolto subito;
  - il link `node_modules/node_modules` è stato spostato durante le mutazioni e poi rimesso.
- Le prime due corse della suite hanno lasciato file temporanei in `/tmp` (il `tmpdir` di sistema). Le corse dopo usavano `TMPDIR` nello scratch.
- Nessun server avviato e nessuna chiamata a n8n, Pannello, Supabase o Telegram.
