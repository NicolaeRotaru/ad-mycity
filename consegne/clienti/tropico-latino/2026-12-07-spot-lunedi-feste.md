---
tipo: consegna
cliente: tropico-latino
data: 2026-12-07 00:30
stato: in lavorazione
colore: rosso (la spesa della pubblicità e il via sono di Nicola e del titolare)
---

# Lo spot pubblicitario del Tropico per i lunedì delle feste

> **In due righe.** Uno spot di 17 secondi da far girare a pagamento su Instagram, Facebook e TikTok: via chiusa, il Tropico che si accende, amici, piatti veri, numero per prenotare.
> Per farlo partire servono due firme: la tua sullo spot, e quella del titolare sul budget della pubblicità.

## In parole semplici
Questa è la pubblicità che hai chiesto stasera, al posto del reel da profilo: un filmato con le scene in movimento, fatto per essere sponsorizzato.
La storia è «Il lunedì diventa venerdì». Per esempio: si apre su una via del centro bagnata, con le serrande abbassate e la scritta «Lunedì sera. Tutto CHIUSO?»; due secondi dopo l'ingresso vero del Tropico si accende: «Non al TROPICO!».
Le scene senza un luogo vero (la via, gli amici di spalle, le luci di festa) sono fatte con l'AI, e lo spot lo dice con una scritta. I piatti sono tutti foto vere del locale.

## Cosa cambia per te
Hai uno spot in due formati: verticale per Reels, Storie e TikTok, e 4:5 per il feed. Ci sono anche i testi dell'inserzione pronti e una proposta di campagna da firmare.

## Cosa devi fare
- Guardare lo spot e dire se va bene.
- Far firmare al titolare il budget della pubblicità: propongo 90 euro in tutto, pagati da lui a Meta (dettaglio sotto).
- Quando vuoi la voce, mettere la chiave di ElevenLabs nell'ambiente, e controllare che il piano permetta l'uso commerciale.

## Cosa non ho verificato
- Le condizioni d'uso commerciale della musica (fatta con ElevenLabs Music) e della voce: da controllare nel tuo account prima di pagare la pubblicità.
- Come Meta approva l'inserzione: non l'ho caricata.
- Se al titolare piace: lo spot non l'ha visto.

## La storia, scena per scena

| Quando | Cosa si vede | Da dove viene | Scritta |
|---|---|---|---|
| 0,00–2,43 s | Una via del centro, sera di pioggia, serrande abbassate | AI (immagine e movimento) | Lunedì sera. Tutto CHIUSO? |
| 2,43–4,57 s | L'ingresso vero del Tropico che si accende | foto vera, mossa dall'AI | Non al TROPICO! |
| 4,57–7,17 s | Quattro amici di spalle al bancone della vetrata, fuori piove, festoni e lucine | AI (immagine e movimento) | Per le feste aperti anche il LUNEDÌ |
| 7,17–8,84 s | La parrillada col vapore | foto vera, mossa dall'AI | Il lunedì diventa VENERDÌ |
| 8,84–9,91 s | Le fajitas | foto vera, zoom lento | Lunedì 7 · 14 · 21 · 28 dicembre |
| 9,91–11,51 s | I camarones | foto vera, zoom lento | (la scritta delle date resta) |
| 11,51–13,65 s | Festoni e lucine che ondeggiano | AI (immagine e movimento) | Porta gli AMICI! |
| 13,65–16,87 s | Chiusura | foto vera dell'ingresso, scurita | Prenota il tavolo · 0523 335932 · Aperti anche il lunedì 7, 14, 21 e 28 dicembre · Via Mazzini 77/A |

Ogni taglio cade sul battito della musica (112 al minuto). Sulle scene fatte o mosse dall'AI c'è la scritta «Scene create con l'AI».

**Perché niente brindisi e niente cocktail.** Il piano di dicembre del Tropico dice già che la pubblicità non punta sull'alcol. E la legge italiana sulla pubblicità degli alcolici è severa: se ricordo bene, vieta di mostrare in modo positivo il bere (non l'ho riletta stasera). Per questo il mojito è uscito dallo spot, al suo posto ci sono i camarones, e gli amici non brindano.

## I testi dell'inserzione (Meta)

**Testo principale**
```
Lunedì sera, tutto chiuso? Non al Tropico.
Per le feste siamo aperti anche il lunedì: 7, 14, 21 e 28 dicembre.
Fajitas, parrillada e cucina latina, in via Mazzini 77/A a Piacenza.
Prenota il tavolo: 0523 335932
```

**Titolo:** `Il lunedì diventa venerdì`
**Descrizione:** `Aperti anche il lunedì delle feste`
**Pulsante:** `Chiama ora`, sul numero 0523 335932. Il numero WhatsApp giusto non ce l'abbiamo ancora.

**TikTok (testo sopra il video)**
```
Lunedì chiuso? Non al Tropico 🌮 Aperti anche il lunedì 7, 14, 21 e 28 dicembre. Prenota: 0523 335932 #piacenza
```

## La campagna proposta (da firmare)

- **Chi paga:** il titolare, direttamente a Meta. Il canone Premium resta gratis.
- **Dove:** 8 km intorno a via Mazzini 77/A.
- **A chi:** dai 18 anni in su. Il locale serve alcol, anche se lo spot non lo mostra.
- **Quando:** dal sabato al lunedì prima di ogni lunedì aperto. Il 7 solo lunedì stesso, dalle 10 alle 20. Poi 12-14, 19-21 e 26-28 dicembre.
- **Quanto:** 8 euro al giorno, per 10 giorni più il 7. In tutto circa 90 euro, dentro i circa 150 euro di pubblicità previsti per dicembre nel piano.
- **Obiettivo:** chiamate. Il pulsante «Chiama ora» porta dritto al numero del locale.
- **Come si misura:** quante chiamate arrivano dall'inserzione e quanti tavoli prenotati il lunedì, da chiedere al titolare ogni martedì. La riga va nel quaderno del regista.

## La voce, per quando arriva la chiave
Il copione è in `creativi/generatore/piani/tropico-spot/copione-voce.json`: 7 frasi, 40 parole, circa 18 secondi.
«Lunedì sera... tutto chiuso? Non al Tropico! Per le feste siamo aperti anche il lunedì. Il lunedì diventa venerdì. Sette, quattordici, ventuno e ventotto dicembre. Porta gli amici. Prenota allo zero cinque due tre, tre tre cinque nove tre due.»
Con la voce, la chiusura si allunga di un battito, fino a 17,4 secondi.

---

## Dettagli tecnici
- Piano: `creativi/generatore/piani/tropico-spot/piano.json` (scene nuove via, amici, luci; scene vere porta e parrillada dalle clip di stasera già passate dal revisore). Montaggio: `monta-spot.py` nella stessa cartella, due uscite (9:16 e 4:5 tagliato dal centro).
- Firma: 5 $ per il lavoro «tropico-spot», scade 2026-12-07 23:30, con `--nuova-sessione`.
- Spesa dello spot, letta dal credito vast.ai: 1,19 $ (da 18,37 a 17,18 $) in tre noleggi: la prova corta degli amici, il lancio lungo fermato per le facce (0,04 $) e il lancio lungo del 2026-12-07 00:40-01:41 su RTX PRO 5000 (macchina 64478443, distrutta). Restano 3,75 $ della firma. Nessuna macchina accesa.
- Clip scelte (tabella SCELTE in `monta-spot.py`, col perché): via v1, amici v3, luci v1, tutte vincitrici del giudice e riguardate a occhio. Amici v1 scartata: l'uomo a destra gira la testa di profilo.
- Forma (`controlla-reel.mjs`): 1080×1920, 16,87 s, primo taglio 2,43 s, taglio medio 2,15 s, −13,9 LUFS. Avviso non bloccante: il finale non torna all'inizio (per uno spot chiude sulla chiamata, va bene così).
