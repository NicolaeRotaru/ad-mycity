---
data: 2026-12-11 18:06
aggiornato: 2026-12-11 19:00
pezzo: prima-memento-v2.mp4
stato: da approvare da Nicola, non pubblicato
---

# «Prima»: il video in stile Memento, 27 secondi

Questo foglio serve a decidere se il video di prova va bene e, se un giorno esce, con quali testi.

> **In breve:** dieci stanze di una casa di notte, con un orario che va all'indietro da 03:17 a 00:00. Alla fine tutto è intatto, e la scritta dice «Guardalo di nuovo.».

## In parole semplici
Il video racconta una notte al contrario. Si vede prima la fine, poi si torna indietro. Per esempio: alle 03:17 il telefono è staccato, alle 02:20 il cappotto gocciola sul pavimento, alle 00:47 la tenda si gonfia di vento. A 00:00 la stanza è in ordine. Chi guarda capisce che qualcosa è successo, ma non sa cosa. Per questo ricomincia il video.

## Cosa cambia per te
Hai un video di prova del generatore in modalità tutta in movimento: 10 scene su 10 in movimento, 1,97 $ di scheda. Ti dice che qualità dà la strada A e quanto costa davvero, prima di pensare ai 10 minuti.

## Cosa devi fare
Guardalo sul telefono, a schermo intero. Poi dimmi se ti spiazza e se va avanti così, oppure cosa cambieresti.

## Cosa non ho verificato
- Non l'ho provato su Instagram o TikTok: la piattaforma lo ricomprime, e la grana scura può perdere dettaglio.
- Sei scene su dieci non sono passate dall'ingrandimento AI: le ha portate a 1080 pixel di larghezza il montaggio. Non ho confrontato a schermo intero quanto si nota la differenza.
- Il collaudo indipendente è nel file COLLAUDO.md accanto a questo. Ha bocciato due scene: nella prima la cornetta del telefono vola da sola, nell'ultima telefono, cappotto e disco hanno colori diversi dalle scene prima. Le due scene restano così finché Nicola non decide se rifarle.

## Se si pubblica (solo col via di Nicola)
- **Didascalia:** «Alle 00:00 era tutto a posto. Guardalo di nuovo.»
- **Etichetta AI:** accesa («Info AI» / «Contenuto generato dall'AI»). Tutte le scene sono generate dall'AI.
- **Hashtag:** #thriller #cortometraggio #aiart. Niente #piacenza: la casa è inventata.
- **Nomi:** il video non nomina negozi né MyCity.
- **Musica:** generata da programma, nessun diritto di terzi (`creativi/generatore/piani/prima/colonna-sonora.py`).

---

## Dettagli tecnici
- File: `prima-memento-v2.mp4`, 1080×1920, 30 fps, 26,8 s, circa 45 MB, H.264 con CRF 22. Volume −14,0 LUFS, picco −1,2 dBFS. `controlla-reel.mjs` verde (avviso: il finale somiglia all'inizio solo per 0,32).
- La v2 nasce dal master con `creativi/generatore/piani/prima/rifinitura.sh`. Lo script accorcia il bicchiere a 1,8 s, prima dei cerchi d'acqua sul tavolo. Rifà la musica sui tagli nuovi, con i bassi uguali sui due canali e la nota finale dentro il video. Scrive la frase finale a 72 px sopra l'orario, per gli ultimi 2,2 s. La v1 è in `archivio/`.
- Master a CRF 17 (372 MB, fuori dal repo): `creativi/generatore/lavori/prima/master-crf17.mp4`.
- Montaggio: `node genera.mjs monta piani/prima/piano.json --uscite lavori/prima/uscite --accetta-da-rifare porta,tenda --accetta-non-ingrandite cappotto,finestra,vinile,stanza`. Forma verde.
- Giudice: porta voto 51, perché la luce che entra dalla porta è contata come «qualcosa che compare». Tenda voto 0, perché la tenda mossa è contata come sfondo che si muove, e il rilevatore ha segnato 6 «volti». Ho guardato le tre varianti di tenda fotogramma per fotogramma e non ci ho visto volti.
- Spesa: prova corta 0,41 $, lancio lungo 1,57 $, totale 1,97 $ letto dal credito vast.ai (16,73 → 14,76 $). Dei 3,50 $ firmati ne restano 1,47.
