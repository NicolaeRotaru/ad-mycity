---
data: 2026-12-12 03:40
cosa: collaudo della guardia delle scritture nelle prove «dentro un capo» (commit 79cd3b47b)
collaudatore: tech, lente A + lente B, collaudatore unico
verdetto: REGGE
---

# Collaudo: le prove «dentro un capo» non toccano più i file della sessione madre

**In due righe:** il pezzo regge, nessun difetto grave, si può unire.
Restano sei difetti minori; il più utile si chiude con una riga sola.

## In parole semplici
Il pezzo è una prova automatica. Controlla una cosa sola: un capo reparto, cioè una sessione lanciata da un'altra, non deve scrivere i quattro file di lavoro della sessione che l'ha lanciata.
Prima la prova fotografava quei file veri e confrontava la foto. Altre venti prove, in parallelo, scrivevano gli stessi file: la foto ogni tanto non tornava.
Adesso la prova non tocca più i file veri. Le scritture vengono intercettate, contate e scartate.
Ho cercato di farla fallire in tutti i modi che capitano da soli, e non ci sono riuscito: **regge**.
Il minore più utile da sistemare: quando la macchina rompe apposta il controllo di fine lavoro, per vedere se la prova se ne accorge, quel controllo rotto scrive un quinto file vero della madre. È il registro del ricontrollo finale, e la guardia non lo copre.

## Cosa cambia per te
Il cancello delle 03:20 non dovrebbe più trovare questa suite rossa nel banco e verde da sola.
Esempio misurato: con un processo che riscrive i file della madre ogni 10 millesimi di secondo, la versione vecchia è caduta 2 volte su 2. La nuova ha retto 11 volte su 11.

## Cosa devi fare
Niente di urgente. Il pezzo si può unire così com'è.
Il difetto minore più utile da chiudere è il punto m1 nei dettagli. Basta una riga nella prova.

## Cosa non ho verificato
- Non ho lanciato il banco intero, cioè tutte le 583 suite. Ho lanciato le 31 suite che toccano gli stessi file, nel banco vero, 3 volte, più 3 giri di disturbo con strace.
- Non ho misurato quanto spesso il difetto m1 disturba davvero una sessione viva. Ho misurato solo che la scrittura avviene, e ho ragionato sulle conseguenze leggendo `collaudo.mjs`.
- Ho provato tutto su Linux con Node 22.23.5, mai su macOS.

---

**Dettagli tecnici**

Copia: `/home/user/ad-mycity/.claude/worktrees/agent-aab9e8533d8cedea3`, staccata su `79cd3b47b`. Script del collaudo accanto a questo referto, prefisso `2026-12-12-collaudo-guardia-scritture-`. Si lanciano dalla radice della copia.

### Verdetto: REGGE — 0 gravi, 6 minori

### Legge 1 — variante scomoda: la guardia può non vedere una scrittura vera?

**Come scrivono davvero i quattro programmi.**
Tutti e quattro scrivono con `writeFileSync` su un percorso assoluto.
I punti: intento-turno.mjs riga 190, cancello-stop.mjs riga 936, memoria-guardia.mjs riga 182.
Nessuno usa stream, `fs/promises`, `open` asincrono o figli `node`. Lanciano solo `git`.
La guardia intercetta proprio `writeFileSync`.

**Le quattro righe tolte, una alla volta** (`node consegne/audit/…-mutanti.mjs <file> <cerca> <sostituisci>`):
```
intento-turno      → ✗ «dentro un capo l'intento del turno ha provato a scrivere i file della madre»
cancello-stop      → ✗ «il controllo di fine lavoro non deve fermare il capo: 🛑 CANCELLO DELLO STOP…»
memoria --chiudi   → ✗ «ha provato ad archiviare: ⚪ sessione non archiviata … è il freno»
memoria --consegna → ✗ «il capo ha provato a riscrivere la consegna della madre»
```
Il cancello di stop in un albero pulito, col difetto già committato, simulato con una copia ignorata da git (`…-cancello-mutato.mjs`):
```
uscita 0 | stdout: "⚪ non so cosa è tuo: …STATO.md…"      ← lo prende l'assert «e non gli chiede niente»
tentativi: [ 'writeFileSync …/cervello/_tmp_stop-ancora.json' ]   ← e lo prende anche la guardia
ancora vera creata? false
```

**I modi di scrivere, sotto la guardia vera** (`node consegne/audit/…-varianti.mjs`, 17 varianti):
```
VISTO     | file vero intatto | writeFileSync assoluto / relativo / con ..
VISTO     | file vero intatto | scriviJsonAtomico (casa), fs/promises writeFile, fs.promises.writeFile, require('fs')
VISTO     | file vero intatto | openSync+writeSync, figlio node che eredita l'ambiente
VISTO     | uscita 1          | cpSync (la guardia lo vede ma il programma cade)
NON VISTO | file vero SCRITTO | fs/promises open + handle.writeFile, createWriteStream, fs.open callback
NON VISTO | file vero SCRITTO | fs/promises copyFile, figlio node con env ripulito, figlio shell, collegamento simbolico
temporanei lasciati da scriviJsonAtomico: [ '._tmp_collaudo-bersaglio.json.<pid>.tmp' ]
```
Se un programma passasse da una strada non vista, il controllo «fuori da un capo» di intento e consegna diventerebbe rosso. Niente verde finto. Vedi m2.

**Percorso con un collegamento simbolico e TMPDIR con uno spazio:** suite 54 su 54, nessun file della madre creato.

### Legge 2 — il verde ha guardato qualcosa?
Ho rotto la guardia stessa, modificando il file di prova:
```
M1 guardia con errore di sintassi   → uscita 1, 3 rosse («file:///tmp/guardia-scritture-…/guardia.mjs:39»)
M2 guardia senza syncBuiltinESMExports → uscita 1, 3 rosse («fuori da un capo l'intento si scrive: la prova sa diventare rossa ()»)
```
Una guardia che non si carica, o che si carica ma non intercetta, rende rossa la prova: non resta verde senza aver guardato. In M2 i file veri vengono scritti davvero, ma solo in uno stato già rosso.
`NODE_OPTIONS` era già impostato (`--use-openssl-ca --max-old-space-size=8192`) e la guardia si è accodata. Il banco passa `--import hook-ts` sulla riga di comando, non in `NODE_OPTIONS`.

### Legge 3 — nasce rotto? Parallelo, file veri, pulizia
- **Da sola:** `node cervello/test/i-senior-chiamano-i-colleghi.test.mjs` → `# pass 54 # fail 0`.
- **Sotto strace, tutta la suite e tutti i figli:** zero `open` in scrittura, `rename`, `unlink` o `truncate` sui quattro file della madre. L'unica scrittura nel repo è il temporaneo `_tmp_colleghi-finestra-<pid>.mjs`, che c'era già prima di questo pezzo.
- **Banco vero, 31 suite che toccano gli stessi file, 3 volte:** `ok … i-senior-chiamano-i-colleghi.test.mjs 54/0` tutte e 3. Rossa ogni volta `due-case.test.mjs` (34/2), ma è rossa anche da sola e il commit non la tocca: fuori perimetro.
- **Disturbo** (`bash consegne/audit/…-disturbo.sh`: 3 giri × 3 copie sotto strace, più 5 suite vicine, più uno scrittore ogni 10 ms): le tre prove del blocco sono verdi 9 su 9. Scritture vere sui file della madre: 0 in tutte le 9 copie. Un rosso su 9 in una prova FUORI dal blocco («dal vero: il lanciatore fermato…», ENOENT sul file pid): strace la rallenta, non è questo pezzo.
- **Ricalcolo delle misure del commit:** vecchia versione con lo scrittore a 10 ms → `# fail 2` due volte su due. Nuova → `# fail 0` due volte su due.
- **Pulizia:** dopo un'uscita normale nessuna `/tmp/guardia-scritture-*` resta. Dopo un SIGTERM sì, vedi m5.

### Legge 4 — le 9 mutazioni
`node cervello/non-vacuita.mjs --difetti AR-1516` → `✅ tutte e 9 le mutazioni rendono rosso il loro test.` Tempo: 55 s.

### I minori, che non bloccano
- **m1 — Il registro del ricontrollo non è tra i vietati.**
  Il cancello di stop scrive anche `cervello/_tmp_collaudo.json`. Quel file non è nella lista dei vietati. Con la mutazione nuova del cancello di stop, quindi in `non-vacuita`, il cancello rotto lo scrive davvero nella copia viva. `non-vacuita` muta sul posto, e il cancello del lotto lo lancia sui difetti del lotto. Misurato: `giro 4 → 5`, poi `{"esito":"chiesto","giro":1,…}` su un registro che prima non c'era. La mutazione vecchia di `dentro-un-capo` non ci arriva, perché la prova cade prima sull'intento. Quindi è nuova con questo commit. Effetto, letto in `collaudo.mjs`: alla sessione madre si chiede un ricontrollo in più, mai uno in meno. Cura in una riga: aggiungere `"cervello/_tmp_collaudo.json"` a `vietati` nella prima prova.
- **m2 — La guardia ha dei buchi.** L'elenco è nella tabella delle 17 varianti, alla legge 1. Il cancello di stop, in più, non ha un controllo «fuori da un capo» che provi che la guardia vede la sua ancora.
- **m3 — Due effetti collaterali della guardia.** Sotto la guardia, `scriviJsonAtomico` lascia `.<nome>.<pid>.tmp` accanto al file. Quel nome non è ignorato da git. E `cpSync` fa cadere il programma. Oggi nessuno dei quattro passa di lì per i file vietati.
- **m4 — Nella prova `--chiudi`, un controllo che non può fallire.** La prova vieta il battito e pretende zero tentativi, ma `--chiudi` non scrive mai il battito. Il dente vero è l'uscita 2 data dal freno della sola lettura. Il file che si scrive davvero quando si archivia, `sorvegliante-storico.json`, non è vietato. La nota del difetto dice «almeno un tentativo fuori», ma per `--chiudi` è un'uscita 2, e per il cancello di stop il controllo «fuori» non c'è.
- **m5 — La cartella temporanea si toglie solo su `exit`.** Con un SIGTERM resta `/tmp/guardia-scritture-*`: l'ho verificato e poi tolta a mano. Nel banco non pesa, perché `TMPDIR` è la sabbiera del banco. È lo stesso schema della `sabbiera` della suite: in `/tmp` restano 11 `colleghi-*` dell'11/12.
- **m6 — Il «perché conta» della mutazione del cancello di stop non dice il vero motivo.** Dice che la guardia vede il tentativo. In `non-vacuita`, però, il rosso arriva prima dal blocco 🛑: il file mutato sporca l'albero. La guardia lo vede comunque (vedi legge 1).

Fuori perimetro: `due-case.test.mjs` è rossa 2 volte su 36 anche da sola, sui passi del cancello confrontati con origin/main.
