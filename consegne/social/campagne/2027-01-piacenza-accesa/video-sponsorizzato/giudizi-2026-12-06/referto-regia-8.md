# Referto regia 8: reel «Piacenza resta accesa», versione Achird (26,1 s)

## In parole semplici
Il video è completo nella storia: c'è il gancio, il problema, la promessa, il prezzo e l'invito. Non gli manca un pezzo che richieda altri secondi o una voce nuova. Gli mancano due righe di scritta (cos'è MyCity, chi c'è dietro) e un finale con più tempo per essere letto e toccato. Sono tutte correzioni di solo montaggio, senza spesa.

## Cosa cambia per te
Il video si può pubblicare lunedì anche così. Le quattro correzioni qui sotto alzano la probabilità di ENTRO, ma nessuna è bloccante. Una decisione è tua: mettere un nome vero («Ti risponde Nicola») sotto il logo finale.

## Cosa devi fare
Dire sì o no alle correzioni 1-4. Ci lavora il montaggio: si rifà il video con `monta.mjs`, nessuna voce nuova.

## Cosa non ho verificato
- Non ho ascoltato il video: la voce l'ha sentita solo Gemini Lite, 2 chiamate su 12 (una col video muto, una con l'audio). Lite si contraddice da una chiamata all'altra: lo uso solo dove le scritte o i tempi del video lo confermano.
- La curva di attenzione è una stima mia dai tempi dei tagli e delle frasi, non un dato di Instagram. Il dato vero si legge dopo la pubblicazione (quota che resta dopo 3 s).
- Non so come è impostato l'annuncio da 21 € (obiettivo messaggi con pulsante «Invia messaggio»?). La correzione 2 ne dipende.
- Non ho visto il video dentro Instagram. Ho guardato un fotogramma ogni 0,5 s (52) più 5 fotogrammi grandi.

---

## Dettagli tecnici

### 1. Curva di attenzione stimata (100 = tutti quelli che hanno iniziato)
Tempi dai tagli misurati da `controlla-reel.mjs` (17 tagli, mediana 1,33 s, primo taglio 0,77 s) e dai fotogrammi.

| Secondi | Cosa c'è | Resta | Nota |
|---|---|---|---|
| 0,0-0,8 | via di Piacenza con luci, «Hai un'attività a Piacenza?», voce subito | 100 → 78 | Il primo secondo è una scena sola, voce a 0,0 s. Qui scappa chi non ha un negozio: va bene. |
| 0,8-2,5 | «Il 6 gennaio queste luci si spengono», luci che si spengono con i «clac» | 78 → 66 | **Primo punto debole**: la frase è la più lenta del video (circa 4 sillabe al secondo) e la scena si scurisce quasi del tutto a 2,0 s. |
| 2,5-4,1 | «Tutte…» (2,75) «tranne una.» (3,55), vetrina che resta accesa | 66 → 70 | Il gancio si accende qui: il ciclo aperto tiene. Cade a 2,75 s, dentro i 3 s di Instagram, ma tardi. |
| 4,1-5,1 | silenzio vero, portico vuoto, «Arriva il mese vuoto.» | 70 → 68 | Il silenzio ferma, non fa scappare. Un secondo è il massimo. |
| 5,1-6,8 | «Ma tu la serranda la alzi lo stesso!», uomo in inverno | 68 → 66 | Il rilancio con la voce di scatto riprende chi stava per scorrere. |
| 6,9-10,1 | «Con MyCity ti ordinano ANCHE a negozio chiuso», scheda ordini, notifica | 66 → 58 | **Secondo punto**: MyCity appare per la prima volta a 6,9 s e nessuna scritta dice cos'è. Chi non ha capito scorre qui. |
| 10,2-14,0 | «Mandi le foto…» (10,25), «Le consegne le facciamo noi» (12,5) | 58 → 47 | **Punto più debole del video**: due promesse operative di fila, 3,8 s senza emozione. È la parte «didascalica» che Lite ha segnalato. |
| 14,0-16,1 | «Quanto costa?» poi «0 € per entrare» | 47 → 51 | Il rilancio a metà funziona: è il punto in cui sale. |
| 16,2-18,8 | «Se non vendi, non paghi», scheda grigia «10%» | 51 → 47 | La scheda grigia a 17,0 s è l'unica senza immagine: cala un po'. |
| 18,9-21,5 | «anche dei clienti di sempre», lista clienti, «E restano TUOI», «Vedi chi ti compra» | 47 → 44 | La lista dei nomi (Marta, Luca, Anna) e «Vedi chi ti compra» restano a schermo meno di 1 s: Lite le segna come illeggibili. |
| 21,5-23,4 | «Quella accesa?» (21,55), pausa, «Sei tu.» (22,79) sulla vetrina | 44 → 46 | La domanda del gancio si chiude: chi è arrivato qui resta. |
| 23,4-26,1 | cartello arancio «ENTRO», voce «Scrivici una parola sola: ENTRO» (23,48-25,33), poi 0,8 s di silenzio | 46 → 40 | Chi vuole scrivere deve leggere e toccare in 2,7 s. |

Chi resta fino all'invito, nella mia stima: circa 4 su 10 di quelli che hanno superato il primo secondo. Per un video di 26 s da un conto sconosciuto sarebbe buono. Dato non misurato.

### 2. È completo?
**Sì, nella storia.** Ogni pezzo c'è: chi (Piacenza, attività), problema (mese vuoto), promessa (ti ordinano anche a negozio chiuso), come funziona (foto, pagina, consegne), prezzo (0 €, 10%, clienti tuoi), azione (ENTRO), cosa segue («ti rispondiamo noi», «scrivere non ti impegna»). Lite col video intero risponde giusto su prezzo, azione, perché adesso e perché fidarsi del rischio. Allungare non serve: a 26,1 s siamo vicini al tetto dei 30 s e il video è già fitto.

**Manca davvero:**
1. **Cos'è MyCity, in una parola.** La parola «online» non c'è né detta né scritta. Lite col video intero lo ha capito, ma senza audio lo ha letto come «vetrina/app» e alcuni titolari lo leggeranno come «un'app da installare». Un solo rigo scritto a 7,0 s lo chiude.
2. **Chi c'è dietro.** Il nome del marchio compare solo come logo. Non c'è una persona, né «di Piacenza», né il nome di chi risponde. Lite lo dice: «chi c'è dietro non viene specificato». Per un titolare che deve scrivere a uno sconosciuto è il primo freno.
3. **Il senso di «per chi».** Tutte le clip e la scheda ordini mostrano pane (Pane di casa, Pane al latte, Panini). Una parrucchiera o un negozio di abiti vede un forno. Con 21 € di annuncio su «attività di Piacenza» è uno spreco reale.
4. **Dove si scrive.** «In privato» dice come, non dove. Se l'annuncio ha il pulsante «Invia messaggio» il titolare deve saperlo.

**Sarebbe bello (non mancano):** una faccia vera o la voce vera di chi risponde; un negozio vero con nome; i giorni per avere la pagina pronta (non sono scritti in nessun fatto verificato, quindi non si dichiarano); le categorie accettate; una prova con numeri (ci sono 0 negozi con vendite da citare: non si inventano). Lite chiede anche «chi fa le consegne» e «i tempi»: la prima è detta a 12,5 s, la seconda non è un fatto confermato.

**Non servono:** una spiegazione più lunga del 10%, un secondo rilancio, altra musica, altre scene. E nessuna voce nuova: la voce è scelta e resta.

### 3. Correzioni, dal maggiore effetto sul numero di ENTRO
Tutte senza spesa e senza voce nuova: solo `montaggio.html` e `monta.mjs` con le clip di `clip-vere-2026-12-05`.

1. **Più tempo al finale (23,4-26,1 s).** Oggi il cartello ENTRO sta 2,7 s e dopo la voce (25,33) restano 0,8 s. La riga «Scrivere non ti impegna.» è la più piccola del video. Cosa fare: stendere la coda a 27,6 s (si resta sotto i 30), tenere la musica alla fine come ora (chiusura netta in 0,3 s) e portare «Scrivere non ti impegna.» alla grandezza di «In privato: ti rispondiamo noi.». Effetto: è l'unico secondo che decide l'azione. Il rischio di un finale troppo corto è il più alto del video.
2. **Dire dove si scrive, a 23,8 s.** Sostituire «In privato: ti rispondiamo noi.» con «Scrivici ENTRO nei messaggi di Instagram. Ti rispondiamo noi.» Se l'annuncio ha il pulsante «Invia messaggio», meglio «Tocca «Invia messaggio» e scrivi ENTRO». **Dipende dall'impostazione dell'annuncio: chiedere a Nicola.**
3. **Una riga che dice cos'è e di chi, a 7,0-9,5 s e a 23,4 s.**
   - A 7,0 s, sotto «Con MyCity», una riga piccola: «il negozio online di Piacenza», che resta fino a 9,5 s. A 7,0 s il titolo c'è già, quindi non servono parole nuove nella voce.
   - A 23,4 s, sotto il logo del cartello finale: «MyCity · Piacenza». Se Nicola accetta, «Ti risponde Nicola» al posto di «ti rispondiamo noi». **La decisione è sua: un nome vero è la prova di fiducia più forte che il video può avere senza girare nulla.** Attenzione: la risposta automatica arriva prima di una persona: «ti rispondiamo noi» resta vero anche così.
4. **Rendere leggibili le due schermate lampo (20,0-21,5 s).** La lista clienti entra a 20,0 s e «Vedi chi ti compra.» a circa 21,0 s, 0,45 s prima del taglio a 21,47 s. Cosa fare: togliere «Vedi chi ti compra.» (la voce dice già «E restano TUOI»), così la lista resta pulita e il titolo si legge in 1,2 s.
5. **Le righe di «Il tuo negozio» non solo pane (7,0-10,1 s).** Cambiare le voci della scheda: «Pane di casa / Mazzo di fiori / Sciarpa di lana» (o simili), così un negozio di fiori o di abiti si riconosce. Le clip restano quelle: cambia solo il testo della scheda.
6. **Gancio più grande (0,0-3,0 s).** «Hai un'attività a Piacenza?» è piccola e la voce non la dice. Ingrandirla del 25% e tenerla a schermo fino a 3,0 s (oggi sparisce quando partono le luci). Effetto piccolo: chi non è titolare scappa comunque.
7. **Tagliare mezzo secondo sulla frase lenta (0,0-2,5 s).** Se `monta.mjs` lo permette senza toccare la voce, accorciare 0,2 s di buio dopo «spengono» (a 2,0 s la scena è quasi nera). Spostare «Tutte…» a 2,5 s invece di 2,75 s. Effetto piccolo, ma il gancio cade dentro i 3 s. **Non si tocca la voce: se per farlo serve ritagliare la voce, si lascia.**
8. **Il giro (ultimo fotogramma simile al primo): non farlo.** L'avviso di `controlla-reel.mjs` (somiglianza 0,30) vale per i video da rivedere. Questo è un annuncio a pagamento che vive di un solo invito: il cartello ENTRO deve restare l'ultima cosa vista. «Quella accesa? Sei tu.» sulla via a 21,5-23,4 s fa già il ritorno al gancio.

### 4. Domande della skill (§5 e 13-bis), una per una
- **Gancio (0-2,5 s):** sì, ferma. Voce da 0,0 s, scena vera, domanda scritta sul pubblico giusto. Il «tranne una» arriva a 3,55 s: tardi per lo standard di 3 s, ma la frase intera parte da 0,0.
- **Ciclo aperto:** regge. La domanda si apre a 3,55 s e si chiude a 22,79 s. Lite capisce «Sei tu» come chiusura. Non ho misurato il tono: l'ultimo referto dice che per Achird «Sei tu» suona come domanda in 3 ascolti su 5. È un rischio vecchio e noto.
- **Silenzio a 4,1 s:** funziona; non toccarlo.
- **Senza audio:** Lite, col video muto, ha capito prezzo, a chi parla, che si ordina anche a negozio chiuso. **Non ha detto «scrivi ENTRO»**: ha scritto «mandare le foto». Un'unica prova, con un modello incostante, ma dice una cosa vera: nel muto il cartello ENTRO è l'ultima cosa e dura 2,7 s. Per questo la correzione 1.
- **Chiamata finale:** una parola, un gesto. Chiara. Manca il dove (correzione 2).
- **Giro:** vedi correzione 8.
- **Riga «Scene e voce ricostruite»:** presente in tutti i fotogrammi controllati.

### 5. Fonti
`controlla-reel.mjs --json` sul file copiato in `regia8/v.mp4` (misure: 26,13 s, 17 tagli, mediana 1,33 s, −15,2 LUFS, picco −1,3 dBTP). Tempi delle frasi da `battute.json`. Fotogrammi `regia8/tile.png` e `regia8/row.png`. Gemini: `regia8/r-muto.json`, `regia8/r-audio.json`.
Scorecard (1-5): Altitudine 4 · Verità 4 · Craft 4 · Cliente 3 · Sistema 4 · Anima 4. Assi più bassi: Cliente (non dice dove si scrive né cos'è in una parola) e Verità (la curva è una stima).
