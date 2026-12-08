---
name: ciak
description: >-
  La parola d'ordine di Nicola per fare subito uno SPOT VIDEO al livello di «Piacenza resta accesa» (gli spot A, B e C di
  MyCity del 7-8/12/2026, che Nicola ha chiamato «bellissimi e perfetti»). Aprila appena Nicola scrive «Ciak», anche
  «ciak», «Ciak!», «ciak [nome]», «Ciak: [cliente], [tema]», «ciak per [nome]», e anche quando chiede in altre parole
  «uno spot come quelli di Piacenza resta accesa», «uno uguale per [cliente]», «un video sponsorizzato di [attività]»,
  «uno spot da sponsorizzare», «il livello dello spot C». Porta dal tema al video finito e collaudato: i fatti veri,
  le foto vere del cliente, il copione del direttore creativo, la voce maschile Achird in una presa sola, il montaggio
  con `creativi/spot/monta-spot.mjs`, il controllo, il collaudo indipendente, la card. NON pubblica, NON spende e NON
  scrive ai clienti senza la firma di Nicola. NON è la settimana di contenuti (quella è `contenuti-premium` o
  `contenuti-cliente`) e non è il reel organico (`video-virali`): è lo spot singolo da 20-30 secondi da sponsorizzare.
---

# Ciak: uno spot da sponsorizzare, al livello di «Piacenza resta accesa»

**Da dove viene.** Nicola, 8/12/2026 00:2x, dopo gli spot A, B e C di MyCity: «Adesso fanne uno uguale per il tropico latino.
E crea una parola o frase che posso dirti in una sessione per farti creare subito questo livello di contenuto video».
La parola è **Ciak**. Esempi: «Ciak Tropico», «Ciak: Pane Quotidiano, il pane della domenica», «Ciak MyCity, spot D».

**Il primo esempio fatto con questa ricetta:** lo spot del Tropico Latino «aperti i lunedì di dicembre», in
`consegne/clienti/tropico-latino/spot-lunedi/` (`LEGGIMI.md` lì dentro dice com'è andata e quanto è durato).

## Cosa vuol dire «questo livello» (il metro)
Il modello è lo spot C, `consegne/social/campagne/2027-01-piacenza-accesa/video-sponsorizzato/lancio-C-clip-vere-3-achird.mp4`.
- Da 20 a 30 secondi, verticale 1080×1920, una sola idea, una sola chiamata alla fine.
- La prima frase aggancia nel primo secondo.
- Una frase per inquadratura, una scritta corta per frase, parola per parola.
- La voce è Achird (Gemini, maschile), **registrata in una presa sola**: una voce cucita da più prese salta di tono proprio ai cambi di clip (Nicola, 7/12: «quando cambia la clip il modo in cui parla è strano»).
- Le pause fra le frasi stanno fra 0,35 e 0,5 s e non sono tutte uguali. Con pause più corte «va veloce» (Nicola, 7/12, sullo spot A); con pause tutte uguali è un metronomo.
- Ogni affermazione finisce scendendo, mai come una domanda.
- Ogni taglio cade nella pausa, 0,12 s prima della frase.
- Le scritte non anticipano la voce di più di 0,3 s e restano almeno 0,25 s a parola.
- Il cartello finale resta 2,3 s dopo l'ultima parola.
- Musica 10 dB sotto la voce, un fruscio su ogni taglio, −14 LUFS.
- Solo fatti veri: niente prezzi, niente «unico» o «il migliore», niente nomi di piatti sopra foto non confermate.

## I passi, in ordine (circa 2 ore la prima volta, poi meno)

### 1 · I quattro fatti (5 minuti)
Servono: **cosa** dice lo spot, **quando** (date e orari), **cosa c'è di diverso** (un'offerta, un evento, niente), **cosa deve
fare chi guarda** (scrivere su WhatsApp, chiamare, venire). Se Nicola non li ha detti tutti, una sola domanda con le quattro
risposte da scegliere (AskUserQuestion), come per il Tropico l'8/12 alle 00:35. Non si inventa un orario.
Poi il fatto si registra subito: `node cervello/coerenza-fatti.mjs registra <id> "<valore>" --nuovo --nome "…" --fonte "…"`.
Se è MyCity, prima le cinque domande di `CONTESTO_BUSINESS.md`.

### 2 · Il materiale vero (10-15 minuti)
- **Il file del cliente**: `/home/user/N8N/flussi/ad-studio/studio-canva/clienti/<id>.json` (deposito NicolaeRotaru/N8N). Contiene colori letti dal sito, caratteri, logo, fatti, `foto_confermate`. Se manca, si fa come nel passo 1 di `contenuti-cliente`. I caratteri stanno in `/home/user/N8N/officina/font/`.
- **Le foto vere da Drive passano da n8n**: Drive da qui non risponde. Si usa il flusso «AD · Leggi materiale (anteprime)», id `wiisVcwg30v9r46v`. Si lancia con lo strumento MCP `execute_workflow`, modalità `manual`, ingresso webhook POST:
  - corpo `{"cartelle":["<id cartella>"]}` per l'elenco;
  - corpo `{"file":[…id…],"lato":3200}` per le foto grandi, al massimo 60 per volta.
- **Il risultato si legge dall'API delle esecuzioni**: `curl -s "https://n8n-shdy.sliplane.app/api/v1/executions/<id>?includeData=true" -H 'X-N8N-API-KEY: x'`. La chiave vera la mette il proxy. Le foto stanno nel nodo «In base64», campo `b64`. Il nodo «Metti insieme» dà l'elenco di una cartella.
- **Gli id delle cartelle** si trovano nelle esecuzioni passate dello stesso flusso: `GET /api/v1/executions?workflowId=wiisVcwg30v9r46v`.
- Le cartelle del Tropico:
  - originali: `1xmgA0OlhmuOOCFDF2qHC-l7Cg2DlZOZa`, 135 foto. Sono 12 scatti del fotografo del 14/11 (`_MG_…`, dentro il locale), 91 piatti da studio del 2015 e 32 dolci;
  - logo: dal sito, ingresso `url`.
- Dalle miniature si fa un provino e lo si guarda una volta sola.
- Le foto del cliente **non entrano mai nel deposito**: restano nella scratchpad.

### 3 · Il copione (20-30 minuti): lo scrive il direttore creativo
Si lancia l'agente `direttore-creativo` col brief completo. Il brief del Tropico è un buon stampo: fatti veri con la fonte,
cosa non si può dire, l'elenco delle foto con cosa mostrano, il metro dello spot C, i file da consegnare.
I file sono `copione-<x>.json`, nel formato di `prove-voce/copione-spotB6.json`, e `REGIA.md`, con la tabella delle
inquadrature, il cartello, la regia della voce e la musica.
- **Alcol:** al massimo un drink, mai protagonista. Il pubblico dell'annuncio va limitato agli over 25, come per lo spot C col vino (parere del legale del 7/12).
- **Nomi di piatti:** un nome detto o scritto sopra una foto deve stare in `foto_confermate`, se no la frase si scrive senza nome.

### 4 · La voce (15 minuti, 1 delle 10 voci gratuite al giorno di Gemini, che si riaprono verso le 9 di Piacenza)
Cartella degli attrezzi: `consegne/social/campagne/2027-01-piacenza-accesa/video-sponsorizzato/prove-voce/`.
1. La regia della voce si aggiunge come stile nuovo in `STILI` di `voce-gemini.mjs`: un elenco chiuso, mai un'istruzione libera. Si copia `spotB6` e si cambiano le frasi.
2. `NODE_USE_ENV_PROXY=1 node voce-gemini.mjs --copione <copione.json> Achird <presa.wav> <testo.txt> <stile>`. Il freno non chiama sopra 29,5 s stimati.
3. Si trascrive la presa (`node trascrivi-gemini.mjs <presa>`). Se Gemini ha ripetuto una frase, si tiene la presa intera e si toglie la copia. Non si cuce mai una frase da un'altra presa.
4. `python3 -I parlato.py <presa.mp3> <cartella parl> <copione-P1.json>`. Il copione P1 ha le pause vere; se parlato.py divide male, chiave `"confini"` coi tagli presi da `silencedetect`.
5. `python3 -I ritocca-voce.py <cartella parl> <copione-P1.json> <cartella voce>`.
6. Misure: `python3 -I intonazione.py <cartella voce>` deve uscire 0, cioè nessuna affermazione che sale. `python3 -I misura-frasi.py <cartella voce>` dà le pause e le sillabe al secondo.
2b. **Se Google risponde 429 (quota del giorno finita)**, ogni modello ha la sua quota gratuita: `GEMINI_TTS_MODELLO=gemini-3.1-flash-tts-preview` davanti allo stesso comando registra la stessa voce Achird gratis (Tropico, 8/12 01:00: nove frasi giuste in una presa). Il `gemini-3.8-flash-lite-tts` invece legge anche le note di regia (92 s): non usarlo. Gli spot di MyCity sono col 3.8: dillo a Nicola nel messaggio.
7. Se una frase sola corre (il saluto finale a 8,9 sillabe al secondo nel Tropico), `allunga-voce.py <voce> <nuova> --frase "Ci vediamo=0.84"` rallenta solo lei.
8. Se le pause sono sotto 0,35 s o la voce corre tutta, `python3 -I allunga-voce.py <cartella voce> <cartella nuova> --pausa-mappa 0.19,0.48,0.34,0.50 --tempo 0.96`. Le pause si allungano in proporzione e la voce va il 4% più lenta, con lo stesso tono. **Mai `--pausa-min`**: fa il metronomo.

### 5 · Il montaggio (10 minuti): `creativi/spot/monta-spot.mjs`
- Si scrive `regia.json`, con lo schema e un esempio in `creativi/spot/LEGGIMI.md`:
  - le inquadrature agganciate alle frasi;
  - le foto e il loro movimento lento;
  - la luce che si accende;
  - le scritte e il cartello.
- `node creativi/spot/monta-spot.mjs regia.json --out spot.mp4 --prova` dà due fotogrammi per inquadratura: si guardano.
- Poi senza `--prova` fa il video vero, in circa 2 minuti.
- Se il primo taglio supera 2,5 s perché la voce ha silenzio in testa: `"voce_da": -0.2` e `"anticipo": -0.2` sulla seconda scena (Tropico: da 2,73 a 2,43 s).
- Numeri che entrano uno per volta sulla parola detta: `"parole"` nella scritta. Una scheda piccola che resta ferma fra più inquadrature: la stessa scritta in ogni scena con `"fisso": true, "anticipo": -0.15`. Le foto originali grandi (zoom 2) si scaricano con n8n, ingresso `interi`.
- Controlli, tutti verdi prima del collaudo:
  - `node creativi/studio-social/controlla-reel.mjs spot.mp4 --primo-taglio 2.5`;
  - `python3 -I creativi/spot/tagli-sulla-voce.py spot.piano.json`, uscita 0: nessun taglio sulla voce.

### 6 · Il collaudo indipendente (20 minuti)
Chi ha montato non collauda (skill `collaudo`). Si lanciano l'agente `qa-designer`, col mandato di trovare i difetti, e
l'agente `direttore-creativo`, per il giudizio. Il collaudo misura:
- voce, cioè pause, tono ai tagli e intonazione;
- scritte: anticipo e tempo per leggere;
- foto: niente nomi sbagliati, niente volti;
- onestà dei fatti;
- audio lungo come il video.
Le riserve si sistemano e si ricontrolla.

### 7 · La consegna
- Il video a Nicola con `SendUserFile`.
- La card in `MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md` (🔴), con:
  - il testo dell'annuncio, con la riga «Voce creata con l'AI.» (o «Immagini e voce create con l'AI.» se ci sono immagini AI);
  - l'etichetta AI di Meta accesa;
  - il pulsante;
  - il pubblico (25+ se c'è alcol);
  - la spesa proposta.
- Memoria: `DECISIONI.md`, `LAVORO-APERTO.md`, `LEGGIMI.md` nella cartella dello spot. Poi l'esito del reparto con `node cervello/chiusura-loop.mjs registra ai-video …`, commit e push.
- Il messaggio a Nicola apre con «Il punto adesso» (`cervello/scrittura-umana.md`).

## Cosa costa
- **Zero euro** con le foto vere, la voce gratuita di Gemini e la musica già pronta in `creativi/studio-social/musica-vera/` (`caldo`, `natalizio`, `energico`).
- Costano, e quindi sono 🔴 con la firma di Nicola:
  - una musica nuova (`genera-musica.mjs`, circa 0,19 $);
  - clip AI su vast.ai (skill `contenuti-premium`);
  - la pubblicità.

## Le trappole già pagate
- Una voce cucita da più prese: il tono salta ai cambi di clip. Va sempre una presa sola (spot B, 7/12).
- Pause tutte uguali: suonano come un metronomo (spot A versione 19).
- Un respiro dopo l'ultima parola letto come «la frase sale»: `intonazione.py` lo toglie se è 8 dB sotto la frase.
- Rubberband abbassa il volume di 1,3 dB: `allunga-voce.py` lo rimette.
- Un logo scuro su un cartello scuro sparisce: il cartello va di base sul colore d'accento del marchio.
- Una clip rallentata sotto 0,92 fonde i fotogrammi, e sotto 0,5 le mani si sdoppiano (vale per le clip, non per le foto).
- `ffmpeg` in un ciclo `while read` si mangia l'elenco: sempre `-nostdin`.
- Il sito del cliente da qui è bloccato dal proxy: si legge con n8n, ingresso `url`.
- Un'ora scritta in memoria nel futuro: prima `TZ=Europe/Rome date`.
- Una data con l'ora sola nella riga del cartello (`… dicembre · 18:30–23:00`) va a capo sul puntino: due righe separate (Tropico, 8/12).
- Python che riscrive un JSON del cliente con `json.dumps` riformatta tutto il file: si cambia il testo con una sostituzione, poi si controlla che il JSON si legga.
