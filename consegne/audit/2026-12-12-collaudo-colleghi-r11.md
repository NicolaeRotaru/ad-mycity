---
data: 2026-12-12 02:25
collaudo: undicesimo giro, lente A («sa diventare rosso davvero?»), ricollaudo dopo la bocciatura del decimo
pezzo: cervello/colleghi.mjs al commit 2f6a15c9f (ramo claude/stoic-rubin-jm68m3, genitore 04ee9931a)
verdetto: REGGE
---

# Collaudo dei senior che chiamano i colleghi, undicesimo giro: REGGE

**In due righe.** Il grave del decimo è chiuso nel codice: 12 forme di prosa su 13 arrivano intere, e la tredicesima è un difetto vecchio del nono.
Le prove della squadra diventano rosse se il grave torna con «e», «o», «poi» o la virgola, ma restano verdi se torna con «+»: è il primo dei minori.

## In parole semplici

Il lettore è il pezzo che legge la riga «CHIEDO A» di un senior e decide quale collega svegliare, con quale incarico.
Il decimo giro l'aveva bocciato per un difetto preciso.
Un senior nominava due colleghi in una frase, come «da far vedere a @legale-privacy e @claim-pubblicitari entro venerdì».
Il collega chiesto riceveva mezzo incarico e perdeva il file dove consegnare.

Oggi quella riga arriva intera.
Ho provato 13 modi di scrivere due colleghi in una frase: con «e», «ed», «oppure», «poi», «più», «+», «&», la virgola, il grassetto, la punteggiatura dopo il nome.
Su 20.000 righe generate a caso, 18.530 su 20.000 arrivano giuste; le 1470 sbagliate sono tutte di una forma vecchia, che c'era già al nono giro.
Sul codice del decimo le stesse 20.000 righe erano tutte sbagliate.

Il secondo controllo è sulle prove della squadra, cioè i test che devono accorgersi se il difetto torna.
Ho rimesso il difetto nel codice in otto modi diversi, uno alla volta.
Con «e», «o», «poi» e la virgola le prove diventano rosse, come devono.
Con «+» e «&» restano verdi: se domani qualcuno rompe di nuovo il lettore solo su «+», nessuna prova se ne accorge.
Nei file della casa, fuori dai mansionari, «@legale + @contabilita» compare 116 volte; «e» fra due senior compare 62 volte.

## Cosa cambia per te

Il lettore si può usare: un senior che nomina due colleghi in una frase non perde più l'incarico.
Le tre cose che il decimo aveva trovato nel freno e nel lanciatore sono chiuse, e ognuna ha una prova che diventa rossa se torna.

Resta un buco nelle prove, non nel lettore: la forma con «+» non ha una prova sua.
Costa una riga nel test.

## Cosa devi fare

Niente da decidere.
La virgola trattata come «e», la scelta che hai delegato, regge nel lavoro normale.
Nei file della casa, 232 frasi su 235 con un collega dopo «e», «o», «poi» o la virgola sono prosa, e scritte in una richiesta oggi arriverebbero intere.

Consiglio un giro corto del costruttore, senza ricollaudo.
Deve aggiungere «+» e «&» al test, e poi controllare che le mutazioni U5 e U5b diventino rosse.

## Cosa non ho verificato

- Quanto spesso un senior vero scrive due colleghi con «+» dentro una richiesta. Nel repo c'è una sola richiesta vera nel formato nuovo. Il numero che ho è lo stile della casa: 116 volte «+ @senior» in 55 file .md.
- Il cancello intero (`cancello-lotto`) e la radiografia: non li ho lanciati, non servono alla lente A.
- Un capo vero che chiama i colleghi: costa soldi, non l'ho lanciato. Il lanciatore l'ho provato con un capo finto (`sleep 30`).
- Il Mac, dove manca la cartella `/proc`: non provato.
- Il carico su più copie del repo: non rifatto. Ho rifatto solo le suite in parallelo sulla stessa copia (m6).
- I 10 semi da 20.000 del costruttore: non rifatti, ho rifatto il fuzz da solo del nono col suo seme.

**Dettagli tecnici**

Tutte le letture: `estraiRichieste(testo, { da: "ai-video", parco: 201 senior veri, tetto: 8 })`, con la riga «🙋 SERVE DA NICOLA» sotto.
Per i confronti ho messo tre copie nel mio worktree, e le ho tolte alla fine:
- `cervello/_r11_dieci.mjs`, da 04ee9931a: il codice collaudato dal decimo, a meno di 2 righe;
- `cervello/_r11_nono.mjs`, da a1a9ee6cf;
- `cervello/_r11_otto.mjs`, da 2025d1e55.

Gli script, accanto a questo referto, col prefisso `2026-12-12-collaudo-colleghi-r11-`:
- `uccidi.mjs`: 51 casi. Esce 1 se un caso del grave del decimo è rosso. Con `MODULO=` legge una versione vecchia.
- `fuzz-varianti.mjs`: le varianti di prosa, 20.000 righe, oggi contro le versioni vecchie.
- `sonda.mjs`: una riga alla volta, oggi contro le versioni vecchie.
- `muta.py`: le mie 45 mutazioni, con la suite, lo script del decimo, il mio e il freno a mano.
- `freno-mano.mjs`: 47 comandi a mano.
- `conta.mjs`: lo stile della casa, senza i referti dei collaudi.

Nessuno script ha un `catch` che restituisce un numero o un elenco vuoto.

### Il grave del decimo, rilanciato per primo: chiuso nel codice

- Lo script del decimo (`…-r10-uccidi.mjs`) sul codice di oggi: 0 rossi su 19, fra i 5 casi nati, i 3 ereditati e gli 11 minori. Esce 0.
- Il fuzz in prosa del decimo (`…-r10-fuzz-prosa.mjs`, seme 2026): 0 righe perse su 20.000. Sul decimo: 20.000 su 20.000.
- Le mie varianti scomode (`…-r11-fuzz-varianti.mjs`, seme 2027, 20.000 righe, 13 forme, 5 modi di scrivere la consegna):

| Forma | righe | oggi | decimo | nono | ottavo |
|---|---|---|---|---|---|
| `**@A** e **@B**` | 1651 | 0 | 1651 | 0 | 0 |
| `ed @B` | 1461 | 0 | 1461 | 0 | 0 |
| `e poi @B` | 1735 | 0 | 1735 | 0 | 0 |
| `e @B, coda` | 1381 | 0 | 1381 | 0 | 0 |
| `e @B: coda` | 1374 | 0 | 1374 | 0 | 0 |
| `e @B (inciso)` | 1664 | 0 | 1664 | 0 | 0 |
| `e @B. Frase` | 1448 | 0 | 1448 | 0 | 0 |
| `oppure @B` | 1706 | 0 | 1706 | 0 | 0 |
| `più @B` | 1578 | 0 | 1578 | 0 | 0 |
| `+ @B` | 1434 | 0 | 1434 | 0 | 0 |
| `& @B` | 1499 | 0 | 1499 | 0 | 0 |
| `@A, @B, @C` (la virgola) | 1599 | 0 | 1599 | 1599 | 1599 |
| inciso col trattino lungo dopo `e @B` (m9, dal nono) | 1470 | 1470 | 1470 | 1470 | 0 |
| **totale** | 20.000 | **1470** | 20.000 | 3069 | 1599 |

Le 1470 righe che oggi si perdono sono tutte della forma m9, ereditata dal nono: è più sotto, fra i minori.

Lo script mio (`…-r11-uccidi.mjs`) ha 12 casi del grave scritti a mano in forma scomoda. Oggi sono verdi 12 su 12, sul decimo sono rossi 12 su 12.
Il comando: `W=<worktree> node consegne/audit/2026-12-12-collaudo-colleghi-r11-uccidi.mjs`.

**Le prove della squadra sanno diventare rosse sul grave?** Sì per «e», «o», «poi» e la virgola. No per «+», «&», «ed», «più».
- U1, U2, U6 (il taglio del decimo, intero o solo dopo «e»): rosse, su 2 o 3 prove.
- U3 e U4, il grave solo dopo «o» oppure solo dopo «poi»: rosse, sul fuzz della suite.
- U7 (la virgola torna un segno forte): rossa, su 2 prove.
- **U5 rifà il grave solo dopo «ed», «più», «+» e «&»: verde, la suite resta 54 su 54.** Il mio script la vede, con 4 rossi.
- **U5b tratta «&» e «+» come segni forti, alla pari del punto e virgola: verde, la suite resta 54 su 54.** Il mio script la vede, con 2 rossi.

### La virgola come «e»: regge

Il conto dello stile della casa (`…-r11-conta.mjs`): 2074 file .md, senza i mansionari e senza i referti dei collaudi dei colleghi.
- 235 volte un senior con la @ viene dopo «e», «ed», «o», «oppure», «poi», «più», «and» o la virgola.
- 232 su 235 sono prosa senza «·» né «—» dopo il nome: scritte in una richiesta, oggi arriverebbero intere. Sul decimo si troncavano tutte.
- 3 su 235 sono seguite da «·» o «—», e lì oggi si taglia ancora. Sono tutte prosa, per esempio «@bi-lead e @analista — stesso numero».

Cosa peggiora rispetto al decimo: una sola forma, due richieste sulla stessa riga con la seconda scritta senza il punto del modello.
- Esempio: `@designer · copertina 1080x1350, @copywriter-campagne la didascalia · creativi/c.png`.
- Oggi @designer riceve anche «@copywriter-campagne la didascalia». Sul decimo riceveva «copertina 1080x1350» e perdeva la consegna.
- In tutte e due le versioni @copywriter-campagne non si sveglia, e l'avviso è lo stesso.
- La riga rompe due volte il modello, «una riga per collega» e «@collega ·»: non è lavoro normale. La scelta regge.

### Minori, ognuno col comando che lo fa vedere

Prove della squadra, nell'ordine in cui le rafforzerei:
- **m11, il grave del decimo sulla forma «+»: nessuna prova lo vede.** Lo fa vedere `python3 consegne/audit/2026-12-12-collaudo-colleghi-r11-muta.py <worktree> U5 U5b`.
  - Fuori dai mansionari «+» è la forma più usata fra due senior: 116 volte in 55 file, contro 62 «e», 8 «o», 4 «poi». «ed», «più» e «&»: 0.
  - Coi mansionari «e» torna prima: 177 «e» contro 118 «+».
  - Il codice di oggi la legge giusta: 1434 righe su 1434 nel fuzz.
  - Riparazione: nel fuzz della suite, fra le `cose`, un «parere di @scrittore + @largo entro venerdì», e un caso a mano con «&».
  - Perché non boccio. La regola di arresto boccia solo una scorciatoia che capita da sola nel lavoro normale, e qui il codice è giusto. Il buco morde solo se il codice si rompe ancora.
  - Il precedente va nello stesso senso: il decimo ha messo fra i minori S5, la mutazione sopravvissuta che rifaceva il grave 2 del nono con Ctrl-C.
- m12, altre 13 mutazioni sopravvissute: regole che il codice rispetta e nessuna prova della squadra tiene. Sono nella tabella sotto.
  - Le più utili da coprire: U16, U17, U18 (dopo «;», «·», « —» un senior chiude il lavoro, la regola dichiarata dal costruttore) e F11, F12, F13, F15 (forme del freno che il codice ferma).
  - 11 delle 13 le vede il mio script o il mio freno a mano. S10 la vede lo script del decimo sul lanciatore vero (`…-r10-lanciatore.mjs`, 1 rosso: SIGHUP lascia il capo vivo e il posto preso). S12 cambia solo l'uscita di Ctrl-C, da 130 a 143, e nessuno script la controlla.

Lettore:
- **m9, ereditato dal nono, riparato solo in parte.** Il costruttore lo dichiara riparato, ma vale solo se dopo il secondo nome c'è un percorso nudo fino alla fine della riga.
  - Con `· consegne/promo.md entro venerdì`, `· in consegne/promo.md`, `· consegne/promo.md (bozza)` o `· da restituire a questa chat.` l'incarico si tronca dopo il primo nome, e la consegna si perde. Nello script mio sono 4 rossi fra gli ereditati.
  - `da restituire a questa chat.` è la consegna dell'unica richiesta vera nel repo: `consegne/capo-reparto/2026-12-11-17-16-copywriter-campagne.md`, riga 51.
  - Succede lo stesso con un inciso col trattino lungo dopo il secondo nome: è la forma delle 1470 righe perse nel fuzz.
  - C'è sempre l'avviso «una riga per collega: @… non lo sveglio», che non dice che l'incarico è stato tagliato.
  - È uguale sul nono e sul decimo, e intero sull'ottavo. Resta minore, come l'aveva messo il decimo.
- m8, ereditato dal nono: `copertina per @panequotidiano e @mycity054 · creativi/c.png entro sabato` tronca ancora. È riparato solo col percorso nudo.
- Ereditati dall'ottavo: un senior scritto in prosa dopo il trattino lungo o il punto e virgola chiude sempre il lavoro. L'unico avviso dice «se è solo citato, questo avviso si ignora».
  - Esempio: `@finanza · ricontrolla il margine — @cro lo vuole entro venerdì · consegne/finanza/m.md` arriva come «ricontrolla il margine», con la consegna vuota.
  - Nella casa un senior in prosa viene 36 volte dopo il trattino lungo e 8 volte dopo il punto e virgola. Molte sono titoli o etichette di una nota.
  - Il decimo l'aveva tenuta apposta: la sua riparazione FIXa lascia tagliare dopo il punto e virgola, il punto in mezzo e il trattino lungo. La scrivo perché è la stessa faccia del grave del decimo.
- m13, nato in 2f6a15c9f, raro: la regola della consegna nuda guarda anche dopo la consegna del primo collega.
  - `@designer · copertina · creativi/c.png e @tech · cervello/colleghi.mjs` dà a @designer la consegna «creativi/c.png e @tech · cervello/colleghi.mjs». Sul decimo era «creativi/c.png».
  - `@finanza · margine del bundle, @cro · A/B` dà a @finanza la consegna «A/B».
  - Serve una seconda richiesta sulla stessa riga, con un lavoro di una parola sola che contiene «/» o un punto. Anche qui l'avviso la segnala come seconda richiesta. Nello script mio, 2 rossi fra i «NATO-MIN».
- m7, rumore: «nulla», «n.a.» e «nope» sono riparati. Su 25 modi di scrivere «nessuno», 11 danno ancora l'avviso «manca il collega»: «n/d», «N/D», «nd», «n.d.», «non necessario», «no grazie», «non richiesto», «non ne ho bisogno», «zero», «nada», «/». Nessuno sveglia nessuno.

Lanciatore:
- m10 del decimo, chiuso: i gestori si montano prima di `spawn()`. La mutazione S9, coi gestori dopo `spawn()`, è rossa sulla prova nuova.
  - Dal vero (`…-r10-lanciatore.mjs`), SIGINT, SIGHUP e SIGTERM liberano il posto e fermano il capo: 3 su 3, uscite 130, 143 e 143.
  - Con la finestra allargata di 500 ms dopo `spawn()` non partono più due capi insieme.
  - SIGHUP resta senza prova nella suite (S10 verde), ed è dichiarato nel commento della prova. L'uscita 130 di Ctrl-C non ha prova (S12 verde).
- m6, ereditato dalle prove: 3 suite insieme sulla stessa copia, 4 giri, senza carico sulla CPU. Sono cadute 4 suite su 12, sempre sulle prove «della madre».
  - Dopo il giro sono rimasti `cervello/_tmp_consegna-contesto.json` e `cervello/_tmp_sorvegliante-battito.json`, non tracciati. Li ho tolti.

Freno:
- Le cinque forme del decimo sono chiuse, e la prova le tiene: F7, F8, F9, F10 e F14 sono rosse.
- `…-r11-freno-mano.mjs`, 47 comandi scritti come li scrive chi lavora: 0 sbagliati.
  - 29 lanci, fra cui `screen -S x -p 0 -X stuff $'…'`, `tmux send … C-m`, `tmux send -l`, `tmux splitw`, `tmux respawnp`, `setsid --fork`, `setsid -f tmux new`.
  - 18 comandi innocui, fra cui `screen -r lavoro`, `tmux send … 'npm test'`, `echo $'claude -p x'` e un heredoc.
- `…-r10-freno-mano.mjs`: 0 sbagliati su 54. Il fuzz del freno del nono: 0 falsi stop su 20.000 comandi innocui.

### Le mutazioni

Le ho fatte nel mio worktree, una alla volta, rimettendo il file com'era subito dopo; `git diff` era vuoto alla fine di ogni giro.
Sono mie, diverse da quelle del costruttore.
Per ognuna ho girato la suite, lo script del decimo, il mio e il freno a mano.

45 mutazioni: **30 rosse e 15 verdi.**
Nessuna delle verdi è equivalente: ognuna cambia il comportamento su almeno un caso, come scritto sopra in m11 e m12.

| # | Rifà | Mutazione | Suite |
|---|---|---|---|
| U1 | G r10 | dopo e/o/poi/virgola un senior taglia sempre, salvo la consegna nuda | rossa (3) |
| U2 | G r10 | il taglio del decimo, intero | rossa (3) |
| U3 | G r10 | il grave solo dopo «o», «oppure» | rossa (1) |
| U4 | G r10 | il grave solo dopo «poi» | rossa (1) |
| **U5** | G r10 | il grave solo dopo «ed», «più», «+», «&» | **verde** |
| **U5b** | G r10 | «&» e «+» diventano segni forti | **verde** |
| U6 | G r10 | il grave solo dopo «e» | rossa (2) |
| U7 | virgola | la virgola torna un segno forte | rossa (2) |
| U8 | m9 | senza la regola della consegna nuda | rossa (2) |
| U9 | m9 | la consegna nuda misurata dal punto sbagliato | rossa (2) |
| U10 | consegna nuda | vale sempre | rossa (4) |
| U11 | consegna nuda | senza l'estensione | rossa (1) |
| U12 | consegna nuda | senza la fine della riga | verde |
| U13 | consegna nuda | senza il «;» | rossa (1) |
| U14 | consegna nuda | senza la parentesi chiusa | verde |
| U15 | segno forte | dopo «;» la @ non-senior nella forma non taglia | rossa (1) |
| U16 | segno forte | dopo «;» un senior fuori forma non taglia | verde |
| U17 | segno forte | «·» non è più un segno forte | verde |
| U18 | segno forte | « —» non è più un segno forte | verde |
| U19 | unisce | «o», «oppure» non uniscono la seconda richiesta | verde |
| U20 | unisce | «più», «+», «&» non uniscono la seconda richiesta | verde |
| U21 | coda | «il margine e» resta col suo «e» in coda | rossa (2) |
| L8b | m3 | L8 del decimo sul codice nuovo: dopo una parola che unisce il collega scritto male non taglia | rossa (2) |
| N4 | m7 | «nulla» è uno scarto | rossa (1) |
| N5 | m7 | «nope» è uno scarto | rossa (1) |
| N6 | m7 | «n.a.» è uno scarto | rossa (1) |
| S9 | m10 | i gestori dopo `spawn()` | rossa (1) |
| S10 | m10 | senza SIGHUP | verde (dichiarato) |
| S11 | m10 | senza SIGINT | rossa (1) |
| S12 | m10 | Ctrl-C esce con 143 invece di 130 | verde |
| F7 | freno | screen stuff `$'…'` | rossa (1) |
| F8 | freno | bash -c `$'…'` | rossa (1) |
| F9 | freno | screen -r e -x | rossa (1) |
| F10 | freno | tmux send | rossa (1) |
| F11 | freno | tmux splitw | verde |
| F12 | freno | tmux respawnp | verde |
| F13 | freno | tmux neww col testo fra virgolette | verde |
| F14 | freno | setsid con opzioni davanti a claude | rossa (1) |
| F15 | freno | setsid con opzioni davanti a screen o tmux | verde |
| R3 | m2 r9 | sopravvissuta al decimo: la tilde chiude un blocco di apici | rossa (1) |
| R4 | m2 r9 | sopravvissuta: «```js» chiude il blocco | rossa (1) |
| Q2 | m4 r9 | sopravvissuta: le caporali dopo il nome | rossa (1) |
| Q3 | C8 r9 | sopravvissuta: la @ staccata fuori dalla chiusura | rossa (1) |
| S5 | G2 r9 | sopravvissuta: solo SIGTERM | rossa (1) |
| F6 | C7 r9 | sopravvissuta: bash -c non ripulito dalle virgolette | rossa (1) |

Le sette sopravvissute del decimo (L8, R3, R4, Q2, Q3, S5, F6) ora sono tutte rosse. L8 l'ho riscritta come L8b, perché la riga che mutava non c'è più.

### Le misure del costruttore e quelle dichiarate, ricontate

- Suite: 54 su 54, in 4,4 secondi. Uguale.
- Le sue 47 mutazioni (`mutanti-nuovi9.json`, col suo `muta10.py`): 47 rosse su 47. Uguale. Nessuna delle 47 rifà il grave solo su «+», «&», «ed» o «più».
- I 10 semi da 20.000: non rifatti. Il fuzz da solo del nono, col suo seme, è verde: 2217 sveglie, 1381 righe non lette, 202 secondi colleghi, 2053 storte, 1319 fuori posto, 1008 sotto.
- Gli script dei collaudi dall'ottavo al decimo: 0 rossi. Ottavo 0, nono 0, decimo 0 su 19.
- Il fuzz in prosa del decimo: 0 righe perse su 20.000. Uguale.
- Il fuzz del crollo del nono: 40.000 testi, 0 crolli, 0 richieste giuste perse.

### I buchi dichiarati, ricontati

- La matrice ② dell'ottavo (`…-r8-misure.mjs`): 0 sveglie non volute, 50 avvisi, 20 silenzi su 70 righe storte. I 20 silenzi sono tutti fuori dalla chiusura, 4 forme per 5 posti. Crolli ①: 0 su 5000. Uguale al dichiarato.
- m6: 4 suite cadute su 12 in parallelo, sopra.
- C4: non si misura con una mutazione, perché è equivalente. Non l'ho rifatta.

### Montato ed eseguito

- `git checkout 2f6a15c9f` nel mio worktree, testa staccata. Nessun push, il ramo `claude/stoic-rubin-jm68m3` non è stato toccato.
- La macchina si è riavviata a metà lavoro. Alla ripresa `git diff` era vuoto e non c'erano file `_tmp_`: le mutazioni non erano ancora partite.
- `cervello/colleghi.mjs` è tornato com'era dopo ogni mutazione: `git diff --stat` vuoto alla fine di ogni giro.
- Tolti alla fine: le tre copie `cervello/_r11_*.mjs` e i due file `_tmp_` lasciati dalle suite in parallelo.
- Nessun processo mio ancora vivo: i capi finti (`sleep 30`) li hanno fermati gli script.
- Nessuna scrittura sul database del marketplace.

FATTO: il referto è consegne/audit/2026-12-12-collaudo-colleghi-r11.md. Accanto ci sono sei script col suo prefisso: lo script che uccide, le varianti di prosa, la sonda fra versioni, le mutazioni, il freno a mano e il conto dello stile della casa.
KPI: incarichi troncati dal lettore quando un senior nomina due colleghi in una frase. Sul decimo 20.000 righe su 20.000, oggi 1470 su 20.000, tutte nella forma m9 ereditata dal nono.
IMPARATO: prima di chiudere un grave, conta le forme nello stile vero della casa. Fuori dai mansionari «+» valeva più di «e», e nessuna prova la guardava.
ACCODATO: nessuna.
TROVATO: verde · aggiungere «+» e «&» al fuzz della suite: oggi U5 e U5b passano con la suite a 54 su 54, e «+ @senior» compare 116 volte nella casa.
CHIEDO A: nessuno.
SERVE DA NICOLA: niente.
