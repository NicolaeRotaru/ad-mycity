---
data: 2026-12-08 01:10
---

# Voce dello spot del Tropico Latino: aperti i lunedì di dicembre

Nicola, 8/12 alle 00:2x: «Adesso fanne uno uguale per il tropico latino». Il tema: di solito il lunedì il Tropico è chiuso, a dicembre apre anche i lunedì 14, 21 e 28. Copione e regia del direttore creativo in `consegne/clienti/tropico-latino/spot-lunedi/`.

**Il modello è diverso dagli spot di MyCity.** Alle 00:59 la quota gratuita di `gemini-3.8-flash-tts` era finita (10 voci al giorno, 429, «riprova fra 8 ore e 41»). Ogni modello ha la sua quota gratuita, quindi ho registrato la stessa voce, Achird, con la stessa regia `tropico1` su due modelli vecchi, senza spendere niente:
- `gemini-3.1-flash-tts-preview` → `presa-T1b-31flash.wav`: 26,7 secondi, tutte e nove le frasi giuste (trascrizione di Gemini). È quella usata.
- `gemini-3.8-flash-lite-tts` → 92 secondi: ha letto anche le note di regia. Scartata, spostata fuori dal deposito.

Cosa c'è qui:
- `presa-T1b-31flash.mp3`: la presa grezza (il wav e le cartelle di passaggio `parl/` e `fin/` sono archiviati fuori dal deposito).
- `parl/`: `parlato.py` col copione `copione-tropico1-P1.json`, con le pause del copione più 0,12 secondi (come la voce B6) e i confini delle frasi messi a mano sulle pause vere.
- `fin/`: `ritocca-voce.py`, volumi pareggiati.
- `fin2/`: `allunga-voce.py --frase "Ci vediamo=0.84"`. Il saluto finale correva a 8,9 sillabe al secondo; ora va a 7,4. È la voce finita: 23,1 secondi di parlato.

Le misure di `fin2/`:
- intonazione: nessuna affermazione sale (`intonazione.py`, uscita 0). La lista delle date chiude scendendo di 6,4 semitoni negli ultimi 60 ms, «Ci vediamo lunedì.» di 11,2.
- pause fra le frasi da 0,36 a 0,48 secondi, tutte diverse.
- media 5,7 sillabe al secondo (lo spot C 6,3): più calma, come chiedeva la regia.
- altezza: da 95 a 158 Hz. Due frasi stanno più in alto delle altre: «Alle sei e mezza si accendono i fornelli.» (153 Hz) e «Ci vediamo lunedì.» (158). Le altre stanno fra 95 e 135. È una presa sola, quindi non c'è il cambio di timbro della B5, ma va ascoltato.

## La versione corretta: `fin3/` (2026-12-08 01:30)

Il giudice esterno ha misurato un salto di tono: «Alle sei e mezza si accendono i fornelli.» stava 8,2 semitoni sopra la frase prima, più di qualunque salto dello spot C (al massimo 5,2). È il difetto che Nicola aveva sentito nella B («il modo in cui parla è strano»).

- Una seconda presa (T1c, archiviata fuori dal deposito) aveva salti anche peggiori, da 96 a 158 Hz fra frasi vicine. Scartata. Una terza presa si è fermata con un errore di Google.
- In `fin3/` la sola frase «Alle sei e mezza…» è abbassata di 4,3 semitoni col filtro rubberband, che conserva il timbro, e alzata di 1,8 dB per pareggiare il volume. Durata e tagli restano uguali. Comando: pezzo da 10,88 a 13,58 s, `rubberband=pitch=0.78:formant=preserved:pitchq=quality,volume=1.8dB`.
- Le misure: la frase passa da 153 a 126 Hz. Il salto più grande fra frasi vicine scende a 4,9 semitoni. `intonazione.py`: nessuna frase sale.
- All'ascolto di Gemini, sul pezzo dalla frase 4 alla 6: naturalezza 5 su 5 prima e dopo, uniformità di tono da 4 a 5. Sulla voce intera Gemini è incoerente (dice che «apriamo» sale, mentre la misura dice che scende di 3,3 semitoni): non vale come prova.
