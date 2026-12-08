---
data: 2026-12-05 19:36
tipo: riunione-voce
chi: direttore della voce, seconda riunione sul reel «Piacenza resta accesa»
---

# La voce del reel: perché sembra anestetizzata e come la riaccendiamo

**In due righe.** La voce va sempre alla stessa velocità e cala proprio su prezzo e chiamata. Si corregge con la regia scritta nel testo, una prova da 0,24 $ e tre ritocchi alla rifinitura.

**In parole semplici.** Ho misurato la registrazione di oggi. Il tono sale e scende con un'altalena prevedibile e non cresce mai. La rifinitura le toglie anche un po' di squillo.

**Cosa cambia per te.** Oggi, nella seconda metà, la voce è più bassa di 1,4 semitoni rispetto alla prima. Con la regia scende solo due volte: sul 6 gennaio e su «restano tuoi». Sul resto sale: è l'energia di chi ci crede, non di chi vende.

**Cosa devi fare.** Quando ricarichi il credito, dai il via alla prova (tetto 0,30 $). Poi ascolti 5 file al telefono e rispondi con una lettera. Entro il 31 dicembre va scelta anche la voce dei video futuri: ElevenLabs ritira le voci di serie, compresa la nostra.

**Cosa non ho verificato.** Non ho generato niente, perché il credito è finito. Nessuna fonte dice se le indicazioni fra parentesi funzionano in italiano: va sentito. I siti di ElevenLabs da qui non si aprono, quindi ho letto solo riassunti. Le misure le ha fatte un programma, non un orecchio.

## 1. Perché suona anestetizzata
1. **Velocità quasi fissa.** Le 10 frasi lunghe stanno tutte fra 5,0 e 6,75 sillabe al secondo. Rallentano solo le frasi corte, per la frenata di fine frase.
2. **Altalena prevedibile.** Da una frase all'altra il tono sale e scende a turno, 12 volte su 15. Dentro la frase si muove di 7,7 semitoni; la voce B di 12,6.
3. **Nessun crescendo.** Nella seconda metà il volume cresce di 0,4 dB, cioè niente. Il tono scende di 1,4 semitoni e la voce rallenta un poco.
4. **Nessun picco.** In 34 secondi una sola sillaba supera la media di 6 dB: ENTRO, l'unica parola in maiuscolo.
5. **Voce morbida.** ElevenLabs la cataloga «soft». Ha meno acuti della B (1,7 dB in meno), e l'orecchio lo sente come stanchezza.

La rifinitura pesa poco, ma nel verso sbagliato.
Toglie 1,6 dB alla banda della presenza, quella fra 2 e 5 kHz. Rende anche le pause tutte uguali: 7 su 12 durano 0,285 secondi, come un metronomo.

## 2. Come si dirige v3
- **Indicazioni fra parentesi quadre**, in inglese, al massimo due insieme: non vengono lette. Negli elenchi di ElevenLabs ci sono [excited], [curious], [whispers], [sighs], [laughs], [rushed], [pause], [quietly]. Quelle libere, come [serious], [warmly], [confident], [cheerfully], vanno provate.
- **Maiuscole per l'accento.** Da noi ENTRO in maiuscolo ha dato il picco più forte, senza sillabare. Una sola parola per frase, di almeno 4 lettere: «TU» rischia di uscire come sigla.
- **Puntini per una pausa con peso.** «E i clienti... restano tuoi» ha dato 0,4 secondi di silenzio. Al massimo due puntini nel testo, se no rallenta tutto.
- **Stability, l'impostazione che conta di più.** Creative (0,0) è la più espressiva ma può inventare. Natural (0,5) resta fedele alla voce. Robust (1,0) risponde poco alle indicazioni. Le altre impostazioni con v3 contano poco.
- **Limiti.** Sotto i 250 caratteri il risultato è meno stabile, e spesso servono più tentativi. Una voce morbida grida male. Esiste anche v4, più espressiva, allo stesso prezzo.

## 3. La regia, frase per frase
Si parte svegli e si scende sul 6 gennaio. Poi si risale fino al picco su «anche a negozio chiuso». Il 10% si dice piano, poi arrivano il momento vicino e il sorriso. Nel testo c'è un solo esclamativo.

| # | Testo da dare a v3 | Come e perché |
|---|---|---|
| 1 | `[curious] Hai un negozio a Piacenza?` | domanda vera, svelta: aggancia |
| 2 | `[serious] Il sei gennaio... queste luci si spengono.` | il punto più basso: serve un fondo da cui risalire |
| 3 | `[warmly] Ma tu, la serranda, la alzi lo stesso.` | risale; le virgole accentano «tu» |
| 4 | `[excited] Con MyCity ti ordinano ANCHE a negozio chiuso!` | la notizia: più veloce, più alta |
| 5 | `Pagina e consegne? Le facciamo noi.` | domanda e risposta, come al banco |
| 6 | `Entrare non costa niente.` | l'energia continua |
| 7 | `Se non vendi, non paghi.` | due colpi sicuri |
| 8 | `[confident] Se vendi, il dieci per cento su ogni ordine MyCity.` | ritmo normale: la televendita corre sulle condizioni, noi no |
| 9 | `Anche dei clienti di sempre.` | onesta, un filo più bassa |
| 10 | `[serious] E restano... TUOI. Vedi chi ti compra.` | più piano e lenta: rassicura chi è stato «affittato» dalle app |
| 11 | `[warmly] La tua vetrina resta accesa.` | risale, finale aperto |
| 12 | `[cheerfully] Scrivici in privato la parola ENTRO: ti risponde Nicola.` | il sorriso. Niente risata: a un titolare diffidente sembra presa in giro |

Le parole restano le 79 del copione. Se i testi cambiano, la regola è la stessa: indicazioni solo nelle svolte, tre maiuscole, due puntini.

## 4. La prova economica
Si generano le frasi 1-5 più la 10 e la 12: 349 caratteri. Le prime cinque da sole sarebbero 230, sotto la soglia di stabilità.

| Prova | Voce | Stability | Costo |
|---|---|---|---|
| P1 | A con regia | Creative 0,0 | ~0,03 $ |
| P2 | A con regia | Natural 0,5 | ~0,03 $ |
| P3 | B con regia | Natural 0,5 | ~0,03 $ |
| P4, facoltativa | A con regia, motore v4 | Natural 0,5 | ~0,03 $ |

La vincente si rifà intera, con due tentativi di riserva: circa 0,13 $. In tutto fanno circa 0,24 $. È spesa vera: parte solo con la firma di Nicola.

**Come si sceglie.**
1. Si scarta chi legge una parola fra parentesi, sbaglia MyCity o ENTRO, o cambia voce.
2. Si misura come oggi. La velocità delle frasi lunghe deve variare almeno del 15%; oggi varia del 9%.
3. Il tono dentro la frase deve muoversi di almeno 10 semitoni; oggi 7,7. Sono obiettivi miei, da tarare.
4. Nicola ascolta al telefono le prove e quella di oggi, in ordine misto. Prima domanda: «a quale scriveresti?». Seconda: «quale vuole venderti qualcosa?». Vince la risposta alla prima, se non è anche alla seconda.

## 5. La rifinitura: tre ritocchi
- **Ridare squillo.** Al posto del taglio a 3,5 kHz, +2 dB a 3 kHz; meno calore e niente taglio degli acuti. Provato sulla registrazione di oggi: presenza +2,9 dB.
- **Niente compressore.** Il volume di v3 varia già pochissimo. Provato: un compressore dolce schiaccia gli accenti, da 7,4 a 4,8 dB di distanza.
- **Pause vive, stanza vicina.** Pause più corte verso il prezzo, più lunghe prima del momento serio e della chiamata. Stanza da −19 a −24 dB.

---
## Dettagli tecnici

**Comandi** (in `prove-voce/`, con credito e firma; 15 s fra le prove, il gateway regge 5 voci al minuto):
```
export NODE_USE_ENV_PROXY=1
TESTO='[curious] Hai un negozio a Piacenza? [serious] Il sei gennaio... queste luci si spengono. [warmly] Ma tu, la serranda, la alzi lo stesso. [excited] Con MyCity ti ordinano ANCHE a negozio chiuso! Pagina e consegne? Le facciamo noi. [serious] E restano... TUOI. Vedi chi ti compra. [cheerfully] Scrivici in privato la parola ENTRO: ti risponde Nicola.'
OPZIONI='{"elevenlabs":{"voiceSettings":{"stability":0}}}'   node voce.mjs elevenlabs/eleven-v3 EXAVITQu4vr4xnSDxMaL P1-A-creative.mp3 "$TESTO"
OPZIONI='{"elevenlabs":{"voiceSettings":{"stability":0.5}}}' node voce.mjs elevenlabs/eleven-v3 EXAVITQu4vr4xnSDxMaL P2-A-natural.mp3 "$TESTO"
OPZIONI='{"elevenlabs":{"voiceSettings":{"stability":0.5}}}' node voce.mjs elevenlabs/eleven-v3 XrExE9yKIg1WjnnlVkGX P3-B-natural.mp3 "$TESTO"
OPZIONI='{"elevenlabs":{"voiceSettings":{"stability":0.5}}}' node voce.mjs elevenlabs/eleven-v4 EXAVITQu4vr4xnSDxMaL P4-A-v4.mp3 "$TESTO"
```
- AI SDK: `providerOptions.elevenlabs.voiceSettings.{stability, similarityBoost, style, useSpeakerBoost}` → `voice_settings`; su `eleven_v4` passa dal Text-to-Dialogue (solo stability). Inoltro dal Gateway non verificato: un avviso «unsupported» nella riga `ok` vuol dire che l'opzione non è passata.
- `parlato.py`: filtro `highpass=f=80,equalizer=f=210:t=q:w=0.9:g=0.5,equalizer=f=3000:t=q:w=1.0:g=2,highshelf=f=9000:g=0.5`; stanza `10 ** (-24 / 20)`; compressore solo se l'LRA supera 4 LU (ratio 1,5-2, soglia 6 dB sotto i picchi, 20/200 ms).
- Foglio frasi: testo **senza** parentesi (le sillabe trovano le frasi), 5 e 10 spezzate in due, `"via": []`, `"pausa_base": 0.24`; pausa 0,36 dopo la 1, 0,16 dopo 4 e 5, 0,18 dopo la 6, 0,45 dopo la 9, 0,40 dopo la 11.
- Voci di serie (A, B, C) ritirate il 31/12/2026; per la A ElevenLabs indica Talia. Il reel esce prima: tocca solo i video futuri.

**Misure** (F: testo di `testo-parlato.txt`; A, B, C: 6 frasi più corte, confronto indicativo)

| | F oggi (A) | A | B | C |
|---|---|---|---|---|
| sillabe/s medie | 5,40 | 5,16 | 5,48 | 5,17 |
| variazione velocità fra frasi | 15,6% (lunghe 9,4%) | 18,6% | 19,0% | 14,5% |
| tono: deviazione / p5-p95 | 3,5 / 11,8 st | 3,6 / 11,7 | 4,9 / 14,3 | 4,0 / 11,2 |
| tono dentro la frase | 7,7 st | 8,9 | 12,6 | 12,1 |
| volume fra frasi: dev. / estensione | 0,92 / 3,8 dB | 0,83 / 2,4 | 0,74 / 2,5 | 0,73 / 2,1 |
| LRA | 1,9 LU | 1,5 | 1,7 | 2,2 |
| alpha ratio / 2-5 kHz / centroide | −10,7 / −16,1 dB / 650 Hz | −10,8 / −15,6 / 747 | −9,0 / −13,3 / 903 | −10,2 / −14,8 / 649 |

Rifinitura di oggi (rumore rosa): +1,4 dB a 210 Hz, −1,0/−1,3 dB a 3-4,5 kHz, −1,1/−1,6 dB a 8-12 kHz; su F centroide da 650 Hz a 551 Hz. Filtro nuovo su F: 2-5 kHz da −17,7 a −14,8 dB, centroide 677 Hz. Compressore 2:1 di prova: picchi di sillaba p90-p10 da 7,4 a 4,8 dB. Pause di F: grezze 0,37 ± 0,10 s, montate 0,27 ± 0,06. Seconda metà contro prima: volume +0,4 dB, tono −1,4 st, velocità 5,44 → 5,23.

**Metodo**: sillabe = gruppi di vocali; frasi trovate come in `parlato.py`; tono per autocorrelazione (40 ms, 75-450 Hz, salti d'ottava scartati). Script in `/tmp/claude-0/s/918036872645/scratchpad/voce-misure/`. Costo: catalogo AI Gateway del 5/12, v3 e v4 a 0,00008 $ a carattere.

**Fonti** (ElevenLabs letto tramite riassunti di ricerca)
- https://elevenlabs.io/docs/best-practices/prompting/eleven-v3
- https://elevenlabs.io/blog/v3-audiotags · https://elevenlabs.io/blog/eleven-v3-audio-tags-precision-delivery-control-for-ai-speech
- https://elevenlabs.io/docs/help-center/product/core-capabilities/text-to-speech/how-do-audio-tags-work-with-eleven-v3-alpha
- https://runware.ai/docs/models/elevenlabs-v3/guides/directing-with-audio-tags
- https://elevenlabs.io/docs/voices/default-voices · https://elevenlabs.io/docs/help-center/product/voices/my-voices/what-are-default-voices
- https://docs.channel.io/vrew-us/en/articles/Discontinuation-of-Select-AI-Voices-on-December-19-2026-becab172
- https://elevenlabs.io/blog/eleven-v4
- https://docs.jambonz.org/guides/features/tts-vendor-settings/eleven-labs
- AI SDK, repo `vercel/ai` commit 768cd3a: `packages/elevenlabs/src/elevenlabs-speech-model-options.ts`, `elevenlabs-speech-model.ts`
