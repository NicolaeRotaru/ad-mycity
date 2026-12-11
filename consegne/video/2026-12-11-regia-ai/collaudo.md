---
data: 2026-12-11 16:54
pezzo: creativi/generatore/lib/regia.mjs · regia.mjs · suono/colonna-regia.py · test/regia.test.mjs
collaudatore: qa (chi ha costruito non collauda)
verdetto: NON REGGE (un difetto grave: il controllo dei gruppi di persone) · ricollaudo G1 17:00: NON REGGE · terzo collaudo G1 17:07: NON REGGE, si ferma e decide Nicola
---

# Collaudo della regia dei video AI (11/12/2026)

## In parole semplici
Il controllo della regia serve a fermare un piano di filmato sbagliato prima di pagare la generazione.
Su sette regole su otto fa il suo lavoro. Il piano vero di «prima» passa verde, come deve.
La colonna sonora regge anche su piani strani: la durata è giusta e il suono non satura mai.
La regola rotta è quella che deve fermare i gruppi di persone, la lezione pagata il 7/12.
Ho provato 19 frasi con più persone in scena: passano verdi 19 su 19, cioè tutte.
Esempio: la frase «two bakers», due fornai, arriva fino alla generazione.
Ci arriva anche «a man and a woman», un uomo e una donna.
Al contrario, «a small family bakery» (un piccolo forno di famiglia) viene fermata, e in scena non c'è nessuno.
Il controllo cerca parole, non conta le persone: sbaglia in tutte e due le direzioni.

## Cosa cambia per te
Oggi un piano con due fornai in scena arriva fino alla generazione senza che nessun programma lo fermi.
Né il controllo della regia né quello del generatore lo vedono: lo si scopre a soldi già spesi.
Per «prima» il tetto era 3,50 $ e il lancio lungo dura circa tre ore.

## Cosa devi fare
Niente di tuo. La riparazione passa a chi ha costruito il pezzo: la proposta è nei Dettagli tecnici, voce G1.
Dopo la riparazione serve un ricollaudo solo sulla regola dei gruppi.

## Cosa non ho verificato
- Non ho ascoltato nessuna colonna. Ho misurato l'energia del suono a finestre, non l'effetto all'orecchio. L'umore «caldo» resta da ascoltare.
- Non so se il modello di immagini distingue le maiuscole: il programma le ignora nello stile, e io l'ho accettato come scelta.
- Non ho generato immagini: che «a man and a woman» rompa le mani è la lezione del 7/12, non una mia prova.

---

## Dettagli tecnici

Comandi lanciati dalla radice `/home/user/ad-mycity`; i piani di prova stanno nello scratchpad `/tmp/claude-0/s/062581800461/scratchpad/c/`.
Le mutazioni sono state fatte su una COPIA della cartella del generatore; gli originali sono intatti (`cmp` uguale, suite 16/16 a fine collaudo).

### Domanda 1 — Falsi verdi

**G1 · GRAVE · Il controllo «niente gruppi di persone» è una lista di parole che vede solo le frasi della prova.**
```
node creativi/generatore/regia.mjs controlla .../uomo-donna.json      # scena scaffale: "a man and a woman share a loaf at the counter"
✅ regia di .../uomo-donna.json (al-contrario: …)
exit=0
node creativi/generatore/genera.mjs controlla .../uomo-donna.json
✅ il piano «esempio-forno-al-contrario» si può generare (8 scene, 22.2 s)
exit=0
```
Uguale per `due-fornai.json` ("two bakers knead dough side by side") e `uomo-donna-it.json` ("un uomo e una donna al banco"): exit 0.
Batteria di 28 frasi (`node .../gruppi.mjs`), sbaglia 27 su 28:
- **19 su 19 frasi con più persone passano VERDI**: due donne al banco · tre ragazze in vetrina · la gente in fila · women chatting · bakers kneading · shoppers browsing · tourists walking past · waiters carrying plates · a man and a woman · un uomo e una donna · a baker and his apprentice · two bakers · 2 women · a mother and her daughter · dozens of shoppers · a pair of shoppers · passers-by · a woman hands a loaf to a man · una signora e il fornaio.
- **8 su 8 frasi di soli oggetti finiscono ROSSE**: a couple of croissants («couple») · a small family bakery («family») · a children's clothing shop window («children») · a group of loaves («group») · a box of kids shoes («kids») · a sign that reads customers welcome («customers») · una coppia di cornetti («coppia») · il forno di famiglia («famiglia»).
Mi aspettavo: rosso sulle prime, verde sulle seconde.
È la scorciatoia B6 del catalogo, la variante comoda in scena: le 4 frasi della prova sono esattamente parole della lista.
Nessun altro cancello prima della spesa ferma le persone: il passo 8 della skill (l'occhio sui fotogrammi) arriva dopo aver pagato.
**Proposta, una sola:** contare le persone invece di cercare parole.
① Nomi di persona singolari e plurali in inglese e italiano (man/men, woman/women, baker/bakers, uomo/uomini, donna/donne, signora, gente…).
② Rosso se c'è un plurale di persona, un numero (cifra, o parola in inglese e in italiano) davanti a un nome di persona, o due persone diverse nominate.
③ Le parole collettive ambigue (family, couple, group, children, kids, customers, famiglia, coppia) diventano un avviso, non un errore.
④ Le 27 frasi qui sopra entrano nella prova come tabella, nelle due direzioni.

**m1 · minore · La svolta esattamente al 55% è verde o rossa a seconda dell'arrotondamento del computer.**
```
node creativi/generatore/regia.mjs controlla .../svolta55-a.json   # svolta a 6,05 s su 11,0 = 55,0%
❌ regia.svolta: «farina» comincia a 6.0 s su 11.0. Prima del 55% chi guarda ha già capito
exit=1
node creativi/generatore/regia.mjs controlla .../svolta55-b.json   # svolta a 11,0 s su 20,0 = 55,0%
✅ regia di .../svolta55-b.json
exit=0
node -e 'console.log(0.55*11, 0.55*20)'   →   6.050000000000001 11
```
Su 106 totali fra 9 e 30 s con la svolta esattamente al 55%, 56 escono rossi e 50 verdi.
Il messaggio stampa «6.0 s» e nasconde che la scena era proprio sul confine.
Mi aspettavo lo stesso esito per lo stesso rapporto. Cura: confronto in centesimi di secondo (`Math.round`).

**m2 · minore · Un racconto al contrario che passa la mezzanotte è rosso, e non c'è modo di scriverlo.**
```
node creativi/generatore/regia.mjs controlla .../mezzanotte.json   # 02:00 … 00:30, 00:10, 23:50, 23:30
❌ scritte: «23:50» in lampadina non scende dopo «00:10». Il tempo deve andare in una direzione sola
exit=1
```
Un turno di notte raccontato all'indietro (fornaio, pizzeria) è un caso plausibile. «prima» si ferma a 00:00 e non lo incontra.

**m3 · minore · Gli orari impossibili passano.** «03:99» e «4:60» valgono 279 e 300 minuti e la discesa li accetta: `orari-impossibili.json` → exit 0, e anche `genera.mjs controlla` → 0 errori.

**m4 · minore · Verde senza aver guardato, sullo stile.** Se tutte le scene `genera` partono da una foto vera, il controllo dello stile esamina 0 immagini e resta verde, con un solo avviso.

**Provate e giuste (nessun difetto):**
- stile scritto solo nel `prompt`, con l'`immagine_prompt` presente senza stile → rosso («lo stile non è identico nell'immagine chiave di forno»), exit 1;
- stile con maiuscole diverse → verde, exit 0: il programma porta tutto in minuscolo, come fa già per virgole e spazi (scelta dichiarata dalla prova);
- `genera` con `immagine` e senza `immagine_prompt` → verde con avviso sulla foto, come da progetto;
- «4:00» dopo «04:12» → verde, giusto (240 < 252 minuti);
- «hh:mm» mescolato a numeri → coerente: il primo campo vale ×60, quindi «5» dopo «04:12» scende e «300» sale;
- `secondi` come stringa, una scena `null`, musica `false` o `"nessuna"`: `regia.mjs` dice verde, ma `genera.mjs controlla` li ferma tutti (exit ≠ 0). La skill li vuole in fila, quindi il piano non passa. Resta il fatto che `regia.mjs` da solo calcola i tempi sbagliati: con `svolta: teglia` (al 23%) e le scene dopo coi secondi fra virgolette dice verde.

### Domanda 2 — Falso rosso sul caso vero: NESSUNO
Piano preso dal ramo `claude/pensive-ramanujan-hfynpi`, blocco `regia` aggiunto: `meccanismo` al-contrario, `svolta` "stanza", `rima` "telefono", `colonna` "sospeso".
Lo `stile` è il suffisso comune calcolato a programma su tutti e 10 gli `immagine_prompt`: "cinematic film still, dim apartment at night, dark green wallpaper, worn wooden floor, a single warm tungsten lamp, muted teal and amber colours, deep soft shadows, soft film grain".
La logline ha 19 parole: «Chi guarda risale una notte all'indietro, ora per ora, finché scopre che la stanza era un modellino sul tavolo.»
```
node creativi/generatore/regia.mjs controlla .../prima-regia.json
✅ regia di .../prima-regia.json (al-contrario: …)
  ⚠️  svolta: «miniature» chiede un concetto a una foto sola. L'11/12 il modellino è uscito come stanza vera …
  ⚠️  camere: clessidra, porta, cappotto hanno di fila la stessa camera «ferma». Cambiane una
exit=0
node creativi/generatore/genera.mjs controlla .../prima-regia.json
✅ il piano «prima» si può generare (10 scene, 27.8 s)
exit=0
```
I due avvisi sono giusti: sono proprio le due cose andate storte o deboli in «prima».

### Domanda 3 — La colonna sui piani strani: REGGE
`python3 -I creativi/generatore/suono/colonna-regia.py <piano> <wav>`, poi lo script di misura (lo stesso MISURA della prova, più le finestre prima del taglio) e `ffmpeg -af ebur128=peak=true`.

| Piano | exit | durata / atteso | tagli con suono che sale (≥1,4×) | picco vero | volume |
|---|---|---|---|---|---|
| due scene | 0 | 9,0 / 9,0 s | 1 su 1 | −1,0 dBFS | −14,5 LUFS |
| decimali 2,25 e 1,85 | 0 | 20,4 / 20,4 s | 7 su 7 | −1,0 | −15,1 |
| senza `regia` | 0 | 26,2 / 26,2 s | 7 su 7 | −1,0 | −17,2 |
| `svolta` inesistente | 0 | 26,2 / 26,2 s | 7 su 7 | −1,0 | −17,2 |
| una scena da 0,5 s (centro) | 0 | 23,9 / 23,9 s | 7 su 7 | −1,0 | −15,0 |
| prima scena da 0,5 s | 0 | 24,5 / 24,5 s | 7 su 7 | −1,0 | −15,2 |
| ultima scena da 0,5 s | 0 | 23,5 / 23,5 s | 7 su 7 | −1,0 | −14,8 |
| tutte da 0,5 s | 0 | 8,0 / 8,0 s | 7 su 7 | −1,0 | −14,5 |
| tutte da 0,5 s, «caldo» | 0 | 8,0 / 8,0 s | 7 su 7 | −1,0 | −15,2 |
| «prima» vera | 0 | 31,8 / 31,8 s | 9 su 9 | −1,0 (mp3: −1,3) | −15,8 (mp3: −16,0) |

Nessun picco satura. La nota rovesciata si sente salire prima del taglio in 8 tagli su 9 di «prima» (energia da 0,89 a 1,68 volte la mediana sul primo).
Confronto con lo script originale di «prima» sullo stesso piano: correlazione 0,9985, stesso volume e stesso picco. Il «−16,1 LUFS, picco −1,3» del commento è misurato sull'mp3 (io: −16,0 e −1,3).
Difetti minori trovati:
- **m5** · `secondi` a 0 o negativo → exit 0 e audio con tagli doppi o all'indietro (`scena-zero.json`: tagli «5.00, 5.00»; `scena-negativa.json`: «5.00, 4.00»). Li ferma `genera.mjs controlla` prima, quindi capita solo saltando il passo 2.
- **m6** · `regia` scritta come testo (`"regia": "al-contrario"`) → `AttributeError: 'str' object has no attribute 'get'`, con la traccia Python al posto di un messaggio.
- **m7** · `node regia.mjs tagli` dà exit 0 con tagli sbagliati su un piano rotto: con una scena `null` stampa una riga «undefined» e il taglio 7.80 due volte; `controlla` invece toglie i `null`. Due conteggi diversi nello stesso programma.

### Domanda 4 — La prova prova?
Le due mutazioni chieste diventano rosse:
```
M1 togli il controllo dello stile        → not ok 5 - la bibbia del look …          # pass 15 # fail 1
M2 svolta dal 10% invece che dal 55%      → not ok 6 - la svolta: … dopo il 55% …    # pass 15 # fail 1
```
Mutazioni in più, e quelle che sopravvivono (suite resta 16 su 16 verde):
```
M2b il 55%: «<» diventa «<=»                                    → # pass 16 # fail 0   (il confine non è provato)
M2c il 55% contato sul numero di scene invece che sui secondi   → # pass 16 # fail 0   (l'esempio ha durate quasi uguali)
M3  colonna: tolta del tutto la nota rovesciata                 → # pass 16 # fail 0
M4  colonna: tolto il colpo sordo                               → not ok 15, not ok 16  # fail 2
M5  colonna: nota NON rovesciata e messa DOPO il taglio         → # pass 16 # fail 0
M6  colonna: umore sempre «sospeso» (caldo ignorato)            → # pass 16 # fail 0
M7  colonna: ticchettio mai al contrario + bordone fermo        → # pass 16 # fail 0
```
**m8 · minore (buco nella prova, il codice oggi fa giusto)** · La prova della colonna misura la finestra da −0,05 a +0,15 s attorno al taglio. Lì c'è solo il colpo sordo.
La nota rovesciata, cioè la metà «il suono annuncia il taglio», non è provata: toglierla o metterla dopo il taglio resta verde. È la scorciatoia 39 del catalogo: due segnali in fila, la prova vede solo il più forte.
Cura: una seconda finestra prima del taglio (da −0,3 a −0,02 s) che deve superare quella da −0,9 a −0,5 s. Più un caso con durate molto diverse per la svolta (es. 1,2 s × 6 poi 4 s × 2).

### Riepilogo
- **Grave:** G1 (gruppi di persone, 27 frasi sbagliate su 28).
- **Minori:** m1 confine del 55% · m2 mezzanotte · m3 orari impossibili · m4 stile verde senza immagini · m5 secondi 0 o negativi nella colonna · m6 traccia Python · m7 `tagli` muto sui piani rotti · m8 prova della colonna che non vede la nota.
- **Regge:** stile, logline, meccanismo, rima, orari in discesa, camere, musica, il caso vero «prima», la colonna su 10 piani strani, e le 2 mutazioni chieste.
- Ricollaudo dopo la riparazione: solo la lente su G1, rilanciando la tabella delle 27 frasi.

---

## Ricollaudo G1 (2026-12-11 17:00)

**In parole semplici.** La riparazione ferma tutte le 28 frasi del primo collaudo: 28 giuste su 28.
Su 30 frasi nuove, scritte come le scriverebbe un regista, ne sbaglia 23: G1 non regge ancora.
Esempio: «a barber shaving a customer», un barbiere che rade un cliente, passa verde.
Esempio opposto: «alle 4 il fornaio accende il forno, di spalle» è rossa, ed è una persona sola.
Il filtro è ancora una lista di parole, solo più lunga: ripara le frasi che gli abbiamo dato e non le altre.

**Cosa non ho verificato.** Non ho ricollaudato m1-m8: il mandato era solo G1. La suite chiude 20 su 20.
Alcune frasi nuove le ho cercate apposta ai bordi del filtro. Quelle che pesano sono le naturali, segnate qui sotto.

### Domanda 1 — la batteria vecchia sul codice nuovo
`node /tmp/claude-0/s/062581800461/scratchpad/c/gruppi.mjs` → **0 sbagliate su 28.** Le 19 frasi con più persone sono rosse, le 9 di soli oggetti verdi.
`node --test creativi/generatore/test/regia.test.mjs` → `# pass 20 # fail 0`.

### Domanda 2 — 30 frasi nuove, nessuna nella tabella della prova
`node /tmp/claude-0/s/062581800461/scratchpad/c/gruppi2.mjs` → **sbagliate 23 su 30.**

**Più persone, dovrebbero essere ROSSE: 15 sbagliate su 16.**
- Verdi senza nessun avviso (11): the owner chats with a regular at the counter · nonno e nipote impastano insieme · a crowded market square on saturday morning · a barber shaving a customer · the pharmacist hands a box of medicine to an old man · a waiter serving a table of four · una mamma col passeggino e il suo bimbo · the baker hands a warm loaf to someone at the door · musicians playing in the square · colleghi che brindano al bancone · the bride and groom in front of the florist.
- Verdi con il solo avviso «può voler dire più persone» (4): the staff of three behind the counter · a couple holding hands under the arcade · kids playing in the square in front of the shop · a family having breakfast at the corner table.
- Giusta (1): a line of people waiting outside the shop → rossa su «people».

**Errore mio.** Le quattro con il solo avviso nascono dalla mia proposta ③ del primo collaudo: «le collettive ambigue sono un avviso».
Distinguevo male. «a couple of croissants» è un oggetto, «a couple holding hands» sono due persone.
La parola è la stessa: cambia quello che viene dopo.

**Una persona sola o soli oggetti, dovrebbero essere VERDI: 8 sbagliate su 14.**
Rosse per sbaglio, con il pezzo che il programma stampa:
- «at 4 am the baker lights the oven, seen from behind» → «4 am the baker». L'orario viene letto come un numero di persone.
- «alle 4 il fornaio accende il forno, di spalle» → «4 il fornaio». Stesso difetto, in italiano.
- «in 1952 the baker opened the shop, an old photo on the wall» → «1952 the baker». L'anno viene letto come una quantità.
- «a chalkboard sign that reads 1 loaf per customer» → «1 loaf per customer». Anche «1» conta come quantità.
- «sei il primo cliente della giornata: una tazza fumante sul banco» → «sei il primo cliente». Qui «sei» è il verbo essere, non il numero.
- «the bread cooks slowly in the wood-fired oven» → «cooks». È il verbo cuocere, non i cuochi.
- «a pair of ladies' shoes in the shop window» → «a pair of ladies». Il possessivo plurale (ladies') non viene escluso.
- «girls' summer dresses on a rail» → «girls». Stesso difetto.
Giuste (6): the baker's floury hands · two cups of coffee · a man's coat next to a woman's umbrella · a single shopkeeper far away · una sola commessa di spalle · a family-run bakery sign.

**Le più pesanti, perché capitano nel lavoro normale:**
- L'orario davanti al fornaio è rosso, in inglese e in italiano. In un filmato «al-contrario» l'orario è il dispositivo stesso.
- «the bread cooks» è rosso: è la descrizione di movimento più ovvia per un forno.
- Un negoziante con un cliente passa verde. Lo stesso per una coppia, i bambini in piazza o il mercato affollato: sono le scene tipiche di una bottega di Piacenza.

### Domanda 3 — Verdetto su G1: NON REGGE
Questo è il **secondo rosso** su G1. Per la regola d'arresto della skill `collaudo`, al terzo rosso non parte un quarto giro: decide Nicola.
**Raccomandazione, una sola: restringere prima del terzo giro.**
1. Il rosso resta solo dove il filtro è preciso: un plurale di persona, o un numero scritto in lettere davanti a una persona.
2. Le cifre, i nomi singolari e le collettive diventano un avviso che il regista deve togliere a mano.
3. La skill dice chiaro che il filtro è una rete, non una garanzia. L'occhio sui fotogrammi resta il controllo vero.
In più si chiudono le classi di falso rosso che costano poco:
- una cifra seguita da am/pm o preceduta da at/alle/in, oppure un anno di quattro cifre;
- «sei» seguito da articolo;
- «cooks» seguito da avverbio o da «in»;
- i possessivi plurali (ladies', girls').
Le 30 frasi entrano nella tabella della prova, nelle due direzioni.
Alternativa scartata: allungare ancora la lista. Ogni giro aggiunge le parole provate e lascia fuori le prossime, e questo ricollaudo lo dimostra.

---

## Terzo collaudo G1 (2026-12-11 17:07)

**In parole semplici.** Il criterio adesso è doppio.
(a) Una scena con più persone deve dare rosso o almeno un avviso, mai verde muto.
(b) Una scena innocua, con soli oggetti o una persona sola, non deve mai essere rossa.
Con questo criterio il filtro sbaglia in tutte e due le direzioni.
- Scene con più persone che passano verdi e mute: 11 su 12, quasi tutte.
- Scene innocue che diventano rosse: 5 su 14.
- Avvisi in più sulle scene innocue: 8 su 14. Solo 1 innocua su 14 resta verde pulita.
L'avviso è al contrario di quello che serve: scatta su 8 innocue su 14 e su 1 sola scena con più persone su 12.
Un avviso che scatta più spesso sulle scene giuste che su quelle sbagliate non informa: chi lo legge impara a ignorarlo.

**Cosa non ho verificato.** La suite chiude 20 su 20. Non ho rifatto le tre mutazioni del costruttore e non ho ricollaudato m1-m8.
Le frasi le ho scelte io: sono frasi da bottega e da regista, ma il campione è di 26 frasi, non una statistica.

### Il comando
`node /tmp/claude-0/s/062581800461/scratchpad/c/gruppi3.mjs` (27 frasi nuove, nessuna nelle tabelle ROSSE_CERTE, ALMENO_AVVISO e MAI_ROSSE).

**Più persone (criterio a)**
La frase di controllo «old men playing cards at the bar table» esce ROSSA su «men», come deve.
Restano 12 frasi vere: **11 su 12 passano verdi e mute**.
- anziani che giocano a carte al tavolino del bar
- the hairdresser cuts a woman's hair in front of the mirror. Il possessivo «woman's» non conta, ma la donna è in scena.
- il parrucchiere taglia i capelli a una signora
- la sarta prende le misure a una sposa
- the regulars sipping espresso at the bar
- a queue forming outside the bakery before dawn
- i due fratelli impastano il pane all'alba
- a little girl holding her grandfather's hand in front of the shop window. Anche qui il possessivo nasconde il nonno.
- twin sisters arranging flowers behind the counter
- the shopkeeper helps her choose a scarf. «her» è un pronome: la cliente c'è, ma non ha nome.
- a pair of elderly sisters sharing a slice of cake

Giusta (1): «the butcher wraps a steak for an old lady» → avviso su «butcher e lady».

**Innocue (criterio b): 5 rosse su 14, 8 avvisi in più su 14**
ROSSE per sbaglio: sono parole di persona usate per descrivere un oggetto.
- «a tray of gingerbread men cooling on the counter» → «men». Gli omini di pan di zenzero, a dicembre.
- «una torta per otto persone su un'alzata di vetro» → «otto persone». La porzione di una torta in pasticceria.
- «due sposi di zucchero in cima alla torta nuziale» → «due sposi». Il cake topper.
- «il cartello «parcheggio riservato ai clienti» davanti alla bottega» → «clienti»
- «la vecchia insegna «Bar degli Amici» sopra la porta» → «Amici». Il nome di un negozio.

Con l'avviso in più (8): «the family recipe book» (family) · «a "staff only" door» (staff) · «the barista serving espresso, seen from behind» (serving) · «the baker mixes flour and water together» (together) · «scarpe da uomo e da donna in vetrina» (uomo e donna) · «regali per la mamma e il papà» (mamma e papà) · «a crowded shelf of jars» (crowded) · «uno scaffale affollato di barattoli» (affollato).
Verde pulita (1): «a single cyclist passing the shop window, far away».

### Verdetto su G1: NON REGGE. È il terzo rosso: per la regola d'arresto non parte un quarto giro
Il perché, in una riga: le parole non contano le persone.
Ogni giro aggiunge le parole della batteria precedente. La batteria successiva ne trova altre, da tutte e due le parti.
Il conto dei tre giri: 27 su 28, poi 23 su 30, ora 16 su 26. Di queste 16, 11 sono gruppi verdi e muti e 5 sono innocue rosse.

**Da decidere per Nicola: semplifica, restringi o continua. Raccomando la prima voce, «restringi».**
1. **Restringi (raccomandato).** La regola delle persone non dà più rosso: resta solo un avviso, dichiarato come rete bucata.
   Il controllo vero è l'occhio sull'immagine chiave nella prova corta, che è già un passo obbligato prima del lancio lungo.
   Costo: quasi niente. Sparisce il falso rosso sulla torta per otto persone. Il gruppo passa come oggi, ma nessuno crede più che il programma lo fermi.
2. **Semplifica.** Si tiene il rosso e si aggiungono eccezioni (gingerbread, «per N persone», «di zucchero», le insegne fra virgolette).
   È il quarto giro della stessa rincorsa: lo sconsiglio.
3. **Continua, ma misurando l'immagine.** Un rilevatore di persone e di volti sull'immagine chiave, prima di animarla.
   È l'unica cura che misura invece di leggere parole. È un pezzo nuovo da costruire e collaudare. Non ho verificato se il generatore si ferma fra immagine e clip.
