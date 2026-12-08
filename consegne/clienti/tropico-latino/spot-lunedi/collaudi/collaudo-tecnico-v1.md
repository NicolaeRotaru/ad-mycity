---
data: 2026-12-08 01:20
chi: qa-designer (cancello tecnico, non ha montato lo spot)
oggetto: spot di El Tropico Latino sui lunedì di dicembre, file tropico-lunedi-1.mp4
verdetto: pronto con riserve
---

# Collaudo dello spot del Tropico: aperti i lunedì di dicembre

**Riassunto in due righe.** Lo spot è pronto con riserve: va corretto il cartello finale, dove l'orario e l'indirizzo finiscono sotto i pulsanti di Instagram.
Il resto passa: scritte a tempo, voce uguale al copione, volume giusto, niente volti né marchi. Due ritocchi sono consigliati.

## In parole semplici
Lo spot è fatto bene quasi ovunque. Le scritte arrivano insieme alla voce. La voce dice esattamente il copione. Il volume è giusto. Su ogni taglio c'è il fruscio. Non ci sono volti, marchi di altri o bottiglie in primo piano.
C'è però un difetto vero da correggere prima di pubblicare: nel cartello finale due righe sono troppo in basso. Sono l'orario «18:30–23:00» e l'indirizzo. Su Instagram, in quella zona dello schermo, ci sono il nome dell'account, la didascalia e il pulsante. Chi guarda l'annuncio rischia di non vedere l'orario.
Ci sono poi due ritocchi consigliati: le date si leggono un po' a fatica sulla tortilla chiara, e la riga «su WhatsApp» è attraversata dal bordo della foto.

## Cosa cambia per te
Così com'è, lo spot non va pubblicato. La correzione però è piccola: si cambiano quattro valori nella regia e si rimonta lo spot in pochi minuti, senza spendere niente. Il resto regge.

## Cosa devi fare
Niente adesso. Dopo la correzione del cartello ti arriva la card da approvare. Lì dovrai decidere una cosa: come dichiarare che la voce è fatta con l'intelligenza artificiale. Per gli spot di MyCity si è scelta l'etichetta «Informazioni sull'AI» di Meta al momento della pubblicazione. Qui la voce parla a nome del Tropico («apriamo», «scrivici», «ci vediamo»), quindi serve anche l'ok del cliente.

## Cosa non ho verificato
- Non ho ascoltato l'audio con le orecchie. Ho misurato i livelli e ho fatto trascrivere la colonna sonora da una macchina.
- Non ho visto lo spot su un telefono, né dentro l'anteprima vera di Meta con le scritte sopra. La zona sicura l'ho controllata con la regola della casa: scritte fra 280 e 1250 px dall'alto.
- Il ritaglio 4:5 del feed di Facebook l'ho solo calcolato, non visto.
- Non ho controllato la licenza della musica `natalizio.mp3`. Non ho controllato nemmeno le condizioni d'uso del modello di voce «preview» col piano gratuito di Google per una pubblicità di un cliente.
- Non ho confrontato all'ascolto questa voce con quella degli spot di MyCity. Questa usa il modello 3.1, quelli il 3.8.

---

## Verdetto: pronto con riserve

Una correzione obbligatoria (il cartello), due consigliate, una condizione per la pubblicazione. Non è da rifare: le correzioni toccano solo la regia e un nuovo montaggio.

## Difetti veri

### 1. Obbligatorio — cartello finale: l'orario e l'indirizzo sono fuori dalla zona sicura
- **Quando:** da 22,70 s (ultima riga entrata del tutto) a 25,23 s, cioè tutto il cartello fermo.
- **Cosa si vede:** ho misurato le righe scure del cartello pixel per pixel, sul fotogramma 25,15 s.
  - date «Lunedì 14, 21 e 28 dicembre»: da 1210 a 1252 px, proprio sul limite;
  - orario «18:30–23:00»: da 1291 a 1331 px, cioè 81 px oltre il limite;
  - indirizzo «Via Mazzini 77/A · Piacenza»: da 1366 a 1398 px, cioè 148 px oltre il limite.
- **Perché è un problema:** sotto i 1250 px, nei Reels sponsorizzati, ci sono il nome dell'account, la didascalia e il pulsante. Il cartello è il fotogramma che la gente ferma, e l'orario è un'informazione che serve davvero. La regola dei 1250 px è anche quella scritta dalla casa (MONTAGGIO.md degli spot MyCity: «sotto i 1250 px dall'alto non si può scendere»).
- **Correzione:** il blocco va da 299 a 1398 px, quindi è alto 1099 px. Lo spazio sicuro va da 280 a 1250 px, cioè 970 px. Bisogna togliere almeno 129 px. Nella regia, alla scena `fine`, nel campo `cartello`:
  - `"top": 280`;
  - `"basso": 670`, che vuol dire fermarsi a 1250 px;
  - `"logoLargo": 260` invece dei 400 di base: il logo passa da 255 a circa 166 px di altezza, e si recuperano circa 89 px;
  - togliere `"sopra": "WhatsApp"` dalla riga `bolla`: il titolo dice già «Prenota su WhatsApp», e si recuperano circa 55 px.
  
  In tutto sono circa 144 px recuperati, contro i 129 che servono. Se non bastano, si abbassa la misura del titolo. **Prova da ripetere:** l'ultima riga scura deve finire entro 1250 px sul fotogramma finale (il comando è sotto, nei dettagli tecnici).

### 2. Consigliato — le date si leggono a fatica sulla tortilla chiara
- **Quando:** da 4,53 a 8,03 s. È la terza inquadratura, con la foto 0449.
- **Cosa si vede:** «Lunedì» e «dicembre» sono bianchi su un fondo beige chiaro: la tortilla e il bordo del piatto. Anche i numeri gialli cadono sopra la riga rossa della salsa. Si leggono grazie all'ombra, ma è l'inquadratura con meno contrasto di tutto lo spot. Ed è proprio quella con l'informazione più importante. La regia del direttore creativo chiedeva «una scheda», cioè un fondo dietro le date, e quel fondo non c'è.
- **Correzione:** nella scena `date` aggiungere `"scrim": 0.6`, perché oggi vale 0,38, il valore di base di spot.html. In alternativa, mettere alla scritta `"fondo": "rgba(20,20,20,.55)"`, lo stesso della scheda piccola.

### 3. Consigliato — il bordo della foto taglia «su WhatsApp»
- **Quando:** da circa 20,2 a 21,87 s. È l'inquadratura delle mani: la foto 0437 intera sopra la sua copia sfocata.
- **Cosa si vede:** il bordo netto della foto, a circa 575 px, passa in mezzo alla seconda riga «su WhatsApp», che va da 545 a 625 px. Negli ultimi fotogrammi il bordo del piatto arriva a toccare le gambe delle due «p». La scritta resta leggibile, ma una linea dura attraversa la parola gialla del pulsante d'azione.
- **Perché:** la foto sale e si ingrandisce (`y` da 0,55 a 0,5 e zoom da 1,00 a 1,06), quindi il suo bordo alto sale dentro la scritta.
- **Correzione:** nella scena `mani` mettere `"y": [0.55, 0.6]` invece di `[0.55, 0.5]`, così il bordo resta sotto la scritta. Poi verificare che il bordo stia sotto i 635 px fino a 21,85 s. In alternativa: scritta più piccola, con `"size": 100`.

## Condizione per pubblicare (non è un difetto del montaggio)
- **Voce AI da dichiarare.** La regola d'onestà n. 4 dice: «una voce AI va dichiarata se potrebbe sembrare reale». Questa voce parla in prima persona plurale a nome del locale, quindi può sembrare una persona del Tropico. Il precedente sono gli spot di MyCity, versione 10: la dichiarazione si fa alla pubblicazione con l'etichetta «Informazioni sull'AI» di Meta, da far verificare a @legale-privacy (AI Act, articolo 50). La stessa cosa va scritta nella card del Tropico.
- **Ok del cliente.** La voce sintetica parla a nome del Tropico: serve che il cliente approvi lo spot prima della pubblicazione, come per ogni azione rossa.

## Preferenze (non sono difetti, decide chi monta)
- **0,00 s:** il primo fotogramma è il muro buio senza scritta. «Il» e «lunedì» compaiono da 0,03 a 0,2 s. Se Meta usa il primo fotogramma come copertina, si vede solo il buio. Si può scegliere a mano la copertina alla pubblicazione.
- **5,30–6,07 s:** il «14» compare da solo, spostato a sinistra, nel posto che avrà nella riga finale. È una scelta per non far saltare la riga, ma per un attimo sembra fuori centro.
- **24,86–25,14 s:** la musica sfuma in 0,28 s, subito dopo un colpo del brano. Potrebbe sembrare tagliata. Si potrebbe far partire la sfumatura a 24,2 s, lunga 0,9 s.
- **16,0–19,1 s:** il bicchiere con la cannuccia, dipinto in mano al pappagallo, si vede bene nel terzo destro dello schermo. Fa parte del logo e resta di lato, come chiedeva la regia: lo segnalo solo perché il pubblico va comunque limitato agli over 25.
- `controlla-reel` avvisa che il finale non torna all'inizio (somiglianza 0,33). Per uno spot sponsorizzato col cartello non serve.

## Cosa è passato, con le prove

| Controllo | Esito | Prova |
|---|---|---|
| Programma `controlla-reel` | passato | 1080×1920, 25,23 s, prima inquadratura 2,43 s (limite 2,5), mediana 2,77 s, −14,2 LUFS |
| Tagli sulla voce | passato | `tagli-sulla-voce.py`: 0 tagli su 8 cadono sulla voce; la voce riparte 0,11-0,22 s dopo ogni taglio |
| Volume | passato | integrato −14,2 LUFS, picco vero −1,7 dBTP, escursione 2,7 LU (ebur128) |
| Formato | passato | h264 30 fps 3,7 Mbit/s; AAC 48 kHz stereo |
| Testo detto = copione | passato | trascrizione automatica della colonna sonora completa (voce più musica): 9 frasi su 9 identiche al copione, i numeri scritti in cifre |
| Scritte entrano con la parola | passato | vedi la tabella dei tempi sotto: nessuna scritta in anticipo di più di 0,03 s |
| Numeri uno alla volta | passato | 14 a 5,30 s, 21 a 6,07 s, 28 a 7,00 s |
| Luce che sale su «apriamo» | passato | parte a 3,633 s (la parola è detta a 3,655 s), sale senza sfarfallio fino a 3,97 s |
| Scheda «Lun 14 · 21 · 28» ferma | passato | Taglio a 10,80 s: fotogrammi 322-325. Taglio a 13,43 s: fotogrammi 402-404. I pixel gialli restano a x 480-702 e y 317-352, nessun fotogramma vuoto. Esce col taglio a 16,03 s. Cifre alte 35 px, si legge |
| Zona sicura, inquadrature 1-8 | passato | tutte le scritte stanno fra 297 e 760 px dall'alto |
| Volti ai bordi | passato | 0405: il bordo alto mostra la mensola, il mento resta fuori; 0430: in alto a destra c'è il flacone di salsa, il viso resta fuori; si vedono solo mani, braccia e un bracciale |
| Bottiglie e drink | passato | nessuno in primo piano; il flacone di salsa nella quinta inquadratura sta al bordo e l'etichetta non si legge |
| Marchi di altri | passato | sulla mensola ci sono solo ceramiche messicane, nessuna etichetta leggibile |
| Cartello: contenuti | passato | Numero 331 217 3684, Via Mazzini 77/A, «Lunedì 14, 21 e 28 dicembre», 18:30–23:00. Logo nitido, nessun numero fisso 0523. Tutte le righe sono entrate a 22,70 s, 2,5 s prima della fine |
| Colori e caratteri del cliente | passato | fondo giallo accento #FBCA1E con vignettatura, testo ardesia #253038, titoli in Roboto Slab, righe in Archivo (file cliente di studio-canva) |
| Prezzi, superlativi, nomi di piatti | passato | nessuno, né detto né scritto |
| Clip finte | passato | solo foto vere del cliente che si muovono |
| Fruscio sui tagli | passato | sugli 8 tagli c'è un rialzo degli acuti (sopra i 5 kHz) di 15-20 dB, col picco 0,02 s prima del taglio. Arriva a −33/−35 dB, contro le sibilanti della voce a −23/−28: leggero |
| Click e buchi | passato | Nessun salto di campione oltre 0,25. L'unico silenzio digitale sono gli ultimi 0,10 s del video, dopo la sfumatura |
| Musica sotto la voce | passato, da ascoltare | Nelle pause la musica sta a −30,5 dB, il parlato a −15,3 dB. I colpi del brano a 5,22, 6,96 e 13,89 s scendono di 5-7 dB. La trascrizione della colonna completa è perfetta |

**Fatti con fonte.**
- Dal registro dei fatti: il lunedì di solito è chiuso. A dicembre apre il 14, il 21 e il 28, dalle 18:30 alle 23:00. La cucina fa lo stesso orario. Si prenota su WhatsApp al 331 217 3684.
- Dal sito: «dal 1992», «Via Mazzini 77/A», «Lun chiuso».
- «Per la cena degli auguri» e «il pappagallo sul muro giallo» non sono affermazioni da provare: la prima è un invito, la seconda si vede nelle foto.

**Tempi: parola detta e scritta.** Il tempo nel video è il tempo della voce meno 0,2 s. Gli attacchi delle parole li ho controllati anche da solo, sull'inviluppo della voce: apriamo a 3,84 contro 3,855; quattordici a 5,52 contro 5,51; ventuno a 6,28; ventotto a 7,23; WhatsApp a circa 20,27 contro 20,23.

| Parola | Detta (video) | Scritta che inizia, poi piena | Scarto |
|---|---|---|---|
| apriamo | 3,655 | 3,633 → 3,70 | −0,02 |
| quattordici / 14 | 5,31 | 5,30 → 5,33 | −0,01 |
| ventuno / 21 | 6,08 | 6,07 → 6,13 | −0,01 |
| ventotto / 28 | 7,02 | 7,00 → 7,07 | −0,02 |
| sei e mezza / 18:30 | 11,255 | «Dalle» 11,27, «18:30» 11,33 → 11,37 | +0,08 |
| undici / 23:00 | 15,40 | 15,37 → 15,43 | −0,03 |
| WhatsApp | circa 20,05 | 20,13 → 20,20 | +0,1 / +0,15 (in ritardo, ammesso) |

---

## Dettagli tecnici
- `node creativi/studio-social/controlla-reel.mjs tropico-lunedi-1.mp4 --primo-taglio 2.5` → verde, un avviso sul «giro».
- `python3 -I creativi/spot/tagli-sulla-voce.py tropico-lunedi-1.piano.json` → 0 su 8.
- `ffmpeg -i tropico-lunedi-1.mp4 -af ebur128=peak=true -f null -` → I −14,2 LUFS, TP −1,7 dBFS, LRA 2,7 LU.
- Trascrizione: `NODE_USE_ENV_PROXY=1 node …/prove-voce/trascrivi-gemini.mjs audio-video.mp3`, una sola chiamata, sulla colonna sonora estratta dal video. Risultato: «Il lunedì il Tropico è chiuso. A dicembre apriamo. Lunedì 14, 21 e 28. Tre sere in più per la cena degli auguri. Alle 6:30 si accendono i fornelli, i piatti escono fino alle 11:00. Il pappagallo sul muro giallo è al suo posto. Scrivici su WhatsApp e prenota il tavolo. Ci vediamo lunedì.»
- Fotogrammi: 41 estratti (almeno 2 per inquadratura, più i fotogrammi di bordo sui tagli 10,80 e 13,43), più misure fotogramma per fotogramma con lo script `/tmp/claude-0/s/797654221231/scratchpad/qa-tropico/seg.py` (posizione dei pixel gialli e bianchi, luminosità). I fotogrammi e i provini stanno in `/tmp/claude-0/s/797654221231/scratchpad/qa-tropico/`.
- Misura delle righe del cartello, da ripetere dopo la correzione: per ogni riga dello schermo contare i pixel scuri (R+G+B < 250); le righe di testo risultano 299-488 (logo), 644-715 e 751-846 (titolo), 998-1067 (numero), 1210-1252, 1291-1331, 1366-1398. Dopo la correzione l'ultima riga deve finire entro 1250.
- Valori di partenza da cambiare in `consegne/clienti/tropico-latino/spot-lunedi/regia.json`: in `fine.cartello` mancano `top`, `basso` e `logoLargo` (in spot.html valgono 220, 420 e 400 di base); `date` non ha `scrim` (base 0,38); `mani.moto.y` vale [0.55, 0.5].
- Scorecard dello spot sui 6 assi della RUBRICA-LIVELLI: Altitudine 4 · Verità 5 · Craft 4 · Cliente 4 · Sistema 3 · Anima 4. Media 4,0, cioè «sistema i punti bassi». I punti bassi sono Sistema (il cartello rompe la regola dei 1250 px della casa; l'etichetta AI è ancora da decidere) e Craft (contrasto delle date, bordo su «WhatsApp»).
