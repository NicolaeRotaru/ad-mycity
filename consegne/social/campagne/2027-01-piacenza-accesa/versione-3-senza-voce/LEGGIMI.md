---
data: 2026-12-05 23:45
tipo: contenuti-social
marchio: mycity
campagna: piacenza-resta-accesa
stato: da_approvare
colore: verde i file. Rosso la pubblicazione
---

# La versione 3 del video del lancio, senza voce: 5 contenuti

> **In due righe.** Sono le stesse frasi della versione 3 del reel del lancio, in 5 pezzi che si capiscono con l'audio spento.
> Un reel muto, un carosello di 8 immagini, un post sul prezzo e due storie animate. Nessuna spesa nuova.

## In parole semplici
Nicola ha chiesto gli stessi contenuti della versione 3 dei video, ma come grafiche o come video senza suono.
La versione 3 è il copione di 14 frasi della seconda riunione, che parla ai titolari di Piacenza.
Comincia con «Il 6 gennaio queste luci si spengono» e finisce con «Scrivici una parola sola: ENTRO. Ti rispondiamo noi».
Qui quelle frasi diventano scritte grandi sopra le stesse immagini vere del video, generate su vast.ai il 5 dicembre.

## Cosa cambia per te
- **Chi scorre senza audio capisce lo stesso.** Esempio: la parrucchiera la sera, col telefono muto. Nel reel ogni frase resta a schermo da 2,3 a 3,8 secondi. Il copione completo dura 26,6 secondi.
- **Hai cinque formati per la stessa campagna.** Il reel va nel feed. Il carosello si salva e si rilegge. Il post del prezzo risponde alla prima domanda del titolare. Le due storie tengono viva la campagna la sera.
- **Le frasi sono quelle della versione 3.** Le due correzioni del 5/12 sera ci sono: «Le consegne le facciamo noi, in bici» e «Ti rispondiamo noi».

## Cosa devi fare
- Guarda i 5 pezzi e rispondi «sì», oppure dimmi quale cambiare.
- La pubblicazione resta tua, insieme al sì al copione della versione 3.

## Cosa non ho verificato
- **Non li ho visti su un telefono vero.** Li ho guardati fotogramma per fotogramma, al computer.
- **Il copione della versione 3 non risulta ancora firmato per intero.** Hai risposto alle tre conferme, ma il «sì» al copione non c'è: questi pezzi escono solo con quello.
- **La scritta sull'AI** è quella standard dei social: «Video creato con l'AI», oppure «Foto creata con l'AI». Nel reel con la voce era «Scene e voce ricostruite», ancora da decidere.

---

## I 5 pezzi

| # | Cartella | Formato | Cosa dice |
|---|---|---|---|
| 1 | `1-reel-muto/` | reel 1080×1920, 26,6 s, senza audio | tutto il copione, una frase per scena, sulle clip vere |
| 2 | `2-carosello/` | 8 immagini 1080×1350 | la stessa storia, una frase per immagine |
| 3 | `3-post-prezzo/` | post 1080×1350 | «Se non vendi, non paghi», col 10% anche dei clienti di sempre |
| 4 | `4-storia-vetrina/` | storia 6 s, muta | la vetrina accesa nella via buia, poi l'invito a scrivere ENTRO |
| 5 | `5-storia-negozio-chiuso/` | storia 6 s, muta | gli ordini a negozio chiuso e le consegne in bici fatte da noi |

Didascalie, testo per TikTok, hashtag e primo commento stanno nel `testi.md` di ogni cartella.

## Dettagli tecnici
- Copione: ramo `claude/video-clip-vere-179643105311725`, `video-sponsorizzato/FRASI-E-VOCE-2.md` e `prove-voce/copione-frasi3.json`.
- Immagini: `clip-vere-2026-12-05/` dello stesso ramo, già pagate. `prepara_v3.py` le porta nello studio social come fotogrammi 1080×1920 a 30 al secondo (`video-ai/<id>/`) e foto (`foto-ai/<id>.jpg`). Quelle cartelle restano fuori da git.
- Difetti delle clip già tolti: l'insegna storta della bottega è tagliata in alto, e così il mento del commesso nel banco. Lo schermo del telefono, che mostrava un negozio di vestiti, è sfocato. La serranda è presa solo nei primi 2,3 secondi, prima della mano che spunta, e rallentata. La clip della consegna davanti a una casa americana è scartata. Per le storie, vetrina e telefono sono rallentati a 6 secondi, così lo sfondo non si ferma.
- Montaggio: `node rendi.mjs --calendario <questa cartella>/calendario.json --out <cartella>` da `creativi/studio-social`. Il calendario lo scrive `scrivi-calendario.py`. Il reel con la musica del motore (`reel.mp4`) esce dallo stesso comando e non è qui, perché è stato chiesto il video muto.
- Su «ti ordinano» il motore mette il disegno del sacchetto alla porta al posto della foto, nella terza immagine del carosello e nella quarta scena del reel. Il motivo: nello studio non ci sono le schermate del sito, e un oggetto vuoto vale come «ci sono» (`rendi.mjs`, `schermate`).
- Controlli: `controlla-reel.mjs` verde sul reel (prima inquadratura 2,37 s, mediana 3 s). `controlla-calendario.mjs` rosso solo sulle regole del giorno: nomi dei pezzi, ore delle storie, un pezzo nel feed al giorno. Questi 5 sono pezzi da scegliere, non una giornata di calendario.
- Fatti usati: `pricing.commissione`, `pricing.mycity_gratuita`, `consegna.promessa` (registro dei fatti).
