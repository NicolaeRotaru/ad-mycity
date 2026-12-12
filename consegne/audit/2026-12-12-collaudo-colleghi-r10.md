---
data: 2026-12-12 01:35
collaudo: decimo giro, lente A («sa diventare rosso davvero?»), ricollaudo dopo la bocciatura del nono
pezzo: cervello/colleghi.mjs al commit a2f9da5c1 (ramo claude/stoic-rubin-jm68m3, genitore a1a9ee6cf)
verdetto: BOCCIATO
---

# Collaudo dei senior che chiamano i colleghi, decimo giro: BOCCIATO

**In due righe.** I due gravi del nono giro sono chiusi, e le prove della squadra ora sanno diventare rosse su tutti e due.
Boccio per un grave nuovo, nato dalla riparazione: due colleghi nominati in prosa con «e», «o», «poi» troncano l'incarico e la consegna, e l'unico avviso dice di ignorarlo.

## In parole semplici

Il lettore è il pezzo che legge la chiusura di un senior e decide quali colleghi svegliare, con quale incarico.
Il nono giro l'aveva bocciato perché una @ che non è un collega, come `@ad`, troncava l'incarico a metà.
Quel difetto è riparato: i cinque testi del nono giro arrivano interi, e la prova della squadra ora lo vede.

Per ripararlo, il costruttore ha deciso che il nome di un collega con la @ chiude il lavoro del primo quando viene dopo un separatore.
Fra i separatori ha messo anche le parole «e», «o», «poi».
Ma «@finanza e @cro» è proprio il modo in cui la casa nomina due colleghi in una frase.

Un esempio. Un senior scrive:

```
🤝 CHIEDO A: @copywriter-campagne · testo della promo da far vedere a @legale-privacy e @claim-pubblicitari entro venerdì · consegne/promo.md
```

Il copywriter si sveglia con «testo della promo da far vedere a @legale-privacy», e basta.
Si perdono «e @claim-pubblicitari entro venerdì» e la consegna: il collega risponde in chat invece di scrivere il file.
L'unico avviso dice «sono nominati ma non chiesti; se sono solo citati, questo avviso si ignora». Sono solo citati, quindi l'AD lo ignora.
Sul codice del nono giro, e su quello dell'ottavo, la stessa riga arrivava intera.

Il secondo grave del nono giro, il lanciatore che non liberava il posto se fermato in un attimo preciso, è chiuso.
Resta un attimo molto più corto, circa un millesimo di secondo a ogni lancio: lo scrivo come minore.

## Cosa cambia per te

Così com'è, ogni volta che un senior nomina due colleghi in prosa dentro l'incarico, il collega chiesto parte con mezzo incarico.
Perde la scadenza e il posto dove consegnare, e nessuno se ne accorge.
Nei file della casa, fuori dai mansionari, un collega con la @ subito dopo «e», «o», «poi» compare 65 volte in prosa, e nella forma del modello solo 2.

La riparazione è una riga, l'ho provata nella mia copia e poi tolta.
Dopo «e», «o», «poi» il nome di un collega chiude il lavoro solo se è scritto come una richiesta, cioè seguito dal punto «·».
Con quella riga le prove della squadra restano verdi, 53 su 53, e i miei 5 testi diventano giusti.
Il fatto che restino verdi in tutti e due i casi è il punto: oggi nessuna prova guarda questo difetto.

## Cosa devi fare

Niente di nuovo da decidere sul grave.
Serve un giro corto del costruttore: la riga, e una prova che metta due colleghi in prosa dentro l'incarico.
Poi un ricollaudo corto, solo su questo punto, con la sola lente A.

Una decisione invece te la porto, ma non blocca: la virgola.
Anche «@finanza, @cro e @growth» tronca l'incarico allo stesso modo, ma succede dall'ottavo giro, e due prove della squadra lo chiedono apposta.
Nei file della casa la virgola, o il punto e virgola, prima di un collega in prosa compare 152 volte.
Raccomando di trattarla come «e»: chiude il lavoro solo nella forma del modello. Costa cambiare quelle due prove.

## Cosa non ho verificato

- Quanto spesso un senior vero scrive due colleghi in prosa dentro una richiesta. Nel repo c'è una sola richiesta vera nel formato nuovo. Il numero che ho è lo stile della casa nei file: 65 volte con «e/o/poi», 152 con la virgola o il punto e virgola.
- Il cancello intero (`cancello-lotto`): non l'ho lanciato, non serve alla lente A.
- Il carico su tre copie diverse del repo: non l'ho rifatto. Ho fatto 25 passate una dopo l'altra sotto carico, e 12 in parallelo sulla stessa copia.
- Un capo vero che chiama i colleghi: costa soldi, non l'ho lanciato.
- Il Mac, dove manca la cartella `/proc`: non provato.

**Dettagli tecnici**

Tutte le letture: `estraiRichieste(testo, { da: "ai-video", parco: 201 senior veri, tetto: 8 })`.
Il codice di oggi è a2f9da5c1. Per i confronti ho messo due copie temporanee nel mio worktree, `cervello/_r10_vecchio.mjs` (a1a9ee6cf, nono) e `cervello/_r10_r8.mjs` (2025d1e55, ottavo), e le ho tolte alla fine.

Lo script che uccide: `W=<worktree> node consegne/audit/2026-12-12-collaudo-colleghi-r10-uccidi.mjs`.
Esce 1, con 5 rossi su 5 fra i casi nati oggi. Stampa a parte 3 rossi ereditati e 8 minori, che non contano nell'uscita.

### I due gravi del nono giro, rilanciati: chiusi

- Lo script del nono (`…-r9-uccidi.mjs`) sul codice di oggi: 0 rossi su 17. Dentro ci sono i 7 testi del grave 1, il caso G2 a finestra allargata, i 5 minori del lettore e i 4 del freno.
- Grave 1 del nono, la prova sa diventare rossa: le mie mutazioni L1, L2, L3, L4, L6 rifanno il taglio sbagliato in cinque forme. Sono tutte rosse, quasi sempre su due prove: il fuzz che ora guarda anche l'incarico, e la prova scritta a mano del nono collaudo.
- Grave 2 del nono, la prova sa diventare rossa: S1 (i gestori dopo la scrittura del posto, il difetto vero), S2 (dopo l'orologio), S3 (all'evento `spawn`), S4 (al giro dopo, `setImmediate`). Rosse 4 su 4, sulla prova nuova.
- Grave 2 sotto carico: 25 passate su 25 verdi, una dopo l'altra. Dieci con 4 processi che occupano la CPU, quindici con 8. La causa della caduta del nono non è più raggiungibile dalla prova: la prova aspetta il capo sul posto, e il capo sul posto ora si scrive dopo i gestori.
- Dal vero, sul codice di oggi, `…-r10-lanciatore.mjs` ①: SIGINT, SIGHUP e SIGTERM al lanciatore liberano il posto e fermano il capo, 3 su 3. Uscite 130, 143, 143.

### Il grave nuovo: due colleghi in prosa con «e», «o», «poi» troncano l'incarico (nato in a2f9da5c1)

La causa sta in `unAltro`, riga 318 di `cervello/colleghi.mjs`:
```js
if (parco.has(n) ? sep : sep && forma) { fine = m.index; … break; }
```
`sep` è vero anche dopo le parole `e|ed|poi|and|oppure|o|più|+|&` (riga 307, `SEP_PRIMA`). Per un senior basta `sep`: la forma del modello non serve.
Così «a @legale-privacy e @claim-pubblicitari entro venerdì» si taglia davanti a `@claim-pubblicitari`.
Il nome tagliato non entra in `chiesti` (ci entrano solo i nomi senza @), quindi l'avviso è quello generico: «è nominato … ma non è chiesto … se è solo citato, questo avviso si ignora».
Nel nono, davanti a una @, tagliavano solo i segni `; , · —` e la forma «@x ·». Le parole sono entrate in questo commit.

I cinque testi dello script, sul codice di oggi e su quello del nono (`…-r10-sonda.mjs`):

Per ogni riga «CHIEDO A», sotto c'è cosa arriva oggi al collega, la consegna di oggi e la consegna col codice del nono giro:

```
@copywriter-campagne · testo della promo da far vedere a @legale-privacy e @claim-pubblicitari entro venerdì · consegne/promo.md
   oggi arriva «… da far vedere a @legale-privacy», consegna vuota; nel nono la consegna era intera
@finanza · ricontrolla il margine del bundle prima che @cro e @growth-monetizzazione lo mettano in pagina · consegne/finanza/bundle.md
   oggi arriva «… prima che @cro», consegna vuota; nel nono la consegna era intera
@designer · locandina per sabato, poi @content-social la pubblica · creativi/locandina.png
   oggi arriva «locandina per sabato», consegna vuota; nel nono la consegna era intera
@legale-privacy · rivedi i claim come chiesto da @cro o @growth-monetizzazione in riunione · consegne/legale/claim.md
   oggi arriva «… come chiesto da @cro», consegna vuota; nel nono la consegna era intera
@copywriter-campagne · testo per i negozi, rivisto da @correttore-bozze e @claim-pubblicitari prima della stampa · consegne/testo-negozi.md
   oggi arriva «… rivisto da @correttore-bozze», consegna vuota; nel nono la consegna era intera
```

Il fuzz in prosa (`…-r10-fuzz-prosa.mjs`, seme 2026), 20.000 righe con due o tre colleghi in prosa, il generatore sa incarico e consegna:

| Forma | oggi | nono | con la riga di riparazione |
|---|---|---|---|
| «da far vedere a @A e @B …» | 4165 persi su 4165 | 0 | 0 |
| «come chiesto da @A o @B …» | 4297 su 4297 | 0 | 0 |
| «…, poi @A la pubblica …» | 3819 su 3819 | 0 | 0 |
| «prima che @A e @B …» | 3774 su 3774 | 0 | 0 |
| «coerente con @A, @B e @C …» (la virgola) | 3945 su 3945 | 3945 su 3945 | 3945 su 3945 |

Su oggi, tutte le 20.000 righe perse hanno solo l'avviso «è nominato ma non è chiesto».
Le 16.055 righe con «e», «o», «poi» sono nate in questo commit. Le 3945 con la virgola c'erano già nell'ottavo e nel nono.

Perché è grave e non minore:
- Non serve malafede: il senior riempie il modello come va riempito e nomina due colleghi come li nomina tutta la casa.
- Lo stile della casa (`…-r10-conta.mjs`). Nei .md di vault, consegne, quaderni e creativi, 2074 file: «e/o/poi @senior» in prosa 65 volte (55 «e», 6 «o», 4 «poi»), nella forma del modello 2. Coi 201 mansionari: 191 contro 2.
- È la stessa forma del grave del nono: incarico a metà, consegna persa, avviso che non lo dice. Il nono la nascondeva col silenzio, oggi con un avviso che invita a ignorarlo.
- Le prove della squadra restano cieche: con la riga di riparazione (mutazione FIXa) la suite resta 53 su 53, come senza. Il fuzz della suite non ha nessun «cosa» con un collega in prosa. La prova a mano ha «e @scrittore · margine», cioè solo la forma del modello.

La riparazione, provata nella copia e tolta (FIXa):
```js
if (parco.has(n) ? (/(?:[;,·]|\s[—–])\s*$/.test(tutto.slice(0, m.index)) || (sep && forma)) : sep && forma) {
```
Con questa riga: suite 53 su 53, lo script del nono 0 rossi, il fuzz da solo del nono verde, i 5 casi nati oggi verdi, il fuzz in prosa 0 persi su 16.055.
Il costruttore deve anche aggiungere una prova che diventi rossa: i 5 testi della tabella, o nel fuzz un «cosa» come «fallo vedere a @lettore e @scrittore entro venerdì».

**La virgola, ereditata.** La regola «, @senior» chiude il lavoro dall'ottavo giro, e due prove la chiedono: «copertina, @scrittore il margine» deve dare «copertina».
L'ho provata anche così, la virgola solo nella forma del modello (FIX-b): fuzz in prosa 0 persi su 20.000, ma cadono quelle due prove, 51 su 53.
Il conto si allarga coi mansionari: dai 152 casi dei file della casa si sale a 266. Nella forma del modello: 0, e 1 coi mansionari.
Non la conto nel verdetto: non è nata qui ed è una scelta che le prove tengono. È la decisione che porto a Nicola.

### Minori, ognuno col comando che lo fa vedere

Lettore:
- m7, rumore: `🤝 CHIEDO A: nulla`, `n.a.`, `nope` danno l'avviso «manca il collega». 3 forme su 6 provate. Non è un silenzio. Nello script che uccide.
- m8, avviso che parla d'altro: `@designer · copertina per @panequotidiano e @mycity054 · creativi/c.png` dà «copertina per @panequotidiano» e la consegna vuota. L'avviso dice «@mycity054 … non è un senior … se è un collega, scrivi il suo nome giusto». Nel nono era un taglio in silenzio, nell'ottavo arrivava intera.
- m9, ereditato dal nono: il secondo collega subito prima della consegna («… @legale-privacy e @dpo · consegne/…») sembra una seconda richiesta. C'è l'avviso «una riga per collega: @dpo …», ma la consegna si perde. Nello script, fra gli ereditati.

Lanciatore:
- m10, la finestra che resta fra `spawn()` e i gestori. `…-r10-lanciatore.mjs` ② la allarga di 500 ms subito dopo `spawn()`, su una copia del modulo. Il «fermati» lascia il capo vivo e il posto col pid del lanciatore morto, senza `figlio`. Un secondo lanciatore riprende il posto e parte: due capi vivi insieme.
  - Quanto dura la finestra vera: `spawn()` dura 1,13 ms di mediana e 6,91 ms al massimo, su 50 lanci.
  - Un «fermati» vero arriva dopo secondi, col Ctrl-C, o dopo minuti, quando il Bash scade. La prova della squadra non ci arriva, perché aspetta il capo sul posto. Per questo è minore.
  - Riparazione: montare i gestori prima di `spawn()`, con `p?.kill`. Due righe.
- m6, ereditato dalle prove: 3 suite su 12 cadute in parallelo sulla stessa copia, 4 giri da 3 suite con 4 processi sulla CPU. Sono sempre le prove «della madre».
  - Novità: dopo il giro sono rimasti nel repo `cervello/_tmp_consegna-contesto.json` e `cervello/_tmp_sorvegliante-battito.json`, che prima non c'erano. Li ho tolti io.
  - Sono gli stessi file che gli hook della sessione viva scrivono mentre si lavora.

Freno (`…-r10-freno-mano.mjs`, 54 comandi a mano): 5 sbagliati, tutti lanci che passano. Nessun comando innocuo fermato, 0 su 17.
- `screen -S lavoro -X stuff $'claude -p x\n'`: il testo fra `$'…'`, il modo comune di mandare l'invio a screen, resta testo.
- `screen -r lavoro -X stuff '…'` e `screen -x lavoro -X stuff '…'`: `-r` e `-x` non sono fra le opzioni col nome.
- `tmux send -t lavoro 'claude -p x' Enter`: `send` è il nome corto di `send-keys`.
- `setsid -f claude -p x`: `setsid` è riconosciuto solo senza opzioni.
- Tutti chiedono un capo che lancia Claude da Bash invece di usare lo strumento Agent: minori, come gli f+ del nono.
- Il fuzz del freno del nono (`…-r9-freno-fuzz.mjs`): 0 falsi stop su 20.000 comandi innocui. Nel nono erano 149.

### Le mutazioni

Fatte nel mio worktree, una alla volta, col file rimesso com'era subito dopo. Lo script è `…-r10-muta.py`. Sono mie: diverse dalle 32 del costruttore, che non ho rilanciato.
Per ognuna ho girato la suite, lo script del nono e il mio.

39 mutazioni: 38 rifanno un difetto, una è la riparazione (FIXa).
Delle 38: 30 rosse e 8 verdi. Una delle verdi, L12, è equivalente: il grassetto è già tolto prima che il codice mutato lo veda.
Contando solo le 37 che cambiano qualcosa: 30 rosse su 37.

| # | Rifà | Mutazione | Suite |
|---|---|---|---|
| L1 | G1 nono | il taglio su ogni «@x ·» anche senza separatore | rossa (2) |
| L2 | G1 nono | la @ non-senior dopo un separatore taglia anche fuori forma | rossa (2) |
| L3 | G1 nono | la @senior taglia ovunque | rossa (1) |
| L4 | G1 nono | la @senior taglia solo nella forma, senza separatore | rossa (2) |
| L5 | G1b nono | il nome senza @ dopo la virgola taglia | rossa (2) |
| L6 | G1 nono | «a» conta come separatore | rossa (2) |
| L7 | m3 nono | il collega scritto male taglia ma non ha avviso | rossa (2) |
| L8 | m3 nono | dopo «e/poi» il collega scritto male nella forma non taglia e finisce nella consegna | **verde** |
| L9 | G1 nono | la parentesi chiusa resta nella consegna | rossa (2) |
| L10 | C9 nono | «poi» non chiude il lavoro davanti a «@x ·» | rossa (1) |
| L11 | C1 nono | «, @ nome» staccato non taglia | rossa (1) |
| L12 | C4 nono | il nome senza @ in grassetto dopo «;» non taglia | verde, equivalente |
| L13 | G1b nono | l'avviso «dopo una virgola» sparisce | rossa (1) |
| FIXa | grave nuovo | la riparazione proposta: con «e», «o» o «poi» davanti, serve la forma «@x ·» per chiudere il lavoro | verde, come deve |
| R1 | m1 nono | «\`\`\`npm test\`\`\`» su una riga apre un blocco | rossa (1) |
| R2 | m2 nono | tre apici chiudono un blocco aperto con quattro | rossa (1) |
| R3 | m2 nono | la tilde chiude un blocco aperto con gli apici | **verde** |
| R4 | m2 nono | una riga «\`\`\`js» dentro il blocco lo chiude | **verde** |
| R5 | C2 nono | `~~~` non apre un blocco | rossa (1) |
| N1 | m5 nono | «non serve» è uno scarto | rossa (1) |
| N2 | m5 nono | «— nessuno» è uno scarto | rossa (1) |
| N3 | m5 nono | «no», «none», «n/a» sono scarti | rossa (1) |
| Q1 | m4 nono | le caporali prima del nome non si vedono | rossa (1) |
| Q2 | m4 nono | le caporali dopo il nome rompono «@«x» ·» in mezzo alla riga | **verde** |
| Q3 | C8 nono | fuori dalla chiusura «@ nome» in testa, fuori forma, non si vede | **verde** |
| S1 | G2 nono | i gestori dopo la scrittura del posto | rossa (1) |
| S2 | G2 nono | i gestori dopo l'orologio e gli ascoltatori | rossa (1) |
| S3 | G2 nono | i gestori all'evento `spawn` | rossa (1) |
| S4 | G2 nono | i gestori al giro dopo (`setImmediate`) | rossa (1) |
| S5 | G2 nono | solo SIGTERM: Ctrl-C e la finestra chiusa lasciano il capo orfano | **verde** |
| S6 | G2 nono | solo SIGINT e SIGHUP | rossa (2) |
| S7 | G2 nono | il gestore non libera il posto | rossa (2) |
| S8 | G2 nono | il gestore non ferma il capo | rossa (2) |
| F1 | f- nono | flock: le parole prima di `-c` (il `-c` di grep vale come quello di flock) | rossa (1) |
| F2 | f- nono | lo stesso senza scavalcare l'a-capo | rossa (1) |
| F3 | f+ nono | screen: l'opzione col nome solo staccata | rossa (1) |
| F4 | f+ nono | `screen -X stuff` non esegue il testo | rossa (1) |
| F5 | f+ nono | tmux: l'opzione col nome solo staccata | rossa (1) |
| F6 | C7 nono | il testo di `bash -c` non si ripulisce dalle sue virgolette | **verde** |

I buchi di mutazione del nono, ricontati:
- C1 e C2 ora sono tenuti da una prova: L11 e R5 rosse.
- C4 non si misura così: la mutazione è equivalente su questo codice.
- C7 resta un buco: la prova nuova `bash -c 'grep "claude -p" x'` passa anche col codice mutato, perché lì `"claude` non sta mai in posizione di comando.
- C8 resta un buco nella forma fuori dal modello: la prova nuova usa «@ scrittore · il margine», che `FORMA` vede da sola.
- S5 è nuovo: la suite manda solo SIGTERM. Il codice vero gestisce anche SIGINT e SIGHUP (prova ① dal vero), ma nessuna prova lo tiene.

### Le misure del costruttore e quelle dichiarate, ricontate

- Suite: 53 su 53, in 3,8 secondi.
- La matrice ② dell'ottavo giro: 0 sveglie non volute, 50 avvisi, 20 silenzi su 70 righe storte. Uguale a quella dichiarata, i 20 silenzi sono tutti nel buco dichiarato. Crolli: 0 su 5000.
- Il fuzz del crollo del nono: 40.000 testi, 0 crolli, 0 richieste giuste perse.
- Il fuzz da solo del nono, sul codice di oggi: verde, con 2217 sveglie, 1381 righe non lette, 202 secondi colleghi, 2053 storte, 1319 fuori posto, 1008 sotto.
- Le 32 mutazioni del costruttore e i suoi 10 semi da 20.000: non li ho rilanciati, ho fatto le mie.

### Montato ed eseguito

- `git checkout --detach a2f9da5c1` nel mio worktree. Nessun push, il ramo `claude/stoic-rubin-jm68m3` non è stato toccato.
- Il file `cervello/colleghi.mjs` è tornato com'era dopo ogni mutazione: `git diff --stat` vuoto alla fine di ogni giro.
- Tolti alla fine: le due copie vecchie in `cervello/_r10_*.mjs`, le copie temporanee dei due script a finestra allargata, i due file `_tmp_` lasciati dal giro m6.
- Nessun processo mio ancora vivo: i capi finti (`sleep 30`) sono stati fermati dagli script.
- Nessuna scrittura sul database del marketplace.

FATTO: il referto è consegne/audit/2026-12-12-collaudo-colleghi-r10.md. Accanto ci sono sette script, col prefisso del referto. Sono lo script che uccide, le mutazioni, il fuzz in prosa e la prova del lanciatore. Poi il freno a mano, il confronto fra versioni e il conto dello stile della casa.
KPI: incarichi troncati in silenzio dal lettore. Oggi 16.055 su 16.055 righe con due colleghi in prosa uniti da «e/o/poi»; con la riga di riparazione, 0. Le righe con la virgola restano 3945 su 3945 finché non si decide.
IMPARATO: una parola comune come «e» non è un separatore: un taglio che la usa deve chiedere anche la forma del modello, sennò taglia la prosa normale.
ACCODATO: nessuna.
TROVATO: giallo · mettere nel fuzz della suite un «cosa» con due colleghi in prosa («fallo vedere a @lettore e @scrittore entro venerdì»): il grave di oggi è passato da lì, con 0 righe così su 3000 testi.
CHIEDO A: nessuno.
SERVE DA NICOLA: decidere la virgola. Raccomando di trattarla come «e», cioè taglio solo nella forma del modello, cambiando le due prove che oggi chiedono il contrario. Non blocca il ricollaudo del grave.
