---
data: 2026-12-04 12:40
oggetto: collaudo indipendente di creativi/studio-social/controlla-reel.mjs
collaudatore: qa (non ha costruito il pezzo)
verdetto: NON REGGE
---

# Collaudo del controllo della forma dei reel

**Verdetto: NON REGGE**

Riassunto in due righe: sui reel veri del 4/12 il verdetto è giusto, ma con file costruiti apposta l'ho fatto sbagliare in tutte e due le direzioni.
Il verde del programma oggi non basta per dire che un reel è pronto.

## In parole semplici
Il programma deve dire «questo reel ha la forma giusta» oppure «no, e per questo motivo».
Sui cinque reel veri del 4/12 dà la risposta giusta, e le misure di volume, nero e silenzio coincidono con le mie.
Però l'ho fatto sbagliare in tutte e due le direzioni, con file costruiti apposta e controllati a parte.
Promuove reel sbagliati: dieci file passano verdi anche se violano una regola dichiarata.
Boccia reel giusti: nove file escono rossi anche se sono a posto, e uno di questi è un reel vero del 22/12.
In più la sua prova automatica non si accorge se qualcuno sposta le soglie tarate: 20 modifiche su 33 passano senza che nessun caso diventi rosso.

## Cosa cambia per te
Finché questi difetti restano, sopra ogni verde serve ancora un'occhiata umana prima di pubblicare.
Esempio concreto: un reel con dissolvenze morbide di mezzo secondo fra le scene esce sempre rosso, con scritto «prima inquadratura 12 s».
È falso: quel reel ha sei inquadrature da 2 secondi.
Al contrario, un'unica foto ferma per 12 secondi con un lampo bianco ogni secondo e mezzo esce verde.

## Cosa devi fare
Niente di urgente: il programma non tocca soldi né clienti.
I difetti vanno passati a chi lo ha costruito, cioè montatore-video o tech.
L'ordine che propongo: prima l'apertura misurata su un punto solo, poi le dissolvenze, poi i metadati del file, infine la prova automatica.

## Cosa non ho verificato
- Come Instagram tratta davvero rotazione, pixel non quadrati, audio mono e audio in ritardo. L'ho dedotto da ffprobe e dai lettori ffmpeg, non da un caricamento vero.
- Riprese vere da telefono, con la mano che trema e la luce che cambia. Le ho simulate con foto vere dei reel e filtri ffmpeg.
- File molto lunghi: non ho misurato tempi né memoria oltre i 30 s.
- Il montaggio rapido e le bande nere sono solo osservazioni, fuori dalle regole dichiarate.

Dettagli tecnici
================

Tutti i file sono in `/tmp/claude-0/s/918036872645/scratchpad/collaudo/`.
Il programma originale e la prova originale non sono stati toccati: le mutazioni girano su copie in `mut/`.

- Generatore dei reel di prova: `gen.mjs` (foto vere estratte dal reel del 19/12, scalate a 1080×1920, sinusoide stereo a −14 LUFS).
- Casi: `casi.mjs`, `casi2.mjs`, `casi3.mjs`; file in `casi/`.
- Esecutore: `node esegui.mjs [file…]` (lancia l'originale con `--json`).
- Esiti grezzi: `esiti-casi.txt`, `esiti-casi2.txt`, `esiti-casi3.txt`, `riproduzione-2.txt` (seconda riproduzione dei difetti principali).
- Mutazioni: `node mutanti.mjs` → `mut-esito.txt`, `mut/esito.json`.
- Controllo positivo: `casi/base-giusto.mp4` (6 foto vere × 2 s, tagli netti, −14 LUFS) → verde, 5 tagli a 2/4/6/8/10. Il generatore quindi è sano.
- La prova originale gira verde: 13 su 13 in 27 s.

## Difetti PROVATI (riprodotti due volte, ciascuno col file che lo mostra)

### D1 · GRAVE · Le dissolvenze non si vedono: un reel giusto esce rosso e le misure mentono
- File: `casi/fr-dissolvenze-05.mp4` (6 × 2 s, dissolvenza incrociata 0,5 s), `casi/tr-fade-02.mp4` (0,2 s), `casi/fr-dissolvenze-1s.mp4`, `casi/tr-dissolve-05.mp4`, `casi/tr-wipeleft-05.mp4`, `casi/tr-smoothleft-05.mp4`.
- Comando: `node controlla-reel.mjs casi/tr-fade-02.mp4`
- Atteso: verde, tagli verso 2/4/6/8/10.
- Successo: exit 1, rosso `gancio` e `ritmo`, JSON `tagli: []`, `primaInquadratura: 12`. Anche con una dissolvenza di soli 0,2 s, cioè 6 fotogrammi.
- Perché: il punteggio `scene` di ffmpeg misura quanto CAMBIA la differenza fra un fotogramma e l'altro. In una dissolvenza lineare la differenza è costante, quindi il punteggio resta vicino a zero. Il massimo su tutto `fr-dissolvenze-05.mp4` è 0,039, contro 0,47-0,56 dei tagli netti. Nessuna soglia e nessuna «finestra di 0,6 s» può recuperarlo: la finestra unisce picchi che non esistono.
- Passano invece tre transizioni: lo scorrimento `slideleft`, il passaggio dal nero `fadeblack` e `zoomin`. I file sono `casi/tr-*.mp4`.
- Impatto: l'intestazione del programma dice «con le dissolvenze unite in una finestra di 0,6 s», ma le dissolvenze vere non le vede. La skill usa le misure anche per lo «scheletro» dei reel virali di riferimento (SKILL.md, passi 2 e 5). Su un riferimento con dissolvenze lo scheletro esce falso, e senza avviso.

### D2 · GRAVE · Lampi e cambi di luce contati come tagli: una ripresa unica esce verde
- File: `casi/fv-lampi-ripresa-unica.mp4` (una foto ferma 12 s, lampo bianco di 1 fotogramma ogni 1,5 s), `casi/fv-luce-a-scatti.mp4` (una foto, luminosità su/giù ogni 1,2 s).
- Atteso: rosso `gancio` + `ritmo`, come la ripresa unica della prova originale.
- Successo: exit 0 verde. Il primo trova 8 «tagli» (`primaInquadratura 0.07`, mediana 1,5 s), il secondo 9 (mediana 1,2 s).
- Impatto: un effetto «flash a tempo di musica» su un'inquadratura ferma basta a spegnere le due regole nate per i reel del 4/12. È la stessa classe di D1 vista dall'altra parte: il rilevatore misura sbalzi di luce, non cambi d'inquadratura.

### D3 · GRAVE · «In apertura» vuol dire «a 0,05 s esatti»: basta un evento di 0,1 s per spegnere tre regole
Tre file, lo stesso meccanismo: il programma guarda solo se il PRIMO evento parte entro 0,05 s.
- `casi/fv-copertina-1-fotogramma.mp4`: 1 fotogramma diverso, poi la prima inquadratura vera di 4,3 s (il difetto esatto del 4/12). Atteso rosso `gancio`. Successo: verde, `primaInquadratura 0.03`. Il programma prende come gancio il cambio fra copertina e prima inquadratura, a 0,03 s; quella inquadratura poi dura 4,3 s.
- `casi/fv-nero-dopo-2-fotogrammi.mp4`: 2 fotogrammi d'immagine, poi nero da 0,1 a 2,03 s (blackdetect indipendente: `black_start:0.1 black_end:2.03333`). Atteso rosso `nero`. Successo: verde. In più il nero conta come «taglio», quindi anche `gancio` passa a 0,1 s.
- `casi/fv-muto-dopo-colpo.mp4`: 0,1 s di suono, poi silenzio fino a 1,5 s (silencedetect indipendente: `silence_start: 0.0999792 silence_end: 1.50004`). Atteso rosso `audio-subito`. Successo: verde, `mutoIniziale 0`.
- Punti nel codice. In `mutoAllInizio` la condizione è `Number(inizio[1]) > 0.05`. In `neroAllInizio` è `Number(m[1]) > 0.05`. In `tagli` il primo taglio vale anche a 0,03 s.
- Correzione da valutare: misurare quanto nero o muto c'è nella FINESTRA iniziale (per esempio nel primo secondo), non se il primo evento parte a zero. Per il gancio, ignorare le «inquadrature» sotto i 0,3 s.

### D4 · GRAVE · File troncato a metà: verde, exit 0
- File: `casi/fv-troncato-meta.mp4` (copia di un reel giusto con l'indice in testa, tagliata al 50% dei byte).
- Atteso: exit 2 o rosso.
- Successo: exit 0 verde, `durata 12`, `tagli [2,4]`, `giroSomiglianza null` senza avviso.
- Verifica indipendente: si decodificano solo 180 fotogrammi (6 s su 12), con `Invalid NAL unit size` e `Decoding error`.
- Perché: la durata viene dal contenitore, mentre gli errori di decodifica e l'esito di ffmpeg non vengono mai guardati.

### D5 · GRAVE · Video più corto dell'audio: la durata letta dal contenitore lo promuove
- File: `casi/fv-video-corto-audio-lungo.mp4`. Il video dura 6 s e l'audio 12 s. Per ffprobe la traccia video ha `duration=6.000000`, il formato 12.
- Atteso: rosso `durata`, perché 6 s stanno sotto i 9. Poi rosso `ritmo`, perché gli ultimi 6 s sono un fotogramma fermo.
- Successo: verde, `durata 12`, `giroSomiglianza null` senza avviso.
- Probabilità: alta. Basta montare una musica più lunga del video senza `-shortest`.

### D6 · GRAVE · La rotazione del file viene ignorata
- `casi/fr-telefono-verticale-ruotato.mp4`: salvato 1920×1080 con rotazione −90, come fa il telefono. Un lettore lo decodifica 1080×1920. Atteso verde. Successo: rosso `risoluzione` «1920×1080». Falso rosso proprio sul caso d'uso di `--piano-sequenza`, cioè il titolare girato col telefono.
- `casi/fv-ruotato-diventa-orizzontale.mp4`: salvato 1080×1920 con rotazione 90. Si vede orizzontale: decodificato 1920×1080. Atteso rosso `risoluzione`. Successo: verde.
- Perché: `sonda()` legge `width` e `height` della traccia. La matrice di rotazione (`side_data … rotation`) non la guarda.

### D7 · GRAVE · Un taglio vero perso su un reel vero: il verdetto del ritmo cambia
- File: `/tmp/claude-0/s/918036872645/scratchpad/reel/mc-2026-12-22-feed.mp4`.
- Fra 8,6 e 8,8 s c'è uno scorrimento da «Scegli la fascia» (fondo arancio) a «Ritiri tu: gratis» (donna), visibile in `fotogrammi/foglio-22-taglio-perso.png`. Punteggi: 0,108 e 0,101, sotto la soglia di 0,12. Il programma dà 5 tagli invece di 6.
- Effetto: inquadratura mediana 3,08 s, quindi rosso `ritmo`. Col taglio contato le inquadrature sono 2,57 · 3,0 · 3,1 · 2,87 · 3,16 · 2,84 · 3,2, con mediana 3,0, quindi `ritmo` non rosso. Il rosso su quel reel è un falso rosso al limite.
- Margine della soglia sui 5 reel veri: picchi di tagli veri a 0,125 (19/12, 4,30 s), 0,128 (29/12, 21,83 s), 0,108 (22/12, perso). Il primo fotogramma del 22/12 vale 0,103: sopra 0,12 avrebbe fatto passare il gancio a 0,03 s. La taratura «trova esattamente i 7 tagli» vale per 19 e 23/12, i due su cui è stata fatta. Sul 22/12 no.

### D8 · GRAVE · La prova automatica non protegge le parti tarate né i confini
33 mutazioni su copie, prova originale invariata. Esito completo in `mut-esito.txt`.
- Uccise 13 su 33. Sono le 12 regole spente del tutto: risoluzione, 9:16, durata minima, durata massima, gancio, ritmo, piano-sequenza, senza audio, muto, LUFS, picco, nero. La tredicesima è la durata massima predefinita portata da 30 a 34 s. La frase di SKILL.md «rossa se si toglie una regola» è vera solo per le regole spente intere.
- Sopravvivono 20 su 33, cioè la prova resta tutta verde:
  - la soglia dei tagli portata da 0,12 a 0,40, oppure a 0,03. La finestra portata da 0,6 a 0 s, oppure a 1,9 s. I tagli a tinta unita della prova valgono 0,40-1,00, quindi qualsiasi soglia fra 0,03 e 0,40 passa. La parte tarata sui reel veri non ha nessuna protezione;
  - le soglie ai confini: muto da 0,5 a 0,95 s, nero da 0,2 a 0,95 s, tolleranza LUFS da 1,5 a 9, picco da −1 a +0,5 dBTP. Poi i predefiniti: durata minima da 9 a 7, primo taglio da 2,5 a 4,0, ritmo da 3,0 a 3,4. I casi della prova stanno lontani dai confini;
  - il «solo all'inizio» tolto per muto e nero. Un silenzio o un nero a metà diventerebbe «iniziale», e nessun caso se ne accorge;
  - le opzioni `--ritmo`, `--primo-taglio`, `--min-durata`, `--max-durata` ignorate del tutto. Nessuna prova passa un'opzione;
  - il controllo dei numeri tolto. Senza di lui `--ritmo abc` diventa NaN e spegne in silenzio gancio e ritmo, un falso verde;
  - l'avviso `giro` spento, la larghezza 0 non controllata, la precedenza dell'exit con più file;
  - il gancio misurato dal secondo taglio quando il primo cade prima di 0,5 s. Questa è anche la correzione proposta per D3: la prova non distingue i due comportamenti;
  - la larghezza minima 1080 tolta. Con 9:16 e altezza ≥ 1920 è quasi equivalente: solo 1062-1079 × 1920 cambierebbero esito.
- Impatto: chi ritocca la soglia per «aggiustare» un reel non viene fermato da niente. È esattamente come la calibrazione si rompe in silenzio.

### D9 · MINORE · Pixel non quadrati ignorati
- `casi/fv-pixel-non-quadrati.mp4`: 1080×1920 con SAR 2:1, cioè DAR 9:8, quasi quadrato. Atteso rosso. Successo: verde. Probabilità bassa.

### D10 · MINORE · Audio che parte in ritardo nel contenitore
- `casi/fv-audio-in-ritardo-1s.mp4`: la traccia audio ha `start_time=0.978`, quindi il primo secondo è muto per chi guarda. Il programma lo dà verde.
- Verifica: un lettore che riempie il buco da 0 (`aresample=async=1:first_pts=0`) misura `silence_start: 0`, `silence_end: 0.999`.
- Probabilità bassa (servono `-itsoffset` o una edit list), stessa classe di D4 e D5.

### D11 · MINORE · La mediana nasconde un'inquadratura ferma lunghissima
- `casi/fv-mediana-nasconde-17s.mp4`: 1 + 1 + 1 + 1 + 17 s. Verde (mediana 1).
- È coerente con la regola dichiarata, ed è una debolezza della regola: manca un tetto all'inquadratura più lunga.

### D12 · MINORE · Opzioni e uscite
- `--ritmo ''` e `--primo-taglio ' '` valgono 0 in silenzio (sempre rosso). Accettati anche `--ritmo -1`, `--min-durata 40 --max-durata 10` e `--ritmo 0x10` (= 16).
- File che inizia con `-` (`rob/-reel-trattino.mp4`): exit 2 con «Missing argument for option», perché ffprobe lo legge come opzione. `./-reel…` funziona.
- Senza ffmpeg nel PATH ma con ffprobe: eccezione non gestita, exit 1, cioè «rosso» invece di 2, e nessun JSON.
- Immagine PNG/JPG o MP3 con copertina: exit 1 (rosso misurato su una foto) invece di 2. L'MP3 con copertina 1080×1920 risulta perfino `risoluzione` ok.
- Più file con uno mancante: exit 2 anche se un altro è rosso. Non è un falso verde, ma chi legge solo l'exit non distingue.
- Montaggio rapido (`casi/oss-montaggio-rapido-04s.mp4`, 30 inquadrature da 0,4 s): il JSON dà 15 tagli e mediana 0,8 s, perché la finestra di 0,6 s fonde un taglio su due. Il verdetto resta giusto (verde), lo scheletro no.

### D13 · MINORE · Apertura quasi nera non vista
- `casi/fv-apertura-quasi-nera.mp4`: grigio RGB 30 per 2 s, verde. RGB 20 (`casi/fv-apertura-rgb20.mp4`) invece è rosso. Il confine sta a `pix_th=0.10`, ed è una scelta di soglia, non un errore.

## Cose provate che REGGONO
- 60 fps, 1440×2560, HEVC, audio 44,1 kHz, frame rate variabile: verdi con i tagli giusti.
- Stacchi di zoom sulla stessa foto, stacchi fra foto simili, panoramica continua: verdi con 5 tagli.
- 720×1280 ruotato, 4:5: rossi `risoluzione`.
- Nero alla fine e silenzio a metà: non letti come «iniziali», verde come da regole.
- 0,4 s di muto iniziale: misurato 0,4, verde come da regola (≤ 0,5).
- Copertina dentro l'MP4: il muxer la mette in coda, il programma legge il video vero.
- Nomi con spazi, apostrofo, `%`, `$( )` e backtick: nessuna iniezione di comandi (niente shell).
- File vuoto, cartella, solo audio (m4a, wav), file inesistente: exit 2.
- Video 0,5 s senza audio: rosso `durata` + `audio-subito`.
- Opzioni non numeriche (`abc`, `Infinity`, `1e309`, valore mancante): exit 2.
- Più file insieme e `--json` con più file: funzionano (un referto per file).
- Onestà dell'uscita sui 5 reel veri: le misure coincidono con ebur128, blackdetect e silencedetect lanciati a parte. LUFS integrati −14,1 · −13,9 · −14,4 · −14,3 · −14,2. Picco vero −0,4 · −0,1 · +0,1 · −0,8 · −0,2 dBTP. Nero e muto iniziali 0 su tutti.
- Tagli dei reel veri controllati a occhio: 19/12 dal foglio del costruttore (8 scene, 7 tagli). 29/12 sui fotogrammi attorno a ogni taglio (`fotogrammi/foglio-29.png`, `foglio-29-vicino.png`): 7 su 7 sono transizioni vere, due fra clip della stessa via. Sul 22/12 ne manca uno (D7).

## Sospetti NON provati
- Audio mono: `casi/fv-mono.mp4` misura −14 LUFS senza `dualmono`. Riprodotto in stereo suonerebbe intorno a −11. Dipende da come Instagram tratta il mono: non verificato.
- Video orizzontale con bande nere dentro 1080×1920 (`casi/oss-orizzontale-con-bande.mp4`) e reel 720 ingrandito a 1080×1920: entrambi verdi su `risoluzione`. Nessuna regola dichiarata li copre. Ingrandire i reel del 4/12 basterebbe a farli passare senza migliorarli.
- Su girato vero da telefono, mosso e con luci, mi aspetto più falsi tagli (classe D2). L'ho simulato, non provato su girato vero.
- Nessun timeout sui processi ffmpeg: su un file enorme o un flusso infinito il programma resta appeso. Non provato.

## La classe dei difetti, e il presidio che la spegne
1. **Il programma crede ai metadati del contenitore, non a ciò che si vede e si sente** (D4, D5, D6, D9, D10). Presidio: durata e dimensioni si prendono dalla traccia decodificata. Rotazione e SAR entrano nel calcolo. ffmpeg va lanciato con `-xerror`, o se ne controlla l'esito. Il reel è rosso se i fotogrammi decodificati sono molti meno di quelli attesi.
2. **«In apertura» misurato su un punto invece che su una finestra** (D3). Presidio: quanto muto o nero c'è nel primo secondo; inquadrature sotto 0,3 s non contano come gancio.
3. **Il rilevatore dei tagli misura sbalzi di luce, non cambi d'inquadratura** (D1, D2, D7). Presidio: un secondo rilevatore per le transizioni graduali. Per esempio la differenza fra il fotogramma a t e quello a t−0,5 s. I lampi di un solo fotogramma che tornano all'immagine di prima non contano come taglio.
4. **La prova sta lontana dai confini e non usa contenuti veri** (D8). Presidio: in `test/` casi con foto vere, una dissolvenza di 0,5 s, un lampo su ripresa unica, un taglio a punteggio 0,10-0,15, casi a cavallo di ogni soglia (muto 0,45 contro 0,55, nero 0,15 contro 0,25, picco −1,2 contro −0,8 dBTP), e un caso per opzione.

Idea in più, non richiesta: una «prova d'oro» con i 5 reel veri del 4/12 e i tagli contati a occhio, scritti in un file (es. 19/12: 4,30 · 7,40 · 10,93 · 15,20 · 18,53 · 23,13 · 26,40). La prova diventa rossa se il programma se ne discosta di più di 0,2 s. È l'unico modo perché la taratura non si sposti in silenzio.

## Scorecard del collaudo (1-5, assi RUBRICA-LIVELLI)
Giudizio 4 · Candore 5 · Motore 4 · Ossessione utente 4 · Altitudine 4 · Verità 4.
I due assi più bassi sono Verità e Motore: non ho girato vero da telefono né un caricamento su Instagram, e i tempi su file lunghi non li ho misurati.
