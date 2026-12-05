---
data: 2026-12-04 14:10
oggetto: collaudo indipendente del generatore di video (creativi/generatore/)
collaudatore: qa (chi ha costruito non collauda)
verdetto: BOCCIATO per l'uso su piani nuovi; nessun bloccante per la prima prova firmata sul piano d'esempio
---

# Referto di collaudo: il generatore di video

## In parole semplici

Questo è il collaudo del generatore di video: il programma che da una scaletta fa un reel, cioè il video verticale breve di Instagram.
Il reel è fatto di clip, pezzetti di video di 2-3 secondi, e un giudice automatico sceglie la clip migliore fra tre tentativi.
Ho provato a romperlo senza accendere schede e senza spendere un centesimo.
Ho usato il ComfyUI finto, clip costruite apposta e copie del codice con difetti messi di proposito.

Ho trovato 19 difetti: 8 gravi e 11 minori. Nessuno è bloccante per la prima prova firmata sul piano di Pane Quotidiano.
I nomi dei nodi di ComfyUI, la cosa che temevi di più, sono giusti: li ho confrontati col codice vero alle versioni fissate.

I tre difetti che contano di più:
- **Il reel esce verde anche quando il giudice ha bocciato tutte le clip di una scena.** Il riquadro bianco sbagliato apposta finisce nel reel, e il controllo dice verde.
- **Il giudice non vede un oggetto che compare piano piano.** Un riquadro bianco che appare in mezzo secondo prende 100 su 100.
- **Una scritta con il segno di percentuale sparisce.** «Sconto 20%» non viene disegnata, e il reel esce verde lo stesso.

## Cosa cambia per te

La promessa del LEGGIMI, «il giudice scarta quelle sbagliate e il reel esce verde», regge solo nel caso facile.
Il caso facile è una clip sbagliata su tre, con il difetto che compare di colpo. È proprio il difetto che il ComfyUI finto produce.
Se le tre clip sono tutte sbagliate, o se il difetto compare piano, il reel sbagliato esce verde.

Per la prima prova firmata (2,50 dollari, piano d'esempio) basta la regola del LEGGIMI: la clip vincente si guarda a schermo intero prima del montaggio.
Su piani nuovi, invece, tre difetti toccano i soldi.
Il tetto firmato non arriva mai alla scheda.
Un piano con sei varianti si ferma a metà ed esce dicendo «tutto bene».
Un «secondi» scritto fra virgolette fa clip sei volte più lunghe di quelle contate nel preventivo.

## Cosa devi fare

Niente, adesso. I difetti vanno al costruttore, cioè la sessione che ha scritto il generatore.
Prima di usarlo su un piano diverso da quello d'esempio vanno chiusi gli otto gravi (G1-G8).
Per ognuno c'è la correzione proposta e il comando che deve diventare verde.

## Cosa non ho verificato

- **La scheda vera.** Non l'ho accesa, come da mandato. Che i modelli si scarichino, che la versione di torch sulla scheda vada d'accordo con la versione fissata di ComfyUI, e quanto tempo ci vuole davvero: lo dice solo la prova firmata.
- **I nomi dei nodi li ho controllati leggendo il codice sorgente**, non facendo girare ComfyUI. Confidenza alta, ma non è un'esecuzione.
- **I volti.** Il giudice non l'ho provato sui volti: qui non c'è nessuna foto con un volto da usare.
- **Lo scarico dei modelli** (ripresa dopo una caduta di rete), le riprese HDR dell'iPhone e la porta della prova finta che può scontrarsi con un'altra prova: li ho letti nel codice, non li ho provati. Sono nell'elenco in fondo.

---

## Dettagli tecnici

Ambiente: copia del generatore in `/tmp/claude-0/s/918036872645/scratchpad/collaudo-gen/gen` (identica al deposito, nessuna modifica), `studio-social` copiato accanto come cartella vera. Node 22.23, Python 3.13, OpenCV 4.14, ffmpeg 6.1.1. Macchina carica (load 17-23 su 4 core).
Nel seguito `S=/tmp/claude-0/s/918036872645/scratchpad/collaudo-gen` e `G=/home/user/ad-mycity/creativi/generatore`.
Strumenti miei, tutti in `S`: `prepara-mini.mjs` (prepara un lavoro come `prova-finta`, senza lanciarlo, e scrive `piano-cf.json`), `finto/comfy_finto_var.py` (il ComfyUI finto con due manopole: `DIFETTO_MOD` = ogni quante clip veloci sbagliare, 3 di serie; `ERRORE_MOD`/`ERRORE_RESTO` = quali clip far fallire), `piani/mini.json` e `piani/mini2.json`, `giudice-prove/fai-clip.sh` e `giudice-prove/vota.py`, `attacco-*.mjs`, `mutanti.sh`.

Prima cosa fatta: la batteria del costruttore sulla copia, prova finta compresa → **23 su 23 verdi** (`node --test $S/e2e/gen/test/generatore.test.mjs`, con la porta spostata in 8900-9500 come chiesto). Il costruttore ha consegnato una cosa che gira; i difetti sotto sono quello che le prove non guardano.

### Riassunto in ordine di gravità

| Codice | Gravità | In una riga |
|---|---|---|
| G1 | grave | scena bocciata dal giudice (`da_rifare`) montata lo stesso: reel verde col difetto visibile |
| G2 | grave | il giudice non vede un oggetto che compare in dissolvenza (0,5-2 s): voto 100 |
| G3 | grave | il giudice valuta anche la coda che il montaggio butta: sceglie la clip col difetto visibile |
| G4 | grave | scritte con `%` spariscono, `%{n}` diventa un numero, `\` sparisce: reel verde |
| G5 | grave | il tetto non arriva alla scheda; freno fisso a 90 minuti; piani normali che non possono finire escono con 0 |
| G6 | grave | i tipi non sono controllati: `"secondi": "2"` spegne il controllo della durata e fa 337 fotogrammi invece di 53; il preventivo ignora la lunghezza delle clip |
| G7 | grave | ripartire dopo l'ingrandimento: `vincitrice.mp4` giudicata come variante → crash; la piena si perde; `finito` resta vero |
| G8 | grave (legale) | il consenso non si chiede proprio sulle riprese vere di persone vere |
| G9 | minore | una variante che fallisce ferma tutto il giro |
| G10 | minore | id delle scene non validati: un numero fa cadere la scheda dopo l'immagine già pagata |
| G11 | minore | altri campi non validati (varianti, eroe, camera `constructor`, file non immagine) |
| G12 | minore | negazioni e parole-richiamo che passano il controllo |
| G13 | minore | scritta di 4 righe fermata solo al montaggio; parola lunga (un indirizzo) esce dai bordi a reel verde |
| G14 | minore | montaggio: ripresa senza audio, piano muto, ripresa corta, `da` oltre la fine: tutti scoperti solo alla fine |
| G15 | minore | giudice: clip ferma e sfarfallio del 5% prendono 80, «buona» |
| G16 | minore | `controllaReel`: uscita 0 senza referto vale «forma verde» (verde muto) |
| G17 | minore | `--tetto Infinity` e `--tetto 1e308` accettati; `--tetto 2,5` dice «manca il tetto» |
| G18 | minore | prove: 14 mutanti su 18 sopravvivono; il finto non conosce 3 ingressi obbligatori di RIFE |
| G19 | minore | una cartella temporanea con `:` o apostrofo rompe le scritte |

---

### G1 · grave · Il reel esce verde con una scena che il giudice ha bocciato

**Come riprodurlo** (le tre clip veloci tutte sbagliate; `pane` è eroe, `verdura` no):
```bash
cd /tmp/claude-0/s/918036872645/scratchpad/collaudo-gen
rm -rf run2 && node prepara-mini.mjs piani/mini2.json run2
DIFETTO_MOD=1 python3 finto/comfy_finto_var.py --comfy run2/comfy --porta 9138 &
(cd run2 && python3 scheda/esegui.py --lavoro lavoro.json --comfy comfy --url http://127.0.0.1:9138 --salta-scarico --pausa 0.2); echo "esegui=$?"
node gen/genera.mjs monta run2/piano-cf.json --uscite run2/uscite --uscita run2/reel.mp4; echo "monta=$?"
node /home/user/ad-mycity/creativi/studio-social/controlla-reel.mjs run2/reel.mp4 --json; echo "controllo=$?"
ffmpeg -loglevel error -y -ss 3.8 -i run2/reel.mp4 -frames:v 1 run2/f3.8.png
```
**Cosa succede.** `esegui.py` esce 0 con `{"pane": "buona", "verdura": "da_rifare"}`. `verdura` ha tre varianti a 40 («qualcosa compare o si deforma (5.9%)»). Vince `v1.mp4` (40), che viene ingrandita in `vincitrice.mp4`. `monta` esce 0, il controllo della forma esce 0 con `rossi: []`. Nel reel a 3,8 s c'è il riquadro bianco: luminosità media nella zona 252,9 contro 149,3 a 2,5 s.
**Cosa dovrebbe succedere.** Una scena `da_rifare` o `mancante` non va nel reel senza una scelta esplicita. `monta` deve uscire 1 e dire quale scena rifare.
**Dove.** `scheda/esegui.py:180` (lo stato si scrive) e `:202-206` (si ingrandisce anche se `da_rifare`); `lib/montaggio.mjs:157-163` (`sorgenti` guarda solo se il file esiste); `genera.mjs:196-203` (`monta` non legge `esito.json`); `genera.mjs:150-153` (la prova finta stampa lo stato e non lo usa).
**Correzione.** `monta` legge `<uscite>/../esito.json` e rifiuta (uscita 1) ogni scena generata con stato diverso da `buona`, salvo un `--accetta-da-rifare <scena>` scritto a mano. `esegui.py` esce con un codice diverso da 0 se una scena non è `buona`. Prova nuova: questo stesso giro con `DIFETTO_MOD=1` deve far diventare rosso `monta`.

### G2 · grave · Il giudice non vede un oggetto che compare in dissolvenza

**Come riprodurlo:**
```bash
cd /tmp/claude-0/s/918036872645/scratchpad/collaudo-gen/giudice-prove && ./fai-clip.sh
python3 vota.py ../gen/giudice pulita.mp4:avanti-lento comparsa-0.5.mp4:avanti-lento comparsa-1.0.mp4:avanti-lento comparsa-lenta.mp4:avanti-lento
```
**Cosa succede.** Un riquadro bianco grande quanto il 6% dell'immagine compare in dissolvenza: in 0,5 s, in 1 s, in 2 s. Tutte e tre le clip prendono **100, «nessun difetto misurabile», comparsa=0.0**. Il riquadro che compare di colpo (la prova del costruttore, e il difetto del finto) prende invece 40.
**Perché.** La comparsa si misura solo fra due fotogrammi vicini, con la soglia `err > 38`. In una dissolvenza di 8 fotogrammi la differenza per passo è circa 255/8 ≈ 32, sotto la soglia, e non scatta mai. I difetti veri dei modelli video spesso «si materializzano» in più fotogrammi. Il giudice è tarato proprio sul difetto che il finto sa fare.
**Dove.** `giudice/giudice.py:76-78` (errore e soglia per coppia di fotogrammi) e `:105` (picco meno mediana).
**Correzione.** Si aggiunge una misura a distanza lunga: fotogramma k contro k−8 (circa mezzo secondo), allineati col flusso composto o con un'omografia globale. Oppure si sommano gli errori non spiegati su una finestra scorrevole di 8 fotogrammi. Prova nuova: `comparsa-0.5.mp4` e `comparsa-lenta.mp4` devono stare sotto la soglia 60, e `panoramica.mp4` deve restare sopra.

### G3 · grave · Il giudice valuta la coda che il montaggio taglia, e sceglie la clip sbagliata

**Come riprodurlo** (dopo `fai-clip.sh`):
```bash
cd /tmp/claude-0/s/918036872645/scratchpad/collaudo-gen/giudice-prove
python3 vota.py ../gen/giudice difetto-in-coda.mp4:avanti-lento difetto-dentro.mp4:avanti-lento
```
**Cosa succede.** `difetto-in-coda` è pulita nei primi 2,4 s, con un difetto grosso solo dopo: prende **40**. `difetto-dentro` ha un difetto più piccolo a 1,0 s, dentro i 2 secondi che vanno nel reel: prende **91**. Per una scena da 2 s il giudice sceglie quella col difetto visibile.
Sulla scheda la clip di una scena da 2 s dura 3,3 s: 53 fotogrammi, raddoppiati da RIFE, a 32 al secondo. Il montaggio ne usa i primi 2 s e butta il 39% finale. Il commento in `lib/lavoro.mjs:173` dice proprio che «la clip lunga deriva solo in coda».
**Dove.** `scheda/esegui.py:175` e `:194` chiamano `giudica` senza i secondi. `lavoro.json` li ha (`giudizio.scene.<id>.secondi`, `lib/lavoro.mjs:198`), ma nessuno li legge. `giudice/giudice.py:117` non accetta una durata.
**Correzione.** `giudica(percorso, camera, persone, secondi)` analizza solo i fotogrammi in `[0, secondi + 0,2]`. `esegui.py` gli passa `info['secondi']`. Prova nuova: con `secondi=2`, `difetto-in-coda` deve battere `difetto-dentro`.

### G4 · grave · Le scritte con «%» spariscono, «%{n}» diventa un numero

**Come riprodurlo:**
```bash
cd /tmp/claude-0/s/918036872645/scratchpad/collaudo-gen && node attacco-scritte.mjs
```
**Cosa succede** (ffmpeg esce sempre 0; conto i pixel bianchi della scritta):
- «Sconto 20%» → **0 pixel**, con l'avviso `Stray % near ''`: la scritta non c'è;
- «Pane al 100% italiano» → **0 pixel**: sparita;
- «Il 50%{n} di sconto» → disegnata come «Il 500 di sconto», perché `%{n}` diventa il numero del fotogramma;
- «Forno\Pane» → disegnata come «FornoPane».

Apostrofo, due punti, virgolette e € vanno bene. Il controllo della forma non legge le scritte, quindi il reel esce verde senza il prezzo o con il prezzo sbagliato. Il segno di percentuale nelle promozioni di un negozio è il caso normale («-20%», «100% italiano»).
**Dove.** `lib/montaggio.mjs:174` (le scritte) e `:180` (la filigrana): `drawtext` con `textfile=`, senza `expansion=none`.
**Correzione** (provata): si aggiunge `expansion=none:` prima di `textfile=` in entrambi i `drawtext`. Con la correzione «Sconto 20%» fa 8141 pixel e «Pane al 100% italiano» ne fa 14422. Si verifica con `node attacco-scritte-corretto.mjs`. Prova nuova: una scritta con `%` deve disegnare più di 0 pixel nella zona delle scritte.

### G5 · grave · Il tetto firmato non arriva alla scheda; il freno a 90 minuti non è legato al preventivo

**Come riprodurlo:**
```bash
grep -c tetto /home/user/ad-mycity/creativi/generatore/scheda/esegui.py      # 0: la scheda non legge il tetto
cd /tmp/claude-0/s/918036872645/scratchpad/collaudo-gen && node attacco-soldi.mjs
# un lavoro senza tetto (quello della prova finta) gira sulla scheda senza obiezioni, e il freno a tempo esce 0 a lavoro incompleto:
rm -rf run4 && mkdir run4 && cp -r run2/lavoro.json run2/ingressi run2/scheda run2/giudice run4/
python3 gen/prova/comfy_finto.py --comfy run1/comfy --porta 9137 &
(cd run4 && python3 scheda/esegui.py --lavoro lavoro.json --comfy ../run1/comfy --url http://127.0.0.1:9137 --salta-scarico --pausa 0.2 --max-minuti 0.03); echo "esegui=$?"
```
**Cosa succede.**
- `esegui.py` non legge mai `tetto` né `preventivo`. Un `lavoro.json` con `"tetto": null`, come quello scritto da `prova-finta` con i collegamenti veri ai modelli, gira fino in fondo: l'ho fatto girare io tre volte. Il LEGGIMI dice che «la scheda non si accende senza un tetto di spesa scritto», ma lo fa rispettare solo il comando `prepara`.
- Il freno a runtime è `--max-minuti 90`, fisso, e `COME-SI-LANCIA.txt` non lo cambia. Il preventivo di piani che il controllo dichiara buoni lo supera. Con le stime del costruttore il preventivo conta 10 minuti di preparazione, che girano in `avvia.sh` fuori dall'orologio di `esegui.py`:
  - esempio con 6 varianti: 108 min, 1,22 $, «tetto OK» → circa 98 min dentro `esegui.py`;
  - 5 scene generate e 3 varianti: 110 min, 1,24 $ → circa 100 min;
  - 5 scene generate e 6 varianti: 158 min, 1,60 $.

  Tutti e tre si fermano a 90 minuti con delle scene mai generate.
- Quando il tempo finisce, `esegui.py` esce **0**, scrive `"finito": true` e lascia la scena `mancante`. Nella prova `run4`: `{"pane": "buona", "verdura": "mancante"}`, uscita 0. Chi lancia la scheda vede «tutto bene».
- L'ingrandimento non guarda l'orologio (`esegui.py:202-208`). Il controllo del tempo sta solo fra una clip e l'altra, quindi un grafo partito a 89 minuti può durare altri 30 (`--attesa-max 1800`).

**Dove.** `scheda/esegui.py:26`, `:130`, `:157`, `:185`, `:202-213`; `genera.mjs:51-58` (`COME-SI-LANCIA.txt`); `lib/conto.mjs:104-109`.
**Correzione.**
1. `esegui.py` all'avvio rifiuta (uscita 2) se `tetto` è nullo o se `preventivo.totale > tetto`.
2. I minuti massimi si calcolano dal tetto e dal prezzo orario vero della scheda, passato da chi la noleggia: `--prezzo-ora`, minuti = tetto / prezzo × 60 meno un margine. Valgono anche per piene e ingrandimento.
3. Se il tempo finisce con scene mancanti, l'uscita è diversa da 0 e l'esito dice `"finito": false, "incompleto": [...]`.
4. `prepara` rifiuta un lavoro il cui preventivo, tolta la preparazione, supera i minuti che la scheda concederà.

Prova nuova: `esegui.py` su un `lavoro.json` con `tetto: null` deve uscire diverso da 0 prima di scaricare.

### G6 · grave · «secondi» fra virgolette passa tutto e moltiplica la clip; il preventivo ignora la lunghezza

**Come riprodurlo** (sul codice del deposito, in sola lettura):
```bash
G=/home/user/ad-mycity/creativi/generatore; P="import {controllaPiano} from '$G/lib/piano.mjs'; import {preparaLavoro} from '$G/lib/lavoro.mjs'; import {readFileSync} from 'node:fs'; const p=JSON.parse(readFileSync('$G/esempi/pane-quotidiano.json','utf8'));"
node --input-type=module -e "$P p.scene[0].secondi='2'; const L=preparaLavoro(p); console.log(controllaPiano(p).errori, L.clip.filter(c=>c.scena==='pane').map(c=>c.grafo['13'].inputs.length), L.preventivo.totale)"
node --input-type=module -e "$P p.scene[0].secondi='2'; p.scene[1].secondi=20.5; p.scene[2].secondi=20.5; console.log('errori', controllaPiano(p).errori, 'durata vera', p.scene.reduce((a,s)=>a+Number(s.secondi),0))"
cd /tmp/claude-0/s/918036872645/scratchpad/collaudo-gen && node attacco-soldi.mjs
```
**Cosa succede.**
- Con `"secondi": "2"` il controllo dà 0 errori, ma la clip ha **337 fotogrammi invece di 53**. Il motivo: `"2" + 1` fa `"21"`, e `Math.max(3.4, "21")` fa 21 secondi. Il preventivo resta 1,01 $. Sei volte i fotogrammi per ogni variante e per la piena, a 720×1280 su una 5090: con ogni probabilità finisce la memoria e il giro si ferma (vedi G9).
- Con una sola durata scritta fra virgolette, il totale diventa una stringa (`"0220.520.5..."`, cioè NaN), e i confronti con 9 e 30 sono falsi: **un piano da 47,5 s passa senza errori**.
- Anche con numeri giusti il preventivo non dipende dalla lunghezza della clip. Una scena generata di 8 s (permessa, solo con un avviso) fa 145 fotogrammi contro 53, e il preventivo resta 1,01 $. Qui la stima sbaglia verso il basso.
- Il caso contrario: per le scene normali da 2-2,5 s le clip hanno 53-57 fotogrammi, e il preventivo ne conta 81. Qui la stima sbaglia verso l'alto, cioè dalla parte prudente. Il commento in `lavoro.mjs:173` («~81 fotogrammi anche per una scena di 2 s») non corrisponde al codice.

**Dove.** `lib/piano.mjs:43` (`!(s.secondi > 0)` accetta `"2"`, `true`, `[2.5]`), `:65-69` (somma con le stringhe); `lib/lavoro.mjs:174`; `lib/conto.mjs:104-107` (secondi per clip fissi).
**Correzione.** Il piano accetta solo `typeof s.secondi === 'number' && Number.isFinite(s.secondi)`, e lo stesso vale per `da`. Per le scene generate si mette un massimo duro, per esempio 4 s: oltre si spezzano in due scene. Il preventivo scala i secondi per clip con `fotogrammi / 81`. Prove nuove: `secondi: "2"` deve essere un errore; il preventivo di una scena generata da 4 s deve superare quello da 2 s.

### G7 · grave · Ripartire dopo l'ingrandimento rompe il lavoro

**Come riprodurlo** (dopo G1, sullo stesso `run2` già finito):
```bash
cd /tmp/claude-0/s/918036872645/scratchpad/collaudo-gen/run2
DIFETTO_MOD=1 python3 ../finto/comfy_finto_var.py --comfy comfy --porta 9138 &   # se non è già acceso
python3 scheda/esegui.py --lavoro lavoro.json --comfy comfy --url http://127.0.0.1:9138 --salta-scarico --pausa 0.2; echo "uscita=$?"
```
**Cosa succede.** Il filtro delle varianti prende anche `vincitrice.mp4`: comincia per `v`, finisce per `.mp4` e non ha `_`. Il giudice la vota: 100 contro i 40 delle varianti, quindi vince. Il dizionario della scena viene riscritto da capo: la `piena` e `ingrandita` si perdono, e le piene vengono saltate perché `vincitrice.mp4` non è `vN.mp4`. Poi l'ingrandimento lavora con `vincitrice.mp4` come ingresso e come uscita: ffmpeg risponde «Output … same as Input #0 - exiting», `CalledProcessError`, **uscita 1**. Intanto `esito.json` resta con `"finito": true` dal giro prima.
Con SeedVR2 sulla scheda vera, lo stesso file letto e scritto insieme può rovinarsi (non provato).
Nella ripartenza senza vincitrice nuova (`run1`) l'ingrandimento si rifà comunque: i secondi di ingrandimento passano da 42,5 a 81,0. Sulla scheda sono 312 s stimati per scena, non messi nel preventivo.
Il docstring promette che «se il programma si ferma, si riparte da dove era». Per le clip regge: nessuna clip viene rigenerata. Dopo l'ingrandimento no.
**Dove.** `scheda/esegui.py:171` (filtro), `:179` (riscrive la scena), `:203` e `:206` (ingresso uguale all'uscita), `:211` (`finito` non si azzera all'avvio).
**Correzione.**
1. Le varianti si filtrano con `re.fullmatch(r'v\d+\.mp4', f)`.
2. Una scena già giudicata con gli stessi file non si rigiudica; se si rigiudica, si tengono `piena` e `ingrandita`.
3. L'ingrandimento scrive in `vincitrice.tmp.mp4` e poi rinomina.
4. All'avvio `finito = False`.

Prova nuova: due giri di fila sul finto. Il secondo deve uscire 0 con la stessa vincitrice, senza rifare l'ingrandimento.

### G8 · grave (legale) · Il consenso non si chiede sulle riprese vere

**Come riprodurlo:**
```bash
G=/home/user/ad-mycity/creativi/generatore; node --input-type=module -e "import {controllaPiano} from '$G/lib/piano.mjs'; import {readFileSync} from 'node:fs'; const p=JSON.parse(readFileSync('$G/esempi/pane-quotidiano.json','utf8')); p.scene[1].persone=true; console.log(controllaPiano(p).errori)"
```
**Cosa succede.** Esce `[]`. La scena `mani`, una ripresa vera, con `persone: true` e senza `consenso` passa. Il controllo del consenso c'è solo per le persone generate dal modello, che non hanno diritti d'immagine. Sulle persone vere del negozio, quelle per cui il consenso serve davvero, si salta, eppure il LEGGIMI le mette al centro del reel. In più `persone: "true"` (stringa) o `persone: 1` passano senza consenso anche sulle scene generate.
**Dove.** `lib/piano.mjs:44-47`: il `return` delle scene vere arriva prima del controllo a `:62`, che chiede `=== true`.
**Correzione.** Il controllo del consenso si sposta prima del `return`. Sulle scene vere `persone` diventa obbligatorio e booleano: con `true` serve `consenso`. Prova nuova: scena vera con `persone: true` e senza `consenso` → errore. Il testo del consenso va fatto rivedere da legale-privacy.

---

### G9 · minore · Una variante che fallisce ferma tutto il giro

`ERRORE_MOD=3 ERRORE_RESTO=2 python3 finto/comfy_finto_var.py --comfy run3/comfy --porta 9139 &`, poi `esegui.py` su una copia di `run1` (vedi `S/run3`). La variante `v2` di `pane` fallisce con «CUDA out of memory (finto)». Risultato: **uscita 1**, traceback, `v3` mai tentata, niente giudizio. `v1`, che era buona, resta senza vincitrice, ed `esito.json` non ha `finito`.
Il lato buono: non consegna una vincitrice rotta, e ripartendo le clip fatte non si rifanno.
Il lato cattivo: se l'errore si ripete (memoria finita, vedi G6) il giro intero è perso, e la scheda continua a costare finché qualcuno non se ne accorge.
Se falliscono tutte le varianti, si ferma alla prima, nello stesso modo.
**Dove:** `scheda/esegui.py:144`, `:161`, `:190` (nessun `try` per variante).
**Correzione:** un `try` per variante che segna `{"errore": ...}` in `esito.d['clip']` e passa alla successiva. Il giudizio usa le varianti riuscite, e la scena senza varianti diventa `mancante` con uscita diversa da 0.

### G10 · minore · Gli id delle scene non sono validati

```bash
cd /tmp/claude-0/s/918036872645/scratchpad/collaudo-gen
node gen/genera.mjs controlla piani/mini-num.json          # ✅ «si può generare»
rm -rf run5 && node prepara-mini.mjs piani/mini-num.json run5
python3 gen/prova/comfy_finto.py --comfy run1/comfy --porta 9137 &
(cd run5 && python3 scheda/esegui.py --lavoro lavoro.json --comfy ../run1/comfy --url http://127.0.0.1:9137 --salta-scarico --pausa 0.2); echo $?
```
Con `"id": 1` (numero) il controllo passa. Sulla scheda l'immagine chiave viene generata e pagata (`mini-num_1_chiave_00001_.png`), poi `os.path.join(uscite, 1)` → `TypeError`, uscita 1.
Con `"id": "../fuori"` o `"a/b"` il controllo passa e i file finiscono fuori da `uscite/`. `scriviLavoro` scrive in `ingressi/<id con />`, mentre `esegui.py:138` legge `basename(...)`, cioè un file diverso.
**Dove:** `lib/piano.mjs:39-41`. **Correzione:** stessa regola dell'id del piano, `/^[a-z0-9-]+$/` e di tipo stringa.

### G11 · minore · Altri campi non validati

Riprodurre con `cd $S && node attacco-piano.mjs`, e per la camera:
`node --input-type=module -e "$P p.scene[0].camera='constructor'; import('$G/lib/piano.mjs').then(m=>console.log(controllaPiano(p).errori, m.promptScena(p.scene[0]).positivo))"`

- `varianti: "tre"` → 0 errori, **0 clip**, preventivo 0,79 $: si pagano preparazione e scarico per niente.
- `varianti: 0`, `-5` o `100` vengono portati in silenzio a 1 o a 6; `2.5` dà 2.
- `eroe: "false"` (stringa) vale vero e aggiunge le piene.
- `camera: "constructor"`, `"toString"` o `"__proto__"` passano (`in` guarda anche il prototipo), e nel prompt al modello finisce `function Object() { [native code] }`.
- `immagine` e `video` con `../../` o percorsi assoluti passano: `scriviLavoro` copia qualunque file (anche non immagine, per esempio un `.txt` o un `.heic` dell'iPhone) nella cartella che va sulla scheda.
- `prompt` come array, o una scena `null`, fanno cadere `controllaPiano` con un `TypeError` (uscita 2).
- `secondi: true` o `[2.5]` passano; `da: -3`, `"abc"` o `1000` passano (vedi G14).

**Dove:** `lib/piano.mjs:32-63`, `lib/lavoro.mjs:153`, `genera.mjs:47-51`.
**Correzione:** uno schema esplicito dei tipi (numero finito, intero 1-6, booleano, stringa da elenco con `Object.hasOwn(CAMERA, …)`), estensioni ammesse per le foto (png, jpg, webp), percorsi relativi senza `..`.

### G12 · minore · Negazioni e parole-richiamo che passano

`cd $S && node attacco-piano.mjs`. Passano: «nobody in the shop», «don't show hands», «free of people», «devoid of humans», «zero people», «people absent», «senz'anima viva»; poi «lettering», «words on the wall», «typography», «brand name»; poi «f2.8», «85-mm»; poi «afterwards», «while … next». Vengono fermate: «no-one», «nessuno», «human face», «50 mm», «50mm», «and then».
**Dove:** `lib/piano.mjs:21-23`. **Correzione:** allargare le tre espressioni (`nobody|none|nothing|n't|free of|devoid|absent|zero|senz'`; `letter\w*|words?|typograph\w*|brand|label|caption|menu`; `f\s?\/?\s?\d`, `\d{2,3}\s?-?mm`; `afterwards|next|followed by|later`). Restano euristiche: lo dice anche il LEGGIMI.

### G13 · minore · Scritte: una troppo lunga si scopre solo al montaggio; una parola lunga esce dai bordi

- `node --input-type=module -e "$P p.scene[0].scritta='Il pane di stamattina appena sfornato dal nostro forno a legna'; import('$G/lib/montaggio.mjs').then(m=>{console.log('controllo', controllaPiano(p).errori); try{m.aCapo(p.scene[0].scritta)}catch(e){console.log('montaggio:', e.message)}})"`. Il controllo esce `[]`, il montaggio «scritta troppo lunga». Si scopre dopo il giro pagato. Il rimontaggio è gratis, ma il LEGGIMI promette il controllo «prima di spendere un centesimo».
- `cd $S && node attacco-larghezza.mjs`. «www.mycity.it/panequotidiano», una parola sola di 28 caratteri: `aCapo` non la spezza e il testo occupa le colonne **0..1079 su 0..1079**, cioè esce dal fotogramma da tutti e due i lati. Il reel resta verde. Un indirizzo nella chiusura è un caso normale.

**Dove:** `lib/montaggio.mjs:140-148`; `lib/piano.mjs` non chiama `aCapo`. **Correzione:** `controllaPiano` chiama `aCapo` (da spostare in un modulo comune) e rifiuta le parole più larghe di circa 24 caratteri, oppure misura la larghezza in pixel col font.

### G14 · minore · Montaggio: quattro errori scoperti solo alla fine

Comando: `cd $S && node attacco-montaggio.mjs`, che usa `monta()` diretto su scene vere finte.
- Ripresa **senza audio** con `"suono": "ripresa"` → errore dopo 93 s di codifica video: «ffmpeg fallisce (audio): … Stream specifier ':a' … matches no streams». Il testo è chiaro solo per chi conosce ffmpeg, e non dice quale scena.
- **Nessun audio** (né musica, né voce, né suoni) → «nessun audio: serve almeno…», ma dopo 102 s di codifica video. Il controllo del piano passa: `node --input-type=module -e "$P delete p.musica; p.scene.forEach(s=>delete s.suono); console.log(controllaPiano(p).errori)"` → `[]`.
- **`da` oltre la fine** della ripresa (da 10 s su un file da 4,5 s) → montato: video 2,0 s, audio 5,0 s. Il cancello vero lo dà **rosso** (durata, tracce): preso, ma senza dire quale scena.
- **Ripresa più corta** dei secondi chiesti (8 s chiesti su un file da 4,5 s) → video 9,5 s, audio 13 s; cancello **rosso** (tracce). Preso, ma le scritte e i suoni delle scene dopo sono sfasati, e il messaggio non nomina la scena.
- Percorsi con spazi: reggono (vedi «Cose che reggono»).

**Correzione:** tutti e quattro si possono fermare nel controllo del piano con un `ffprobe` delle riprese vere: durata ≥ `da + secondi`, flusso audio presente se `suono: "ripresa"`, almeno una fonte audio.

### G15 · minore · Giudice: clip ferma e sfarfallio passano come «buona»

Comando: `cd $S/giudice-prove && python3 vota.py ../gen/giudice ferma.mp4:avanti-lento sfarfallio.mp4:avanti-lento`.
- Una clip del tutto immobile prende **80**, stato `buona` (la soglia è 60). È il difetto «l'acceleratore a 4 passi toglie il movimento», che il giudice dichiara di misurare.
- Una luce che salta del 5% a ogni fotogramma (sfarfallio 13,9) prende **80**, `buona`. È ben visibile a occhio.

**Dove:** `giudice/giudice.py:132-135` (fermo 20 punti fissi; sfarfallio `(x−6)·2,5`). **Correzione:** fermo con penalità almeno 45 (sotto soglia da solo); sfarfallio con pendenza più alta, per esempio `(x−4)·5`.

### G16 · minore · `controllaReel`: uscita 0 senza referto vale «forma verde»

Me ne sono accorto da solo. Nel mio primo allestimento `studio-social` era un collegamento simbolico. Lì `controlla-reel.mjs` non riconosce di essere il programma principale (`controlla-reel.mjs:459` confronta `import.meta.url` col percorso non risolto), non stampa niente ed esce 0. `controllaReel` restituisce `{esito: 0, referto: null}`, e `monta` stampa «✅ forma verde» su un reel con 2 s di video e 5 s di audio, che il cancello vero dà rosso.
Prova: `ln -s /home/user/ad-mycity/creativi/studio-social $S/ss-link && node $S/ss-link/controlla-reel.mjs $S/mont-B_da_oltre_la_fine.mp4 --json; echo $?` → niente in uscita, codice 0.
**Dove:** `lib/montaggio.mjs:256-260`; `genera.mjs:157-159` e `:201-203`. **Correzione:** è verde solo se `esito === 0 && referto && referto.misure`; altrimenti rosso con «il controllo della forma non ha guardato niente». È la legge del collaudo: zero cose esaminate non è mai verde.

### G17 · minore · Tetto: Infinity e numeri enormi accettati; la virgola italiana confonde

`cd $G && node genera.mjs prepara esempi/pane-quotidiano.json --tetto Infinity --cartella $S/lav-t; echo $?` → **0**. In `lavoro.json` c'è `"tetto": null` (JSON non sa scrivere Infinity), mentre `COME-SI-LANCIA.txt` dice «tetto firmato Infinity $». Con `--tetto 1e308` esce 0 anche lui. Con `--tetto 2,5`, che è come lo scrive un italiano, esce 1 dicendo «manca il tetto», che è falso: il tetto c'è, ma con la virgola.
Reggono: niente, `0`, `-1`, `abc` → uscita 1 e niente scritto.
**Dove:** `genera.mjs:185-188`, `lib/conto.mjs:44`. **Correzione:** `Number.isFinite(tetto) && tetto > 0 && tetto <= 20`, cioè un massimo per prova da far firmare a Nicola. La virgola si accetta come punto, oppure il messaggio dice «scrivi 2.5».

### G18 · minore · Le prove: 14 mutanti su 18 sopravvivono

Comando: `cd $S && ./mutanti.sh`. Ogni mutante è una copia con un difetto messo apposta; girano le prove veloci, senza la prova finta.

| Mutante | Esito |
|---|---|
| RIFE senza `dtype` (ingresso obbligatorio alla versione fissata) | sopravvive |
| RIFE con `rife999.pth` (non esiste) | sopravvive |
| CLIPLoader `type: 'wan22'` (non esiste) | sopravvive |
| positivo e negativo scambiati nei due campionatori | sopravvive |
| SaveVideo `format: 'mp4v', codec: 'xvid'` | sopravvive |
| campionatore `eulero` | sopravvive |
| LoRA veloce messa anche sul passaggio pieno | sopravvive |
| preventivo senza le piene | sopravvive |
| preventivo senza gli ingrandimenti | sopravvive |
| fotogrammi raddoppiati | sopravvive |
| soglia della comparsa 6 volte più alta (0,05) | sopravvive |
| suoni delle scene senza ritardo (tutti al secondo 0) | sopravvive |
| musica allo stesso volume con e senza voce | sopravvive |
| zona sicura bassa dal 30% al 5% | sopravvive: la prova legge la costante e la confronta con sé stessa |
| piene su tutte le scene | ucciso |
| negazione spenta | ucciso |
| consenso spento | ucciso |
| comparsa del giudice spenta | ucciso |

Il mutante più caro: il ComfyUI finto conosce solo 7 ingressi obbligatori di `RIFE VFI` (`prova/comfy_finto.py:35`). Alla versione fissata ne servono 10: mancano `dtype`, `torch_compile` e `batch_size`. Oggi il grafo li manda tutti e tre, ma se uno sparisse le prove resterebbero verdi e l'errore arriverebbe sulla scheda pagata. Il finto non controlla nemmeno i valori ammessi (tipi del CLIPLoader, campionatori, formati) né i tipi dei collegamenti.
La prova finta da cima a fondo, invece, uccide il mutante «vince la variante peggiore» (`min` al posto di `max` in `esegui.py:178`): «verdura: ha vinto v3.mp4, che era sbagliata apposta». Regge.
**Correzione:** in `comfy_finto.py`, `NODI` si genera dagli `INPUT_TYPES` veri alle versioni fissate, con elenchi dei valori ammessi. Le prove fissano i numeri: preventivo del piano d'esempio uguale a una cifra scritta, zona sicura uguale a 0,30 scritto, soglia di comparsa provata con un difetto piccolo (1,5%).

### G19 · minore · Una cartella temporanea con «:» o apostrofo rompe le scritte

`cd $S && node attacco-spazi.mjs`. Spazi: regge. Una cartella con `:` dà «Error parsing global options: No such file or directory»; una con apostrofo dà «Option not found». Il percorso del file della scritta entra nel filtro senza essere protetto. Il percorso lo decide `TMPDIR`, quindi capita di rado.
**Dove:** `lib/montaggio.mjs:174` e `:180`. **Correzione:** proteggere il percorso (`\:` e `\'`), oppure creare la cartella temporanea con un nome fisso senza caratteri speciali.

---

## Cose provate che reggono

- **I nomi dei nodi e degli ingressi**, letti dal codice sorgente alle versioni fissate in `lib/modelli.mjs`. I sorgenti scaricati sono in `$S/fonti/`.
  - ComfyUI `46cae1dc…`: `WanImageToVideo` e `WanFirstLastFrameToVideo` hanno gli ingressi e le tre uscite positive/negative/latent come nel grafo. `KSamplerAdvanced` ha 13 ingressi obbligatori, tutti presenti. `CLIPLoader` accetta i tipi `wan` e `qwen_image`, con `device` facoltativo. `UNETLoader`, `LoraLoaderModelOnly`, `ModelSamplingSD3`, `ModelSamplingAuraFlow`, `EmptySD3LatentImage` e `CreateVideo` (images, fps) sono a posto. `SaveVideo` ha `format` come DynamicCombo più un `codec` nascosto per compatibilità: dal codice di `execute` e di `build_nested_inputs`, `format: 'auto', codec: 'auto'` diventa mp4 con codec auto. Confidenza alta, non eseguito.
  - Frame-Interpolation `26545cc2…`: il nodo si chiama proprio `"RIFE VFI"`, `rife426.pth` è nell'elenco, `dtype`, `torch_compile` e `batch_size` sono obbligatori e il grafo li manda.
  - SeedVR2 `f7362118…`: `inference_cli.py` prende l'ingresso come posizionale, poi `--resolution`, `--batch_size` (33 = 4n+1, come chiede) e `--output`. `--dit_model seedvr2_ema_3b_fp8_e4m3fn.safetensors` è il modello di serie del registro.
- **Il tetto nel comando `prepara`:** senza tetto, o con `0`, `-1`, `abc` → uscita 1, nessun file scritto.
- **Le piene pagate sono quelle eseguite:** una per scena eroe, sia in `run1` sia in `run2` (un solo `v1_piena.mp4`, scena non eroe senza piena). Nella ripartenza la piena già fatta non si rifà. Il numero di clip veloci e di immagini coincide col preventivo.
- **La ripartenza prima dell'ingrandimento:** le clip già fatte non si rigenerano (`run1`, secondo giro: nessuna riga «clip …», `clip` resta 6,3 s).
- **La batteria del costruttore:** 23 su 23 verdi sulla copia, prova finta compresa. Il mutante «vince la peggiore» la fa diventare rossa.
- **Il giudice:** una panoramica con partenza e arrivo dolci, con camera `panoramica-destra`, prende 100 e non viene punita. Un riquadro che compare di colpo prende 40. Una spinta in avanti giudicata come «ferma» viene punita (46), giustamente.
- **Le scritte** con apostrofo, due punti, virgolette e €: disegnate giuste. I percorsi delle riprese con spazi: reggono.
- **Il controllo del piano** ferma: secondi 1e9, negativi o `null`; camera mancante; `tipo: "Genera"`; id del piano con maiuscole; «no-one», «nessuno», «human face», «50 mm», «50mm», «and then».
- **Una variante che fallisce** non produce una vincitrice rotta: il giro si ferma (vedi G9 per il costo).

## Notato ma non provato (lo segnalo, non lo conto)

- `genera.mjs:136`: la porta della prova finta è casuale fra 8200 e 8799, non si sceglie dall'esterno, e nessuno controlla che il finto appena lanciato sia riuscito ad aprirla. Due prove in parallelo sulla stessa porta parlerebbero con lo stesso finto, che legge le immagini dalla cartella dell'altra.
- `esegui.py:47-66`: lo scarico dei modelli non riprende da dove era. Un file da 13 GB interrotto a metà ricomincia da zero, e il traffico si paga due volte. Il controllo è solo sulla dimensione, senza hash.
- Le riprese dell'iPhone sono spesso in HDR (HLG a 10 bit), e il montaggio converte in yuv420p senza conversione dei toni: colori slavati possibili. Non ho preparato una ripresa HDR per provarlo.
- `avvia.sh` installa i requisiti di una ComfyUI molto recente sopra il torch dell'immagine della scheda: se le versioni non vanno d'accordo lo dice solo la scheda.
- I volti: non provati (manca un'immagine con un volto).

## Scorecard del collaudo (1-5)

Profondità 4 · Riproducibilità 5 · Copertura 4 · Calibrazione della gravità 4 · Utilità per chi ripara 4 · Velocità 3.
I due assi più bassi sono velocità e copertura. La velocità: la macchina era carica e ogni montaggio durava circa 3,5 minuti. La copertura: niente volti, niente HDR, niente scarico.

## Lezione per il quaderno qa (non scritta nel deposito, come da mandato)

2026-12-04 14:10 · collaudo del generatore di video · un finto che sbaglia in un modo solo addestra il giudice su quel modo solo: 3 difetti gravi su 8 stavano dove il finto non sbaglia mai (tutte e tre le varianti rotte, comparsa lenta, difetto in coda) · #collaudo #giudice #finto
