---
name: contenuti-cliente
description: >-
  BOZZA (27/11/2026). Aprila quando Nicola chiede di FARE i contenuti social di un'attività cliente — post,
  caroselli, storie, reel — in qualunque forma: «fai i contenuti di [cliente]», «la settimana di contenuti di
  [cliente]», «riempi il profilo di [cliente]», «storie e reel per [cliente]», «fallo come Canva / CapCut»,
  «tanti contenuti da subito». Produce i file veri, coi colori del marchio letti dal sito del cliente, e li mette
  nel Calendario «da approvare» con l'anteprima su Telegram. NON è la scheda o la proposta commerciale di
  un'attività nuova (quella è `scheda-da-foto`), NON pubblica niente da sola, NON è la campagna di MyCity
  (quella usa `creativi/impaginazioni`).
---

# Contenuti social di un cliente — la procedura veloce (bozza)

La procedura intera, coi comandi, sta nel deposito **NicolaeRotaru/N8N**, in `flussi/ad-studio/studio-canva/PROCEDURA.md`.
Leggila prima di cominciare: è scritta dal Tropico del 26-27/11, la prima volta che si è fatto.

## I cinque passi, in breve
1. **Il file del cliente** (10 min): i colori si prendono dal foglio di stile del sito con `node marchio.mjs`, mai a occhio. Poi si riempie `clienti/<id>.json`: colori, caratteri, logo, indirizzo, telefono, fatti verificati.
2. **Il materiale** (10 min): `bash prepara.sh <id> <cartella>`; foto originali e logo si scaricano col flusso «AD · Leggi materiale (anteprime)». La sessione deve stare sull'ambiente «SDG».
3. **Il piano** (20-30 min, l'unico passo di giudizio): una idea per pezzo, storie animate, solo fatti veri, orari liberi del Calendario.
4. **Montaggio e controllo** (15 min): `node rendi.mjs`, `python3 consegna.py comprimi`, un solo provino di tutto, mandato a Nicola.
5. **Consegna** (20 min): cartella Drive nuova, `consegna.py` a lotti, «AD · Proponi nel Calendario» per ogni pezzo, sette alla volta. Poi la memoria in una PR.

## Le regole che non si saltano
- **I colori del marchio sono quelli che il sito USA di più**, non quelli più grandi nel logo. Il logo non si tocca. (Nicola, 27/11: «il rosa non è il colore del marchio».)
- **Mai inventare**: niente prezzi nelle grafiche, niente nomi di piatti non confermati, niente «unico» o «il migliore» senza prova. Nei giorni di chiusura, niente «stasera».
- **Niente si elimina**: le versioni superate si archiviano. (Nicola, 26/11.)
- **Esce solo quello che Nicola approva** su Telegram. La sessione non pubblica e non cambia lo stato delle righe.
- Prima di occupare orari nel Calendario, si avvisa la sessione che pubblica i contenuti di quel cliente, se c'è.
- Una domanda a Nicola solo se manca un fatto: un orario, un giorno di chiusura, un nome.

## Lo standard Premium (Nicola, 2/12/2026 verso le 22:10)
«L'impegno che hai messo adesso dovrai tenerlo come standard, che sarà la versione premium.» Per un cliente Premium, e per
MyCity e SDG, la ricetta intera sta nella skill **`contenuti-premium`**: comandi in ordine, costi per pezzo, trappole già pagate,
quando fermarsi. Qui resta solo il confine: questa skill porta i colori del cliente e la consegna nel Calendario di n8n;
il livello Premium (foto realistiche in almeno metà dei pezzi, 2 reel eroe con voce a settimana, collaudo indipendente) lo
misura `creativi/studio-social/controlla-premium.mjs`, che diventa rosso se lo standard non c'è.
Quanto ne prendono Base e Business lo decide Nicola: finché non lo dice, non si promette ai clienti Base e Business.
*(Superato l'8/12/2026: vedi la sezione qui sotto. Dal 05/12 le fasce sono due, `pricing.abbonamento`.)*

## Lo standard «da bottega vera», per ogni attività che aderisce (Nicola, 8/12/2026 verso le 01:30)
«Questa qualità del contenuto voglio crearla per ogni azienda che aderisce a MyCity.» La qualità è la stessa per la versione
gratis e per l'abbonamento: cambia solo la quantità (gratis: una storia al giorno, 15 contenuti, 30 foto e 10 video al mese;
abbonamento: quanto dice il fatto `pricing.abbonamento`). Fatto `social.qualita-bottega-vera`. «Da bottega vera» vuol dire che il pezzo sembra girato dentro
quella bottega, non un volantino fatto al computer. Ogni pezzo ha cinque cose:
1. **Si muove dal primo secondo.** Prima scelta la ripresa fatta sul posto (le 30 foto e i 10 video al mese si girano con la
   lista delle tre riprese della skill `video-virali`, sezione 3); la clip AI solo dove il vero manca, con l'etichetta.
2. **La domanda dei suoi clienti, con le loro parole**, in prima persona, scritta già al primo fotogramma
   (esempio: «Il pane di domattina, lo prenoto stasera?»). Al massimo 8 parole.
3. **La risposta corta col fatto vero**: un orario, un prodotto, «ritiro al banco gratis». Mai un prezzo inventato.
4. **Una prova da guardare**: la foto vera del prodotto, la pagina dell'attività su MyCity, un fatto col suo metro.
5. **Un solo gesto alla fine**: «Ordina su MyCity ↓» o «Scrivi al negozio». I clienti restano suoi.
Regole di forma: mai più di 14 parole a schermo insieme; `controlla-reel.mjs` verde sui video; collaudo di qualcuno che non
li ha fatti; nome e volti solo col consenso scritto; l'anteprima la approva il titolare prima che esca.
**Lo stampo** è quello delle storie di MyCity: `creativi/studio-social/storie-v2/` (`storia.html` + `rendi-storie.mjs`,
`carosello.html` + `rendi-carosello.mjs`). Nel file JSON si mettono `colori` (senape, cotto, panna, ink: dal file cliente di
`marchio.mjs`) e `marchio` (il nome dell'attività): l'esempio pronto è
`consegne/social/campagne/2027-01-piacenza-accesa/storie-v2/esempio-attivita.json`. Le storie di MyCity sono `a-serranda-giu.json`.
