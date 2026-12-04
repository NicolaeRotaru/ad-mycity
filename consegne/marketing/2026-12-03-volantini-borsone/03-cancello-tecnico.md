---
tipo: cancello-tecnico
data: 2026-12-04 00:35
autore: qa-designer (senior)
colore: 🟢 controllo e referto; la stampa resta 🔴 con la firma di Nicola
oggetto: tre volantini + borsone, file di stampa del 3/12/2026
verdetto: NON PASSA — 17 punti trovati, di cui 0 bloccanti, 7 da correggere e 10 note
---

# Cancello tecnico: volantini e borsone

## In parole semplici
Questo è il controllo tecnico finale dei tre volantini e della grafica del borsone, prima della tipografia.
Serve a trovare gli errori che costano soldi una volta stampati: un QR che non si legge, un testo tagliato, un colore sbagliato.
Ho ricontrollato i file con prove mie, non con quelle del designer (chi ha impaginato i file).
I quattro QR portano tutti all'indirizzo giusto, etichetta compresa: nessuna lettura sbagliata in nessuna prova.
I testi stampati sono identici a quelli approvati, parola per parola, e non promettono niente di vietato.
Il comando che rifà tutto funziona e rifà file identici a quelli consegnati.

Però il pezzo non è ancora pronto per la tipografia, per sette motivi che si correggono in poche ore.
I tre più seri sono questi.
Il carattere del testo piccolo è salvato in un formato che molte tipografie segnalano o rifiutano.
Un giallo-senape usato nei titoletti non è quello del marchio: è un altro giallo, più vicino a quello di Glovo, che il marchio vieta.
Sulle strisce da strappare l'indirizzo del sito sta a 3,5 mm dal taglio, e la regola del brief è 4 mm.
Un esempio: sulla prima striscia della bacheca «mycity-marketplace.com» comincia a 3,5 mm dal bordo.
Se la taglierina sbaglia di un millimetro, la scritta finisce a 2,5 mm dal bordo e sembra un errore.

C'è anche un problema nella prova del designer.
La sua prova dice «tutto verde», ma l'ho fatta restare verde anche con un indirizzo sbagliato e con un'abbondanza di 1 mm invece di 3.
Quindi oggi quella prova controlla che il file sia uguale al programma, non che sia uguale al brief.

## Cosa cambia per te
Niente va in tipografia finché il designer non chiude i sette punti dell'elenco in fondo.
Nessun punto tocca i testi o l'idea: sono correzioni tecniche.

## Cosa devi fare
Niente adesso. Dopo le correzioni serve una prova su carta, di cinque minuti, con due telefoni veri.
Stampi i volantini in ufficio, a grandezza vera, e inquadri i QR da tre distanze: 20, 30 e 50 centimetri.
È il punto 7 dell'elenco e non lo può fare una macchina.

## Cosa non ho verificato
Non ho provato nessun QR con un telefono vero: ho simulato le foto al computer, con due lettori di QR diversi.
Non ho il profilo colore della tipografia, quindi non so di quanto cambieranno i colori in stampa.
Non conosco il tessuto vero del borsone né la sagoma del fornitore: le misure del borsone restano provvisorie.
Non ho giudicato l'idea, la gerarchia e il gusto: è il lavoro del direttore creativo.
Il giallo di Glovo come #FFC244 è il valore che si cita di solito: non l'ho controllato sul manuale di Glovo.

---

## Il verdetto in una riga
**NON PASSA.** Nessun difetto rende il pezzo inutilizzabile, ma sette punti violano una regola del brief o del marchio.
Dopo la correzione si rilancia questo stesso controllo: i comandi sono in fondo.

---

## Dettagli tecnici

### Le 8 risposte (comando · numeri)

**1. La prova del designer è vera? Vera sui suoi dati, ma circolare.**
- `node creativi/stampa-2026-12/prova-qr.mjs` → exit 0: 16 PDF, 32 QR (a 300 e 100 dpi), simbolo minimo 28,0 mm, 0 difetti.
- Copie in scratchpad, una mutazione per copia:
  - retro del borsone senza QR → exit 1 (rosso giusto);
  - QR del banco al posto di quello dei passanti → exit 1 (rosso giusto);
  - PDF troncato → exit 1, ma per crash (`Couldn't find trailer dictionary`): niente riepilogo, i file dopo non vengono provati.
  - **URL del borsone cambiato in `utm_source=borsona` dentro `lib.mjs`, file rigenerati → exit 0.** Verde falso.
  - **Abbondanza portata da 3 a 1 mm in `volantini.mjs`, file rigenerati → exit 0** (misura 107×150 «dichiarata 107×150»). Verde falso.
- Causa: gli URL attesi vengono da `QR_URL` di `lib.mjs`, la stessa costante che genera i QR. Le misure attese vengono dal `manifest.json` scritto dal generatore. Il controllo dei caratteri accetta il Type 3.

**2. QR nella variante scomoda.** 72 dpi, poi `-blur 0x1`, poi `-level 0%,100%,0.8`, poi `+level 20%,80%` (contrasto al 60%). Ritaglio con 5 mm di contorno, lettore jsQR, secondo parere con OpenCV.
- Borsone quadricromia 4/4. Borsone un colore 12/12 su tre tessuti simulati (#F1E9D8, #E0D2B4, #D6C8AC, inchiostro ricostruito opaco).
- Bacheca, QR grande da 58 mm: 8/8.
- QR piccoli, letti solo quando l'immagine è nitida: banco 2/8, passanti 1/4, strisce 10/40. Con lo sfocato: 0.
- A 120 dpi: banco 8/8, passanti 4/4, strisce 40/40, bacheca 8/8, quadricromia 4/4. Un colore 10/12: i 2 errori sono sui tessuti scuri col contrasto al 60%.
- Il limite pratico: sotto circa 3,5 pixel per modulo i QR piccoli (modulo da 0,68 a 0,76 mm) non reggono lo sfocato.
- **URL letti ma diversi dal brief: 0** su tutte le letture (72, 96, 120 e 150 dpi, entrambi i lettori).
- Contrasto del borsone a un colore, terracotta su tessuto: 4,11:1 su naturale chiaro, 3,32:1 su naturale scuro, 3,01:1 su TNT grezzo. Differenza di luminanza da 66 a 42 punti su 100. La quadricromia (inchiostro su piastra panna) ha 13,39:1 e 91 punti.
- Correzione d'errore dedotta dalla versione letta: volantini versione 6/7 → Q; borsone versione 7 → H. Lato del simbolo: banco 31, passanti 33, bacheca 58, strisce 28, borsone 120 mm. Tutti sopra il minimo del brief (25 e 100 mm).
- Zona di rispetto misurata sul raster: banco 6,3 moduli, bacheca 6,6, strisce 5,3, passanti 4,0, borsone a un colore 9,7.
- Borsone quadricromia: 4 moduli sui lati, ma solo **3,1 moduli negli angoli**. Il raggio di 8 mm della piastra entra nella zona di rispetto. Misurata in diagonale dall'angolo del simbolo la distanza è 4,4 moduli.

**3. Misure e abbondanza.** `pdfinfo -box` su 16 PDF, raster a 300 dpi (borsone anche a 100 dpi).
- Formati: «pulito» A6 111,00×154,00 mm, «tipografia» 130,99×173,99 mm, «pulito» A4 216,00×303,00 mm, «tipografia» 236,00×323,00 mm. Borsone 400,05×400,05 e 200,02×400,05 mm (0,05 mm in più, irrilevante).
- Nessun PDF ha TrimBox o BleedBox propri: il riquadro di taglio coincide con la pagina intera, abbondanza compresa.
- Abbondanza sul raster, togliendo l'ultimo pixel parziale: banco fronte, banco retro e passanti hanno 0 pixel fuori posto, lo sfondo arriva al bordo.
- Bacheca (tutte e due le versioni): **filo bianco di 0,25 mm in alto e 0,17 mm a destra**. Tutto il contenuto è spostato di 0,25 mm verso il basso: la fascia terracotta va da 0,254 a 91,27 mm invece che da 0 a 91. L'abbondanza vera è 2,75 mm in alto.
- Segni di taglio: 1.416 pixel scuri per pagina, solo nel margine esterno, non toccano l'abbondanza.
- Distanza minima dal taglio di testo e QR:
  - banco fronte 4,66 mm (l'indirizzo sotto il QR); banco retro 5,08 mm; passanti 4,40 mm (bordo della zona chiara del QR);
  - **bacheca 3,47 mm a sinistra e 3,56 mm a destra**: è l'indirizzo sotto il mini-QR delle strisce 1 e 5, largo 34,97 mm in una striscia da 42 mm;
  - fondo delle strisce 4,40 mm; le linee di strappo arrivano al bordo, e devono.
- Borsone: logo del fronte e dei lati **29,89 mm a sinistra e 30,14 mm a destra**, cioè a filo del limite di 30 mm. Retro: minimo 52,83 mm, va bene.

**4. Caratteri.** `pdffonts` su 16 PDF.
- 11 PDF hanno testo, tutti con caratteri incorporati (colonna emb = yes).
- **Ma tutto il testo in Inter è Type 3**, cioè non un carattere vero ma glifi disegnati uno per uno: da 2 a 16 font Type 3 per file (es. banco: 10 font, 91 glifi). Il motivo: Chromium converte in Type 3 i caratteri variabili, e `inter-latin-wght-normal.woff2` lo è.
- I glifi sono vettoriali: 0 glifi su 237 contengono immagini (controllati banco, bacheca e retro del borsone), si stamperanno nitidi. Il difetto è il formato, non la resa.
- Prova fatta: lo stesso testo con Inter statico (`@fontsource/inter`, pesi 600 e 800) esce come `Inter-SemiBold` e `Inter-ExtraBold` CID TrueType, senza Type 3.
- Fraunces è già CID TrueType.
- Wordmark del borsone in tracciati: fronte e lati hanno 0 caratteri. `pdftotext` non trova «MyCity» come testo in nessuno dei 6 PDF del borsone. Il retro contiene come testo solo «La tua città in un click» e «mycity-marketplace.com».

**5. Colori.** `grep` degli esadecimali nei 16 HTML di stampa, e operatori di colore dentro i PDF.
- Di palette: #C0492C, #E8A33D, #5A7C42, #2C2A28, #FBF7F0, #FFFFFF.
- **Fuori palette: #F4BC53** («senapeChiaro»), in 13 HTML su 16 (tutti tranne il borsone a un colore) e negli stessi 13 PDF. Dove sta:
  - nella sillaba «My» del wordmark del borsone quadricromia. Qui è corretto: è il colore del logo ufficiale su fondo scuro (`wordmark-ondark.svg` usa #F4BC53 + #FFFFFF);
  - **negli occhielli** di banco fronte, banco retro, bacheca e passanti;
  - nella chiamata «Inquadra e scopri» e nei pallini dei passanti;
  - nella parola «click» sul retro del borsone quadricromia.
- Su terracotta, #F4BC53 fa 2,88:1 e la senape di palette #E8A33D fa 2,30:1. Tutti e due restano sotto 4,5:1 per testo piccolo. Panna fa 4,65:1, bianco 4,96:1.
- #F4BC53 è a ΔE 9,5 dal giallo Glovo (#FFC244), più vicino della senape di palette (ΔE 14,2).
- Bacheca e banco «a sito aperto» hanno due senapi diverse sullo stesso foglio: #E8A33D nel wordmark e #F4BC53 negli occhielli.
- #000/#FFF: solo segni di taglio e margine della versione tipografia, va bene. #E7E1D6, #F1E9D8 e rgba(): solo anteprime, non vanno in stampa.
- **Rischio da RGB a CMYK** (dichiarato, non da risolvere ora): tutti i PDF sono DeviceRGB, senza profilo e senza OutputIntent. La tipografia convertirà col suo profilo.
  - La panna #FBF7F0 diventa una velatura del 2-5%: sulla carta non patinata della bacheca può sparire o vedersi a puntini.
  - L'inchiostro #2C2A28 diventa nero in quadricromia: sul testo da 8 pt e sui moduli dei QR un fuori registro sfuoca i bordi.
  - Il borsone a un colore in serigrafia chiede un Pantone: va scelto sulla mazzetta fisica, non ricavato dall'RGB.

**6. Onestà.** `pdftotext` per pagina, confrontato frase per frase con la sezione A di `01-strategia-e-testi.md`.
- 85 frasi approvate su 85 trovate identiche. Gli occhielli sono in maiuscolo per via del CSS, ma la grafia nel sorgente è identica.
- Testo in più: solo i numeri «1 2 3» nei cerchi del retro del banco, che sono segni grafici.
- Parole vietate: 0. Ho cercato numeri di negozi o clienti, «30 minuti», sconti, %, codici, punti, app, carta, POS, @handle, social, nomi di negozi, virgolette di testimonianza, «ordina».
- Versioni «oggi»: 0 informazioni di servizio. Il banco «oggi» è una pagina sola, senza retro; la bacheca «oggi» ha «Tutti di Piacenza».
- Consegna, ritiro e contanti compaiono solo nei file «a-sito-aperto», come prevede il testo approvato.
- Fronte del borsone: c'è solo il logo. Il testo 01 (sezione B) proponeva logo + «Piacenza» piccolo, il brief proponeva il logo da solo. È una scelta da chiudere con Nicola, non un difetto tecnico.

**7. Strisce a strappo.** Ogni striscia ritagliata intera (42×70 mm, lungo le linee di strappo) e letta da sola.
- 5 strisce su 5 in entrambe le bacheche, a 300, 150 e 100 dpi.
- jsQR 60/60, sfocato compreso. OpenCV 30/30 sulle immagini nitide; con lo sfocato perde a 150 dpi (8/10) e a 100 dpi (0/10).
- URL sempre `utm_source=volantino-bacheca`.

**8. Rifacibilità.** `crea.sh` lanciato una volta, su una copia con `output/`, `anteprime/` e `sorgenti/` svuotate, per non toccare gli originali.
- Exit 0 in 21 s: 16 PDF, 13 anteprime, 22 HTML, e la sua prova finale a 0 difetti.
- Confronto con i file consegnati: 22 HTML su 22 identici byte per byte, 16 PDF su 16 identici al pixel a 100 dpi.

### Le correzioni per il designer (in ordine di priorità)

**DA CORREGGERE**

1. **Testo Inter in Type 3.**
   - File `creativi/stampa-2026-12/lib.mjs`, costante `fontFace`: togli la riga `inter-latin-wght-normal.woff2`.
   - Metti cinque `@font-face` statici, pesi 400, 500, 600, 700 e 800, presi da `node_modules/@fontsource/inter/files/inter-latin-<peso>-normal.woff2`.
   - In `crea.sh` aggiungi `@fontsource/inter` al ciclo di `npm install --no-save`.
   - Atteso: `pdffonts` su ogni PDF senza nessuna riga `Type 3`.
   - Consigliato per il fornitore del borsone: retro con claim e indirizzo in tracciati, con opentype.js come già fa `wordmark()`.
2. **Colore fuori palette #F4BC53.**
   - In `lib.mjs` lascia `senapeChiaro` solo per la «My» del wordmark su fondo scuro, cioè `V.quadri.my` in `borsone.mjs`.
   - Gli occhielli in `bancoFronte()`, `bancoRetro()`, `bacheca()` e `passanti()` diventano `C.panna`: è l'unico colore di palette sopra 4,5:1 su terracotta.
   - In `passanti()`, la chiamata «Inquadra e scopri» diventa `C.panna`; i pallini (`.punti li::before`) diventano `C.senape`.
   - In `borsone.mjs`, `V.quadri.accent` («click») diventa `C.senape`.
   - Atteso: `grep -i F4BC53 sorgenti/*.html` lo trova solo nei wordmark su fondo scuro (borsone quadricromia fronte e lato, più il wordmark nuovo dei passanti del punto 4).
   - La scelta finale tra panna e senape per gli occhielli è del direttore creativo: io misuro solo palette e contrasto.
3. **Indirizzo delle strisce a 3,47 mm dal taglio.**
   - File `volantini.mjs`, funzione `bacheca()`, elemento `striscia`: nel div `.url` porta `font-size:${pt(8)}` a `font-size:${pt(7)}`.
   - Atteso: larghezza circa 30,6 mm, margine circa 5,7 mm sulle strisce 1 e 5, sopra i 4 mm.
4. **Manca il wordmark nel piè di pagina** su banco fronte, bacheca (corpo del foglio) e passanti. La regola del marchio dice «footer: wordmark + tagline»; l'handle resta fuori, come vuole il brief.
   - Sui passanti il nome MyCity oggi compare solo dentro l'indirizzo. Sulla bacheca compare solo sulle strisce, che vengono strappate.
   - Copia lo schema di `bancoRetro()`: riga in basso con `justify-content:space-between`, a sinistra il claim, a destra `wm(18, …)`.
   - Colori: su panna `C.senape` + `C.inchiostro`; su terracotta (passanti) `C.senapeChiaro` + `C.bianco`, cioè il wordmark ufficiale su fondo scuro.
   - Il wordmark resta in tracciati e almeno a 4 mm dal taglio.
5. **La prova `prova-qr.mjs` è circolare.**
   - (a) Scrivi dentro lo script i 4 URL copiati dal brief e fallisci anche se `QR_URL` di `lib.mjs` è diverso da questi.
   - (b) Scrivi i formati attesi: A6 111×154 e 131×174, A4 216×303 e 236×323, borsone 400×400 e 200×400 mm, invece di leggerli dal manifest.
   - (c) Fallisci se `pdffonts` mostra `Type 3`.
   - (d) Aggiungi la lettura a 72 dpi con sfocato per borsone e QR grande della bacheca, e la misura sul raster delle distanze dal taglio (4 mm volantini, 30 mm borsone).
   - (e) Prendi l'errore di `pdftoppm` file per file invece di andare in crash.
   - Atteso: rilanciando le mie due mutazioni (URL `borsona`, abbondanza 1 mm) la prova diventa rossa.
6. **Logo del borsone a filo dei 30 mm** (misurato 29,89 mm).
   - File `borsone.mjs`, funzione `facce()`: fronte `logo(M.fronteW - 2 * M.margine - 10)` (330 mm), lato `logo(M.latoW - 2 * M.margine - 10)` (130 mm).
   - Atteso: almeno 35 mm dai bordi. La tolleranza di posizione di chi stampa le borse è di alcuni millimetri.
7. **Prova su carta con telefoni veri, prima dell'ordine** (verifica umana).
   - Stampa i 5 PDF «pulito» al 100%, senza «adatta alla pagina», e ritagliali.
   - Inquadra ogni QR con un iPhone e un Android di fascia media, a 20, 30 e 50 cm, con la luce di un negozio. Per il borsone, il retro a grandezza vera su carta beige.
   - Regola: se un telefono non legge a 30 cm, quel QR si ingrandisce. Si parte dai passanti, da 33 a 36 mm.

**NOTE** (si stampa anche così; da sapere o da chiedere)

8. Rischio da RGB a CMYK (punto 5): chiedere alla tipografia testo nero e QR in solo nero (K), e un Pantone su mazzetta per il borsone a un colore.
9. Mancano TrimBox e BleedBox. Estendi `esattoMediaBox()` in `lib.mjs` perché scriva `/TrimBox` rientrato di 3 mm e `/BleedBox` uguale al MediaBox. Altrimenti dire alla tipografia il formato rifilato, o mandare la versione con i segni.
10. Bacheca: filo bianco nell'abbondanza (0,25 mm in alto, 0,17 mm a destra). Correzione: in `doc()` metti `background:${l.bg}` anche su `html,body` per la modalità «pulito». Gli sfondi vanno estesi di 1 mm oltre la pagina (`-(B+1)mm`).
11. Borsone quadricromia: gli angoli arrotondati della piastra lasciano 3,1 moduli di zona di rispetto negli angoli. Correzione: aggiungi `padding:2.5mm` a `.piastra` e aggiorna in `prova-qr.mjs` il calcolo del lato del simbolo.
12. Borsone a un colore: contrasto da 3,0:1 a 4,1:1 secondo il tessuto. Prima dell'ordine serve un campione del fornitore sul tessuto vero, provato col telefono a 50 cm e a 1 m.
13. Borsone: PDF senza abbondanza e con lo sfondo terracotta disegnato. Se il terracotta è il colore del tessuto, lo sfondo non va stampato. Le misure restano provvisorie finché non arriva la sagoma del fornitore.
14. Fronte del borsone: «Piacenza» proposto nel testo 01 ma assente nel file (punto 6). Decide Nicola.
15. Gli occhielli in maiuscolo trasformano «MyCity» in «MYCITY». Per il direttore creativo: togliere il maiuscolo almeno al nome del marchio.
16. Apostrofo diritto in «dai un'occhiata». In tipografia italiana si usa ’.
17. Per l'AD: i loghi ufficiali usano #F4BC53 (wordmark su fondo scuro) e #1C1A18 (wordmark chiaro), e nessuno dei due è nella palette di `brand.mjs`. Palette e loghi vanno riallineati in una sola fonte.

### Come rilanciare questo controllo dopo le correzioni
I miei script stanno in `/tmp/claude-0/s/259358402726/scratchpad/tools/`:
- `qr-scomodo.mjs`: QR a bassa risoluzione, sfocati e su tessuti simulati.
- `strisce.mjs`: ogni striscia letta da sola.
- `misure.py`: abbondanza e distanze dal taglio.
- `testi.py`: frasi stampate contro testi approvati.
- `cv-decode.py`: secondo lettore con OpenCV.

Lo scratchpad si può cancellare: se servono ancora, vanno copiati dentro `creativi/stampa-2026-12/`. È anche la correzione 5.
