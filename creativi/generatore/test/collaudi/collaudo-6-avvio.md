---
data: 2026-12-05 02:53
oggetto: controllo corto della riparazione dell'avvio di ComfyUI sulla scheda (scheda/avvia.sh, scheda/lancio.sh, N1 in esegui.py e ponte.py)
collaudatore: qa (chi ha costruito non collauda)
codice collaudato: commit 6f671a769 sul ramo claude/video-clip-vere-179643105311725
copia delle prove: /tmp/claude-0/s/918036872645/scratchpad/collaudo-4/ (gen6, gen6-mont, montaggio6.mjs) e /tmp/claude-0/s/918036872645/scratchpad/collaudo-6/
verdetto: si rilancia, col lavoro rigenerato a 2,65 $, con --tetto 2.65 --credito-minimo 19 --max-prezzo 0.7, due controlli sul registro e la sveglia a 3 ore e 50 dal noleggio
---

# Controllo corto: l'avvio di ComfyUI (5/12)

> **In breve.** Le riparazioni non toccano i soldi: in tutti e sei i casi la scheda finta viene distrutta e la spesa resta sotto il tetto.
> Si può rilanciare con `--tetto 2.65 --credito-minimo 19 --max-prezzo 0.7`, guardando il registro in due momenti.

## In parole semplici

Stanotte la scheda si è accesa, ma ComfyUI non ha risposto. ComfyUI è il programma che fa i video sulla scheda. Il suo registro non è tornato a casa, quindi non sappiamo perché.
Il tecnico ha cambiato tre cose: i registri tornano sempre a casa, un ComfyUI morto non si aspetta più, e la versione di torch resta quella dell'immagine. torch è la libreria che fa lavorare la scheda video.

Ho rimontato la catena intera sul codice nuovo, con un vast.ai finto e un ComfyUI finto. Questa volta passa anche dalla parte che installa e accende ComfyUI, che nei montaggi di prima saltavo.
Sei casi, e in tutti la scheda è stata distrutta: normale, guardiano, silenzio, «a mano», ComfyUI che muore subito, ComfyUI lento per 300 secondi.
Quando ComfyUI muore, la scheda si chiude in 43 secondi e il suo registro arriva a casa con l'errore dentro.

L'attesa massima di ComfyUI è di 600 secondi. Per esempio, a 0,656 $ all'ora costa 0,109 $; a 0,7 $ all'ora 0,117 $.

## Cosa cambia per te

Puoi rilanciare. Se ComfyUI cade di nuovo, questa volta sapremo il perché: il suo registro torna a casa in ogni caso, e l'ho visto arrivare.
Il tetto da 2,65 $ regge: il programma si ferma a 2,45 $, il guardiano distrugge a 2,65 $.
Restano 2,711 $ dei 3 firmati, quindi c'è un margine di 6 centesimi.

## Cosa devi fare

- **Rigenerare il lavoro a 2,65 $:** `node genera.mjs prepara piani/lancio-piacenza-accesa.json --tetto 2.65 --cartella lavori/lancio-accesa`
- **Lanciare** con `--tetto 2.65 --credito-minimo 19 --max-prezzo 0.7 --via`.
- **Primo controllo, a 10 minuti dal noleggio.** Dopo «Noleggiata» deve esserci «Accesa in … s». Se manca, ferma il programma con `kill -TERM`: distrugge la scheda.
- **Secondo controllo, a 30 minuti da «Lavoro lanciato».** Se lo stato dice ancora «(prepara)», ferma il programma allo stesso modo. Un'installazione bloccata non ha un limite suo: senza questo controllo si pagherebbe fino a 2,45 $ per niente.
- **La sveglia** all'ora di «Noleggiata» più 3 ore e 50. Vale se la riga «PREZZO VERO» dice al massimo 0,66 $ all'ora. Sopra quel prezzo usa la formula: ora del noleggio più (2,55 − traffico) diviso il prezzo. Per esempio, a 0,7 $ all'ora fa 3 ore e 38.

## Cosa non ho verificato

- **Niente su vast.ai vero.** Nessuna lettura in questo giro, nemmeno credito e offerte.
- **ComfyUI vero e torch vero** non girano qui: pip, torch e ComfyUI sono finti nel montaggio. Ho provato le uscite, non l'installazione.
- **I requisiti li ho letti, non installati.** Nessuno chiede un torch diverso dalla 2.7.1. Ma `comfy-kitchen` 0.2.42 è un pacchetto compilato che non dichiara da quale torch dipende. Se è compilato per un torch più nuovo, l'errore comparirà in comfy.log, non in pip.log.
- **Le prove del tecnico** (251) non le ho rifatte.

---

## Dettagli tecnici

### 1. I soldi: il montaggio in sei casi

Catena vera (`lancia.mjs` → onstart → `ponte.py` → `lancio.sh` → `avvia.sh` due volte → guardiano → `esegui.py` → sonda) sul codice 6f671a769. Il lavoro è rigenerato a tetto 2,65; il programma gira con `--tetto 2.65 --credito-minimo 19 --max-prezzo 0.7 --via`.
Rispetto ai montaggi del 5/12 la seconda chiamata di `avvia.sh` va fino in fondo. `git clone` è tolto, `pip` è un finto che scrive nel registro, torch è un modulo finto (2.7.1+cu128, CUDA 12.8). `main.py` è un ComfyUI finto che parte subito, muore subito, o tace 300 s e poi parte.

| Caso | Cosa succede | Distrutta | Spesa |
|---|---|---|---|
| normale | uscita 1 (il lavoro finto finisce il suo minuto: atteso) in 102 s, 32 file scaricati; comfy.log, pip.log e guardiano.log a casa | sì, una DELETE del programma, «Nessuna macchina rimasta accesa» | ~0,21 $, quasi tutto traffico finto a 0,0026 $/GB |
| guardiano | DELETE del guardiano, poi «La macchina 999 non esiste più», uscita 3 in 52 s | sì | sotto 0,25 $ |
| silenzio | programma ucciso con `kill -9`; il ponte distrugge 15 s dopo, `spento-per-silenzio.txt` c'è; il lancio dopo trova il blocco, riceve il 404, scrive «non esiste più» e archivia il blocco (`blocco-silenzio.morto-202612050146`) | sì | sotto 0,25 $ |
| a mano | «LA SCHEDA DICE «a-mano…»… Non vado avanti», uscita 3 in 28 s | sì | sotto 0,25 $ |
| ComfyUI muore subito | avvia.log: «ComfyUI è MORTO dopo 2s» e la coda di comfy.log con l'errore; `fine.json` uscita 1; il programma lo vede al giro dopo, scarica, distrugge; uscita 1 in 43 s; comfy.log a casa con l'errore dentro | sì | ~0,21 $ |
| ComfyUI lento 300 s | avvia.log: «vivo ma non risponde ancora» ogni 30 s, poi «ComfyUI pronto dopo 299s»; il lavoro gira, 32 file scaricati; uscita 1 in 403 s; nel frattempo il programma scrive «ancora qui (speso ~0.26 $…)» | sì, una DELETE del programma | ~0,27 $ (0,20 traffico finto + 0,07 di tempo) |

Dopo ogni caso: nessun processo rimasto (ponte, sonda, guardiano, esegui, ComfyUI finto).

**L'attesa di 600 s.** Il giro fa 600 passi da 1 s, più un `curl` e un `kill -0` per passo: circa 606 s.
A 0,656 $/h fa 0,109 $, a 0,66 fa 0,110, a 0,70 fa 0,117. Il programma tollera fino a 0,875 $/h col massimo a 0,7: lì sarebbero 0,146 $.

**Un buco vecchio, non nato qui (minore per la spesa, grave per lo spreco).** Il `curl -sf` del giro di attesa non ha un tempo massimo. Lo stesso vale per `git clone` e `apt-get`. Se uno di questi si pianta, `avvia.sh` resta fermo. La sonda però continua a scrivere ogni 15 s, quindi il programma non vede il silenzio. Il programma si ferma solo a 2,45 $, il guardiano a 2,65 $: dentro il tetto, ma tutto speso per niente.
Riparazione: `curl -sf --max-time 5`; in `lancia.mjs` una fermata se lo stato resta «(prepara)» oltre 30-40 minuti. Finché manca, vale il secondo controllo a 30 minuti.

**Una cosa vista per caso (minore).** Se un registro non c'è sulla scheda, il programma salva come file la risposta d'errore del ponte, `{"errore": "manca"}`. Il file sembra un registro, ma è vuoto di fatti. Riparazione: non salvare il corpo di una risposta d'errore.

### 2. N1: il 404 non vuol dire più «sparita». Nessun giro infinito muto

- **Guardiano**, provato contro un vast.ai finto che risponde sempre 404, con `--riprova-s 1`. In 7 s: 7 DELETE, tutte «NON riuscita (vast.ai ha risposto 404)». L'ultima difesa è partita una volta sola, al terzo tentativo. Il guardiano resta vivo e riprova. In produzione riprova ogni 20 s, e l'ultima difesa (`kill -TERM 1`) arriva dopo circa 60 s.
- **Ponte**: ora il 404 passa per lo stesso ramo di un errore qualsiasi. Fa 6 tentativi a 10 s, poi `kill -TERM 1`, e ricomincia dopo il silenzio successivo (20 min).
- **«La scheda è già sparita ma loro riprovano»** non può succedere: guardiano e ponte vivono dentro il contenitore e muoiono con lui. Un 404 a contenitore vivo vuol dire id o indirizzo sbagliati. In quel caso `kill -TERM 1` arriva, e dal computer arriva anche il sensore del programma (guardiano scaduto da 2 minuti e scheda che risponde).
- **`lancia.mjs`** non è cambiato sul 404: «non esiste più» e si va avanti. Il blocco del lancio morto viene archiviato (caso silenzio, sopra). Il controllo finale sull'elenco v1 resta la rete sotto.

### 3. L'uscita 7

La riga (avvia.sh, riga 127):
`python3 -c "import sys, torch; ok = torch.cuda.is_available(); …; sys.exit(0 if ok else 7)" || { grosso "❌ torch non vede nessuna GPU…"; exit 7; }`

- Gira nello stesso ambiente da cui parte ComfyUI, una riga prima. Se torch qui non vede la scheda, non la vedrebbe nemmeno ComfyUI. Il lavoro lì girerebbe sul processore, cioè non finirebbe mai e brucerebbe il tetto. L'uscita 7 trasforma un lancio perso in una fermata da pochi centesimi.
- **Senza `CUDA_VISIBLE_DEVICES`** non fallisce: quando la variabile manca, CUDA vede tutte le schede. Fallisce se la variabile è vuota o punta a un numero che non esiste nel contenitore. Anche in quel caso ComfyUI fallirebbe allo stesso modo.
- **Driver troppo vecchio per CUDA 12.8**: `is_available()` torna falso, ed è giusto fermarsi. Il programma cerca già solo schede con `cuda_max_good` ≥ 12.8.
- **Falso allarme possibile, raro**: un errore passeggero di avvio del driver nei primi secondi del contenitore. Riparazione proposta: tre tentativi a 10 s prima dell'uscita 7.
- **Messaggio fuorviante**: anche un'eccezione qualsiasi (per esempio dentro `get_device_name`) finisce in «torch non vede nessuna GPU». Il traceback però resta in avvia.log, che torna a casa.
- **Cosa la riga non vede**: una scheda troppo nuova per la build di torch (il caso «no kernel image»). Lì `is_available()` dice vero e l'errore arriva dopo, in comfy.log. Con 2.7.1+cu128 la RTX 5090 è coperta.

### 4. torch 2.7.1: i requisiti ai commit fissati

Scaricati da raw.githubusercontent.com: ComfyUI 46cae1d `requirements.txt` (36 righe), Frame-Interpolation 26545cc `requirements-no-cupy.txt`, SeedVR2 f736211 `requirements.txt`. Lette le dipendenze da pypi.org.

- **Nessuno chiede un torch diverso dalla 2.7.1.** I tre file scrivono `torch` e `torchvision` senza versione.
- **I minimi delle dipendenze sono tutti sotto la 2.7.1**: kornia 0.9.2 chiede torch ≥ 2.5.1; rotary-embedding-torch 0.9.2 ≥ 2.4; peft 0.22 ≥ 1.13; torchsde 0.2.6 ≥ 1.6; spandrel 0.4.2 nessun minimo. transformers 5.26 chiede torch ≥ 2.6, ma solo come extra.
- `requirements-no-cupy.txt` non viene filtrato per torch, a differenza degli altri due. Coi vincoli è innocuo.
- **Non verificato**: `comfy-kitchen` 0.2.42 (ruote compilate cp310, cp311, abi3) e `comfy-aimdo` 0.6.0 non dichiarano torch. Se sono compilati contro un torch più nuovo, falliscono all'avvio di ComfyUI, e lo dirà comfy.log.
- **Rischio vecchio, non di torch**: OpenCV arriva da tre pacchetti diversi. Frame-Interpolation porta `opencv-contrib-python` (oggi la 5.1), SeedVR2 porta `opencv-python` (5.1, che tira numpy ≥ 2), poi `avvia.sh` mette `opencv-python-headless` < 5. Scrivono tutti nella stessa cartella `cv2`. Da guardare in pip.log e in esegui.log, se il riconoscimento dei volti si lamenta.

### 5. Verdetto e comando

```
cd creativi/generatore
node genera.mjs prepara piani/lancio-piacenza-accesa.json --tetto 2.65 --cartella lavori/lancio-accesa
NODE_USE_ENV_PROXY=1 setsid nohup node lancia.mjs lavori/lancio-accesa --tetto 2.65 --credito-minimo 19 --max-prezzo 0.7 --via > lancio-accesa.log 2>&1 < /dev/null &
```

Orari dal noleggio, sulla scheda tipo da 0,656 $/h:

| Momento | Spesa | Ora |
|---|---|---|
| il programma si ferma | 2,45 $ | 3h43 |
| sveglia | 2,55 $ | 3h53 |
| il guardiano distrugge | 2,65 $ | 4h02 |
| finiscono i 2,711 $ rimasti | 2,711 $ | 4h07 |

A 0,7 $/h: 3h29, 3h38, 3h46, 3h52. Consiglio la sveglia a 3h50 sulla scheda tipo; sopra 0,66 $/h usa la formula `(2,55 − traffico) / prezzo`.
