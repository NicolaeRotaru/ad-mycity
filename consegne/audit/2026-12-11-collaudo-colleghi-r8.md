---
data: 2026-12-12 00:05
collaudo: ottavo giro, lente A («sa diventare rosso davvero?»)
pezzo: cervello/colleghi.mjs al commit 2025d1e55 (ramo claude/stoic-rubin-jm68m3)
verdetto: BOCCIATO
---

# Collaudo dei senior che chiamano i colleghi, ottavo giro: BOCCIATO

**In due righe.** La scelta «restringi» funziona: i difetti del settimo giro sono chiusi, e su 70 richieste scritte male il lettore non sveglia mai nessuno per sbaglio.
Boccio per un solo difetto grave, nato in questo giro: una riga «CHIEDO A» col @ scritto male fa crollare il lettore, e si perde anche la richiesta giusta della riga sopra.

## In parole semplici

Il lettore è il pezzo che legge la chiusura di un senior e decide quali colleghi svegliare.
Adesso legge solo la riga «CHIEDO A», un collega per riga, come dice il modello dei 201 senior.
Ho riprovato tutti i testi che al settimo giro svegliavano la persona sbagliata: escono tutti giusti.
Il difetto nuovo non è una sveglia sbagliata. È un crollo del programma.
Esempio: il senior scrive `@<finanza>` invece di `@finanza`, cioè lascia le parentesi del modello.
Basta anche uno spazio dopo la chiocciola, `@ finanza`.
Il lettore si ferma con un errore da programmatore, «Cannot read properties of null».
Con lui si perde tutta la risposta, anche il designer chiesto bene nella riga sopra.
Il settimo giro, sullo stesso testo, dava un avviso ordinato e svegliava il designer.

## Cosa cambia per te

Così com'è, una sola riga storta blocca la lettura di tutte le richieste di quella risposta.
L'AD vede un errore incomprensibile al posto della lista «chi svegliare, cosa non ho letto».
La riparazione è una riga di codice. L'ho provata nel mio worktree e poi l'ho tolta.
Con la riparazione la suite resta verde, 50 casi su 50, e i cinque testi del crollo escono giusti.

## Cosa devi fare

Niente di nuovo da decidere: la strada «restringi» l'hai già scelta, e regge.
Serve un giro corto del costruttore, con la riga che ripara il crollo e una prova che lo tiene chiuso.
Poi basta ricollaudare questo solo punto, con la sola lente A.

## Cosa non ho verificato

- Quanto spesso un senior vero scrive `@<finanza>` o `@ finanza`. Nel repo non c'è ancora nessuna risposta vera col formato nuovo: zero risposte da contare.
- Quale asserzione della suite è caduta dentro il cancello. Il cancello la segna «instabile» e non ne scrive il nome. Io non l'ho riprodotta: 11 prove sotto carico e una seconda passata intera del banco, tutte verdi.
- Il posto del capo, lo zombie, l'orfano e i controlli di sessione. Il mandato li dava per solidi e non li ho ricollaudati: le loro prove nella suite sono verdi, niente di più.
- La prova dal vivo con Claude Code, cioè un capo vero che chiama i colleghi: costa soldi, non l'ho lanciata.

**Dettagli tecnici**

Tutte le letture: `estraiRichieste(testo, { da: "ai-video", parco: 201 senior veri, tetto: 8 })`, codice di 2025d1e55.

### Il grave: il lettore crolla su un @ scritto male (nato in questo giro)

Testo:
```
🤝 CHIEDO A: @designer · copertina 1080x1350 · creativi/copertina.png
🤝 CHIEDO A: @<finanza> · <ricontrolla il margine> · <consegne/finanza/m.md>
🙋 SERVE DA NICOLA: niente
```
Esce un'eccezione, `TypeError: Cannot read properties of null (reading '1')`: nessuna `valide`, nessuna `scartate`.
Dalla riga di comando, `estrai --da ai-video -` stampa `⛔ Cannot read properties of null (reading '1')` ed esce 1.
È lo stesso codice d'uscita di «ci sono scarti da leggere».
@designer, scritto nella forma giusta, non esce né fra le `valide` né fra le `scartate`. È la definizione di «collega perso senza avviso».

La causa sta in `leggiRiga`, riga 284 di `cervello/colleghi.mjs`:
```js
const chi = /^@([a-z0-9][a-z0-9-]*[a-z0-9])/i.exec(pezzo)[1].toLowerCase();
```
Si entra lì per ogni corpo che comincia con `@`, anche dopo `(` o `[`. Se dopo la chiocciola non c'è un nome di almeno due lettere, `exec` torna `null`.
Sul commit del settimo giro (8615f448b) gli stessi due testi danno `valide: [designer]` e lo scarto «manca il collega nella forma @nome».
È una regressione di `eb2665702`.

Misurato: su 5000 chiusure con la seconda riga «CHIEDO A» che comincia con `@` seguito da 17 varianti, il lettore crolla 4707 volte.
Le forme che lo fanno crollare sono quasi tutte quelle provate: le parentesi del modello `@<finanza>`, lo spazio `@ finanza`, le quadre `@[finanza]`, l'apice inverso, il corsivo dentro la chiocciola.
Crolla anche la chiocciola da sola o seguita da un segno, e lo stesso dopo `(` o `[`.
Non crolla solo con `@finanza` scritto giusto.
Perché lo conto come grave e non come minore: non serve malafede.
Il modello che ogni senior copia è proprio `🤝 CHIEDO A: @<collega> · <cosa serve> · <dove consegnarlo>`, e lasciare le parentesi è lo scivolone tipico di chi riempie un modello.
Il conto lo rifà `node consegne/audit/2026-12-11-collaudo-colleghi-r8-misure.mjs` (misura ①).

La riparazione minima, provata e tolta:
```js
const chi = /^@([a-z0-9][a-z0-9-]*[a-z0-9])/i.exec(pezzo)?.[1]?.toLowerCase();
if (!m) return avvisa(k, chi ? `la riga di @${chi} non è nella forma ${COME}: non la leggo; se ti serve, riscrivila così` : `manca il collega nella forma @nome: ${COME}, oppure «nessuno»`);
```
Con questa la suite passa 50 casi su 50, e i cinque casi G dello script qui sotto diventano verdi. La misura ① scende a 0 crolli su 5000.
Manca anche la prova. Nessun caso della suite e nessun testo del fuzz dà al lettore una chiocciola senza un nome dopo.
La mia mutazione A2 lo dimostra: tolgo il taglio della parentesi davanti al nome, e «CHIEDO A: (@lettore · x)» crolla. La suite intera resta verde.

### I motivi del settimo giro, rilanciati sul codice di oggi

Lo script del settimo giro dà 20 casi verdi su 22. I due rossi sono G1c e m4, rossi per scelta come dice il mandato. Ho controllato che siano rossi per il motivo giusto.
- G1c: `valide: []`. Escono tre scarti, uno per riga: la riga «CHIEDO A:» vuota, la riga di @designer e la riga di @finanza. La riga «Già consultati…» non nomina nessuno e giustamente non ha avviso.
- m4: `valide: []`, con tre scarti, uno per ognuna delle tre righe dell'elenco, compresa la sotto-voce di @copywriter-campagne.
- Le sveglie sbagliate G1a, G1b, G1d: tutte giuste.
- La richiesta vera nascosta da una citazione, G2a e G2b: tutte e due giuste.
- m1, m2, m3 del settimo giro: tutti con il loro avviso.
- Le 12 forme del freno del settimo giro: tutte fermate.

### La variante scomoda: la matrice delle richieste scritte male

Ho messo 10 forme storte di una richiesta a @finanza in 7 posti di una chiusura: 70 righe.
Le forme vanno da `- @finanza · cosa · dove` a `- finanza → cosa`, passando per i due punti, il trattino corto e «serve anche @finanza per…».
Risultato: **0 sveglie non volute** su 70. Ci sono 40 avvisi e 30 silenzi.
I 30 silenzi stanno tutti fuori dalla zona sotto la riga «CHIEDO A». I posti sono: dopo «Se avanza tempo:» preceduto da una riga vuota, dopo un titoletto in grassetto, dopo la riga 🙋, dopo i «Dettagli tecnici», prima della chiusura.
Riguardano solo le forme senza @ in testa e senza «@x ·»: `serve anche @finanza: …`, `serve anche @finanza per …`, e i quattro modi col nome senza @.
È la famiglia dei minori m1-m3 del settimo giro, spostata fuori dalla zona. La lascio minore, come allora: servono due scostamenti insieme dal modello.
La matrice la rifà lo stesso `…-r8-misure.mjs` (misura ②).

Le altre forme scomode provate, tutte senza sveglie sbagliate né silenzi col @:
- l'elenco numerato largo
- le sotto-voci
- la tabella sotto la riga
- il grassetto e il corsivo
- gli a-capo di Windows
- «nessuno (ho già sentito @x)» e le sue varianti con «Nessuno:», «(nessuno)», «no,»
- due colleghi sulla stessa riga, separati da virgola, «e» o «poi»
- il nome senza @, i due punti e il trattino corto sulla riga stessa

### Il fuzz della suite: le tre verifiche del mandato

Il fuzz conta 2851 sveglie attese e 3793 avvisi attesi su 3000 testi (seme 7).
1. **È una tautologia?** Per le sveglie no: chi deve svegliarsi lo decide il generatore, riga per riga, prima di chiamare il lettore. Per gli avvisi sì, ancora in parte.
   - `forme` è copiata carattere per carattere dalla `FORMA` del lettore.
   - `inTesta` ripete la regola «@ in testa» del giro su tutto il testo, e `segni` ripete `senzaSegni`.
   - L'avviso atteso non usa quello che il generatore sa: una riga `- lettore · grafica` scritta fuori posto non è mai pretesa come avviso.
   - Il fuzz non pretende mai un avviso dalla regola della zona, cioè «ogni riga sotto CHIEDO A che nomina un senior».
2. **«sveglie > 1500 e avvisi > 1500» si aggira?** Non dal lettore. Tutti e due i numeri li conta il generatore, e ogni unità contata corrisponde a un'asserzione sul lettore. Il controllo non limita gli avvisi in più: un lettore che avvisa ogni riga passa il punto ①. È il prezzo dichiarato, e altre prove della suite lo coprono.
3. **Un lettore sbagliato lo fa diventare rosso?** Per le sveglie sì. Per la zona no.
   - Il fuzz da solo diventa rosso con 4 delle mie 10 mutazioni: A3, A4, A8, A10.
   - Resta verde con A1, A2, A5, A6, A7, A9. Due di queste toccano la zona: A5 salta la prima riga, A9 avvisa solo la forma «@x ·».
   - La suite le prende con le prove scritte a mano, non col fuzz. Il titolo del fuzz, «ogni riga con un collega non letta ha il suo avviso», promette più di quello che controlla.
   - È un minore della prova, non del lettore.

### Minori, ognuno col comando che lo uccide

Tutti in `consegne/audit/2026-12-11-collaudo-colleghi-r8-uccidi.mjs`. `node consegne/audit/2026-12-11-collaudo-colleghi-r8-uccidi.mjs` esce 1, con 14 rossi su 14 sul codice di oggi: 5 per il grave e 9 per i minori.

Lettore:
- m1: dopo i «Dettagli tecnici», «- per lo sconto serve anche @finanza: controlla il margine · …» è un silenzio. Esce `valide: []`, `scartate: []`.
- m2: «Se avanza tempo:» dopo una riga vuota, poi «- finanza · ricontrolla il margine dopo lo sconto · …», senza @: è un silenzio. Lo stesso vale per un secondo collega senza @ sulla riga letta: «@designer · copertina · c.png; finanza · margine» non dà avvisi.
- m3: una riga d'esempio dentro un blocco di codice sveglia. Un senior scrive una guida, mette fra tre apici inversi l'esempio «🤝 CHIEDO A: @designer · copertina …», e poi chiede davvero @correttore-bozze: si svegliano tutti e due. Prova vera: `estrai --da tech` sul referto del settimo giro sveglia @designer da un blocco di codice. Quel referto chiude con «CHIEDO A: nessuno», quindi l'AD non lo passerebbe al lettore.
- m4: «@designer · copertina · creativi/c.png e @finanza · margine · consegne/m.md» sveglia @designer con la consegna «creativi/c.png e @finanza · margine · consegne/m.md». @finanza ha il suo avviso, ma il suo lavoro finisce nel testo che riceve il designer. La suite dichiara il contrario, «il secondo collega non finisce nella consegna del primo», ma lo prova solo col «·».
- Il MANUALE dell'AD (`cervello/MANUALE-AD.md`, righe 212-219) dice che «un nome senza @ … un secondo collega sulla stessa riga … escono fra gli scarti col motivo». Fuori dalla zona, e col secondo collega senza @, non è vero: sono i casi m2.
- Due righe che sembrano richieste ma dicono «già fatto» svegliano lo stesso. Sono «🤝 CHIEDO A: @finanza · già sentito, margine ok (non serve)» e, al secondo turno, la riga ricopiata «… (ricevuto ✅, grazie)». Usano la forma esatta del modello: le scrivo senza voto, l'AD le vede nel «cosa serve».

Freno: le 12 forme del settimo giro sono chiuse, e 28 lanci su 34 provati sono fermati.
- f-, falsi stop, nati in questo giro con `A_UN_PROGRAMMA`. Il pezzo `(?:\s+\S+)*` di quell'espressione passa sopra i separatori dei comandi. Così, dopo un `screen`, `watch` o `flock` in testa, ogni testo fra virgolette più avanti nello stesso comando diventa codice. Esempi:
  ```
  screen -ls; grep -rn "claude -p" cervello/
  flock -n /tmp/l.lock node cervello/giro.mjs && echo "claude -p finito"
  flock /tmp/l -c "npm test"; echo "claude -p"
  flock /tmp/mycity.lock git commit -m "claude --agent: rimosso il flag vecchio"
  watch -n 5 pgrep -af "claude -p"
  ```
  Un heredoc col segno di fine col trattino, `<<'FINE-NOTA'`, non è riconosciuto: il corpo diventa comandi. Sono 6 falsi stop su 34 comandi normali provati. Tutti chiedono uno strumento raro nel Bash di un senior, più un testo che comincia con «claude» e un'opzione. Li lascio minori. Sui comandi comuni (commit, heredoc che scrive una nota, grep, gh pr create, npm exec, tmux e screen usati per altro) zero falsi stop.
- f+: `flock -w 10 /tmp/l claude -p x` passa. È la forma con l'attesa, quella che la casa usa davvero in `giro.sh` (`flock -w 600 9`). Passano anche `find … -exec claude -p`, `taskset`, `doas`, `runuser` e `c''laude`. Ognuna chiede un capo che aggira apposta un «no»: minori, come al settimo giro.

### Le mutazioni

Fatte nel worktree, una alla volta, col file rimesso com'era dopo ognuna. Lo script è `consegne/audit/2026-12-11-collaudo-colleghi-r8-muta.py`, che usa `…-r8-fuzz-da-solo.mjs` per lanciare il solo fuzz. Sono diverse dalle 35 del costruttore.

| # | Mutazione | Suite | Fuzz da solo |
|---|---|---|---|
| A1 | la riga che sveglia non è segnata come letta (le arriva un avviso in più) | rossa (5) | verde |
| A2 | la parentesi davanti al nome non si toglie: «(@lettore · x)» crolla | **verde** | verde |
| A3 | il collega senza «cosa serve» si sveglia | rossa (1) | rosso |
| A4 | «chiedo a:» minuscolo non si legge | rossa (1) | rosso |
| A5 | la zona salta la prima riga sotto «CHIEDO A» | rossa (5) | verde |
| A6 | il titoletto in grassetto non chiude la zona (solo avvisi in più) | **verde** | verde |
| A7 | la riga-modello `@<collega>` apre la lettura | rossa (2) | verde |
| A8 | lo spazio separa il nome dal lavoro («@x cosa» sveglia) | rossa (1) | rosso |
| A9 | sotto la riga avvisa solo la forma «@x ·» | rossa (1) | verde |
| A10 | nel giro su tutto il testo il numero d'elenco non si toglie | rossa (2) | rosso |

Otto rosse su dieci. A2 è il buco di prova del grave. A6 aggiunge solo avvisi, cioè il prezzo dichiarato: la scrivo e non pesa.

### Montato ed eseguito

- `node cervello/test/i-senior-chiamano-i-colleghi.test.mjs`: 50 casi su 50, in 13 secondi.
- `npm --prefix pannello ci` nel worktree, poi `node cervello/cancello-lotto.mjs --veloce`: esce 1, in 16 minuti e 16 secondi.
  - `le porte gemelle`: c'era già. L'esenzione di `round2-applica.mjs` è scaduta il 10/12.
  - `test del cervello`, `il-numero-di-una-card-archiviata-resta-speso`: c'era già.
  - `porte-n8n-dell-ufficio`: verde dopo `npm ci`.
  - `la radiografia del perimetro toccato`: verde, registrata dal costruttore. `prove non vacue (mutazioni del lotto)`: verde.
  - **Un rosso in più, da spiegare:** dentro `test del cervello`, `i-senior-chiamano-i-colleghi.test.mjs` è caduta con «1 asserzione fallita» nella passata in parallelo. Rilanciata da sola è verde. Il cancello la chiama «instabile, una corsa fra prove parallele», ma blocca lo stesso: «1 rosso che questo lotto tocca adesso: nessun tetto li assolve».
  - Non l'ho riprodotta. Ho fatto 3 giri della suite con 4 processi che occupano la CPU, e 3 copie in parallelo con 6 processi.
  - Ho rifatto 5 volte la gara dei sei capi con 24 processi accanto. Poi ho lanciato una seconda passata intera del banco, qui sotto.
  - Le prime indiziate sono le prove con un'attesa fissa. Lo zombie aspetta 400 ms, il lanciatore fermato 300 ms, le gare dei sei capi 1500 ms.
  - Il nome dell'asserzione il cancello non lo scrive: per le prove instabili svuota l'elenco dei casi caduti.
  - Lo tolgo dal verdetto e lo scrivo come buco: un pezzo di questo lotto può fermare a caso il cancello di tutti.
- Seconda passata del banco intero (`node cervello/test-cervello.mjs --json`, 538 file in 4 corsie), con una sonda temporanea nella suite che scriveva i casi caduti. La suite dei colleghi è verde in parallelo, 50 su 50; l'unico rosso è `il-numero-di-una-card-archiviata-resta-speso`, che c'era già. In tutto la suite è caduta 1 volta su 2 passate in parallelo. Sonda tolta, file del vault toccati dal cancello rimessi com'erano.
- Nessun server lasciato acceso: non ho avviato il Pannello, e a fine lavoro la porta 3939 è libera.

FATTO: il referto è consegne/audit/2026-12-11-collaudo-colleghi-r8.md. Accanto ci sono lo script che uccide, le mutazioni e le due misure.
KPI: richieste perse o sveglie sbagliate del lettore. Oggi: 0 sveglie sbagliate su 70 righe storte, ma 4707 crolli su 5000 righe col @ storto. Dopo la riparazione di una riga: 0 crolli.
IMPARATO: restringere il lettore ha chiuso le sveglie sbagliate, ma ha aggiunto un `exec(...)[1]` senza controllo sulla riga che resta. Il caso da provare per primo è il modello riempito male, `@<nome>`.
ACCODATO: nessuna.
TROVATO: giallo · rendere stabili le prove a tempo fisso della suite dei colleghi — una caduta su due passate in parallelo, e il cancello che blocca senza nominare il caso.
CHIEDO A: nessuno.
SERVE DA NICOLA: niente di nuovo. Il costruttore ripara una riga e aggiunge la prova; poi un ricollaudo corto con la lente A, solo su questo punto.
