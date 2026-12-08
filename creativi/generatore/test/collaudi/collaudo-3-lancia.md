---
data: 2026-12-04 19:15
oggetto: terzo collaudo del generatore di video, il programma di lancio (lancia.mjs) con scheda/lancio.sh, scheda/sonda.py, scheda/ponte.py e test/lancia.test.mjs
collaudatore: qa (chi ha costruito non collauda)
codice collaudato: commit 5927dbc1d sul ramo claude/compassionate-noether-60njcb, lancia.mjs sha256 b958cb99…0e81
copia delle prove: /tmp/claude-0/s/918036872645/scratchpad/collaudo-lancia/gen (il deposito non è stato toccato)
verdetto: non si lancia finché non sono chiusi L1 e L2
---

# Referto: il programma che noleggia la scheda e la distrugge

> **In breve.** Il giro normale funziona: l'ho montato intero e la scheda finta è stata noleggiata, usata, svuotata e distrutta.
> Ma se il programma muore nel modo sbagliato, la scheda vera resta accesa e niente la distrugge. Oggi non si lancia.

## In parole semplici

Parlo del programma di lancio. Noleggia su vast.ai, un sito che affitta computer con scheda grafica a ore, una scheda per fare le clip del video.
Poi ci porta il lavoro, lo segue, riporta a casa le clip e alla fine distrugge la scheda, così smette di costare.
La domanda del collaudo era una: può lasciare la scheda accesa, o spendere più dei 3 dollari firmati da Nicola?

Il giro normale regge. L'ho montato tutto su questo computer, con un vast.ai finto e i programmi veri della scheda.
Il lavoro è partito, ha girato un minuto, sono tornati a casa 32 file di clip, l'esito e 5 registri, poi la scheda è stata distrutta.
Le 15 prove del costruttore sono verdi.

Però ci sono due modi, nel lavoro di tutti i giorni, in cui il programma muore senza distruggere la scheda:

- si chiude la finestra del terminale, o cade la connessione;
- l'uscita del programma finisce in un «tubo» che si chiude. Succede se lo si lancia in sottofondo da una chat, che poi si chiude.

Li ho provati tutti e due: il programma muore in un secondo, la scheda finta resta accesa, nessuna richiesta di distruzione.

E quando il programma è morto, sulla scheda niente la distrugge.
Il «guardiano» sulla scheda la **ferma** soltanto, e una scheda ferma su vast.ai continua a pagare il disco.
Il guardiano poi si accende solo quando parte il lavoro, non durante l'accensione. E non è mai stato provato su vast.ai vera.

Un esempio con i numeri di oggi. Il programma sceglierebbe una scheda RTX 5090 in Texas, con un disco da 110 GB: costa 0,77 $ all'ora.
Se il programma muore prima che parta il lavoro, la scheda costa 0,77 $ all'ora senza fine. Supera i 3 $ firmati in circa 4 ore.
In meno di 5 ore il credito scende sotto il minimo di 19 $, dai 22,65 di oggi.
Se muore più tardi, il guardiano la ferma verso 2,77 $ spesi, se funziona. Da lì il solo disco costa 0,10 $ all'ora, 2,45 $ al giorno, finché qualcuno non la cancella a mano.

C'è un terzo difetto che riguarda i numeri stampati.
Il preventivo scrive «prezzo vero dell'offerta: 0,674 $ all'ora». Con tutto il disco noleggiato il prezzo è 0,7685: il 14% in più.
Il motivo: l'offerta di vast.ai conta solo 8 GB di disco su 110.

## Cosa cambia per te

Oggi non lancerei. Non perché il giro normale non funzioni, ma perché il giro raro costa senza limite.
Detto in un altro modo: i 3 dollari valgono solo finché il programma resta vivo dall'inizio alla fine, e niente lo garantisce.

La riparazione è piccola, in due pezzi:

- il programma distrugge la scheda anche se si chiude la finestra o la sua uscita;
- la scheda si distrugge da sola se il programma smette di chiamarla per 20 minuti. Distrugge, non ferma.

Secondo la documentazione di vast.ai, la chiave che vive sulla scheda può distruggerla.

Dopo la riparazione serve una prova pagata minuscola, sotto 0,20 $, per vedere su vast.ai vera che la scheda sparisce da sola.
È l'unico modo di saperlo: da qui non si può.

Quando tutto va liscio, la spesa resta sotto i 3 dollari. Ho rifatto il conto: il programma si ferma a 2,80 $ e distrugge entro circa 4 minuti, quindi 2,85 $ in tutto.
Questo vale se il prezzo che vast.ai dà per la scheda noleggiata comprende il disco. Non l'ho potuto verificare.

## Cosa devi fare

- Niente da firmare adesso: il lancio vero resta fermo.
- Far chiudere al costruttore i difetti L1 e L2. Nello stesso giro anche L3, L4 e L5: poche righe ciascuno.
- A riparazione fatta, firmare una prova da al massimo 0,20 $. Si uccide il programma apposta e si guarda nel pannello di vast.ai che la scheda sparisca.
- Al lancio vero, l'AD lo lancia staccato dalla chat, così chiudere la chat non lo uccide. Alla fine tu guardi che il pannello di vast.ai mostri zero macchine.

## Cosa non ho verificato

- Niente su vast.ai vera: nessun noleggio, come da mandato. Ho solo letto il credito, le offerte e l'elenco delle macchine accese.
- Il credito è 22,65 $. Le macchine accese sono zero.
- Se il prezzo che vast.ai dà per la scheda noleggiata comprende i 110 GB di disco. Se non li comprende, sul percorso del tetto si spenderebbero circa 3,2 $.
- Se il «ferma» del guardiano funziona davvero su vast.ai: il costruttore stesso scrive che non è mai stato provato.
- Che programma gira come primo processo sulle schede di vast.ai. La difesa «uccidi il processo 1» qui non fa niente, l'ho provato. Là forse funziona.
- Il flusso n8n vero, i suoi tempi massimi e la grandezza massima dei file: ho usato un inoltro locale al suo posto.
- Come lo strumento della chat ferma un comando lungo. Se lo ferma col segnale di fine gentile, il programma distrugge la scheda; se lo uccide, no.
- La documentazione di vast.ai non si apre da qui. Due fatti (il disco si paga anche da fermi, la chiave della scheda può distruggerla) vengono dai riassunti di una ricerca web.

---

## Dettagli tecnici

### Le cinque domande, con la prova

**1. Esiste un percorso in cui la macchina resta accesa dopo l'uscita?** Sì, cinque.

| Percorso | Cosa succede | Prova |
|---|---|---|
| SIGHUP (terminale chiuso, ssh caduto) | muore subito, zero DELETE, istanza viva | P1, rifatta 2 volte |
| uscita chiusa (EPIPE: `&` da uno strumento, `\| head`, `\| tee` che muore) | `Error: write EPIPE`, uscita 1, zero DELETE | P2, rifatta 2 volte |
| SIGKILL / contenitore che muore | istanza viva; `.lancia.blocco` contiene il PID, non l'istanza; il rilancio dice solo «vast.ai mostra già 1 macchina/e (999)… Non noleggio» | P9 |
| DELETE rifiutata per ~40 s (5 tentativi in 25 s + 1 in chiusura) | istanza viva, «ATTENZIONE: restano…», uscita 4 (130 se c'era stato Ctrl-C) | P3, P3b |
| Ctrl-C mentre vast.ai crea l'istanza con più di ~10 s di ritardo | stampa «Nessuna macchina rimasta accesa», esce 130, l'istanza compare dopo | P4 |

Reggono: Ctrl-C e SIGTERM in accensione, durante il caricamento, nel giro e nello scarico finale (P-C1, P-C2 e le prove del costruttore); errore 502 al noleggio dopo che vast.ai ha creato l'istanza (la chiusura la trova per etichetta e la distrugge, prove3); ponte muto in accensione (si ferma al limite e distrugge, prove3 su una copia col limite a 2,5 s); `esegui` che fallisce. Eccezioni non prese: solo l'EPIPE. Promesse respinte senza gestione: nessuna trovata.

**2. Si può spendere più di 3 $?** Sul giro normale no; sui giri sotto sì.

Il conto ricalcolato sulla scheda che il programma sceglie oggi (offerta 63600186, RTX 5090, Texas, `dph_base` 0,6667, `storage_cost` 0,6667 $/GB/mese, traffico 0,0026 $/GB):

- prezzo con 110 GB di disco: 0,6667 + 0,6667 × 110 / 720 = **0,7685 $/h**; il preventivo stampa 0,674 (L3);
- traffico: 0,0026 × 77,82 GB = 0,20 $, contato tutto subito: giusto;
- il tempo si conta dalla risposta al noleggio, quindi l'avvio fatturato è dentro: giusto;
- `lancia.mjs` si ferma a 2,80 $ (margine 0,2): (2,80 − 0,20) / 0,7685 = 202,8 min dal noleggio;
- dalla decisione alla distruzione: ≤ 30 s di attesa + ≤ 3 min di scarico + ≤ 25 s di DELETE ≈ 0,05 $. Totale ≈ **2,85 $**.

Dove si supera: ① scheda orfana (L1, L2): senza limite; ② se `instances[].dph_total` non comprende il disco, l'orologio usa 0,674 e si ferma a 3,853 h, che al prezzo vero fanno **3,16 $** più il ritardo (L3, non verificato); ③ un file lento o una chiamata appesa durante lo scarico «di 3 minuti» (L8: meccanismo provato, ~0,2 $ per chiamata appesa nel mondo vero).

Il prezzo usato in corsa è quello dell'istanza (`dph_total`, letto una volta dopo l'accensione), con ripiego silenzioso su quello dell'offerta se manca. Il preventivo e la scelta usano il prezzo dell'offerta, che è una stima con 8 GB di disco.

**3. Va qualche chiave sulla scheda?** No. L'onstart porta solo `ponte.py` compresso e un segreto di percorso nuovo (32 caratteri esadecimali). L'ambiente dell'istanza è solo la porta (`-p 8080:8080`). I caricamenti sono `avvia.sh` (lancio.sh più prezzo e id), `sonda.py` e il pacco (`lavoro.json`, `scheda/`, `giudice/`, `ingressi/` vuota). Ho rifatto il pacco vero e ci ho cercato i valori veri degli 11 segreti di questo contenitore e 12 forme di chiave: zero. La chiave dell'istanza (`CONTAINER_API_KEY`) si usa sulla riga di comando di `vastai`, visibile solo sulla scheda, e non si stampa. Due note: il rilevatore di chiavi di `lancia.mjs` non vede chiavi Stripe, Hugging Face, GitHub, AWS né quelle di vast.ai (L11); il segreto vero esposto sta altrove, il webhook del ponte in un deposito pubblico (L12).

**4. Guardiano e programma di lancio si contraddicono?** Sì (L5). Il guardiano **ferma** e non distrugge: il disco resta fatturato (L2). Sul percorso del tetto il guardiano scatta a 200,9 min dall'accensione del contenitore, `lancia.mjs` a 202,8 min dal noleggio: chi arriva prima è quasi testa o croce. Quando arriva prima il guardiano, `lancia.mjs` crede a un guasto: segna fra le scartate una scheda sana, non scarica né `esito.json` né i registri, e distrugge (P6).

**5. Le prove provano quello che dicono?** Solo in parte (L11). Su 16 mutanti, 14 restano verdi. La prova «si ferma e distrugge prima di superarlo» resta verde con il tetto raddoppiato, il margine a zero, il traffico tolto e il prezzo dell'offerta al posto di quello vero. L'unica rottura della distruzione che le prove vedono è romperle **tutte e due** insieme.

### Riassunto

| | Gravità | Difetto |
|---|---|---|
| L1 | **bloccante** | Terminale chiuso o uscita chiusa: il programma muore e la scheda resta accesa |
| L2 | **bloccante** | A programma morto niente distrugge la scheda: il guardiano ferma (il disco si paga) e parte tardi, la difesa del ponte non uccide niente |
| L3 | grave | Il «prezzo vero» del preventivo è quello con 8 GB di disco: 0,674 contro 0,7685 $/h; la scelta premia chi fa pagare caro il disco |
| L4 | grave | La distruzione si arrende dopo ~40 s di errori di vast.ai; con Ctrl-C l'uscita è 130 anche se restano macchine |
| L5 | grave | Il guardiano ferma la scheda in gara con il programma: esito e registri persi, scheda sana scartata |
| L6 | minore | Se la prima offerta è già presa, il programma scarta la macchina sbagliata e controlla i minuti con la scheda sbagliata |
| L7 | minore | Ctrl-C durante un noleggio lento: «Nessuna macchina rimasta accesa» e l'istanza compare dopo |
| L8 | minore | Nessun tempo massimo sulle chiamate: lo scarico «al massimo 3 minuti» non ha un massimo |
| L9 | minore | Un solo errore 429 in accensione butta via il lancio; nessun controllo «nessun segno di vita da N minuti» |
| L10 | grave, non blocca | Una scheda in malafede può scrivere file fuori dalla cartella del lavoro, nel contenitore dell'AD |
| L11 | minore | Le prove: 14 mutanti su 16 sopravvivono; il rilevatore di chiavi vede poche forme |
| L12 | grave, non blocca | Il webhook del ponte n8n è un inoltro senza password verso qualunque indirizzo, scritto in un deposito pubblico |

Regola d'arresto applicata: L10 e L12 richiedono malafede, quindi si scrivono e non bloccano. Le prove deboli (L11) sono minori.

Tutte le prove distruttive girano su copie in `/tmp/claude-0/s/918036872645/scratchpad/collaudo-lancia/` contro un vast.ai e un ponte finti (`finto.mjs`, in appendice). Prima di rifarle: `cp -r creativi/generatore /tmp/claude-0/s/918036872645/scratchpad/collaudo-lancia/gen`.

---

### L1 · bloccante · Terminale chiuso o uscita chiusa: il programma muore e la scheda resta accesa

**Cosa succede.** `lancia.mjs` gestisce solo SIGINT e SIGTERM (righe 239-240). SIGHUP ha l'azione di serie: il processo muore. Una scrittura su un'uscita chiusa produce un `error` non gestito su `process.stdout`: il processo cade. In tutti e due i casi il `finally` non gira e nessuno chiama la DELETE.

**Perché capita da solo.** Il lancio vero durerà 2,5-3,5 ore. Il comando previsto è `NODE_USE_ENV_PROXY=1 node lancia.mjs … --via`, senza `nohup`, senza file di registro. Lanciato dallo strumento Bash in sottofondo, viene fermato di serie a 30 minuti e al massimo a 2 ore; lanciato con `&` e poi chiuso, la sua uscita si chiude. Un terminale chiuso o una connessione caduta mandano SIGHUP.

**La prova (rifatta due volte).**
```
P1 SIGHUP: uscita null SIGHUP | DELETE chiamate: 0 | istanze rimaste sul finto: [ 999 ]
P2 EPIPE: uscita 1 null | DELETE: 0 | istanze rimaste: [ 999 ] | stderr: Error: write EPIPE
P9 SIGKILL: istanze rimaste: [ 999 ] | .lancia.blocco contiene: "26753" (il PID, non l'istanza)
   rilancio senza blocco: ❌ vast.ai mostra già 1 macchina/e accesa/e (999): un solo noleggio alla volta. Non noleggio.
```
Comando: `cd /tmp/claude-0/s/918036872645/scratchpad/collaudo-lancia && node prove.mjs P1_ P2 P9`

**Quanto costa.** Scheda di oggi a 0,7685 $/h. Orfana prima di `esegui`: nessun guardiano, 3 $ superati in 3,9 h, credito sotto 19 $ in 4,75 h, credito a zero in 29,5 h. Orfana dopo: vedi L2.

**Riparazione proposta.**
```js
process.on('SIGHUP', () => interrompi('SIGHUP', 129));
for (const s of [process.stdout, process.stderr]) s.on('error', () => {}); // EPIPE: si va avanti e si distrugge lo stesso
process.on('uncaughtException', (e) => { console.error(e); interrompi('eccezione', 1); });
process.on('unhandledRejection', (e) => { console.error(e); interrompi('promessa respinta', 1); });
```
In più: il registro anche su un file nella cartella del lavoro; subito dopo il noleggio scrivere in `.lancia.blocco` l'id dell'istanza e la riga per distruggerla a mano; nelle istruzioni di lancio `setsid nohup node lancia.mjs … > lancio.log 2>&1 < /dev/null &`. Le prove nuove: SIGHUP, EPIPE e SIGKILL contro il finto, con l'istanza che deve sparire (le prime due) o con il rilancio che dice quale istanza distruggere (la terza).

### L2 · bloccante · A programma morto niente distrugge la scheda

**Cosa succede.** Le difese sulla scheda sono due, e nessuna distrugge.

- Il guardiano (`esegui.py --guardiano`) fa `vastai stop instance`. Secondo vast.ai una scheda ferma continua a pagare il disco; si smette solo distruggendola. Il guardiano lo accende `avvia.sh`, cioè solo dopo `esegui`: durante l'accensione e il caricamento non c'è.
- Il ponte (`ponte.py`, dall'onstart) dopo 40 minuti di silenzio fa `kill -TERM 1`. Dentro un contenitore il processo 1 ignora i segnali per cui non ha un gestore. Anche quando funzionasse, il contenitore si ferma e il disco si paga.
- Il guardiano calcola i minuti con il traffico del preventivo (0,44 $ a 0,006 $/GB), non con quello della scheda vera. Con una scheda ammessa a 0,012 $/GB il traffico vero è 0,93 $: a programma morto il guardiano lascerebbe arrivare a 3,49 $.

**La prova.** `kill -TERM 1` in uno spazio dei processi nuovo, con bash come processo 1:
```
kill -TERM 1 eseguito: uscita 0
PID 1 (bash senza trap) ancora vivo dopo kill -TERM 1
```
Comando: `unshare -fp --mount-proc bash -c 'sleep 0.2; ( sleep 0.5; kill -TERM 1; echo "uscita $?" ) & for i in 1 2 3 4; do sleep 1; done; echo "PID 1 ancora vivo"'`
Il resto è lettura: `esegui.py` righe 187-235, `ponte.py` righe 20-25, `avvia.sh` righe 44-46.

**Quanto costa.** Programma morto dopo `esegui`, guardiano che funziona: GPU fino a 200,9 min (≈ 2,77 $ con il traffico), poi disco a ≥ 0,10 $/h (110 GB × 0,667 $/GB/mese; da fermi può costare di più). 3 $ superati 2,3 ore dopo, credito sotto 19 $ dopo 8,6 ore, poi 2,45 $ al giorno.

**Riparazione proposta.**
- In `ponte.py`, cioè dal primo secondo: dopo 20 minuti senza chiamate, DELETE dell'istanza con la chiave dell'istanza (`https://console.vast.ai/api/v0/instances/$CONTAINER_ID/`, intestazione `Authorization: Bearer $CONTAINER_API_KEY`, letti dall'ambiente o da `/proc/1/environ` come fa `lancio.sh`). Solo se fallisce, `kill -TERM 1`.
- Il guardiano: `vastai destroy instance` al posto di `stop`, e con il traffico vero passato da `lancia.mjs` (per esempio `export TRAFFICO_VERO=…` in testa ad `avvia.sh`, il guardiano usa il più alto dei due).
- Una prova pagata da ≤ 0,20 $ con verifica umana: noleggio, `kill -9` del programma, la scheda deve sparire dal pannello entro 25 minuti. Senza questa prova la difesa resta una speranza, come scrive il costruttore.

### L3 · grave · Il «prezzo vero» del preventivo non è quello vero

**Cosa succede.** Le offerte di vast.ai hanno `dph_total` calcolato con 8 GB di disco. Il programma noleggia 110 GB. Su tutte e cinque le prime offerte `storage_total_cost = storage_cost × 8 / 720`.

**La prova (lettura delle offerte, la stessa ricerca di `lancia.mjs` senza `--via`).**
```
SCHEDA SCELTA: RTX 5090 (33 GB), offerta 63600186, macchina 140733, Texas, US
PREZZO ALL'ORA: 0.674 $/h (prezzo vero dell'offerta)
CAMPI {"id":63600186,"dph_total":0.6741,"dph_base":0.6667,"storage_cost":0.6667,"storage_total_cost":0.0074,…,"prezzo110":"0.7685"}
CAMPI {"id":50422218,"dph_total":0.6948,"dph_base":0.6933,"storage_cost":0.1333,"storage_total_cost":0.0015,…,"prezzo110":"0.7137"}
```
Comando: `cd /tmp/claude-0/s/918036872645/scratchpad/collaudo-lancia/gen && NODE_USE_ENV_PROXY=1 node ../lancia-campi.mjs lavori/lancio-accesa --tetto 3 --credito-minimo 19 --max-prezzo 1 | grep -E "CAMPI|SCELTA|PREZZO"`

**Conseguenze.** Il preventivo stampa 1,62 $, col disco è 1,82 $. La scelta preferisce la Texas perché il suo disco caro non si vede: col disco la Ceca costa 0,055 $/h in meno, e una scheda con disco caro costa di più anche da ferma (L2). In corsa il programma usa `dph_total` dell'istanza. Se quel numero non comprende il disco (non verificato), il programma si ferma a 3,16 $ veri e il guardiano a 3,12 $.

**Riparazione proposta.** Per ogni offerta prezzo = `dph_base + storage_cost × MIN_DISCO / 720`. Dopo l'accensione si usa il più alto fra questo e `dph_total` dell'istanza, e il registro dice quale. Se `dph_total` manca, lo si scrive invece di stampare «PREZZO VERO».

### L4 · grave · La distruzione si arrende dopo ~40 secondi

**Cosa succede.** `distruggi()` prova 5 volte a 5 secondi di distanza, `chiusura()` una volta dopo 10 secondi. Una finestra di errori di vast.ai più lunga di ~40 s lascia la scheda accesa con una riga nel registro. vast.ai limita le chiamate (429). Dopo un Ctrl-C l'uscita è 130 anche se restano macchine: chi guarda solo il codice d'uscita non lo sa.

**La prova.**
```
P3 DELETE 429 x6: uscita 4 | tentativi DELETE: 6 | istanze rimaste: [ 999 ] | ATTENZIONE: restano 1 macchine accese: 999.
P3b Ctrl-C + DELETE rotta: uscita 130 (4 se restano macchine?) | istanze rimaste: [ 999 ]
```
Comando: `node prove.mjs P3`

**Riparazione proposta.** Riprovare con attesa crescente per almeno 15 minuti, poi uscire sempre con 4 se resta una macchina, anche dopo Ctrl-C. Stampare e scrivere in un file l'id e cosa fare. Con L2 chiuso, la scheda si distrugge comunque da sola dopo 20 minuti di silenzio.

### L5 · grave · Guardiano e programma in gara: esito e registri persi

**Cosa succede.** Con la scheda di oggi (0,7685 $/h):

- guardiano: (3 − 0,44) / 0,7685 × 3600 = 11.992 s, più 60 s → **200,9 min** dall'avvio del contenitore;
- `esegui.py` chiude da solo a 199,9 − 15 = 184,9 min dal suo avvio, cioè **16 minuti meno la preparazione** prima del guardiano (la preparazione è stimata 10 minuti, mai misurata);
- `lancia.mjs`: (2,80 − 0,20) / 0,7685 → **202,8 min** dal noleggio. Il guardiano arriva prima se il contenitore parte meno di 1,9 minuti dopo il noleggio, cosa comune con l'immagine già in cache.

Quando il guardiano ferma la scheda, il ponte risponde vuoto, `lancia.mjs` legge `exited` e lo prende per un guasto. Segna fra le scartate una scheda sana (in `schede-scartate.json`, file del deposito pubblico), non scarica `esito.json` né i registri perché solo i fermi «per tetto» scaricano, e distrugge. Succede proprio sul lancio che sfora la stima, quello di cui servirebbero i registri.

**La prova.**
```
P6 stop del guardiano: uscita 3 | DELETE: 1 | esito.json chiesto? false | log chiesti? 0 | schede-scartate.json ha la macchina 7? true
   FERMO: la scheda si è spenta da sola (exited): la segno fra le scartate
```
Comando: `node prove.mjs P6` (la prova rimette a posto `gen/schede-scartate.json`).

**Riparazione proposta.** Il guardiano scatta almeno 10 minuti dopo il fermo di `lancia.mjs` e distrugge (L2). `lancia.mjs` legge `guardiano.json` dallo stato e, se l'ora è passata, non scarta la scheda. `sonda.py` mette `lavoro/esito.json` nell'elenco, così torna a casa a mano a mano come le clip.

### L6 · minore · Seconda offerta: macchina sbagliata fra le scartate

**Cosa succede.** `sc` è una costante (riga 170). Quando la prima offerta è già presa e si noleggia la seconda, `sc` resta la prima. Il codice da cui viene (`vast-genera.mjs`, riga 271) faceva `sc = o`: è una regressione. Conseguenze: in caso di guasto si scarta una macchina mai noleggiata; il controllo dei minuti al prezzo vero usa la velocità della scheda sbagliata; il registro stampa il prezzo d'offerta della prima.

**La prova.**
```
Seconda offerta noleggiata e poi spenta: uscita 3 | PUT fatte: /api/v0/asks/1/,/api/v0/asks/2/ | scartate ora: 7,155696 (8 è quella noleggiata, 7 mai noleggiata)
   PREZZO VERO: 0.470 $/h (offerta: 0.400 $/h)   ← l'offerta noleggiata costava 0,42
```
Comando: `node prove2.mjs`

### L7 · minore · Ctrl-C durante un noleggio lento

**Cosa succede.** Se il Ctrl-C arriva mentre la richiesta di noleggio è in volo e vast.ai crea l'istanza più di ~10 s dopo, la chiusura guarda l'elenco prima che l'istanza esista. Stampa «Nessuna macchina rimasta accesa» ed esce. La finestra è stretta: solo i secondi del noleggio.

**La prova (pause vere, istanza creata dopo 12 s).**
```
P4 Ctrl-C durante il noleggio: uscita 130 | DELETE: 0 | istanze sul finto dopo 13 s: [ 999 ] | Nessuna macchina rimasta accesa
```
Comando: `node prove.mjs P4`

**Riparazione proposta.** Se il Ctrl-C arriva con un noleggio in volo, aspettare la risposta (con un tempo massimo) e ricontrollare l'elenco due volte a 30 s di distanza.

### L8 · minore · Lo scarico «al massimo 3 minuti» non ha un massimo

**Cosa succede.** Le chiamate `fetch` non hanno un tempo massimo. Valgono quelli di serie di Node: 300 s per le intestazioni e 300 s fra un pezzo e l'altro della risposta, per 3 tentativi. La scadenza dello scarico di emergenza si guarda solo fra un file e l'altro. Lo stesso blocco ritarda il controllo del tetto nel giro normale.

**La prova (un secondo vero vale un'ora pagata, `LANCIA_TEMPO_X=3600`; `esito.json` risponde in 5 s).**
```
P8 file lento dopo il tetto: decisione di fermarsi a ~2.81 $ | distrutta dopo 10.66 «ore» → speso ricalcolato 5.17 $ su tetto 3 $
```
Comando: `node prove.mjs P8`. Nel mondo vero una chiamata appesa costa fino a 3 × 300 s + 24 s ≈ 15,4 minuti, cioè ~0,20 $: con due blocchi di fila si arriva a ~3,2 $. Serve un n8n che non risponde, quindi minore.

**Riparazione proposta.** `AbortSignal.timeout(…)` su ogni chiamata (per esempio 60 s per lo stato, 120 s per un file) e la scadenza passata anche dentro `prendi()`.

### L9 · minore · Lanci buttati via o pagati fino al tetto senza risultato

- Un solo 429 di vast.ai mentre si aspetta l'accensione ferma tutto (riga 319, fuori da ogni `try`): `P7 un 429 in accensione: uscita 3 | lavoro lanciato? false`. Comando: `node prove.mjs P7`.
- Se n8n muore a metà, o `sonda.py` smette di scrivere, il programma paga fino al tetto senza risultati. `P10 ponte morto: distrutta dopo 5.84 «ore» = 2.90 $ spesi senza risultati`. Comando: `node prove.mjs P10`. Il codice di partenza aveva «nessun avanzamento da 30 minuti»: qui è sparito. Il campo `stato.quando` c'è e nessuno lo guarda.
- Una scheda che non si accende in 25 minuti non va fra le scartate: il lancio dopo può riprendere la stessa.

### L10 · grave, non blocca · Una scheda in malafede scrive dove vuole

**Cosa succede.** `destinazione()` (righe 261-265) unisce alla cartella del lavoro il percorso che manda la scheda, senza controllare i `..`. La scheda è il computer di un terzo, con accesso completo. Il contenitore dell'AD ha nell'ambiente chiavi GitHub e AWS e il codice della macchina: un file sovrascritto può diventare codice che gira.

**La prova.**
```
P5 percorso con ..: uscita 0 | file fuori dalla cartella del lavoro: /tmp/claude-0/s/918036872645/scratchpad/collaudo-lancia/FUORI-scritto-dalla-scheda.txt ESISTE («scritto da fuori»)
```
Comando: `node prove.mjs P5`

**Riparazione proposta.** `const dest = resolve(cartella, …); if (!dest.startsWith(cartella + sep)) …` e rifiutare `..` e percorsi assoluti. Richiede malafede: per la regola d'arresto non blocca. PASSO-A security.

### L11 · minore · Le prove: verdi, ma non vedono quasi niente

**Mutanti** (su una copia, 15 prove per ciascuno):

| Mutante | Esito |
|---|---|
| M1 `distruggi()` senza DELETE | verde (la chiusura distrugge per etichetta) |
| M2 `chiusura()` non distrugge le rimaste | verde |
| M3 tetto raddoppiato nel controllo in corsa | **verde** |
| M4 margine a zero | **verde** |
| M5 traffico tolto dal conto in corsa | **verde** |
| M6 conto in corsa col prezzo dell'offerta | **verde** |
| M7 `distruggi()` con 1 tentativo invece di 5 | verde |
| M8 uscita 4 tolta quando restano macchine | verde |
| M9 niente limite di 25 minuti all'accensione | verde |
| M10 controllo «prezzo vero > max × 1,25» tolto | verde (lo copre il controllo dei minuti) |
| M11 `finally` senza `distruggi()` | verde (la chiusura distrugge per etichetta) |
| M12 ore massime raddoppiate | verde |
| M13 scarico di emergenza senza scadenza | verde |
| M14 orologio non riazzerato dopo il noleggio | verde |
| M15 credito vero non controllato in corsa | rosso solo per prova appesa (cancellata a 20 s) |
| M16 M1 + M2 insieme | **rosso**, 8 prove su 15 |

Comandi: `node mutanti.mjs` (M1-M15), `node mutanti2.mjs` (M15, M16). Il file torna sempre com'era (sha256 controllato).

Perché: la prova del tetto usa `LANCIA_TEMPO_X=1000000`, quindi qualunque formula scatta; controlla la frase, non la spesa al momento della distruzione. Nessuna prova fa fallire la DELETE, né manda SIGHUP, EPIPE o SIGKILL. `LANCIA_PAUSA_MS` divide anche il limite di accensione (25 min / 0,001 = 25.000 min), quindi quel limite non si può provare. La prova di `lancio.sh` cerca `SPEGNIMENTO_A_MANO=si` nel testo: la trova anche nel commento, se si toglie la riga vera resta verde.

Il rilevatore di chiavi del pacco: su 9 forme vere ne vede 1 (OpenAI). Non vede Stripe `sk_live_`, Hugging Face `hf_`, GitHub `ghp_`, AWS `AKIA`, le chiavi di vast.ai (64 esadecimali), Resend, `token=` senza virgolette. Oggi il pacco è pulito: è un difetto di rete di sicurezza, non una fuga.

**Prove da aggiungere.** La spesa ricalcolata dal finto al momento della DELETE (ora del noleggio, ora della DELETE, prezzo vero, traffico) deve stare sotto il tetto con `LANCIA_TEMPO_X` moderato; DELETE che fallisce N volte; SIGHUP, EPIPE, SIGKILL; stop del guardiano; seconda offerta; percorso con `..`.

### L12 · grave, non blocca · Il webhook del ponte è un inoltro aperto, in un deposito pubblico

**Cosa succede.** Il ponte n8n riceve `{url, dati}` e fa una POST a quell'indirizzo, qualunque sia. L'indirizzo del webhook è scritto in chiaro in `lancia.mjs` (riga 48) e in `vast-genera.mjs`. Il deposito è pubblico (`gh api repos/NicolaeRotaru/ad-mycity` → `"visibility": "public"`). Chiunque lo legga può usare l'n8n come inoltro verso altri indirizzi, anche interni alla rete di sliplane.

**Cosa non ho verificato.** Non ho chiamato il webhook e non ho letto il flusso n8n: può darsi che filtri gli indirizzi. Non nasce da `lancia.mjs`: c'era già. PASSO-A security: controllare il filtro nel flusso, spostare l'indirizzo in una variabile d'ambiente e aggiungere un'intestazione segreta.

---

### Il montaggio vero

`montaggio.mjs` monta la catena intera su questo computer. `lancia.mjs` copiato, un inoltro locale al posto di n8n, l'**onstart vero** eseguito (con `/work` spostata nello scratch), il `ponte.py` che ne esce, `lancio.sh` (senza apt), `avvia.sh` vero con solo il guardiano, `esegui.py` vero col ComfyUI finto per 1 minuto, `sonda.py` vera. vast.ai è finto.
```
stato: tempo_finito · scene {"portico":"buona","gennaio":"da_rifare",…} · file pronti 32
Il lavoro è finito sulla scheda (uscita 1; spegnimento: a-mano: CONTAINER_ID/CONTAINER_API_KEY assenti; …). Scarico tutto.
Scaricati 38 file … Distrutta. Nessuna macchina rimasta accesa.
uscita lancia.mjs: 1 in 75 s · onstart 2398 caratteri
log-scheda: avvia.log, comfy.log, esegui.log, guardiano.log, registro.txt
guardiano.json: {"pagato_s": 19608.5, "spegnimento": "NESSUNO: spegni a mano"}
```
Comando: vedi in fondo all'appendice (richiede la cartella `gen-mont` con tre `sed` su `ponte.py`, `sonda.py`, `lancio.sh`). Il segreto di percorso, il passaggio stato/fine, lo scarico per elenco e la distruzione funzionano con i programmi veri. `sonda.log` vuoto non torna a casa (risposta vuota = errore): innocuo.

### Cose provate che reggono

- Preventivo senza `--via` contro vast.ai vera: 22,65 $ di credito, 48 schede, 34 adatte, RTX 5090 Texas, 1,62 $ stimati, niente noleggiato (uscita 0, nessuna macchina nell'elenco).
- Il tetto di `lavoro.json` (3 $) non supera `--tetto`; senza `--credito-minimo` con `--via` non parte; con una macchina già accesa non parte; il blocco per lavoro funziona.
- Ctrl-C/SIGTERM in accensione, nel caricamento, nel giro, nello scarico finale: distrugge ed esce 130/143.
- Errore 502 al noleggio con istanza creata: la chiusura la distrugge per etichetta.
- Ponte muto in accensione: si ferma al limite e distrugge.
- Il prezzo passato alla scheda e al guardiano è quello dell'istanza (0,47 nel finto, non 0,40 dell'offerta).
- Il traffico si conta tutto all'inizio, col prezzo della scheda; i file scaricati si contano col prezzo di upload.
- `ponte.py` è identico a quello già usato il 3-4/12 (`diff` vuoto).
- Le 15 prove del costruttore: verdi (`node --test creativi/generatore/test/lancia.test.mjs`).

### Un'idea in più: il cane da guardia sulla scheda, dal primo secondo

Oggi tutta la sicurezza dei soldi sta nel contenitore dell'AD, che è la parte che muore più facilmente.
La mossa che chiude la classe intera di difetti (L1, L4, L7 e il SIGKILL) è spostare l'ultima parola sulla scheda: `ponte.py` parte con l'onstart, conosce l'ora del noleggio e il prezzo calcolato da `lancia.mjs` (che può metterli nell'onstart), e distrugge l'istanza se il programma tace 20 minuti **o** se il tetto è finito.
Così la spesa massima non dipende più da chi lancia: anche con il contenitore morto, la scheda costa al massimo il tetto più 20 minuti.
E la prova pagata da 0,20 $ con `kill -9` diventa il collaudo di accensione di ogni nuovo modo di lanciare.

### Scorecard del collaudo (1-5)

Profondità 4 · Riproducibilità 4 · Copertura 4 · Calibrazione della gravità 4 · Utilità per chi ripara 5 · Velocità 4.
I due assi più bassi: riproducibilità e copertura. Le prove stanno nello scratch, che si può svuotare: per questo le ho messe in appendice. Non ho provato niente su vast.ai vera né sul flusso n8n vero.

### Lezione per il quaderno qa (non scritta nel deposito, come da mandato)

`2026-12-04 19:20 · collaudo-3 lancia.mjs · giro normale verde, ma SIGHUP ed EPIPE lasciano la scheda accesa e sulla scheda niente la distrugge (stop ≠ destroy) · 14 mutanti su 16 vivi · un freno che vive solo nel processo che può morire non è un freno: l'ultima parola sui soldi va dove la spesa avviene · #soldi #vast #collaudo`

### Verdetto

**Non si lancia finché non sono chiusi L1 e L2.**
L3, L4 e L5 vanno chiusi nello stesso giro se si può: costano poche righe e toccano soldi o risultati. Dopo la riparazione, la prova pagata da ≤ 0,20 $ con `kill -9` (verifica umana nel pannello di vast.ai) prima del lancio da 3 $.

---

### Appendice: il vast.ai finto e le prove

Cartella: `/tmp/claude-0/s/918036872645/scratchpad/collaudo-lancia/`. Prima: `cp -r creativi/generatore gen`. Poi `node prove.mjs [P1_ P2 …]`, `node prove2.mjs`, `node prove3.mjs`, `node mutanti.mjs`, `node mutanti2.mjs`, `node montaggio.mjs`.

<details><summary>finto.mjs</summary>

```js
import http from 'node:http';
import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
export const QUI = new URL('.', import.meta.url).pathname;
export const GEN = join(QUI, 'gen');
export let S;
export const nuovo = (o = {}) => ({ credito: 50, offerta: { id: 1, machine_id: 7, gpu_name: 'RTX 5090', gpu_ram: 32607, dph_total: 0.40, inet_down_cost: 0.002, geolocation: 'Czechia, CZ', reliability2: 0.99 },
  prezzoVero: 0.47, istanze: [], chiamate: [], carichi: {}, polls: 0, finePolls: Infinity, t: {}, ...o });
let porta;
const corpo = (req) => new Promise((ok) => { const c = []; req.on('data', (d) => c.push(d)); req.on('end', () => ok(Buffer.concat(c).toString())); });
const json = (res, x, codice = 200) => { const b = JSON.stringify(x); res.writeHead(codice, { 'Content-Type': 'application/json' }); res.end(b); };
const attesa = (ms) => new Promise((r) => setTimeout(r, ms));
export async function avvia() {
  const server = http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://x'); const testo = await corpo(req); const p = u.pathname;
    S.chiamate.push(`${Date.now()} ${req.method} ${p}`);
    if (S.gancio) { const r = await S.gancio(req, res, p, testo); if (r === 'fatto') return; }
    if (p === '/api/v0/users/current/') return json(res, { credit: S.credito });
    if (p === '/api/v0/bundles/') return json(res, { offers: [S.offerta] });
    if (p === '/api/v1/instances/') return json(res, { instances: S.istanze });
    if (req.method === 'PUT' && p.startsWith('/api/v0/asks/')) {
      const b = JSON.parse(testo); S.noleggio = b; S.t.put = Date.now();
      S.istanze.push({ id: 999, label: b.label, dph_total: S.prezzoVero, inet_down_cost: S.offerta.inet_down_cost, actual_status: 'running', public_ipaddr: '127.0.0.1', ports: { '8080/tcp': [{ HostPort: String(porta) }] } });
      if (S.ritardoPut) await attesa(S.ritardoPut);
      return json(res, { success: true, new_contract: 999 });
    }
    if (p === '/api/v0/instances/999/' && req.method === 'GET') return json(res, { instances: S.istanze.find((i) => i.id === 999) || {} });
    if (p === '/api/v0/instances/999/' && req.method === 'DELETE') {
      if (S.deleteRotta && S.deleteRotta()) return json(res, { success: false, error: 'too_many_requests' }, 429);
      S.t.delete = S.t.delete || Date.now(); S.istanze = S.istanze.filter((i) => i.id !== 999); return json(res, { success: true });
    }
    if (p === '/ponte') {
      const { url, dati } = JSON.parse(testo);
      const resto = new URL(url).pathname.split('/').slice(2).join('/');
      if (S.ponteMorto && S.ponteMorto(resto)) { res.writeHead(200); return res.end(''); }
      if (resto.startsWith('carica/')) { S.carichi[resto.slice(7)] = Buffer.from(dati, 'base64'); return json(res, { ok: true }); }
      if (resto === 'esegui') return json(res, { ok: true });
      if (resto === 'stato') {
        S.polls++;
        const fine = S.polls >= S.finePolls ? { uscita: 0 } : null;
        return json(res, { stato: { esito: { stato: fine ? 'concluso' : 'in_corso', scene: {} }, elenco: S.elenco || [{ p: 'lavoro/uscite/portico/vincitrice.mp4', b: 5, m: 1 }], fine }, registro: '', lanciato: true });
      }
      if (resto.startsWith('file/')) {
        S.file = [...(S.file || []), resto];
        if (S.fileLento && S.fileLento(resto)) await attesa(S.fileLento(resto));
        res.writeHead(200); return res.end(S.contenuto ? S.contenuto(resto) : 'ciao');
      }
    }
    json(res, { errore: 'no' }, 404);
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  porta = server.address().port;
  return server;
}
export function copiaLavoro(nome) {
  const d = join(QUI, 'lavori-prova', nome); rmSync(d, { recursive: true, force: true }); mkdirSync(join(QUI, 'lavori-prova'), { recursive: true });
  cpSync(join(GEN, 'lavori', 'lancio-accesa'), d, { recursive: true, filter: (s) => !/__pycache__/.test(s) });
  return d;
}
export function lancia(cartella, args = [], env = {}, opz = {}) {
  const figlio = spawn('node', [opz.file || join(GEN, 'lancia.mjs'), cartella, ...args], {
    env: { ...process.env, NODE_USE_ENV_PROXY: '', HTTP_PROXY: '', HTTPS_PROXY: '', http_proxy: '', https_proxy: '', NO_PROXY: '127.0.0.1',
      VAST_API: `http://127.0.0.1:${porta}/api/v0`, PONTE_URL: `http://127.0.0.1:${porta}/ponte`, LANCIA_PAUSA_MS: '1', ...env },
    stdio: opz.stdio || 'pipe',
  });
  let uscita = '';
  figlio.stdout?.on('data', (d) => { uscita += d; }); figlio.stderr?.on('data', (d) => { uscita += d; });
  const finito = new Promise((ok) => figlio.on('close', (codice, segnale) => ok({ codice, segnale, uscita })));
  return { figlio, finito, uscitaOra: () => uscita };
}
export const azzera = (o) => { S = nuovo(o); return S; };
export const aspettaTesto = async (l, re, ms = 8000) => { for (let k = 0; k < ms / 10 && !re.test(l.uscitaOra()); k++) await attesa(10); return re.test(l.uscitaOra()); };
export const ARGS = ['--tetto', '3', '--credito-minimo', '19', '--max-ore', '8'];
export const deletes = () => S.chiamate.filter((c) => c.endsWith('DELETE /api/v0/instances/999/')).length;
```
</details>

<details><summary>Le due prove che fanno L1 (estratto di prove.mjs)</summary>

```js
import { avvia, lancia, copiaLavoro, azzera, aspettaTesto, ARGS, deletes } from './finto.mjs';
const server = await avvia();
{ const S = azzera(); const l = lancia(copiaLavoro('p1'), [...ARGS, '--via']);           // SIGHUP
  await aspettaTesto(l, /Lavoro lanciato/); l.figlio.kill('SIGHUP'); const r = await l.finito;
  console.log('SIGHUP:', r.segnale, 'DELETE', deletes(), 'rimaste', S.istanze.map((i) => i.id)); }
{ const S = azzera(); const l = lancia(copiaLavoro('p2'), [...ARGS, '--via'], {}, { stdio: ['ignore', 'pipe', 'pipe'] }); // EPIPE
  await aspettaTesto(l, /Lavoro lanciato/); l.figlio.stdout.destroy(); const r = await l.finito;
  console.log('EPIPE: uscita', r.codice, 'DELETE', deletes(), 'rimaste', S.istanze.map((i) => i.id)); }
server.close();
```
Atteso dopo la riparazione: `DELETE 1`, `rimaste []` in tutti e due i casi.
</details>

Il montaggio: `cp -r gen gen-mont`, poi in `gen-mont/scheda/` sostituire `/work` con la cartella `mont/work` dello scratch in `ponte.py`, `sonda.py` e `lancio.sh`; in `lancio.sh` togliere la riga di apt e aggiungere a `esegui.py` `--salta-scarico --prova-finta --max-minuti 1 --url http://127.0.0.1:$COMFY_PORTA --pausa 0.2`. Poi `node montaggio.mjs`.
