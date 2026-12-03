# Fabbrica di clip video gratis sul PC di Nicola (MyCity)

> **ARCHIVIATO il 2026-12-03 12:50.** Nicola: «ora creeremo contenuti video solo con vast, gli altri generatori non servono più».
> Le clip si fanno su vast.ai: la strada nuova è nella skill `contenuti-premium`. Questo foglio resta come storia.

> **In due righe.** Nove foto dei reel diventano nove clip video da 5 secondi, fatte gratis dalla scheda grafica del tuo PC. Tu prepari le foto e lanci Claude Code, lui fa il resto.

## In parole semplici
Questo foglio è il compito da dare a Claude Code sul tuo computer, nella cartella «mycity ai».
Esempio: la foto della saracinesca nella nebbia diventa una clip in cui la nebbia si muove e il lampione tremola.

## Cosa cambia per te
I reel eroe hanno clip video vere senza spendere i 25 euro dell'AI Gateway. Il PC resta occupato finché le clip non sono finite.

## Cosa devi fare
Salva le 9 foto dalla pagina del kit nella cartella `foto/`. Poi apri Claude Code in quella cartella e dagli questo foglio. Alla fine ti dice lui dove mettere le clip.

## Cosa non ho verificato
Non so che scheda grafica ha il tuo PC: senza una NVIDIA il lavoro si ferma al primo passo. Non ho provato il modello Wan 2.2 su un computer vero.

## Le istruzioni per la sessione sul PC

Sei Claude Code sul computer di Nicola, nella cartella «mycity ai». Parla in italiano semplice.
Obiettivo: trasformare 9 foto in 9 clip video di 5 secondi con un modello AI aperto e gratuito, usando la scheda grafica di questo PC.
Le clip servono ai reel dei social di MyCity e SDG. Le monta un'altra sessione, nel cloud.

## Regole
- Lavora solo dentro questa cartella. Non cambiare impostazioni del sistema e non installare driver: se servono, fermati e chiedi a Nicola.
- Non cancellare mai niente: archivia in `archivio/`.
- Solo software gratuito e con licenza che permette l'uso commerciale. Modello consigliato: **Wan 2.2 TI2V-5B** (licenza Apache 2.0). Se non regge, usa LTX-Video.
- Prima di ogni scaricamento grande (più di 5 GB), di' a Nicola quanto pesa e quanto spazio resta.

## Passi
1. **Controlla la macchina**: sistema operativo, scheda grafica, memoria video, RAM e spazio libero su disco. La memoria video si legge con `nvidia-smi`. Servono circa 40 GB liberi. Scrivi a Nicola cosa hai trovato, in una riga.
   - NVIDIA con almeno 12 GB di memoria video: Wan 2.2 TI2V-5B a 720×1280.
   - NVIDIA con 8-12 GB: Wan 2.2 in versione compressa (GGUF Q4/Q5) a 480×832, poi ingrandimento a 1080×1920 con ffmpeg.
   - Nessuna NVIDIA: fermati e dillo a Nicola.
   - Con 16 GB di RAM il codificatore del testo va in versione compressa (fp8 o GGUF), altrimenti la memoria non basta.
2. **Installa** il modo più solido per questa macchina. Consigliato: ComfyUI con il nodo ComfyUI-GGUF. Su Windows usa la versione «portable». Servono i modelli Wan 2.2 TI2V-5B, il suo VAE e il codificatore umt5, dai repository ufficiali su Hugging Face. Tutto dentro questa cartella. Serve anche ffmpeg.
3. **Prepara tre cartelle**: `foto/`, `clip/` e `archivio/`. In `foto/` Nicola salva le 9 foto dalla pagina del kit, coi nomi già giusti. In `clip/` vanno le clip finite.
4. **Una clip di prova** con la prima voce dell'elenco qui sotto. Parti dalla foto, che è il primo fotogramma, e usa la frase come descrizione del movimento: 5 secondi, verticale 9:16, senza audio, nessuna scritta. Di' a Nicola quanto ci ha messo e quanta memoria ha usato.
5. **Tutte le altre**, una dopo l'altra, senza fermarti. Ogni clip va in `clip/<id>.mp4` (stesso nome della foto), alla risoluzione più alta che la scheda regge.
6. **Alla fine** scrivi a Nicola quante clip sono riuscite e quanto tempo ci è voluto. Poi digli: «Copia la cartella clip in Google Drive e manda il link alla sessione MyCity».
7. Lascia nella cartella un file `COME-RIFARLO.md`, con i comandi per rifare le clip la prossima volta con un elenco nuovo.

## Le 9 clip (foto + movimento)
Aggiungi sempre a ogni frase: "photorealistic, no text, no letters, no logos, no identifiable faces".
```json
[
 {
  "id": "mc1203v-a",
  "foto": "foto/mc1203v-a.jpg",
  "prompt": "Slow push-in on a closed roller shutter at dusk, light mist drifting under the arcade, streetlight flickering softly, 5 seconds, photorealistic, no text, no faces"
 },
 {
  "id": "mc1206v-a",
  "foto": "foto/mc1206v-a.jpg",
  "prompt": "Hands passing a steaming bowl across a family table, steam curling up, slow motion, warm Sunday light, 5 seconds, photorealistic, no text, no faces"
 },
 {
  "id": "mc1206v-b",
  "foto": "foto/mc1206v-b.jpg",
  "prompt": "Slow aerial drift over a misty river plain at dawn, poplars emerging from the fog, 5 seconds, photorealistic, no text, no faces"
 },
 {
  "id": "mc1210v-a",
  "foto": "foto/mc1210v-a.jpg",
  "prompt": "Extreme macro, a wooden spoon slowly sinking into a thick creamy spread in a glass jar, ASMR slow motion, 5 seconds, photorealistic, no text, no faces"
 },
 {
  "id": "mc1212v-a",
  "foto": "foto/mc1212v-a.jpg",
  "prompt": "Very slow push-in into a dark bedroom lit by a small nightlight, curtains moving slightly, 5 seconds, photorealistic, no text, no faces"
 },
 {
  "id": "sdg-2026-12-04-v1",
  "foto": "foto/sdg-2026-12-04-v1.jpg",
  "prompt": "Slow push-in over the shoulder of a person on a sofa scrolling a glowing phone at night, 5 seconds, photorealistic, no text, no faces"
 },
 {
  "id": "sdg-2026-12-06-v1",
  "foto": "foto/sdg-2026-12-06-v1.jpg",
  "prompt": "Close-up, hands picking up a phone next to a coffee cup on a Sunday morning, soft light, 5 seconds, photorealistic, no text, no faces"
 },
 {
  "id": "sdg-2026-12-10-v1",
  "foto": "foto/sdg-2026-12-10-v1.jpg",
  "prompt": "Macro, a metal shutter rolling up at dawn, warm light flooding in, metallic texture, 5 seconds, photorealistic, no text, no faces"
 },
 {
  "id": "sdg-2026-12-14-v1",
  "foto": "foto/sdg-2026-12-14-v1.jpg",
  "prompt": "Slow push-in on a phone on a dark counter glowing with a single star, neon reflections, 5 seconds, photorealistic, no text, no faces"
 }
]
```
