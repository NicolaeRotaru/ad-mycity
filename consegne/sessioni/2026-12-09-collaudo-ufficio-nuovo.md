---
data: 2026-12-09 12:25
chi: collaudatore (skill collaudo), separato dal costruttore
oggetto: pagina /ufficio nuova, ramo claude/stoic-mayer-dc50q7, diff 777cb5c..8758521 in pannello/
---

# Collaudo della nuova pagina dell'ufficio

## In parole semplici
La pagina nuova disegna l'ufficio identico al prototipo approvato: confrontato pixel per pixel in 9 casi, zero differenze. Compiti, chat, menu Prova, telefono, riduci movimento e il login scaduto funzionano.
Però su un computer normale la pagina non sta in una schermata. È lunga circa 1.590 px invece di 900, e la pianta resta tagliata a metà: sopra c'è una fascia vuota, sotto finiscono fuori schermo la legenda, i tasti «Rivedi le mosse» e la scritta «Prova · niente di vero».

## Cosa cambia per te
Il verdetto è **bocciato**, per un difetto solo, grave, che capita da solo appena apri la pagina. La causa è trovata e la correzione è di una riga.

## Cosa devi fare
Niente. Ripara il costruttore, poi si rifà il collaudo.

## Cosa non ho verificato
- Il processore l'ho misurato solo sul filo principale della pagina (Chrome, il dato TaskDuration). La misura su tutti i processi del browser non ha funzionato: lettura vuota.
- Non ho provato su un telefono vero, né su Safari o Firefox: solo Chromium senza finestra, con densità dei pixel 1 e 2.
- Il 304 l'ho provato in locale, senza un worker vivo. In produzione il worker batte ogni 20 secondi (vedi il difetto 2).
- La «squadra finta» da 201 non è servita: la squadra vera ha già 201 senior in 33 squadre, e ho provato quella.

---
Dettagli tecnici

## VERDETTO: bocciato

### Difetto 1 — GRAVE: sopra i 900 px la pagina non sta in una schermata e la pianta resta tagliata
- **File:** `pannello/src/components/ufficio/Ufficio.tsx`, contenitore di pianta e colonna: `<div className="flex min-h-0 flex-1 flex-wrap gap-[13px]">` (circa riga 1205).
- **Causa:** con `flex-wrap` il contenitore diventa multi-riga. L'altezza della riga la decide il contenuto della colonna («Il punto» è alto 1.511 px), non `h-[100dvh]`. Di conseguenza `overflow-auto` della colonna non entra mai in gioco, e lo stage cresce a 1.440 px.
- **Come si ricrea:** login, apri /ufficio a 1440×900. Lo stage misura 1.440 px, la pagina 1.589 px, la barra «Rivedi le mosse» comincia a y=1.531. A 1920×1080: stage 1.440, pagina 1.589. A 1280×800: pagina 1.608. Screenshot: `shots/lay-3101-1920x1080.png`, `shots/dopo-4-prova-si.png`.
- **Effetti che capitano da soli:**
  1. La camera centra la pianta in un riquadro alto 1.440 px: la prima schermata mostra una fascia vuota sopra e solo metà dell'ufficio.
  2. La scritta «Prova · niente di vero» (`bottom-[55px]`) finisce fuori schermo. Dopo 5,5 s l'avviso sparisce e la simulazione resta senza etichetta visibile. Intanto la colonna «Il punto adesso» dice «Un senior ti aspetta.» con un numero simulato.
  3. Cambiando linguetta la pianta cambia forma. «Il punto» dà stage 1.440 px e pagina 1.589; «Scheda» vuota e «Chat» danno stage 738 e pagina 900. Il rapporto passa da circa 0,6 a circa 1,2, e `costruisciSede` ridispone l'ufficio.
- **Prova della causa:** con `flexWrap='nowrap'` iniettato nel browser la pagina misura 900 px, lo stage 738 e la barra sta a y=829.
- **Riparazione proposta:** riga senza `flex-wrap` sopra i 900 px (es. `max-[899px]:flex-col` oppure il wrap solo dentro la `@media (max-width:899px)` già esistente).

### Difetto 2 — minore: l'ETag non dà quasi mai 304 quando il worker è vivo
- `pannello/src/app/api/ufficio/route.ts:73-78` calcola l'impronta su `corpo`, e `corpo` contiene `worker: { ultimo, vivo }`.
- `cervello/worker.sh:1303` scrive il battito ogni `WORKER_BATTITO_SEC` (20 s di default). Quindi a ogni lettura al minuto `worker.ultimo` è cambiato, l'ETag cambia e il 304 non arriva.
- La pagina funziona lo stesso, ma il guadagno promesso sparisce nel caso normale.
- Riparazione: nell'impronta mettere `worker.vivo` e non `ultimo`, oppure arrotondare `ultimo` al minuto.

### Difetto 3 — minore: la prova dei posti veri non vede tre varianti
Rimesse una per una in una copia di `posti-veri.ts`, la prova resta verde:
- **La finestra di un'ora diventata due ore cambiando la costante** (`UN_ORA = 7_200_000`). La prova costruisce i casi con la stessa costante (`fa(1.5 * UN_ORA)`), quindi scala con lei. La stessa variante scritta nel confronto (`adesso - t < 2 * UN_ORA`) invece la vede.
- **T che sovrascrive un posto già preso** (togliere `!pv[nome] &&` nel ciclo delle cabine).
- **I accettato anche con una data nel futuro** (togliere `t <= adesso + 60_000`).
Riparazione: date scritte a mano nella prova (es. `ADESSO - 5_400_000`) e due casi in più.

### Difetto 4 — minore: il codice e i dati scaricati per vedere la pianta sono cresciuti
- `next build` dà /ufficio 48,9 kB invece di 67,7 kB, e First Load 152 kB invece di 170.
- Però `squadra.json`, caricato a parte, sta in un pezzo da 146 KB, 38,5 KB compressi, e serve sempre per disegnare la pianta.
- Il totale da scaricare è 45,3 + 38,5 = 83,8 KB gzip. Prima era 64,5 KB gzip, con tutto dentro il pezzo della pagina.
- Il pezzo dei profili pesa 38,5 KB compressi, non 27 KB come dice il commento.
Riparazione: caricare solo i campi che servono alla pianta.

### Note minori (non bocciano)
- `Pianta.tsx:178-183`: nella modalità normale il ciclo `requestAnimationFrame` gira a ogni fotogramma e ridisegna la tela intera ogni 111 ms anche se non si muove niente (≈9 `drawImage` al secondo). È la ragione per cui il processore resta sopra il 3%.
- `Ufficio.tsx`: «Prova non disponibile» mette lo stesso `inProva=true`, quindi compare la scritta Prova anche se non si simula niente. Capita solo se manca qualcuno della squadra.
- `Ufficio.tsx` (import di `squadra.json`): manca il `.catch`. Se il pezzo non si scarica, la pianta resta su «Disegno la pianta…» senza dirlo.

## Cosa regge (provato, non ragionato)
| Prova | Esito |
|---|---|
| Lente A: prova dei posti veri rotta apposta, 11 varianti | 8 rosse, 3 verdi (difetto 3). La variante «R senza il secondo» dà rosso (2 fail) |
| Prove dell'ufficio dalla radice col loader | 108 su 108; `tsc --noEmit` 0 errori; `next build` riuscito |
| Fedeltà al prototipo, `disegnaFermo`+`disegnaVivo`, stessi dati e camera | 0 byte diversi in 9 casi su 9 (vedi tabella sotto); il confronto vede anche un colore cambiato di 1 unità (76 byte) |
| `strada` del porting contro quella del prototipo | 1.104 percorsi, 0 diversi |
| 1. risposta 401 | riga «il login è scaduto…» in testata, sia alla prima lettura sia dopo dati buoni; la pagina resta su |
| 401 contro If-None-Match giusto (server vero) | senza login, con `*` o con cookie falso: 401; col login: 304 |
| 2. compiti | POST `{senior:"seo",testo:…}`; bozze separate per seo e analista; un compito pronto non parte nei primi 700 ms (0 POST, Affida disabilitato), dopo la pausa parte |
| 3. chat | i messaggi della stessa chat hanno lo stesso id; «Nuova chat» dà un id diverso; Archivia e Riporta funzionano |
| 4. menu Prova, 6 voci | la scritta compare con tutte e 5 le scene; «Rimetti com'era» la toglie (0). Fuori schermo a 1440×900 (difetto 1) |
| 5. telefono 390×844 | scrollWidth 390, quindi niente scorrimento orizzontale; la pianta va da 252 a 776, la colonna comincia a 789 |
| 6. riduci movimento | due screenshot a 1 s e a 2 s identici; senza riduci movimento diversi (il controllo diventa rosso) |
| 7. 201 senior in 33 squadre | la squadra vera, nessun errore |
| 8. pianta ferma quando non si vede | telefono: 17 `drawImage` in 2 s; scorsa via: 0; tornata: 9 in 1 s. Scheda nascosta: 0; tornata: 8 |
| 9. console | nessun errore, a parte il 401 voluto; con 304 manda If-None-Match, niente errori, l'ora in testata si aggiorna |
| Robustezza dati | risposta minima, `ora`/`worker` mancanti, battito storto, battito a zero, eventi da sconosciuti o con date rotte, stato sconosciuto: 0 errori. `coda:null` e `null`: «la risposta è incompleta», nessuna caduta |
| Timer allo smontaggio (letto nel codice) | rAF, timeout, IntersectionObserver e visibilitychange puliti in Pianta; intervallo e avvisi puliti in Ufficio. Restano due `setTimeout` brevi non puliti (pausa del compito pronto, chiusura della casella): solo un setState a vuoto |

Fedeltà, byte diversi per caso: giorno 0 · notte con scelto e due che camminano 0 · tramonto e calore 0 · filtro M 0 · wk:false e codaPiu 3 con zoom sulla Macchina 0 · posti K/R/T/I 0 · zoom su Marketing 0 · ricerca 0 · densità 2 0.

## Le misure, prima e dopo (1440×900, stessi dati locali del vault)
| Cosa | Prima (777cb5c) | Dopo (8758521) |
|---|---|---|
| Processore a pagina ferma e visibile (filo principale, TaskDuration su 20 s) | 19,2-20,1% | 7,5-8,1% · 5,1% col difetto 1 riparato · 1,1% con riduci movimento · 0% a scheda nascosta |
| KB compressi della pagina (`next build`, riga /ufficio) | 67,7 kB (First Load 170) | 48,9 kB (First Load 152) + 38,5 KB gzip di `squadra.json` a parte |
| Totale gzip per vedere la pianta | 64,5 KB | 83,8 KB |
| y dove comincia la pianta | 691 px | 78 px |
| Altezza della pagina | 3.170 px | 1.589 px (900 col difetto 1 riparato) |
| Letture di /api/ufficio al minuto | 1,0 (più 1,0 di /compito) | 1,0 (più 1,0 di /compito); 304 solo se il worker non batte |
| 401 con If-None-Match giusto | — | 401 |
