---
tipo: brief
data: 2026-12-03 23:10
autore: AD digitale
richiesta: Nicola, 2026-12-03, testo intero nella citazione qui sotto
colore: 🟢 per bozze e file di stampa. La STAMPA e la SPESA restano 🔴 e vogliono la firma di Nicola
---

# Brief unico della squadra: tre volantini + il borsone della spesa

In breve: quattro pezzi di stampa, tutti con un QR che porta alla home. Questo file contiene i fatti già controllati dall'AD.

## In parole semplici
Servono la grafica di tre volantini (banco, luoghi pubblici, passanti) e quella del borsone. Leggi QUESTO file una volta: non rifare le ricerche.

## Cosa cambia per te
Per ogni pezzo hai misure, colori, fatti veri e cose da non promettere. Per esempio il volantino da banco non dice mai «paghi con carta», perché la carta al lancio è spenta.

## Cosa devi fare
Segui i quattro passaggi della sezione «La squadra e i passaggi» in fondo.

## Cosa non ho verificato
L'account social `@mycity.piacenza` non l'ha verificato nessuno, quindi non si stampa. Non ho verificato nemmeno quando il sito aprirà agli ordini.

## I quattro pezzi
| # | Pezzo | Chi lo vede | Dove sta |
|---|---|---|---|
| 1 | **Volantino da banco** | il cliente di un'attività, mentre paga | una pila sul bancone di un negozio/bar che è su MyCity |
| 2 | **Volantino da bacheca (luoghi pubblici)** | chi passa davanti a una bacheca e ha 3 secondi | bacheche di bar, palestre, biblioteche, università, sale d'attesa |
| 3 | **Volantino per i passanti** | chi lo riceve in mano per strada, in centro | consegnato a mano (volantinaggio), si legge camminando |
| 4 | **Borsone della spesa** | chi lo porta in giro e chi lo vede per strada | grafica di stampa. **Specifica di Nicola, non si cambia.** Sui LATI (i due soffietti) il logo MyCity. DIETRO: in alto «La tua città in un click», sotto il QR che porta alla home. Il FRONTE Nicola non l'ha detto: proposta di default = logo grande (va segnalata come proposta). |

## La richiesta originale
La richiesta di Nicola del 3/12/2026, parola per parola:
«crea una squadra di senior ed esperti per creare il volantino da mettere al banco e quello da lasciare nei luoghi pubblici e quelli da lasciare ai passanti».
In più: «devi creare anche la grafica da mettere sul borsone della spesa (sui lati il logo di mycity, dietro: sopra "La tua città in un click" e sotto il qr che ti porta alla home)».

## I fatti veri (fonte: `MyCity-Vault/90-Memoria-AI/registro-fatti.json`, letti il 3/12/2026 23:00)
- **Sito**: `mycity-marketplace.com` (il nome nudo rimanda a www, i parametri restano: provato 3/12 23:05, risposta 200). Titolo della home: «MyCity Piacenza — Marketplace dei negozi della tua città».
- **Chi c'è dentro**: tutte le attività che vendono qualcosa — botteghe, bar, ristoranti, artigiani, servizi alla persona (`strategia.cliente-core`).
- **Consegna** (`consegna.promessa`, `consegna.fasce-orarie`, `consegna.raggio`, `logistica.bici-consegna`):
  - 3 € di base per tutto il carrello.
  - Fasce dalle 7:30 alle 21:00.
  - Fino a 5 km dal negozio, in bici.
- **Ritiro in negozio gratis** (`ritiro.in-negozio`).
- **Pagamento** (`pagamenti.al-lancio`): contanti alla consegna; la carta c'è ma è ancora spenta → **sul volantino solo «paghi alla consegna, anche in contanti»**, mai «paghi con carta».
- **NON promettere**: numero di negozi o di clienti, «consegna in 30 minuti» (la veloce è una alla volta in tutta la città), sconti, codici, punti fedeltà, app da scaricare (tutte spente al lancio: `prodotto.spente-al-lancio`). Niente testimonianze. Niente nomi di negozi (cancello AR-006: i pezzi sono template riusabili, non intestati a un prospect).
- **Handle social**: `@mycity.piacenza` compare nei brief ma NESSUNO ha verificato che l'account esista → **non stamparlo**. Il QR + il nome del sito bastano.
- ⚠️ **Il sito oggi non è ancora aperto agli ordini** (criterio `lancio.criterio`: 86 difetti gravi aperti al 3/12). I testi devono restare veri anche il giorno in cui si distribuiscono: il messaggio forte è «scopri le attività della tua città»; consegna/ritiro/contanti sono informazioni di servizio, non la promessa principale. L'AD lo segnala a Nicola.

## Il marchio (fonte: `creativi/brand.mjs`, `CHECKLIST-BRAND.md`, `ONESTA-RULES.md`)
- Colori: terracotta `#C0492C` · senape `#E8A33D` · oliva `#5A7C42` · bordeaux `#B82A28` · inchiostro `#2C2A28` · panna `#FBF7F0` · bianco. Vietati giallo-Glovo, arancio-Amazon, blu-tech.
- Caratteri: Fraunces per titoli e wordmark, Inter per il testo. File locali, licenza OFL: `/home/user/mycity/app/fonts/*.woff2` e `/home/user/mycity/app/Fraunces-ExtraBold.ttf`.
- Loghi: `/home/user/mycity/docs/mockup/assets/logo-icon.svg`: quadrato terracotta con «My» in tracciati fissi, il più sicuro per la stampa.
  Poi `wordmark-light.svg` e `wordmark-ondark.svg`: testo «My» senape + «City» inchiostro in Fraunces 800.
  **In stampa il wordmark va convertito in tracciati o il carattere va incorporato.** Non deve dipendere dal font di chi apre il file.
- Attenzione: `creativi/brand.mjs` cerca i loghi in `ad-mycity/marketplace/` che su questa macchina NON esiste → usa i percorsi assoluti sopra.
- Claim scelto da Nicola per il borsone: **«La tua città in un click»** (scritto così, senza punto). La tagline vecchia di `brand.mjs` è «La spesa che tiene viva la città.»: per coerenza la campagna usa il claim di Nicola; l'AD chiede a Nicola se diventa la tagline ufficiale.
- Voce: dai del tu, frasi brevi, una sola idea e una sola chiamata all'azione per pezzo.

## Il QR (uno per pezzo, così si misura quale funziona)
Tutti portano alla home, con un'etichetta che dice da dove arriva la visita:
- QR del banco:
  `https://mycity-marketplace.com/?utm_source=volantino-banco&utm_medium=qr`
- QR delle bacheche:
  `https://mycity-marketplace.com/?utm_source=volantino-bacheca&utm_medium=qr`
- QR dei passanti:
  `https://mycity-marketplace.com/?utm_source=volantino-passanti&utm_medium=qr`
- QR del borsone:
  `https://mycity-marketplace.com/?utm_source=borsone&utm_medium=qr`
Regole: correzione d'errore alta (H sul borsone, che si piega; almeno Q sui volantini), modulo scuro su fondo chiaro, zona di rispetto di 4 moduli, lato minimo 2,5 cm sui volantini e 10 cm sul borsone. Sotto il QR, sempre scritto in chiaro `mycity-marketplace.com`. **Ogni QR va decodificato da programma sul file finale** (jsQR + pngjs sono già installati in `creativi/node_modules`).

## Strumenti già pronti
- `cd /home/user/ad-mycity/creativi` → `node_modules` con `qrcode`, `pdfkit`, `jsqr`, `pngjs`; Playwright + Chromium preinstallati (`require('playwright')`, `chromium.launch()` senza opzioni).
- Metodo consigliato: ogni pezzo è una pagina HTML con le misure vere in mm (`@page { size: …mm }`).
  I caratteri locali vanno con `@font-face`, il QR in SVG vettoriale.
  Playwright ne fa il **PDF vettoriale** con `page.pdf({width, height, printBackground:true})`.
  Poi fa un **PNG di anteprima** a 2×. Abbondanza 3 mm per lato sui volantini e segni di taglio; testo ad almeno 4 mm dal taglio.
- `pdftoppm` e ImageMagick `convert` ci sono per rasterizzare il PDF e controllarlo.

## Dove si scrive
- Testi e strategia: `consegne/marketing/2026-12-03-volantini-borsone/`
- File di stampa e anteprime: `creativi/stampa-2026-12/<pezzo>/` (sorgente HTML + script di generazione dentro il deposito, così si rifanno con un comando)
- Giudizi dei cancelli: `consegne/marketing/2026-12-03-volantini-borsone/`

## La squadra e i passaggi
1. **marketing** → strategia + testi esatti dei 3 volantini (`01-strategia-e-testi.md`). In parallelo:
2. **designer** → sistema di stampa comune + borsone. I testi del borsone sono già fissati da Nicola. Poi i 3 volantini coi testi di marketing.
3. **direttore-creativo** (giudizio: idea, gerarchia, leggibilità a distanza) e **qa-designer** (cancello tecnico: abbondanza, QR decodificato, colori, onestà) in parallelo, sui file finiti.
4. **designer** corregge. L'AD consegna a Nicola.
Regola di scrittura: i testi rivolti a Nicola seguono `cervello/scrittura-umana.md` (sopra la riga «Dettagli tecnici» niente sigle e percorsi).
