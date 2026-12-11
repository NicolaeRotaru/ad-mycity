---
tipo: collaudo
oggetto: consegne/video/2026-12-11-video-10-minuti/prima-memento-v3.mp4
data: 2026-12-11 22:45
collaudatore: qa-designer, indipendente (non ha costruito il video)
esito: passa con riserve (ricollaudo 2026-12-11 22:46; prima: da rifare il montaggio)
precedente: COLLAUDO.md (v1, 2026-12-11 18:30)
---

# Collaudo della v3 del video «prima»

Questo è il controllo finale della terza versione del video verticale «prima», prima di farlo vedere a Nicola.

> **Aggiornamento 2026-12-11 22:46: dopo il rimontaggio il video PASSA CON RISERVE.** Il dettaglio è nel paragrafo «Ricollaudo», in fondo. Qui sotto resta il primo giro com'era.

**In breve: verdetto DA RIFARE, ma solo il montaggio, e costa zero.** Il telefono nuovo resta fermo e la stanza nuova regge. Però a 2,20 s c'è ancora, per un fotogramma, la cornetta che vola. E a 6,80 s c'è, per un fotogramma, il tavolo con i cerchi d'acqua.

## In parole semplici

Il video «prima» è un corto in stile Memento: dieci angoli di una casa, con l'orologio che va all'indietro da 03:17 a 00:00.

Le due correzioni chieste dal collaudo delle 18:30 sono riuscite. Nei primi 2,2 secondi la cornetta resta per terra. L'ho seguita fotogramma per fotogramma: si sposta con la camera e basta, al massimo di mezzo punto. Nel finale la stanza ha gli stessi oggetti delle scene prima: telefono nero, cappotto lungo scuro, disco col centro chiaro. La camera indietreggia liscia, senza scatti.

Il difetto nuovo sta nel montaggio. Il video è fatto di pezzi nuovi e di pezzi del montato vecchio. I pezzi vecchi sono stati tagliati a 2,2 e a 7,8 secondi. Nel montato vecchio però le scene cambiavano un fotogramma dopo, a 2,233 e a 7,833. Così ogni pezzo vecchio si porta dietro l'ultimo fotogramma della scena precedente.

- **2,200 s** (un fotogramma solo, il 66º): torna per un trentesimo di secondo il telefono vecchio, con la cornetta per aria accanto a una lampada da muro. È proprio il difetto che la v3 doveva togliere.
- **6,800 s** (un fotogramma solo, il 204º): torna per un trentesimo di secondo il bicchiere coi cerchi d'acqua sul legno asciutto. Era il pezzo tagliato apposta nella v2.

Un trentesimo di secondo sembra poco. Ma è un lampo dentro un taglio: l'occhio lo prende come un sobbalzo. E chi mette in pausa, o rivede come chiede «Guardalo di nuovo.», lo trova.

Ho trovato anche una cosa che il collaudo precedente non aveva visto: **nella prima scena le cornette sono due.** Una è per terra, l'altra è appoggiata sul telefono. È già così nell'immagine di partenza. Il telefono quindi non è «staccato», anche se la storia dice di sì.

## Cosa cambia per te

Il video si sistema senza spendere. Basta rifare il montaggio prendendo i pezzi vecchi per numero di fotogramma, e non per secondi. Per esempio, la candela va presa dal suo primo fotogramma nel montato vecchio, il 67º, non dal secondo 2,2, che nel montato vecchio cade ancora sul telefono. Le scene, la musica e le scritte restano uguali.

La doppia cornetta invece si toglie solo con un'immagine nuova del telefono, e quindi con una spesa. Su un video che resta interno, secondo me non vale la spesa.

## Cosa devi fare

Niente per il primo difetto. Il rimontaggio lo fa chi ha costruito il video, poi si ricollauda.

Per la doppia cornetta serve una tua scelta. Raccomando di **tenerla così e di dirlo a Nicola insieme al video**. Va rifatta l'immagine chiave del telefono, con la forcella vuota, solo se il video dovrà uscire da qui. Quella rigenerazione è una spesa vera e serve la firma.

## Cosa non ho verificato

- Non ho guardato a piena risoluzione tutti i fotogrammi del video, che sono 804. Ho guardato a piena risoluzione le parti nuove (telefono e stanza) e i cinque fotogrammi attorno a ogni giunzione. Ho seguito con un programma ogni fotogramma del telefono e della stanza. Le scene vecchie le ho riguardate a un fotogramma per scena: erano già collaudate alle 18:30.
- L'audio l'ho misurato e non l'ho ascoltato. L'altoparlante del telefono è una simulazione.
- Il rilevatore di volti non è una garanzia: ho guardato a occhio ogni punto che ha segnalato.
- Non ho provato il file su un telefono vero né dopo la ricompressione di una piattaforma.

---

## Dettagli tecnici

File misurato: `consegne/video/2026-12-11-video-10-minuti/prima-memento-v3.mp4`. Caratteristiche: 1080×1920, 30 fps, 804 fotogrammi, 26,80 s, H.264 High, AAC 48 kHz stereo, 44,6 MB. Costruito da `creativi/generatore/piani/prima/finale.sh`.

Tagli misurati da `controlla-reel.mjs --json`: 2,2 · 5,03 · 6,83 · 9,63 · 12,43 · 15,23 · 18,03 · 20,83 · 23,6 s.

Prove in `/tmp/claude-0/s/720927124925/scratchpad/qa3/` (cartella di lavoro, fuori dal deposito).

### 0. I due fotogrammi di troppo (il motivo del «da rifare»)

| Secondo | Fotogramma | Cosa si vede | Da dove viene |
|---|---|---|---|
| 2,200–2,233 | 66 | Telefono vecchio: lampada da muro, cornetta sospesa in aria accanto alla lampada, filo teso fino al pavimento, scritta 03:17 | Il fotogramma del montato vecchio a 2,2 s, ultimo della scena telefono (`[0:v]trim=start=2.2`) |
| 6,800–6,833 | 204 | Bicchiere con cerchi d'acqua concentrici sul tavolo, scritta 03:05 | Il fotogramma del montato vecchio a 7,8 s, ultimo del bicchiere (`[0:v]trim=start=7.8`) |

- **Prova:** `ffmpeg -i prima-memento-v3.mp4 -vf "select='eq(n,66)+eq(n,204)',scale=540:960,tile=2x1" -vsync 0 -frames:v 1 lampi.png`. In più, la luminanza media salta da 51,9 (fotogramma 65) a 45,7 (66) e poi a 44,3 (67, candela). La differenza fra fotogrammi vale 47 al 66 e 41 al 67: sono due tagli in due fotogrammi.
- **Causa:** il collaudo delle 18:30 aveva misurato i tagli del montato vecchio a 2,233 · 5,033 · 7,833 … s, perché la prima scena aveva 67 fotogrammi. `finale.sh` taglia invece a secondi tondi, 2,2 e 7,8.
- **Correzione proposta** (non applicata, gli script non li tocco): tagliare per numero di fotogramma. Per p2 `trim=start_frame=67:end_frame=204`, per p3 `trim=start_frame=235:end_frame=739`. Poi si ricontrolla un fotogramma prima e uno dopo ogni giunzione. Così la candela parte esattamente a 2,200 s, sul colpo della musica. Il totale scende di un fotogramma: si può allungare la stanza di 1.
- La terza giunzione, a 23,6 s, è pulita: il fotogramma 707 è la tenda (00:47) e il 708 è già la stanza (00:00).

### 1. Telefono, 0–2,2 s

- **Fermo: sì.** Ho seguito quattro zone sui 66 fotogrammi con il flusso ottico: cornetta, apparecchio, lampada e fondo. Si muovono tutte insieme, con lo stesso movimento leggero della camera: al massimo 4,6 px a sinistra e 3,3 px in alto. Lo scarto fra la cornetta e il fondo non supera 0,5 px. Niente scivola, niente vola, niente si deforma. A 2,167 s, ultimo fotogramma, l'apparecchio è a −3,6 px e il fondo a −3,9 px: lo scivolamento della clip d'origine dopo 2,1 s è rimasto fuori.
- **A occhio:** ho guardato 22 fotogrammi (10 al secondo) e, a piena risoluzione, la cornetta e l'apparecchio ai fotogrammi 0, 33 e 65. La spirale del filo e la forma della cornetta restano identiche.
- **Riserva, oggetto doppio:** sull'apparecchio c'è la cornetta appoggiata sulla forcella. Una seconda cornetta è per terra, collegata dal filo a spirale. Si vede per tutti i 2,2 s (ingrandimento del fotogramma 40, zona x 360-700, y 590-790). Nasce nell'immagine di partenza `creativi/generatore/lavori/prima-rifai/uscite/telefono/chiave.png`, 720×1280, dove è già così. È un caso di «oggetti che si moltiplicano», dalla lista della skill `regia-ai`. Contraddice la storia: con la cornetta sulla forcella, il telefono non è staccato.
- La clip d'origine è a 32 fps. Rallentata del 10% diventa 29,1 immagini al secondo, portate a 30: ogni 33 fotogrammi circa se ne ripete uno. Con una camera quasi ferma non si vede.

### 2. Stanza, 23,6–26,8 s

- **Oggetti che coincidono:**
  - il telefono nero a disco, come alle 03:17;
  - il cappotto lungo scuro sull'attaccapanni a ganci d'ottone, come alle 02:20;
  - la finestra a quattro vetri con la pioggia, come alle 01:55;
  - le tende bianche leggere, come alle 00:47;
  - la carta da parati verde damascata;
  - il disco nero col centro crema, come alle 01:30.

  I tre errori del collaudo delle 18:30 sono corretti: telefono nero/crema, cappotto lungo/corto, centro del disco crema/rosso.
- **Coerenza col racconto a ritroso:** a 00:00 tutto è in ordine. La cornetta è sulla forcella, la candela è accesa, il cappotto è asciutto e appeso, la finestra è chiusa e il disco è fermo. Nessuna contraddizione con le scene dopo.
- **Riserve minori**, da vedere solo se qualcuno rivede apposta (prova: fotogrammi 108, 582, 666 e 803):
  - **Candela:** alle 03:12 è un cero basso e largo su un piattino; a 00:00 è una candela sottile e alta in un portacandela.
  - **Giradischi:** alle 01:30 è argentato, da DJ, col coperchio trasparente; a 00:00 è piccolo, con la base di legno chiaro. Dietro c'è un secondo disco in piedi, appoggiato alla finestra.
  - **Tempo:** a 00:00 piove forte, alle 00:47 il cielo è sereno con la luna, alle 01:55 piove di nuovo. Prima la luna alle 00:47 era coerente con la pioggia che inizia dopo; ora la pioggia a mezzanotte la smentisce.
- **Il «plastico»:** non c'è più. La stanza intatta si legge per quello che è, cioè la stanza in ordine a mezzanotte.
- **Indietreggiare: liscio.** Ho stimato, fotogramma per fotogramma con il flusso ottico, la scala fra un fotogramma e il successivo su 94 coppie (dal 710 al 803). La scala va da 0,99870 a 0,99925, con mediana 0,99899. Il valore atteso dalla formula `1.10-0.10*on/95` è circa 0,9990. Il centro dell'immagine oscilla al massimo di 0,32 px. Nessuno scatto e nessun tremolio: lo zoom lavora su un'immagine ingrandita a 2160×3840. Lo zoom arriva a 1,00 esattamente sull'ultimo fotogramma.
- **Nitidezza:** il dettaglio fine sopra i 720p vale 3,07 all'inizio della stanza e 2,18 alla fine. Le scene vecchie stanno fra 1,55 e 2,78. La stanza non è più morbida delle altre, anche se nasce da un'immagine di 720×1280.

### 3. Le giunzioni: colore, grana, luminosità

| Scena | Fotogrammi | Luminanza | Saturazione | R / G / B | Grana (sigma) |
|---|---|---|---|---|---|
| telefono (nuovo) | 0–65 | 52,5 | 141 | 50,8 / 54,7 / 45,9 | 1,60 |
| candela | 67–150 | 44,8 | 153 | 39,9 / 47,8 / 42,5 | 1,29 |
| bicchiere | 151–204 | 42,3 | 154 | 40,1 / 44,8 / 35,6 | 1,46 |
| clessidra | 205–288 | 49,8 | 135 | 48,8 / 51,7 / 42,1 | 1,54 |
| tenda | 625–707 | 54,8 | 143 | 49,2 / 58,3 / 51,2 | 1,32 |
| stanza (nuova) | 708–803 | 62,1 | 135 | 61,0 / 63,8 / 56,3 | 1,53 |

- **Grana:** le parti nuove (1,60 e 1,53) stanno dentro la forbice delle vecchie (1,20–1,54). Il passaggio di colore e grana ripetuto sulle parti nuove non si nota. Il picco di grana sul primo fotogramma di ogni scena (3,4–3,8) c'è anche nelle scene vecchie: viene dalla compressione.
- **2,2 s:** dal telefono (Y 51,9) alla candela (44,3) c'è un normale cambio di scena, con la stessa tavolozza verde e calda. Il problema è il fotogramma 66 in mezzo (punto 0).
- **6,8 s:** dal bicchiere (42,8) alla clessidra (48,6) è normale. Il problema è il fotogramma 204 (punto 0).
- **23,6 s:** dalla tenda (Y 62,6, tono freddo: R 52 G 67 B 64) alla stanza (Y 64,2, più calda: R 63 G 66 B 59). La luminosità non salta. Il tono si scalda, come in altri tagli fra scene vecchie. La stanza è la scena più luminosa del video: si legge come «luci accese, tutto in ordine».

### 4. Scritte

Geometria ottenuta ridisegnando le scritte con gli stessi parametri di `finale.sh`, poi confrontata sul fotogramma 790 con una riga rossa a y 1344.

| Scritta | Bianco pieno (px) | Zona sicura (y 269–1344, x 120–960) | Tempo a schermo |
|---|---|---|---|
| 03:17 (nuova) | x 447–632, y 1290–1343 | dentro, 1 px dal limite in basso | 0–2,2 s |
| orari vecchi (03:12 … 00:47) | x 437–648, y 1290–1343 | dentro, stessa posizione | per tutta la scena; cambiano sul taglio (66→67, 204→205, 707→708) |
| 00:00 (nuova) | x 434–644, y 1290–1343 | dentro | 23,6–26,8 s |
| «Guardalo di nuovo.» | x 213–863, y 1185–1240 | **dentro**: 104 px sopra il limite | compare da 24,6 s, piena da 24,9 s fino a 26,8 s (2,2 s, di cui 1,9 s piena) |

- Fra la frase e l'orario restano 50 px liberi: non si sovrappongono.
- La frase è alta come gli orari (corpo 72, maiuscole di circa 55 px), bianca con bordo nero. Si legge sopra il telefono e il giradischi.
- Sopra il 14% dello schermo non c'è nessuna scritta. A destra la scritta più larga finisce a x 863, lontano dalla colonna dei pulsanti (circa da x 940).

### 5. Volti

- **YuNet** (rete neurale per i volti), soglia 0,5, su tutti gli 804 fotogrammi, a piena e a mezza risoluzione: 203 segnalazioni, la più alta con confidenza 0,77. Un volto vero di solito supera 0,9. Nessuna supera 0,8.
  - Nel telefono nuovo: 0 segnalazioni.
  - Nella stanza nuova: 62 segnalazioni, la più alta 0,73, tutte in x 960–1011, y 1000–1034. Ritagliate e guardate: sono la lampadina con il paralume, accanto al giradischi.
  - Nel fotogramma 66: 0,77 su una zona di 11×14 px, il motivo della carta da parati.
  - Nelle scene vecchie: come al collaudo delle 18:30 (carta da parati, fumo, nodi del parquet).
- **Haar** frontale e di profilo (OpenCV 4.14), su tutti i fotogrammi a 540×960:
  - telefono: 33 segnalazioni di profilo e 1 frontale. Sono la gamba del tavolino con il filo a spirale e lo zoccolo (fotogramma 0, x 152, y 1200, 248 px), e un motivo della carta da parati.
  - scene vecchie: 144 segnalazioni frontali, per esempio il fumo della candela al fotogramma 124.
  - stanza: 0.

  Ho guardato i ritagli: nessuno è un volto.
- **A occhio:** telefono e stanza a piena risoluzione, nei fotogrammi 0, 33, 65 e 803. Il cappotto appeso non ha una testa e non si legge come una persona.
- **Esito: nessun volto e nessuna figura umana.**

### 6. Audio

- `ffmpeg -i prima-memento-v3.mp4 -filter_complex ebur128=peak=true -f null -` dà **−14,0 LUFS** integrati (l'obiettivo è −14), escursione 5,2 LU e **picco vero −1,2 dBTP** (limite −1): passa, con 0,2 dB di margine. Lo script chiedeva −1,5; la compressione AAC lo ha alzato di 0,3 dB.
- **Nota finale non tagliata.** Il si a 246,9 Hz entra a 24,6 s, insieme alla scritta. Vale il 6-7% dello spettro da 24,6 s alla fine. Poi sfuma da 26,2 s (−14,7 dB) a 26,7 s (−36,7 dB). Gli ultimi 10 ms stanno a −90 dB: nessun clic, nessun taglio netto.
- **Mono: regge.** La somma mono misura −17,3 LUFS. Per due canali uguali il calo atteso dalla misura stessa è di 3 dB: qui se ne perdono solo 0,3 in più. Nella v1 se ne perdevano circa 5 (−22,3). La correlazione di fase media è +0,69, la minima +0,10: mai negativa. Nella v1 la media era −0,29. La simulazione dell'altoparlante del telefono (mono, taglio sotto 200 Hz) dà −25,8 LUFS, contro −28,2 della v1.
- I colpi della musica cadono a 2,2 · 5,0 · 6,8 · 9,6 … 23,6 s. I tagli video cadono a 2,2 · 5,03 · 6,83 · 9,63 … 23,6 s. Il ritardo è di un fotogramma, 33 ms, come nella v1: non si percepisce.

### 7. Programma della forma

`cd creativi/studio-social && node controlla-reel.mjs ../../consegne/video/2026-12-11-video-10-minuti/prima-memento-v3.mp4` dà **verde**, con uscita 0. Risoluzione 1080×1920, 26,8 s, prima inquadratura 2,2 s (limite 2,5), mediana 2,8 s, inquadratura più lunga 3,2 s, −14 LUFS, picco −1,2. C'è un solo avviso, sul «giro»: il finale somiglia all'inizio solo per 0,29. Il programma non vede né i due fotogrammi di troppo né la doppia cornetta.

### Note già conosciute, non ricontate

La finestra che si richiude da sola nella tenda, circa 21,3–22,2 s, e la candela con fiamma accesa e fumo insieme, 2,23–5,03 s. Restano com'erano.

### Come rifare le misure

```
ffmpeg -i <reel> -vf "select='between(n,64,68)',scale=432:768,tile=5x1" -vsync 0 -frames:v 1 giunzione1.png   # e 202-206, 706-710
ffmpeg -i <reel> -filter_complex ebur128=peak=true -f null -
ffmpeg -i <reel> -af "pan=mono|c0=0.5*c0+0.5*c1,ebur128=peak=true" -f null -
ffmpeg -i <reel> -af "aphasemeter=video=0,ametadata=print:key=lavfi.aphasemeter.phase" -f null -
node creativi/studio-social/controlla-reel.mjs <reel> --json
```

Il flusso ottico (OpenCV `calcOpticalFlowPyrLK` + `estimateAffinePartial2D`) e i rilevatori di volti sono stati eseguiti fuori dal deposito. Nessun file del deposito è stato modificato, tranne questo referto e il quaderno del qa-designer.

---

## Ricollaudo · 2026-12-11 22:46

**Verdetto: PASSA CON RISERVE.** I due fotogrammi di troppo sono spariti. Restano le riserve già scritte sopra, che non chiedono un nuovo montaggio: la doppia cornetta, la candela e il giradischi diversi nella stanza, la pioggia a mezzanotte.

Ho ricontrollato solo le giunzioni, come chiesto, sul file rimontato alle 21:44: 804 fotogrammi, 26,8 s. `finale.sh` ora taglia per numero di fotogramma: `start_frame=67:end_frame=204` e `start_frame=235:end_frame=739`.

- **Giunzione 1, fotogrammi 64–69:** telefono fino al 66, candela dal 67 (2,233 s). Nessuna cornetta in aria. La cornetta resta ferma fino all'ultimo fotogramma: rispetto al fondo si sposta di 0,07 px al fotogramma 66, l'apparecchio di 0,53 px.
- **Giunzione 2, fotogrammi 200–206:** bicchiere fino al 203, clessidra dal 204 (6,800 s). Nessun cerchio d'acqua sul tavolo. Al fotogramma 203, a piena risoluzione, c'è solo un velo d'acqua attorno alla base del bicchiere, dopo lo schizzo: si legge come acqua versata.
- **Giunzione 3, fotogrammi 705–711:** tenda fino al 707, stanza dal 708 (23,600 s). Pulita.
- **Nessuna scena rientra per un fotogramma**, in tutto il video. Ho contato i tagli su tutti i fotogrammi, cercando i salti di immagine (differenza media oltre 12 su 255). Ce ne sono 9, ai fotogrammi 67, 151, 204, 288, 372, 456, 540, 624 e 708. Le scene durano 67 · 84 · 53 · 84 · 84 · 84 · 84 · 84 · 84 · 96 fotogrammi: nessuna dura un fotogramma solo.
- **Musica:** dalla clessidra in poi i tagli cadono esattamente sui colpi (6,8 · 9,6 … 23,6 s). I primi due arrivano un fotogramma dopo il colpo (2,233 e 5,033 s): 33 ms, non si percepisce.
- **`controlla-reel.mjs`:** verde, uscita 0. Prima inquadratura 2,23 s, mediana 2,8 s, −14 LUFS. C'è sempre l'avviso sul «giro», con somiglianza 0,29.
- **Volume:** −14,0 LUFS integrati, picco vero −1,2 dBTP, escursione 5,2 LU. In mono −17,3 LUFS: invariato.

Prove in `/tmp/claude-0/s/720927124925/scratchpad/qa3b/` (`g1.png`, `g2.png`, `g3.png`, `b203base.png`). Il ricollaudo non ha rifatto i controlli su volti, scritte e stanza: le parti nuove non sono cambiate, tranne il telefono allungato di un fotogramma.
