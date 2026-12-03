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
| `illustrazioni-mycity.js` → `SCENE.viaAccesa` (dal 3/12/2026) | la via di notte con sei vetrine sotto il portico, il contatore della campagna «Piacenza resta accesa». Si usa solo se una scena, slide o storia ha `"via": {"accese": 0-6, "da": n, "spegni": true, "nomi": ["…"]}` e `"foto": null`. `spegni` fa spegnere il filo delle luci di Natale; `nomi` va sulle tende (solo col consenso). Nell'ultima scena dei reel (la firma) il disegno non c'è; nelle slide l'inquadratura si centra sul portico |
| `controlla-calendario.mjs` (dal 3/12/2026) | controllo meccanico di un calendario contro il contratto del brief: campi, id, ganci entro 8 parole, scene 5-9 e 9-30 s, voce entro 16 parole, prezzi solo del listino dei servizi, niente carta, regole SDG, segnaposti, foto dichiarate, UTM, 1 pezzo nel feed e 3 storie al giorno. `node controlla-calendario.mjs <cal.json> --da D --a A [--campagna X] [--riserve]` esce 1 se rosso |
| `genera-voce-kokoro.py` (dal 3/12/2026) | voci dei reel eroe con Kokoro-82M (licenza Apache 2.0), gratis sul processore: stesso formato di `genera-voce.mjs` (`voci/<id>/<n>.mp3` e `durate.json`). Serve un Python con `kokoro-onnx` e i due file del modello in `KOKORO_DIR` (release di github.com/thewh1teagle/kokoro-onnx). MyCity legge con `if_sara`, SDG con `im_nicola` a velocità 1,06. Le voci della riserva del 9/1, che ha lo stesso id del pezzo che sostituisce, stanno in `voci-riserve/` |
| `unisci-calendario.mjs` (dal 3/12/2026) | unisce le parti di un calendario (AD e senior) in ordine di giorno e ora; si ferma se due parti hanno lo stesso id. `node unisci-calendario.mjs <uscita.json> <parte1.json> <parte2.json>` |
| `grafiche-sdg.js` | 13 grafiche (scheda di un'attività, ricerca «vicino a me», DM con DIAGNOSI, calendario delle feste, foto a fuoco, recensioni, prezzi veri dei tre abbonamenti, griglia del profilo…) |
| `rendi.mjs` | Playwright fotografa i fotogrammi, ffmpeg monta (H.264, 30 fps, AAC −14 LUFS) |
| `musica.py` | musica originale per umore: caldo, natalizio, energico, calmo, ironico; un fruscio a ogni taglio |
| `schermate.mjs` | fotografa home, elenco negozi, Pane Quotidiano e i suoi quattro prodotti; se la pagina mostra un errore riprova, poi la salta |
| `genera-foto.mjs` | foto realistiche dalle descrizioni `foto_ai` (AI Gateway, credenziale sull'host `ai-gateway.vercel.sh` messa dal proxy); le scrive alla misura giusta in `foto-ai/` con `registro.json` |
| `genera-voce.mjs` | voce narrante in italiano (ElevenLabs v3) per i reel con `voce` nelle scene: una frase per scena in `voci/<reel>/`; col credito gratuito 5 frasi al minuto, quindi una ogni 13 secondi |
| `genera-musica.mjs` | musica vera e originale (ElevenLabs Music) in `musica-vera/<umore>.mp3`: un brano da 75 s (circa 0,19 $) serve molti reel, ognuno ne prende un tratto |
| `genera-video.mjs` | video veri: ogni foto di un reel eroe diventa una clip da 5 s col movimento di `video_ai`, scomposta in fotogrammi in `video-ai/<id>/`; Vercel li fa partire solo con almeno 10 $ caricati |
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
