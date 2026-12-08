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
