---
data: 2026-12-04 15:40
oggetto: secondo collaudo del generatore di video, lente «la scheda e i soldi» (scheda/esegui.py, lib/conto.mjs, lib/lavoro.mjs, genera.mjs prepara e prova-finta)
collaudatore: qa (chi ha costruito non collauda)
codice collaudato: commit a569e48a6, ramo claude/compassionate-noether-60njcb (copia in collaudo-bis-scheda/gen, nessuna modifica)
verdetto: nessun bloccante nel codice per la prima prova firmata (2,50 $, piano d'esempio, cartella nuova), a tre condizioni scritte sotto; 6 gravi e 7 minori
---

# Referto: la scheda e i soldi

> **In breve.** La prima prova firmata da 2,50 dollari si può fare, se chi la lancia spegne la scheda a mano e scrive il prezzo orario vero.
> Dalla seconda prova in poi servono sei correzioni: la più urgente è che rifare un lavoro oggi non rifà niente.

## In parole semplici

Questo è il secondo collaudo del generatore di video, il programma che da una scaletta fa un reel, cioè il video verticale breve di Instagram.
Il reel è fatto di clip, pezzetti di video di 2-3 secondi, generati da un computer noleggiato a ore.
Ho guardato solo il pezzo che costa: il programma che gira sulla scheda noleggiata, cioè quel computer con la scheda grafica.
La domanda era una: si può spendere più del tetto firmato, o pagare lavoro che non serve?

Il costruttore ha chiuso davvero gran parte dei difetti del primo collaudo.
La scheda rifiuta un lavoro senza tetto, si ferma in tempo mentre genera, e una clip che fallisce non ferma più tutto.
Le prove del costruttore sono verdi: 73 su 73.

Ho trovato però 13 difetti nuovi o rimasti: 6 gravi e 7 minori. I tre che contano di più:

- **Rifare un lavoro non rifà niente.** Esempio: il giudice boccia la scena del pane, tu cambi la descrizione e rilanci. La scheda trova le clip vecchie nella cartella, non ne genera nessuna nuova, e consegna la clip vecchia dicendo «buona».
- **La scheda non si spegne da sola.** Il programma si ferma quando finiscono i minuti del tetto, ma il contatore del noleggio no. Nel deposito non c'è niente che spenga la scheda: oggi il tetto vale solo se qualcuno la spegne a mano entro 5 minuti.
- **Un prezzo orario sbagliato spegne l'orologio.** Se a chi lancia la scheda arriva un prezzo «non è un numero» (NaN), la scheda lavora senza limite di tempo. Ignora anche il freno di riserva: con un freno di 3 secondi ha lavorato 45 secondi, poi è caduta.

## Cosa cambia per te

Per la prima prova firmata (tetto 2,50 $, piano d'esempio, cartella nuova) il codice regge, a tre condizioni:

- Chi lancia la scheda la spegne appena il programma esce.
- Chi la lancia scrive il prezzo orario vero, con un numero (per esempio 0.45).
- Il disco della scheda è da almeno 100 GB: i modelli da soli ne occupano circa 75.

Dalla seconda prova in poi le cose cambiano: rifare una scena bocciata è proprio il caso che non funziona.

Il preventivo e i minuti della scheda vanno d'accordo solo se la scheda costa quanto stimato, 0,45 $ all'ora.
Se costa di più e il tetto è stretto, la scheda parte lo stesso: spende tutto il tetto e consegna un reel a metà.
Esempio: tetto 1 $, scheda a 0,60 $ all'ora. Servono 49 minuti di lavoro, la scheda se ne concede 44.

## Cosa devi fare

Niente adesso. I difetti vanno al costruttore, la sessione che ha scritto il generatore.
Prima della prima prova chiedi alla sessione di vast.ai di farti vedere, già scritto, il comando di spegnimento.
Prima della seconda prova vanno chiusi i sei gravi: per ognuno c'è la correzione e la prova che deve diventare verde.

## Cosa non ho verificato

- **La scheda vera.** Non l'ho accesa, come da mandato. Ho usato il ComfyUI finto, un server di scarico locale e un SeedVR2 finto, cioè un finto programma di ingrandimento.
- **Lo spegnimento della scheda su vast.ai.** Non ho provato come si spegne una scheda da dentro, né se vast.ai lo permette: lo dice chi lancia la scheda.
- **I pesi dei modelli.** Credo che siano scritti in GiB e non in GB, cioè circa il 7% sotto il vero. L'ho dedotto dai numeri, non l'ho misurato sui file veri.
- **I tempi del giudice sulla scheda.** Qui il giudice ha impiegato 7-8 secondi per clip, su un computer carico. Sulla scheda non lo so.

---

## Dettagli tecnici

Ambiente: copia del generatore in `/tmp/claude-0/s/918036872645/scratchpad/collaudo-bis-scheda/gen`, identica al commit `a569e48a6`; `studio-social` copiato accanto come cartella vera. Node 22.23, Python 3.13, OpenCV 4.14, ffmpeg 6.1. Macchina carica: load 12-17 su 4 core, con altri collaudi in parallelo.
Nel seguito `S=/tmp/claude-0/s/918036872645/scratchpad/collaudo-bis-scheda`. Le porte usate dagli script vanno da 9611 a 9633.

Attrezzi, tutti in `S`:
- `prepara-bis.mjs`: prepara un lavoro piccolo dal piano d'esempio, col tetto vero (di serie 5 $), senza lanciarlo.
- `riproduci/comune.sh`: accende e spegne il ComfyUI finto, prepara, lancia `esegui.py` come sulla scheda.
- `riproduci/d1…d11`: uno script per difetto; ogni difetto l'ho riprodotto due volte, a mano e poi con lo script.
- `server-scarico.py`: server su 127.0.0.1 che manda un modello lento o troncato. Niente rete esterna.
- `shim-lento/ffmpeg`: un ffmpeg che aspetta prima di partire, messo solo nel PATH di `esegui.py`.
- `comfy-9612/custom_nodes/seedvr2_videoupscaler/inference_cli.py`: un SeedVR2 finto che lavora N secondi e fallisce.
- `con-ctrlc.py`: lancia un processo che sente il Ctrl-C anche in sottofondo.
- `mutanti.py`: i mutanti; gli esiti stanno in `mutanti-esito.txt` e `mutanti-esito2.txt`.

Prima cosa fatta: la batteria del costruttore sulla copia. **73 su 73 verdi**, 645 s (`TMPDIR=$S/tmp node --test gen/test/generatore.test.mjs`, uscita in `test-base.txt`).

### Riassunto

| Codice | Gravità | In una riga |
|---|---|---|
| S1 | grave | rifatto `prepara` nella stessa cartella con un prompt nuovo: nessuna clip rigenerata, la clip vecchia consegnata come «buona», uscita 0 |
| S2 | grave | nessuno spegne la scheda quando `esegui.py` esce: il tetto vale solo se la si spegne a mano entro 5 minuti |
| S3 | grave | `--prezzo-ora NaN` (o quasi zero, o al minuto) spegne l'orologio e anche `--max-minuti`; `0` o niente ripiegano in silenzio sui 0,45 stimati |
| S4 | grave | lo scarico dei modelli non guarda l'orologio, accetta un file troncato e non lo riscarica più |
| S5 | grave | dopo una caduta `esito.json` dice «uscita 0, niente di incompleto»; il codice d'uscita 1 è lo stesso delle scene da rifare; il Ctrl-C non ferma ComfyUI |
| S6 | grave | la scheda parte anche quando, al prezzo vero, il lavoro stimato non ci sta nei minuti del tetto; tetto uguale al preventivo accettato a margine zero |
| S7 | minore | ingrandimento di riserva (ffmpeg): riceve di nuovo tutto il tempo già speso da SeedVR2, e allo scadere fa cadere la scheda |
| S8 | minore | il giudizio non guarda l'orologio, non è nel preventivo e non viene misurato |
| S9 | minore | con una ComfyUI bloccata la scheda prova tutti i grafi uno dopo l'altro, 30 minuti ciascuno |
| S10 | minore | lavoro pagato che si rifà: ingrandimento dopo un nuovo giudizio; immagini chiave e modelli su una scheda nuova |
| S11 | minore | la scheda non ricontrolla i numeri del lavoro: tetto 1000 $, traffico negativo, `--max-minuti 0`, scappatoia `--prova-finta`, tetto «0x10» |
| S12 | minore | `da` su una scena generata: clip troppo corta, il giudice la promuove guardandone 0,78 s |
| S13 | minore | le prove non guardano l'orologio vero: 8 mutanti su 19 sopravvivono, tutti sul tempo o sull'esito |

---

### S1 · grave · Rifare un lavoro non rifà niente: la clip vecchia esce come buona

**Come riprodurlo:** `bash $S/riproduci/d3-prompt-cambiato.sh`
(usa `node gen/genera.mjs prepara` vero, due volte nella stessa cartella, con `piani/stale-A.json` e poi `piani/stale-B.json`, che cambia il prompt della scena `pane`).

**Cosa succede.**
1. `prepara` col prompt A, poi un giro sulla scheda finta: uscita 0, secondi di lavoro `{'immagini': 0.7, 'clip': 4.4, 'ingrandimento': 36.3}`.
2. `prepara` col prompt B («a baker slowly slices the loaf…») nella stessa cartella: uscita 0, **nessun avviso** sulle uscite e su `esito.json` del giro prima. Il `lavoro.json` nuovo ha il prompt B.
3. Giro sulla scheda: uscita 0, **0 clip generate**, secondi di lavoro identici. L'esito dice `buona, vincitrice v1.mp4`, e `uscite/pane/v1.mp4` ha la stessa impronta md5 del giro A.

La scheda consegna, per il prompt B, la clip del prompt A.
Su una scheda nuova, con ComfyUI vuoto, l'immagine chiave si rifà col prompt B ma le clip no. Il risultato è una `chiave.png` nuova accanto a clip fatte su quella vecchia.

Lo stesso vale senza cambiare niente. Una scena bocciata (`da_rifare`) rilanciata così com'è non si rifà: i semi sono fissi, le clip ci sono già, il giudizio con gli stessi file non si ripete. Il montaggio dice «Rifalla», ma non esiste un modo documentato per rifarla.

È il primo caso che capita dopo la prima prova. `prepara` scrive di serie in `lavori/<id del piano>`, la stessa cartella ogni volta. E `COME-SI-LANCIA.txt` dice di riportare `uscite/` ed `esito.json` lì.

**Cosa dovrebbe succedere.** Un pezzo già fatto si tiene solo se è stato fatto con lo stesso grafo. Se il prompt cambia, la clip si rigenera e la vecchia si archivia, non si cancella.

**Dove.**
- `scheda/esegui.py:251`: una clip si salta se `esito` la conosce e il file esiste, senza guardare il grafo.
- `:230`: lo stesso per le immagini chiave.
- `:182-183`: il giudizio non si ripete se i nomi dei file sono gli stessi.
- `:177`: il giudice prende i file che trova nella cartella, non quelli che questo lavoro ha prodotto.
- `genera.mjs:63-86`: `scriviLavoro` non guarda se nella cartella ci sono già `esito.json` e `uscite/`.
- `genera.mjs:221`: la cartella di serie è sempre la stessa.

**Correzione.**
1. `esito.json` salva per ogni clip e per ogni immagine l'impronta (sha256) del suo grafo. Se l'impronta di `lavoro.json` è diversa, il pezzo si rifà. La variante vecchia va in `uscite/<scena>/archivio/<data>/`, mai cancellata.
2. `giudica_scena` vota solo le varianti che `esito.d['clip']` dà riuscite in questo lavoro, non tutti i `v*.mp4` della cartella.
3. `prepara`, se trova `esito.json` o `uscite/` di un lavoro diverso, li sposta in `archivio/<data ora>/` e lo dice.
4. Per «rifare» una scena senza cambiare il prompt serve un modo scritto, per esempio `--rifai <scena>`, che sposta i semi (`seme(id, scena, variante + 100·giro)`).

**Prova che deve diventare verde:** lo script `d3`. Dopo il giro B: almeno 1 clip generata, e `v1.mp4` diversa da quella del giro A. Oggi è rosso.

### S2 · grave · Nessuno spegne la scheda: il tetto vale solo se la si spegne a mano

**Come riprodurlo:** ogni script di `riproduci/`. Quando `esegui.py` esce, ComfyUI resta acceso (qui il finto; sulla scheda il `nohup python3 main.py` di `avvia.sh`). Nel generatore nessuna riga ferma la scheda: l'unica parola sullo spegnimento è il commento di `scheda/esegui.py:137`, «la scheda si spegne comunque».

**Cosa succede.**
- I minuti di `esegui.py` si calcolano supponendo che dopo l'uscita la scheda si spenga entro 5 minuti (`chiusura: 300` in `lib/conto.mjs:13`, letto da `esegui.py:61`).
- Il LEGGIMI dice «si ferma da sola quando i minuti pagati dal tetto finiscono» (`LEGGIMI.md:23`). A fermarsi è il programma, non il contatore del noleggio.
- Il programma che lancia e spegne la scheda «non è ancora collegato» (`LEGGIMI.md:44`). Nel deposito non c'è.
- Se chi lancia si dimentica, o la sessione che lancia cade, la scheda costa 0,45 $ all'ora finché qualcuno non se ne accorge: 10,80 $ al giorno, più di quattro tetti della prima prova.

**Cosa dovrebbe succedere.** Il tetto deve valere anche se chi lancia sparisce: la scheda si spegne da sola alla fine, e comunque allo scadere del tempo pagato.

**Dove.** `scheda/avvia.sh` (nessun guardiano), `scheda/esegui.py:137` e `:335` (esce e basta), `LEGGIMI.md:23`.

**Correzione.**
1. `avvia.sh` alla prima riga scrive l'ora di accensione (`date +%s > $LAVORO/acceso-alle`).
2. Poi accende un guardiano in sottofondo che spegne la scheda a `acceso-alle + minuti pagati dal tetto`, qualunque cosa succeda a `esegui.py`.
3. `esegui.py` alla fine chiama lo stesso spegnimento. Il modo di spegnere dipende da vast.ai: lo deve dire chi lancia la scheda (da verificare se dentro la scheda c'è una chiave che permette di fermarla).
4. Finché non c'è, il LEGGIMI va corretto: «il programma si ferma; la scheda la spegne chi l'ha accesa».

**Prova:** `verifica: {tipo: "umano"}`, sulla scheda vera. Si accende, si lancia `esegui.py` con `--max-minuti 1`, e nel pannello di vast.ai la scheda deve risultare spenta entro 6 minuti senza che nessuno la tocchi.

### S3 · grave · Un prezzo orario non valido spegne l'orologio

**Come riprodurlo:**
```bash
bash $S/riproduci/d1-prezzo-nan.sh              # dal vivo, ComfyUI finto con grafi da 4 s
python3 $S/riproduci/d9-numeri-del-lavoro.py    # i minuti che la scheda si concede, caso per caso
```

**Cosa succede.**
- `--prezzo-ora 0.45 --max-minuti 0.05`: si ferma dopo **3,7 s**, uscita 1, `tempo_finito: true`. Giusto.
- `--prezzo-ora NaN --max-minuti 0.05`: «minuti concessi dal tetto: nan». Genera **tutte e tre le clip in 45 s**: l'orologio e anche il freno più stretto sono spenti.
  - Poi `ingrandisci` riceve `max(1, nan)` = 1 secondo, ffmpeg non ce la fa, `TimeoutExpired` e la scheda cade (vedi S5 e S7).
  - Sulla scheda vera, con SeedVR2, lo stesso secondo farebbe scrivere «tempo finito» anche se il tempo non è finito.
- `esito.json` contiene `"minuti_concessi": NaN`, che non è JSON valido: Node risponde `SyntaxError: Unexpected token 'N'`. Quindi `genera.mjs monta`, che legge `esito.json` con `JSON.parse`, cade.
- Python accetta come numero «nan», «NaN» e «inf». Un lanciatore in JavaScript che calcola il prezzo da un campo mancante può produrre proprio la stringa «NaN».
- Gli altri prezzi che passano, tutti col tetto di 2,50 $:

| Prezzo passato | Minuti che la scheda si concede |
|---|---|
| `1e-9` | 125 miliardi |
| `0.0075` (prezzo al minuto invece che all'ora) | 16.705 |
| `0` | 264, in silenzio: ripiega sui 0,45 della stima, perché 0 è «falso» |
| niente | 264, in silenzio, ripiega sui 0,45 della stima |

  Se la scheda vera costa 0,90 $ all'ora e il prezzo manca, la scheda si concede 264 minuti calcolati a 0,45: nel caso peggiore spende circa 4,60 $ su un tetto di 2,50, quasi il doppio.

**Cosa dovrebbe succedere.** Senza un prezzo vero, finito e plausibile la scheda non parte (uscita 2), come senza tetto.

**Dove.** `scheda/esegui.py:37` (prezzo facoltativo), `:57` (`a.prezzo_ora if a.prezzo_ora else …`), `:58` (`prezzo <= 0` è falso per NaN), `:63-64` (`min(nan, x)` resta nan), `:77` (`json.dump` senza `allow_nan=False`), `:311` (`max(1, resta())`).

**Correzione.**
1. Fuori dalla prova finta, `--prezzo-ora` diventa obbligatorio.
2. `math.isfinite(prezzo) and 0.05 <= prezzo <= 10`. Se il prezzo è più del doppio o meno della metà di `L['scheda']['prezzoOra']`, si stampa un avviso.
3. `minuti` finito e positivo, altrimenti uscita 2.
4. `json.dump(..., allow_nan=False)`.

**Prova che deve diventare verde:** `esegui.py --prezzo-ora NaN` (e `0`, `1e-9`, e senza `--prezzo-ora`) su un lavoro col tetto deve uscire 2 senza creare `esito.json`. Oggi esce 1 dopo aver lavorato.

### S4 · grave · Lo scarico dei modelli: fuori dall'orologio, e un file troncato vale per sempre

**Come riprodurlo:** `bash $S/riproduci/d2-scarico.sh` (server locale su 127.0.0.1:9622).

**Cosa succede.**
- **A. Fuori orologio.** Un modello servito lento (600 kB a 20 kB/s) con un freno di 6 s: lo scarico dura **31 s**, poi alla prima immagine arriva «tempo finito».
  - Lo scarico non guarda mai l'orologio. `urlopen(timeout=60)` scade solo se per 60 s non arriva niente: una connessione che manda un byte ogni 59 s non finisce mai.
  - Sforo: illimitato, finché qualcuno non spegne la scheda (vedi S2).
- **B. File troncato accettato.** Il server dichiara 1.074.000 byte e chiude dopo 1.020.300, cioè il 95%. `scarica` lo accetta, perché supera il 97% del peso scritto (0,001 GB). Al giro dopo, col server che manda tutto, il file **non si riscarica**: è dato per buono per sempre su quella scheda.
  - Python non segnala la chiusura anticipata: `HTTPResponse.read(n)` restituisce vuoto invece di un errore.
  - I pesi in `lib/modelli.mjs` sembrano scritti in GiB, non in GB. Per esempio 13,31 per il Wan da circa 14,29 GB: 13,31 GiB sono 14,29 GB. Se è così, la soglia del 97% accetta un modello troncato fino al **90%** della sua lunghezza vera.
  - Con un Wan troncato ogni clip fallisce, tutte le scene risultano `mancante`, e il giro intero si paga per niente, compresi 0,41 $ di traffico. Rilanciare sulla stessa scheda non lo ripara.
- **C. Controllo dopo lo spostamento.** Troncato al 50%: `RuntimeError`, ma il file rotto è già stato rinominato al posto di quello buono (`os.replace` prima del controllo). La scheda cade (vedi S5) e al giro dopo riscarica da zero, senza riprendere da dove era.

**Cosa dovrebbe succedere.**
- Lo scarico si ferma allo scadere dei minuti, come i grafi.
- Un file si accetta solo se è lungo esattamente quanto dichiara il server (`Content-Length`) o quanto scritto nel catalogo, in byte.
- Il controllo si fa sul `.part`, prima di rinominarlo.

**Dove.** `scheda/esegui.py:84-103`: `:88` e `:98` (soglia del 97%), `:94-95` (copia senza orologio), `:96` (`os.replace` prima del controllo a `:98`); `:220-221` (scarico senza scadenza); `lib/modelli.mjs:12-21` (pesi).

**Correzione.**
1. `scarica(modelli, comfy, esito, scadenza)`: copia a blocchi da 16 MB, e dopo ogni blocco `if time.time() > scadenza: raise TempoFinito`.
2. Si confronta la lunghezza del `.part` con `int(r.headers['Content-Length'])`. Si rinomina solo se coincide.
3. Il catalogo porta i byte esatti (e meglio l'sha256) di ogni file. La soglia del 97% sparisce.
4. Se il `.part` esiste, si riprende con l'intestazione `Range`.

**Prova che deve diventare verde:** lo script `d2`. A: lo scarico si ferma entro 2 s dal freno. B: il file troncato non viene accettato (uscita diversa da 0, nessun `modello.safetensors` al suo posto). C: il `.part` resta `.part`.

### S5 · grave · Dopo una caduta esito.json dice «tutto bene»

**Come riprodurlo:** `bash $S/riproduci/d4-esito-dopo-caduta.sh`

**Cosa succede.**
- Giro 1 completo: `{'finito': True, 'incompleto': [], 'uscita': 0}`.
- Giro 2: un modello si scarica a metà, `RuntimeError` non gestito, il processo esce **1**. `esito.json` ora dice `{'finito': False, 'incompleto': [], 'uscita': 0}` e le scene `buona`.
  - `uscita: 0` e `incompleto: []` sono del giro prima.
  - Il codice 1 è lo stesso che il LEGGIMI e `COME-SI-LANCIA.txt` danno a «qualche scena da rifare».
- Giro 3: Ctrl-C durante una clip. `KeyboardInterrupt`, `esito.json` con `incompleto: []`. ComfyUI finisce lo stesso la clip interrotta (`pane_v2_00001_.mp4` compare dopo): `/interrupt` si manda solo quando scade il tempo, non al Ctrl-C. Ripartendo, quella clip si genera una seconda volta e si paga due volte.
- Le altre strade che fanno cadere la scheda allo stesso modo:
  - scarico (errore HTTP, disco pieno);
  - copia degli ingressi;
  - ffmpeg di riserva (S7);
  - risposta di ComfyUI che non è JSON, o senza `prompt_id`;
  - il segnale di fine mandato da un lanciatore (`SIGTERM`).
- `finito: true` vuol dire «il programma è arrivato in fondo», non «il lavoro è fatto». Con tutte e due le scene `mancante` (nessuna clip riuscita) l'esito dice `finito: true`. Si riproduce con `bash $S/riproduci/d4b-finito-vero.sh`.
- `genera.mjs prova-finta` tratta l'uscita 1 di una caduta come «scene da rifare» e va avanti a montare. Il montaggio poi scrive «il giudice l'ha data «undefined» … montala lo stesso con --accetta-da-rifare pane»: consiglia di accettare a mano una scena che era buona.

**Cosa dovrebbe succedere.**
- All'avvio si azzerano `uscita` e `minuti_totali`, e si scrive `stato: "in_corso"`.
- Qualunque eccezione, Ctrl-C compreso, passa da un `finally` che manda `/interrupt`, scrive l'esito vero (`stato: "caduta"`, `errore: …`, `incompleto` calcolato) ed esce con un codice suo, per esempio 3.

**Dove.** `scheda/esegui.py:209` (non azzera `uscita`), `:219` e `:315` (si prende solo `TempoFinito`), `:329` (`finito`), `:335`; `genera.mjs:167`.

**Correzione.**
1. `try/except BaseException/finally` intorno a tutto `main`.
2. `esito.d['uscita'] = None` all'avvio.
3. `incompleto` calcolato anche nella caduta.
4. Uscita 3 per «caduto», documentata in `COME-SI-LANCIA.txt`.
5. `/interrupt` anche su `KeyboardInterrupt` e `SIGTERM`.
6. `finito` rinominato o affiancato da `completo = (incompleto == [])`.

**Prova che deve diventare verde:** lo script `d4`. Dopo il giro 2, `esito.json` non deve contenere `uscita: 0`, e il codice deve essere diverso da 0 e da 1.

### S6 · grave · La scheda parte anche quando sa che non finirà

**Come riprodurlo:** `node $S/riproduci/d10-preventivo-prezzo-vero.mjs`

**Cosa succede.** Il preventivo si calcola sempre a 0,45 $ all'ora: `prepara` non accetta un prezzo. La scheda confronta col tetto quel preventivo, non quello al prezzo vero. Esempi sul piano d'esempio (0,89 $, 49 minuti dentro `esegui.py`):

| Tetto | Prezzo vero | `prepara` | Minuti concessi | Esito |
|---|---|---|---|---|
| 1 $ | 0,60 $/h | accetta | 44,0 | **non ci sta, ma la scheda parte**; preventivo vero 1,05 $ |
| 2,5 $ | 2,00 $/h | accetta | 47,7 | **non ci sta, ma la scheda parte**; preventivo vero 2,54 $ |
| 0,89 $ (uguale al preventivo) | 0,45 $/h | accetta | 49,0 | margine zero |

Nei primi due casi la scheda lavora fino all'ultimo minuto pagato e consegna un reel a metà: paga tutto il tetto per niente di montabile.
Il margine zero è peggio di come sembra. Il preventivo non conta il giudizio (S8), conta il caricamento dei modelli fuori dall'orologio (succede invece al primo grafo), e il traffico è calcolato sui pesi in GiB (S4), circa il 7% in meno.
La prova del costruttore (`test/generatore.test.mjs:197-200`) accetta in modo esplicito un minuto in meno (`>= prev.minutiEsegui - 1`).
Una RTX 5090 su vast.ai costa spesso più di 0,55 $ all'ora: un tetto «stretto» da 1 $ è un caso realistico.

**Cosa dovrebbe succedere.** La scheda, all'avvio, ricalcola i minuti stimati al prezzo vero, giudizio compreso. Se superano i minuti concessi, non parte (uscita 2) e lo dice: «a 0,60 $/h il lavoro stimato chiede 49 minuti, il tetto ne paga 44: alza il tetto a 1,10 $ o togli una variante». `prepara` chiede un margine, per esempio tetto almeno 1,25 volte il preventivo, oppure avvisa.

**Dove.** `scheda/esegui.py:55` (confronta il preventivo a 0,45), `:62` (minuti al prezzo vero, mai confrontati con `prev['minutiEsegui']`); `genera.mjs:217` (`preparaLavoro` senza `scheda`); `lib/conto.mjs:65-70` (nessun margine); `lib/conto.mjs:6-14` (manca il giudizio).

**Correzione.**
1. `minuti_concessi` ritorna errore se `minuti < prev['minutiEsegui'] + minuti del giudizio + margine`. `minutiEsegui` sono minuti, non dollari: non dipendono dal prezzo, quindi il confronto vale a qualunque prezzo vero.
2. `prepara --prezzo-ora`, per fare il preventivo al prezzo della scheda che si noleggia.
3. Un avviso quando il tetto è sotto 1,25 volte il preventivo.

**Prova che deve diventare verde:** un lavoro col tetto 1 $ lanciato con `--prezzo-ora 0.60` deve uscire 2 prima di toccare ComfyUI. Oggi parte.

---

### S7 · minore · Ingrandimento di riserva: doppio tempo, e la scheda cade allo scadere

**Come riprodurlo:** `bash $S/riproduci/d5-ingrandimento.sh` (SeedVR2 finto che fallisce; `ffmpeg` lento solo nel PATH della scheda).

**Cosa succede.**
- **A.** Freno di 45 s. SeedVR2 lavora 25 s e fallisce, poi ffmpeg riceve di nuovo **tutto** il tempo che restava prima di SeedVR2. Fine a **70 s** invece di 45.
- **A e B.** Quando il tempo di ffmpeg scade, `subprocess.TimeoutExpired` non è gestito: traceback, uscita 1. `esito.json` resta con `incompleto: []`, `uscita: None` e la scena senza `stato`, anche se era stata giudicata buona (S5).
- Anche un `CalledProcessError` di ffmpeg fa cadere tutta la scheda.
- Quando SeedVR2 fallisce su tutte le scene, il reel esce ingrandito con ffmpeg (lanczos) e uscita 0. L'esito lo scrive (`ingrandita: "ffmpeg"`), ma il codice d'uscita no.

**Cosa dovrebbe succedere.** ffmpeg riceve il tempo che resta davvero. Allo scadere arriva `TempoFinito`; un ffmpeg che fallisce lascia la scena «buona, non ingrandita», senza far cadere la scheda.

**Dove.** `scheda/esegui.py:161-163` (SeedVR2, giusto), `:168-169` (ffmpeg: stesso `secondi_max`, nessun `except`), `:311`.

**Correzione.** `ingrandisci` riceve la scadenza, non i secondi. Passa a ffmpeg `scadenza - time.time()`. `TimeoutExpired` diventa `TempoFinito`, `CalledProcessError` diventa un errore della scena.

**Prova:** lo script `d5`. A deve finire entro 47 s con `tempo_finito: true`. B deve uscire 1 con `tempo_finito: true`, senza traceback.

### S8 · minore · Il giudizio non guarda l'orologio, non è nel preventivo e non si misura

**Come riprodurlo:** `bash $S/riproduci/d6-giudizio-fuori-orologio.sh`

**Cosa succede.** Freno di 18 s, sei clip finite a 9 s. Il giudice le vota tutte e sei e il tempo finito viene dichiarato a **54,3 s** (alla prima prova: 64,4 s). In `esito.json` i secondi sono `{'immagini': 0.9, 'clip': 7.9}`: il giudizio non compare.
Qui il giudice impiega circa 7-8 s per clip. Col piano d'esempio portato a 6 varianti e a tre scene eroe sono 18 varianti più 3 piene: 2-3 minuti fuori orologio e fuori preventivo.
Non misurarlo vuol dire che la prima prova pagata non potrà tarare questa voce del preventivo.

**Dove.** `scheda/esegui.py:271-274` e `:292` (giudizio senza orologio né `esito.tempo`), `lib/conto.mjs:6-14`.

**Correzione.** `esito.tempo('giudizio', …)`. Un controllo `resta()` fra una scena e l'altra. Una voce `giudizio` nel preventivo, per esempio 10 s per clip finché non si misura.

### S9 · minore · Con una ComfyUI bloccata la scheda prova tutti i grafi, 30 minuti ciascuno

**Come riprodurlo:** `bash $S/riproduci/d11-comfy-bloccata.sh` (finto con grafi da 600 s, `--attesa-max 3`).

**Cosa succede.** L'immagine chiave di `verdura` non finisce, poi `pane/v1`, `v2` e `v3`, uno dopo l'altro, 3 s ciascuno: 12,7 s, uscita 1.
Con `--attesa-max` di serie (1800 s), sul piano d'esempio sono 3 immagini chiave × 30 minuti = 90 minuti a vuoto.
Con foto vere al posto delle immagini generate sono 9 clip × 30 minuti = 270 minuti: più dei 264 che un tetto di 2,50 $ concede, cioè tutto il tetto. Sulla scheda vera i grafi nuovi si mettono in fila dietro quello bloccato, quindi falliscono tutti.
Lo stesso vale per un errore che si ripete dopo minuti di lavoro, per esempio la memoria che finisce a fine campionamento: si paga una volta per ogni variante.

**Dove.** `scheda/esegui.py:41` (`--attesa-max 1800` fisso), `:140-141`, `:236` e `:261` (si passa sempre al grafo dopo).

**Correzione.** `attesa_max` per grafo pari a circa tre volte i secondi stimati del pezzo (clip veloce circa 10 minuti, piena circa 50). Dopo un grafo scaduto, o tre errori uguali di fila, la scheda si ferma, scrive `stato: "comfy_bloccata"` ed esce.

### S10 · minore · Lavoro pagato che si rifà

**Come riprodurlo:** `bash $S/riproduci/d7-lavoro-rifatto.sh`

**Cosa succede.**
- **(a)** Giro 1, `pane/v2` fallisce: vince v1, ingrandita, uscita 0. Giro 2, v2 riesce, la scena si rigiudica, vince ancora v1. Ma il dizionario della scena è stato riscritto da capo, quindi si è perso `ingrandita`, e l'ingrandimento si rifà: secondi da 19,4 a 35,5. Sulla scheda sono circa 5 minuti per scena, contro la promessa del docstring («le vincitrici già ingrandite non si ingrandiscono di nuovo»).
- **(b)** Lo stesso lavoro, finito, rilanciato su un ComfyUI nuovo (una scheda nuova): le immagini chiave si rigenerano anche se tutte le clip sono fatte.
- In più `scarica` scarica sempre tutti i modelli fissi: circa 70 GB e 0,41 $ di traffico, anche quando resta solo l'ingrandimento.
- Una ripartenza dopo il tempo finito avviene di solito su una scheda nuova, quindi si paga così ogni volta.

**Dove.** `scheda/esegui.py:191-192` (dizionario nuovo che perde `piena`, `ingrandita`, `ingrandita_da`), `:230` (immagine saltata solo se c'è nell'`input` di ComfyUI), `:221` (tutti i modelli).

**Correzione.**
1. Se la vincitrice non cambia, si tengono `piena`, `ingrandita` e `ingrandita_da`.
2. L'immagine chiave si ricopia da `uscite/<scena>/chiave.png` invece di rigenerarla.
3. Si scaricano solo i modelli dei pezzi che mancano: Qwen solo se manca un'immagine, Wan solo se manca una clip.

### S11 · minore · La scheda non ricontrolla i numeri del lavoro

**Come riprodurlo:** `python3 $S/riproduci/d9-numeri-del-lavoro.py` e `bash $S/riproduci/d9-tetto-a-mano.sh`

**Cosa succede.** `lavoro.json` si può cambiare a mano, ma la scheda è l'ultima difesa. Le stesse regole del comando non valgono lì:

| Cosa si scrive | Minuti che la scheda si concede |
|---|---|
| `"tetto": 1000` (`prepara` ne ammette al massimo 20) | **133.264**, cioè 92 giorni; dal vivo stampa «minuti concessi dal tetto: 133264» e parte |
| `"costoTraffico": -100` | 13.652 |
| `"costoTraffico": NaN` | nan (vedi S3) |
| `"orologio": {"preparazione_s": -1e6}` | 16.940 |
| `"scheda": {"prezzoOra": NaN}` senza `--prezzo-ora` | nan |
| `--max-minuti 0` | 264: ignorato, perché 0 è «falso» |

- `--prova-finta --salta-scarico` salta il tetto anche quando c'è, e non controlla di parlare col ComfyUI finto. Il finto risponde `"os": "finto"` a `/system_stats`. Su una scheda che ha già i modelli (la seconda volta sulla stessa scheda), genera davvero, senza tetto, per 90 minuti o per qualunque `--max-minuti` (provato: `1e9`).
- In `prepara`, `--tetto 0x10` vale 16 $ (`Number("0x10")`).

**Dove.** `scheda/esegui.py:48-51`, `:53` (nessun massimo), `:60-62`, `:63`; `lib/conto.mjs:50-53`.

**Correzione.**
1. Le stesse regole di `controllaTetto` anche nella scheda: tetto finito, positivo, al massimo 20.
2. `costoTraffico` e `orologio` finiti e non negativi.
3. `if a.max_minuti is not None`.
4. `--prova-finta` solo se `/system_stats` risponde `os == "finto"`, e col tetto ignorato solo se il tetto manca.
5. `leggiTetto` accetta solo `/^\d+([.,]\d+)?$/`.

### S12 · minore · `da` su una scena generata: clip troppo corta, promossa lo stesso

**Come riprodurlo:** `bash $S/riproduci/d8-da-su-scena-generata.sh`

**Cosa succede.**
- Con `"da": 2.5` sulla scena generata `pane`, il controllo del piano dà 0 errori.
- La clip si genera lunga come sempre, 3,28 s, ma il reel ne chiede il pezzo da 2,5 a 4,5 s.
- Il giudice guarda solo 0,78 s, la promuove (voto 100, `buona`) e la scheda la ingrandisce. Uscita 0.
- Il montaggio controlla la lunghezza solo delle riprese vere (`lib/montaggio.mjs:55`).
- Le clip pagate non servono, e lo si scopre solo al montaggio, o con un reel più corto dell'audio.

**Dove.** `lib/piano.mjs:68`, `lib/lavoro.mjs:117` (`Math.max(3.4, s.secondi + 1)` ignora `da`), `lib/montaggio.mjs:55`.

**Correzione.** `da` vietato sulle scene generate, oppure clip lunga `da + secondi + 1`. Il giudice vota 0 sotto `secondi` guardati.

### S13 · minore · Le prove non guardano l'orologio vero: 8 mutanti su 19 sopravvivono

**Come riprodurlo:** `cd $S && python3 mutanti.py <nome>`. Gira le prove della scheda e del conto: filtro `la scheda|il conto e il tetto`, 21 casi, circa 100 s per mutante.

| Mutante | Esito |
|---|---|
| M01 tetto ignorato dalla scheda | ucciso |
| M02 minuti del tetto contati in ore (`* 3600`) | **sopravvive** |
| M03 preparazione e chiusura non tolte dai minuti | **sopravvive** |
| M04 `--prezzo-ora` ignorato | **sopravvive** |
| M05 scadenza dentro il grafo spenta (niente `/interrupt`) | **sopravvive** |
| M06 ffmpeg di riserva senza tempo massimo | **sopravvive** |
| M07 `incompleto` senza le scene buone non ingrandite | **sopravvive** |
| M08 `finito` sempre vero | ucciso |
| M09b traffico non tolto dai minuti | **sopravvive** |
| M10 `--max-minuti` ignorato fuori dalla prova finta | **sopravvive** |
| M11 prova finta che ignora `--max-minuti` | ucciso |
| M12 ingrandimento rifatto a ogni giro | ucciso |
| M13 filtro delle varianti come prima di G7 | ucciso |
| M14 giudizio rifatto a ogni giro | ucciso |
| M15 niente `try` per variante (G9) | ucciso |
| M16 ingrandisce anche le scene da rifare (G1) | ucciso |
| M17 preventivo che ignora i fotogrammi (G6) | ucciso |
| M18 tetto massimo di 20 $ spento (G17) | ucciso |
| M19 la scheda accetta un preventivo sopra il tetto | ucciso |

Il mio primo M09 era scritto male: una parentesi in meno, quindi ucciso per errore di sintassi. Non lo conto. M09b è quello giusto.

Il conto: 19 mutanti validi, 11 uccisi e 8 sopravvissuti. Gli 11 uccisi coprono le correzioni del primo referto che toccano la scheda (G1, G5 per il tetto, G6, G7, G9, G17): quelle sono presidiate davvero. Degli 8 sopravvissuti, 5 toccano il conto dei minuti dal tetto e dal prezzo (M02, M03, M04, M09b, M10): su quel conto, che è il pezzo che protegge i soldi, non c'è nessuna prova. Altri 2 toccano il freno durante il lavoro (M05, M06), l'ultimo l'elenco delle scene incomplete (M07).

Perché sopravvivono: tutte e quattro le prove della scheda contro il finto usano `--prova-finta` (`test/generatore.test.mjs:291-351`). Il conto dei minuti dal tetto e dal prezzo, cioè il pezzo che protegge i soldi, in Python non lo prova nessuno: c'è solo la copia in JavaScript (`minutiConcessi`, `:197-200`), che la scheda non usa.
La prova dell'orologio dice «ferma ComfyUI», ma non guarda se `/interrupt` arriva. Il finto conta le interruzioni (`prova/comfy_finto.py:201`) ma non le fa vedere.

**Correzione.**
1. Una prova della scheda **col tetto vero**: tetto 5 $, `--prezzo-ora 3600`. Deve stampare e scrivere `minuti_concessi` uguale a `(5 − traffico)/3600·60 − 15`, un numero scritto nella prova.
2. Una prova con `--max-minuti` fuori dalla prova finta.
3. Il finto risponde a `GET /interrupt_count`, e la prova dell'orologio lo vuole uguale a 1.
4. Le prove di S3, S4, S5 e S7 qui sopra.

---

## I difetti del primo referto che toccano la scheda: sono chiusi?

| Codice | Stato | Come l'ho verificato |
|---|---|---|
| G1 (lato scheda) | chiuso | una scena `da_rifare` non si ingrandisce e la scheda esce 1 (mia prova `r-ingr1`, prova G1 del costruttore, mutante M16) |
| G5 | **chiuso a metà** | Chiuso: tetto letto, preventivo sopra il tetto rifiutato, minuti dal tetto, `finito` falso e `incompleto` quando il tempo finisce. Aperto: orologio fuori da scarico e giudizio (S4, S8), prezzo non controllato (S3), nessun massimo sulla scheda (S11), preparazione supposta e non misurata (S2), esito falso dopo una caduta (S5) |
| G6 | chiuso | `secondi: "2"` fermato; clip generate al massimo 4 s; il preventivo scala coi fotogrammi (una scena da 4 s costa più di una da 2) |
| G7 | chiuso per il caso del referto | due giri di fila: il secondo esce 0, stessa vincitrice, ingrandimento non rifatto (prova `r-nuova`). Aperti due casi vicini: S1 (prompt cambiato) e S10 (rigiudizio) |
| G9 | chiuso | una variante che fallisce non ferma il giro; con tutte che falliscono e l'immagine chiave rifiutata: due scene `mancante`, uscita 1, nessuna caduta (prova `r-tutte`) |
| G10 | chiuso | id numerico e `../fuori` fermati |
| G11 | chiuso | varianti «tre», 0, 2,5, 100; eroe «false»; camera `constructor`; immagine `../../x.png`, `/etc/passwd`, `.heic`; scena `null`: tutti fermati |
| G17 | chiuso | Infinity, 1e308 e 20,01 rifiutati, «2,5» accettato; resta solo «0x10» (S11) |

## Cose provate che reggono

- **La batteria del costruttore:** 73 su 73 verdi sulla copia.
- **Il tetto nella scheda:** `null`, `0`, `-1`, `"2.5"` (stringa), `true`, `NaN`, `Infinity` e `-Infinity` scritti in `lavoro.json` danno uscita 2 senza partire. Anche il preventivo sopra il tetto dà uscita 2.
- **L'orologio dentro un grafo:** immagine chiave con freno di 5 s, ferma a **5,3 s**; clip con freno di 3 s, ferma a **3,7 s**, «tempo finito durante il grafo», `/interrupt` mandato (letto nel codice, `esegui.py:134-139`). Le clip piene passano dalla stessa strada.
- **La ripartenza dopo un Ctrl-C** (sulla stessa scheda): v1 non si rifà, v2 e v3 sì, vince v2 (100), giusto. L'unico spreco è la clip in volo (S5).
- **Due giri di fila sulla stessa cartella:** il secondo esce 0 e non rifà né clip né ingrandimento.
- **Le varianti:** il filtro `v\d+.mp4` non prende più `vincitrice.mp4` né `v1_piena.mp4`, e l'ingrandimento scrive in `vincitrice.tmp.mp4` poi rinomina. Il caso che faceva cadere il primo referto (G7) non si ripete.
- **Il giudice e i file rotti:** un file illeggibile o con meno di 4 fotogrammi prende 0 senza far cadere la scheda (`giudice.py:160-165`).
- **SeedVR2 ucciso allo scadere:** su una scheda sola non lancia processi figli (letto in `seedvr2_inference_cli.py:581-584`), quindi ucciderlo è pulito. `--output vincitrice.tmp.mp4` ha l'estensione, quindi è un file e non una cartella (`:455`).
- **`prepara`:** senza tetto, con Infinity, 1e308 o 20,01 non scrive niente; con «2,5» scrive `"tetto": 2.5`.
- **Un `esito.json` della versione vecchia** (il `run2` del primo collaudo, con la vincitrice sbagliata di G7): la versione nuova lo rigiudica da capo perché mancano i `voti`. Letto nel codice, non lanciato.

## Notato, non provato (lo segnalo, non lo conto)

- **`avvia.sh` su un'immagine vast.ai che ha già ComfyUI.**
  - Se la porta 8188 è già occupata dal ComfyUI dell'immagine (i modelli ComfyUI di vast.ai lo avviano da soli), il `nohup python3 main.py` fallisce. Il controllo con `curl` però risponde lo stesso, e la scheda parla con un ComfyUI di un'altra versione, senza RIFE né SeedVR2.
  - Se `/workspace/ComfyUI` esiste ma non è un deposito git, `git clone` fallisce.
  - Da provare sulla scheda vera.
- **Il disco.** Servono circa 75 GB di modelli veri più SeedVR2, i pacchetti e le uscite, e nessuno controlla lo spazio libero prima di scaricare. Su un disco piccolo lo scarico cade a metà (S4, S5) dopo aver pagato il traffico.
- **La porta della prova finta** (`genera.mjs:158`): casuale fra 8200 e 8799, senza controllare che sia libera. Era già nel primo referto; non tocca i soldi.
- **`--pausa 0` o negativa:** con 0 la scheda interroga ComfyUI senza pause; con un numero negativo `time.sleep` dà errore e la scheda cade.
- **Il montaggio usa `vincitrice.mp4` senza guardare `ingrandita_da`.** Dopo un rigiudizio che cambia vincitrice e un tempo finito prima dell'ingrandimento, monta l'ingrandimento della vincitrice vecchia. Una scena «buona, non ingrandita» va invece nel reel a 720×1280 senza avviso (`lib/montaggio.mjs:101-104`).

## Un'idea in più: il controllo prima di accendere i contatori

Oggi la scheda scarica 70 GB (0,41 $, 6 minuti) **prima** di sapere se ComfyUI ha i nodi giusti, se il disco basta e se il prezzo ha senso.
Un controllo di 5 secondi all'avvio di `esegui.py` costa niente e ferma prima di spendere i guasti più probabili della prima prova. Cinque punti:

1. `GET /object_info`: ci sono `RIFE VFI`, `WanImageToVideo`, `SaveVideo` e gli altri nodi dei grafi?
2. `shutil.disk_usage`: lo spazio libero è almeno il peso dei modelli più il 20%?
3. Il prezzo è vero e plausibile (S3) e il lavoro ci sta nei minuti (S6)?
4. ComfyUI è quello acceso da `avvia.sh` (PID o versione)?
5. Il guardiano dello spegnimento (S2) è acceso?

Se un punto è rosso, uscita 2 prima di scaricare. È lo stesso principio del tetto: niente si spende finché non si sa che può finire.

## Scorecard del collaudo (1-5)

Profondità 4 · Riproducibilità 5 · Copertura 4 · Calibrazione della gravità 4 · Utilità per chi ripara 5 · Velocità 3.
I due assi più bassi: velocità e copertura. La macchina era carica (load 12-17) e ogni giro di mutante durava circa 100 s. Non ho provato `avvia.sh`, lo spazio su disco e lo spegnimento, che si provano solo sulla scheda vera.

## Lezione per il quaderno qa (non scritta nel deposito, come da mandato)

2026-12-04 15:40 · secondo collaudo del generatore, lente scheda e soldi · la ripartenza «salta quello che c'è già» è giusta solo se ricorda *con cosa* l'ha fatto: S1 consegna la clip di un prompt vecchio perché salta per nome del file, non per impronta del grafo · le correzioni del primo referto erano presidiate dalle prove, il conto dei minuti dal tetto e dal prezzo no (5 mutanti su 5 sopravvivono), perché tutte le prove della scheda usano la scappatoia `--prova-finta` · #collaudo #soldi #ripartenza
