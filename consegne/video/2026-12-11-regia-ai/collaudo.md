---
data: 2026-12-11 16:54
pezzo: creativi/generatore/lib/regia.mjs · regia.mjs · suono/colonna-regia.py · test/regia.test.mjs
collaudatore: qa (chi ha costruito non collauda)
verdetto: NON REGGE (un difetto grave: il controllo dei gruppi di persone)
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
