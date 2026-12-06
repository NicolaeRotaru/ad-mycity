---
tipo: consegna
cliente: tropico-latino
data: 2026-12-06 23:40
stato: da approvare
colore: rosso (pubblicare è di Nicola)
---

# Il reel del Tropico per i lunedì delle feste

## In parole semplici
Questa è la consegna del video che hai chiesto stasera per il Tropico Latino, il ristorante di via Mazzini. Serve a riempire i lunedì delle feste.
Il Tropico di solito il lunedì è chiuso. A dicembre, per le feste, apre anche lunedì 7, 14, 21 e 28.
Il reel lo dice in 13 secondi e mezzo, con le foto vere del locale (tre mosse dall'AI, due ferme con uno zoom lento), e chiude col numero per prenotare.
Per esempio: chi scorre Instagram vede l'ingresso del locale con «Lunedì chiuso?», e quattro secondi dopo le fajitas con «…aperti anche il LUNEDÌ!».
È pronto, ma non è uscito da nessuna parte.

## Cosa cambia per te
Hai un video da caricare su Instagram, Facebook e TikTok del Tropico, con la didascalia già scritta.
È costato 1,43 dollari di noleggio della scheda, sui 3 che avevi firmato.

## Cosa devi fare
- Guardarlo e dire se va pubblicato, e quando. Il primo lunedì aperto è domani, 7 dicembre.
- Dire se gli orari di quei lunedì sono 18:30–01:00. Il sito del locale li dichiara già a Google, ma la tabella visibile dice «Lunedì chiuso». Il reel non li promette.
- Quando lo carichi su Instagram, attivare l'etichetta «Info sull'AI».

## Cosa non ho verificato
- Come lo comprime Instagram: ho controllato il file, non il reel caricato.
- Se al titolare piace: il testo è mio, partito dal tuo tema.
- Il volume su un telefono vero.

## La didascalia

```
Lunedì chiuso? Non a dicembre!
Per le feste il Tropico apre anche il lunedì: 7, 14, 21 e 28 dicembre.
Fajitas, parrillada, margarita e mojito: il lunedì diventa venerdì.

Prenota il tavolo al 0523 335932
Via Mazzini 77/A, Piacenza

Video creato con l'AI partendo dalle foto del locale.

#piacenza #tropicolatino #cucinamessicana #cucinalatina #mangiareapiacenza #natale #feste
```

## Scena per scena

| Quando | Cosa | Da dove viene | Scritta | Perché questa |
|---|---|---|---|---|
| 0,0–2,0 s | L'ingresso di sera | clip AI dalla foto | Lunedì chiuso? | dalla prova corta; nelle altre la porta si apriva e compariva una figura bianca |
| 2,0–4,0 s | Il margarita frozen | foto vera, zoom lento | Durante le feste… | in tutte e tre le clip le cannucce da due diventavano quattro (trovato dal revisore nella clip che avevo scelto) |
| 4,0–6,2 s | Le fajitas | foto vera, zoom lento | …aperti anche il LUNEDÌ! | tutte e tre le clip facevano colare salsa o alzare fiamme dal nulla |
| 6,2–8,2 s | Il mojito | clip AI dalla foto | Il lunedì diventa VENERDÌ | quella promossa dal giudice, riguardata a occhio |
| 8,2–10,4 s | La parrillada | clip AI dalla foto | Porta gli amici! | la terza: si muove solo il vapore; il giudice la scartava per volti che non ci sono |
| 10,4–13,6 s | Chiusura | foto dell'ingresso scurita | Prenota il tavolo · 0523 335932 · lunedì 7, 14, 21 e 28 dicembre · Via Mazzini 77/A | logo su un riquadro bianco, perché sul fondo scuro non si leggeva |

## Revisione indipendente
REVISIONE_DA_COMPLETARE

---

## Dettagli tecnici
- Lavoro `tropico-lunedi` sul generatore vast.ai (`creativi/generatore/`): Wan 2.2 da immagine a video, giudice OpenCV, ingrandimento SeedVR2.
- Noleggi: prova corta `tropico-lunedi-corta` 0,44 $ su RTX 6000 Ada (macchina 64456382); lancio lungo `tropico-lunedi` 0,99 $ su RTX 6000 Ada (macchina 64460033). Credito da 19,85 a 18,42 $. Nessuna macchina accesa. Righe in `creativi/generatore/registro-spese.jsonl`.
- Piano: `creativi/generatore/piani/tropico-lunedi/piano.json`. Montaggio: `monta.py` nella stessa cartella, tabella SCELTE. Foto, logo e musica si riprendono con `prendi-foto.py` (restano fuori dal repo).
- Forma (`controlla-reel.mjs`): 1080×1920, 13,6 s, primo taglio a 2,0 s, taglio medio 2,1 s, −13,9 LUFS, picco ≤ −1 dBTP. Musica `creativi/studio-social/musica-vera/energico.mp3` (traccia nostra).
- Fatto nel registro: `clienti.tropico-lunedi-feste` (Nicola, 06/12/2026 22:10).
- Il file del reel non è nel repo (materiale del cliente): sta nella pagina privata del reel e nel contenitore di questa sessione.
