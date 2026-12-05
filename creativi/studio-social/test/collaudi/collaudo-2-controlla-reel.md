---
data: 2026-12-04 15:55
oggetto: secondo collaudo indipendente di creativi/studio-social/controlla-reel.mjs (seconda versione)
collaudatore: qa (non ha costruito il pezzo)
verdetto: NON REGGE
---

# Secondo collaudo del controllo della forma dei reel

**Verdetto: NON REGGE**

Dei 13 difetti di stamattina, 11 sono chiusi davvero. Uno (le dissolvenze) l'ha riaperto in parte la modifica delle 12:50. Uno (la prova che non protegge le soglie) è chiuso solo a metà.
Il guaio grosso sono due difetti nuovi, che rompono il freno proprio nel caso per cui è nato.

## In parole semplici
Il programma guarda un reel e dice «la forma va bene» oppure «no, per questo motivo».
È nato per un difetto preciso del 4/12: la prima inquadratura ferma per 4 secondi.
Ho trovato due modi realistici di farlo sbagliare, uno per direzione.

Primo, promuove un reel sbagliato. Prendo una foto ferma per 4,3 secondi in apertura. A 1,5 secondi ci faccio comparire un riquadro bianco col titolo, grande un quarto dell'immagine. Il programma lo conta come un cambio d'inquadratura e dice verde.
È esattamente il difetto del 4/12, nascosto da una scritta in un riquadro. Succede lo stesso se in quella foto si accende la luce di una vetrina.

Secondo, boccia reel giusti, e con una misura falsa. Sei foto diverse, ognuna con una panoramica lenta, unite da dissolvenze di mezzo secondo. È il formato più comune dei reel fatti di foto. Il programma scrive «la prima inquadratura dura 12 secondi».
Questo l'ha causato la correzione delle 12:50: la versione delle 12:34 trovava tutti e cinque i tagli.

Ripeto il punto con altre parole: il verde non garantisce ancora che l'apertura cambi davvero, e il rosso sulle dissolvenze può essere falso.

## Cosa cambia per te
Finché questi due difetti restano, sopra ogni reel verde serve ancora un'occhiata ai primi 3 secondi.
Sopra ogni rosso «gancio» su un reel con dissolvenze serve un'occhiata prima di rifarlo.
Il programma non tocca soldi né clienti: il danno possibile è un reel lento pubblicato, oppure un reel buono rifatto per niente.

## Cosa devi fare
Niente di urgente da parte tua.
I difetti vanno al costruttore. L'ordine che propongo è questo:
1. togliere o riscrivere la correzione delle 12:50;
2. distinguere un riquadro o una luce che compare da un cambio d'inquadratura;
3. il doppio conteggio dell'audio in ritardo;
4. le prove che mancano.
Dopo, chiedete un terzo collaudo indipendente.

## Cosa non ho verificato
- Girato vero da telefono. Le riprese mosse, le luci e i salti sulla stessa persona li ho simulati con le foto vere dei reel e i filtri di ffmpeg.
- Come Instagram tratta davvero audio in ritardo, file MKV e contenitori strani: l'ho dedotto da ffprobe e ffmpeg, senza caricare niente.
- La prova d'oro l'ho guardata a occhio su tre reel: 23/12, 25/12 e Pane Quotidiano. Il 19, il 22 e il 29/12 li aveva già guardati il primo collaudo, e non li ho riguardati.
- Il difetto «la prova a volte diventa rossa da sola» capita circa una volta su cento. L'ho visto su file rigenerati come fa la prova (3 volte su 280), non con la prova intera.

---

Dettagli tecnici
================

Tutto il materiale sta in `/tmp/claude-0/s/918036872645/scratchpad/collaudo2/`. Il deposito non è stato toccato.

**Il pezzo è cambiato durante il collaudo.** Le copie sono in `versioni/`:
- `v2a-controlla-reel.mjs`, la versione delle 12:34;
- `v2b-controlla-reel.mjs`, delle 12:50, con `TAGLIO.morbidoLontano` (la correzione annunciata dal coordinatore);
- `v2b-test.mjs`, delle 12:51, con la nuova prova «la camera che scorre…» a 180×320;
- `v2c-test.mjs`, delle 12:52, con la stessa prova generata a 540×960 e rimpicciolita.
Il collaudo vale per il programma v2b, che alle 15:50 era ancora identico, e per la prova v2c.

Ambiente: ffmpeg 6.1.1, node 22.23.5. La prova originale intera è verde: 42 su 42 in 217 s su v2a, 43 su 43 su v2b.

Strumenti miei:
- `esegui.mjs` lancia il programma su più file (variabile `PROG` per un'altra versione);
- `scorre/misura.mjs` stampa solo i tagli (`PROG` come sopra);
- `gen2.mjs` genera i casi nuovi in `casi/`, con foto vere dai reel del 19/12, a 1080×1920 e −14 LUFS;
- `mutanti2.mjs` lancia le mutazioni;
- `prepara-mutanti.mjs` fa una copia della prova con la cache dei reel. Le asserzioni restano identiche, i reel si costruiscono una volta sola.
Esiti grezzi: `esiti-vecchi.txt`, `esiti-reali-720.txt`, `esiti-nuovi*.txt`, `riproduzione-2.txt`, `riproduzione-regressione.txt`, `mut-esito.txt`, `rimuta-v2c.txt`, `sopravvissuti-sui-casi.txt`.

## 1. I 13 difetti del primo collaudo

Comando per i casi vecchi: `node esegui.mjs $(cat lista-vecchi.txt)`, esito in `esiti-vecchi.txt`. I casi stanno in `../collaudo/casi/`. Ho poi confrontato i tagli di v2a e v2b su tutti i 43 casi e sui 5 reel a 720p (`vecchi-v2a.txt` e `vecchi-v2b.txt`): sono identici, salvo `fv-dissolvenze-lunghe` che passa da 7,93 a 7,88 s.

| Difetto | Stato | Prova |
|---|---|---|
| D1 dissolvenze non viste | **Chiuso sulle foto ferme, RIAPERTO in parte dalla v2b** (vedi N1) | `fr-dissolvenze-05`, `tr-fade-02/03`, `tr-dissolve-05`, `tr-wipeleft-05`, `tr-smoothleft-05`: verdi con 5 tagli |
| D2 lampi e luce contati come tagli | **Chiuso** per lampo bianco e luce di tutta l'immagine. **Aperto** per luce locale e riquadri (vedi N2) | `fv-lampi-ripresa-unica`, `fv-luce-a-scatti`: rossi, `tagli=[]` |
| D3 «in apertura» su un istante | **Chiuso** | `fv-copertina-1-fotogramma`: rosso gancio 4,33. `fv-nero-dopo-2-fotogrammi`: rosso nero 0,9. `fv-muto-dopo-colpo`: rosso, muto 0,9 |
| D4 file troncato verde | **Chiuso** | `fv-troncato-meta`: rosso file-integro «si vedono 6 s su 12» |
| D5 video corto, audio lungo | **Chiuso** in MP4 (resta un buco in MKV, vedi N8) | `fv-video-corto-audio-lungo`: rosso durata e tracce, durata 6 |
| D6 rotazione ignorata | **Chiuso** in tutte e due le direzioni | `fr-telefono-verticale-ruotato`: verde 1080×1920. `fv-ruotato-diventa-orizzontale`: rosso 1920×1080 |
| D7 taglio perso sul 22/12 | **Chiuso** | `../reel/mc-2026-12-22-feed.mp4`: 6 tagli, 8,57 contro 8,67 dell'oro, mediana 3,0 |
| D8 la prova non protegge le soglie | **Chiuso a metà**: 31 mutanti su 99 sopravvivono alla prova attuale, 10 del rilevatore lo fanno cambiando davvero i tagli (vedi §3) | `mut-esito.txt`, `rimuta-v2c.txt` |
| D9 pixel non quadrati | **Chiuso** | `fv-pixel-non-quadrati`: rosso, si vede 2160×1920 |
| D10 audio in ritardo | **Chiuso** per 1 s, ma la correzione conta due volte il ritardo (vedi N3) | `fv-audio-in-ritardo-1s`: rosso, muto 1 |
| D11 la mediana nasconde 17 s | **Chiuso** (regola nuova `inquadratura-lunga`) | `fv-mediana-nasconde-17s`: rosso, max 17 |
| D12 opzioni e uscite | **Chiuso** | `--ritmo ''`, `' '`, `-1`, `0x10`, `1e3`, `--min-durata 40 --max-durata 10`: tutti exit 2. Senza ffmpeg nel PATH: exit 2. `-- -reel-trattino.mp4`: exit 0. PNG, JPG, MP3 con copertina, m4a, wav, cartella, vuoto: exit 2. Montaggio da 0,4 s: 29 tagli, mediana 0,4 |
| D13 grigio RGB 30 non è nero | Invariato, **per scelta dichiarata** | `fv-apertura-quasi-nera`: verde. `fv-apertura-rgb20`: rosso |

## 2. Difetti nuovi PROVATI

Ognuno è stato riprodotto due volte: esiti in `esiti-nuovi*.txt` e in `riproduzione-2.txt`.
Il comando di base, se non è scritto diverso, è `node /home/user/ad-mycity/creativi/studio-social/controlla-reel.mjs <file> --json`.
Tutti i file stanno in `casi/`.

### N1 · GRAVE · La correzione delle 12:50 fa sparire le dissolvenze se le foto si muovono, o se sono vicine
- File:
  - `kenburns-per-clip-pan.mp4`: 6 foto diverse, ognuna con la sua panoramica lenta a versi alterni (circa 7% dell'immagine al secondo), dissolvenze di 0,5 s;
  - `dissolvenza-kenburns.mp4`: movimento lento su tutto il montaggio, dissolvenze di 0,5 s;
  - `diss-pan-150.mp4`: la camera scorre 150 px/s;
  - `diss-vicine-10.mp4`: 12 foto da 1 s, dissolvenze di 0,5 s;
  - `diss-vicine-08.mp4`: 15 foto da 0,8 s.
- Foglio che mostra la dissolvenza vera fra due foto diverse (strada e interno d'auto, 2,0-2,5 s): `fogli/kb-pan.png`.
- Atteso: verde. 5 tagli verso 2,25, 4,25, 6,25, 8,25 e 10,25 s; 11 e 14 tagli nei due montaggi veloci.
- Successo con v2b: exit 1, rosso `gancio`, `ritmo` e `inquadratura-lunga`, `tagli=[]`, «la prima inquadratura dura 12 s». Su tutti e cinque i file.
- Con v2a (`PROG=versioni/v2a-controlla-reel.mjs node esegui.mjs …`): verde, con tutti i tagli al posto giusto. Lo mostra `riproduzione-regressione.txt`.
- Peggiorano anche:
  - `diss-pan-60.mp4`: perde il primo taglio, quindi rosso `gancio` a 4,27;
  - `diss-pan-60-xf1.mp4`: 2 tagli su 5;
  - `tr-hblur-1.mp4`: 1 taglio su 5.
  Il confronto completo è in `confronto-v2a.txt` e `confronto-v2b.txt`.
- Perché succede. La dissolvenza ora vale solo se `g > 2 · 2 · max(D(i−3K, i−2K), D(i+2K, i+3K))`. I due confronti stanno a 0,8-1,2 s di distanza.
  - Con la camera che si muove dentro le clip, quel movimento lontano moltiplicato per 4 supera il salto della dissolvenza.
  - Con le dissolvenze a meno di 1,2 s l'una dall'altra, la finestra «lontana» cade sulla dissolvenza vicina.
  È proprio quello che il coordinatore temeva.
- La correzione, poi, non risolve del tutto il caso per cui è nata. A 540×960 con il rumore, v2b trova ancora un taglio finto a 6,9 s (`scorre/g-540x960-noise.mp4`). Senza correzione ne trovava tre.
- Non esiste un valore di `morbidoLontano` che faccia tutte e due le cose. Con 1 tornano le dissolvenze, ma tornano i tagli finti sul fondo che scorre (`sopravvissuti-sui-casi.txt`, riga T24). Con 3 si perdono anche le dissolvenze di `diss-pan-60`.
- Impatto: è D1 che torna, sul formato «foto che si muovono e sfumano», il più usato nei reel fatti di foto e di clip AI. Il rosso è falso e la misura scritta è falsa («12 s»). La skill usa queste misure anche per lo scheletro dei reel di riferimento.
- Dove guardare: `trovaTagli`, il blocco 2 (dissolvenze), la riga `const lontano = …`.

### N2 · GRAVE · Un riquadro o una luce che compare sulla stessa inquadratura conta come taglio: il difetto del 4/12 esce verde
- File:
  - `gancio-riquadro.mp4`: prima inquadratura ferma di 4,3 s; a 1,5 s compare e resta un riquadro bianco col titolo, 960×500, circa un quarto dell'immagine;
  - `gancio-riquadro-scorre.mp4`: lo stesso riquadro entra dal basso in 0,4 s, come il logo del reel di Pane Quotidiano;
  - `gancio-lampada.mp4`: a 1,5 s si accende la luce di una vetrina, un riquadro di un terzo dell'immagine con luce +0,25.
- Atteso: rosso `gancio`, perché la prima inquadratura vera dura 4,3 s, e il riquadro o la luce non cambiano l'inquadratura.
- Successo: exit 0 verde su tutti e tre. `tagli=[1.5,4.3,6.3,8.3,10.3]`, `primaInquadratura 1.5`.
- Con una luce più debole, +0,12 (`gancio-lampada-012.mp4`), il programma dice rosso giusto, `prima 4.3`.
- Stessa classe, su reel interi fatti di una ripresa sola:
  - `luce-vetrina-si-accende.mp4`: una foto ferma, la vetrina si accende e si spegne ogni 2 s. Esce verde con `tagli=[2,4,6,8,10]`, come un reel perfetto;
  - `luce-meta-015.mp4`: la metà bassa ha +0,15 di luce ogni 1,5 s. Verde, 7 tagli;
  - `luce-colore.mp4`: la tinta gira di 70° ogni 1,2 s. Verde, 9 tagli.
- Reggono invece la tinta che gira di 30° (`luce-colore-30.mp4`) e il bianco che passa da caldo a freddo (`luce-calda-fredda.mp4`).
- Perché succede.
  - Il programma toglie la luce media di TUTTA l'immagine, non quella di una parte.
  - La soglia d'area (`TAGLIO.area = 0.1`) basta a un riquadro del 25% o a una vetrina del 31%.
  - L'intestazione dice: «un taglio è un CAMBIO D'INQUADRATURA, non uno sbalzo di luce». Qui non vale.
- La scelta dichiarata («una scritta grande su un fondo pieno non è un taglio: serve che cambi più del 10% dell'immagine») lascia passare per taglio qualunque sovrimpressione oltre il 10%. La prova d'oro lo blinda: il riquadro del logo di Pane Quotidiano a 13,53 s è scritto come taglio, con la nota «al limite, contato».
- Indizio per chi corregge. In un riquadro o in una luce, il resto dell'immagine resta identico: pixel cambiati di più di 4 livelli sotto il 40% circa. In un cambio di clip, anche fra due clip quasi uguali della stessa via, si muove quasi tutto. L'area «cambiata di più di 24 livelli» da sola non separa i due casi: il 29/12 vale 0,14-0,17, un riquadro 0,25.
- Probabilità: alta. Titoli, prezzi e loghi che compaiono sulla prima foto sono il linguaggio dei nostri reel (vedi la scheda «3 €» e il logo nel reel di Pane Quotidiano).

### N3 · MINORE · L'audio che parte in ritardo è contato due volte: falso rosso
- File:
  - `ts-ritardo-audio-03.mp4`: audio che parte 0,3 s dopo il video (`start_time 0.278`);
  - `ts-ritardo-audio-025-attacco-dolce.mp4`: 0,25 s di ritardo più 0,2 s di attacco muto; il muto vero è circa 0,45 s.
- Atteso: verde, perché il muto in apertura (0,30 e 0,45 s) è sotto 0,5.
- Successo: exit 1, rosso `audio-subito`, `mutoIniziale 0.58` e `0.68`.
- Verifica indipendente sul primo file:
  - `silencedetect` con riempimento (lo stesso filtro del programma) dà `silence_start: 0`, `silence_end: 0.299`;
  - `astats` a passi di 0,1 s dà −inf, −inf, −37,7 e poi −16 dB.
  Il muto vero quindi è 0,30 s.
- Perché succede. In `mutoInApertura`, `aresample=async=1:first_pts=0` riempie già di silenzio il buco iniziale, e `silencedetect` lo trova. Poi `muti.push([0, ritardo])` lo aggiunge una seconda volta. `copertura()` somma gli intervalli senza fonderli: 0,299 + 0,278 = 0,58.
- La prova non se ne accorge, perché usa solo 1 s di ritardo: col doppio conteggio la somma fa 2 e si ferma a 1. I mutanti R12 (niente riempimento) e R13 (niente ritardo aggiunto) sopravvivono: ciascuno dei due, da solo, correggerebbe il difetto.

### N4 · MINORE · La prova nuova «la camera che scorre…» è casuale: a volte rossa sul programma giusto
- `noise=alls=20:allf=t` usa un seme diverso a ogni giro, quindi il file di prova cambia ogni volta. Lo mostra un md5 diverso su 8 rigenerazioni su 8 (`scorre/prova.mjs`).
- Prova delle 12:51 (180×320). Sul programma v2b, invariato, 1 rigenerazione su 25 dà un taglio finto: `[1.73]`, salvata in `scorre-seme51-falso-taglio.mp4`. Questa versione non protegge neanche la correzione: senza `morbidoLontano` (mutante L15) è verde 15 volte su 15.
- Prova delle 12:52 (540×960 rimpicciolita, `scorre/caccia.mjs`). Sul programma invariato i tagli finti escono 3 volte su 280 rigenerazioni. Uno è salvato in `scorre-v2c-falso-1.mp4`: `[1.43, 3.4]`, rimisurato due volte. Senza correzione la prova diventa rossa 19 volte su 20, quindi adesso la correzione è protetta quasi sempre.
- Ho lanciato la prova vera 12 volte (`node --test --test-name-pattern="la camera che scorre" …`): 12 su 12 verdi, cosa compatibile con un rischio di circa l'1%.
- Atteso: una prova deterministica, sempre verde sul programma giusto.
- Successo: rossa per caso circa 1 volta su 100. Una prova che a volte fallisce da sola insegna a rilanciarla, e così copre i fallimenti veri.
- Correzione da valutare: fissare il seme del rumore (`all_seed=…`), oppure salvare il file come le copie della prova d'oro.

### N5 · MEDIO · Un salto sulla stessa persona (jump cut) non si vede: falso rosso
- File:
  - `jc-zoom103.mp4` e `jc-zoom106.mp4`: tagli netti fra una foto e la stessa avvicinata del 3% o del 6%;
  - `jc-persona40.mp4` e `jc-persona100.mp4`: il centro dell'immagine (540×960, un quarto) si sposta di 40 o 100 px fra un'inquadratura e l'altra, come una persona che si muove fra due riprese.
- Atteso: verde, 5 tagli. Per chi guarda, un salto sulla stessa persona è un taglio: è il montaggio tipico del titolare che parla in camera.
- Successo: exit 1, rosso `gancio`, `ritmo` e `inquadratura-lunga`, `tagli=[]`.
- Si vedono invece l'avvicinamento del 10% (`jc-zoom110`) e lo spostamento di tutta l'immagine di 20 o 40 px (`jc-sposta20` e `jc-sposta40`).
- Impatto: un reel del titolare montato a salti esce rosso «prima inquadratura 12 s». L'unica uscita è `--piano-sequenza`, che spegne del tutto gancio e ritmo. Così proprio quel formato non viene più misurato.

### N6 · MEDIO · La regola `tracce` legge la durata scritta nel contenitore, non quella che si sente
- `audio-muto-dopo-6.mp4`: la traccia audio dura 12 s, ma dopo 6 s è silenzio digitale. Atteso secondo lo scopo della regola: rosso, perché «il reel finisce muto». Successo: verde. Nessuna regola guarda il silenzio dopo il primo secondo.
- Probabilità media: quando la musica finisce prima del video, i programmi di montaggio esportano la traccia audio lunga quanto il video, con il silenzio in coda. La regola `tracce` prende solo il caso fatto con ffmpeg senza `-shortest`.
- `audio-corto-mkv.mkv`: video 12 s e audio 6 s in MKV. Atteso: rosso `tracce`. Successo: verde, `durataAudio 12`. In MKV la traccia non ha una durata propria, e `sonda()` ripiega sulla durata del contenitore. Probabilità bassa, perché i reel sono MP4. L'MP4 frammentato invece regge (`audio-corto-frammentato.mp4`: rosso).

### N7 · MINORE · Transizioni lunghe o a tendina: tagli persi o messi tardi, falso rosso sul gancio
- `tr-slideleft-12.mp4` (scorrimento di 1,2 s) e `tr-hblur-1.mp4` (sfocatura di 1 s): un taglio su 5, rosso `gancio` e `ritmo`. L'intestazione dichiara che possono sfuggire «le dissolvenze sopra un secondo», non gli scorrimenti. Lo scorrimento da 1,2 s si perde perché `passaggioMax = 1.0` lo prende per movimento della camera.
- `tr-wipeup-07.mp4`, `tr-wipeup-1.mp4`, `tr-circleopen-1.mp4`, `tr-fade-12.mp4` e `tr-pixelize-12.mp4`: tutti e 5 i tagli trovati, ma il primo cade fra 2,52 e 2,9 s. Quindi esce rosso `gancio` su un reel con la prima foto di 2,0 s.
  - La tendina di 0,7 s comincia a 2,0 s; il taglio viene messo a 2,52, cioè al 75% della transizione.
  - Per chi guarda, il cambio comincia a 2,0 s.
- Impatto: falso rosso al confine. Chi ha la prima inquadratura di 2 s più una transizione lunga viene bocciato.

### N8 · MINORE · Montaggio alternato fra due inquadrature a 0,3 s: tutti i tagli persi
- File: `alterna-03.mp4`, 40 inquadrature da 0,3 s alternate fra due foto.
- Atteso: verde (le inquadrature da 0,3 s contano: `micro` vuole meno di 0,3).
- Successo: rosso su tre regole, `tagli=[]`.
- Con 0,5 s (`alterna-05.mp4`) tutti i 23 tagli si vedono.
- Perché succede: la «tenuta» confronta 10 fotogrammi indietro. Con A-B-A-B da 9 fotogrammi, il fotogramma di 10 indietro è di nuovo B, e il taglio viene preso per un lampo.

### N9 · MINORE · La prova contiene un caso vuoto
- `test('il muto a metà reel non conta come muto in apertura')` costruisce il reel con `colpoPoiMuto: 0`. In `reel()` la condizione è `if (o.colpoPoiMuto)`, e 0 vale «falso». Quindi il reel non ha nessun silenzio, e la prova verifica `mutoIniziale == 0` su un audio continuo.
- Lo conferma il mutante R10: il muto contato in TUTTO il reel invece che nel primo secondo sopravvive alla prova intera.

## 3. Le mutazioni

Ho fatto 99 mutazioni su copie, in `mut/<id>/`. La prova è la copia con la cache, e le sue asserzioni sono identiche a quelle della prova originale.
Ogni mutante gira prima sui gruppi utili (`--test-name-pattern`). Chi sopravvive si riprova sulla prova intera.
Comando: `PAR=3 node mutanti2.mjs`; l'esito è in `mut-esito.txt` e in `mut/esito.json`.

**Risultato contro la prova v2b (12:51): uccisi 67 su 99, sopravvissuti 32.** Il primo collaudo aveva 20 sopravvissuti su 33 (61%); ora sono 32 su 99 contro la prova delle 12:51 e 31 su 99 contro quella attuale (31%).

Ho riprovato i 15 sopravvissuti del rilevatore contro la prova v2c delle 12:52, sulla prova intera (`./rimuta-v2c.sh`, esito in `rimuta-v2c.txt`). Due risultano uccisi:
- L15 (la correzione tolta del tutto): è ucciso davvero, perché la prova nuova diventa rossa 19 volte su 20;
- T22: è ucciso una volta sola, e per caso. Su 10 rigenerazioni dell'ingresso dà 0 tagli finti (`scorre/prova-v2c-t22.mjs`).
**Contro la prova attuale, quindi, sopravvivono 31 mutanti su 99.**

Uccisi bene: ogni regola spenta, le soglie predefinite da tutte e due le parti del confine (durata, gancio, ritmo, inquadratura lunga, LUFS, tolleranza, picco, muto, nero), la rotazione, i pixel, il 9:16, il mono (`dualmono` e avviso), l'opzione ignorata, il controllo dei numeri, min<max, l'uscita con più file e il doppio trattino. Del rilevatore, uccisi: `netto` 0,15 e 0,35, `tenuta` 0,1, `gruppo` 0,05 e 0,5, `passaggioMax` 0,4, `morbido` 0,6, `morbidoSoglia` 0,38, `morbidoRapporto` 1,5, `micro` 0,5, `area` 0,03 e 0,2, le miniature 16×28, la soglia dei pixel 8 e 60, e poi il togliere tenuta-lampi, scarto del movimento continuo, area dei netti, dissolvenze, «vicino», area delle dissolvenze, l'unione delle inquadrature corte e la posizione dei tagli. La prova d'oro fa gran parte del lavoro: 29/12 e Pane Quotidiano uccidono da soli 7 mutanti.

Sopravvissuti, divisi per peso.

Del rilevatore: cambiano i tagli sui miei casi, quindi sono buchi veri (`sopravvissuti-sui-casi.txt`).
- T04 `tenuta` 0,6.
- T08 `passaggioMax` 3: lo scorrimento da 1,2 s torna visibile.
- T09 `morbido` 0,25: cambia 10 casi.
- T12 `morbidoSoglia` 0,7: perde le dissolvenze da 1 s.
- T14 `morbidoRapporto` 5.
- T24 e T25 `morbidoLontano` 1 e 3.
- L08 (tolto il confronto col movimento vicino): cambia 10 casi.
- L09 e L10 (lunghezza minima della corsa 0 e 8).
- L15 (tolto il movimento lontano, cioè tutta la correzione delle 12:50): sopravvive alla prova delle 12:51, è ucciso da quella delle 12:52.

Del rilevatore, senza differenze sui miei casi (forse equivalenti, non dimostrato): T15 `micro` 0,1, T22 contrasto minimo 1, T23 luce sulle tinte unite, L03 «prima e dopo è la stessa immagine».

Delle regole e dei confini:
- R10 muto ovunque (vedi N9) e S17 finestra a 2 s: nessun caso con silenzio fra 1 e 2 s.
- R12 e R13 (vedi N3).
- S22 e S23: la tolleranza di `tracce` portata a 2,5 o a 0,3 s, perché nessun caso sta vicino a ±1 s.
- R25: lo scarto dell'inizio video per il nero, perché nessun caso ha un video che parte dopo 0.
- R02 e R03: ognuna delle due metà di `file-integro` basta da sola al caso troncato. Manca un file rotto in mezzo con tutti i fotogrammi.
- R05: durata dalla traccia dichiarata.
- L14: la mediana superiore, perché nessun caso ha un numero pari di inquadrature al confine.

Difese ridondanti, di peso basso: R20 (larghezza zero), R21 (copertina), R22 (immagini), O08 (controllo ffmpeg all'avvio), R26 (avviso giro), R24 (larghezza 1080, quasi equivalente come nel primo collaudo).

## 4. La prova d'oro guardata a occhio

Fogli in `fogli/`: `f23-1.png`, `f23-2.png`, `f25-1.png` e `f25-2.png` a un quarto di secondo; `f23-83.png`, `f25-47.png` e `f25-152.png` fotogramma per fotogramma; `fpq.png` per Pane Quotidiano.

**I numeri sono copiati dal programma.** Per il 23/12, il 25/12, il 29/12 e Pane Quotidiano, i tagli di `oro.json` sono identici al centesimo a quelli che il programma trova da solo sui file a 720p (`esiti-reali-720.txt`). La «fonte» lo dice: «foglio a mezzo secondo guardato». Quindi l'occhio ha controllato il NUMERO dei tagli e il mezzo secondo, non la posizione.
Il 22/12 viene invece dal primo collaudo, e il 19/12 dal foglio del costruttore del reel.

Cosa ho controllato io:
- **23/12 regge.** I 7 tagli (4,33 · 7,43 · 9,83 · 13,33 · 16,87 · 20,97 · 24,03) sono tutti cambi veri: scorrimenti o stacchi. Fra 8,0 e 8,5 s l'inquadratura della campanella cambia molto, ma fotogramma per fotogramma è un carrello lento della camera, non un taglio (`f23-83.png`). A 25,8 s una persona entra nella stessa inquadratura, e non va contato. Nessun taglio mancante fra un taglio e l'altro.
- **25/12 regge.** I 7 tagli sono veri. A 4,7 e a 15,2 s, fotogramma per fotogramma, cambia solo la scritta e la camera scivola piano (`f25-47.png`, `f25-152.png`). A un quarto di secondo sembrava un salto: non lo è. Nessun taglio mancante.
- **Pane Quotidiano: regge sul numero, tranne un punto.** Il titolo che compare a 0,25-0,75 s e lo schermo del telefono che scorre (4,25 s) giustamente non contano. I tagli a 2,90, 6,40 (lo schermo del telefono cambia pagina), 10,17 e 12,43 sono veri. **A 13,53 s non c'è un cambio d'inquadratura**: il riquadro del logo sale dal basso sopra la stessa scheda rossa «Passiamo noi.» (`fpq.png`, righe 5 e 6). L'oro lo conta. In questo modo la prova d'oro protegge il difetto N2 invece di scoprirlo: è il pericolo dei «tagli contati a occhio» copiati dal programma, proprio nel punto incerto.
- Le copie d'oro sono a 180×320 senza audio. Sulle copie a 720p il programma trova gli stessi tagli, entro 0,13 s (22/12: 8,57 · 11,57 · 14,57 · 17,57 contro 8,67 · 11,54 · 14,70 · 17,54). Sta dentro la tolleranza di 0,2 s.

## 5. Sospetti NON provati (o fuori dalle regole dichiarate)

- **Copertina di 0,35 s.** In `copertina-035.mp4` una foto diversa per 0,35 s, poi 4,3 s fermi: verde, prima inquadratura 0,37. Rispetta la regola scritta («quelle sotto 0,3 s non contano»), ma il difetto del 4/12 si aggira allungando la copertina di un decimo.
- **Panoramica a scatti.** In `ai-panoramica-a-scatti.mp4` una sola foto: la camera scorre il 28% dell'immagine in 0,8 s e si ferma 1,2 s. Esce verde con 4 tagli. L'intestazione parla di panoramica «a frusta», ma il codice non misura la velocità: conta qualunque movimento entro 1 s con la camera ferma prima e dopo. È il bordo della scelta dichiarata, e non lo chiamo difetto.
- **Tremito.** `mano-tremito.mp4` dà un taglio finto a 8,57 s; il verdetto resta giusto (rosso). Su girato vero da telefono me ne aspetto di più, ma non l'ho provato.
- **Errori di decodifica innocui.** Ogni riga di errore di ffmpeg rende rosso `file-integro`. Su file veri di telefono, ffmpeg a volte scrive righe di errore innocue. Non provato.
- `ts-fermi-lunghi.mp4` (un fotogramma ogni 2 s): l'avviso `giro` dice «non sono riuscito a confrontare». È solo un avviso.

## 6. Cosa ho provato e REGGE

- **Scritte animate parola per parola sopra una foto** (`scritte-parole`), parole in riquadri neri (`scritte-parole-riquadro`), una frase alla volta in un riquadro bianco che si spegne fra una frase e l'altra (`scritte-frasi-riquadro`): nessun taglio finto, rosso giusto. La scelta «una scritta non è un taglio» regge finché la scritta non resta accesa sopra il 10% dell'immagine (vedi N2).
- **Girato mosso a mano:** tremito continuo, camminata, strattoni di 60 px in 0,2 s (`mano-strattoni-dolci`). Ripresa unica, rosso giusto. Cede solo lo strattone violento di 180 px in 0,1 s (`mano-strattoni`), che per chi guarda è una frusta.
- **Un'unica clip AI con movimento continuo:** zoom che accelera, rotazione a velocità variabile, il fondo che scorre (senza rumore). Nessun taglio, rosso giusto. Zoom lento con dissolvenze (`diss-zoom-lento`), foto con zoom lento ognuna (`kenburns-per-clip`), movimento morbido del 3% al secondo (`kenburns-dolce`): tagli giusti.
- **Clip quasi uguali:** stacco con la camera spostata del 2 e del 4%, avvicinamento del 10%, punch-in del 25%, foto ribaltata: tagli giusti.
- **Transizioni da 0,1 a 0,9 s:** dissolvenza, scorrimento, zoom, dal bianco, pixel, cerchio, tendina e sfocatura a 0,3 s. Tagli giusti, a parte la posizione tardiva delle tendine (N7).
- **Tempi strani:** lista di montaggio da un taglio senza ricodifica (11 s, tagli a 1-3-5-7-9), tutto spostato di +2 s, un fotogramma ogni 2 s, un buco di 3 s nei tempi (visto come fermo immagine, 15 s), video che parte 0,5 s dopo l'audio. Misure coerenti.
- **Audio che finisce a 9 s su 12:** rosso `tracce`. MP4 frammentato con l'audio corto: rosso `tracce`.
- **Reel veri a 720p:** stessi tagli dell'oro; LUFS, picco, nero e muto come nel primo collaudo.
- **Nomi con spazi, `%`, apostrofo, `$( )` e backtick:** nessuna iniezione (nessun file PWNED creato).

## 7. Cosa NON ho verificato

- Girato vero da telefono: luci, mano e salti sulla persona sono simulati.
- Caricamento su Instagram: come tratta audio in ritardo, MKV e rotazione resta dedotto da ffmpeg.
- La prova d'oro del 19, del 22 e del 29/12 l'ho confrontata coi numeri, senza riguardarla a occhio.
- I 32 mutanti sopravvissuti li ho provati contro la prova v2b, e solo i 15 del rilevatore contro la v2c.
- Tempi e memoria su file molto lunghi.
- La frequenza del difetto N4 è una stima su 280 rigenerazioni (3 casi): è circa l'1%, con un margine largo.

## 8. La classe dei difetti, e il presidio che la spegne

1. **Il rilevatore misura «quanto è cambiata l'immagine», non «è cambiata l'inquadratura»** (N2, N5, N7, N8, N1). Ogni soglia sposta il confine fra i due errori, e una correzione locale ne rompe un'altra: la correzione delle 12:50 ha tolto tre tagli finti su un fondo che scorre e ne ha persi 48 veri su 8 file (contati da `confronto-v2a.txt`, `confronto-v2b.txt` e `riproduzione-regressione.txt`).
   Presidio: un banco di casi fisso, versionato, con i due lati di ogni confine:
   - riquadro o luce che compare contro clip quasi uguale;
   - salto sulla persona;
   - dissolvenza con camera che si muove;
   - dissolvenze vicine;
   - fondo che scorre;
   - scorrimento di 1,2 s.
   Ogni modifica del rilevatore deve passarli tutti prima di toccare le soglie. I miei casi in `casi/` sono pronti da copiare in `test/` con il loro atteso.
2. **Le prove nascono dopo la correzione e la confermano, non la sfidano** (N4, N9, oro a 13,53). Presidio:
   - nessun ingresso casuale nelle prove;
   - ogni prova nuova deve essere rossa senza la correzione (il mutante L15 è il controllo);
   - l'oro va guardato a occhio prima di guardare l'uscita del programma, e i punti «al limite» non entrano nell'oro.
3. **Si misura l'etichetta, non quello che si sente** (N6, N3). La stessa lezione 1 del primo collaudo, applicata all'audio: muto e durata dell'audio vanno presi dal suono decodificato.

**Idea in più, non richiesta.** Una «prova di regressione incrociata» da lanciare prima di ogni modifica al rilevatore: `node scorre/misura.mjs` su tutti i casi, con la vecchia e con la nuova versione, e il diff stampato. Oggi avrebbe mostrato in 2 minuti che la correzione delle 12:50 faceva perdere tagli veri su 8 casi, non su zero. Lo script c'è già (`vecchi-v2a.txt` contro `vecchi-v2b.txt`, `confronto-v2a.txt` contro `confronto-v2b.txt`): basta tenerlo nel deposito con i casi.

Livello a cui ho giocato: L5-L6. Ho trovato la classe dei difetti e proposto il banco che la spegne; la suite non l'ho scritta io, perché non è il mio mandato.

## Scorecard del collaudo (1-5, assi RUBRICA-LIVELLI)

| Asse | Voto |
|---|---|
| Giudizio | 4 |
| Candore | 5 |
| Motore | 4 |
| Ossessione utente | 4 |
| Altitudine | 4 |
| Verità | 4 |

I due assi più bassi sono Verità e Motore.
- Verità: niente girato vero né caricamento su Instagram. I file che mostravano N4 sulla prova delle 12:52 li ho sovrascritti per errore, e ho dovuto ricacciarne uno.
- Motore: i sopravvissuti non del rilevatore non li ho riprovati sulla prova v2c.

## Lezione per il quaderno (memoria-squadra/qa.md, da scrivere a cura dell'AD: il mandato mi vietava di toccare il deposito)

`2026-12-04 15:55 · secondo collaudo controlla-reel v2 · 11 difetti su 13 chiusi, ma una correzione fatta DURANTE il collaudo (12:50) ha riaperto D1 su 8 casi nuovi e un riquadro o una luce sulla prima foto fa passare il difetto del 4/12 · 31 mutanti su 99 vivi, prova nuova casuale (1 su 100) · un rilevatore a soglie si collauda con un banco fisso dei due lati di ogni confine e col diff vecchia/nuova versione su tutti i casi, e l'oro si guarda a occhio PRIMA di leggere l'uscita del programma · #collaudo #regressione #rilevatore #oro`
