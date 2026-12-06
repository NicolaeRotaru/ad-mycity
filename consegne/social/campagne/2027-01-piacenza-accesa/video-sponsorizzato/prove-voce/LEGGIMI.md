---
data: 2026-12-04 19:20
tipo: prove-voce
---

# Le prove della voce del video dei negozi

**In parole semplici.** Nicola ha detto che la voce del video sembra robotica: piatta, senza emozione, con le parole mangiate. Qui ci sono cinque voci nuove, con le stesse frasi del video. Si ascoltano e se ne sceglie una.

**Cosa cambia per te.** Esempio: «Il sei gennaio queste luci si spengono» detta dalla voce di oggi sale e scende di 2,1 semitoni. Con la voce B sale e scende di 4,8, più del doppio. È la differenza fra una voce che legge e una che racconta.

**Cosa devi fare.** Ascolta 0, A, B e C, poi rispondi con la lettera. Se nessuna ti convince, la voce più umana resta la tua: dieci minuti col telefono.

**Cosa non ho verificato.** Nessuno ha ascoltato queste voci: le ho misurate, non sentite. L'accento italiano va giudicato a orecchio. Prima della pubblicità va controllata la licenza per l'uso commerciale.

## Le voci

| File | Voce | Quanto sale e scende | Parole capite |
|---|---|---|---|
| `0-voce-di-oggi.mp3` | quella del video di oggi, solo le prime tre frasi | 2,1 semitoni | tutte |
| `A-donna-calda.mp3` | donna, più posata | 3,5 | tutte |
| `B-donna-viva.mp3` | donna, la più viva | 4,8 | tutte |
| `C-uomo.mp3` | uomo | 3,6 | tutte |
| `D-donna-seconda-scelta.mp3` | donna, un altro motore | 2,9 | tutte |
| `E-terza-scelta.mp3` | un terzo motore, voce di base | 3,7 | non misurate |
| `F-donna-parlato.mp3` | la donna A, col testo scritto come si parla e letto tutto d'un fiato (34 s) | 3,4 | non misurate: il credito era finito |

Le frasi sono: «Il sei gennaio queste luci si spengono. E arriva gennaio. La gente esce meno. Ma la serranda la alzi lo stesso. La tua vetrina può restare accesa. Scrivici ENTRO.»

## Dettagli tecnici

- A, B e C: ElevenLabs v3 (voci premade `EXAVITQu4vr4xnSDxMaL`, `XrExE9yKIg1WjnnlVkGX`, `JBFqnCBsd6RMkjVDRZzb`), passando dall'AI Gateway di Vercel. D: `microsoft/mai-voice-2.1`. E: `fish-audio/s3-pro-free`. Oggi: Kokoro-82M `if_sara`.
- Costo: zero, rientrano nella quota gratuita dell'AI Gateway. Gemini TTS chiede credito a pagamento e non è stato usato.
- «Quanto sale e scende»: deviazione standard dell'altezza della voce, in semitoni, misurata da `tono.py`. «Parole capite»: trascrizione con `fish-audio/transcribe-2-pro`, tutte le parole giuste per A, B, C, D e per la voce di oggi.
- Per rifarle: `NODE_USE_ENV_PROXY=1 node voce.mjs --copione <copione.json> elevenlabs/eleven-v3 <voce> <file.mp3> "<testo>"`. Dal 5/12 sera senza copione non parte, e con un copione oltre 29,5 s non paga.

## La voce scelta (2026-12-04 21:10)

Alle 20:57 Nicola ha detto di usare la voce più umana che abbiamo, perché la ricarica la fa più avanti. È la F. Il testo parlato sta in `testo-parlato.txt`.

`parlato.py` la prepara per il video:

- toglie tre frasi lungo le pause, per stare sotto i 30 secondi: «Allora lo sai…», «E a gennaio la gente esce meno.» ed «Ecco:»;
- accorcia le pause lunghe a circa 0,3 secondi, tenendo l'inizio e la fine di ognuna, così i respiri restano;
- scalda un poco il timbro e aggiunge una stanza leggera.

Non accelera niente e non taglia dentro le parole. Dentro ogni pausa la voce montata resta sotto −41 dB, mentre quando parla sta intorno a −14.

Il risultato va in `creativi/studio-social/voci/mc-2026-12-07-campagna-parlato/`, con `intera.mp3` e `battute.json`, cioè dove comincia ogni frase. Il comando è `python3 -I parlato.py F-donna-parlato.mp3 <cartella>`. Il montaggio si fa con `node monta.mjs parlato`.

## Lo standard (2026-12-05 07:41)

Nicola ha ascoltato `lancio-A-parlato.mp4` e ha scritto: «La voce umana nuova è bellissima. Continua, cioè tienila così. Adesso si vede che è umana, non si sente più la parte robotica.» Da qui in avanti questa è la voce dei video con voce sintetica. Davanti ha solo la voce vera del titolare, col consenso.

- **Cosa resta uguale:** voce A di ElevenLabs v3, testo scritto come si parla, letto tutto d'un fiato e lavorato con `parlato.py` come sopra.
- **Cosa manca per riusarla:** `parlato.py` oggi conosce i secondi delle frasi di questa sola registrazione, misurati a mano. Per un testo nuovo deve trovare da solo le pause. È lavoro del tecnico, verde, senza spesa.
- **Cosa serve da Nicola:** il credito delle voci è finito il 4/12. Per una voce nuova serve la ricarica che Nicola ha detto di fare più avanti.


## I due freni sulla voce (2026-12-05 22:41, ritoccati alle 23:52 dopo il secondo collaudo e il 2026-12-06 alle 00:15 dopo il terzo)

Nicola ha firmato «Fai partire i 6 freni». Due toccano la voce dei reel e stanno qui.

**La durata si misura prima di spendere.** Il freno sta nella porta che paga, `voce.mjs`, che ora vuole `--copione`; `prova-voce.sh` (`bash prova-voce.sh <cartella> <copione.json> [v4]`, testo in `testo-prova.txt`) lo controlla anche prima del credito. La stima: sillabe ÷ 5,42 al secondo, più le pause dentro le frasi (0,4 s per un punto a metà, 0,3 per «...» o «:», 0,2 per una virgola), più quelle fra le frasi, più 0,9 s di coda. Per i reel fatti scena per scena con `genera-voce.mjs` aggiunge 0,4 s per scena: ogni pezzo pagato da solo porta attacco e silenzio. Sopra 29,5 s si ferma e non genera niente. Le parole in maiuscolo per batterle («PERÒ», «PUÒ») si leggono come parole: si compitano solo le sigle («QR», «SMS», «URL»). Il testo pagato non può ripetere le frasi del copione; virgolette, lineette e puntini scritti in un altro modo non lo fermano. In `OPZIONI` passano solo stability, similarityBoost, style, useSpeakerBoost e speed uguale a 1. `voce.mjs` accetta solo modelli `elevenlabs/…` e nessuna istruzione libera, e nella regia fra parentesi quadre solo i toni del copione 3: [serious], [excited], [warmly], [cheerfully], [confident]. Pause e velocità («[long pause]», «[slowly]») escono 2. Esempio: il copione 3 di stasera fa 33,56 s, rosso; col piano B («Entrare è gratis.» in `via`) 32,30 s, ancora rosso. La sola via d'uscita è un campo `deroga_durata` nel copione, con la frase di Nicola, la data e l'ora, e `fino_a`, i secondi concessi: al massimo 40, e lo stesso numero che Nicola ha scritto in cifre nella frase. Una frase senza cifre non basta. Il comando da solo: `node cervello/durata-copione.mjs <copione.json>`.

**La rifinitura non deve togliere presenza.** `parlato.py` scrive in `battute.json` un referto `prosodia`. Se la rifinitura abbassa la banda 2-4 kHz di oltre 0,5 dB, o gli acuti 4-10 kHz di oltre 1 dB, esce 1, e i file si chiamano `intera-presenza-persa.mp3` e `battute-presenza-persa.json`, così il montaggio non li prende. Sulla voce F la rifinitura di oggi dà +1,07 dB di presenza e −0,24 dB di acuti, quella vecchia −1,54 dB di presenza. Se non può lavorare (manca numpy o ffmpeg, manca la presa) esce 2, non 1. Velocità e tono nel referto sono solo avvisi, da tarare sulle tre prove di voce.

Le prove: `node --test cervello/test/durata-copione.test.mjs cervello/test/prova-voce-freno.test.mjs cervello/test/voce-porte-che-pagano.test.mjs cervello/test/voce-presenza.test.mjs cervello/test/voce-presenza-vera.test.mjs` (l'ultima ha bisogno di ffmpeg e numpy: senza, si dichiara non eseguita).

## La voce con Gemini (2026-12-06 13:25)

Nicola ha collegato la chiave di Google «per usare la voce», poi ha scritto «crea il video». La porta nuova che paga è `voce-gemini.mjs`, con lo stesso freno di `voce.mjs`: prima di chiamare misura il copione, e sopra 29,5 s non spende.

- **Due strade per lo stesso modello.** `--via google` usa l'API di Google. `--via vercel` passa dall'AI Gateway di Vercel. Il costo da listino è 9 $ per milione di token d'audio, circa 25 token al secondo: meno di un centesimo per 30 secondi.
- **Lo stile si sceglie da un elenco chiuso** (`spot`, `vivace`), mai un'istruzione libera: un «parla piano» allungherebbe il reel.
- **Alle 13:25 nessuna delle due strade partiva** (superato la sera stessa: vedi la sezione qui sotto). Google risponde 401, perché il segreto di rete mette la chiave in `Authorization: Bearer` e Google la vuole in `x-goog-api-key`. Vercel risponde 402: il credito dell'AI Gateway è a zero. Nessuna spesa fatta.
- **Il fetch di Node non legge il proxy da solo:** si lancia con `NODE_USE_ENV_PROXY=1`, altrimenti esce «fetch failed». Il programma lo ricorda nel messaggio d'errore.

Il comando: `NODE_USE_ENV_PROXY=1 node voce-gemini.mjs --copione copione-frasi4.json [--via vercel] Sulafat <presa.wav> testo-frasi4.txt [stile]`. Le prove stanno in `cervello/test/voce-porte-che-pagano.test.mjs`, insieme a quelle delle altre due porte.

## Gemini funziona: cosa si è imparato (2026-12-06 22:35)

La sera del 6/12 Nicola ha rimesso la chiave nell'intestazione giusta e la strada di Google è partita. Con Gemini sono nate le versioni 6 e 7 del reel di lancio. Le lezioni complete sono nella skill `video-virali`, sezione 13-bis; qui restano i comandi.

- **Quante voci al giorno:** 10 nel piano gratuito, poi si aspetta il giorno dopo verso le 09:00 di Piacenza.
- **Le voci:** Sulafat (donna, lodata da Nicola) a volte legge le note di regia ad alta voce, e si taglia la testa della presa. Achird (uomo) e Puck non le leggono; Puck ha una dizione scadente.
- **La regia** va nel testo con le intestazioni «NOTE DI REGIA (da non leggere)» e «TRASCRIZIONE (leggi solo questo)»: `systemInstruction` dà errore 400.
- **I comandi in ordine:**
  1. `NODE_USE_ENV_PROXY=1 node voce-gemini.mjs --copione copione-frasi6.json Sulafat presa.wav testo-frasi6.txt emozione` (la presa intera);
  2. `python3 -I blocchi.py presa.wav blocchi.json --taglia` poi `NODE_USE_ENV_PROXY=1 node trascrivi-gemini.mjs blocco-*.mp3` (dove finisce ogni frase);
  3. scrivi i `confini` nel copione (esempio: `copione-frasi6-sulafat.json`), poi `python3 -I parlato.py …` come sempre;
  4. `python3 -I silenzio.py <cartella voce> <copione.json>` se il copione chiede un silenzio vero;
  5. `python3 -I tono-traccia.py voce.wav <da> <a>` sull'ultima frase: deve scendere.
- **Le due prese del 6/12 sera** sono salvate in `creativi/studio-social/voci/mc-2026-12-07-campagna-frasi6-sulafat/` e `…-frasi6-achird/`.
