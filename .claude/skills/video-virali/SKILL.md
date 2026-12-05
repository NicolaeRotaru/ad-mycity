---
name: video-virali
description: >-
  Lo standard per fare video e reel che hanno la FORMA dei video che vanno virali e che portano soldi a MyCity:
  gancio, ritmo, suono, sottotitoli, clip AI senza assurdità, voce, il metodo per copiare la struttura di un video
  virale e il programma che misura il reel (`controlla-reel.mjs`). Nicola, 4/12/2026: «trasformarli identici a quelli
  dei video che vanno virali», «impara il più possibile e salva questa conoscenza come standard», «non dimenticarti
  gli obiettivi di MyCity». Aprila ogni volta che si fa, si rifà, si monta, si giudica o si migliora un video, un reel,
  una storia video o una clip AI: «fai un reel», «video virale», «i video non vanno bene», «sembrano robotici», «poco
  umani», «il muro che si sposta», «effetti sonori», «come i video virali», «guarda i video virali», «clip su vast.ai»,
  «migliora i video», «reel di [negozio]», «montaggio», «voce del reel». Vale per MyCity, per SDG e per i clienti.
  Rimanda a `contenuti-premium` per la settimana intera (calendario, storie, pacchetto) e a `contenuti-cliente` per
  i colori del cliente. NON pubblica e NON spende senza la firma di Nicola.
---

# Video virali: la forma che gira, al servizio della cassa

## In parole semplici
Questa è la regola per fare i video, scritta il 4/12/2026 dopo aver guardato tutto quello che hanno fatto le sessioni dei video. Dentro ci sono anche le correzioni di Nicola e una ricerca sui video che vanno virali nel 2025-2026.
«Identico ai virali» vuol dire **la stessa forma**: il gancio nel primo secondo, i tagli veloci, il suono vero, i sottotitoli che si leggono in muto, il finale che torna all'inizio. Non vuol dire copiare il video di un altro.
Esempio: il 4/12 i quattro reel «virali» di MyCity del 19, 23, 25 e 29/12 erano verdi per il controllo della settimana. Misurati, avevano la prima inquadratura ferma per 3,6-4,4 secondi, cambiavano scena ogni 3,4-3,6 secondi e due avevano il picco del volume sopra −1 dBTP. Erano belli, ma lenti nel punto in cui la gente decide se restare.
La cosa più importante che la ricerca ha trovato: nei negozi di quartiere va virale **la persona vera** con il suo dietro le quinte, non la scena perfetta. L'AI serve per le inquadrature di contorno; il protagonista è vero.

## Cosa cambia per te
Ogni video, prima di arrivarti, passa da un programma che misura la forma (`controlla-reel.mjs`) e da una squadra di quattro senior del video. Non ti arriva più un reel che parte lento o che ha il muro che si sposta.

## Cosa devi fare
Niente per avviarla. Restano tue tre cose: le spese su vast.ai, il via alla pubblicazione e, quando vuoi il salto vero, **tre riprese col telefono** al negozio (vedi «Il materiale vero»).

## Cosa non ho verificato
Non ho potuto guardare i video virali su TikTok e Instagram: da qui non si aprono. Le regole vengono da una ricerca sul web (riassunti, non le pagine intere) e dalla misura dei nostri reel. Il ritmo dei tagli (3 s al massimo) è un'ipotesi: nessuno studio serio lo misura. Si corregge coi numeri dei nostri primi 10 video.

---

## Dettagli tecnici

> Dove stanno i pezzi (4/12/2026): `controlla-reel.mjs` è su questo ramo. `vast-genera.mjs`, `vast/lavoro.py`,
> `controlla-clip.py`, `suoni.py` e `google-ai.mjs` sono sul ramo delle settimane 3-4 (`ccr-bf9b3bc6-dbtg0t`) e arrivano su
> `main` quando Nicola unisce quella richiesta. Le fonti della ricerca: `consegne/social/video-virali/ricerca-2026-12-04.md`.
> **Il generatore (4/12 pomeriggio):** la catena della sezione 7-bis messa in fila da un programma solo, `creativi/generatore/`
> (leggi `LEGGIMI.md`). `node genera.mjs controlla <piano>` ferma la scaletta sbagliata prima di spendere; `prepara --tetto` scrive
> il lavoro per la scheda (🔴 accenderla); `monta` fa il reel e lo passa da `controlla-reel.mjs`; `prova-finta` prova tutto senza scheda.

### 1. Prima di tutto: a cosa serve il video (gli obiettivi di MyCity)
Un video buono è un video che **sposta euro verso un negozio vero**: la stella polare di MyCity sono gli «euro spostati verificati» (`registro-fatti.json`, `metriche.stella-polare`). Le visualizzazioni sono un mezzo. Il negoziante non compra like: compra «più incassi con meno fatica» (`CONTESTO_BUSINESS.md` §2.1, §4.6).
Prima di scrivere una riga, rispondi a quattro domande e scrivile nella scheda del video:
1. **Chi deve convincere, e a fare cosa?** Cittadino → ordinare dal negozio vero (consegna «da 3 €», ritiro gratis: valori in `registro-fatti.json`, `consegna.promessa`, mai a memoria). Titolare → entrare in MyCity o chiedere i servizi SDG. Nicola, 4/12 00:10: «le campagne parlano solo ai titolari», quando la campagna era per loro.
2. **Quale negozio vero ne guadagna?** Lo sforzo pesante va solo dove c'è un negozio `confermato` in `registro-realta.json` (cancello di allocazione AR-006). Oggi l'unico nominabile è Pane Quotidiano.
3. **Quale azione unica alla fine?** Una sola: scrivi su WhatsApp, vieni domani, salva, mandalo a chi… (gli invii in DM sono uno dei tre segnali che Instagram dichiara).
4. **Come lo misuriamo a 14 giorni?** Messaggi WhatsApp, ordini, negozi che chiedono: non le view. Scrivilo prima, così il confronto atteso→reale è onesto.
Due regole del messaggio, dai dati del cittadino e del negoziante:
- al cittadino si parla di **comodità concreta**, mai di senso di colpa («salviamo il centro» da solo non sposta la spesa: il divario fra il dire e il fare si chiude solo con la comodità);
- al titolare si parla di **incassi, clienti, tempo**. Mai «AI», «tecnologia», «digitalizzazione» (per SDG il controllo lo ferma).

### 2. Il principio: copiare la forma, mai il contenuto
Un formato non ha padrone: struttura, durata delle inquadrature, tipo di gancio, posizione dei sottotitoli, giro finale. Le riprese, la musica, le voci e i personaggi degli altri sì. Dal 30/4/2026 Instagram toglie dalle raccomandazioni chi ripubblica contenuti non suoi: **mai** un video altrui, nemmeno rimontato.

### 3. Il materiale vero (la leva più forte)
I casi veri di botteghe esplose (le panettiere di Altamura, Pan Pan Bakery con 16 milioni di view, la bakery del Manitoba con 35 milioni) hanno una cosa in comune: **la persona vera e il dietro le quinte**. Il pubblico diffida dell'AI: l'83% ha già sospettato un video di esserlo e il 36% dice che peggiora l'idea del marchio (Animoto 2026, sondaggio di un'azienda del settore).
La scala, dal più forte al più debole:
1. **Ripresa vera del negozio** (telefono, verticale, 5-8 s a ripresa) con la voce vera del titolare, anche con il rumore. Serve il consenso scritto, registrato. Il montaggio di materiale vero c'è già: il «31 · Montatore» di n8n (repo N8N, `montatore/`), che monta i servizi SDG da Drive.
2. **Vocale WhatsApp del titolare** (20-30 s) sopra clip e foto: la voce vera vince su fiducia quando la gente sa che l'altra è sintetica.
3. **Tutto AI** (clip, foto, voce): solo per i video di contorno e quando il vero non c'è. Etichetta AI sempre.
**La lista delle tre riprese** che chiediamo a Nicola o al titolare, una volta, per un reel eroe: ① il gesto che fa rumore (il coltello nella crosta, la saracinesca che sale) da vicino, 5 s; ② le mani al lavoro, 8 s; ③ il titolare che dice una frase sola in camera («Questo l'ho fatto stamattina alle 5»), 5 s. Con queste tre il reel ha un gancio vero.

### 4. La forma: le regole che misura il programma
`node creativi/studio-social/controlla-reel.mjs <reel.mp4> [--json] [--piano-sequenza] [--max-inquadratura 8]`. Esce 0 verde, 1 rosso, 2 file che non si apre o strumenti mancanti. Prova: `node --test creativi/studio-social/test/controlla-reel.test.mjs` (42 casi: ogni soglia da tutte e due le parti del confine, ogni opzione, e la **prova d'oro** coi tagli contati a occhio su sei reel veri, in `test/oro/`). Seconda versione del 4/12 pomeriggio, dopo il collaudo che aveva bocciato la prima: misura quello che si vede (fotogrammi decodificati, rotazione, pixel non quadrati), l'apertura su un secondo intero, e i tagli come cambi d'inquadratura (dissolvenze e scorrimenti sì, lampi e scritte che compaiono no).
| Regola | Soglia | Perché |
|---|---|---|
| `file-integro` | il video si decodifica tutto, senza errori | un file tagliato a metà passava verde |
| `risoluzione` | ≥ 1080×1920, 9:16, come si vede | lo standard delle piattaforme; a 720p la piattaforma ricomprime e sgrana |
| `durata` | 9-30 s di video vero | un messaggio solo; i dati sulla durata non concordano, per un negozio 15-30 s è la scelta prudente |
| `tracce` | audio e video lunghi uguali (±1 s) | una musica più lunga del video lascia un fermo immagine in coda |
| `gancio` | la prima inquadratura vera (sopra 0,3 s) finisce entro 2,5 s | Instagram chiede il gancio nei primi 3 s e misura chi resta dopo 3 s |
| `ritmo` | inquadratura mediana ≤ 3,0 s | **ipotesi**: nessuno studio serio; si corregge coi nostri dati |
| `inquadratura-lunga` | nessuna inquadratura oltre 8 s | la mediana da sola nasconde 17 s fermi |
| `audio-subito` | traccia audio, nel primo secondo non più di 0,5 s muti | il suono parte col primo fotogramma |
| `volume` | −14 LUFS ±1,5, picco vero ≤ −1 dBTP (il mono misurato come lo sente lo stereo) | il picco oltre −1 sgrana quando la piattaforma ricomprime |
| `nero` | nel primo secondo non più di 0,2 s di nero | il primo fotogramma è già il gancio |
| `giro` (avviso) | ultimo fotogramma simile al primo | il video si rivede |
`--piano-sequenza` vale solo per una ripresa unica vera (il titolare che parla): lì il gancio lo fa la persona, e il programma lo scrive nel referto.
**Il programma misura anche i video virali di riferimento**: `--json` dà i secondi di ogni taglio. È così che si copia una struttura (sezione 6).
**Cosa non vede** (per non fidarsi troppo del verde): un video piccolo ingrandito a 1080×1920, un orizzontale con le bande nere dentro un verticale, una dissolvenza più lunga di un secondo (il reel sembra più lento: rosso in più, mai verde in più). Una panoramica a frusta verso un'inquadratura nuova conta come un cambio.

### 5. La forma: le regole che guarda l'occhio
1. **Il primo fotogramma è già l'azione o il risultato** (la mollica che si strappa, il fumo, il gesto), mai un logo, un titolo o un «ciao». Il gancio scritto (2 righe al massimo) sta a schermo nei primi 3 s.
2. **I sei ganci**, da provare a turno: domanda diretta («Sai perché alle 5 qui è già acceso?») · il risultato subito · la frase controcorrente («Non comprate il pane il lunedì») · numero e ora («Sono le 4:10») · il mistero che si chiude alla fine · il volto che parla subito.
3. **Sottotitoli** bruciati, 3-6 parole per riga, una parola accesa a colore, dentro la zona sicura: x 120-960, y 270-1500 su 1080×1920 (stima delle guide, non c'è un numero ufficiale). Il video si capisce in muto.
4. **Un elemento vero del negozio entro i primi 5 s**, quando c'è (foto, clip o voce).
5. **Niente mani, volti o scritte generate dall'AI in primo piano.** Prezzi, insegne e nomi sono testo del montaggio, mai dentro l'immagine.
6. **Un'idea sola e un'azione sola** alla fine; il finale si riaggancia al primo fotogramma.
7. **Logo piccolo, mai nei primi 3 s** come cosa principale: un video che si apre col marchio sembra pubblicità (opinione di mestiere, da provare).
8. **Nei reel con la voce, solo clip e foto vere o realistiche**: un disegno o una schermata in mezzo «rompe l'illusione» (Gemini sui reel del 3/12).
9. **Copertina**: il prodotto o un volto vero al centro, 5 parole al massimo, dentro il riquadro 4:5 della griglia.
10. **3-5 hashtag**, uno locale (#piacenza); il luogo Piacenza su TikTok («Nelle vicinanze»); etichetta AI accesa quando serve.

### 6. Il metodo: copiare la struttura di un video virale
Nicola, 4/12 00:11: «Guarda i video virali generati da ai». Quella notte la richiesta è rimasta scoperta: TikTok e Instagram non si aprono da qui. Il metodo che funziona:
1. **Tre riferimenti dello stesso genere** (es. «5 suoni di Natale», «due persone, un sabato», dietro le quinte del forno), scelti da Nicola o trovati dal `regista-virale`. Il file arriva da Drive o Telegram, oppure si scarica da YouTube se la rete lo permette.
2. **Lo scheletro, misurato e non a occhio**: `controlla-reel.mjs --json` dà durata, tagli e volume. Poi si annotano per ogni inquadratura cosa si vede, il testo a schermo, il tipo di gancio, i suoni, dove parla la voce e la chiusura. Gemini può guardare il file: si usa il modello più forte disponibile (3.6 Flash o superiore). Lite ha dato verdetti opposti sullo stesso confronto.
3. **La scheda del formato** in `consegne/social/formati/<nome>.json`: inquadrature con secondi, ruolo di ognuna (gancio, prova, svolta, azione, giro) e regole del testo. È lo stampo, senza contenuto altrui.
4. **Il nostro contenuto sullo stampo**: content-social scrive i testi sui secondi dello stampo, il `tecnico-video-ai` genera solo le inquadrature che mancano al materiale vero, il `montatore-video` monta.
5. **Il confronto**: `controlla-reel.mjs` sul nostro reel e sul riferimento, affiancati nel referto. Lo scarto si spiega o si corregge.
6. **Il verdetto vero dopo la pubblicazione**: quanti restano dopo 3 s (View Rate di Instagram), invii in DM, messaggi e ordini a 14 giorni. Va nel quaderno del `regista-virale`.

### 7. Clip AI senza assurdità (le lezioni pagate il 3-4/12)
- **Prompt al positivo**: «solo mani», «di spalle, lontano», «senza persone». «No faces» non basta: 12 foto su 130 e 4 clip su 16 avevano un volto al primo lotto.
- **Mai l'obiettivo fotografico nel prompt** («35mm f/2», «50mm f/8»): finisce scritto nell'immagine. È nata così l'insegna inventata «Rouable Reiáin f/2» nel reel del 29, rimasta a schermo 10 s su 29.
- **Un solo movimento semplice per clip**, lento, 2-4 s; niente azioni complicate, niente mani da vicino, niente oggetti che si toccano. Wan 2.2 TI2V-5B inventa: arance che si moltiplicano (19), regalo che cambia carta e mano che si scioglie (23), vetro della porta che diventa vetrina (23). Nicola, 4/12 10:45: «il muro che si sposta o cose che appaiono dal nulla».
- **Dopo ogni lotto** (il programma arriva col ramo delle settimane 3-4, vedi Dettagli tecnici; finché non c'è, il giudice di `creativi/generatore/giudice/` fa lo stesso controllo): `python3 creativi/studio-social/controlla-clip.py video-ai/<id> … --macchie <cartella>` (OpenCV, gratis: segna il movimento che non si spiega) e il provino di 4 fotogrammi per clip. Si guardano anche le scritte dentro le foto, non solo i testi del motore.
- **Le scartate si archiviano**, mai cancellate: `foto-ai-scartate/`, `video-ai-scartate/`, col motivo nel LEGGIMI. Una correzione si guarda come un'immagine nuova: il 3/12 la foto proposta per togliere un'insegna ne aveva un'altra.
- **Licenze**: Wan 2.2 e Qwen-Image sono Apache 2.0, quindi vanno bene. HunyuanVideo 1.5, HunyuanVideo-Foley e MiniMax H3 coi suoi derivati escludono l'Unione Europea: non si usano. CausVid, MMAudio, ThinkSound e Woosh sono non commerciali. La licenza di LTX-2 è da verificare. Si rilegge la licenza su Hugging Face a ogni giro.
- **Per i reel eroe**: il Wan 2.2 grande (A14B) è la prova in coda per Nicola (tetto 2,50 $), non ancora misurata.

### 7-bis. La qualità alta, come i generatori migliori (ricerca del 4/12)
Higgsfield non ha un modello segreto. In gran parte rivende i modelli grandi degli altri (Kling, Veo, Seedance, MAGI-2) e ci aggiunge tre cose: movimenti di camera pronti, il modello giusto per ogni scena e una rifinitura finale. I loro video battono i nostri per tre motivi: **un modello più grande, una rifinitura e un suono vero**. Si arriva vicino restando su vast, con modelli aperti a licenza buona in Europa.
- **La catena aperta consigliata**:
  1. immagine chiave verticale con Qwen-Image + Lightning;
  2. se lo stato finale conta (un pacco, una cassetta), anche l'ultima immagine;
  3. da immagine a video con **Wan 2.2 A14B**, con prima e ultima immagine; bozze a 4 passi con l'acceleratore lightx2v (Apache 2.0), tre varianti per scena, passi pieni solo per le 1-2 scene eroe;
  4. ingrandimento a 1080×1920 con SeedVR2 (Apache 2.0);
  5. da 16 a 32 fotogrammi al secondo con RIFE (licenza da confermare);
  6. stesso colore e grana leggera su tutte le clip con ffmpeg;
  7. sotto tutto, il rumore vero del negozio.
- **Le regole che tolgono le assurdità**:
  - sempre da immagine a video per le scene con prodotti veri;
  - una scena, un'azione, un movimento di camera;
  - si generano 81 fotogrammi ma se ne usano 2-3 secondi;
  - oggetti contabili, mani ferme o fuori campo;
  - «faces», «text» e «people» stanno solo nel negativo, mai nel positivo;
  - con l'acceleratore il CFG sta a 1, mai sopra 3.
- **Il conto stimato** (non ancora misurato): un reel da 15 s costa circa 2,40-2,55 $ da solo, oppure 1,40-1,55 $ a reel se se ne fanno quattro nella stessa accensione, perché il download pesa più della metà. Coi servizi chiusi lo stesso reel va da circa 3 $ (Veo 3.1 Lite) a 38 $ (Veo 3.1 1080p con audio).
- **Fuori dai giochi**: Sora 2 via API ha chiuso il 24/9/2026. Il modello aperto più forte con licenza pulita, Cosmos3-Super, vuole una B200: si prova solo se il A14B non basta.
- **Higgsfield e le foto dei clienti**: i suoi termini gli permetterebbero di addestrarsi sulle foto caricate, salvo i piani Team ed Enterprise. Le foto dei clienti SDG non ci vanno.
- Dettagli, fonti e le tre prove con il loro tetto: `consegne/social/video-virali/ricerca-qualita-2026-12-04.md`.

### 8. Il suono
- **Suoni veri**, registrazioni a licenza libera (CC0) col nome e la licenza in un registro. I suoni scritti da programma (`suoni.py`) si riconoscono nel montaggio (6 su 6 nel reel del 23, prima 0), ma Nicola il 4/12 ha detto che non vanno bene: nel 19 la borsa che si rompe «sembra uno sparo».
- Il suono parte **sul taglio**, la frase 0,3 s dopo; la voce 6-8 dB sopra la musica.
- `reel-senza-musica.mp4` accanto al reel, per mettere un audio di tendenza dall'app. Mai brani famosi nel file.

### 9. La voce
**Lo standard, firmato da Nicola il 5/12/2026 alle 07:41:** «La voce umana nuova è bellissima. Continua, cioè tienila così. Adesso si vede che è umana, non si sente più la parte robotica.» La ricetta ha quattro passi:
1. Il testo si scrive come si parla, con «Allora», «Però», «Ecco», e virgole dove si respira (esempio: `prove-voce/testo-parlato.txt` della campagna «Piacenza resta accesa»).
2. Lo legge **tutto d'un fiato, in una presa sola**, ElevenLabs v3 con la voce femminile A (`EXAVITQu4vr4xnSDxMaL`). Mai una frase alla volta.
3. Poi `parlato.py` toglie le frasi in più **solo lungo le pause**, accorcia le pause a circa 0,3 s e tiene i respiri. Scalda poco il timbro e aggiunge una stanza leggera. Non accelera niente e non taglia dentro le parole.
4. Il montaggio aggancia le inquadrature all'inizio delle frasi (`battute.json`).

La ricetta intera e i comandi: `consegne/social/campagne/2027-01-piacenza-accesa/video-sponsorizzato/prove-voce/LEGGIMI.md`. Prima della pubblicità va controllata la licenza per l'uso commerciale.
Dal più forte al più debole: voce vera del titolare (col consenso) → **questo standard** → Qwen3-TTS «disegnata» a parole, **letta di fila** in tre prese, la più fedele scelta con Whisper, tagliata nei silenzi (`vast-genera.mjs --voce-motore qwen3`) → mai Kokoro frase per frase.
Nicola, 3/12 sera: «adesso è molto robotica non è "umana"». Kokoro letta frase per frase prendeva 3-4 su 10. Qwen3 da sola sale a 8,5, ma **dentro il video resta a 4 su 10**: la voce non è l'unico difetto, pesano anche il ritmo e le immagini. A fedeltà quasi uguale vince la presa più corta. La voce «col tono del reel» parla troppo lenta: 42 s contro 28,6 sul 19.
Si giudica con il modello più forte e scambiando l'ordine delle due voci. Mai nomi di luoghi non piacentini: «il Liston» è veneto.

### 10. I costi e i tempi misurati (vast.ai, 3-4/12/2026)
| Cosa | Misura |
|---|---|
| foto Qwen-Image + Lightning 8 passi (RTX 6000 Ada / L40S) | 44-60 s, ~1,4 centesimi a foto, download compreso |
| clip Wan 2.2 TI2V-5B, 81 fotogrammi (3,4 s), 30 passi | ~187 s a clip |
| voce Qwen3-TTS, 4 reel (RTX PRO 4000 / 3090, 0,27 $/h) | 8 minuti, ~4 centesimi |
| download dei modelli (~94 GB) | da 0 a 0,012 $/GB: la prima prova 1,17 $, di cui 1,13 di solo download. Si sceglie la scheda sul costo totale |
| settimane 3-4 (130 foto, 8 voci, 16 clip) | ~4,7 $ con 1,8 $ di prove; 7,32 $ su 10 col rifacimento «umano» |
Ogni noleggio è 🔴: firma di Nicola, tetto scritto, macchina distrutta alla fine. Se il contenitore si riavvia con una macchina accesa: per prima cosa `GET /api/v1/instances/` e si distrugge quello che resta.

### 11. La squadra e la catena
| Passo | Chi | Consegna |
|---|---|---|
| 1. A cosa serve (sezione 1) e scelta del formato | `regista-virale` | scheda del formato + scaletta inquadratura per inquadratura, con il gancio in 3 varianti |
| 2. Testi, voce e didascalia | `content-social` | testi sui secondi della scaletta |
| 3. Il gancio più debole muore | `direttore-creativo` | prima di generare, non dopo |
| 4. Materiale vero, poi le clip, le foto e la voce che mancano | `tecnico-video-ai` | file + `controlla-clip.py` + provini |
| 5. Montaggio | `montatore-video` | reel 1080×1920, suoni, sottotitoli, `controlla-reel.mjs` verde |
| 6. Collaudo tecnico | `qa-designer` | referto (con `controlla-premium.mjs` per la settimana) |
| 7. Consegna e coordinamento | `ai-video` (capo reparto) | pagina da guardare, card, memoria |
| 8. Dopo 14 giorni: atteso contro reale | `regista-virale` | riga nel quaderno; il formato che vince diventa stampo |
Al massimo 3 subagenti per lavoro (lavoro snello): il regista e il collaudatore sono i due che servono sempre.

### 12. Il test che decide (misurare invece di credere)
Tre ganci diversi per lo stesso negozio, alla stessa ora, in giorni diversi. Si confrontano la quota che resta dopo 3 s, gli invii in DM, e i messaggi e gli ordini a 14 giorni. Dieci video così valgono più di tutte le percentuali dei blog. Le soglie di `controlla-reel.mjs` si correggono coi risultati (regola 26: il preventivo e le soglie si fanno con le misure).

### 13. Le trappole già pagate (oltre a quelle di `contenuti-premium`)
- **Si misura il file vero, mai la copia.** Il 4/12 ho misurato le copie leggere della pagina privata (720×1280, audio a 96k) e ho bocciato per risoluzione dei reel che erano a 1080×1920. La ricompressione alza anche il picco di circa 1 dB.
- il controllo della settimana verde mentre il collaudo trovava 1 bloccante e 11 gravi: conta le foto, non guarda se si vedono → serve sempre l'occhio sul provino;
- `ffmpeg` dentro un ciclo `while read` si mangia l'elenco → `-nostdin`;
- la prova d'impaginazione (`--prova`) monta pezzi che sembrano finiti → dopo le foto si rimonta;
- una parola del testo («orari», «fascia», «buone feste») fa uscire un disegno al posto della foto → si cambia la parola;
- la scritta «Foto creata con l'AI» coperta dal riquadro delle storie → si misura in pixel;
- il «revisionali» di Nicola del 4/12 00:10 voleva dire «paragonali ai migliori», non «ricontrolla le regole»: quando Nicola dice che i video «non vanno ancora bene», si fa il confronto coi riferimenti (sezione 6), non un altro collaudo tecnico;
- con Nicola sempre in italiano, anche nei messaggi lunghi (due messaggi in inglese il 4/12 alle 00:10).

### 14. Quando fermarsi e chiedere
- 🔴 spesa su vast.ai oltre il tetto firmato; 🔴 pubblicazione; 🔴 volti o voce di persone vere senza consenso scritto.
- 🟡 cambiare il motore (`rendi.mjs`, `motore.js`) o la moodboard del Montatore: è una modifica alla macchina, vale con la firma di Nicola. La moodboard SDG oggi dice «ritmo lento, nero morbido»: è lo stile vetrina, non quello virale. Per i reel di scoperta serve una variante virale, da decidere con Nicola.
- Se manca il materiale vero per un reel eroe, chiedi le tre riprese **prima** di spendere in clip AI.

### 15. Da non fare mai
Copiare o rimontare video, musica o voci di altri · clonare la voce di una persona vera · persone AI realistiche in un negozio vero senza dirlo · prezzi dei prodotti dentro le immagini · nomi di negozi non confermati · «AI» nei testi per i titolari · video «per le view» senza un negozio vero che incassa e senza la misura a 14 giorni.
