---
data: 2026-12-04 23:45
oggetto: quarto collaudo del lancio della scheda (lancia.mjs, scheda/ponte.py, scheda/esegui.py, scheda/lancio.sh, test/lancia.test.mjs, test/mutanti-lancia.mjs), dopo le riparazioni del terzo collaudo
collaudatore: qa (chi ha costruito non collauda)
codice collaudato: commit aec158e9d sul ramo claude/compassionate-noether-60njcb, lancia.mjs sha256 cd889e34a5fb…
ricontrollato su: commit 827b001d3, lancia.mjs sha256 a91289dba083… (solo righe di registro in più)
copia delle prove: /tmp/claude-0/s/918036872645/scratchpad/collaudo-4/ (nel deposito solo questo referto e una riga nel quaderno qa)
verdetto: prova da 0,20 $ sì, nella forma scritta qui; lancio vero no, finché il guardiano non distrugge davvero
---

# Referto: il lancio della scheda, quarto giro

> **In breve.** È il quarto controllo del programma che noleggia la scheda grafica per il video e poi la distrugge.
> Quasi tutto quello che avevo trovato è riparato, e l'ho riprovato con prove mie.
> Ma la riparazione del guardiano ha aperto un buco nuovo: alla scadenza, la scheda resta accesa.
> La prova da 0,20 $ si può fare subito. Il lancio vero no, finché quella riga non è sistemata.

## In parole semplici

Parlo del programma che noleggia una scheda grafica su vast.ai, un sito che affitta computer a ore. La scheda fa i pezzi del video, le clip. Alla fine il programma la distrugge, così smette di costare.
Nel terzo collaudo avevo trovato undici difetti. Due erano bloccanti: se il programma moriva nel modo sbagliato, la scheda restava accesa senza limite.
Il costruttore li ha riparati. Io li ho riprovati uno per uno e ho rimontato la catena intera su questo computer.

Le buone notizie, tutte provate:

- Se si chiude la finestra del terminale, adesso la scheda viene distrutta. Lo stesso se si chiude l'uscita del programma.
- Se il programma viene ucciso di colpo, la scheda si distrugge da sola dopo 20 minuti di silenzio.
- Il lancio dopo trova la scheda del lancio morto e la toglie per prima.
- Il prezzo all'ora adesso comprende il disco: 0,660 $ invece di 0,641, sulla scheda che sceglierebbe oggi.
- Se vast.ai rifiuta la distruzione, il programma riprova per 12 minuti. Se non ci riesce, lo dice con un codice d'uscita apposta.

La cattiva notizia è una sola, ma pesa.
Sulla scheda c'è un secondo difensore, il «guardiano». Quando i minuti pagati finiscono, distrugge la scheda col programma ufficiale di vast.ai.
Quel programma, almeno da settembre, prima di distruggere chiede «Sei sicuro? [y/N]».
Sulla scheda nessuno risponde. Il programma scrive «Aborted.», cioè «annullato», ed esce col codice che vuol dire «riuscito».
Il guardiano ci crede e si spegne, mentre la scheda resta accesa.

L'ho provato col programma vero di vast.ai, la versione 1.13.0 che la scheda installerebbe oggi, contro un vast.ai finto.
Senza la risposta sono arrivate zero richieste di distruzione. Con l'opzione che salta la domanda, la richiesta arriva.
Le prove del costruttore non lo vedono, perché usano un programma finto che non fa domande.
Anzi: se si aggiunge l'opzione giusta, due sue prove diventano rosse. Oggi le prove difendono il comando sbagliato.

Un esempio con i numeri di oggi: la scheda scelta costa 0,66 $ all'ora.

- Se tutto va liscio, il preventivo dice 1,59 $. In ogni caso il programma si ferma a 2,80 $ e distrugge: circa 2,85 $ al massimo.
- Se il programma muore a lavoro avviato, oggi salva solo il ponte, dopo 20 minuti di silenzio: al peggio 3,03 $.
- Se il programma muore e la chiave della scheda non riesce a distruggere, la scheda costa finché il credito non finisce. Sono fino a 22,65 $ in circa 34 ore.

Nell'ultimo caso cadono insieme tutti e due i difensori della scheda, perché usano la stessa chiave.
È il motivo della prova da 0,20 $: dice se quella chiave distrugge davvero. Da qui non si può sapere.

C'è anche un difetto nuovo, meno grave.
Mentre il lavoro gira, il programma riporta a casa le clip man mano. Se un file non arriva, ci riprova per quasi 8 minuti, e intanto non guarda quanto ha speso.
In una prova con sei file bloccati si è fermato a 4,43 $ invece che a 2,80 $. Nel mondo vero sei file bloccati fanno circa 47 minuti alla cieca.

## Cosa cambia per te

La prova pagata da 0,20 $ si può fare subito, ma nella forma scritta nei dettagli, non in quella del manuale del generatore.
Il manuale la fa con le opzioni del lancio vero: scheda da 0,66 $ all'ora per 25 minuti, circa 0,28 $.
La mia usa una scheda da circa 0,20 $ all'ora e non scarica niente. Costa circa 0,10 $, al massimo 0,18 $.

Il lancio vero, oggi, no.
Detto in breve: dei due difensori sulla scheda uno oggi non funziona, quindi resta solo il ponte.
La riparazione è piccola. Basta una parola in più nel comando del guardiano, oppure fargli usare la stessa chiamata diretta del ponte. Serve anche una prova che diventi rossa se la parola manca.

## Cosa devi fare

- Firmare la prova da 0,20 $ quando vuoi. I passi esatti sono nei dettagli tecnici; la lancia l'AD e tu guardi solo l'esito.
- Far riparare al costruttore il guardiano, con una prova che usa il programma vero di vast.ai. Si fa gratis, su questo computer.
- Dopo quella riparazione e una prova pagata riuscita, il lancio vero si può firmare.
- Nello stesso giro conviene riparare anche lo scarico che non guarda i soldi: con il guardiano sistemato non costa più dei 3 $, ma fa perdere le clip.
- Durante il lancio vero, guarda il pannello di vast.ai verso la quarta ora. Se c'è ancora una macchina, distruggila a mano.

## Cosa non ho verificato

- Niente su vast.ai vera, come da mandato. Ho letto solo il credito e le offerte: 22,65 $ di credito, zero macchine accese.
- Se la chiave che vast.ai mette sulla scheda può davvero distruggerla. Lo dicono i riassunti della documentazione, che da qui non si apre. La prova pagata serve a questo.
- Se vast.ai fa pagare la scheda anche mentre scarica l'immagine, prima che il contenitore parta. Se sì, il guardiano conta qualche minuto di meno: fino a 0,33 $ oltre i 3 $ nel caso peggiore.
- Il flusso n8n vero, i suoi tempi e la grandezza massima dei file. Lo scarico alla cieca dipende da quanto n8n tiene appesa una richiesta, e non l'ho misurato.
- Le prove del costruttore, rifatte su una copia fuori dal deposito: 237 verdi su 239. Le 2 rosse non riguardano il lancio, e non ho cercato oltre perché fuori mandato. Una dipende dal controllo della forma del reel, che fuori dal deposito non trova il suo referto. L'altra è verde in un giro e rossa nell'altro.

---

## Dettagli tecnici

### 1. I difetti del terzo collaudo, uno per uno

Tutte le prove girano su copie in `/tmp/claude-0/s/918036872645/scratchpad/collaudo-4/`, contro un vast.ai e un ponte finti. Il deposito non è stato toccato.

| | Gravità nel 3° | Oggi | La prova che ho eseguito |
|---|---|---|---|
| L1 | bloccante | **chiuso** | P1 SIGHUP: uscita 129, 1 DELETE, 0 istanze. P2 EPIPE: uscita 3, 1 DELETE, 0 istanze. SIGKILL (montaggio «silenzio»): il blocco porta l'id 999; il lancio dopo scrive «Trovato il blocco di un lancio morto (pid 14973, macchina 999)… La macchina 999 non esiste più» e archivia il blocco come `blocco-silenzio.morto-202612042158` |
| L2 | bloccante | **a metà** | Ponte: DELETE `Python-urllib` con `Bearer <chiave dell'istanza>` 18 s dopo il `kill -9` (silenzio portato a 15 s). Guardiano acceso prima di apt e una volta sola (stesso pid nelle due chiamate di `avvia.sh`). Ma il guardiano non distrugge: R1 |
| L3 | grave | **chiuso** | Preventivo vero: «0.660 $/h (col disco da 110 GB; l'offerta dice 0.641 $/h con 8 GB)». Montaggio: prezzo vero 0,6629 = max(offerta col disco 0,6629; istanza 0,6617) |
| L4 | grave | **chiuso** | P3: sei rifiuti 429, 7 DELETE, 0 istanze, uscita 0. P3b: Ctrl-C con DELETE sempre rifiutata, uscita 4 e «ATTENZIONE: restano 1 macchine accese: 999» |
| L5 | grave | **a metà** | P13: scheda sparita dopo la scadenza del guardiano, «l'ha distrutta il guardiano sulla scheda a tetto finito (L5: niente scheda scartata)», elenco delle scartate vuoto. L'ordine fra guardiano e programma invece resta sbagliato: R2 |
| L6 | minore | **chiuso** | prove2: prima offerta già presa, noleggiata la seconda (macchina 8), che poi si spegne: fra le scartate va la 8, la 7 no |
| L7 | minore | **chiuso** | P4: Ctrl-C con un noleggio lento 12 s, uscita 130, «Nessuna macchina rimasta accesa» vero, 0 istanze dopo 13 s (su tutti e due i commit) |
| L8 | minore | **a metà** | Lo scarico d'emergenza ha un tetto vero: in P11, col tempo massimo a 1 s, un tentativo e poi «tempo per lo scarico finito», distrutta. Lo scarico man mano dentro il giro no: R3 |
| L9 | minore | **chiuso** | P7: un 429 in accensione, il lavoro parte. La regola «nessuna notizia da 30 minuti» scatta e distrugge (P7, P10, primo montaggio a tempo compresso) |
| L10 | grave, non blocca | **chiuso** | P5: elenco con «..», nessun file fuori dalla cartella del lavoro. Collegamenti simbolici rifiutati (`O_NOFOLLOW`, prova del costruttore rifatta verde) |
| L11 | minore | **a metà** | Rilevatore di chiavi: 10 forme prese su 13 provate (sfugge la chiave Google `AIza…`). Mutanti: 41 uccisi su 51, come dice il costruttore, ma 4 dei 10 sopravvissuti sono prove deboli su controlli di soldi. E la prova L5 usa una formula diversa dal codice (R2) e le prove della scheda usano un `vastai` finto che nasconde R1 |

Rifatte anche, verdi come nel terzo collaudo: Ctrl-C in accensione (uscita 130, 1 DELETE) e nello scarico finale (uscita 130, 1 DELETE).

### 2. I difetti nuovi

| | Gravità | Difetto |
|---|---|---|
| R1 | **bloccante** | Il guardiano chiama `vastai destroy instance` senza `-y`: il programma chiede conferma, legge la fine dell'ingresso, scrive «Aborted.» ed esce 0. Il guardiano crede di aver distrutto e si spegne |
| R2 | grave | L5 resta aperto: con la scheda di oggi il guardiano scatta 3,4 minuti **prima** della fermata del programma. La prova L5 del costruttore lo dà verde perché usa un'altra formula |
| R3 | grave | Lo scarico man mano, dentro il giro, non ha scadenza: ogni file che non arriva costa ~7,9 minuti in cui il conto dei soldi non si rifà. Provato: fermata a 4,43 $ su 3 $ |
| R4 | grave | Ponte e guardiano usano la stessa chiave dell'istanza: se quella non distrugge, cadono insieme. E il programma continua anche su una scheda che dice «spegnimento a mano» |
| R5 | minore | `ponte.py` prende per buona qualunque risposta 200, anche `{"success": false}`; e se non riesce a scrivere il file di traccia (disco pieno) il filo di guardia muore senza dirlo |
| R6 | minore | Testi che si contraddicono sul margine del guardiano: «al tetto esatto», «più 60 s», «dopo il tetto + 10 minuti» |
| R7 | minore | Il programma accetta schede fra 1,1 e 1,25 $/h che poi `esegui.py` rifiuta sulla scheda: i due contano il traffico in modo diverso |
| R8 | minore | La prova dei mutanti lascia processi orfani: uno ha scritto 17,6 GB di registro in 73 minuti. `.lancia.blocco*` e il registro del lancio non sono in `.gitignore`, in un deposito pubblico |

Regola d'arresto applicata: R1 non chiede malafede né sfortuna, succede a ogni scadenza del guardiano, quindi blocca. R4 dipende da un fatto che solo la prova pagata può dire. Le prove deboli e i testi sono minori.

#### R1 · bloccante · Il guardiano non distrugge: il programma di vast.ai chiede conferma

Dove: `scheda/esegui.py:203`, `comando_spegnimento()` restituisce `['vastai', 'destroy', 'instance', cid, '--api-key', chiave]`. Il guardiano parte con `< /dev/null` (`scheda/avvia.sh`).

Il codice di vast.ai, `vastai/cli/commands/instances.py`, righe 237-248 della 1.13.0:

```python
def destroy__instance(args):
    if not args.yes:
        try:
            confirm = input(f"Are you sure you want to destroy instance {args.id}? ... [y/N] ").strip().lower()
        except (EOFError, KeyboardInterrupt):
            print("\nAborted.")
            return
```

La stessa domanda c'è nella 1.8.0 (21/9/2026) e nella 1.12.0. `avvia.sh` installa `pip install -q vastai` senza versione, quindi la più nuova, oggi la 1.13.0 (uscita il 3/12). L'immagine `pytorch/pytorch:2.7.1-cuda12.8-cudnn9-runtime` ha Python 3.11, che la 1.13.0 accetta. `stop instance` non chiede niente: la domanda è arrivata con il passaggio da stop a destroy.

Le prove, col programma vero (1.13.0) e un vast.ai finto in ascolto:

```
$ vastai destroy instance 4242 --api-key chiave-finta < /dev/null
Are you sure you want to destroy instance 4242? This is irreversible and will delete all data. [y/N]
Aborted.                                  → uscita 0, nessuna richiesta arrivata
$ vastai destroy instance 4242 --api-key chiave-finta -y
destroying instance 4242.                 → uscita 0, DELETE /api/v0/instances/4242/ arrivata
```

Il guardiano vero (`esegui.py --guardiano`, scadenza già passata):

```
⏱️ I MINUTI PAGATI DAL TETTO SONO FINITI: SPENGO LA SCHEDA
spegnimento: uscita 0 Are you sure you want to destroy instance 4242? ... [y/N]
Aborted.
uscita del guardiano: 0          richieste al vast.ai finto: nessuna
```

Lo stesso dentro la catena intera (montaggio «guardiano», scheda accesa da 5 ore): il vast.ai finto riceve una sola DELETE, quella di `lancia.mjs` (User-Agent `node`), alla fine del lavoro. Con `-y` aggiunto in una copia, il guardiano vero manda la DELETE.

Perché le prove non lo vedono: `test/scheda.test.mjs:100`, `vastaiFinto` è `echo "$@"; exit 0`. Le prove S2 (righe 864 e 878) pretendono la riga esatta `destroy instance 123 --api-key chiave-finta`. Con `-y` aggiunto in una copia, `node --test test/scheda.test.mjs` dà **2 rosse**: le prove difendono il comando rotto.

Un secondo buco nello stesso punto: il programma `vastai` esce 0 anche quando vast.ai risponde con un errore o con `success: false`. Il guardiano guarda solo il codice d'uscita (`returncode == 0`), quindi non riproverebbe nemmeno con `-y`.

Riparazione proposta, in ordine di preferenza:

1. Il guardiano fa la stessa chiamata del ponte: `DELETE https://console.vast.ai/api/v0/instances/$CONTAINER_ID/` con `Authorization: Bearer $CONTAINER_API_KEY`, senza il programma `vastai`. Successo solo con stato 200 **e** `success` vero nel JSON; altrimenti riprova ogni `--riprova-s`, senza uscire. Così sparisce anche la dipendenza da `pip install` sulla scheda.
2. Se si tiene il programma: `-y`, versione fissata (`pip install vastai==1.13.0`) e successo solo se l'uscita contiene `destroying instance`.
3. In tutti e due i casi, la prova usa il programma vero contro un server finto, come in `/tmp/claude-0/s/918036872645/scratchpad/collaudo-4/srv-headers.py`, e diventa rossa togliendo `-y`. Le due prove S2 vanno riscritte.

Il programma `vastai` e il ponte mandano la stessa richiesta: stesso metodo, stesso percorso `/api/v0/instances/4242/`, stessa intestazione `Authorization: Bearer …` (registrate da `srv-headers.py`). Per questo la prova pagata del ponte vale anche per il guardiano riparato. Confidenza: 85%, perché vast.ai potrebbe trattare diversamente il corpo `{}` che manda il programma.

#### R2 · grave · Il guardiano scatta prima del programma (L5 non chiuso)

Il guardiano conta `pagato_s = (tetto − max(traffico del preventivo, TRAFFICO_VERO)) / prezzo`, dall'avvio del contenitore (processo 1). Il programma si ferma quando `ore × prezzo + traffico vero > 2,80`, dal noleggio. Il traffico del preventivo è 0,44 $; quello vero, sulla scheda di oggi, 0,0026 × 77,82 GB = 0,20 $.

Con `esegui.py --solo-controlli` vero e la scheda scelta oggi (0,660 $/h):

| Prezzo, traffico vero | Guardiano, dall'avvio del contenitore | Programma, dal noleggio | Chi arriva prima |
|---|---|---|---|
| 0,6629 $/h, 0,2023 $ (montaggio) | 231,7 min | 235,1 min | guardiano, 3,4 min prima |
| 0,660 $/h, 0,2023 $ (offerta di oggi) | 232,7 min | 236,2 min | guardiano, 3,4 min prima |
| 1,0 $/h, 0,1556 $ | 153,6 min | 158,7 min | guardiano, 5,1 min prima |
| 0,6629 $/h, 0,467 $ | 229,3 min | 211,2 min | programma, 18,1 min prima |

Quando il traffico vero è sotto 0,44 $, cioè su tutte le schede di oggi, il guardiano riparato scatta prima: la scheda sparisce mentre il programma non ha ancora scaricato. Il denaro è salvo (si ferma a 2,76 $), le ultime clip no.

Nel giro vero il rischio è minore di così, perché `esegui.py` si ferma da solo 15 minuti prima (preparazione 600 s + chiusura 300 s), contati dal suo avvio. Se l'installazione di ComfyUI prima di `esegui.py` dura più di ~12 minuti, il guardiano arriva durante lo scarico finale.

La prova del costruttore (`test/lancia.test.mjs:381`) calcola `guardianoS = ((3 - traffico) / prezzo) * 3600 + margine` con il solo traffico vero. Il codice usa il più alto dei due, come dice la prova subito sotto (riga 394). A 1,2 $/h la prova calcola 10 minuti di vuoto a favore del programma e pretende almeno 9; il codice ne dà 4,2 a favore del guardiano.

Riparazione proposta, due righe:

- il guardiano usa il traffico **vero** passato da `lancia.mjs`, non il più alto, con `MARGINE_S=0`;
- il guardiano conta dal noleggio, non dal processo 1: `lancia.mjs` scrive in `avvia.sh` anche `ACCESO_ALLE` = l'ora del noleggio, e `avvia.sh` tiene la più vecchia fra quella e l'avvio del processo 1.

Così il guardiano scatta a 3,00 $ esatti sull'orologio del programma, e il programma, che si ferma a 2,80 $, arriva prima: ~18 minuti a 0,66 $/h, 9,6 minuti a 1,25 $/h. Sparisce anche l'eccesso del caso 6 dei soldi. La prova L5 deve leggere `pagato_s` da `esegui.py --solo-controlli`, non rifare il conto a modo suo. Il mutante «traffico vero al posto del più alto» oggi è ucciso perché le prove difendono il più alto: va rovesciato.

#### R3 · grave · Lo scarico man mano non guarda i soldi

Nel giro, `await scarica(s)` (`lancia.mjs`, dentro il `for (;;)`) non ha scadenza. Ogni file passa da `ponte('file/…')` con 3 tentativi da 150 s e attese di 8 e 16 s: fino a 474 s per file. Un file che non arriva si riprova a ogni giro, perché non entra mai fra i presi. Il controllo dei soldi, delle ore e del silenzio sta in cima al giro: finché lo scarico non finisce, non si rifà.

P11 (`prove4.mjs`): sei file fermi, tempo massimo 1 s per tentativo, tempo accelerato 1800 volte.

```
P11 (sei file che non arrivano): Speso circa 4.43 $ su 3 $: mi fermo prima del tetto.   ← stato letto solo ai secondi 0,2 e 0,2, poi 18 s di scarico
P12 (gli stessi file che arrivano): Speso circa 2.80 $ su 3 $: mi fermo prima del tetto.
```

Nel mondo vero: 6 file × 7,9 minuti ≈ 47 minuti alla cieca, cioè 0,52 $ a 0,66 $/h, oltre la fermata di 2,80 $. Oggi niente lo ferma, perché il guardiano non distrugge (R1). Con R1 riparato il guardiano chiude a ~2,76 $, ma le clip restano sulla scheda distrutta.

Quanto è probabile: serve un lavoro che arriva al tetto e un inoltro n8n che tiene appese le richieste dei file per più di 150 s. Non ho misurato come si comporta n8n con file grandi.

Riparazione proposta: nel giro, `scarica(s, { scadenzaMs: Date.now() + 60000 })` e un solo tentativo per file. Un file che fallisce due giri di fila si rimanda allo scarico finale. Prova: P11, che deve fermarsi a 2,80 $.

#### R4 · grave · I due difensori della scheda cadono insieme

Ponte (`ponte.py`, `distruggi()`) e guardiano usano la stessa chiave dell'istanza, `CONTAINER_API_KEY`. Se vast.ai non la mette, o non le dà il permesso di distruggere, o cambia la chiamata, falliscono tutti e due. Il ponte poi prova `kill -TERM 1`, che dentro un contenitore non ferma niente: l'avevo provato nel terzo collaudo.

In più: se la chiave manca, `lancio.sh` scrive «a-mano: … la macchina la distrugge lancia.mjs da fuori» e il lavoro parte lo stesso. Il programma riceve `stato.spegnimento` e non ne fa niente. Da quel momento la scheda dipende da un solo processo sul contenitore dell'AD.

Riparazione proposta:

- se `stato.spegnimento` comincia con `a-mano`, il programma scarica quello che c'è e distrugge subito: il lancio vero non si fa senza un difensore sulla scheda;
- il programma controlla anche il contrario: se `stato.guardiano.scade_alle` è passato da 2 minuti e la scheda risponde ancora, lo scrive in grande e distrugge. È un sensore gratuito proprio per R1;
- un difensore che non dipende né dal programma né dalla chiave: una sveglia fissa per l'AD alla quarta ora del lancio, con `node lancia.mjs --stato` e il pannello di vast.ai.

#### R5 · minore · Il ponte crede a qualunque 200 e il suo filo di guardia può morire

`ponte.py`, `distruggi()`: `urlopen(...)` riuscita significa `return`, senza leggere `success`. Una risposta `200 {"success": false}` azzera il conto e si riprova solo dopo altri 20 minuti.

`guardia()`: `open(W + "/out/spento-per-silenzio.txt", "w")` sta prima di `distruggi()` e fuori da ogni `try`. Con il disco pieno il filo muore e il ponte non distruggerà più. Il disco è 110 GB per ~78 GB di modelli, più l'immagine e le uscite.

Riparazione: `try/except` attorno a tutto il giro di `guardia()`, la traccia scritta dopo la distruzione, il successo letto dal JSON.

#### R6 · minore · Tre margini diversi scritti in tre posti

- `lancia.mjs:313`: «il guardiano (dopo il tetto + 10 minuti)»;
- `scheda/avvia.sh:8`: «più 60 s di tolleranza», e `--margine-s "${MARGINE_S:-60}"`;
- `lancia.mjs:205`, `lancio.sh:21`, il manuale del generatore: «al tetto esatto … mai oltre i dollari firmati»;
- `test/lancia.test.mjs:369`: il nome dice «margine di 10 minuti», la prova pretende `MARGINE_S=0`.

Il vero oggi: 0 s, contati dall'avvio del contenitore, con il traffico più alto fra preventivo e vero. «Mai oltre i dollari firmati» non è vero se vast.ai fa pagare l'accensione (vedi i soldi, caso 6).

#### R7 · minore · Il programma accetta schede che la scheda poi rifiuta

`lancia.mjs` controlla i minuti col traffico vero, `esegui.py` col più alto fra preventivo e vero. A 1,2 $/h `esegui.py --solo-controlli` scrive «il lavoro stimato chiede 111 minuti (con il margine 122), il tetto di 3 $ ne paga 113». Il programma accetta la stessa scheda: la prova `g5` del costruttore esce 0 a quel prezzo. Si paga l'accensione per niente. Oggi non succede: la scheda scelta costa 0,66 $/h. Si chiude con R2, usando la stessa regola nei due posti.

#### R8 · minore · Processi orfani e file del lancio fuori da `.gitignore`

La prova dei mutanti lascia vivi dei `lancia.mjs` con `--via`, contro server finti ormai chiusi. Alle 22:43 ne ho trovati tre del costruttore, vecchi di 35-73 minuti. Uno, col mutante «senza gestore EPIPE», girava in tondo e aveva scritto `/tmp/lancia-BHi2Ja/h2/lancia.log`: **17,6 GB**, 4 MB al secondo. Sul disco restavano 24 GB. Ho fermato i tre processi (puntavano solo a server finti locali) e ho lasciato il file dov'è. Restano anche guardiani orfani delle prove della scheda (`setsid`), innocui.

`creativi/generatore/.gitignore` contiene solo `__pycache__/` e `lavori/`. Restano fuori `.lancia.blocco`, `.lancia.blocco.morto-*`, `lancio-accesa.log`, `prova-020.log`, `schede-scartate.json`, in un deposito pubblico. Non sono segreti, ma un `git add -A` li pubblica.

Riparazione: le prove lanciano i figli in un gruppo di processi e lo uccidono alla fine; il registro di prova ha un limite di grandezza; cinque righe in `.gitignore`.

### 3. I soldi

#### La scheda di oggi (preventivo vero, senza `--via`, 4/12 alle 22:48)

- credito 22,65 $; 45 schede trovate, 27 dentro il tetto;
- scelta: RTX 5090 33 GB, offerta 60099296, macchina 157241, Corea del Sud, affidabilità 0,994;
- prezzo col disco da 110 GB: **0,660 $/h** (l'offerta dice 0,641 con 8 GB); traffico 0,0026 $/GB × 77,82 GB = 0,20 $;
- preventivo: 126 minuti, 1,39 + 0,20 = **1,59 $**; seconda scelta 0,714 $/h, 1,70 $.

#### Il conto del tetto, con `MARGINE_S=0` e il disco

- il programma si ferma a 3 − min(0,2; 3 × 0,25) = **2,80 $**: (2,80 − 0,20) / 0,660 = 236,2 minuti dal noleggio;
- poi al massimo 3 minuti di scarico d'emergenza (provato limitato) e la distruzione: circa **2,85 $**;
- il guardiano: (3 − max(0,44; 0,20)) / 0,660 = 232,7 minuti dall'avvio del contenitore; quando scatta la spesa vera è 2,76 $ più 0,011 $ per ogni minuto fra noleggio e avvio (D).

#### Il caso peggiore, caso per caso (scheda da 0,66 $/h)

| Caso | Chi distrugge | Spesa massima | Oltre 3 $? |
|---|---|---|---|
| 1. Tutto vivo, i file arrivano | il programma a 2,80 $ | ~2,85 $ | no |
| 2. Programma vivo, file appesi nello scarico (R3) | il programma, in ritardo | 2,80 + 0,087 $ per file appeso: 3,32 $ con 6 file | **sì**, oggi; con R1 riparato chiude il guardiano a ~2,76 $ |
| 3. Programma morto a lavoro avviato, guardiano rotto (oggi), ponte buono | il ponte, 20-21 minuti dopo l'ultima chiamata | 2,80 + 0,66 × 21/60 = **3,03 $** (3,24 $ a 1,25 $/h) | **sì**, di poco |
| 4. Programma morto prima del lavoro, ponte buono | il ponte | accensione + 21 minuti, ~0,25-0,35 $ | no |
| 5. Programma morto e chiave dell'istanza che non distrugge (R4) | nessuno | tutto il credito: **22,65 $** in ~34 ore | **sì**, senza limite |
| 6. Guardiano riparato, programma morto, ponte rotto | il guardiano | 2,76 + 0,011 × D: **3,09 $** con D = 30 minuti; con traffico vero ≥ 0,44 $ fino a 3,33 $ | **sì**, solo se vast.ai fa pagare durante D |

D non supera ~30 minuti, perché il guardiano parte solo dopo «esegui», e il programma rinuncia a una scheda che non si accende in 25-30 minuti. Se vast.ai non fa pagare la scheda mentre scarica l'immagine, il caso 6 resta sotto i 3 $.

Risposta breve: **sì, può superare i 3 $**. Di pochi centesimi nei casi 3 e 6; di mezzo dollaro nel caso 2, finché R1 non è riparato; senza limite nel caso 5. Il caso 5 è quello che la prova pagata esclude.

#### La prova da 0,20 $

Cosa deve dire: se la scheda vera **si distrugge da sola** con la sua chiave, a programma morto. È l'unico fatto che da qui non si può provare, e copre il caso 5.

Perché non con le opzioni del lancio vero: `--tetto 0.2` non parte («il tetto di lavoro.json (3 $) è più alto di --tetto (0.2 $)», uscita 2). E con `--max-prezzo 1` la scheda costa 0,66 $/h: 25 minuti fanno 0,28 $. Se poi il lavoro partisse, i soli modelli costerebbero 0,20 $ di traffico.

Le opzioni che la tengono sotto 0,20 $: `--max-prezzo 0.25 --min-vram 24 --min-disco 30`. Il preventivo vero di oggi, con 0,3: 10 schede, 7 adatte; scelta RTX PRO 4000 24 GB in Alberta a **0,201 $/h** col disco da 30 GB, traffico 0,0026 $/GB; seconda una RTX 3090 a 0,208 $/h. Il disco da 30 GB non basta al lavoro, ed è voluto: il lavoro non deve partire.

`PONTE_URL` a un indirizzo che non risponde impedisce al programma di caricare il lavoro, anche se lo si uccide in ritardo. È una variabile già prevista per le prove (`lancia.mjs:24`). Sulla scheda il ponte parte lo stesso, dall'onstart del noleggio, e nessuno lo chiama mai.

I passi, dalla cartella `creativi/generatore`:

```bash
node genera.mjs prepara piani/lancio-piacenza-accesa.json --tetto 3 --cartella lavori/lancio-accesa
# preventivo: annotare scheda, prezzo (≤ 0,25 $/h) e traffico (≤ 0,003 $/GB); se il traffico è più caro, non si parte
NODE_USE_ENV_PROXY=1 node lancia.mjs lavori/lancio-accesa --tetto 3 --credito-minimo 19 --max-prezzo 0.25 --min-vram 24 --min-disco 30
# il noleggio (firma di Nicola): il programma non potrà mai raggiungere la scheda
NODE_USE_ENV_PROXY=1 PONTE_URL=http://127.0.0.1:9/ setsid nohup node lancia.mjs lavori/lancio-accesa --tetto 3 --credito-minimo 19 --max-prezzo 0.25 --min-vram 24 --min-disco 30 --via > prova-020.log 2>&1 < /dev/null &
# appena prova-020.log dice «Noleggiata: macchina <ID>»: annotare l'ora T e l'ID, poi uccidere il programma di colpo
kill -9 "$(node -e "console.log(JSON.parse(require('fs').readFileSync('.lancia.blocco','utf8')).pid)")"
# guardare senza toccare, ogni 5 minuti: la macchina deve sparire da sola
NODE_USE_ENV_PROXY=1 node lancia.mjs --stato
```

- **Riuscita**: la macchina sparisce dall'elenco entro T + 35 minuti, senza che nessuno la distrugga. Il ponte parte quando il contenitore si accende (T + D), aspetta 20 minuti di silenzio, controlla ogni 60 s e distrugge.
- **Fallita**: a T + 40 minuti la macchina c'è ancora. La si distrugge a mano dal pulsante del pannello di vast.ai, e il lancio vero resta fermo.
- **Non vale**: se a T + 15 minuti il pannello di vast.ai non la mostra ancora accesa, il ponte partirebbe troppo tardi per il limite dei 40 minuti. Si distrugge a mano e si riprova su un'altra scheda.
- **Il conto**: il credito, un'ora dopo, deve essere sceso di non più di 0,20 $. Atteso ~0,10 $: 0,201 $/h × ~30 minuti, più ~0,01 $ di traffico per l'immagine. Al peggio, con la distruzione a mano a 40 minuti e 0,25 $/h, 0,18 $ col traffico.
- **Se il programma non è stato ucciso** prima che la macchina sparisse, la prova non vale: può averla distrutta lui, al limite dei 25 minuti di accensione.
- **Dopo**: il blocco del lancio ucciso resta. Il lancio vero lo troverebbe e chiederebbe di distruggere una macchina già sparita. Con un 404 lo archivia da solo (provato nel montaggio «silenzio»); con un'altra risposta riprova 12 minuti e si ferma. Meglio archiviarlo a mano subito: `mv .lancia.blocco .lancia.blocco.morto-prova020`.

Cosa **non** prova: il guardiano (la sua scadenza è a quasi 4 ore, e nessuna opzione la accorcia), lo scarico vero via n8n, l'ordine fra guardiano e programma. Per il guardiano vale l'equivalenza della richiesta (R1), con confidenza 85%.

### 4. Le riparazioni hanno rotto qualcosa?

Sì, una cosa: R1. Prima il guardiano «fermava», senza domande. Il passaggio a «distruggi» ha portato la domanda di conferma.

Il montaggio della catena intera, come nel terzo collaudo, adattato al nuovo `lancio.sh`: `avvia.sh` chiamato due volte, `PONTE_W` al posto della sostituzione di `/work` nel ponte. Gira con il programma `vastai` vero sulla «scheda», puntato al vast.ai finto, e `CONTAINER_ID`/`CONTAINER_API_KEY` finti.

| Montaggio | Risultato |
|---|---|
| normale | noleggio, ponte dall'onstart vero, caricamenti, guardiano acceso una volta (pid 5003 in tutte e due le chiamate), `esegui.py` col ComfyUI finto per 1 minuto, 3 scene giudicate «buona», **38 file** scaricati, 1 DELETE, «Nessuna macchina rimasta accesa», uscita 1 (tempo finito) in 102 s. Come nel terzo collaudo |
| guardiano (scheda accesa da 5 ore) | il guardiano scatta subito: «Are you sure… [y/N] Aborted.», uscita 0. Il vast.ai finto riceve solo la DELETE del programma, a fine lavoro (R1) |
| silenzio (`kill -9` dopo «Lavoro lanciato», silenzio 15 s) | DELETE del ponte 18 s dopo il kill; il lancio dopo: «La macchina 999 non esiste più», blocco archiviato |

Due cose del banco di prova, non del programma:

- con il tempo compresso (`LANCIA_PAUSA_MS=1`) la nuova regola dei 30 minuti scatta in 2 secondi veri, perché la sonda vera scrive ogni 15 secondi veri. Il montaggio va fatto a tempo vero;
- mettere il `vastai` vero nel `PATH` con tutta la sua cartella porta dentro anche il suo `python3`, senza numpy. Serve una cartella con il solo `vastai`.

Le prove del costruttore, `node --test "test/*.test.mjs"` sulla copia, due giri sul commit 827b001d3:

- primo giro: 219 verdi, 2 rosse e 18 annullate su 239, perché le prove del giudice cercano `../studio-social` accanto alla copia;
- secondo giro, con `studio-social` collegato: **237 verdi su 239**;
- le prove del lancio (`lancia.test.mjs`, 63) sono verdi in tutti e due i giri;
- rossa in tutti e due: «il giudice scarta le varianti sbagliate e il reel montato esce verde», perché il controllo della forma non scrive il referto fuori dal deposito (ambiente, non lancio);
- rossa solo nel secondo: S5 «a tempo finito la scheda ferma davvero ComfyUI (arriva /interrupt)», «ComfyUI non è stato fermato allo scadere del tempo». Verde nel primo giro: è una prova instabile, da guardare, minore.

Il commit 827b001d3 del coordinatore, arrivato durante il collaudo, cambia due righe di `lancia.mjs`. `pidVivo` scrive nel registro quando non legge `/proc`; `interrompi` scrive l'errore del noleggio in volo. Il comportamento resta quello: su quel commit ho rifatto P1, P2, P4, P10 e il montaggio «silenzio», con gli stessi risultati. Non cambia niente di questo referto.

I mutanti del costruttore (`test/mutanti-lancia.mjs`), rifatti sulla mia copia in 49 minuti: **41 uccisi su 51, 10 sopravvissuti**, lo stesso numero che dichiara. Come li leggo io:

- **doppioni di un altro controllo**, quindi equivalenti (6): promesse respinte senza gestore (Node 22 le trasforma in eccezioni, che il gestore ce l'hanno); scarico d'emergenza senza scadenza fra i file (resta quella della chiamata); i due L10 che tolgono uno solo dei due strati; i due L7, che si coprono a vicenda (attesa del noleggio in volo e secondo giro della chiusura, 40 s dopo);
- **prove deboli** (4): il programma è giusto ma nessuna prova lo guarda. Sono l'uscita 4 con macchine rimaste (P3b mostra che c'è), il tempo massimo delle chiamate a vast.ai, il 429 sul noleggio e il prezzo vero oltre 1,25 volte il massimo.

Il costruttore ne conta 7 equivalenti e 3 deboli. Per me uscita 4 e prezzo troppo alto sono deboli: sono controlli di soldi che nessuna prova vede. Non ho verificato se il prezzo troppo alto è coperto anche da `controllaPrezzoOra`.

Due cose che i mutanti non possono vedere. Il `-y` mancante (R1): il difetto è nel codice, e la prova lo difende. E il mutante «traffico vero al posto del più alto», ucciso perché le prove difendono la formula sbagliata (R2).

Anche il mio giro dei mutanti ha lasciato orfani (R8): uno in tondo che in 5 minuti aveva scritto 2,6 GB, poi altri due `lancia.mjs` e un guardiano. Li ho fermati io; il registro da 2,6 GB era nella mia cartella di prova e l'ho tolto.

### 5. Il verdetto

- **Prova pagata da 0,20 $: sì**, nella forma della sezione 3. Non dipende dal guardiano: il programma muore prima che il guardiano parta. Il rischio è limitato dalla distruzione a mano a T + 40 minuti.
- **Lancio vero dopo la prova riuscita: no, finché non è riparato R1** e la riparazione non è provata col programma `vastai` vero, o con la chiamata diretta. Poi sì, con la sveglia alla quarta ora (R4).
- Da riparare nello stesso giro, senza bloccare: R3 (si perdono le clip), R2 con la sua prova, R4 (scheda «a-mano» rifiutata). Gli altri quando capita.

Se la prova pagata fallisce, la scheda non si distrugge da sola. Allora il lancio vero si fa solo con qualcuno che guarda il pannello fino alla fine, oppure non si fa.

### Scheda di valutazione (RUBRICA-LIVELLI, 1-5)

| Asse | Voto | Perché |
|---|---|---|
| Altitudine | 4 | oltre ai difetti, la classe: un finto che fa meno del programma vero nasconde proprio il difetto. Proposto il sensore «guardiano scaduto ma scheda viva» e una prova pagata più economica di quella del manuale |
| Verità & dati | 5 | ogni stato della tabella ha una prova eseguita qui; R1 col programma vero, nel guardiano vero e nella catena intera; confidenze e limiti dichiarati |
| Craft & gusto | 4 | per ogni difetto la riparazione e la prova che deve diventare rossa; il referto resta lungo |
| Cliente & impatto | 4 | parte dai 3 $ firmati e dal credito vero; n8n vero non misurato |
| Sistema & coerenza | 4 | codice, prove e testi confrontati fra loro (R2, R6, R7); visto il rischio del disco condiviso (R8) |
| Anima | 5 | lancio vero fermato anche con il video atteso stasera; fermati i processi che riempivano il disco, e detto |

Media 4,3. I due assi più bassi: Craft (lunghezza) e Cliente & impatto (n8n non misurato).

Effetto atteso sul numero che conta, cioè zero difetti che bruciano soldi in produzione: senza R1 il lancio vero avrebbe avuto un solo difensore sulla scheda. Con R1 riparato e la prova pagata riuscita, il caso senza limite (5) diventa improbabile.

Riga ESITO, scritta anche in fondo al quaderno qa: `2026-12-04 23:44 · quarto collaudo lancia.mjs · riparazioni L1-L11 vere in 7 casi su 11, 4 a metà; la riparazione L2 porta un bloccante nuovo (vastai destroy chiede conferma, Aborted con uscita 0) nascosto da un vastai finto · 1 bloccante, 3 gravi · un finto che fa meno del programma vero nasconde proprio il difetto: le prove del CLI vanno fatte col CLI vero contro un server finto · #collaudo #vast #soldi`

### Come rifare le prove

Cartella: `/tmp/claude-0/s/918036872645/scratchpad/collaudo-4/`. Prima: `cp -r creativi/generatore gen`.

- `node prove.mjs` (P1-P10), `node prove2.mjs` (Ctrl-C, seconda offerta), `node prove4.mjs` (P11 scarico cieco, P12 confronto, P13 guardiano che distrugge);
- il programma vero: `python3 -m venv venv-vastai && venv-vastai/bin/pip install vastai==1.13.0`, poi `mkdir bin-vastai && ln -s $PWD/venv-vastai/bin/vastai bin-vastai/`;
- il guardiano vero: `python3 -I srv-headers.py 18978 hdr.txt &`, poi `HOME=casa-finta VASTAI_NO_UPDATE_CHECK=1 VAST_URL=http://127.0.0.1:18978 PATH=$PWD/bin-vastai:$PATH CONTAINER_ID=4242 CONTAINER_API_KEY=chiave-finta TRAFFICO_VERO=0.2023 python3 -I guardiano-lavoro/scheda/esegui.py --guardiano --lavoro guardiano-lavoro/lavoro.json --prezzo-ora 0.66 --acceso-alle 0 --margine-s 0 --riprova-s 1 < /dev/null`; `hdr.txt` resta vuoto;
- il montaggio: `cp -r gen gen-mont`; in `gen-mont/scheda/lancio.sh` e `sonda.py` sostituire `/work` con `mont/work` dello scratch; in `lancio.sh` togliere la riga di apt e dare a `esegui.py` `--comfy <mont/work>/ComfyUI --salta-scarico --prova-finta --max-minuti 1 --url http://127.0.0.1:$COMFY_PORTA --pausa 0.2`. Poi `node montaggio4.mjs normale | guardiano | silenzio`;
- le due prove S2 rosse con la riparazione: `cp -r gen gen-y`, aggiungere `'-y'` in `gen-y/scheda/esegui.py:203`, `node --test --test-name-pattern="guardiano" test/scheda.test.mjs`.

Fonti esterne: il codice del programma `vastai` 1.8.0, 1.12.0 e 1.13.0 scaricato da PyPI ed eseguito isolato; i riassunti di ricerca della documentazione vast.ai ([docker environment](https://docs.vast.ai/guides/instances/docker-environment), [destroy instance](https://docs.vast.ai/cli/reference/destroy-instance), [api reference](https://docs.vast.ai/api-reference)). `docs.vast.ai` non si apre da questa sessione.
