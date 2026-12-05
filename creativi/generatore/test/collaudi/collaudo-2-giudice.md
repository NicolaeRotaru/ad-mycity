---
data: 2026-12-04 16:40
oggetto: secondo collaudo indipendente del generatore di video, lente giudice + piano + montaggio (commit a569e48a6)
collaudatore: qa (chi ha costruito non collauda)
verdetto: giudice bocciato come cancello automatico, nessun bloccante per la prima prova firmata
---

# Referto: il giudice, il piano e il montaggio (secondo collaudo)

> **In breve.** Il giudice automatico delle clip sbaglia spesso, in tutte e due le direzioni: boccia clip buone e promuove clip difettose. Il montaggio regge quasi tutto; la prima prova firmata da 2,50 dollari si può fare, ma i suoi «da rifare» vanno guardati a occhio.

## In parole semplici

Il generatore fa un reel da una scaletta. Per ogni scena generata la scheda fa tre clip, e un giudice automatico sceglie la migliore.
Il giudice dà un voto da 0 a 100. Sotto 60 su 100 la scena è «da rifare» e non entra nel reel.

Ho collaudato tre pezzi: il giudice, il controllo della scaletta prima di spendere, e il montaggio finale.
Non ho acceso schede e non ho speso niente.

Ho trovato 13 difetti: 6 gravi e 7 minori. Nessuno blocca la prima prova firmata sulla scheda vera.

Il problema vero è il giudice. Sbaglia in tutte e due le direzioni, e lo fa su clip normali, non su casi strani. Per esempio:
- **Boccia clip buone.** Una spinta in avanti lenta e liscia, proprio quella che il menu delle camere chiede, prende 55 su 100: «la clip è quasi immobile». Una mano che si sposta prende 40, perché il giudice la scambia per un oggetto che compare.
- **Promuove clip difettose.** Un oggetto color legno che compare piano in 2 secondi prende 100. Il muro dietro che scivola mentre il banco davanti sta fermo prende 98: è il difetto che hai visto tu il 4 dicembre.
- **Il motivo più grosso:** il giudice è stato tarato su clip a 16 fotogrammi al secondo. La scheda consegna clip a 32, perché un programma (RIFE) raddoppia i fotogrammi. Sulle clip vere molte misure del giudice valgono la metà.

Il montaggio regge quasi tutto: il «%» nelle scritte, le cartelle con nomi strani, le riprese corte o mute.
Ha però un buco. Se dopo il giro allunghi una scena nel piano, nel reel entra un pezzo mai guardato dal giudice. E il reel esce verde.
L'ho provato: un riquadro bianco a 12,9 secondi, e il controllo della forma dice verde.

## Cosa cambia per te

La prima prova firmata (2,50 dollari, piano di Pane Quotidiano) si può fare: niente di quello che ho trovato fa perdere soldi o dati.

Il suo esito, però, va letto sapendo una cosa.
La scena del tagliere chiede la camera ferma dall'alto e «la luce che scalda il pane». Una clip buona di quella scena si muove pochissimo.
Il giudice oggi una clip così la boccia con 55 su 100. È probabile che la scena torni «da rifare» per un falso allarme, non perché la clip sia brutta.
Lo stesso rischio vale per la scena del pane, se la spinta in avanti del modello è delicata: sotto il 3,5% in 3 secondi.
C'è un effetto in più: una scena «da rifare» non viene ingrandita, quindi su quella scena la prova non collauda nemmeno l'ingrandimento.

Detto in un altro modo: oggi un 100 su 100 non vuol dire «niente difetti», e un 55 non vuol dire «clip da buttare».
La regola del LEGGIMI resta l'unica difesa vera: la clip vincente si guarda a schermo intero prima del montaggio.

## Cosa devi fare

Una decisione. Ti do due strade, la mia raccomandazione è la prima.
- **La strada raccomandata.** Prima della prova firmata il costruttore sistema la taratura del giudice: i primi due difetti dell'elenco (fotogrammi al secondo e «quasi immobile»). Stimo mezza giornata di lavoro. Così la prova da 2,50 dollari dice qualcosa anche sul giudice, invece di riempirsi di falsi allarmi.
- **L'altra strada.** Fare la prova così com'è. Uno o due «da rifare» possono essere falsi allarmi: si guardano a schermo intero e si accettano a mano.

Gli altri difetti vanno al costruttore prima di usare il generatore su piani nuovi. Per ognuno c'è il comando che lo riproduce e la correzione proposta.

## Cosa non ho verificato

- **Clip vere di Wan a piena qualità.** Non ne ho. Ho usato clip costruite apposta e 15 pezzi presi da 2 reel già pubblicati: clip di Wan in bassa risoluzione, 180×320 pixel, ritagliate sopra le parole. Che il modello faccia una clip del tagliere senza movimento lo deduco dal prompt, non l'ho misurato: confidenza circa 80%.
- **Il raddoppio dei fotogrammi** l'ho imitato con la media fra due fotogrammi vicini. RIFE vero calcola il movimento. Sullo sfarfallio e sugli oggetti che compaiono mi aspetto lo stesso effetto, ma col programma vero non l'ho provato.
- **Il montaggio di un reel da 30 secondi** non l'ho provato. Sulla macchina carica un reel da 12 secondi ha impiegato 4 minuti e 40 secondi. Il programma ha un limite di 10 minuti per ogni passo.
- **I volti** non li ho provati con la foto di una persona vera. Un falso «3 volti» che avevo visto veniva da un mio errore (avevo stirato l'immagine): rifatto senza stiramento, sparisce. L'ho tolto dall'elenco.
- **Le espressioni del controllo della scaletta** restano euristiche, come dice il LEGGIMI: ho provato 46 prompt, non tutti quelli possibili.

---

## Dettagli tecnici

Ambiente: copia del generatore in `S/gen` (identica al deposito al commit `a569e48a6`), `studio-social` copiato accanto come cartella vera. Node 22.23, Python 3.13, OpenCV 4.14, NumPy 2.5, ffmpeg 6.1.1. Macchina carica (load 14-17 su 4 core): un voto del giudice dura 8-10 s, un montaggio completo 4-5 minuti.
Nel seguito `S=/tmp/claude-0/s/918036872645/scratchpad/collaudo-bis-giudice` e `G=/home/user/ad-mycity/creativi/generatore`.

Strumenti miei, tutti in `S`:
- `fai-vere.sh` (prima: crea anche `clip/foto.png`), `fai-sintetiche.sh`, `fai-sintetiche2.sh`, `fai-sintetiche3.sh`: rifanno tutte le clip di prova in `S/clip`.
- `vota.py`: `python3 $S/vota.py $S/gen/giudice clip.mp4:camera[:secondi[:inizio[:p]]] …` stampa voto, motivi e misure.
- `rife_finto.py`: raddoppia una clip come RIFE ×2 (originali nelle posizioni pari, media nelle dispari, fps doppi). `zoom_liscio.py`: spinta in avanti sotto il pixel con OpenCV, senza i salti di un pixel di `zoompan`.
- `prepara.mjs`: prepara un lavoro come `prova-finta` senza lanciarlo, così il finto gira su una porta mia (9437) e non si scontra con l'altra sessione di collaudo.
- `scritte.mjs`: disegna una scritta col filtro vero del montaggio e misura i pixel e le colonne occupate. `prompt.mjs`: 29 prompt contro il controllo del piano.
- `mutanti/fai.sh`: 7 mutanti, ognuno con le prove che dovrebbero accorgersene.

Le clip di prova imitano la scheda: 720×1280, **32 fotogrammi al secondo, 105 fotogrammi (3,3 s)**, giudicate con `secondi=2` come fa `esegui.py:186-187`. Quelle del costruttore sono a 16 fotogrammi al secondo (`test/generatore.test.mjs:355`).

La batteria del costruttore sulla mia copia: vedi «Cose provate che reggono».

### Riassunto in ordine di gravità

| Codice | Gravità | In una riga |
|---|---|---|
| N1 | grave | giudice tarato a 16 fps, la scheda consegna a 32: con `secondi` le misure per passo si dimezzano; lo sfarfallio passa (85), una comparsa di colpo color legno prende 100; il voto cambia con la durata della scena |
| N2 | grave | falsi allarmi «quasi immobile»: spinta in avanti liscia del 2% → 55, luce che scalda il tagliere (scena del piano d'esempio) → 55, vapore a camera ferma → 55 |
| N3 | grave | falsi allarmi sui soggetti che si muovono: una mano che si sposta (6%) → 40 «qualcosa compare piano»; pezzi pubblicati con mani al lavoro → 0 |
| N4 | grave | comparse non viste: oggetto color legno del 7% in 2 s → 100; bianco del 4,2% → 70; braccio che entra dal bordo → 100; il LEGGIMI promette il 3%, la bocciatura parte dal 4,6% |
| N5 | grave | il muro che si sposta passa: solo lo sfondo scivola, banco fermo, camera ferma → 98; tutto scivola a 45 px/s → 95 |
| N6 | grave | `esito.json` non è legato al piano: allungare una scena dopo il giro rimette nel reel la coda mai giudicata (G3 rientra), reel verde col riquadro bianco |
| N7 | minore | emoji nelle scritte → riquadri «NO GLYPH» nel reel, piano e forma verdi |
| N8 | minore | espressioni allargate: fermano «zero waste shop», «pane senza glutine», «non-stick pan», «brandy»; lasciano passare «neither…nor», «chalkboard», «price tag», «Kodak Portra 400» |
| N9 | minore | `da` su una scena generata: il piano passa, la clip è troppo corta (fino a 1,97 s di video in meno), si scopre al montaggio dopo il giro pagato |
| N10 | minore | da una cartella con uno spazio nel nome ogni reel esce rosso «il controllo della forma non ha guardato niente» |
| N11 | minore | musica, voce e suoni non si sondano prima: un mp3 rotto si scopre dopo la codifica del video, con uscita 2 invece di 1 |
| N12 | minore | prove: 7 mutanti su 7 sopravvivono nella mia lente; il finto zooma sempre e sbaglia solo con riquadri bianchi (G18 riaperto) |
| N13 | minore | una scena «buona» non ingrandita entra nel reel in silenzio dalla variante a 720×1280 |

### Stato dei G del primo referto nella mia lente

| G | Stato | Prova |
|---|---|---|
| G2 comparsa lenta | **aperto in parte** | il riquadro bianco del 7% in 0,5-3 s viene bocciato (40-56); color legno, 3-4,5%, o dal bordo no (N4) |
| G3 coda tagliata | chiuso nel giudice, **rientra da N6** | difetto a 2,3 s con `secondi=2` → 100; a 2,1 s → 40; prima della finestra con `inizio=1` → 100; dentro → 40. Effetto collaterale: N1 |
| G4 `%` nelle scritte | chiuso | «Sconto 20%», «Il 50%{n} di sconto», «Forno\Pane» disegnati giusti; nuovo: N7 |
| G8 consenso | chiuso | ripresa vera con `persone: true` senza consenso, consenso vuoto o numero, `persone: 1`/`null` → tutti fermati |
| G12 negazioni | chiuso per i casi elencati | 16 su 17 esempi del primo referto fermati («while … next» passa per scelta: «next to» è un posto); regressione: N8 |
| G13 scritte lunghe | chiuso per i casi realistici | 22 maiuscole stanno (colonne 30..1052 su 1080); limite contato in caratteri, non in pixel (18 «W» escono); prova debole (mutante H) |
| G14 montaggio | chiuso per i 4 casi | ripresa muta, `da` oltre la fine, ripresa corta, nessun audio: fermati prima; residui N9 e N11 |
| G15 fermo e sfarfallio | **chiuso a 16 fps, aperto a 32** | clip ferma → 55; sfarfallio a 16 fps → 50, raddoppiato come RIFE → 85 (N1); il «fermo» ora boccia clip buone (N2) |
| G16 verde muto | chiuso | `verdeForma` vuole uscita 0 e misure; `controlla-reel.mjs` esce 1 coi rossi; nuovo: N10 (fallisce dalla parte sicura) |
| G18 mutanti | **riaperto** | N12 |
| G19 cartella con `:` e apostrofo | chiuso | `TMPDIR="$S/tmp:it's strano"`: «Sconto 20%: l'offerta» montata e disegnata giusta |

---

### N1 · grave · Il giudice è tarato a 16 fotogrammi al secondo, la scheda consegna a 32

**Come riprodurlo:**
```bash
S=/tmp/claude-0/s/918036872645/scratchpad/collaudo-bis-giudice
$S/fai-vere.sh && $S/fai-sintetiche3.sh
cd $S/clip && python3 $S/vota.py $S/gen/giudice \
  sfarf16.mp4:avanti-lento sfarf-rife.mp4:avanti-lento:2 sfarf-rife.mp4:avanti-lento:3 sfarf-rife.mp4:avanti-lento \
  colpo-tenue16.mp4:avanti-lento:2 colpo-tenue-rife.mp4:avanti-lento:2 colpo-tenue-rife.mp4:avanti-lento:3 \
  liscia-0.04.mp4:avanti-lento:2 liscia-0.04.mp4:avanti-lento:3
```
**Cosa succede.**
- Sfarfallio (luce che salta del 5% a fotogrammi alterni). A 16 fps: **50**, bocciata. La stessa clip raddoppiata come fa RIFE, giudicata con `secondi=2` come fa la scheda: **85, buona**; con `secondi=3`: **51**. Il salto di luce per passo scende da 13,9 a 7,1.
- Riquadro color legno del 4% che compare di colpo. A 16 fps: 74 («compare, 2,6%»). Raddoppiato a 32: **100, «nessun difetto misurabile»** (comparsa 0,78%, sotto la soglia 0,8%). Con `secondi=3`: di nuovo 74.
- La stessa spinta in avanti liscia del 4%: **55 «quasi immobile» come scena da 2 s, 100 come scena da 3 s.**
- Nella prova finta, la scena del tagliere chiede la camera `dall-alto` (ferma). Il finto fa uno zoom dell'8%, e il giudice dà **100** a tutte e tre le varianti pulite: lo sfondo misura 0,255 per passo, sotto la soglia 0,35.

**Perché.** `fotogrammi()` sceglie il passo in fotogrammi, non in tempo: `passo = max(1, quanti // 48)`. Una scena da 2 s a 32 fps ha 71 fotogrammi da guardare → passo 1 → un passo dura 1/32 s. Una scena da 3 s ne ha 102 → passo 2 → 1/16 s. Tutte le soglie sono per passo e sono state tarate a 1/16 s: errore > 38 per la comparsa di colpo, movimento 0,05, sfondo 0,35, cornice 1 px, sfarfallio 4. A 1/32 s valgono la metà. Con RIFE, in più, ogni salto si divide in due mezzi salti (il fotogramma intermedio è a metà strada). La correzione del G3 (passare `secondi`) ha fatto scattare il passo 1 proprio sulle scene più comuni, quelle da 2-2,5 s.
**Cosa dovrebbe succedere.** La stessa clip prende lo stesso voto qualunque sia la durata della scena, e una clip difettosa a 16 fps resta difettosa dopo il raddoppio.
**Dove.** `giudice/giudice.py:45` (passo in fotogrammi), `:77` e `:129` (soglia 38 per passo), `:113` e `:187` (sfarfallio), `:185` (movimento), `:181` (sfondo), `:111` (cornice 1 px); `test/generatore.test.mjs:355-375` (tutte le clip di prova a 16 fps).
**Correzione.**
1. In `fotogrammi()` il passo si sceglie in tempo: `passo = max(1, round(fps / 16))`, e solo dopo, se i fotogrammi superano `massimo`, si allunga. Il primo fotogramma si arrotonda a un multiplo del passo: con RIFE ×2 gli originali stanno nelle posizioni pari, e campionare solo gli intermedi nasconde lo sfarfallio (l'ho visto: con un raddoppio sfasato lo sfarfallio misura 0,32 invece di 13,9).
2. Le prove del giudice girano anche su clip a 32 fps fatte con `rife_finto.py`.

Prova nuova: `sfarf-rife.mp4` con `secondi=2` sotto 60; `colpo-tenue-rife.mp4` con `secondi=2` sotto 100; `liscia-0.04.mp4` stesso voto con `secondi=2` e `secondi=3`.

### N2 · grave · Falsi allarmi «quasi immobile»: le camere lente e ferme vengono bocciate

**Come riprodurlo** (dopo `fai-sintetiche.sh` e `fai-sintetiche3.sh`):
```bash
cd $S/clip && python3 $S/vota.py $S/gen/giudice liscia-0.02.mp4:avanti-lento:2 liscia-0.02.mp4:avanti-lento:3 \
  luce-scalda.mp4:dall-alto:2 luce-scalda-grana.mp4:dall-alto:2 luce-macchia.mp4:dall-alto:2 vapore-ferma.mp4:ferma:2
```
**Cosa succede.** Tutte prendono **55, «la clip è quasi immobile»**, stato `da_rifare`:
- spinta in avanti liscia del 2% in 3,3 s (il menu chiede «slow gentle push-in»): movimento 0,022 con `secondi=2`, 0,040 con `secondi=3`. Del 4%: 0,041 → 55 come scena da 2 s;
- luce che sale dell'8% su tutta l'immagine, camera `dall-alto`: è la scena del tagliere del piano d'esempio («soft light slowly warms the slices of bread»). Movimento 0,0;
- luce calda che si accende su una zona del 15% in 1,5 s: 0,002;
- vapore che sale sopra il centro, camera ferma: 0,003.

La penalità «fermo» vale 45 punti: da sola porta qualunque clip a 55.
**Perché.** Il movimento è la mediana, sui passi, della media del flusso su tutta l'immagine (`giudice.py:112` e `:150`). Con la camera ferma, che il piano stesso chiede, e un soggetto piccolo, la media è quasi zero. Con la soglia 0,05 per passo a 1/32 s (N1), una spinta deve superare circa il 3,5% in 3,3 s per non essere «immobile». Per `ferma` e `dall-alto` il giudice punisce sia lo sfondo che si muove sia una clip che non si muove: non esiste una clip a camera ferma col soggetto piccolo che passi.
**Cosa dovrebbe succedere.** Una clip senza nessun cambiamento è «ferma». Una spinta lenta, una luce che cambia, del vapore che sale no.
**Dove.** `giudice/giudice.py:112`, `:150`, `:185-186`; `esempi/pane-quotidiano.json` (scena `tagliere`, e la scena `pane` se la spinta del modello è delicata).
**Correzione.** «Fermo» guarda se qualcosa cambia, non la media: il 95° percentile del flusso, più il cambiamento di luce fra il primo e l'ultimo fotogramma. Si boccia solo se tutti e due sono quasi zero. Va fatta insieme a N1.
Prove nuove: `liscia-0.02.mp4` (avanti-lento), `luce-scalda.mp4` (dall-alto) e `vapore-ferma.mp4` (ferma) sopra 60; `ferma.mp4` del costruttore resta sotto.

### N3 · grave · Falsi allarmi sui soggetti che si muovono: una mano che si sposta sembra un oggetto che compare

**Come riprodurlo:**
```bash
cd $S/clip && python3 $S/vota.py $S/gen/giudice mano-ferma.mp4:ferma:2 mano-texture.mp4:ferma:2 mano-avanti.mp4:avanti-lento:2 \
  mano-piccola.mp4:ferma:2 vero-regalo.mp4:avanti-lento:2 vero-consegna.mp4:avanti-lento:2
```
**Cosa succede.** Una macchia grande come una mano (6% dell'immagine) va avanti e indietro sulla foto ferma. Non compare niente.
- Mano color pelle uniforme: **40**, «qualcosa compare piano, in dissolvenza (6,0% dell'immagine in un secondo)».
- La stessa mano riempita con un pezzo di foto, quindi con del disegno: **40** (9,5%). Il problema non è la mancanza di disegno.
- Sopra una spinta in avanti: **40** (5,6%).
- Una mano piccola (2,5%) che si sposta di poco: 100.
- Pezzi di reel già pubblicati: mani che incartano un regalo → **0** (30,9%); un braccio che porge un sacchetto → **0**.

**Perché.** La comparsa lenta confronta ogni fotogramma con quello di un secondo prima, riallineato con 32 flussi a catena. Lo sfondo che la mano scopre muovendosi non c'era un secondo prima: nessun flusso lo spiega, e diventa una macchia sola, grande quanto l'area spazzata dalla mano. Oltre circa il 4,6% in un secondo la clip è bocciata.
Su una scena «le mani del fornaio impastano», «il coltello taglia il pane», «una persona entra», tutte e tre le varianti buone verrebbero bocciate. La scena non entra, si paga un giro in più, e chi monta impara a usare `--accetta-da-rifare` senza guardare: il cancello diventa un clic.
**Cosa dovrebbe succedere.** Un soggetto che si muove senza che niente compaia passa.
**Dove.** `giudice/giudice.py:121-133`.
**Correzione.** Si escludono le zone di occlusione con il controllo avanti-indietro del flusso. Si calcola anche il flusso da k−1 a k: dove i due flussi non si annullano (più di 1 px) lo sfondo è coperto o scoperto, non comparso. In alternativa: una macchia conta solo se non coincide con l'area spazzata da una zona che si muove nello stesso secondo. Va fatta prima di N4, perché abbassare le soglie di N4 senza questa correzione moltiplica questi falsi allarmi.
Prova nuova: `mano-ferma.mp4` e `mano-texture.mp4` sopra 60, `lenta.mp4` del costruttore resta sotto.

### N4 · grave · Comparse non viste: il G2 è chiuso solo per il riquadro bianco

**Come riprodurlo:**
```bash
cd $S/clip && python3 $S/vota.py $S/gen/giudice tenue-2.mp4:avanti-lento:2 tenue-1.mp4:avanti-lento:2 \
  lenta-3.mp4:avanti-lento:2 lenta-4.mp4:avanti-lento:2 lenta-4.5.mp4:avanti-lento:2 colpo-3.mp4:avanti-lento:2 \
  braccio-avanti.mp4:avanti-lento:2 braccio-basso.mp4:avanti-lento:2
```
**Cosa succede.**
- Un riquadro grande quanto quello delle prove (7%), ma color legno (154, 122, 90), che compare in dissolvenza in **2 s**: **100, «nessun difetto misurabile»** (comparsa lenta 0,56%). In 1 s: **77, buona**.
- Riquadro bianco in 1 s: al 3,2% → **96**; al 4,2% → **70, buona**; al 4,7% → 57. Il LEGGIMI (riga 42) dice «viene bocciato solo se occupa più del 3%»: fra il 3% e il 4,6% invece passa.
- Di colpo, bianco, 3,2%: **64, buona**. Da solo boccia solo dal 3,5% in su.
- Un braccio scuro (8%) che entra dal bordo sinistro in un secondo e resta, sopra una spinta in avanti. La camera è `avanti-lento`, dove secondo il giudice «dai bordi non deve entrare niente»: **100, «nessun difetto misurabile»**. La misura «dai bordi» vale **0 in tutte le clip che ho provato**.

Per confronto: il difetto del finto e delle prove è un riquadro bianco puro, cioè il caso più facile.
Una pagnotta in più che si materializza ha il colore delle altre: il caso «color legno».
**Perché.** La soglia dell'errore è fissa (`err > 38` livelli): un oggetto con poco contrasto che compare in 2 s cambia di circa 30 livelli al secondo, e non scatta mai. Soglia 3% e peso 2500 fanno bocciare solo dal 4,6%. Il braccio che entra è un oggetto rigido che scivola: il flusso lo spiega, quindi «dai bordi» (che conta solo le macchie non spiegate) non lo vede. E la comparsa lenta esclude, per tutte le camere, i pixel che un secondo prima stavano fuori dal fotogramma: è giusto per le panoramiche, non per la camera ferma o in avanti.
**Cosa dovrebbe succedere.** `tenue-2`, `lenta-4` e `braccio-avanti` (con camera `avanti-lento`) sotto 60. Il LEGGIMI dice la soglia vera.
**Dove.** `giudice/giudice.py:27-28` (peso e soglia), `:129` (38 fisso), `:130-131` (esclusione del nuovo dal bordo per tutte le camere), `:97-103` (dai bordi: solo macchie non spiegate); `LEGGIMI.md:42`.
**Correzione.**
1. La soglia dell'errore diventa relativa al disegno locale, per esempio `err > max(18, 2 × deviazione locale)`.
2. Soglia e peso si scelgono in modo che dal 3% si bocci davvero, come promette il LEGGIMI. Solo dopo N3.
3. L'esclusione del nuovo che entra dal bordo vale solo per `panoramica-*` e `indietro-lento`.
4. Il LEGGIMI dice la soglia misurata.

Prove nuove: `tenue-2.mp4`, `lenta-4.mp4` e `braccio-avanti.mp4` (avanti-lento) sotto 60.

### N5 · grave · Il muro che si sposta passa: il difetto visto da Nicola prende 98

**Come riprodurlo** (dopo `fai-sintetiche.sh`, `fai-sintetiche2.sh`, `fai-sintetiche3.sh`):
```bash
cd $S/clip && python3 $S/vota.py $S/gen/giudice muro-meta.mp4:ferma:2 muro-45.mp4:ferma:2 muro-90.mp4:ferma:2 muro-200.mp4:ferma:2 muro-300.mp4:ferma:2
```
**Cosa succede** (camera `ferma` chiesta):
- solo la metà alta, cioè il muro, scivola di 45 pixel al secondo su 720, mentre il banco davanti sta fermo: **98, buona**. È il difetto «il muro che si sposta» descritto nel giudice stesso;
- tutta l'immagine scivola di lato a 45 px/s, cioè il 12% della larghezza in 2 s: **95**; a 90 px/s: 55; a 200 px/s, più di mezza immagine in 2 s: **64, buona**; a 300 px/s: 10.

**Perché.** La penalità dello sfondo è `(sfondo − 0,35) × 12` (`giudice.py:181-182`): per perdere 40 punti lo sfondo deve muoversi di 3,7 pixel per passo, cioè una panoramica a frusta. La cornice misura solo i picchi (massimo meno mediana, `:148` e `:177`): un movimento costante non la fa mai scattare. Con N1 lo sfondo per passo vale anche la metà.
**Cosa dovrebbe succedere.** Con la camera ferma, uno sfondo che si sposta in modo visibile (1% della larghezza al secondo) boccia la clip.
**Dove.** `giudice/giudice.py:27` (peso 12), `:109`, `:148`, `:177-182`.
**Correzione.** Lo sfondo si misura in pixel al secondo, dopo N1, con un peso che porti sotto 60 una deriva dell'1% della larghezza al secondo. In più si confronta il moto della cornice con quello del centro: muro che scivola e banco fermo è proprio quella differenza.
Prove nuove: `muro-meta.mp4` e `muro-45.mp4` con camera `ferma` sotto 60; `pan-lenta.mp4` con camera `panoramica-destra` resta sopra.

### N6 · grave · `esito.json` non è legato al piano: la coda mai giudicata rientra nel reel, e il reel è verde

**Come riprodurlo** (circa 9 minuti in tutto su questa macchina):
```bash
cd $S && rm -rf run1 && node prepara.mjs gen/esempi/pane-quotidiano.json run1
python3 gen/prova/comfy_finto.py --comfy run1/comfy --porta 9437 &
(cd run1 && python3 scheda/esegui.py --lavoro lavoro.json --comfy comfy --url http://127.0.0.1:9437 --salta-scarico --prova-finta --pausa 0.2 --attesa-max 300); echo "esegui=$?"
sed "s|$S/run1/||g" run1/piano-cf.json > run1/piano-rel.json        # percorsi relativi: vedi «Notato»
# la scheda ha giudicato il tagliere sui primi 2,2 s. Una vincitrice col difetto solo dopo 2,6 s (la coda che deriva):
rm -rf run2 && mkdir run2 && cp -r run1/uscite run1/esito.json run1/controfigure run2/
cd run2/uscite/tagliere && ffmpeg -nostdin -y -loglevel error -i v1.mp4 -vf "drawbox=x=iw*0.3:y=ih*0.35:w=iw*0.4:h=ih*0.15:color=white:t=fill:enable='gte(t,2.6)'" -c:v libx264 -crf 14 -pix_fmt yuv420p c.mp4 && mv c.mp4 v1.mp4
python3 $S/vota.py $S/gen/giudice v1.mp4:dall-alto:2 v1.mp4:dall-alto:3.5          # 100 su 2 s (come la scheda), 40 su 3,5 s
ffmpeg -nostdin -y -loglevel error -i v1.mp4 -vf scale=1080:1920:flags=lanczos -c:v libx264 -crf 16 -pix_fmt yuv420p vincitrice.mp4 && cd $S
# dopo il giro si allunga il tagliere da 2 a 3,2 s nel piano (la clip dura 3,28 s), e si rimonta:
python3 -c "import json; p=json.load(open('run1/piano-rel.json')); [s.update(secondi=3.2) for s in p['scene'] if s['id']=='tagliere']; json.dump(p, open('run2/piano-rel2.json','w'))"
node gen/genera.mjs monta run2/piano-rel2.json --uscite run2/uscite --uscita run2/reel.mp4; echo "monta=$?"
ffmpeg -nostdin -y -loglevel error -ss 12.9 -i run2/reel.mp4 -frames:v 1 run2/f12.9.png
```
**Cosa succede.** `controlla` dice «si può generare (13,2 s)». `monta` esce **0, «✅ forma verde»**. Nel reel, a 12,9 s, c'è il riquadro bianco: luminosità media della zona 253,0, con il 100% dei pixel sopra 240; a 11,0 s la stessa zona è 109,4. L'immagine affiancata è in `S/viste/coda-nel-reel.png`.
Cambiare la durata di una scena al montaggio è un gesto normale di montaggio, e il rimontaggio è gratis: per questo è il caso facile da incontrare.
Stessa radice, seconda strada: `prepara` scrive dentro una cartella che ha già `esito.json` e `uscite/` di un giro precedente, senza dire niente (provato: `S/lav-vecchio`, uscita 0). Il seme dipende solo dai nomi di piano, scena e variante (`lib/lavoro.mjs:10-13`). Se quella cartella torna sulla scheda dopo aver cambiato un prompt, `esegui.py` trova le clip già fatte e non le rifà (lo segnalo al collaudo della scheda, non l'ho fatto girare).
**Cosa dovrebbe succedere.** Se nel piano una scena generata è cambiata dopo il giudizio (secondi o `da` fuori dalla finestra guardata, prompt, camera, immagine), `monta` esce 1 e dice di rigiudicarla. Le scritte restano libere: cambiarle non tocca il giudizio.
**Dove.** `scheda/esegui.py:191-192` (l'esito non scrive cosa ha giudicato: finestra, camera, prompt); `lib/montaggio.mjs:76-91` (`controllaPromosse` guarda solo lo stato); `genera.mjs:227-240`; `genera.mjs:63-75` (`scriviLavoro` non guarda cosa c'è nella cartella).
**Correzione.**
1. `esegui.py` scrive in ogni scena di `esito.json` un campo `giudicata: {secondi, da, camera, persone, impronta}`. L'impronta è lo sha256 di prompt, immagine, camera, secondi e `da`.
2. `controllaPromosse` confronta quel campo con la scena del piano. Se `da + secondi` supera la finestra guardata, o l'impronta è diversa, è un errore: «la scena è cambiata dopo il giudizio».
3. `prepara`, se trova un `esito.json` con un'impronta diversa, lo sposta in `archivio-<data>/` insieme a `uscite/`: si archivia, non si cancella.

Prova nuova: questo stesso giro deve far uscire `monta` con 1.

### N7 · minore · Le emoji nelle scritte escono come riquadri «NO GLYPH»

`cd $S && node scritte.mjs` (caso «Pane fresco 🥖🥖»), poi guarda `S/scritte/s6.png` (o `S/viste/scritte.png`, prima riga). Il controllo del piano passa. Nel fotogramma le due emoji sono due riquadri con scritto «NO GLYPH»: il font Inter non ha le emoji. Il controllo della forma non legge le scritte, quindi il reel esce verde.
Lo metto minore perché chi guarda il reel lo vede subito. Le emoji nei testi dei social, però, sono normali.
**Dove:** `lib/piano.mjs:73-76` (la scritta si controlla solo per la lunghezza); `lib/montaggio.mjs:19` (un solo font).
**Correzione:** `controllaPiano` rifiuta i caratteri che il font non ha: un elenco ammesso (lettere latine con accenti, cifre, punteggiatura, € « » ’) basta. Oppure le emoji si tolgono con un avviso.

### N8 · minore · Le espressioni allargate fermano prompt normali, e ne lasciano passare altri

`cd $S && node prompt.mjs`.
- Fermati per niente: «steam rises from a non-stick pan», «a **zero** waste shop shelf», «a glass of **brandy**», «a **10 mm** thick slice», «the loaf **faces** the window», «pane **senza** glutine sul bancone». Un negozio sfuso e il pane senza glutine sono casi normali a Piacenza. Il piano si ferma con un errore, non con un avviso.
- Passano: «neither people nor hands», «except for the hands», «avoid people in the frame», «faceless mannequin», «a chalkboard with the daily prices», «a neon shop name», «a price tag on each loaf», «shot on Kodak Portra 400, Canon EOS R5», «85 millimeter … 1/250s». Passano anche due azioni scritte con «and», «;», «before», «first … finally», e «cartello con la scritta del forno».

**Dove:** `lib/piano.mjs:23-26`. **Correzione:** eccezioni scritte (`non-stick`, `zero waste`, `senza glutine`, `gluten`, `brandy`); `zero` solo davanti a persone o mani; `non` solo da solo, non seguito da trattino. Si aggiungono `neither|nor|except|avoid|faceless|chalkboard|neon|price tag|cartell\w*|scritt\w*`. Serve anche un elenco di prompt buoni che devono passare: oggi c'è solo «next to».

### N9 · minore · `da` su una scena generata: il piano passa, la clip è troppo corta

```bash
cd $S && node --input-type=module -e "import {readFileSync} from 'node:fs'; import {controllaPiano} from './gen/lib/piano.mjs'; import {preparaLavoro} from './gen/lib/lavoro.mjs';
const p=JSON.parse(readFileSync('./gen/esempi/pane-quotidiano.json','utf8')); const t=p.scene.find(s=>s.id==='tagliere'); t.da=2.5;
const c=preparaLavoro(p).clip.find(c=>c.scena==='tagliere'); const n=Object.values(c.grafo).find(x=>x.inputs&&'length' in x.inputs).inputs.length;
console.log(controllaPiano(p).errori, n, 'fotogrammi →', ((2*n-1)/32).toFixed(2), 's, servono', t.da+t.secondi)"
```
Esce `[] 53 fotogrammi → 3.28 s, servono 4.5`. Mancano 1,22 s di video; con `secondi: 3, da: 3` ne mancano 1,97. Il montaggio taglia da `da` anche le scene generate, quindi il reel ha il video più corto dell'audio. `controllaFile` guarda solo le riprese vere, quindi lo scopre solo il controllo della forma, alla fine, dopo il giro pagato.
**Dove:** `lib/lavoro.mjs:47` (la lunghezza ignora `da`), `lib/piano.mjs:68`, `lib/montaggio.mjs:54-63`. **Correzione:** `da` vietato sulle scene generate, oppure `fotogrammiWan(Math.max(3.4, da + secondi + 1))`, con lo stesso numero nel preventivo.

### N10 · minore · Da una cartella con uno spazio nel nome ogni reel esce rosso

```bash
cd "$S/con spazio" && node --input-type=module -e "const m=await import('./generatore/lib/montaggio.mjs'); console.log(m.CONTROLLO_REEL, m.controllaReel('$S/run1/reel.mp4').motivo)"
```
`CONTROLLO_REEL` diventa `…/con%20spazio/studio-social/controlla-reel.mjs`, che non esiste («Cannot find module»). Ogni reel esce «❌ forma rossa · il controllo della forma non ha guardato niente». Fallisce dalla parte sicura, ma blocca il montaggio su qualunque cartella con uno spazio, cosa normale su un Mac.
**Dove:** `lib/montaggio.mjs:215` (`new URL(import.meta.url).pathname` lascia `%20`). **Correzione:** `fileURLToPath(import.meta.url)`, come già fa `genera.mjs:26`.

### N11 · minore · Musica, voce e suoni non si sondano prima di montare

`cd $S/mini && node mini.mjs rotta.mp3` (`rotta.mp3` è un file di testo): «ffmpeg fallisce (audio): … Error opening input file …/rotta.mp3». Arriva dopo la codifica del video: 14 s per un reel da 1,5 s, minuti per un reel vero. L'errore non è un `NonSiMonta`, quindi `genera.mjs` esce 2 («un pezzo che non parte») invece di 1. Il messaggio almeno nomina il file. È il residuo del G14.
**Dove:** `lib/montaggio.mjs:64` e `:66` (solo `existsSync`). **Correzione:** `sonda()` anche sui file audio in `controllaFile`: deve essere leggibile e avere una traccia audio.

### N12 · minore · Le prove: 7 mutanti su 7 sopravvivono nella mia lente

`$S/mutanti/fai.sh` (esiti in `S/mutanti/esiti.txt`, i log in `S/mutanti/<nome>/prove.log`).

| Mutante | Prove fatte girare | Esito |
|---|---|---|
| A · `monta()` non chiama più `controllaPromosse` (il cancello del G1 sparisce) | le due prove G1 | **sopravvive**: entrambe chiamano `controllaPromosse` direttamente (`test:329-330`, `:455-462`), nessuna chiama `monta()` con una scena bocciata; la prova finta ha tutte le scene buone |
| B1 · soglia della comparsa lenta dal 3% al 5% | giudice | **sopravvive** |
| B2 · peso della comparsa lenta da 2500 a 1200 | giudice | **sopravvive** |
| C · il giudice ignora `inizio` | giudice + G3 | **sopravvive**: nessuna prova usa `inizio` |
| D · penalità dello sfondo spenta | giudice | **sopravvive**: nessuna prova a camera ferma con lo sfondo che si muove |
| E · penalità dai bordi spenta | giudice | **sopravvive** |
| H · parola massima da 22 a 30 caratteri | G13 | **sopravvive**: la prova usa una parola di 37; con 30 passa «PANIFICIOQUOTIDIANOPIACENZA», che esce dal fotogramma (colonne 0..1079) |

Il finto genera ogni clip con lo stesso zoom (`prova/comfy_finto.py:158`), qualunque sia la camera, e sbaglia solo con riquadri bianchi. Per questo la prova finta da cima a fondo non può incontrare N2, N3, N4 e N5: le camere ferme, i soggetti che si muovono e le comparse a basso contrasto non ci sono mai.
**Correzione:** una prova che chiama `monta()` con una scena `da_rifare` e si aspetta `NonSiMonta`; le clip di N1-N5 diventano prove del giudice, a 32 fps; una prova con `inizio`; una parola di 23 caratteri nella prova del G13; il finto genera almeno una clip a camera ferma e una con un soggetto che si muove.

### N13 · minore · Una scena «buona» non ingrandita entra nel reel in silenzio dalla variante piccola

`run3` = le uscite di `run1` senza `uscite/verdura/vincitrice.mp4`, con l'esito del tempo finito prima dell'ingrandimento. `controllaPromosse` → `[]`. `sorgenti` monta `verdura/v1.mp4` a **720×1280**, senza un avviso. Il commento in `montaggio.mjs:102` dice che il ripiego serve per le scene da rifare accettate a mano. `esegui.py` la segna «incompleta» ed esce 1, ma `monta` non lo dice.
**Dove:** `lib/montaggio.mjs:104`. **Correzione:** per una scena `buona` senza `vincitrice.mp4`, un avviso stampato («verdura: non ingrandita, si monta la variante a 720×1280»), oppure un errore se non si passa `--accetta-non-ingrandita`.

---

## Cose provate che reggono

- **La batteria del costruttore** sulla mia copia: **73 prove su 73 verdi**, prova finta compresa, in circa 6 minuti (`node --test $S/gen/test/generatore.test.mjs`, log in `S/batteria.log`). Le prove ci sono e girano; i difetti sopra sono quello che non guardano.
- **La finestra del giudice** (`secondi`, `inizio`): un difetto grosso a 2,3 s con `secondi=2` → 100 (fuori, giusto); a 2,1 s → 40 (dentro il margine di 0,2 s, giusto); un difetto fra 0,4 e 0,7 s con `inizio=1` → 100 (prima della finestra, giusto); a 1,5 s con `inizio=1` → 40.
- **Nessun falso allarme** su: spinta in avanti normale (100), spinta doppia (100), panoramica lenta (100), panoramica con parallasse e una cassetta in primo piano più veloce (100), vapore sopra una spinta in avanti (100), mano piccola (100). Su 15 pezzi di reel pubblicati con camera `avanti-lento`: strada con persone, divano, porta, bottega, saracinesca, tergicristallo, coltello, gambe, persona che entra → 80-100.
- **Il riquadro bianco che compare** in 0,5-3 s, o di colpo, viene bocciato (40-57): il caso del finto e delle prove regge.
- **Il cancello del giudice nel montaggio** (`controllaPromosse`): esito mancante, scena `da_rifare` senza `--accetta-da-rifare`, `mancante` accettata a mano, scena vera accettata → tutti errori; le scene promosse passano.
- **Il montaggio di base:** il piano d'esempio sul finto, rimontato con `genera.mjs monta` → «✅ forma verde» (4 min 40 s). Il riquadro bianco della variante scartata non è nel reel.
- **Le scritte:** «%», «%{n}», «\», «:», apostrofo, accento combinato («Caffè»), «Ω≈ç√∫ «test»», tabulazione e spazio senza larghezza: disegnati come scritti. Una cartella temporanea con «:» e apostrofo: regge (G19). 22 maiuscole («PANEQUOTIDIANOPIACENZA»): colonne 30..1052, stanno.
- **Il controllo della scaletta:** 16 su 17 esempi del G12 fermati; il consenso del G8 regge su tutti i casi limite provati; «next to» non viene fermato.
- **Il verdetto della forma:** `controlla-reel.mjs` esce 1 quando ci sono rossi, e `verdeForma` vuole uscita 0 più le misure: nessun verde muto.
- **I «3 volti» nel vapore** che avevo visto venivano dal mio stiramento verticale dell'immagine: rifatto senza stiramento → 0 volti, 100. Non lo conto.

## Notato ma non provato (lo segnalo, non lo conto)

- **`monta` da riga di comando non rimonta la prova finta**: le controfigure hanno percorsi assoluti, e il controllo nuovo dei percorsi li rifiuta («il percorso va scritto relativo»). Il comando del primo referto per il G1 non gira più così com'è. Si aggira con `sed` (vedi N6).
- **Limite di 10 minuti per passo di ffmpeg** (`montaggio.mjs:24`): qui un reel da 12,3 s ha impiegato 4 min 40 s in tutto. Uno da 30 s sulla stessa macchina carica potrebbe superarlo, e il messaggio sarebbe «ffmpeg non parte (video): … ETIMEDOUT», che fa pensare a un ffmpeg mancante.
- **La prova finta usa ancora una porta a caso fra 8200 e 8799** (`genera.mjs:158`) senza controllare che il finto appena lanciato l'abbia aperta. Oggi gira in parallelo un'altra sessione di collaudo: ho usato `prepara.mjs` e una porta mia apposta.
- **Il prompt molto lungo**: la camera si aggiunge in coda al prompt (`piano.mjs:126`). Se il codificatore del testo tronca i prompt lunghi, la camera sparisce senza dirlo. Non ho verificato come tronca ComfyUI.
- **SeedVR2 e i fotogrammi al secondo**: se l'ingrandimento scrivesse la clip a più di 32 fps, i 2 s del reel coprirebbero più clip di quella giudicata. Non verificato: è sulla scheda.

## Scorecard del collaudo (1-5)

Profondità 4 · Riproducibilità 5 · Copertura 4 · Calibrazione della gravità 4 · Utilità per chi ripara 4 · Velocità 3.
I due assi più bassi: velocità (macchina carica, un montaggio 4-5 minuti, un voto 8-10 s) e copertura (niente clip vere di Wan a piena qualità, niente RIFE vero, niente volti veri).

## Lezione per il quaderno qa (non scritta nel deposito, come da mandato)

2026-12-04 16:40 · secondo collaudo del generatore, lente giudice · una correzione «giusta» (passare i secondi al giudice) ha cambiato in silenzio la scala di tutte le soglie, perché le prove giravano a 16 fps e la scheda consegna a 32: 6 difetti gravi su 6 stavano in casi che il finto non produce mai · un giudice si collauda sul formato vero e su clip buone vere, non solo su quelle sbagliate apposta · #collaudo #giudice #taratura #finto
