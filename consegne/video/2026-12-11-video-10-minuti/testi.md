---
data: 2026-12-11 18:06
aggiornato: 2026-12-11 22:50
pezzo: prima-memento-v3.mp4
stato: da approvare da Nicola, non pubblicato
---

# «Prima»: il video in stile Memento, 27 secondi

Questo foglio serve a decidere se il video di prova va bene e, se un giorno esce, con quali testi.

> **In breve:** dieci stanze di una casa di notte, con un orario che va all'indietro da 03:17 a 00:00. Alla fine tutto è intatto, e la scritta dice «Guardalo di nuovo.».

## In parole semplici
Il video racconta una notte al contrario. Si vede prima la fine, poi si torna indietro. Per esempio: alle 03:17 la cornetta del telefono è per terra, alle 02:20 il cappotto gocciola sul pavimento, alle 00:47 la tenda si gonfia di vento. A 00:00 la stessa stanza è in ordine: il telefono è al suo posto, il cappotto è asciutto. Chi guarda capisce che qualcosa è successo, ma non sa cosa. Per questo ricomincia il video.

## Cosa cambia per te
Questa è la versione 3. Rispetto alla 2 sono cambiate le due scene che il collaudo aveva bocciato. La prima scena ora ha la cornetta ferma per terra: prima volava da sola. L'ultima ora mostra la stanza intatta con gli stessi oggetti delle scene prima: prima telefono, cappotto e disco avevano colori diversi. In tutto il video è costato 2,80 $ di scheda.

## Cosa devi fare
Guardalo sul telefono, a schermo intero. Poi dimmi se ti spiazza e se va avanti così, oppure cosa cambieresti.

## Cosa non ho verificato
- Non l'ho provato su Instagram o TikTok: la piattaforma lo ricomprime, e la grana scura può perdere dettaglio.
- Il collaudo indipendente è in COLLAUDO-v3.md. Restano piccole incoerenze. Si vedono solo guardando con attenzione.
  - Nella prima scena c'è una cornetta sul telefono e un'altra per terra. L'errore era già nell'immagine di partenza.
  - La candela a 00:00 è più sottile di quella alle 03:12.
  - Il giradischi a 00:00 è di un altro modello.
  - A 00:00 piove. Alle 00:47 invece si vede la luna.
  - Alle 00:47 la finestra si chiude da sola per circa un secondo.
- L'ultima scena è un'immagine ferma: si muove la camera, non la stanza. Il giro sulla scheda si è fermato prima di fare la sua clip.

## Se si pubblica (solo col via di Nicola)
- **Didascalia:** «Alle 00:00 era tutto a posto. Guardalo di nuovo.»
- **Etichetta AI:** accesa («Info AI» / «Contenuto generato dall'AI»). Tutte le scene sono generate dall'AI.
- **Hashtag:** #thriller #cortometraggio #aiart. Niente #piacenza: la casa è inventata.
- **Nomi:** il video non nomina negozi né MyCity.
- **Musica:** generata da programma, nessun diritto di terzi (`creativi/generatore/piani/prima/colonna-sonora.py`).

---

## Dettagli tecnici
- File: `prima-memento-v3.mp4`, 1080×1920, 30 fps, 26,8 s (804 fotogrammi), circa 45 MB, H.264 con CRF 22. Volume −14,0 LUFS, picco −1,2 dBFS. `controlla-reel.mjs` verde (avviso: il finale somiglia all'inizio solo per 0,29).
- La v3 nasce con `creativi/generatore/piani/prima/finale.sh` da tre cose:
  - il master della v1;
  - la variante 1 del telefono rifatto (lavoro `prima-rifai`): i primi 2,03 s rallentati del 10%;
  - l'immagine chiave nuova della stanza, con uno zoom all'indietro da 1,10× a 1,00×.
- Il master si taglia per numero di fotogramma (67–203 e 235–738), perché lì il telefono dura 67 fotogrammi. La musica è rifatta sui tagli con il bicchiere a 1,8 s. La v1 e la v2 sono in `archivio/`.
- Il giro `prima-rifai` (21:12–22:24, RTX 6000Ada, 0,70 $/h) si è fermato vicino al tetto di 1,03 $. Il download dei modelli ha preso 43 minuti su 72. Ha consegnato 4 immagini chiave e 4 clip su 8: telefono v1 e v2, bicchiere v1 e v2. La clip della tenda è stata fatta ma non scaricata. Le due clip del bicchiere sono da scartare: dopo 1 s entra un oggetto da destra.
- Master a CRF 17 (372 MB, fuori dal repo): `creativi/generatore/lavori/prima/master-crf17.mp4`.
- Spesa letta dal credito vast.ai (16,73 → 13,93 $):
  - prova corta 0,41 $;
  - lancio lungo 1,57 $;
  - rifacimento 0,83 $;
  - totale 2,80 $.
- Firme: 3,50 $ per il lavoro «prima» e 1,50 $ per «prima-rifai», dove restano 0,21 $.
