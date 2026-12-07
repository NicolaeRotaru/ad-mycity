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
5. **Con quale materiale, e quanto tempo ci vuole?** Per Nicola «video», se non dice altro, vuol dire immagini vere o realistiche che si muovono, non grafica animata. Il 4/12 ha visto un reel disegnato e ha risposto: «Bellissimo il video, però pensavo che fosse animato… video realistico». Se la strada gratis è la grafica, lo chiedi prima, con una scelta chiusa (materiale, costo, **tempo**) e un fotogramma da guardare. Il tempo sta accanto al prezzo. «Tetto 3 $» non diceva che servivano ore: Nicola ha chiesto sei volte se il video era pronto («pensavo che ci impiegavi 15 minuti al massimo»).
Due regole del messaggio, dai dati del cittadino e del negoziante:
- al cittadino si parla di **comodità concreta**, mai di senso di colpa («salviamo il centro» da solo non sposta la spesa: il divario fra il dire e il fare si chiude solo con la comodità);
- al titolare si parla di **incassi, clienti, tempo**. Mai «AI», «tecnologia», «digitalizzazione» (per SDG il controllo lo ferma).

**Le frasi che fanno scrivere il titolare.** Nicola l'ha chiesto due volte il 5/12, alle 16:48 e alle 19:18: «frasi che la persona abbia davvero voglia di iscriversi… va subito a iscriversi». Chiarezza e verità sono il pavimento, non il traguardo. La prima riunione aveva tolto gli equivoci, ma il copione non faceva venire voglia.
- Il brief della riunione copia la frase di Nicola alla lettera e fissa un'azione: chi guarda scrive subito.
- Ogni frase fa almeno una di tre cose: dà un motivo in cassa, porta una prova concreta, toglie una fatica.
- Il copione si prova su almeno tre titolari diversi (un fornaio, una parrucchiera, un barista), anche immaginari, con due domande: «a quale scriveresti?» e «quale vuole venderti qualcosa?».
- La scaletta che ha preso 4,5 su 5, contro il 3 del copione vecchio:
  - la perdita al primo fotogramma (le luci che si spengono), con la domanda solo scritta;
  - «attività», non «negozio»: bar, saloni e laboratori non si chiamano negozio;
  - il dolore detto asciutto e breve («Arriva il mese vuoto»);
  - un solo punto più alto, l'orgoglio («la serranda la alzi lo stesso!»);
  - la fatica tolta con un dettaglio vero («Mandi le foto: la pagina la scriviamo noi»);
  - un volto che nessun concorrente può copiare («Le consegne le porta Nicola, in bici»);
  - il rischio tolto prima del prezzo («Se non vendi, non paghi»); poi il prezzo onesto, con la parola che limita dove la voce sale e la cifra in fondo;
  - la proprietà («restano tuoi: vedi chi ti compra»);
  - la chiamata con una parola sola e senza impegno («Scrivici una parola sola: ENTRO» e, piccolo, «Scrivere non ti impegna»).
- Fuori: la fretta finta, i numeri inventati, ciò che non è nel registro dei fatti («nessun vincolo»), la parola «AI».
- Una frase vera diventa falsa se la chat dopo non la mantiene: il primo messaggio di risposta non propone abbonamenti.
- Il copione intero, coi perché: `consegne/social/campagne/2027-01-piacenza-accesa/video-sponsorizzato/FRASI-E-VOCE-2.md`.

### 2. Il principio: copiare la forma, mai il contenuto
Un formato non ha padrone: struttura, durata delle inquadrature, tipo di gancio, posizione dei sottotitoli, giro finale. Le riprese, la musica, le voci e i personaggi degli altri sì. Dal 30/4/2026 Instagram toglie dalle raccomandazioni chi ripubblica contenuti non suoi: **mai** un video altrui, nemmeno rimontato.

### 3. Il materiale vero (la leva più forte)
I casi veri di botteghe esplose (le panettiere di Altamura, Pan Pan Bakery con 16 milioni di view, la bakery del Manitoba con 35 milioni) hanno una cosa in comune: **la persona vera e il dietro le quinte**. Il pubblico diffida dell'AI: l'83% ha già sospettato un video di esserlo e il 36% dice che peggiora l'idea del marchio (Animoto 2026, sondaggio di un'azienda del settore).
La scala, dal più forte al più debole:
1. **Ripresa vera del negozio** (telefono, verticale, 5-8 s a ripresa) con la voce vera del titolare, anche con il rumore. Serve il consenso scritto, registrato. Il montaggio di materiale vero c'è già: il «31 · Montatore» di n8n (repo N8N, `montatore/`), che monta i servizi SDG da Drive.
2. **Vocale WhatsApp del titolare** (20-30 s) sopra clip e foto: la voce vera vince su fiducia quando la gente sa che l'altra è sintetica.
3. **Tutto AI** (clip, foto, voce): solo per i video di contorno e quando il vero non c'è. Si dichiara sempre che è ricostruito. Ai cittadini con l'etichetta AI. Nei video per i titolari la parola «AI» non si dice: c'è una riga piccola su ogni fotogramma, «Scene e voce ricostruite» (27 px, crema all'80%, ombra scura stretta, in basso a sinistra a 1218 px dall'alto: dal 7/12 notte, perché a 34 px al centro stava sulle lucine e sulla vetrina accesa; a destra copriva la vetrina del finale). La formula aspetta ancora la firma di Nicola.
**La lista delle tre riprese** che chiediamo a Nicola o al titolare, una volta, per un reel eroe: ① il gesto che fa rumore (il coltello nella crosta, la saracinesca che sale) da vicino, 5 s; ② le mani al lavoro, 8 s; ③ il titolare che dice una frase sola in camera («Questo l'ho fatto stamattina alle 5»), 5 s. Con queste tre il reel ha un gancio vero.

### 4. La forma: le regole che misura il programma
`node creativi/studio-social/controlla-reel.mjs <reel.mp4> [--json] [--piano-sequenza] [--max-inquadratura 8]`. Esce 0 verde, 1 rosso, 2 file che non si apre o strumenti mancanti. Prova: `node --test creativi/studio-social/test/controlla-reel.test.mjs` (45 casi: ogni soglia da tutte e due le parti del confine, ogni opzione, e la **prova d'oro** coi tagli contati a occhio su sei reel veri, in `test/oro/`). Seconda versione del 4/12 pomeriggio, dopo il collaudo che aveva bocciato la prima: misura quello che si vede (fotogrammi decodificati, rotazione, pixel non quadrati), l'apertura su un secondo intero, e i tagli come cambi d'inquadratura (dissolvenze e scorrimenti sì, lampi e scritte che compaiono no).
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
**Cosa non vede** (per non fidarsi troppo del verde): un video piccolo ingrandito a 1080×1920, un orizzontale con le bande nere dentro un verticale, una dissolvenza più lunga di un secondo (il reel sembra più lento: rosso in più, mai verde in più). Una panoramica a frusta verso un'inquadratura nuova conta come un cambio. Il terzo collaudo (4/12 sera) ha trovato quattro buchi su gancio e ritmo, da guardare a occhio finché Nicola non sceglie come chiuderli (`controlla-reel.mjs`, righe 61-70):
- verso il verde: un riquadro col titolo con la camera che trema di 2-3 px, o uno zoom dell'1-3%, conta come taglio; anche un numero grande che compare su una scheda a tinta unita;
- verso il rosso: schede di colori diversi con un titolo o un logo perdono i tagli (0 trovati su 5); bande o cornici fisse con scritte fanno sparire gli stacchi (0 su 42).

### 5. La forma: le regole che guarda l'occhio
1. **Il primo fotogramma è già l'azione o il risultato** (la mollica che si strappa, il fumo, il gesto), mai un logo, un titolo o un «ciao». Il gancio scritto (2 righe al massimo) sta a schermo nei primi 3 s.
2. **I sei ganci**, da provare a turno: domanda diretta («Sai perché alle 5 qui è già acceso?») · il risultato subito · la frase controcorrente («Non comprate il pane il lunedì») · numero e ora («Sono le 4:10») · il mistero che si chiude alla fine · il volto che parla subito.
3. **Sottotitoli** bruciati, 3-6 parole per riga, una parola accesa a colore, dentro la zona sicura: x 120-960, y 270-1344 su 1080×1920. Il generatore lascia libero il 30% in basso; le guide arrivano a 1500, ma è una stima: si tiene la più prudente (stima delle guide, non c'è un numero ufficiale). Il video si capisce in muto.
4. **Un elemento vero del negozio entro i primi 5 s**, quando c'è (foto, clip o voce).
5. **Niente mani, volti o scritte generate dall'AI in primo piano.** Prezzi, insegne e nomi sono testo del montaggio, mai dentro l'immagine.
6. **Un'idea sola e un'azione sola** alla fine; il finale si riaggancia al primo fotogramma.
7. **Logo piccolo, mai nei primi 3 s** come cosa principale: un video che si apre col marchio sembra pubblicità (opinione di mestiere, da provare).
8. **Nei reel con la voce, solo clip e foto vere o realistiche**: un disegno o una schermata in mezzo «rompe l'illusione» (Gemini sui reel del 3/12).
9. **Copertina**: il prodotto o un volto vero al centro, 5 parole al massimo, dentro il riquadro 4:5 della griglia.
10. **3-5 hashtag**, uno locale (#piacenza); il luogo Piacenza su TikTok («Nelle vicinanze»); etichetta AI accesa quando serve.
11. **Parola e immagine insieme.** A Nicola piace il montaggio in cui la parola chiave e l'immagine arrivano nello stesso istante (4/12: «Bellissimo il video»). Le luci della via si spengono proprio su «spengono», ognuna col suo «clac». Scritte di almeno 52 px su 1920, fascia scura morbida dietro le scritte sulle clip chiare, taglio netto alla fine per ricominciare. Si tiene questo mestiere e si cambia solo il materiale.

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
- **Per i reel eroe**: il Wan 2.2 grande (A14B), misurato il 5/12 (costi in §10). Le impostazioni vengono dai modelli ufficiali:
  - due passate, prima il modello ad alto rumore, poi quello a basso rumore;
  - veloce: lightx2v, 4 passi, CFG 1, shift 5, cambio al passo 2;
  - pieno: 20 passi, CFG 4, shift 8, cambio al passo 10;
  - la lunghezza è sempre 4n+1 fotogrammi; i modelli pesano circa 35,4 GB (codice: `creativi/generatore/lib/comfy.mjs`, `IMPOSTAZIONI`).
- **Clip vere** (riprese col telefono o d'archivio): ogni clip si guarda per intero e si usa solo il tratto pulito. A 32 fotogrammi al secondo non si rallenta sotto 0,75: la clip quasi ferma si spinge piano con uno zoom lento. Per spegnere le luci dentro una clip vera si lavora per zone sfumate, non lampadina per lampadina.
- **Rete**: dal contenitore dell'AD huggingface.co e api.github.com sono bloccati; funzionano raw.githubusercontent.com e `git ls-remote`. La licenza di un modello si legge dalla scheda o da un'altra fonte. Il contenitore non arriva agli indirizzi delle schede: ci arriva solo n8n.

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
- Il suono parte **sul taglio**, la frase 0,3 s dopo; con la voce parlata la musica sta 10 dB sotto la voce, così si sentono i respiri (`MONTAGGIO.md` della campagna «Piacenza resta accesa»; qui prima c'era scritto 6-8 dB).
- `reel-senza-musica.mp4` accanto al reel, per mettere un audio di tendenza dall'app. Mai brani famosi nel file.

### 9. La voce
**Lo standard, firmato da Nicola il 5/12/2026 alle 07:41:** «La voce umana nuova è bellissima. Continua, cioè tienila così. Adesso si vede che è umana, non si sente più la parte robotica.» La ricetta ha quattro passi:
1. Il testo si scrive come si parla, con «Allora», «Però», «Ecco», e virgole dove si respira (esempio: `prove-voce/testo-parlato.txt` della campagna «Piacenza resta accesa»).
2. Lo legge **tutto d'un fiato, in una presa sola**, ElevenLabs v3 con la voce femminile A (`EXAVITQu4vr4xnSDxMaL`). Mai una frase alla volta.
3. Poi `parlato.py` toglie le frasi in più **solo lungo le pause**, accorcia le pause a circa 0,3 s e tiene i respiri. Dà squillo (+2 dB a 3 kHz), una stanza leggera (−24 dB), niente compressore, e pause diverse frase per frase. La rifinitura di prima «scaldava» il timbro e toglieva 1,6 dB di presenza: una delle cause della voce piatta del 5/12. Non accelera niente e non taglia dentro le parole.
4. Il montaggio aggancia le inquadrature all'inizio delle frasi (`battute.json`).

**L'arco della voce.** Nicola, 5/12 alle 19:18: «sembra che è anestetizzata… alternare la velocità, il tono… più energica, che voglia davvero coinvolgere la persona». Il «tienila così» delle 07:41 voleva dire «umana». Umana è il pavimento, non il traguardo. Il direttore della voce ha misurato la presa in uso:
- velocità quasi fissa: le 10 frasi lunghe stavano tutte fra 5 e 6,75 sillabe al secondo;
- tono a dondolo: su e giù 12 volte su 15, senza crescere mai;
- in 34 secondi spiccava una parola sola, ENTRO;
- nella seconda metà il tono calava di 1,4 semitoni, proprio su prezzo e chiamata.
Il rimedio è pronto ma nessuno l'ha ancora ascoltato. Nel testo per ElevenLabs v3 si scrive la regia: indicazioni fra parentesi quadre ([entusiasta], [sicura]), tre parole in maiuscolo dove battere, due pause coi puntini. Le prese si confrontano con stability 0 e 0,5. Si scarta la presa che legge le parentesi o sbaglia MyCity ed ENTRO. Nicola sceglie con due domande: «a quale scriveresti?» e «quale vuole venderti qualcosa?».

**Il copione si misura prima di firmarlo.** È andato oltre i 30 secondi due volte: 34,1 s il 4/12, circa 32,6 s il 5/12. Il conto: sillabe ÷ 5,42 (la velocità della voce standard), più le pause, più 0,9 s di coda; deve stare sotto i 30 s. Vuol dire circa 75 parole per un reel da 30 s, meno con pause lunghe. Dal 6/12 lo misura `node cervello/durata-copione.mjs <copione.json>`, che conta anche le pause dentro le frasi e 0,4 s per scena: sopra 29,5 s i programmi che pagano la voce non partono (il copione del 5/12 sera: 33,56 s, rosso). L'unica uscita è una deroga di Nicola con i secondi scritti in cifre. Se sfora c'è un piano B gratuito: una frase nel campo `via` del copione resta solo scritta. `parlato.py` la toglie dalla voce e `monta.mjs` salta l'inquadratura da solo.

**Le voci di serie di ElevenLabs si ritirano il 31/12/2026**, compresa la A. Per i video di gennaio la sostituta indicata è Talia: va ascoltata prima.

**Dal 6/12 sera la voce si fa con Gemini**: come si fa, quanto si può fare al giorno e le trappole stanno nella sezione 13-bis.

La ricetta intera e i comandi: `consegne/social/campagne/2027-01-piacenza-accesa/video-sponsorizzato/prove-voce/LEGGIMI.md`. Prima della pubblicità va controllata la licenza per l'uso commerciale.
Dal più forte al più debole: voce vera del titolare (col consenso) → **questo standard** → Qwen3-TTS «disegnata» a parole, **letta di fila** in tre prese, la più fedele scelta con Whisper, tagliata nei silenzi (`vast-genera.mjs --voce-motore qwen3`) → mai Kokoro frase per frase.
Nicola, 3/12 sera: «adesso è molto robotica non è "umana"». Kokoro letta frase per frase prendeva 3-5 su 10 (due giudizi diversi). Qwen3 da sola sale a 8,5, ma **dentro il video resta a 4 su 10**: la voce non è l'unico difetto, pesano anche il ritmo e le immagini. A fedeltà quasi uguale vince la presa più corta. La voce «col tono del reel» parla troppo lenta: 42 s contro 28,6 sul 19.
Si giudica con il modello più forte e scambiando l'ordine delle due voci. Mai nomi di luoghi non piacentini: «il Liston» è veneto.

### 10. I costi e i tempi misurati (vast.ai, 3-4/12/2026)
| Cosa | Misura |
|---|---|
| foto Qwen-Image + Lightning 8 passi (RTX 6000 Ada / L40S) | 44-60 s, ~1,4 centesimi a foto, download compreso |
| clip Wan 2.2 TI2V-5B, 81 fotogrammi (3,4 s), 30 passi | ~187 s a clip |
| voce Qwen3-TTS, 4 reel (RTX PRO 4000 / 3090, 0,27 $/h) | 8 minuti, ~4 centesimi |
| download dei modelli (~94 GB) | da 0 a 0,012 $/GB: la prima prova 1,17 $, di cui 1,13 di solo download. Si sceglie la scheda sul costo totale |
| settimane 3-4 (130 foto, 8 voci, 16 clip) | ~4,7 $ con 1,8 $ di prove; 7,32 $ su 10 col rifacimento «umano» |
| clip Wan 2.2 A14B, il giro riuscito del 5/12 (settimo tentativo) | 1,32 $; con i sei tentativi falliti 2,80 $ letti dal credito. Fa fede il credito: la somma delle voci faceva 2,72 $ |
| tempi ufficiali A14B (4090D, 640×640, 81 fotogrammi) | 513-536 s pieno, 71-108 s veloce |
Ogni noleggio è 🔴: firma di Nicola, tetto scritto, macchina distrutta alla fine. Se il contenitore si riavvia con una macchina accesa: per prima cosa `GET /api/v1/instances/` e si distrugge quello che resta.
Dopo ogni noleggio si dice a Nicola quanto è costato e il totale della sessione letto dal credito, senza aspettare la domanda: il 4 e il 5/12 ha dovuto chiederlo due volte. I preventivi della ricerca (2,40-2,55 $ a reel) e del generatore (0,89-1,39 $) restano stime: la misura vera è nella tabella.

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
- con Nicola sempre in italiano, anche nei messaggi lunghi e anche dopo un riassunto in inglese: due messaggi in inglese il 4/12 alle 00:10, e il 5/12 ha dovuto scrivere «Parla in italiano»;
- il punteggio di scena di ffmpeg (`select='gte(scene,…)'`) non conta i tagli: perde le dissolvenze, conta i lampi e le scritte → i tagli li conta `controlla-reel.mjs`;
- il volume non si giudica con la voce finta: un tono sinusoidale dà un picco falso (+1,1 dBTP il 5/12) → si rimisura con la voce vera;
- i fermi immagine (una clip più corta della sua inquadratura) li trovava l'occhio, non il controllo → in prova si fotografa anche la fine di ogni inquadratura (`p-NN-fine.png`);
- la riga di onestà si disegna per ultima, sopra ogni altro livello, e si controlla in pixel;
- `split=0` fa uscire ffmpeg con codice 222; i tempi vanno sulla griglia dei fotogrammi (1/30 s);
- il giudice automatico tarato sulle clip AI ha promosso 1 sola clip vera su 8 → sulle clip vere decide l'occhio;
- le prove con un rumore casuale danno rossi a caso → sinusoide tarata, o rumore col seme fisso;
- l'ora nel frontmatter si legge (`TZ=Europe/Rome date`), non si stima: il 5/12 ne ho scritte almeno sei più avanti di quella vera → `node cervello/ora-non-futura.mjs` le trova.

### 13-bis. Le lezioni della sera del 6/12 (reel di lancio, versioni 6 e 7)
Nicola aveva chiesto quattro cose: una voce più veloce e convincente, emozioni forti, un gancio, e un modo per far guardare il video fino in fondo. Il giudice indipendente è passato da 3,5 a 4 su 5. I file sono nella campagna «Piacenza resta accesa», sezione «Versione 7» di `MONTAGGIO.md`.

**La storia che tiene fino in fondo (il ciclo aperto).**
- Il gancio apre una domanda e la chiude solo alla fine. Inizio: «Il sei gennaio queste luci si spengono. Tutte… tranne una.» Fine, sulla stessa via: «Quella accesa? Sei tu.» Un gancio vale quanto la sua chiusura.
- La scritta non arriva mai prima della voce, se no brucia la sorpresa. Trappola pagata: in `montaggio.html` un `testo()` con `fisso:true` ignorava `sottoDa`, e «Sei tu.» usciva 0,94 s prima della voce.
- A metà non si dà la risposta: la vetrina accesa si spiega solo nella chiusura.
- L'ultima parola deve scendere di tono. Un «Sei tu» che sale in fondo suona come una domanda. Si misura con `prove-voce/tono-traccia.py`.
- Un secondo di silenzio vero, con la musica giù e una scritta sola («Arriva il mese vuoto.»), ferma il pollice più di una frase detta. Lo mette `prove-voce/silenzio.py`, perché `parlato.py` non allunga mai le pause.
- Un rilancio a metà riaccende chi stava per scorrere: «Quanto costa?» e poi «0 € per entrare».
- La promessa si fa vedere invece di dirla: una notifica «Nuovo ordine · MyCity · adesso» sulla serranda chiusa. Mai un orario finto: «21:40» sopra una clip col sole basso è una bugia che si vede.

**La voce con Gemini (la strada che funziona dal 6/12; le voci di ElevenLabs si ritirano il 31/12).**
- Modello `gemini-3.8-flash-tts`, porta `prove-voce/voce-gemini.mjs`, lanciata con `NODE_USE_ENV_PROXY=1`. Il proxy mette la chiave da solo.
- **Il piano gratuito dà 10 voci al giorno.** Il 6/12 sono finite in una sera di prove; tornano verso le 09:00 di Piacenza. Si contano prima di cominciare. Dall'AI Gateway di Vercel lo stesso modello chiede credito, e il credito è a zero (risposta 402).
- **Sulafat** (donna, la voce che Nicola ha lodato) a volte legge ad alta voce le note di regia: si taglia la testa della presa. **Achird** (uomo) e **Puck** non le leggono; Puck però ha una dizione scadente.
- `systemInstruction` non è accettato (errore 400 «Developer instruction is not enabled»). La regia va nel testo, sotto le intestazioni «### NOTE DI REGIA (da non leggere)» e «#### TRASCRIZIONE (leggi solo questo)». Gli stili sono un elenco chiuso: spot, vivace, emozione, svelta, finale.
- «Più veloce» si dimostra in sillabe al secondo contro la voce approvata, mai a orecchio. Il 6/12 la voce approvata del 5/12 faceva 5,37 sillabe al secondo: Sulafat 5,45, quasi uguale, e Achird 6,07, cioè il 13% in più. Se una voce non è più veloce, si dice.
- Quando restano due voci buone si mandano a Nicola tutte e due, col compromesso scritto in numeri, e la raccomandazione del giudice.

**La chiave di Google (segreti di rete).**
- Va nell'intestazione `x-goog-api-key`. Con `Authorization: Bearer` Google risponde 401.
- La mette Nicola da claude.ai/code → l'ambiente → Modifica → Segreti di rete. Il modulo `request_credential` non sa scegliere un'intestazione diversa e non corregge una riga già salvata. L'app del telefono non mostra i segreti di rete.
- La chiave non si chiede mai in chat e non la scrivo mai io: solo il modulo sicuro o le impostazioni. Nicola il 6/12 ha offerto di darmi le chiavi: si rifiuta con gentilezza e si indica la strada.

**Tagliare una presa di Gemini in frasi.**
- La divisione automatica di `parlato.py` sbaglia sulle prese di Gemini. Il rimedio è il campo `"confini"` nel copione: una coppia [inizio, fine] in secondi per ogni frase.
- I confini si trovano in due passi. Primo `prove-voce/blocchi.py presa.wav blocchi.json --taglia` (silenzi a −33 dB, buchi sotto 0,25 s uniti). Poi `prove-voce/trascrivi-gemini.mjs blocco-*.mp3`, un blocco alla volta, una chiamata ogni 4,5 s. I tempi dentro una trascrizione lunga di Gemini non sono affidabili.
- Dove la voce deve respirare si spezza la frase nel copione: stesso testo, due frasi.

**Cucire un pezzo preso da un'altra presa.**
- Si allineano tre cose: il volume (LUFS), il tono (Hz) e gli acuti sopra 4 kHz. Il 6/12 il finale cucito era più brillante di 1 dB sopra 4 kHz e la cucitura si sentiva. Il rimedio: `highshelf=f=4000:g=-6` sul pezzo cucito.

**Il volume dopo la compressione.**
- Il picco vero sale dopo l'AAC: −0,5 e −0,7 dBTP col limitatore a −1. Ora `monta.mjs` rimisura il file finito e, sopra −1,2 dBTP, riabbassa solo l'audio e copia il video così com'è.

**Il montaggio.**
- Due montaggi insieme si pestano i piedi sulla cartella `_tmp-vero-parlato`: si lanciano in fila, uno dopo l'altro.
- Uno zoom lento verso un punto (`vicino` in `monta.mjs`) trasforma il ritorno sulla stessa via in una scena nuova. Se il soggetto deve scivolare verso il centro, si ancora lo zoom al bordo, non al soggetto.
- Se un'inquadratura chiede più clip di quella che c'è, l'ultimo fotogramma resta fermo: si abbassa l'inizio (`ss`) o la velocità.

**Il giudice.**
- Chi monta non giudica. Un `direttore-creativo` indipendente ascolta il video tramite Gemini (`gemini-3.5-flash-lite`, una chiamata ogni 5 s) e misura il tono. Il brief da riusare è `brief-giudice-modello.md` nella cartella del video sponsorizzato.
- Il modello Lite non è costante da una chiamata all'altra: al suo giudizio si crede solo dove le misure (tono, sillabe al secondo, LUFS) dicono la stessa cosa.

**La terza analisi (6/12 notte, voce Achird scelta da Nicola).**
- **Si chiede sempre «è completo?»** con un titolare simulato e le sue domande: parla a me? il problema? cosa mi dà? quanta fatica? quanto costa? cosa faccio e poi? perché adesso? cos'è? chi c'è dietro? Il 6/12 mancava solo «cos'è MyCity»: un titolare simulato ha risposto «un'app, un sito o una startup?». Si risolve con una scritta, senza secondi in più: «ti ordinano online», «MyCity · Piacenza».
- **Il cartello che chiede l'azione vuole più secondi di tutto il resto**: a video muto è l'unico punto in cui si vede cosa fare. Dopo l'ultima parola restano almeno 2,3 s.
- **Una parola debole si misura contro la musica, non solo contro la parola prima.** Il «tu» di «Sei tu» stava 1 dB sopra il fondo e un «clac» gli cadeva sull'attacco. Il rimedio: musica giù fino alla fine della frase, la parola +6 dB, il clac nel silenzio prima.
- **Achird mette la forza all'inizio della frase e lascia cadere la parola chiave in fondo** («gratis», «TUOI», «tu»). Nella regia si scrive dove va il peso: «il peso sulla parola in fondo».
- **La promessa più forte non va detta di corsa**: «Se non vendi, non paghi» era la frase più veloce del video (7,3 sillabe al secondo), con 0,11 s prima della frase dopo. Tre trascrizioni su tre le fondevano in una.
- **I ritocchi a mano sulla voce** li fa `prove-voce/ritocca-voce.py`, dal campo `ritocchi` del copione: togliere un buco dentro una frase, allungare una pausa, alzare o abbassare una parola, segnare dove inizia una parola. Non scrive mai sopra la voce di partenza e rifiuta un taglio dove c'è voce.
- **Le misure frase per frase prima del giudizio** (velocità, tono in fondo, volume, pausa prima): il giudice le usa per credere o no a quello che sente Gemini Lite. La tabella del 6/12 sta in `giudizi-2026-12-06/misure-frasi-8.md`.

**La conversazione fluida (6/12 notte, Nicola: «sbalza da un picco all'altro»).**
- **«Emozioni forti» non vuol dire salti.** Le note di regia «pause diverse fra loro», «si accende di colpo», «maiuscole battute» davano frasi da −30 a −23 dB, parole gridate 10 dB sopra la frase, salti di tono di 7,5 semitoni. L'orecchio lo sente come un video che sobbalza. L'emozione si fa col contenuto e col rallentare, non col volume.
- **Una presa intera, un tono solo.** Cucire prese corte registrate con stili diversi aggiunge salti invece di toglierli. Si rifà tutto il testo con lo stile `conversazione` e si sceglie la presa con le misure.
- **Prima di consegnare si misura quanto sbalza**: `prove-voce/analizza-fluida.py`. Soglie: deviazione del livello delle frasi ≤ 1,2 dB, salto di tono fra frasi vicine ≤ 4 semitoni, pause fra 0,2 e 0,4 s.
- **Il livello si pareggia frase per frase** (`ritocca-voce.py`, `uniforma`): il guadagno cambia solo nelle pause, mai dentro una parola. Le parole gridate le schiaccia un compressore dolce (`comprimi`, 4 dB sopra il livello, rapporto 2,5). Il tono invece non si aggiusta a macchina: abbassarlo dopo fa la voce metallica.
- **Anche la musica può sbalzare**: risalire di 10 dB in 0,05 s, proprio sulla frase dopo, è un salto. Va fatta risalire in 0,3-0,4 s.

**L'analisi della versione 9 (7/12 notte, Nicola: «analizza il video e capisci da solo cosa non va bene»).** Le prove e le misure sono in `MONTAGGIO.md`, § «Versione 10».
- **Il prezzo va detto insieme al motivo e al confine.** Il numero da solo, grande, fa scappare. «Il 10% anche dei clienti di sempre», seguito da «i clienti restano tuoi», fa arrabbiare 4 titolari simulati su 4. Il confine dev'essere vero: si controlla sul registro prima di scriverlo. Per esempio «ci paghi la consegna» è falso, perché il 10% copre tutto il servizio.
- **Le clip a 32 fotogrammi al secondo vanno a velocità 0,9375 (30/32)**, non a 0,8-0,9: così ogni fotogramma della clip diventa un fotogramma del video. Con 0,9 ogni 7 fotogrammi uno si ripete, e si vede come uno scatto.
- **Quando l'azione è il senso della frase, ci vuole un'inquadratura sola.** Per esempio la serranda che sale sotto «la alzi lo stesso». Un taglio dentro la stessa clip la fa saltare in avanti: le mani alzate nel vuoto sono un'assurdità da AI.
- **Ogni scena deve dire la stessa cosa della voce, anche di sera o di giorno.** «Anche a negozio chiuso» sopra un uomo alla serranda, di giorno, dice «aperto». Le clip con luce diversa si portano verso lo stesso crepuscolo (`sera` in `monta.mjs`). Una clip che è l'immagine del finale (la vetrina accesa nella via buia) non si usa a metà video: si sfoca e si scurisce, o si cambia.
- **A metà video non ci sono diapositive.** Il fondo pieno a righe sembra una slide. Un velo al 50% sopra la scena, invece, la lascia vedere.
- **Uno sfondo da un solo mestiere esclude tutti gli altri.** Se ci sono solo pane e forni, chi ha una merceria smette di guardare a 8 s. Nelle schede vanno tre mestieri diversi, disegnati e non fotografati.
- **Il gancio è la domanda, non la data.** «Hai un'attività a Piacenza?» è la scritta più grande. La via accesa resta in vista almeno 1 s prima che si spenga qualcosa, e la luce si spegne quando la voce lo dice.
- **Va a capo a mano** (`|` in `testo()`): «queste luci / si spengono», mai «queste luci si / spengono». E una parola da sola su una riga non resta mai visibile prima della sua frase: «la» e poi «la alzi» si legge «la la».
- **L'etichetta d'onestà va piccola, in un angolo, con un'ombra stretta.** Al centro per 29 s, 4 titolari su 4 la citano come la prova che è tutto finto.
- **Una parola che ha due sensi, a video muto, si mette fra virgolette.** «Scrivici ENTRO» si legge «entro quando?»: si scrive «Scrivici la parola “ENTRO”».

- **Il freno della voce va provato la sera prima, non alle 9 (7/12 mattina).** I copioni 8 e 8-B della notte non erano mai passati da `node cervello/durata-copione.mjs <copione> --testo "$(cat <testo>)"`: alle 9 il freno li ha fermati tutti e due, per la durata stimata (31,5 e 33,1 s, tetto 29,5) e per un «!» nel copione che nel testo era un punto. La stima è tarata su ElevenLabs: con Achird la voce vera delle stesse 17 frasi dura 27,72 s contro 31,52 stimati, circa il 12% in meno. Ma il freno si sblocca solo con `deroga_durata`, cioè una frase di Nicola con i secondi scritti in cifre: nessuno la scrive al posto suo. Quindi: ogni copione nuovo passa dal freno appena scritto, e se è rosso la richiesta di deroga va a Nicola la sera, insieme alle altre domande.

### 14. Quando fermarsi e chiedere
- 🔴 spesa su vast.ai oltre il tetto firmato; 🔴 pubblicazione; 🔴 volti o voce di persone vere senza consenso scritto.
- 🟡 cambiare il motore (`rendi.mjs`, `motore.js`) o la moodboard del Montatore: è una modifica alla macchina, vale con la firma di Nicola. La moodboard SDG oggi dice «ritmo lento, nero morbido»: è lo stile vetrina, non quello virale. Per i reel di scoperta serve una variante virale, da decidere con Nicola.
- Se manca il materiale vero per un reel eroe, chiedi le tre riprese **prima** di spendere in clip AI.
- **Una prova pagata corta, presto.** Le parti che girano sulla scheda si provano con una prova corta prima del lancio lungo (`genera.mjs prepara … --prova-corta`, 0,62-0,73 $: la taglia è da decidere con Nicola): avvio di ComfyUI, ogni file di modello aperto una volta, una foto e una clip. Il 5/12 i primi sei tentativi si sono fermati ognuno su un guasto nuovo, che il ComfyUI finto non poteva vedere: la porta, il registro, il compilatore C, la memoria della 5090, il ModelPatcher, il file `rife426.pth`. Sono costati circa 1,48 $ prima di quello riuscito. Dal 6/12 lo impone `lancia.mjs`: niente lancio lungo senza una prova corta riuscita dello stesso lavoro nelle ultime 48 ore.
- **Dopo un tentativo fallito ci si ferma:** una firma di Nicola per tentativo, sempre dentro il tetto totale. `lancia.mjs --firma` la registra e la consuma; ogni noleggio va in `creativi/generatore/registro-spese.jsonl`; ogni ricarica del credito ferma i lanci finché Nicola non firma di nuovo (`--nuova-sessione`). Il conto: `lancia.mjs --spese`.
- **Quando un credito finisce**, prima si cerca la strada gratuita, e intanto si prepara tutto il lavoro che non costa, pronto a partire.
- **Prima di un lavoro lungo** si dice quanto dura in ore, e a ogni tappa si manda un messaggio breve.

### 15. Da non fare mai
Copiare o rimontare video, musica o voci di altri · clonare la voce di una persona vera · persone AI realistiche in un negozio vero senza dirlo · prezzi dei prodotti dentro le immagini · nomi di negozi non confermati · «AI» nei testi per i titolari · video «per le view» senza un negozio vero che incassa e senza la misura a 14 giorni.
