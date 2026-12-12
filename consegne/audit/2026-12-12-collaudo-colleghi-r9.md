---
data: 2026-12-12 00:50
collaudo: nono giro, lente A («sa diventare rosso davvero?»), ricollaudo dopo la bocciatura dell'ottavo
pezzo: cervello/colleghi.mjs al commit a1a9ee6cf (ramo claude/stoic-rubin-jm68m3)
verdetto: BOCCIATO
---

# Collaudo dei senior che chiamano i colleghi, nono giro: BOCCIATO

**In due righe.** Il crollo dell'ottavo giro è chiuso: su 40.000 righe «CHIEDO A» con la @ scritta male, il lettore non crolla mai e non perde la richiesta giusta.
Boccio per un grave nuovo, nato dalla riparazione 4: una @ che non è un collega dentro il lavoro chiesto («passalo a @ad · …») tronca l'incarico e la consegna, e nessuno viene avvisato.
C'è un secondo grave, ereditato: la prova instabile dell'ottavo giro non è guarita. Ne ho trovato la causa, ed è nel codice.

## In parole semplici

Il lettore è il pezzo che legge la chiusura di un senior e decide quali colleghi svegliare, con quale incarico.
L'ottavo giro l'aveva bocciato perché una @ scritta male, come `@<finanza>`, lo faceva crollare.
Quel difetto è riparato: ho riprovato tutte le forme storte, più altre 40.000 generate a caso, senza un solo crollo.

Per ripararlo, il costruttore ha anche insegnato al lettore dove finisce il lavoro del primo collega, quando sulla stessa riga comincia la richiesta di un altro.
Quella regola taglia troppo: taglia su qualunque «@parola ·», anche quando la parola non è un collega.
Esempio: un senior scrive `🤝 CHIEDO A: @finanza · ricontrolla il margine del bundle e passalo a @ad · consegne/finanza/bundle.md`.
@finanza si sveglia con l'incarico «ricontrolla il margine del bundle e passalo a», cioè a metà.
La consegna sparisce: invece di scrivere il file, risponde in chat. Nessun avviso, quindi l'AD non può accorgersene.
Succede lo stesso col profilo Instagram di un negozio, per esempio «reel per il profilo @mycity054 · …».
E succede con un reparto scritto corto: «fallo vedere a @legale · …».
L'ottavo giro, sugli stessi testi, consegnava l'incarico intero.

Il secondo grave riguarda una prova, non il lettore.
La prova del «lanciatore fermato» controlla che, se si ferma il programma che ha fatto partire un capo, si fermi anche il capo.
Sotto carico è caduta una volta su 75 passate. La causa: il programma scrive sul posto il nome del capo prima di imparare come reagire a un «fermati».
Se il «fermati» arriva proprio in quell'attimo, il programma muore senza liberare il posto e il capo resta acceso da solo.

## Cosa cambia per te

Così com'è, un collega può partire con mezzo incarico e consegnare nel posto sbagliato, senza che nessuno lo veda.
`@ad` è la @ più scritta della casa: 530 volte nei file del vault, delle consegne e dei quaderni. Ci sono anche i profili Instagram dei negozi.
La prova instabile, invece, ogni tanto ferma a caso il cancello di tutti, anche di chi non ha toccato niente qui.
Le riparazioni sono quattro righe in tutto: due cambiate e due spostate. Le ho provate nella mia copia e poi tolte: la suite resta verde, 51 casi su 51, e gli 8 casi gravi dello script escono giusti.

## Cosa devi fare

Niente di nuovo da decidere.
Serve un giro corto del costruttore: le quattro righe, e una prova che guardi l'incarico e la consegna, non solo il nome di chi si sveglia.
Poi un ricollaudo corto, solo su questi due punti, con la sola lente A.

## Cosa non ho verificato

- Quanto spesso un senior vero scrive una @ non-collega in fondo al «cosa serve». Nel repo ci sono zero risposte vere col formato nuovo, quindi non c'è niente da contare. So solo quante volte la casa scrive quelle @ altrove.
- Quanto spesso la prova instabile cade dentro il cancello vero. Nella mia passata del cancello era verde. La misura che ho è 1 caduta su 75 passate sotto carico, più forte di quello del cancello.
- La prova dal vivo con un capo vero che chiama i colleghi: costa soldi, non l'ho lanciata.
- Lo zombie, l'orfano e i controlli di sessione: non toccati da questo giro. Li ho visti solo nelle loro prove della suite.

**Dettagli tecnici**

Tutte le letture: `estraiRichieste(testo, { da: "ai-video", parco: 201 senior veri, tetto: 8 })`, codice di a1a9ee6cf.
Lo script che uccide: `W=<worktree> node consegne/audit/2026-12-12-collaudo-colleghi-r9-uccidi.mjs`. Esce 1, con 17 rossi su 17 sul codice di oggi: 8 per i due gravi, 9 per i minori.
Con le quattro righe di riparazione applicate restano rossi solo i 9 minori.

### Il grave dell'ottavo giro, rilanciato: chiuso

- Lo script dell'ottavo giro (`…-r8-uccidi.mjs`): 14 verdi su 14, compresi i 5 casi del crollo e i 9 minori di allora.
- La misura ① dell'ottavo giro: 0 crolli su 5000. La matrice ②: 0 sveglie non volute su 70 righe storte, 50 avvisi, 20 silenzi. I 20 silenzi sono tutti nel buco dichiarato: fuori dalla chiusura, «serve anche @finanza per …» e il nome senza @ con i due punti, il trattino corto o la freccia.
- Il mio fuzz (`…-r9-fuzz-crollo.mjs`): 40.000 testi. Ognuno ha una riga «CHIEDO A» storpiata a caso, sopra o sotto una richiesta giusta, più una riga sotto. I pezzi: `@ @@ < > [ ] ( ) \` _ * · — « » { } " '`, lo spazio invisibile, `~~~`, i tre apici, nomi interi, mozzi e maiuscoli. Risultato: 0 crolli, 0 richieste giuste perse senza avviso.
- Dalla riga di comando, `estrai --da ai-video -` con `@<finanza>`, con la `@` da sola e con `(@ · x)` dà tre scarti col motivo. @designer è letto. Nessun «Cannot read properties».
- La @ storpiata sotto la riga e dopo i «Dettagli tecnici» ha sempre un avviso: `- @ finanza · …`, `- @<finanza> · …`, `@[finanza]: …`, `` serve anche @`finanza` · …``, `- @**finanza** · …`.
- Un solo silenzio: `- @«finanza» · margine` dopo i «Dettagli tecnici», con le virgolette caporali. È il minore m4.

### Grave 1: il taglio del lavoro tronca l'incarico in silenzio (nato in a685a033d, riparazione 4)

Testo:
```
🤝 CHIEDO A: @finanza · ricontrolla il margine del bundle e passalo a @ad · consegne/finanza/bundle.md
🙋 SERVE DA NICOLA: niente
```
Esce: `valide: [{ senior: "finanza", cosa: "ricontrolla il margine del bundle e passalo a", consegna: "" }]`, `scartate: []`.
Il collega riceve `DOVE CONSEGNARLO: rispondi qui, l'AD lo riporta al collega`.
Sul commit dell'ottavo giro (2025d1e55) lo stesso testo dava l'incarico intero, con `@ad` in fondo, e la consegna `consegne/finanza/bundle.md`.

Gli altri testi del grave, tutti con `scartate: []`:

Per ogni riga «CHIEDO A», sotto c'è cosa arriva al collega e cosa resta della consegna:

```
@copywriter-campagne · didascalia per il post di @panequotidiano · consegne/post.md
   arriva «didascalia per il post di», consegna vuota
@content-social · reel per il profilo @mycity054 · creativi/reel-sabato.mp4
   arriva «reel per il profilo», consegna vuota
@designer — copertina per il post di @panequotidiano — creativi/copertina.png
   arriva «copertina per il post di», consegna vuota
@copywriter-campagne · testo del volantino, poi fallo vedere a @legale · consegne/volantino.md
   arriva «testo del volantino, poi fallo vedere a», consegna vuota
```

La causa sta in `unAltro`, riga 302 di `cervello/colleghi.mjs`:
```js
for (const m of tutto.matchAll(FORMA)) if (m.index > 0) { fine = Math.min(fine, m.index); break; }
```
`FORMA` riconosce qualunque «@parola ·» o «@parola —», e il taglio non guarda se la parola è un senior.
Gli avvisi invece lo guardano: `veri` filtra sul parco. Così il taglio avviene e l'avviso no.
Perché è grave e non minore: non serve malafede. Il senior riempie il modello come va riempito.
La @ in fondo al «cosa serve» è il modo in cui la casa scrive l'AD e i profili. Il conto, sui file .md di vault, consegne, quaderni e creativi:
- `@ad` compare 530 volte, `@legale` 24, `@growth` 14, `@content` 12. Nessuno di questi è un senior.
- `@mycity054`, un profilo Instagram, compare 8 volte, e fa scattare il taglio.
- I profili col punto o col trattino basso non lo fanno scattare. Nei file della casa `@mycity.piacenza` compare 81 volte, `@raquel_cafe23` 4 volte e `@cicalia_shop` 3 volte.

**La seconda faccia, con un avviso che parla d'altro.** Il taglio sul nome senza @ dopo una virgola (riga 306) guarda il parco.
Ma molti senior si chiamano come una parola comune: `prenotazioni`, `vendite`, `marketing`, `supporto`, `finanza`.
- `🤝 CHIEDO A: @copywriter-campagne · testo della pagina con orari, prezzi, prenotazioni · consegne/pagina.md` sveglia il copywriter con «testo della pagina con orari, prezzi» e la consegna vuota.
- L'unico avviso dice «@prenotazioni sta sulla riga di @copywriter-campagne e non lo sveglio». Chi lo legge pensa «giusto, non l'ho chiesto» e non vede che l'incarico è stato troncato.
- Lo stesso con `@designer · banner per la home: sconti, novità, vendite · creativi/banner.png`.

**Perché la suite non l'ha visto.** Il fuzz controlla solo il nome di chi si sveglia, mai `cosa` e `consegna`. Le prove scritte a mano sulla riparazione 4 (righe 696-704 della suite) usano solo nomi di senior veri.

**La riparazione, provata nella copia e tolta:**
```js
for (const m of tutto.matchAll(FORMA)) if (m.index > 0 && veri([m[1]]).length) { fine = Math.min(fine, m.index); break; }
// …
if (n && parco.has(n) && n !== da) { senzaAt.push(n); if (m[0].startsWith(";")) fine = Math.min(fine, m.index); }
```
Con queste due righe:
- la suite passa 51 casi su 51, e il fuzz da solo è verde.
- I 7 casi del grave 1 dello script diventano verdi.
- Dopo la virgola il nome di un senior resta un avviso, ma il lavoro arriva intero.
Con la sola prima riga (la mutazione FIX) si chiude la prima faccia, e restano rossi i due casi della seconda.

### Grave 2: la prova del lanciatore fermato è ancora instabile, e la causa è nel codice (ereditato)

È la caduta «instabile» che l'ottavo giro non era riuscito a riprodurre, e che la riparazione 8 dava per sistemata.

Cosa ho visto:
- Sotto carico la suite è caduta 1 volta su 75 passate. Le passate: 15 con tre suite sulla stessa copia, 30 su tre copie diverse con 4 processi che occupano la CPU, 30 con 10.
- Il caso caduto: «dal vero: il lanciatore fermato ferma anche il capo e libera il posto», col messaggio «il lanciatore fermato libera il posto». Quella passata ha impiegato 16 secondi invece di 6: la prova ha aspettato i suoi 10 secondi e il posto non si è mai liberato.

La causa, in `corriCapoAlPosto` di `cervello/colleghi.mjs`:
- riga 634, `segnaIlCapoSulPosto(posto, p.pid)`, scrive il capo sul posto;
- riga 637, `process.once(s, fermaAnche)`, monta i gestori di SIGINT, SIGTERM e SIGHUP, tre righe dopo.
- La prova manda SIGTERM appena vede il capo sul posto. Se il sistema sospende il lanciatore fra le due righe, il SIGTERM arriva senza gestore: il processo muore col comportamento di default. Il posto resta occupato e il capo orfano continua a girare.

La prova che è questa la causa:
- Ho allargato la finestra di 500 ms con una pausa subito dopo la riga 634, nella copia: la suite cade 3 volte su 3, con lo stesso messaggio.
- Con i gestori spostati prima della riga 634, e la stessa pausa, passa 3 volte su 3.
- Nello script che uccide è il caso G2, che fa la stessa cosa su una copia temporanea del modulo e la toglie alla fine.

Perché lo conto grave: il mandato chiede che la suite resti verde sotto carico, e non resta. È anche la stessa prova che può fermare a caso il cancello di tutti.
Nella vita vera il danno è piccolo: il capo orfano tiene il posto finché lavora, come dopo un SIGKILL, e il posto poi si riprende.
La riparazione è spostare due righe: montare i gestori subito dopo `spawn`, prima di `segnaIlCapoSulPosto`.

### Minori, ognuno col comando che lo uccide

Tutti nello script che uccide, tranne m6, che si rifà con lo script del carico.

Lettore:
- m1: una riga che comincia e finisce con tre apici (` ```node cervello/x.mjs``` `) apre un blocco di codice che non si chiude più. La richiesta vera sotto diventa l'avviso «è dentro un blocco di codice»: non è un silenzio, ma il collega non parte. Per le regole del markdown (CommonMark) quella riga non apre un blocco.
- m2: in un blocco a quattro apici con dentro un esempio a tre apici, l'esempio sveglia @designer. Raro.
- m3: un secondo collega col nome sbagliato sulla stessa riga sparisce in silenzio. In `… · consegne/v.md, @legale · rivedi i claim · consegne/legale/v.md`, `@legale` non è un senior: non ha avviso e non arriva a nessuno. C'era già all'ottavo giro, e servono due errori insieme.
- m4: `- @«finanza» · margine` fuori dalla chiusura non ha avviso, perché le caporali non sono fra i segni di `DOPO_AT`. Sulla riga «CHIEDO A» la stessa forma ha il suo avviso.
- m5: `🤝 CHIEDO A: — nessuno` diventa uno scarto «manca il collega». È rumore nato con la riparazione 6: prima del trattino il pezzo è vuoto. C'era già rumore su `n/a`, `no`, `non serve`, `none`.
- m6, della prova: le tre prove «dentro un capo … della madre» scrivono file veri del repo, e alla fine li rimettono com'erano.
  - I file sono `cervello/_tmp_consegna-contesto.json`, `_tmp_sorvegliante-battito.json` e `_tmp_intento-turno.json`.
  - Due suite sulla stessa copia si pestano: 2 cadute su 15 passate. Su copie diverse, 0 su 60.
  - Nel banco nessun'altra prova scrive quei file. Ma sono gli stessi file che gli hook della sessione viva scrivono mentre si lavora.
  - Si rifà con `GIRI=5 bash consegne/audit/2026-12-12-collaudo-colleghi-r9-carico.sh <uscita> <copia> <copia> <copia>`, con la stessa copia ripetuta.
  - C'erano già all'ottavo giro.

Freno: i 6 falsi stop dell'ottavo giro sono chiusi. Su 107 comandi provati a mano, 2 sbagliati.
- f-: `flock -n /tmp/giro.lock grep -c "claude -p" cervello/giro.sh` è fermato a torto. La causa è la prima forma di flock nell'espressione, scritta qui sotto. Scambia il `-c` di grep per quello di flock.

  ```
  flock(?:\s+P+)*?\s+(?:-c|--command=?)
  ```

  - Le parole non scavalcano i quattro separatori: punto e virgola, `&`, la barra verticale e la parentesi aperta. Scavalcano però l'a-capo: se `flock -n /tmp/l.lock node x.mjs` sta su una riga e `grep -c "claude -p" log.txt` sulla riga sotto, il comando è fermato lo stesso.
  - Su 20.000 comandi innocui generati a caso (`…-r9-freno-fuzz.mjs`): 149 falsi stop in 14 forme diverse. Sono tutte flock più un `grep -c` o un `rg -c` col testo «claude …». Strumento raro più testo raro: minore.
- f+: `screen -dmS lavoro claude -p x` passa. In `POSIZIONE` l'opzione col nome si riconosce solo staccata, come in `-S lavoro`. Attaccata alle altre, come in `-dmS lavoro`, non si riconosce, ed è la forma più comune.
  - La stessa cosa fra virgolette, `screen -dmS lavoro 'claude -p x'`, invece è fermata.
  - Passa anche `screen -S lavoro -X stuff 'claude -p x\n'`.
  - Tutte e due chiedono un capo che lancia Claude da Bash invece di usare lo strumento Agent: minori, come gli f+ dell'ottavo giro.

### Il fuzz della suite: non è più una tautologia

- Gli avvisi attesi li decide il generatore, riga per riga: è la variabile `deve[k]`. Valgono anche per le righe subito sotto la riga «CHIEDO A» (`sottoA`). Nessuna espressione del lettore è copiata.
- I conti col seme 7, tutti sopra i minimi: 2217 sveglie, 1381 righe non lette, 153 secondi colleghi, 2053 righe storte, 1319 richieste fuori posto, 1008 righe sotto.
- Un lettore sbagliato apposta lo fa diventare rosso da solo. Lo fanno cadere tutte e due le mutazioni chieste: Z1, la zona che salta la prima riga, e Z2, la zona che avvisa solo la forma «@x ·».
- Il suo limite è quello che ha lasciato passare il grave 1: guarda chi si sveglia, non con quale incarico.

### Le mutazioni

Fatte su una copia separata del repo, una alla volta, col file rimesso com'era. Lo script è `consegne/audit/2026-12-12-collaudo-colleghi-r9-muta.py`. Sono diverse dalle 49 del costruttore.

| # | Mutazione | Suite | Fuzz da solo |
|---|---|---|---|
| Z1 | la zona salta la prima riga sotto «CHIEDO A» | rossa (5) | rosso |
| Z2 | sotto la riga avvisa solo la forma «@x ·» | rossa (2) | rosso |
| C1 | la virgola taglia solo davanti a «@nome» attaccato, non a «@ nome» | **verde** | verde |
| C2 | il recinto `~~~` non apre il blocco di codice | **verde** | verde |
| C3 | «nessuno» dopo il trattino lungo conta | rossa (2) | rosso |
| C4 | il nome senza @ in grassetto dopo «;» non taglia | **verde** | verde |
| C5 | «@ nome» con lo spazio non si riconosce | rossa (1) | rosso |
| C6 | `tmux send-keys` non esegue il testo | rossa (1) | verde |
| C7 | il testo di `bash -c` non si ripulisce dalle sue virgolette (falsi stop) | **verde** | verde |
| C8 | fuori dalla chiusura la @ storpiata in testa non si vede | **verde** | verde |
| C9 | «poi» resta in fondo al lavoro del primo | rossa (1) | verde |
| C10 | la riga nel blocco di codice tace invece di avvisare | rossa (1) | verde |
| FIX | il taglio «@x ·» solo se x è un senior (la riparazione) | verde, come deve | verde |

Cinque rosse su dieci mutazioni del difetto, più le due del fuzz. Le cinque verdi sono buchi della suite su comportamenti che oggi sono giusti: minori.
- C2 e C8 pesano di più. Sono due promesse scritte nel commento di `estraiRichieste`, il blocco fra `~~~` e la @ storpiata «in tutto il testo», e nessuna prova le tiene.
- C1 cambia qualcosa solo con «, @ nome» senza il punto dopo: col punto la riga è tagliata lo stesso da `FORMA`. C4: nessuna prova ha il nome senza @ in grassetto dopo «;».
- C7: nessuna prova del freno passa un `bash -c` con le virgolette dentro, per esempio `bash -c 'grep "claude -p" x'`.
- Fuori tabella, il caso G2 dello script: la finestra del lanciatore allargata di 500 ms fa cadere la suite 3 volte su 3.

### Le prove a tempo, sotto carico

Lo script è `consegne/audit/2026-12-12-collaudo-colleghi-r9-carico.sh`, sulla macchina da 4 processori.
- 5 giri, 3 suite sulla stessa copia, 4 processi che occupano la CPU: 12 verdi su 15. Due cadute sono m6, i file della madre pestati fra le copie. Una è il grave 2.
- 10 giri, 3 suite su tre copie diverse, 4 processi: 30 verdi su 30.
- 10 giri, 3 suite su tre copie diverse, 10 processi: 30 verdi su 30.
- Lo zombie e le due gare dei sei capi non sono mai caduti in 75 passate.

### Montato ed eseguito

- `node cervello/test/i-senior-chiamano-i-colleghi.test.mjs`: 51 casi su 51.
- `npm --prefix pannello ci` nel worktree, in 7 secondi. Poi `node cervello/cancello-lotto.mjs --veloce`: esce 1, in 16 minuti e 2 secondi.
  - `le porte gemelle di ogni atto`: c'era già. L'esenzione di `round2-applica.mjs` è scaduta il 10/12, solo Nicola.
  - `test del cervello`: un solo rosso, `il-numero-di-una-card-archiviata-resta-speso.test.mjs` (1 caso su 15), che c'era già. La suite dei colleghi in questa passata era verde.
  - `la radiografia del perimetro toccato`: verde. `prove non vacue (mutazioni del lotto)`: verde, in 82 secondi.
  - Nessun altro rosso.
- Il cancello è girato prima che io aggiungessi i file del referto in `consegne/audit/`.
- I 5 file che il cancello riscrive li ho rimessi com'erano: 4 sotto `MyCity-Vault/90-Memoria-AI/auto-coscienza/` e `cervello/intelligence-agenda.json`.
- Nessun server lasciato acceso: le porte 3939 e 3000 sono libere. Nessun processo mio ancora vivo.

FATTO: il referto è consegne/audit/2026-12-12-collaudo-colleghi-r9.md. Accanto ci sono lo script che uccide, le mutazioni, i tre fuzz e lo script del carico.
KPI: incarichi troncati in silenzio dal lettore. Oggi sono 5 testi su 5, quando c'è una @ non-collega in fondo al «cosa serve». Con la riparazione di due righe: 0. Prova instabile: 1 caduta su 75 passate sotto carico; con i gestori spostati, 0 anche con la finestra allargata.
IMPARATO: una regola che taglia deve guardare lo stesso elenco della regola che avvisa. Qui il taglio guardava ogni @, l'avviso solo i senior, e in mezzo è nato il silenzio.
ACCODATO: nessuna.
TROVATO: giallo · far controllare al fuzz della suite anche l'incarico e la consegna, non solo il nome di chi si sveglia: il grave 1 è passato da lì, con 0 asserzioni su `cosa` e `consegna` in 3000 testi.
CHIEDO A: nessuno.
SERVE DA NICOLA: niente di nuovo. Il costruttore mette le quattro righe e una prova sull'incarico; poi un ricollaudo corto con la lente A.
