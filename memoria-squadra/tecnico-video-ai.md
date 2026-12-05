---
tipo: quaderno-memoria
reparto: tecnico-video-ai
---

# 🧠 Quaderno di tecnico-video-ai
> Cosa ho imparato. Leggi all'inizio, aggiungi un ESITO alla fine di ogni lavoro.
> Formato: AAAA-MM-GG · contesto · cosa ha funzionato o no · numero · lezione · #tag

## Esiti
- 2026-12-05 08:17 · Quinto tentativo delle clip vere su RTX 6000 Ada da 49 GB (5/12 07:59-08:14) · V4 C4 A4 K5 I4 M3 E3 (media 3.86) · atteso 8 immagini chiave e 8 clip entro 2,25 $ → reale 8 immagini chiave fatte e realistiche (40 s la prima, 5 s le altre); la prima clip va in OutOfMemory perché il ModelPatcher vecchio (torch 2.7) lascia 8-12 GB del Wan high noise caricati al load del low noise; costo 0,43 $ (0,30 di traffico), totale 0,93 $; lezione: con torch 2.7 ComfyUI va avviato con --disable-smart-memory · #vast #comfyui #vram #lancio
- 2026-12-05 07:55 · Quarto tentativo delle clip vere col compilatore aggiunto (5/12 07:43-07:53) · V4 C4 A4 K5 I3 M3 E3 (media 3.71) · atteso ComfyUI parte e genera le 8 immagini chiave e le clip entro 2,30 $ → reale ComfyUI parte in 6 s e i modelli scendono in 4,5 minuti, ma alla prima immagine la RTX 5090 da 32 GB finisce la memoria (Qwen-Image 20,4 GB + lettore del testo 7,9 GB + LoRA); costo 0,09 $, totale 0,49 $; lezione: la memoria video si calcola su modello + lettore del testo, non sul modello più grosso × 1,4 · #vast #comfyui #vram #lancio
- 2026-12-05 03:16 · Lancio vero delle clip dei negozi, tre tentativi su vast.ai dentro la firma da 3 $ (5/12 01:16-02:58) · V3 C4 A4 K5 I3 M3 E3 (media 3.57) · atteso clip vere generate e video montato entro 2,60 $ → reale nessuna clip: 1° ponte irraggiungibile (porta dell'host), 2° registro perso, 3° ComfyUI morto in 3 s per il compilatore C mancante nell'immagine runtime; speso 0,3745 $ in tutto, ogni scheda distrutta; lezione: l'avvio del ComfyUI vero va provato sulla scheda prima del lancio lungo, e un ComfyUI finto non vede quello che manca all'immagine · #vast #comfyui #triton #lancio
- 2026-12-05 00:33 · Prova pagata da 0,20 $ del lancio della scheda (4/12 23:49): programma ucciso dopo il noleggio · V5 C5 A4 K5 I3 M4 E4 (media 4.29) · atteso scheda distrutta dal ponte entro 35 minuti, circa 0,10 $, massimo 0,18 $ → reale distrutta da sola in 21 minuti (00:10:06), 0,094 $; la chiave dell'istanza basta; l'elenco v0 delle istanze torna vuoto, si legge v1 · #vast #tetto #prova-pagata
- 2026-12-04 15:34 · Generatore di video: correzione dei 19 difetti del primo collaudo indipendente (scheda, conto, giudice, montaggio) · V5 C4 A5 K5 I3 M4 E4 (media 4.29) · atteso 19 difetti chiusi, ognuno con una prova che diventa rossa se torna → reale 73 prove verdi e prova finta verde; secondo collaudo a due lenti lanciato per vedere se regge · #generatore #collaudo #vastai
- 2026-12-04 12:17 · Nascita del senior nella squadra video (richiesta di Nicola del 4/12) e consuntivo dei giri su vast.ai del 3-4/12 · V4 C3 A3 K4 I3 M3 E3 (media 3.29) · atteso clip e foto a pochi centesimi → reale speso 7,32 dollari su 10 firmati; prima prova 1,17 di cui 1,13 di download (circa 94 GB); foto 1,4 centesimi, clip 187 s: la scheda si sceglie col prezzo del traffico · #squadra-video
