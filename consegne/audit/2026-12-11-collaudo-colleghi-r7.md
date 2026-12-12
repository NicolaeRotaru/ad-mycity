---
data: 2026-12-11 21:40
collaudo: settimo giro, lente A («sa diventare rosso davvero?»)
pezzo: cervello/colleghi.mjs al commit 8615f448b (ramo claude/stoic-rubin-jm68m3)
verdetto: BOCCIATO
---

# Collaudo dei senior che chiamano i colleghi, settimo giro: BOCCIATO

**In due righe.** Bocciato per due difetti gravi del lettore: sveglia colleghi che il senior ha detto di non chiamare, e nasconde una richiesta vera dietro una citazione.
Il freno regge sulle forme nuove di questo giro: restano solo difetti minori.

## In parole semplici

Il lettore delle richieste è il pezzo che legge la chiusura di un senior e decide chi svegliare.
I testi del sesto giro adesso escono giusti, tutti e sei.
Restano però due difetti gravi, che capitano scrivendo in modo normale.
Primo: un senior scrive «non serve nessuno, ho già sentito:» e sotto mette l'elenco dei colleghi già sentiti, e il lettore li sveglia tutti.
Secondo: se un collega è citato nella prima richiesta e poi chiesto davvero più sotto, la richiesta vera sparisce.
Al suo posto resta solo un avviso sulla citazione, che invita a lasciarlo perdere.
Il freno regge su tutte le forme nuove di questo giro, ma lascia passare la forma fra virgolette della correzione appena fatta.

## Cosa cambia per te

Così com'è, il lettore può svegliare un senior a cui nessuno ha chiesto niente.
In un caso esce perfino con codice 0 e nessun avviso: la macchina segnala zero problemi.
Questo è il settimo giro sullo stesso pezzo.
La skill del collaudo dice che dopo il terzo rosso non si parte con un altro giro: decidi tu fra semplificare, restringere o continuare.

## Cosa devi fare

Scegliere una delle tre strade. La mia raccomandazione è **restringere**.
Si leggono solo le righe «🤝 CHIEDO A: @collega · cosa · dove», una per collega, come dice già il modello dei senior.
Ogni @collega scritto sotto quelle righe diventa un avviso, su ogni sua riga, e non sveglia mai nessuno.
Costa un giro in più all'AD quando un senior scrive l'elenco sotto la riga.
In cambio, il lettore non sveglia mai la persona sbagliata, e la richiesta vera non sparisce mai senza avviso.
Il difetto 2 si ripara comunque in una riga, qualunque strada scegli: l'avviso va dato riga per riga, non nome per nome.
L'ho provato nel worktree e poi tolto: i due casi del difetto 2 diventano verdi, la suite resta a 50 casi su 50.

## Cosa non ho verificato

- Il posto del capo, lo zombie, l'orfano, i segnali e i controlli di sessione (punto 3 del mandato). Non li ho ricollaudati: le loro 12 prove della suite sono verdi, niente di più.
- La prova dal vivo con Claude Code (un capo vero che chiama i colleghi): costa soldi, non l'ho lanciata.
- Quanto spesso un senior vero scrive «non serve nessuno, ho già sentito:». È un giudizio sulla scrittura normale, non un conteggio sulle risposte vere.

**Dettagli tecnici**

### I due gravi, col testo esatto (lanciati con `estraiRichieste`, `da: "ai-video"`, parco vero di 201 senior, tetto 8)

**Grave 1: una sveglia che il senior non voleva.** Il lettore ignora la negazione e i titoletti «Già consultati». Dichiara un prezzo, «"Già consultati: - @finanza · margine ok" dà un avviso in più», che è falso fuori dalla variante che la suite mette in scena (scorciatoia 6).

G1a:
```
🤝 CHIEDO A: non serve nessuno, ho già sentito:
- @finanza · margine ok al 32%
- @legale-privacy · claim approvato ieri
🙋 SERVE DA NICOLA: niente
```
→ `valide: [finanza, legale-privacy]` · `scartate: ["🤝 CHIEDO A: non serve nessuno, ho già sentito:" → "manca il collega nella forma @nome"]`. Il controllo `nessuno()` riconosce la parola solo in testa alla riga: «non serve nessuno» e «per ora nessuno» non contano.

G1b (identico al caso della suite `consultati`, con «- » davanti al titoletto):
```
🤝 CHIEDO A: @designer · copertina 1080x1350 · creativi/copertina.png

- Già consultati (non serve richiamarli):
  - @finanza · margine ok al 32%

🙋 SERVE DA NICOLA: niente
```
→ `valide: [designer, finanza]` · `scartate: []` · `node cervello/colleghi.mjs estrai --da ai-video` esce **0**. Il motivo: il titoletto è una voce d'elenco, e la regola «prosa dopo la riga vuota chiude» esenta le voci (`!richiesta`).

Stessa famiglia, ancora vivi:
- G1c è il minore del sesto giro, mai chiuso: «Già consultati, non serve richiamarli:» senza riga vuota, seguito da «- @finanza · margine ok al 32%». Il risultato è quello di G1b: finanza svegliato, nessun avviso.
- G1d: «🤝 CHIEDO A: per ora nessuno» seguito da «   @finanza · per conoscenza: il margine regge al 32%». Esce `valide: [finanza]`.

**Grave 2: la richiesta vera sparisce.** È il testo del grave 2 del sesto giro, con @finanza citato anche nella prima richiesta:
```
🤝 CHIEDO A: @designer · copertina coi prezzi che mi ha passato @finanza · creativi/copertina.png

Se avanza tempo:
- @finanza · ricontrolla il margine dopo lo sconto · consegne/finanza/margine.md
🙋 SERVE DA NICOLA: niente
```
→ `valide: [designer]` · `scartate: ["🤝 CHIEDO A: @designer · copertina coi prezzi … @finanza · …" → "@finanza è nominato nella richiesta ma non in una forma che so leggere: … se è solo citato, questo avviso si ignora"]`.
La riga «- @finanza · ricontrolla il margine…» non compare da nessuna parte.
G2b fa lo stesso con «⏳ entro venerdì» al margine in mezzo all'elenco numerato.
La causa sta nella rete «oltre la zona». La funzione `avvisa()` salta ogni nome già in `visti` o in `toccati`. Così deduplica per nome.
Il commento dichiara invece «ogni riga che COMINCIA con @collega è un avviso», cioè un avviso per ogni riga.
La riparazione minima: nel giro ② l'avviso si dà per riga, e si salta solo chi è già fra le `valide`.
Provata e tolta, al posto della chiamata ad `avvisa` nel giro ②:
```
if (n && parco.has(n) && n !== da && !valide.some((v) => v.senior === n)) scartate.push({ riga, motivo })
```
G2a e G2b passano, la suite resta verde.

### Il verde ha guardato qualcosa? Il fuzz, rifatto

Su 3000 testi scritti a caso, oggi il fuzz conta 615 colleghi svegliati e 911 testi tagliati. Il controllo chiede più di 300 sveglie e più di 300 tagli: passa, ma vale a metà.
- `tagli` conta solo quante volte il generatore ha scritto una fine dichiarata. Non dipende dal codice: nessuna mutazione del lettore lo può abbassare.
- La regola ⑤ usa `chiude()`. Questa copia una per una le cinque espressioni di `chiudeLaZona`: è la scorciatoia «risposta attesa calcolata col codice sotto esame». Se il codice non chiude su un titoletto, il fuzz è d'accordo. Ho rifatto il generatore con lo stesso seme: su 3000 testi, 128 contengono «Già consultati:», e in **0** il lettore sveglia qualcuno sotto quella riga. Il fuzz non ha mai visto la variante del grave 1.
- La regola ① conta la copertura per nome, non per riga. Basta che il nome compaia in uno scarto qualunque, quindi il grave 2 per costruzione non lo può vedere.
- La regola ③ copia `RICHIESTA`. La regola ④ copia `nessuno()`, ma senza «niente».
- La regola ① guarda solo i nomi col @. Gli avvisi per il nome senza @ (③) non hanno nessuna regola nel fuzz.

### Minori, ognuno col comando che lo uccide

Tutti in `consegne/audit/2026-12-11-collaudo-colleghi-r7-uccidi.mjs`: `node consegne/audit/2026-12-11-collaudo-colleghi-r7-uccidi.mjs` esce 1, con 22 rossi su 22 sul codice di oggi.

Lettore:
- m1: sotto una riga piena, «- finanza: controlla il margine · consegne/finanza/m.md» al livello dell'elenco è un silenzio, non un avviso. Il buco dichiarato parla solo dei «dettagli di una voce»: il vero è più largo.
- m2: sotto un «CHIEDO A:» vuoto, «- finanza → controlla il margine» accanto a una voce letta è un silenzio. La freccia non è fra i separatori; lo scarto «senza nessuno dopo» scatta solo se non c'è nient'altro.
- m3: dopo i «Dettagli tecnici», «- per lo sconto serve anche @finanza · controlla il margine · …» è un silenzio, perché fuori zona conta solo il @ in testa alla riga. Il mandato chiedeva proprio questa variante.
- m4: la sotto-voce «  - @copywriter-campagne · ha già scritto il titolo, riusalo» sotto una richiesta sveglia copywriter-campagne. La sveglia è coerente con «a ogni rientro», ma è una nota.
- Due prove mancano nella suite: le mutazioni R2 e R3 qui sotto restano verdi.

Freno: 17 forme su 48 provate passano, e 0 falsi rifiuti su 14 forme normali.
- Passa la gemella tra virgolette della forma corretta in questo giro, il nome del comando chiesto alla shell.
  I due comandi che passano:
  ```
  "$(which claude)" -p x
  "$(command -v claude)" --agent tech -p x
  ```
- `watch -n 60 'claude -p x'` passa: watch passa sempre il comando a `sh -c`.
- Passano anche `watch --interval 60 …`, `ionice -c 3 …` (la forma del manuale, con lo spazio), `tmux new -d "claude -p x"`, `su -c "claude -p x"`, `screen -dm …`, `flock /tmp/l …`, `bunx`, `pnpm dlx` e `npm exec @anthropic-ai/claude-code`, e `\claude -p x`.
- Ognuna richiede che il capo aggiri apposta un «no» del freno: per la legge del collaudo è un minore, come al sesto giro.

### Le mutazioni

Le ho fatte nel worktree, una alla volta, rimettendo il file com'era dopo ognuna. Lo script è `consegne/audit/2026-12-11-collaudo-colleghi-r7-muta.py`.

Su 15 mutazioni, 13 rendono rossa la suite e 2 restano verdi. Sono diverse dalle 22 del costruttore.

| # | Mutazione | Suite |
|---|---|---|
| R1 | `chiudeLaZona` senza il controllo del margine | rossa (2 casi) |
| R2 | «niente» non vale più come «nessuno» | **verde**: allora «🤝 CHIEDO A: niente» seguito da «   @scrittore · per conoscenza…» sveglia scrittore |
| R3 | la virgola non separa più due richieste sulla stessa riga | **verde**: «@lettore · grafica, @scrittore · testo» non sveglia più scrittore e nessuna prova se ne accorge |
| R4 | la riga citata con «>» non è più scartata | rossa |
| R5 | la prosa dopo la riga vuota chiude anche senza colleghi | rossa |
| R6 | «@collega» da solo, senza cosa serve, sveglia | rossa (2) |
| R7 | tetto `>=` diventa `>` | rossa |
| R8 | rete oltre la zona solo sulle righe già col «·» | rossa (3) |
| R9 | avviso del nome senza @ solo se nessuno è stato letto | rossa (2) |
| R10 | il 🤝 da solo non apre più la zona | rossa (2) |
| F1 | freno: `sudo -u utente` non riconosciuto | rossa |
| F2 | freno: `case … )` non è più posizione di comando | rossa |
| F3 | freno: `timeout -k N` non riconosciuto | rossa |
| F4 | freno: `Math.min` diventa `Math.max` sul tetto | rossa (2) |
| F5 | freno: `$( )` fra doppie virgolette non è più codice | rossa |

### Montato ed eseguito

- La suite `node cervello/test/i-senior-chiamano-i-colleghi.test.mjs` passa 50 casi su 50, in 13 secondi.
- I testi del sesto giro (grave1-chiocciola, grave1-etichette, grave1-nessuno, grave2-silenzio e le sei prove di uccidi.mjs) escono tutti giusti.
- Il cancello `node cervello/cancello-lotto.mjs --veloce` esce 1, in 7 minuti e 52 secondi. I rossi sono quattro.
  - Tre c'erano già, come dice il mandato. Il primo è `le porte gemelle`: l'esenzione di round2-applica.mjs è scaduta il 10/12.
  - Gli altri due stanno dentro `test del cervello`: `porte-n8n-dell-ufficio`, a cui manca `pannello/node_modules/next`, e `il-numero-di-una-card-archiviata-resta-speso`.
  - Il quarto è nato qui: `la radiografia del perimetro toccato` dice «1 file riguardato prima dell'ultima modifica: cervello/colleghi.mjs». Sul commit padre 7ea20961a la stessa sonda è verde («210 file riguardati dopo l'ultima modifica»).
  - È un rosso di procedura, non di codice: manca il passo «Radiografia in corsa: riguardati…» che il costruttore fa dopo ogni commit sui colleghi. Si chiude con `node cervello/radiografia-in-corsa.mjs registra --dimensione rischio-sicurezza-se --toccati --trovati <n>`.
  - `prove non vacue (mutazioni del lotto)` è verde.
- Una nota senza voto: con gli a-capo di Windows (CRLF), ogni riga «CHIEDO A: @x · …» piena diventa uno scarto «forma che non so leggere», perché `(.*)$` non attraversa il `\r`. Non è un silenzio, e le risposte dei senior arrivano con a-capo Unix.

FATTO: referto in consegne/audit/2026-12-11-collaudo-colleghi-r7.md, con prove che lo uccidono e mutazioni accanto.
KPI: sveglie sbagliate e richieste perse del lettore. Oggi ne escono 6 su 6 testi gravi; dopo la riparazione devono essere 0.
IMPARATO: un fuzz che copia le regole del codice non vede il titoletto che non chiude. Se poi conta la copertura per nome, non vede neanche la richiesta coperta da una citazione.
ACCODATO: nessuna.
TROVATO: niente oltre al referto.
CHIEDO A: nessuno.
SERVE DA NICOLA: la scelta fra semplificare, restringere o continuare, perché questo è il settimo rosso sullo stesso pezzo. Raccomando di restringere.
