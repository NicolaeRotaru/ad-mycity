---
tipo: kit-mestiere
ruolo: tecnico-video-ai
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti) · sessioni vast.ai e Kaggle del 2-4/12/2026
stato: v1 2026-12-04 12:30 · spesi 7,32 $ dei 10 firmati su vast.ai; ogni nuovo noleggio va firmato da Nicola
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · [[SQUADRA-VIDEO]] · skill `video-virali` · skill `contenuti-premium`
---

# 🧰 KIT MESTIERE — tecnico-video-ai (clip vere a pochi centesimi, scheda spenta)

> Il tecnico fa girare i modelli aperti su una scheda video noleggiata e ne tira fuori clip, foto e voci che non sembrano
> finte. Questo kit contiene i modelli con la loro licenza, i costi misurati, la strada scelta e quelle lasciate, le regole
> dei prompt, il controllo delle clip e le trappole già pagate. Una regola non si piega: **nessuna scheda si accende senza
> la firma di Nicola con un tetto in dollari, e a fine lotto si spegne**.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse della generazione video SA davvero)

## A. I modelli e le loro licenze
| Modello | Per cosa | Licenza | Stato |
|---|---|---|---|
| Wan 2.2 TI2V-5B | clip da immagine o testo | Apache 2.0 | in uso |
| Wan 2.2 A14B (14 miliardi attivi per passo, 27 in tutto) | clip più ricche e stabili | Apache 2.0 | prova in coda, tetto 2,50 $, aspetta la firma |
| Qwen-Image + Lightning 8 passaggi | foto realistiche | Apache 2.0 | in uso (11-12 foto su 130 con volti o scritte inventate al primo lotto) |
| Qwen3-TTS | voci lette | Apache 2.0 | in uso per i reel |
| Kokoro-82M | voci di prova | Apache 2.0 | solo prove: «robotica» per Nicola, 3-4 su 10 per Gemini |
| Whisper large-v3-turbo | scegliere la presa migliore della voce | MIT | in uso |
| FLUX.1 schnell | foto | chiede login su Hugging Face | **non si usa**: niente chiavi sulla scheda |
| HunyuanVideo | clip | esclude l'Unione Europea | **non si usa** |
| LTX-2, turbo FastWan | clip veloci | non chiara o non dichiarata | da verificare prima dell'uso commerciale |
| Wan 2.2 I2V-A14B + acceleratore Lightning | clip da immagine, più stabili del 5B | Apache 2.0 | candidato numero uno contro le assurdità |
| Wan 2.2 S2V-14B | una persona che parla, da immagine e audio | Apache 2.0 | candidato, solo con consenso scritto della persona |
| Ovi, MOVA | audio e video insieme | Apache 2.0 secondo fonti secondarie | da verificare sulla scheda del modello |
| MMAudio, ControlFoley | suoni dalla clip | CC-BY-NC, non commerciale | **non si usa** |
| HunyuanVideo-Foley | suoni dalla clip | esclude l'Unione Europea | **non si usa** |
| HunyuanVideo 1.5, MiniMax H3 e derivati | clip | escludono l'Unione Europea | **non si usano** |
| CausVid, ThinkSound, Woosh | acceleratore, suoni | non commerciali | **non si usano** |
| lightx2v (Wan2.2-Lightning) | da 40 a 4 passi | Apache 2.0 | per le bozze |
| SeedVR2 3B o 7B | ingrandire a 1080×1920 | Apache 2.0 | rifinitura |
| RIFE | da 16 a 32 fotogrammi al secondo | MIT da confermare | rifinitura |
| Foley LoRA di LTX-2.3 | suoni su clip muta | LTX Community, gratis sotto 10 M$ di ricavi | da provare |
| InfiniteTalk | labiale | pagina «solo uso accademico» | **non si usa** |
| Cosmos3-Super-Image2Video (64 miliardi) | clip | OpenMDW, pulita | solo se A14B non basta: vuole una B200 |
| XTTS, F5-TTS | voci | — | **vietati da Nicola** |

## B. I costi misurati (non stimati)
- Foto Qwen-Image con Lightning: circa **1,4 centesimi** e 44-60 s a foto.
- Clip Wan 2.2 5B: circa **187 s** a clip (81 fotogrammi, 3,4 s di video, 30 passaggi); al primo giro erano 470 s con 40 passaggi.
- Voci Qwen3-TTS: 4 reel in 8 minuti per circa **4 centesimi**.
- **Il download dei modelli pesa più della generazione:** circa 94 GB; la prima prova del 3/12 è costata 1,17 $, di cui
  1,13 $ di traffico. Le schede si scelgono con traffico fino a 0,012 $/GB.
- Settimane 3 e 4 dei social: circa 4,7 $. Totale speso su vast.ai al 4/12: 7,32 $ dei 10 firmati.

## C. La strada scelta e quelle lasciate (con il perché)
- **Scelta il 3/12 alle 12:50:** i video si fanno solo noleggiando una RTX 5090 su vast.ai (0,39-0,47 $ l'ora).
  Foto, voci e musica possono restare anche sull'AI Gateway. Ogni noleggio lo firma Nicola.
- **Kaggle** (gratis): 48 minuti per una clip, memoria video piena, una scatola scura sullo stipite verde. Lasciato.
- **PC di Nicola** (GTX 1650 Ti da 4 GB): sotto i minimi. Lasciato.
- **Video dell'AI Gateway:** chiedeva almeno 10 $ caricati prima di provare. Lasciato.
- **App gratis a mano** (Flow, Dreamina, Kling, PixVerse): pochi pezzi al giorno e filigrana, che Instagram penalizza. Lasciate.
- **Modal:** script pronto, mai provato, superato da «solo vast». Archiviato.

## D. Prompt che non producono assurdità
- **Movimento piccolo:** una mano che impasta, il vapore che sale, la camera che scivola lenta. I movimenti grandi rompono la fisica.
- **Scena semplice:** un soggetto, uno sfondo; mai folle, mai testo nel quadro, mai volti riconoscibili.
- **In positivo:** si descrive cosa si vede. «No hands» chiama proprio le mani.
- **Coda fissa:** «photorealistic, no text, no letters, no logos, no identifiable faces».
- **Mai l'obiettivo fotografico nel prompt** («35mm f/2», «50mm f/8»): finisce scritto nell'immagine. Così sono nate le insegne inventate «Rouable Reiáin f/2» e «50mnlia Rimm f/8».
- **I volti tornano anche con «no faces»:** si scrive cosa si vede («solo mani», «di spalle, lontano») e dopo ogni lotto si guardano tutte le foto e 4 fotogrammi per clip.
- **Da immagine a video** quando si può: si parte da una foto vera o da una foto già approvata, così la scena non inventa.
- «Il muro che si sposta» (Nicola): lo sfondo che respira è il difetto più visto; si corregge con camera ferma e movimento solo nel soggetto.

## E. Il controllo delle clip
- Si guarda **ogni** clip a schermo intero prima di consegnarla.
- Il giudice è il modello di visione **più forte** disponibile; se confronta due clip, si scambia l'ordine e si tiene solo il verdetto che regge in entrambi.
- Il controllo automatico delle clip (`controlla-clip.py`, flusso ottico, sul ramo della sessione vast.ai) segna quello che il movimento non spiega: il 4/12 su 21 clip ha trovato 4 difetti gravi (arance che si moltiplicano, un regalo che cambia carta, il vetro della porta che diventa vetrina, braccia che entrano dai bordi). L'occhio cerca mani, testo e volti.
- Una clip con assurdità **si rifà con un movimento più piccolo**, non si manda al montatore sperando che la tagli.

## F. Prima di accendere: il controllo di sistema
Firma con tetto in dollari in `AZIONI-IN-ATTESA.md` · scaletta del regista con le inquadrature da generare · modello con
licenza buona per l'Europa · scheda con traffico economico · modelli scaricati una volta per giro · spegnimento programmato.

Le regole del brief di vast.ai, pagate il 3-4/12:
- Massimo 1 $ l'ora e affidabilità della scheda almeno 0,98.
- A fine lotto la macchina si distrugge, e si controlla con la lista delle istanze che non ne resti nessuna.
- Il credito è uno solo per tutte le schede: con più schede, il credito minimo scatta per tutte insieme.
- Se il contenitore si riavvia con una scheda accesa, il programma muore e la scheda resta accesa e pagata.
  Per questo, a ogni ripartenza, la prima cosa è guardare le istanze attive e distruggerle.
- La scheda non è raggiungibile dal contenitore: si passa dal ponte n8n. Mai chiavi sulla scheda.
- La scheda ha internet libero, il contenitore no: i suoni veri CC0 si scaricano dalla scheda, segnando la licenza di ogni file.

## G. Il giudice automatico (Gemini)
- Funziona solo l'ingresso compatibile con OpenAI di generativelanguage.googleapis.com: il proxy mette la chiave.
- Il video va ridotto prima a 720×1280 e mandato come dato base64; l'audio come mp3.
- gemini-3.6-flash è il più affidabile ma va spesso in quota; i modelli lite danno verdetti opposti sullo stesso confronto.
- Nei confronti fra due versioni si scambia l'ordine e si tiene solo il verdetto che regge tutte e due le volte.
- Voce di Gemini, Veo e Lyria chiedono l'ingresso nativo e una chiave che non c'è ancora; nel piano gratuito il limite è zero.

## H. La qualità alta, come i generatori migliori (ricerca del 4/12/2026)
Higgsfield in gran parte rivende i modelli grandi degli altri e aggiunge camera pronta, modello per scena e rifinitura.
La distanza dai nostri reel ha tre cause: il modello (5 miliardi contro 14-64), la rifinitura e il suono vero.
La catena aperta che la riduce, tutta in una sola accensione:
1. immagine chiave con Qwen-Image + Lightning; l'ultima immagine solo se lo stato finale conta;
2. Wan 2.2 A14B da immagine a video (modello di flusso «First-Last Frame»), shift 5-8, 720×1280, 81 fotogrammi;
3. bozze a 4 passi con lightx2v e CFG 1, tre varianti per scena; passi pieni con CFG circa 3,5 solo per le scene eroe;
4. SeedVR2 fino a 1080×1920, poi RIFE moltiplicatore 2, poi colore e grana uguali con ffmpeg;
5. sotto, il rumore vero del negozio; Foley di LTX-2.3 solo dove serve; labiale con Wan 2.2 S2V solo per scene parlate.

| Difetto visto | Rimedio |
|---|---|
| il muro che si sposta | una sola frase di camera ferma, stesso sfondo nella prima e nell'ultima immagine |
| arance che si moltiplicano | meno oggetti, mucchio fuori fuoco, frase-àncora sul numero, ultima immagine che lo fissa |
| regalo che cambia carta | prima e ultima immagine con lo stesso pacco |
| mani che si sciolgono, braccia dai bordi | mani fuori campo o ferme, «person, hands, arms» nel negativo |
| volti e scritte che tornano | la parola sta solo nel negativo; inquadrature dall'alto o macro |

I tempi per clip del A14B su 5090 non sono misurati da noi: la prova in coda li misura. Nomi dei file e dei nodi ComfyUI
si controllano al download. Dettagli, fonti e licenze da rileggere: `consegne/social/video-virali/ricerca-qualita-2026-12-04.md`.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — Il preventivo (tre opzioni)
| Opzione | Scheda | Modello | Pezzi | Download | Generazione | Totale |
|---|---|---|---|---|---|---|
| Minima | RTX 5090 | Wan 2.2 5B | 8 clip | ~1,1 $ | ~0,2 $ | ~1,3 $ |
| Media | RTX 5090 | Wan 2.2 5B + foto | 8 clip + 20 foto | ~1,1 $ | ~0,5 $ | ~1,6 $ |
| Ricca | RTX 5090 | Wan 2.2 A14B + rifinitura | un reel da 15 s | ~1,35 $ | ~1,1 $ | ~2,40-2,55 $ (stima; ~1,40-1,55 $ a reel se 4 nella stessa accensione) |
I numeri vengono dalla sezione B: si aggiornano a ogni consuntivo. Il preventivo va nella card con il tetto.

## TOOL 2 — Il giro della scheda
1. Firma presente? Se no, ci si ferma e si accoda la card.
2. Si accende la scheda col programma (`vast-genera.mjs` con `vast/lavoro.py`, o il ponte n8n «AD · Ponte vast.ai»).
   Senza `--via` fa solo il preventivo. Opzioni utili: `--solo foto,voci,clip`, `--clip-filtro <regex>`, `--parte k/n` per più schede,
   `--voce-motore qwen3 --rifai-voci`, `--min-vram` per schede piccole per le sole voci, `--tetto`, `--credito-minimo`.
3. **Una clip di prova**, guardata e giudicata, prima del lotto.
4. Il lotto intero nello stesso giro, modelli già scaricati.
5. **Spegnimento** e verifica che la scheda risulti distrutta, non solo ferma.
6. Consuntivo al centesimo accanto al preventivo; clip su Drive subito.

## TOOL 3 — Le voci
Qwen3-TTS legge il testo intero **in una volta sola**, tre prese; Whisper le trascrive e si tiene quella che dice esattamente
il copione con il ritmo più naturale. Pause di circa 0,3 s tra le frasi. La voce del titolare, se c'è, batte sempre la voce generata.

## TOOL 4 — Il consuntivo nel quaderno
`node cervello/chiusura-loop.mjs registra tecnico-video-ai "<lotto>" "<scorecard>" "<preventivo $ e clip>" "<speso $ e clip tenute>" "#video"`

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- **Le foto Qwen-Image con Lightning.** Circa 1,4 centesimi e meno di un minuto a foto, realistiche. → oro perché il costo è così basso che si può scartare senza rimpianti, e lo scarto alza la qualità.
- **Le voci in una presa sola, scelte con Whisper.** 4 reel in 8 minuti per circa 4 centesimi; da sola 8,5 contro 5 di Kokoro. → oro perché la voce letta tutta insieme ha l'intonazione di una frase vera, non di pezzi incollati. Limite misurato: dentro il video il giudice le dà ancora 4 su 10, quindi la voce vera del titolare resta la prima scelta.

## ❌ SPAZZATURA
- **La clip di prova di Kaggle del 3/12.** 48 minuti per 5 secondi, memoria piena, una scatola scura sullo stipite. → spazzatura perché la strada gratis costava ore di attesa e consegnava un difetto visibile.
- **La prima prova su vast.ai.** 1,17 $ di cui 1,13 $ di traffico. → spazzatura perché si è pagato per scaricare, non per generare: la scheda si sceglie guardando il prezzo del traffico.
- **La voce Kokoro sui reel.** → spazzatura perché Nicola l'ha chiamata «robotica» al primo ascolto: una voce finta rende finto tutto il video.

## 🏆 Pattern vincenti
Firma prima, scheda dopo · clip di prova prima del lotto · movimento piccolo · prompt in positivo · giudice forte · spegnimento verificato · consuntivo accanto al preventivo.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Carburante | A cosa serve | Dove si innesta |
|---|---|---|
| La firma di Nicola con il tetto in dollari | accendere la scheda | sezione F, Tool 2 |
| La scaletta del regista (inquadrature, secondi, movimento) | cosa generare | sezione D |
| Le foto vere o approvate da cui partire | clip da immagine | sezione D |
| I nomi delle chiavi nell'ambiente (mai i valori) | il programma della scheda | Tool 2 |
| Il consuntivo dei giri passati | preventivi veri | sezione B, Tool 1 |

Finché la firma non c'è, il tecnico prepara preventivo e prompt e si ferma lì.

---
*Manutenzione: ogni giro di scheda aggiorna i costi della sezione B; ogni assurdità nuova entra nella sezione D col
rimedio. Gli esiti vanno in `memoria-squadra/tecnico-video-ai.md`.*
