---
tipo: collaudo
data: 2026-12-04 01:14
da: 2026-12-17
a: 2026-12-30
marchi: [mycity]
esito: da correggere
note: 0 bloccanti, 1 grave, 11 minori. Dei 20 difetti MyCity del primo referto 18 sono corretti sul pezzo montato, 1 in parte, 1 no. Il grave è nuovo - nel finale del reel del 29/12 un'insegna inventata, «Rouable Reiáin f/2», si legge per circa 10 secondi. Nessun volto riconoscibile. L'audio l'ha sentito solo Gemini Lite.
---

# Ricontrollo dei social di MyCity, 17-30 dicembre

**In due righe:** esito da correggere, per un solo difetto grave, nel reel del 29 dicembre.
**Gli altri 55 pezzi su 56 possono andare in coda: hanno al massimo difetti minori.**

## In parole semplici
Ho ricontrollato i 56 pezzi di MyCity delle settimane 3 e 4: 14 del feed e 42 storie.
Prima ho guardato i 20 difetti trovati dal primo collaudo, sul pezzo montato e non solo nel calendario.
18 su 20 sono corretti. Uno è corretto a metà, uno no.
Poi ho guardato a fondo i 4 reel con la voce nuova: 21 clip video, 6 fotogrammi per clip, e i reel montati a 2 fotogrammi al secondo.

Le buone notizie sono parecchie.
Nei 4 reel non c'è nessun volto riconoscibile: si vedono mani, schiene e persone lontane e sfocate.
La voce dice esattamente il testo del calendario, scena per scena.
I reel durano fra 27,5 e 29,6 secondi, sotto il limite di 30, e il volume è quello giusto.
Nelle schermate del sito non si vede più nessun prezzo di prodotto.
La scritta «Foto creata con l'AI» ora si vede in tutte le 22 storie con la foto.

Resta un difetto grave, ed è nuovo.
Nel reel del 29 dicembre, «Titolare: alle 21 un cliente ti cerca», le ultime tre scene mostrano una vetrina accesa di notte.
Accanto alla vetrina c'è un'insegna appesa con scritto «Rouable Reiáin f/2».
Sono parole inventate dal programma che fa le immagini. «f/2» è un pezzo della descrizione che gli abbiamo dato.
L'insegna è nitida, a metà schermo, e resta circa 10 secondi su 29: anche nell'ultimo fotogramma, quello che deve far ripartire il video.
Per esempio, nell'ultima scena la voce dice «E la vetrina resta accesa», e mezzo schermo più su si legge «Rouable Reiáin f/2».
Questa immagine l'aveva suggerita il primo collaudo, per togliere un'altra insegna inventata. Nessuno aveva guardato le scritte dentro l'immagine nuova.

## Cosa cambia per te
55 pezzi su 56 possono andare in coda.
Gli 11 difetti minori si correggono al prossimo rimontaggio, ma non fermano niente.
Il reel del 29 dicembre invece è fermo: va rifatta l'immagine delle ultime tre scene, poi va rimontato.
Detto in un altro modo: il lavoro di stanotte regge, tranne un'insegna.

## Cosa devi fare
Una decisione. Le strade sono due, la prima è quella che raccomando.
- **Rifare l'immagine della vetrina su vast.ai.** Una scheda noleggiata rifà la foto e la clip senza insegna. Con lo stesso noleggio si rifanno anche tre immagini con difetti minori: la targhetta «50mm» del 29, le figurine sul tavolo del 25 e il cartellino «85mm» del 23. Costo stimato: fino a circa 1,5 $, quasi tutto per scaricare i modelli sulla scheda. È una spesa vera, quindi serve la tua firma.
- **Strada gratis: ritagliare la clip che c'è già.** Si stringe l'inquadratura sulla vetrina, così l'insegna resta fuori. Non costa niente, ma l'immagine diventa più morbida, perché va ingrandita di circa 1,7 volte. Va guardata dopo il rimontaggio.

Se hai due minuti, ascolta tu i 4 reel: da qui non si sente niente.
Gemini Lite dice che nel reel del 19 il rumore della borsa che si rompe, verso l'undicesimo secondo, sembra uno sparo.

## Cosa non ho verificato
- **Non ho sentito l'audio.** Gemini 3.6 Flash aveva finito la quota gratuita del giorno. Ho usato Gemini 3.5 Flash Lite, meno affidabile: ha risposto su 3 reel su 4. Sul 29 ha risposto due volte «sovraccarico». Le sue risposte sono indizi, non prove. Volume, presenza dei suoni e differenza fra i due mix li ho misurati con i numeri.
- **Ho guardato fotogrammi fermi.** Un volto che dura meno di un terzo di secondo può passare fra due fotogrammi.
- **I 52 pezzi senza voce li ho visti nei provini rifatti.** Li ho ingranditi solo dove c'era un difetto vecchio o un dubbio, non slide per slide.
- **Non ho rimontato niente e non ho provato nessuna correzione.** È un lavoro di sola lettura.
- **Non ho provato il sito.** Le cose «da confermare» dei calendari restano da provare: prenotare la sera prima una fascia del giorno dopo, ordinare alle 21 e ritirare il mattino dopo.
- **Non ho visto i pezzi dentro Instagram o TikTok.**
- SDG non faceva parte di questo ricontrollo.

---

## Dettagli tecnici

### Come ho controllato
- **Controllo automatico:** `node controlla-premium.mjs --calendario ../../consegne/social/mycity/calendario-30-giorni.json --da 2026-12-17 --a 2026-12-30`. Risultato: 56 pezzi, 54 con foto o video, un solo rosso, `[collaudo]` (atteso). I 2 senza foto: `mc-2026-12-20-storia-2` (disegno) e `mc-2026-12-30-storia-3` (schermata del sito).
- **Provini:** `bash revisione.sh mycity 2026-12-17 2026-12-30`, rifatti alle 00:56 del 4/12 (Piacenza), dopo i montaggi dei reel virali (00:30-00:53). 14 fogli in `creativi/studio-social/output/revisione/mycity-2026-12-{17..30}.jpg`, tutti guardati.
- **Volti nelle clip:** 6 fotogrammi per clip (f0001, 20%, 40%, 60%, 80%, ultimo) con `provino.py`, per tutte le 21 clip usate nei 4 reel. Le zone dubbie ritagliate a piena risoluzione 1080×1920. Poi i reel montati a 2 fotogrammi al secondo (59, 57, 55, 58 fotogrammi) e i punti critici a piena risoluzione. Nessun rilevatore automatico di volti installato: tutto a occhio.
- **Voce:** `voce-usata.json` confrontato con `voci/<id>/durate.json`, campo per campo. Durate e testi sono uguali in tutti e 4. Il file della voce ha in più solo `modello` e `metodo`.
- **Audio:** `ebur128` di ffmpeg su `reel.mp4` e `reel-senza-musica.mp4`. Differenza campione per campione fra i due mix. Energia nei 0,36 s fra l'inizio di ogni scena e l'attacco della voce.
- **Testi:** i 56 `testi.md` passati con `grep` (etichetta AI, segnaposti, `€`, `%`, «latte», «Liston», «Regno d'Italia»). Prezzi del servizio confrontati con `MyCity-Vault/90-Memoria-AI/registro-fatti.json` (`consegna.promessa`, `pricing.commissione`, `pricing.mycity_gratuita`, `ritiro.in-negozio`).
- **Prezzi nelle schermate:** telefoni ritagliati a piena risoluzione in `mc-2026-12-28-feed` (6 fotogrammi), `mc-2026-12-26-feed`, `mc-2026-12-22-feed`, `mc-2026-12-30-storia-3`, `mc-2026-12-17-feed`.

### I 4 reel con la voce, in numeri
| Reel | Durata | LUFS con musica | LUFS senza | `voce-usata` = `durate.json` | Somiglianza Whisper | Immagini usate |
|---|---|---|---|---|---|---|
| `mc-2026-12-19-virale` | 29,60 s | −14,1 | −14,5 | sì | 1 | 7 clip (a, b, c, d, e, f, g) |
| `mc-2026-12-23-virale` | 28,33 s | −14,4 | −15,2 | sì | 0,941 | 6 clip (g tre volte, a, b, c, d, f) |
| `mc-2026-12-25-virale` | 27,50 s | −14,2 | −14,6 | sì | 1 | 4 clip (e, b, c, g) + foto `mc1225v-d` |
| `mc-2026-12-29-virale` | 29,15 s (senza musica 29,13) | −14,3 | −14,7 | sì | 0,97 | 4 clip (a, b, d, g) + foto `mc1229v-c` e `mc1229v-e` |

- Nessun disegno e nessuna schermata nei 4 reel: vincono sempre clip e foto (`preferisciFoto`).
- Le 7 clip scartate (`video-ai-scartate/`: `mc1219v-g`, `mc1223v-f`, `mc1223v-g`, `mc1225v-a`, `mc1225v-a-2`, `mc1225v-f`, `mc1229v-f`) hanno il motivo nel LEGGIMI e non sono usate: le clip in `video-ai/` con lo stesso nome sono rifatte (primo fotogramma diverso, md5) e `mc1225v-a`, `mc1225v-f`, `mc1229v-f` non ci sono più.
- Le tre clip non fatte (`mc1225v-d`, `mc1229v-c`, `mc1229v-e`) mancano davvero: quelle scene usano la foto ferma.
- Nel 25 la scena 0 e la 7 usano `mc1225v-e`, la 5 usa `mc1225v-c`. Nel 23 la scena 5 usa `mc1223v-g`, la saracinesca.
- Mix senza musica: differenza fra i due mix da −16,7 a −22,7 dB. Nel 29 le 5 scene con un suono hanno da −13,4 a −18,6 dB prima della voce, le 3 senza suono da −19,8 a −22,5 dB: i suoni ci sono.

### Volti, clip per clip (nessun volto riconoscibile)
- **19:** a folla di spalle · b mani al volante · c mani con telefono e tazza · d gambe di spalle e arance · e mani alla porta · f mani al banco, due passanti oltre la vetrina, tutti e due di spalle · g due busti di spalle, teste fuori quadro.
- **23:** g persona col berretto, vista di spalle mentre alza la saracinesca · a mani sul pacchetto · b campanella · c mani sul pane · d pentola, una mano versa da una caraffa · f mani al banco, passanti sfocati; la sagoma al bordo destro è il minore n. 4.
- **25:** e mano col mestolo, passanti sfocati di spalle, figurine (minore n. 5) · b tavola, un braccio dall'alto, persone minuscole in strada · c pentola · g finestra.
- **29:** a uomo di spalle davanti alla saracinesca · b saracinesca, un passante minuscolo · d mani col telefono · g vetrina, passante lontano, insegna (grave n. 1).
- **Foto ferme:** `mc1225v-d` parmigiano e una mano · `mc1229v-c` stivali · `mc1229v-e` sacchetto, targhetta (minore n. 2), una persona molto sfocata.

### Difetti trovati in questo ricontrollo
| N. | Pezzo | Dove | Cosa non va | Gravità | Come si corregge |
|---|---|---|---|---|---|
| 1 | `mc-2026-12-29-virale` | scene 5, 6, 7: da circa 18,5 s alla fine (29,15 s) | Clip `mc1229v-g`, e già la sua foto `foto-ai/mc1229v-g.jpg`: insegna appesa con scritto «Rouable / Reiáin f/2», nitida, a x≈270-445 e y≈670-800 su 1080×1920. Si legge. Resta per tre scene, cioè sul finale e sul fotogramma che fa ripartire il video. È la sostituzione suggerita dal primo collaudo per la riga «divieto e We… Ro…». Il prompt chiedeva «no readable sign», ma conteneva «35mm f/2». | **grave** | Strada 1, spesa con firma: con `vast-genera.mjs` rifare foto e clip `mc1229v-g` con il prompt senza «35mm f/2» e con «no hanging sign, no signboard». Guardare 4 fotogrammi con `provino.py`. Spostare la vecchia in `foto-ai-scartate/` e `video-ai-scartate/` col motivo nel LEGGIMI. Rimontare con `node rendi.mjs --calendario ../../consegne/social/mycity/calendario-30-giorni.json --id mc-2026-12-29-virale`. Strada 2, gratis: archiviare `video-ai/mc1229v-g/` e mettere al suo posto i fotogrammi ritagliati sulla vetrina, per esempio `crop=610:1084:470:420,scale=1080:1920` (l'insegna resta fuori). Poi rimontare e guardare se la morbidezza regge. |
| 2 | `mc-2026-12-29-virale` | scena 4, circa 15,1-18,5 s | Foto `mc1229v-e` (la clip non è stata fatta). Sulla vetrina c'è una targhetta dorata «50Ωlnm», sfocata, larga circa 170 punti su 1080, sopra il sacchetto. Si riconosce «50…mm», l'obiettivo del prompt. La scritta è sfocata e non forma una parola: per questo è minore e non grave. | minore | Con lo stesso noleggio del n. 1: rifare la foto `mc1229v-e` e la clip che manca, col prompt senza «50mm f/1.8». |
| 3 | `mc-2026-12-23-virale` | scena 2, circa 7,4-9,7 s | Clip `mc1223v-b`: un cartellino sulla porta della campanella con scritto «85mm». È piccolo, circa 80 punti, e si legge solo ingrandito. | minore | Rifarla nello stesso noleggio, oppure lasciarla. |
| 4 | `mc-2026-12-23-virale` | scena 6, circa 23,4-23,8 s | Clip `mc1223v-f`, fotogrammi 70-95: dal bordo destro, in alto, entra una sagoma di testa con un cappuccio rosso e un ciuffo di capelli, con un punto scuro che sembra un occhio. Non ha lineamenti, quindi non è un volto riconoscibile. Però è una stranezza. | minore | Rifare la clip nello stesso noleggio, oppure lasciarla: dura mezzo secondo, sul bordo. |
| 5 | `mc-2026-12-25-virale` | scene 0 e 7 (gancio 0-3,6 s e finale da circa 24 s) e copertina | Clip e foto `mc1225v-e`: due figurine minuscole, una rossa e una blu, in piedi sul tavolo accanto al piatto, proprio vicino al sottotitolo «è Natale,». Possono sembrare statuine del presepe, ma sono una stranezza dell'AI nel punto più guardato del reel. | minore | Rifare foto e clip `mc1225v-e` nello stesso noleggio, con «no figurines, no miniatures» nel prompt. |
| 6 | I 4 reel con la voce, `testi.md` | riga «Etichetta AI» | Dice «SÌ: foto e voce fatte con l'AI. Accendi … e lascia «voce AI» nel testo». Ma la didascalia non contiene «voce AI», e i reel sono fatti soprattutto di clip video. Chi pubblica non sa cosa deve «lasciare». L'etichetta della piattaforma resta chiesta e a schermo c'è «Video creato con l'AI»: l'onestà regge. | minore | `rendi.mjs` riga 54: «SÌ: video, foto e voce fatti con l'AI. Accendi «Info AI» / «Contenuto generato dall'AI»», senza «lascia «voce AI» nel testo». In alternativa, aggiungere davvero «Voce e immagini create con l'AI.» in fondo alla didascalia. |
| 7 | `mc-2026-12-24-feed` | in basso | La firma «MyCity» si legge. L'indirizzo «mycity-marketplace.com», sopra la vetrina illuminata, quasi sparisce. Era già nel primo referto. | minore | Un velo scuro sotto la firma nei post con la foto a pagina intera (motore). |
| 8 | `mc-2026-12-21-feed` (scena 3, didascalia, TikTok) e `mc-2026-12-30-feed` (TikTok) | testo | «Paghi il 10% solo su quello che vendi», senza «tramite MyCity». Un titolare può capire il 10% su tutto il suo venduto, anche al banco. Il registro dice 10% sul venduto tramite la piattaforma. Il reel del 29 e il carosello del 30 lo dicono bene. | minore | 21, scena 3, `"testo"`: «Paghi il 10% solo su quello che vendi su MyCity.» Didascalia: «Su MyCity la tua vetrina c'è, gratis. Paghi il 10% solo su quello che vendi tramite MyCity, e i clienti restano tuoi.» TikTok del 21 e del 30: «… 10% solo su quello che vendi tramite MyCity.» |
| 9 | `mc-2026-12-22-feed` (scene «Ordina presto»), `mc-2026-12-26-feed` (scena 3), `mc-2026-12-28-feed` (scene 1-3), `mc-2026-12-30-storia-3` | schermate del sito | Le schermate sono state fatte a negozio chiuso. Si leggono «Chiuso ora», «Consegna domani» e «Il negozio è chiuso ora, riapre domani alle 09:00». Nel reel «Ordina presto: i giorni sono pochi» il negozio risulta chiuso. Di buono c'è che non si vede nessun prezzo di prodotto. | minore | Rifare `assets/schermate/*` con `schermate.mjs` mentre Pane Quotidiano è aperto, poi rimontare i 4 pezzi. |
| 10 | Archivio delle foto | `creativi/studio-social/foto-ai/` | Tre foto rifatte fra le 22:47 e le 22:50 UTC del 3/12 hanno persone in viso. `mc1218-c`: uomo con la barba di tre quarti, più un bambino a sinistra. `mc1225v-f`: donna sorridente a sinistra. `mc1220-c`: bambino al bordo sinistro. Nessuna esce in un pezzo: le prime due non sono usate, la terza è nella scena 3 del reel del 20, dove però vince il disegno. Se cambia la regola dei disegni, esce un volto. | minore | Spostarle in `foto-ai-scartate/` col motivo nel LEGGIMI, come chiede la trappola del 3/12 sera. Nel reel del 20, scena 3: `"foto": null`. |
| 11 | `mc-2026-12-20-storia-2`, `mc-2026-12-23-storia-1`, `mc-2026-12-30-storia-3` | calendario contro pezzo montato | Il calendario chiede le foto `mc1220-b`, `mc1223v-b` e `mc1230-b`, cioè le correzioni del primo referto. Nei pezzi escono invece un disegno, un disegno e una schermata: nelle storie la parola fa ancora vincere il disegno. Il risultato regge, perché le scritte vecchie sono sparite. Ma chi legge il calendario si aspetta una foto. | minore | Accendere `preferisciFoto` anche nelle storie che dichiarano `"foto"`, oppure togliere il campo dal calendario. |
| 12 | Prompt di foto e clip | `foto_ai` e `video_ai` del calendario | I prompt contengono ancora l'obiettivo («35mm f/2», «50mm f/1.8»). È la causa di «f/2», «50Ωlnm» e «85mm» dentro le immagini (n. 1, 2 e 3). Il primo referto chiedeva di toglierlo. | minore (è la causa del grave) | Togliere obiettivo e diaframma dai prompt prima del prossimo lotto, e aggiungere «no signboard». |

### Osservazioni (non contano come difetti)
- 29, scena 4: sullo sfondo a destra c'è una persona rivolta verso la camera, molto sfocata, senza lineamenti. È lontana e non si riconosce, quindi rispetta la regola.
- 29, scena 3: il divano con la lampada sembra all'aperto, sotto la neve (clip `mc1229v-d`). Una stranezza da giudicare col direttore creativo.
- Le copertine del 25 e del 29 mostrano un pezzo di sottotitolo («è Natale,», «Titolare:») invece del gancio intero. È una scelta da direttore creativo.
- 19: la voce è accelerata di 1,077 volte per stare sotto i 29,6 s (`rendi.mjs` righe 210-216, massimo 1,08). Gemini Lite la giudica 6 su 10, «fredda». È un indizio, da ascoltare.
- 19, scena 7: la riga piccola «per tutto il carrello» non si stampa, perché nei reel con la voce il motore non la mette. La voce dice «Consegna tre euro», che è il prezzo di base del registro: nessuna bugia, e la didascalia lo dice per intero.
- 23: «Il numero uno si sente all'alba» (scena 0) e «la saracinesca che si alza alla Vigilia» (scena 5) stanno insieme: è l'alba della Vigilia, e la didascalia lo dice.
- Nelle transizioni a scorrimento dei 4 reel, per 1-2 fotogrammi l'immagine scorre e marchio e scritta AI escono dal bordo: è l'effetto, non un difetto.

### Indizi audio da Gemini 3.5 Flash Lite (non prove)
| Reel | Voce | Suoni | Musica | Altro |
|---|---|---|---|---|
| 19 | 6/10, «robotica», nessuna parola tagliata | clacson a 0:04, notifica a 0:07, «sparo» a 0:11 (è lo strappo della borsa), notifica a 0:15 | sì | trascrizione uguale al testo |
| 23 | 7/10, naturale | vento, carta, campanello, pane, brodo, serranda: tutti nel punto giusto | sì | vede «8.5mm» sulla porta (minore n. 3) |
| 25 | 9/10 | mestolo, fruscii di passaggio, grattugia | sì | nessun volto |
| 29 | nessuna risposta (503 due volte) | — | — | — |
| 23 senza musica | — | voce e suoni d'ambiente | no | — |
| 29 senza musica | — | «solo la voce» | no | le misure lo contraddicono: i suoni ci sono (vedi sopra) |
Gemini 3.6 Flash ha risposto 429, quota gratuita del giorno finita, riprova fra circa 8 ore.

### I difetti MyCity del primo referto: corretti sul pezzo montato?
| N. | Difetto del primo referto | Gravità allora | Corretto? | Cosa ho visto sul pezzo |
|---|---|---|---|---|
| 1 | 27/12 carosello, slide 2: «Regno d'Italia, 1848» | bloccante | sì | Slide 2: «…nel 1848 fu la prima città a votare, con un plebiscito, l'unione al Regno di Sardegna. Il primo passo verso l'Italia unita.» Nessun «Regno d'Italia» nei `testi.md`. |
| 2 | 24 storie con l'adesivo: scritta AI coperta dal riquadro | grave | sì | In tutte le 22 storie con la foto la scritta sta sotto il riquadro e si legge. Le altre 2 (20/12 ore 13, 30/12 ore 20:30) non hanno foto AI. |
| 3 | 19/12 reel, scena 4: «il Liston» | grave | sì | Voce rifatta: «Lui: il centro pieno, e la borsa che si rompe.» Whisper trascrive lo stesso. La riga è tolta da `da_confermare`. |
| 4 | 19/12 reel, scena 5: orologio sotto i sottotitoli | grave | sì | C'è la clip del sacchetto consegnato alla porta. |
| 5 | 28/12 reel del pesto: «5,00 €» | grave | sì | Nessun prezzo di prodotto. Resta «Consegna MyCity da 3,00 € per tutto il carrello», che è il prezzo del servizio e coincide col registro. |
| 6 | 30/12 carosello (copertina) e storia 20:30: calendario «NEW YEAR» | grave | sì | Copertina: mani al portatile. Storia: schermata del sito senza prezzi, non la foto chiesta dal calendario (minore n. 11). |
| 7 | 18/12 carosello, copertina: orologio sopra la firma | grave | sì | Foto della cucina, titolo «Mattina o sera: quando ti arriva la spesa?», firma libera. |
| 8 | Prezzi piccoli nei reel del 19, 22, 26 e 29 | minore | sì | 19 e 29 ora usano clip. 22 e 26 hanno schermate senza prezzi. |
| 9 | 29/12 reel: finale sul cartello del marchio, niente loop | minore | sì | Il finale è la vetrina accesa, come chiede il loop. Ma è proprio l'immagine con l'insegna del grave n. 1. |
| 10 | 25/12 reel, scene 5-6: palazzo disegnato; riga «anvein» | minore | sì | Clip della tavola e della pentola; «anvein» tolto. |
| 11 | 20/12 storia 13:00: tovagliolo con «50mm f/8» | minore | sì, nel risultato | La storia ora è un disegno, non la foto del calendario. La foto col tovagliolo resta nelle scene 0-1 del reel del 20, ma il riquadro del testo la copre. |
| 12 | 29/12 reel, scene 6-7: divieto e insegna «We… Ro…» | minore | **no** | Sostituita con la clip `mc1229v-g`, che ha un'insegna inventata più grande e leggibile: è il grave n. 1. |
| 13 | 22/12 reel, scena 5: «3 €.» a capo | minore | sì | «Oppure te lo portano.» e sotto «consegna 3 € per tutto il carrello». |
| 14 | 23/12 storia 8:00: promette un dietro le quinte | minore | sì | «Alza il volume: stasera i 5 suoni del Natale in bottega.» Con un disegno, non con la foto del calendario (minore n. 11). |
| 15 | 27/12 carosello: «5 cose», punteggio su 5 | minore | sì | «4 cose da sapere», «Quante ne sapevi? … da 0 a 4». |
| 16 | Numeri grandi che saltano: 18/12 e 30/12 | minore | sì | 18: da 01 a 05. 30: 01, 02, 03, con titoli senza numero. |
| 17 | 24/12 post: «vigilia» minuscolo; firma sulle candele | minore | in parte | «Buona Vigilia» è corretto. L'indirizzo del sito quasi non si legge (minore n. 7). |
| 18 | «latte»: 18/12 slide 2, 26/12 scena 2 e didascalia | minore | sì | «Per il pane fresco prima di uscire di casa.», «Ma manca il pane.», nessun «latte» nelle didascalie fuori dal nome del kefir. |
| 19 | 30/12 carosello da riscrivere (fra i 3 più deboli) | — | sì | «Gennaio: la tua attività si fa trovare?» e i testi proposti, numeri 01-03. |
| 20 | Foto `mc1218-c` col profilo d'uomo: da archiviare | — | sì | È in `foto-ai-scartate/` col motivo. La `mc1218-c` nuova ha un volto, ma non è usata (minore n. 10). |

### Le cause nel motore (sezione 3 del primo referto), parte MyCity
| Causa | Corretta? |
|---|---|
| Il riquadro delle storie copre la scritta AI | sì |
| La parola decide il disegno, e il disegno batte la foto | in parte: nei reel con la voce vincono sempre clip e foto; nelle storie e nei reel senza voce no (minore n. 11) |
| Le schermate mostrano i prezzi dei prodotti | sì |
| Il numero grande delle slide salta | sì |
| Il prompt finisce dentro l'immagine | no (minore n. 12, causa del grave n. 1) |
| Una foto scartata lascia la scena vuota | sì, nei reel con la voce |
| L'ultima scena dei reel con la voce è il cartello del marchio | sì, per MyCity |
| Nei reel con la voce la riga piccola non si stampa | no; nel 19 «per tutto il carrello» non esce, accettabile (vedi osservazioni) |
| Nei post a foto intera la firma non ha un velo | no (minore n. 7) |
| Il controllo automatico non vede scritte, sovrapposizioni e prezzi | no: anche oggi è verde su tutto tranne il collaudo, e non vede l'insegna del grave |

### Una lezione per il prossimo collaudo
Un'immagine proposta come correzione è un'immagine nuova: va guardata come le altre, scritte comprese, prima di proporla.
Il primo collaudo ha proposto `mc1229v-g` per togliere un'insegna inventata, e `mc1229v-g` ne aveva un'altra.

### Niente di toccato
È un lavoro di sola lettura. Non ho cambiato calendari, motore, foto, clip o pezzi montati. Ho solo rifatto i provini di `output/revisione/` (come chiesto) e scritto questo file. I fogli di lavoro stanno nella cartella temporanea della sessione e non durano.
