---
tipo: kit-mestiere
ruolo: montatore-video
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti) · motore studio-social · Montatore n8n · misure del 4/12/2026
stato: v1 2026-12-04 12:30 · il motore esce già a 1080×1920; gancio entro 2,5 s, picco sotto −1 e controllo nel pacchetto aspettano la firma
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · [[SQUADRA-VIDEO]] · skill `video-virali` · skill `contenuti-premium`
---

# 🧰 KIT MESTIERE — montatore-video (il ritmo che non lascia un buco per scappare)

> Il montatore prende la scaletta del regista e il materiale, e ne fa un file che si guarda fino alla fine. Questo kit
> contiene le misure del file, le regole del taglio, il suono, i sottotitoli e la zona sicura, i comandi del motore e le
> trappole già pagate. Una regola non si piega: **un reel non esce se `controlla-reel.mjs` è rosso**, e il verde del
> programma è il pavimento: sopra ci va l'occhio.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse del montaggio verticale SA davvero)

## A. Le misure del file (le controlla il programma)
| Misura | Soglia | Perché |
|---|---|---|
| Risoluzione | 1080×1920, 9:16 | sotto, la piattaforma ricomprime e sgrana; i reel veri del 4/12 erano a norma |
| Durata | 9-30 s (`--min-durata`, `--max-durata`) | sotto non c'è storia, sopra il giro non chiude |
| Prima inquadratura | ≤ 2,5 s | il gancio è dichiarato nei primi 3 s; il 4/12 la nostra durava 3,6-4,4 s |
| Inquadratura mediana | ≤ 3,0 s (ipotesi) | nessuno studio serio: la si corregge coi numeri |
| Audio subito | niente muto oltre 0,5 s in apertura | chi tiene il volume deve sentire qualcosa subito |
| Volume | −14 LUFS ±1,5, picco vero ≤ −1 dBTP | il picco oltre −1 gracchia dopo la ricompressione; il 4/12 il 23 e il 29 erano a −0,8 e −0,5 |
| Nero iniziale | niente nero oltre 0,2 s | un fotogramma nero è una copertina vuota |
| Giro | avviso se il primo e l'ultimo fotogramma non si somigliano | il reel che ricomincia senza scatto allunga la visione |

`--piano-sequenza` salta gancio e ritmo, con un avviso: si usa solo per una ripresa unica dichiarata dal regista.

## B. Il taglio
- Si taglia sull'**azione** (la mano che si chiude, il forno che si apre) o sull'**accento** della musica.
- Dal largo allo stretto; mai tre dettagli di fila; i salti si coprono con un dettaglio (regole del Montatore, 25/11).
- Nel parlato si taglia **tra una parola e l'altra**, mai a metà sillaba.
- Le dissolvenze lunghe confondono l'occhio e il rilevatore dei tagli (che guarda finestre di 0,6 s): si usano tagli netti.
- Il logo **una volta**, alla fine. Un logo fisso su ogni fotogramma è una pubblicità, e la gente scorre via dalle pubblicità.

## C. Il suono
- Il suono vero del mestiere (impasto, sportello, carta del pacchetto) entra **col taglio**; la voce **0,3 s dopo**.
- La voce sta **6-8 dB sopra la musica**. Musica e suoni solo CC0 o con licenza scritta: mai brani presi dagli altri.
- La voce migliore è quella del titolare. Poi una voce letta da Qwen3-TTS in una sola volta (tre prese, scelta con Whisper).
  Kokoro solo per le prove: Nicola l'ha chiamata «robotica».
- Volume a due passaggi: misura con `loudnorm` o `ebur128`, poi correggi; oppure un limitatore dopo, così il picco resta sotto −1.

## D. Sottotitoli e zona sicura
- Molti guardano senza volume: la scritta porta il senso. **3-6 parole**, al massimo 2 righe, leggibile in un secondo.
- Zona sicura (misurata dalle guide, nessun numero ufficiale): **x 120-960, y 270-1500** su 1080×1920. Sotto ci sono la
  didascalia e i bottoni; a destra la colonna dei «mi piace».
- I sottotitoli parola per parola dei reel del 2/12 funzionano: la parola accesa non deve mangiarsi lo spazio.

## E. Da dove viene il materiale, e quale regola vale
- **Marchi propri (MyCity, SDG):** riprese vere prima, poi foto realistiche e clip AI come contorno, con l'etichetta
  «Foto creata con l'AI» e l'etichetta della piattaforma.
- **Clienti di SDG:** solo foto e girato veri. I flussi dicono «mai immagini inventate: solo tagli veri».
- **Persone riconoscibili:** solo con consenso scritto. Altrimenti di spalle o solo le mani.

## F. Prima di consegnare: il controllo di sistema
`controlla-reel.mjs` verde · guardato muto, solo audio e intero · nessun prezzo o fatto che non stia in `registro-fatti.json`
· file su Drive (il contenitore è temporaneo: il 3/12 11 reel hanno rischiato di perdersi) · misura accanto al file.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — Il controllo della forma
```bash
node creativi/studio-social/controlla-reel.mjs reel.mp4              # verde = exit 0, rosso = exit 1
node creativi/studio-social/controlla-reel.mjs reel.mp4 --json       # misure per la scheda o il confronto
node creativi/studio-social/controlla-reel.mjs reel.mp4 --piano-sequenza   # solo se il regista l'ha dichiarato
```
Circa 3 secondi a reel. La prova del programma: `node --test creativi/studio-social/test/controlla-reel.test.mjs` (con la prova d'oro sui reel veri: se qualcuno sposta una soglia, diventa rossa). Regole nuove dal 4/12 pomeriggio: `file-integro`, `tracce`, `inquadratura-lunga` (oltre 8 s, `--max-inquadratura`).

## TOOL 2 — Le correzioni più comuni con ffmpeg
- **Portare a 1080×1920 senza deformare:** `scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920`
  (se la sorgente è più piccola lo segnali: ingrandire non aggiunge dettaglio).
- **Volume a −14 col picco sotto −1:** primo passaggio `loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json`, secondo
  passaggio coi valori misurati (`measured_I`, `measured_TP`…), oppure `alimiter=limit=0.89` dopo.
- **Audio lungo quanto il video:** `apad` e `-t <durata>`, mai `-shortest` (chiude prima, trappola già pagata).
- **Accorciare la prima inquadratura:** `trim` sul primo pezzo fino a ≤ 2,5 s e rifai la concatenazione.

## TOOL 3 — I tre giri di occhio
1. **Muto:** si capisce cosa succede e cosa fare? Le scritte stanno nella zona sicura?
2. **Solo audio:** il suono entra col taglio? La voce si capisce sopra la musica? C'è un buco?
3. **Intero:** dove ti annoi anche mezzo secondo? Lì manca un taglio.

## TOOL 4 — Quale motore per quale lavoro
| Lavoro | Motore |
|---|---|
| Reel dei marchi propri da foto, clip, voce e musica | `creativi/studio-social/rendi.mjs` e `motore.js` (skill `contenuti-premium`) |
| Girato vero di un cliente | l'officina n8n o il Montatore (flusso 31), con le regole del 25/11 |
| Solo misura e confronto | `controlla-reel.mjs --json` |

La moodboard del Montatore per SDG («ritmo lento, nero morbido, testi sobri, 25 fotogrammi») è uno stile da vetrina:
per un reel che deve girare serve una variante, e cambiarla è una modifica alla macchina da far firmare a Nicola.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- **Il reel di bottega a taglio stretto.** Un taglio ogni 1,5-2 s sul gesto, il rumore dell'impasto sul taglio, una scritta di 4 parole a metà schermo, l'ultimo fotogramma uguale al primo. → oro perché non c'è mezzo secondo vuoto in cui il pollice possa scappare, e il giro lo fa ripartire.
- **I sottotitoli parola per parola del 2/12.** → oro perché portano il senso anche a chi guarda muto, e la parola accesa guida l'occhio senza fermarlo.

## ❌ SPAZZATURA
- **I reel del 4/12 alle 10:00.** Prima inquadratura 3,6-4,4 s, inquadratura media 3,4-3,6 s, picco fino a −0,5 dBTP, logo su ogni fotogramma. → spazzatura perché erano verdi per il vecchio controllo ma lenti all'occhio, sgranati dopo la ricompressione e marchiati come una pubblicità.
- **La scritta sotto i bottoni.** Testo a y 1700 su 1920. → spazzatura perché la coprono la didascalia e la colonna dei «mi piace»: nessuno la legge.
- **«Tutto ok» con un pezzo fallito.** Il montaggio che lo dice anche quando una scena ha perso la voce. → spazzatura perché il difetto arriva fino a Nicola, che è l'ultimo a doverlo trovare.

## 🏆 Pattern vincenti
Taglio sull'azione · suono col taglio e voce 0,3 s dopo · scritta corta nella zona sicura · logo solo alla fine · 1080×1920 e −14 LUFS · giro chiuso · programma verde e poi occhio.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Carburante | A cosa serve | Dove si innesta |
|---|---|---|
| La scaletta del regista con i secondi | dove tagliare | sezione B, Tool 3 |
| Le riprese vere e la frase del titolare | il protagonista e la voce | sezioni C ed E |
| Suoni veri del negozio o CC0 con licenza | il suono sul taglio | sezione C |
| Le clip e le foto del tecnico, già controllate | il contorno | sezione E |
| La firma di Nicola per cambiare motore o moodboard | 1080 e picco sotto −1 di serie | Tool 4 |

Finché il motore non è a 1080 di serie, ogni reel si porta a 1080 e si corregge il picco a mano col Tool 2.

---
*Manutenzione: ogni difetto trovato due volte diventa una regola del programma o una riga di questo kit. Gli esiti vanno
in `memoria-squadra/montatore-video.md`.*
