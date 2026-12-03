---
name: contenuti-premium
description: >-
  La ricetta per fare una settimana di contenuti social al livello Premium. Nicola l'ha firmato il 2/12/2026:
  «l'impegno che hai messo adesso dovrai tenerlo come standard». Vuol dire foto realistiche, 2 reel eroe con voce
  a settimana, storie con la foto, collaudo indipendente e una pagina per approvare. Aprila quando si parla di
  «contenuti premium», «settimana di contenuti», «reel virali», «i social di MyCity», «i social di SDG», «la
  prossima settimana dei social», «contenuti di un cliente Premium», «fai video che diventano virali». Dentro ci
  sono comandi in ordine, costi per pezzo, tempi, trappole già pagate e quando fermarsi. Spesa e pubblicazione sono
  rosse. NON è la procedura per un cliente qualsiasi: quella è `contenuti-cliente`, che rimanda qui per il Premium.
  NON pubblica niente e NON spende senza la firma di Nicola.
---

# Contenuti Premium: una settimana, dal calendario alla pagina da approvare

## In parole semplici
Questa è la ricetta che il 2/12/2026 ha fatto le prime due settimane dei social di MyCity e di SDG.
Nicola l'ha firmata come standard del Premium. Chi la segue non deve rileggere la storia: qui ci sono i comandi in ordine, i costi, i tempi e gli errori già pagati.
Esempio: la prima settimana dei due marchi conta 56 pezzi, cioè 14 del feed e 42 storie. Le 65 foto sono costate circa 1,60 $ in tutto. Il montaggio dei 56 pezzi ha preso circa 20 minuti.
Alla fine un programma dice sì o no: `controlla-premium.mjs` diventa rosso se lo standard non c'è, e senza il verde il pacchetto non si fa.

## Cosa cambia per te
Ogni settimana nuova si fa con gli stessi passi, senza spiegarli di nuovo. Il livello non dipende più dalla memoria della sessione: lo misura un programma.

## Cosa devi fare
Niente per avviarla. Le firme tue restano due: la spesa oltre il credito gratuito e il via alla pubblicazione.

## Cosa non ho verificato
La ricetta l'ho scritta sui file del 2/12 e sul racconto della sessione che l'ha fatta. Non l'ho rifatta da capo: costerebbe credito, e ne restano 0,14 $.
Dei tempi, il 2/12 ne sono stati misurati solo due. Il montaggio: 56 pezzi su 56 in circa 20 minuti. Le voci: una frase ogni 13 secondi. Gli altri passi nella tabella dicono «non misurato»: si misurano alla prossima settimana.

---

## Dettagli tecnici

### Lo standard, in numeri (lo controlla `controlla-premium.mjs`)
Per ogni marchio e ogni settimana:
- **ogni giorno** un pezzo del feed (reel, carosello o post) e **almeno 2 storie** (il calendario ne ha 3);
- **almeno metà dei pezzi con foto realistica o video** (foto vere del cliente se ci sono, altrimenti AI con la scritta «Foto creata con l'AI»);
- **2 reel eroe** con voce narrante per ogni settimana del calendario: gancio sotto 1,5 s, sottotitoli parola per parola, musica vera, finale che torna all'inizio. La voce dev'essere allineata alle scene (una durata per ogni scena parlata, lo stesso testo) e il reel montato con quella voce: `rendi.mjs` lascia accanto al reel `voce-usata.json`, e se la voce si rifà il reel si rimonta;
- **reel fra 9 e 30 s**, con copertina, audio a **−14 LUFS**;
- **etichetta AI** chiesta in `testi.md` quando il pezzo usa foto, video o voce AI;
- **zero segnaposti** (`[DA VALIDARE]`, `{{`) nei testi a schermo;
- **un collaudo indipendente** che copre ogni giorno, scritto in un file (passo 8), e il collaudo più recente (campo `data:`) deve avere come esito **esattamente** una di queste parole: «corretto», «via libera», «regge», «approvato», «pronto». Le osservazioni vanno nel campo `note:`. Tutto il resto è rosso;
- **nel pacchetto solo i pezzi controllati**: niente cartelle orfane, scartate o di marchi in bozza. Il pacchetto vecchio dei giorni rifatti va in `output/archivio-pacchetti/`.
Le regole d'onestà stanno più sotto. Quanto Premium prendono Base e Business lo decide Nicola: finché non lo dice, non si promette.

### Prima di cominciare (5 minuti)
1. Leggi `creativi/studio-social/LEGGIMI.md` (i file del motore) e `consegne/social/BRIEF-SOCIAL.md` (il contratto JSON delle voci del calendario).
2. Controlla il credito: `get_ai_gateway_usage` (strumento Vercel) o la pagina del gateway. Se la settimana ha clip video, guarda anche il credito di vast.ai: `curl -s https://console.vast.ai/api/v0/users/current/`, campo `credit` (dal 3/12 i video si fanno solo lì). **Se la settimana costa più del credito rimasto, fermati e chiedi** (vedi «Quando fermarsi»).
3. Lavora su un ramo tuo. Nei contenitori cloud: `export NODE_USE_ENV_PROXY=1 PLAYWRIGHT_PATH=/opt/node22/lib/node_modules/playwright`, poi `cd creativi/studio-social && npm install` (una volta).

### Il processo (l'ordine che ha funzionato il 2/12)
| # | Passo | Chi | Comando o consegna | Tempo (misurato solo dove c'è un numero) |
|---|---|---|---|---|
| 1 | **Brief** | AD | `consegne/social/BRIEF-SOCIAL.md`: marchio, pilastri, regole, contratto JSON | non misurato |
| 2 | **Ricerca e calendario, in parallelo** | `intelligence` + `content-social` | ricerca locale (`ricerca-piacenza-organico.md`) e calendario `consegne/social/<marchio>/calendario-30-giorni.json`, reel eroe dentro (`reel-virali.json`) | non misurato |
| 3 | **Prova d'impaginazione** | AD | `node rendi.mjs --calendario <cal> --da <D> --a <A> --prova` poi `python3 provino.py provino.jpg output/<marchio>/*/*/prova-1.jpg --col 6` | pochi secondi a voce (LEGGIMI) |
| 4 | **Foto** | AD | `AI_GATEWAY_API_KEY=proxy-injected node genera-foto.mjs --calendario <cal> --da <D> --a <A> --max 40` | non misurato |
| 5 | **Voci dei reel eroe** | AD | `node genera-voce.mjs --calendario <cal> --da <D> --a <A>` → `voci/<id>/durate.json` | una frase ogni 13 s (limite 5 al minuto) |
| 6 | **Musica** (solo se manca l'umore) | AD | `node genera-musica.mjs <umore> "descrizione in inglese"` → `musica-vera/<umore>.mp3`; un brano da 75 s serve molti reel | non misurato |
| 7 | **Montaggio** | AD | `node rendi.mjs --calendario <cal> --da <D> --a <A> --paralleli 3` | 56 pezzi in ~20 min |
| 8 | **Collaudo indipendente** | `qa-designer` con la lente del `direttore-creativo` | provini con `bash revisione.sh <marchio> <D> <A>`; referto in `consegne/social/collaudo-settimana-N.md` col frontmatter `tipo: collaudo`, `da:`, `a:`, `marchi:`, `data:`, `esito:`, `note:` | non misurato |
| 9 | **Correzioni** | AD | nei testi del calendario e, se serve, nel motore; poi rimonta solo i pezzi toccati (`--id <id>`); a lavoro fatto l'esito del collaudo diventa «corretto» | variabile |
| 10 | **Reel eroe** | `direttore-creativo` | giudica i ganci e uccide il debole prima delle voci, non dopo | non misurato |
| 11 | **Pacchetto** | AD | `bash pacchetto.sh <D> <A>` → `output/pacchetto/`. **Fa girare `controlla-premium.mjs` e si ferma se è rosso** | il controllo: ~1 s a pezzo |
| 12 | **Galleria** | AD | `node galleria.mjs --da <D> --a <A>` e pubblicazione Artifact a lotti: **≤ 64 MB a pubblicazione, ≤ 256 MB a versione** | non misurato |
| 13 | **Card, memoria, PR** | AD | card in `AZIONI-IN-ATTESA.md` (via alla settimana, profili, spese), riga in `DECISIONI.md`, voce in `LAVORO-APERTO.md`, PR | non misurato |

Il controllo da solo, quando vuoi: `node controlla-premium.mjs --calendario ../../consegne/social/mycity/calendario-30-giorni.json --calendario ../../consegne/social/sdg/calendario-30-giorni.json --da <D> --a <A>` (esce 0 verde, 1 rosso; `--json` per il referto). La sua prova: `node --test creativi/studio-social/test/controlla-premium.test.mjs`.

### I costi (AI Gateway di Vercel, misurati il 2/12)
| Cosa | Modello | Costo |
|---|---|---|
| foto verticale normale | `bfl/flux-2-klein-9b` | ~0,017 $ |
| prima foto dei reel e copertine dei caroselli | `bfl/flux-2-pro` | ~0,045 $ |
| voce italiana | `elevenlabs/eleven-v3` | pochi centesimi a reel; limite 5 frasi al minuto |
| musica 75 s | `elevenlabs/music-v2.5` con `musicLengthMs` | ~0,19 $ |
| **settimana dei due marchi, solo foto** (65 foto) | | **~1,60 $** |
| **due settimane complete** (191 foto + 3 brani + 8 voci) | | **~4,86 $** |
- Col credito gratuito (5 $) funzionano solo: `bfl/flux-2-klein-9b`, `bfl/flux-2-pro`, `microsoft/mai-image-2.7-flash`, `recraft/recraft-v4.1-flash`. Seedream, FLUX 3, GPT Image e Muse rispondono «free tier».
- **FLUX vuole `providerOptions.blackForestLabs.{width,height}`** per la piena risoluzione: senza, esce piccola.
- **Dal 3/12/2026 verso le 17:00 foto, voci e clip si fanno tutte su vast.ai** (Nicola: «Tutto su vast.ai»; l'AI Gateway resta a 0,14 $ e non si ricarica). Il programma è `creativi/studio-social/vast-genera.mjs`: senza `--via` fa il preventivo, con `--via` noleggia una scheda da 48 GB (≤ 1 $/h, affidabilità ≥ 0,98, scelta sul costo totale con il download dei modelli, che molti proprietari fanno pagare a gigabyte: il 3/12 1,13 $ su una prova da 1,17), fa Qwen-Image con l'acceleratore a 8 passi per le foto (FLUX.1 schnell chiede login: scartato), Kokoro per le voci (Sara per MyCity, Nicola per SDG) e Wan 2.2 TI2V-5B per le clip, scarica man mano e distrugge la macchina anche se qualcosa va storto. I file escono dal ponte n8n «AD · Ponte vast.ai» (`Oyo8uRqRuJg2hdXB`), perché da qui gli IP delle schede non si raggiungono. Le uscite sono le stesse di `genera-foto.mjs` e `genera-voce.mjs`: `rendi.mjs` non cambia. Istruzioni in `LEGGIMI.md`.
- **I video AI si fanno solo su vast.ai** (Nicola, 3/12/2026 12:50: «ora creeremo contenuti video solo con vast, gli altri generatori non servono più»). Modello Wan 2.2 TI2V-5B (licenza Apache 2.0) in ComfyUI, su una scheda noleggiata: la RTX 5090 costava da 0,39 $ l'ora il 3/12; la stima è 3-4 minuti a clip, non ancora provata. Ogni noleggio spende soldi veri: è 🔴, parte con la firma di Nicola, e la macchina si distrugge appena le clip sono scaricate. La chiave sta nell'ambiente cloud «SDG» (host `console.vast.ai`, la mette il proxy). Il programma che noleggia, genera e scarica non c'è ancora: si parte da `genera_clip.py` della sessione «Generatore clip video MyCity», sul PC di Nicola. Non si usano più: i video dell'AI Gateway (`genera-video.mjs`, fermo), il kit gratuito a mano (`consegne/social/kit-video/`, archiviato), Kaggle e Modal. Le clip pronte vanno in `video-ai/<id>/f0001.jpg…` e il motore le preferisce alla foto.
- **Settimane 3 e 4 (17-30/12): anche foto e voci su vast.ai** (Nicola, 3/12 17:00: «Tutto su vast.ai»). Modelli gratuiti con licenza commerciale; la strada la costruisce la sessione «Settimane 3 e 4 dei social su vast.ai». Finché non è provata, il passo 4 e il passo 5 qui sopra restano quelli dell'AI Gateway.
- Lo strumento MCP di Vercel per le immagini risponde 401: si usa `genera-foto.mjs`.
- Nei contenitori serve `NODE_USE_ENV_PROXY=1`, se no le chiamate non escono.

### Le trappole già pagate (che non tornino)
Tutte corrette nel motore il 2/12. Se ne rivedi una, è una regressione: correggila e aggiungi la prova.
- nomi interni SVG uguali fra le scene → il cielo diventava nero (ogni scena ha i suoi id);
- `-shortest` di ffmpeg chiudeva il video prima del tempo (EPIPE) → `apad` e `-t`;
- `adatta()` misurava male la larghezza del testo;
- virgolette dentro `style` rompevano l'HTML;
- il quiz stampava la risposta a schermo;
- le liste «2. Testo» si spezzavano;
- le schermate a pagina intera mettevano la barra del sito a metà pagina;
- il telefono mostrava il profilo di sistema di SDG come se fosse un negozio;
- «Ore 22» in una storia faceva comparire l'orologio delle fasce di consegna;
- il calendario disegnato era il dicembre 2027 (Natale di sabato) → si controlla l'anno;
- le sfocature erano lente → gradienti;
- le grafiche di SDG coprivano quasi tutte le foto;
- la parola accesa dei sottotitoli si mangiava lo spazio;
- **(3/12) `ffmpeg` dentro un ciclo `while read` si mangia l'elenco** → sempre `ffmpeg -nostdin` negli script;
- **(3/12) `ffprobe` su un'immagine rotta esce con 0 e larghezza 0** → si guarda il numero, non il codice d'uscita;
- **(3/12) una skill nuova in `.claude/skills/` sparisce dal commit** se non ha la sua riga `!.claude/skills/<nome>` nel `.gitignore`;
- **(3/12) le storie senza foto loro prendono la foto del feed del giorno, ma `testi.md` diceva «etichetta AI: non serve»**: 133 storie su 180. Corretto in `rendi.mjs`; il controllo lo ferma.
- **(3/12 sera, vast.ai) i modelli disegnano volti anche se la descrizione dice «no faces»**: 11 foto su 130 (Qwen-Image) e 4 clip su 16 (Wan 2.2) avevano un volto riconoscibile. Dopo OGNI lotto si guardano tutte le foto e quattro fotogrammi per clip (`provino.py`), e le scartate si spostano in `foto-ai-scartate/` e `video-ai-scartate/` con il motivo nel LEGGIMI (mai cancellare): la scena torna al disegno o alla foto. Le clip si chiedono solo su scene senza persone o con persone lontane e di spalle; le foto con persone vanno descritte «solo mani» o «di spalle, lontano».
- **(3/12 sera) i post e i caroselli della prova d'impaginazione (`--prova`) sono già file finiti**: montati prima che le foto ci siano, sembrano pronti e restano coi disegni. Dopo le foto si rimontano sempre `--formati carosello,post` (pochi secondi); il controllo li ferma dall'etichetta AI mancante.
- **(3/12 sera) le foto AI si inventano calendari da muro e quaderni con date e parole**: un calendario sbagliato era già stato bloccante il 2/12. Al collaudo si guardano le scritte dentro le foto, non solo i testi del motore.

- **(4/12) la voce Kokoro letta frase per frase suona come un elenco**: Gemini l'ha giudicata 3-4 su 10 sui reel virali, «nessun respiro, intonazione piatta». Ora la voce dei reel si fa con `--voce-motore qwen3` (vedi sotto); le voci vecchie vanno in `voci-archiviate/`.
- **(4/12) un reel senza rumori d'ambiente «sembra un montaggio sterile»** (Gemini, su tutti e tre i reel guardati): ogni scena parlata può avere il suo `suono` nel calendario (nomi in `suoni.py`), e va messo dove la voce nomina una cosa che fa rumore. Messi insieme alla voce e bassi, Gemini non li sentiva proprio: partono sul taglio, la frase 0,3 s dopo.
- **(4/12) nei reel con la voce una schermata o un disegno in mezzo ai video «rompe l'illusione»**: il motore ora fa vincere sempre clip e foto (`preferisciFoto`) e toglie neve e vapore disegnati sopra. Le grafiche che spiegano restano nei caroselli e nei reel senza voce.
- **(4/12) la voce «disegnata col tono del reel» (`--voce-stile disegno`) parla lenta**: col tono «ironica» il 19 è venuto 42 s di parlato contro 28,6 della voce copiata, e il reel non stava nei 30 s. In più la presa da 42 s aveva vinto per un decimo di fedeltà: ora a fedeltà quasi uguale vince la presa più corta. Per i reel resta la voce copiata (`--voce-stile copia`, il predefinito).
- **(4/12) il tetto `--tetto` di un lavoro piccolo**: con un margine fisso di 0,2 $ un tetto di 0,2 $ fermava la macchina appena accesa (corretto). E il credito è uno per tutte le macchine: con più schede insieme il `--credito-minimo` scatta per tutte, e l'ultima clip della scheda più lenta può restare da fare.
- **(4/12) se il contenitore si riavvia mentre una macchina è accesa**, il programma muore e la macchina resta accesa e pagata: per prima cosa `GET /api/v1/instances/` e si distrugge quello che resta.
- **(4/12) per giudicare la voce non basta Gemini Lite**: sullo stesso confronto ha dato due verdetti opposti. Si usa il modello più forte disponibile (3.6 Flash o superiore) e si scambia l'ordine delle due voci.

### Su vast.ai: tempi e costi misurati il 3/12/2026
| Cosa | Scheda | Misura |
|---|---|---|
| foto Qwen-Image + Lightning 8 passi (il modello va e viene dalla memoria) | RTX 6000 Ada / L40S | ~44-60 s a foto, ~1,4 centesimi a foto download compreso |
| clip Wan 2.2 TI2V-5B, 81 fotogrammi (3,4 s), 30 passi | RTX PRO 5000 / 6000 Ada | ~187 s a clip |
| voce Kokoro, una frase | qualsiasi | sotto 1 s |
| download dei modelli (Qwen 58 GB + Wan 35 GB) | dipende dal proprietario | da 0 a 0,012 $ al GB: fino a 1,1 $ a scheda. **Si sceglie la scheda sul costo totale** (`vast-genera.mjs` lo fa) |
| settimane 3-4 (130 foto, 8 voci, 16 clip, 4 schede in parallelo) | | ~2,9 $ di lotto + ~1,8 $ di prove: 4,69 $ in tutto, ~2 ore di schede |
| voce Qwen3-TTS (disegnata a parole, letta di fila, 3 prese per reel, Whisper per i tagli) | RTX PRO 4000 / RTX 3090, 0,27 $/h | 4 reel in 8 minuti, ~4 centesimi di scheda, 11 GB di modelli |
Più veloce: più schede insieme (`--inverti` per le foto dalla fine, `--parte k/n` per dividere le clip, `--riprendi <id>` per agganciarsi a una macchina accesa senza ripagare il download). Ogni scheda paga il suo download: con poche foto conviene una scheda sola. Le foto per le storie si possono togliere (prendono quella del feed del giorno): circa 0,4 $ in meno a settimana doppia.

### Le regole delle piattaforme
- Instagram premia gli **invii in DM** e il **tempo di visione**; penalizza filigrane e contenuti non originali (aggiornamento del 30/4/2026). Il reel senza musica (`reel-senza-musica.mp4`) serve per mettere un audio di tendenza dall'app.
- **3-5 hashtag**, non di più.
- TikTok: la scheda «Nelle vicinanze» c'è in Italia: il luogo (Piacenza) va messo.
- **Etichetta AI** accesa su ogni pezzo con foto, video o voce AI («Info AI» / «Contenuto generato dall'AI»).

### L'onestà (non si tratta)
- **Pane Quotidiano è l'unico negozio nominabile.** Altri nomi solo quando sono confermati in `MyCity-Vault/90-Memoria-AI/auto-coscienza/registro-realta.json`.
- Niente prezzi di prodotti e niente carta. I prezzi del servizio (consegna 3 €, abbonamenti SDG) si leggono da `registro-fatti.json`, mai a memoria.
- Per SDG si dice «la tua attività» e **mai «AI»** (il controllo lo ferma).
- Persone solo di spalle o lontane, nessun volto riconoscibile.
- Su ogni foto AI la scritta «Foto creata con l'AI» (la mette il motore).
- Prima di consegnare: `CHECKLIST-BRAND.md` e `ONESTA-RULES.md` (nella radice del deposito).

### Quando fermarsi e chiedere
- 🔴 **Spesa**: oltre il credito gratuito rimasto, o una ricarica, si accoda una card con l'importo e si aspetta la firma. Il preventivo si fa coi costi qui sopra (una settimana dei due marchi: ~1,60 $ di foto, ~2,40 $ con voci e musica).
- 🔴 **Pubblicazione**: mai. Esce solo quello che Nicola approva. Le pagine Artifact sono private.
- 🟡 **Calendario con un fatto che manca** (un orario, cosa include un abbonamento): si scrive nel `da_confermare` della voce e nella card, non si inventa.
- Un fatto che cambia (prezzi, date) si registra con `node cervello/coerenza-fatti.mjs registra …` e si riscrivono i calendari nello stesso lavoro.
- Lavoro snello: al massimo 3 subagenti (ricerca, calendario, collaudo). Le foto, le voci e il montaggio li fa l'AD coi comandi.

### Come si consegna
1. `bash pacchetto.sh <D> <A>` verde (cioè `controlla-premium.mjs` verde).
2. Una pagina sola per guardare e approvare (galleria), il link nel messaggio.
3. Le card in `AZIONI-IN-ATTESA.md`: il via alla settimana, le spese, i fatti da confermare.
4. Memoria: `DECISIONI.md`, `LAVORO-APERTO.md`; PR.
5. Le uscite pesanti (`output/`, `foto-ai/`, `video-ai/`, schermate) non vanno nel deposito: restano nel contenitore e nella galleria. Nel deposito vanno calendari, voci (`voci/`), musica e motore.

### Per un cliente Premium
Stessa ricetta, con tre differenze: i colori e i caratteri si leggono dal sito del cliente come in `contenuti-cliente` (passo 1, `marchio.mjs`); le foto vere del cliente vincono sulle AI; la consegna passa dal Calendario di n8n «da approvare» con l'anteprima su Telegram (passo 5 di `contenuti-cliente`). Il motore oggi conosce due marchi (`mycity`, `sdg`): un cliente nuovo vuol dire un marchio nuovo in `motore.js` e in `pacchetto.sh` (variabile `CALENDARI`).
