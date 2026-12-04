---
tipo: leggimi
data: 2026-12-02 20:15
autore: AD digitale
---

# Studio social: reel, caroselli, post e storie di MyCity e SDG

## In parole semplici
Questa cartella trasforma il calendario dei social in file pronti da pubblicare.
Ogni contenuto è una pagina disegnata nei colori del marchio. Un programma la fotografa 30 volte al secondo e la monta in video, con una musica scritta da programma.
Esempio: il reel di MyCity del 3 dicembre si apre con una saracinesca che si alza. Ogni cambio di scena è una saracinesca che sale, l'idea del «Turno». I reel di SDG cambiano scena con una barra lime.

> **Lo standard Premium.** Il 2/12/2026 Nicola ha detto: «l'impegno che hai messo adesso dovrai tenerlo come standard, che sarà la versione premium». Il livello delle prime due settimane di MyCity e SDG è il minimo per il Premium (fatto `social.standard-premium`).
> La ricetta passo per passo è la skill `contenuti-premium`. Il controllo `controlla-premium.mjs` diventa rosso se una settimana non è Premium, e `pacchetto.sh` non fa il pacchetto finché non è verde.

## Cosa cambia per te
- Un comando fa una settimana intera di contenuti. Per esempio la prima settimana dei due marchi (56 pezzi) si fa in circa 20 minuti.
- Senza chiave delle foto gli sfondi sono disegni animati. Con la chiave dell'AI Gateway diventano foto realistiche, con la scritta «Foto creata con l'AI».
- I reel che parlano di Pane Quotidiano o dei suoi prodotti mostrano le pagine vere del sito, fotografate dal vivo.

## Cosa devi fare
Niente. Questa cartella non pubblica niente: esce solo quello che approvi.

## Cosa non ho verificato
- La musica non l'ho ascoltata: da qui non sento l'audio. Ho controllato solo il volume (−14 LUFS, la norma di Instagram).
- Le foto realistiche le fa il credito gratuito dell'AI Gateway (5 $ al mese): FLUX.2 klein per quasi tutte, circa 1,7 centesimi l'una, e FLUX.2 pro per la prima foto dei reel e la copertina dei caroselli. La prima settimana (62 foto) è costata circa 1,5 $.
- Le scene che spiegano (pagine vere del sito, orologio delle fasce, chat di DIAGNOSI, prezzi, calendario) restano disegnate anche quando c'è la foto: la foto va alle scene d'atmosfera.
- Fuori dai contenitori cloud non l'ho provato: servono Playwright col suo Chromium, ffmpeg e Python con numpy.

---

## Dettagli tecnici

**I comandi** (da questa cartella; nei contenitori cloud `PLAYWRIGHT_PATH=/opt/node22/lib/node_modules/playwright`):
```bash
npm install                                   # caratteri dei marchi e AI SDK, una volta
node schermate.mjs                            # pagine vere di MyCity → assets/schermate/
NODE_USE_ENV_PROXY=1 AI_GATEWAY_API_KEY=proxy-injected node genera-foto.mjs --calendario ../../consegne/social/mycity/calendario-30-giorni.json --da 2026-12-03 --a 2026-12-09 --max 40
node rendi.mjs --calendario ../../consegne/social/mycity/calendario-30-giorni.json --da 2026-12-03 --a 2026-12-09 --paralleli 3
node controlla-premium.mjs --calendario ../../consegne/social/mycity/calendario-30-giorni.json --da 2026-12-03 --a 2026-12-09   # verde o rosso
node rendi.mjs ... --prova                    # 3 fotogrammi per voce, per guardare l'impaginazione in pochi secondi
python3 provino.py provino.jpg output/mycity/*/*/prova-1.jpg --col 6   # tutte le prove in un'immagine
```

**Cosa esce** in `output/<marchio>/<giorno>/<id>/` (ignorata da git: sono video pesanti):
reel → `reel.mp4`, `reel-senza-musica.mp4`, `copertina.jpg` · storia → `storia.mp4` (6 s), `storia.jpg` ·
carosello → `slide-01.png`… (1080×1350) · post → `post.png` · sempre `testi.md` (didascalia, TikTok, hashtag,
primo commento, adesivo da mettere a mano, cose da confermare).

**I file.**
| File | Cosa fa |
|---|---|
| `stage.html` | il palco 1080×1920: carica i caratteri (Fraunces, Inter, Bricolage Grotesque, JetBrains Mono) e i tre script |
| `motore.js` | da una voce del calendario costruisce le scene e le anima: `window.prepara(voce, opts)` e `window.render(t)` |
| `illustrazioni-mycity.js` | 17 scene disegnate in SVG (saracinesca, portici, nebbia, pane, barattoli, caffè, bici, Natale, regali, tavola, orologio con le fasce, mappa, brindisi…), scelte dal testo della scena e poi dalla descrizione della foto |
| `grafiche-sdg.js` | 13 grafiche (scheda di un'attività, ricerca «vicino a me», DM con DIAGNOSI, calendario delle feste, foto a fuoco, recensioni, prezzi veri dei tre abbonamenti, griglia del profilo…) |
| `rendi.mjs` | Playwright fotografa i fotogrammi, ffmpeg monta (H.264, 30 fps, AAC −14 LUFS) |
| `musica.py` | musica originale per umore: caldo, natalizio, energico, calmo, ironico; un fruscio a ogni taglio |
| `schermate.mjs` | fotografa home, elenco negozi, Pane Quotidiano e i suoi quattro prodotti; se la pagina mostra un errore riprova, poi la salta |
| `genera-foto.mjs` | foto realistiche dalle descrizioni `foto_ai` (AI Gateway, credenziale sull'host `ai-gateway.vercel.sh` messa dal proxy); le scrive alla misura giusta in `foto-ai/` con `registro.json` |
| `genera-voce.mjs` | voce narrante in italiano (ElevenLabs v3) per i reel con `voce` nelle scene: una frase per scena in `voci/<reel>/`; col credito gratuito 5 frasi al minuto, quindi una ogni 13 secondi |
| `genera-musica.mjs` | musica vera e originale (ElevenLabs Music) in `musica-vera/<umore>.mp3`: un brano da 75 s (circa 0,19 $) serve molti reel, ognuno ne prende un tratto |
| `vast-genera.mjs` | **dal 3/12/2026 la strada per foto, voci e clip** («Tutto su vast.ai», Nicola). Legge i calendari, noleggia una scheda su vast.ai, ci fa girare `vast/lavoro.py` (Qwen-Image con l'acceleratore Lightning a 8 passi, Kokoro, Wan 2.2 TI2V-5B: tutti Apache 2.0 e senza login, licenza riletta da Hugging Face a ogni giro; FLUX.1 schnell è scartato perché chiede login), scarica man mano e distrugge la macchina. Scrive le stesse uscite di `genera-foto.mjs` e `genera-voce.mjs`, più `video-ai/<id>/`. Vedi «Su vast.ai» qui sotto |
| `genera-video.mjs` | video veri: ogni foto di un reel eroe diventa una clip da 5 s col movimento di `video_ai`, scomposta in fotogrammi in `video-ai/<id>/`; Vercel li fa partire solo con almeno 10 $ caricati |
| `suoni.py` | **(4/12/2026)** gli effetti sonori dei reel, scritti da programma come la musica (nessun suono di altri): campanella, campanello, notifica, carta, pane, brodo, saracinesca (su e giù), clacson, strappo, posate, brindisi, grattugia, passi sulla neve, pop, fruscio dei tagli, aria della stanza. Nel calendario una scena parlata prende `"suono": "<nome>"` (e se serve `suono_vol`, `suono_t`). `rendi.mjs` li rifà da solo se la cartella `suoni/` manca |
| `controlla-clip.py` | **(4/12/2026, dopo «il muro che si sposta, cose che appaiono dal nulla» di Nicola)** cerca nelle clip AI le cose senza senso, gratis e in locale (OpenCV: `pip install opencv-python-headless`). Misura il movimento fra un fotogramma e l'altro e segna quello che il movimento non spiega: oggetti che compaiono, pareti che si deformano, mani che si sciolgono. `python3 controlla-clip.py video-ai/<id> … --macchie cartella` dà i secondi sospetti e il fotogramma peggiore con la zona in rosso. Il 4/12 ha trovato le arance che si moltiplicano (19), il regalo che cambia carta (23) e il vetro della porta che diventa vetrina (23) |
| `google-ai.mjs` | **(4/12/2026, richiesta di Nicola)** le tre funzioni di Google con la sua chiave Gemini: `prova` (chi risponde), `voce` (Gemini TTS, letta di fila con la regia scritta e tagliata nelle pause), `video` (Veo) e `musica` (Lyria). Video e musica sono a pagamento e partono solo con `--via`. Serve la chiave nell'intestazione `x-goog-api-key` (la aggiunge Nicola nelle impostazioni dell'ambiente): con l'intestazione `Authorization` passa solo l'ingresso compatibile OpenAI, che l'audio non lo restituisce |
| **fermo dal 3/12/2026: i video si fanno solo su vast.ai (decisione di Nicola).** `controlla-premium.mjs` | il controllo dello standard Premium: dato calendario, date e uscite, diventa rosso se mancano foto, reel eroe con voce, storie, file, volume giusto, etichetta AI o collaudo; c'è anche un segnaposto rimasto o «AI» nei testi di SDG. Prova: `node --test test/controlla-premium.test.mjs` |
| `pacchetto.sh` | prima fa girare `controlla-premium.mjs` (se è rosso si ferma), poi il pacchetto leggero da pubblicare (1080×1920, H.264 CRF 24, slide in JPEG) in `output/pacchetto/` |
| `galleria.mjs` | la pagina per guardare e approvare la settimana, un giorno per riga |
| `provino.py` | affianca le immagini in un provino unico |

**I reel eroe (voce narrante).** Se una scena ha `voce`, il motore la monta come scena parlata: foto (o clip video) a tutto
schermo, sottotitoli grandi che si accendono parola per parola, voce sopra, musica vera che scende quando si parla. La durata
della scena la decide la voce. Se esiste `video-ai/<id>/f0001.jpg`, la clip vince sulla foto e porta la scritta «Video creato con l'AI».

**Regole del disegno.** Testo fra 260 e 1580 px dall'alto (sopra e sotto lo coprono i pulsanti). Una idea per scena.
Le parole chiave si colorano da sole (al massimo due per scena). Prima di consegnare: `CHECKLIST-BRAND.md` e `ONESTA-RULES.md`.
Una foto AI vera prende il posto del disegno senza toccare il calendario: basta che esista `foto-ai/<id>.jpg`.

**Su vast.ai (dal 3/12/2026).** Foto, voci e clip video si fanno su una scheda noleggiata, con modelli gratuiti a licenza commerciale.
```bash
export NODE_USE_ENV_PROXY=1
C="--calendario ../../consegne/social/mycity/calendario-30-giorni.json --calendario ../../consegne/social/sdg/calendario-30-giorni.json"
node vast-genera.mjs $C --da 2026-12-17 --a 2026-12-30            # preventivo: cosa fa, quale scheda, quanto all'ora
node vast-genera.mjs $C --da 2026-12-17 --a 2026-12-30 --prova --via   # 3 foto, 1 voce, 1 clip (spesa vera)
node vast-genera.mjs $C --da 2026-12-17 --a 2026-12-30 --via --max-ore 4 [--solo foto,voci,clip] [--passi 40]
```
- **Perché un ponte.** Il contenitore dell'AD non raggiunge gli IP delle schede: il proxy li rifiuta (403). n8n sì. Sulla scheda gira `vast/ponte.py`, un server minuscolo con un percorso segreto nuovo a ogni noleggio. Il flusso n8n «AD · Ponte vast.ai» (`Oyo8uRqRuJg2hdXB`) riceve `{url, dati}` da qui, lo inoltra alla scheda (solo IP pubblici, solo percorsi col segreto) e rimanda la risposta. Sulla scheda non va nessuna chiave.
- **I soldi.** Legge il credito prima e dopo. Serve una scheda da 48 GB (Qwen-Image pesa 41 GB): sceglie fra quelle da lavoro sotto 1 $/h, con affidabilità ≥ 0,98, rete ≥ 1 Gbit/s, fuori da Cina, Hong Kong e Russia. **Sceglie sul costo totale**: ore stimate più il download dei ~94 GB di modelli, che molti proprietari fanno pagare a gigabyte (`inet_down_cost`). Il 3/12 una prova è costata 1,17 $, di cui 1,13 $ di solo download. `--credito-minimo 6` ferma tutto prima che il credito scenda sotto 6 $. Le schede che si spengono da sole finiscono in `vast/schede-scartate.json` e non si noleggiano più. La macchina si distrugge alla fine, anche dopo un errore o un Ctrl-C, e poi controlla che non ne resti nessuna. Si ferma da solo oltre `--max-ore` o vicino al `--tetto` (5 $). Se nessuno la chiama per 40 minuti, la scheda spegne il suo contenitore.
- **La voce è diversa da quella delle settimane 1 e 2** (ElevenLabs): Kokoro, voce «Sara» per MyCity e «Nicola» per SDG. Va detto nel referto.
- **La voce dei reel (dal 4/12): `--voce-motore qwen3`.** Kokoro letto frase per frase prendeva 3-4 su 10 di naturalezza da Gemini. Con Qwen3-TTS (Apache 2.0) la voce si *disegna* con una descrizione («donna sui 30 anni del nord Italia, voce calda, parla come in un vocale a un'amica»): nessuna persona vera clonata. Poi la stessa voce legge tutto il reel di fila, tre volte; vince la presa che Whisper trascrive più fedele al testo, e il taglio per scena cade nel punto più silenzioso dove finisce ogni frase. In `durate.json` restano il metodo, la somiglianza al testo e il trascritto; la voce di prova in `voci/_riferimento-<marchio>.mp3`. Per rifare voci già fatte: `--rifai-voci` (le vecchie vanno in `voci-archiviate/`). Basta una scheda piccola: `--min-vram 20 --min-disco 60 --min-ram 16 --max-prezzo 0.45`.
- I tempi misurati dell'ultimo giro stanno in `vast/ultima-misura.json`. Il 3/12 sulla RTX 6000 Ada: foto ~60 s con il modello che va e viene dalla memoria, clip 470 s (40 passi, 121 fotogrammi), voce in pochi secondi. Ora le clip sono da 81 fotogrammi (3,4 s) e 30 passi, e il modello delle foto resta fisso sulla scheda.
- **Più schede insieme** (3/12, per fare prima): `--solo foto --inverti` fa le foto dalla fine dell'elenco (due schede si incontrano a metà), `--solo clip --parte 2/2` prende una clip su due, `--riprendi <id> --prima <credito iniziale> --costo-download <$/GB>` si aggancia a una macchina già accesa (per cambiare il freno senza distruggerla e senza ripagare il download). I registri `foto-ai/registro.json` e `video-ai/registro.json` si scrivono rileggendoli ogni volta, quindi più programmi possono scaricare insieme. Il freno `--credito-minimo` guarda anche il credito vero, che conta tutte le schede accese.
- **Dopo ogni lotto si guardano foto e clip**: i modelli disegnano volti anche con «no faces». Le scartate vanno in `foto-ai-scartate/` e `video-ai-scartate/` (fuori dal deposito) col motivo nel LEGGIMI, e la scena torna al disegno.
- Il ponte tratta una risposta vuota come un errore: quando la scheda non risponde, n8n chiude con 200 e corpo vuoto.
