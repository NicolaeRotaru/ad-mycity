# Collaudo esterno: spot "Il lunedì il Tropico" (tropico-lunedi-1.mp4)

Giudice: capo reparto video, che non ha scritto né montato lo spot. Nessun file del deposito è stato toccato.

## In parole semplici
Lo spot è buono e quasi al livello dello spot C. Il messaggio è chiaro: la regola (lunedì chiuso), l'eccezione (14, 21, 28 dicembre), l'ora, come prenotare. Le foto sono vere e calde, il cartello si legge. Tre cose lo tengono sotto la C: l'apertura è scura e un po' lenta, la voce ha due frasi più acute delle altre, e un'inquadratura (il cameriere) è quasi tutta nera.

**VERDETTO: PRONTO CON RISERVE. Voto 7,5 su 10** (lo spot C: 9).

## Cosa devi fare
1. Rifai la voce domattina col modello 3.8, dopo le 9:40. Costa zero euro, una presa sola. Tieni la nuova solo se rispetta la regola del punto 1 qui sotto. Altrimenti tieni questa: non è un difetto che blocca.
2. Applica le due correzioni di montaggio (punti 2 e 3): costano solo un nuovo montaggio.
3. Il resto sono preferenze: decidi tu se valgono un giro in più.

## Cosa non ho verificato
- Non ho sentito l'audio con orecchie umane. Ho usato misure (altezza della voce in Hz) e Gemini lite come orecchio, che è poco affidabile sull'intonazione e si fa guidare dalla domanda (vedi sotto).
- La musica: non ho confrontato la traccia con quella scelta nella regia né controllato la licenza. Ho solo il parere di Gemini («stile mariachi/natalizio») e il volume complessivo.
- Non ho visto lo spot su un telefono vero dentro Instagram (zona coperta da didascalia e pulsante). Le scritte stanno comunque tra 280 e 1250 punti dall'alto, come da regia.
- I fatti (date, orari, WhatsApp, "dal 1992", via Mazzini 77/A) non li ho ricontrollati alla fonte: mi fido del registro-fatti.

## Prove raccolte
- Tecnica: 1080×1920, 25,23 s, 30 fps, -14,2 LUFS (identico alla C, -14,2). controlla-reel è verde. Prima inquadratura 2,43 s, mediana 2,77 s (C: simile). Un solo avviso: "il finale non torna all'inizio" (somiglianza 0,33): riguarda il giro del loop, non è un difetto per uno spot a pagamento.
- Sincronia voce-immagini: i tagli cadono 0,1 s prima delle frasi; «apriamo» e la luce, «sei e mezza» e «Dalle 18:30», «undici» e «23:00», «WhatsApp» e «Prenota su WhatsApp» coincidono. Il cartello entra a 21,87 s, la voce finale parte a 22,0 s: giusto.
- Voce, misure (misura-frasi.py): pause 0,36-0,48 s; 5,7 sillabe/s (C: 6,3); altezza per frase: 121, 101, 115, 95, **153**, 107, 104, 135, **158** Hz. intonazione.py: nessuna frase sale come una domanda (9 su 9 chiudono in basso, «Ci vediamo lunedì.» scende di 10 semitoni).

## 1. VOCE: difetto vero, medio. Il salto si sente? Probabilmente sì.
Il salto di altezza tra una frase e la successiva, in semitoni:
- Tropico: «Tre sere…» (95 Hz) → «Alle sei e mezza…» (153 Hz) = **+8,2**; poi → «I piatti…» (107 Hz) = **-6,0**. Alla fine 135 → 158 = +2,3.
- Spot C (approvato): il salto più grande è +5,2 (114 → 156 su «Se vendi… dieci per cento»), poi -4,6 e -4,2.
Quindi «Alle sei e mezza si accendono i fornelli.» (secondo 11,0-13,2 del video) fa un salto più grande di qualunque salto della C, due frasi di seguito (su e giù). È proprio il tipo di difetto che Nicola ha detto sulla B: «il modo in cui parla è strano» da una frase all'altra. Non è un salto di velocità ma di tono.
- Ascolto Gemini, voce intera, domanda neutra: naturalezza 5, calore 4, ritmo 5, tono uniforme 5, "nessuna frase strana" (la C, stessa domanda: 4, 4, 5, 4). Quando però gli ho chiesto di confrontare solo le frasi 4 e 5: «molto più acuta, forzata, un salto di tonalità» (uniformità 2). E sull'ultima: «Ci vediamo lunedì.» «più acuta, cantilenata, si stacca» (uniformità 2). Queste due risposte erano pilotate dalla mia domanda, quindi valgono poco da sole: le conto come conferma della misura, non come prova.
- «Ci vediamo lunedì.» a 158 Hz è l'ultima frase, breve (0,79 s), la più veloce (7,4 sillabe/s). In sé è un chiudere con energia, plausibile; lo spot C ha lo stesso schema (160 Hz in apertura, 7,9 sill/s sul finale). Per me è accettabile. Il vero problema è «Alle sei e mezza».
- «I piatti escono fino alle undici.» finisce quasi piatta (ultimi 60 ms -0,4 semitoni): non sale come domanda, ma resta sospesa. Lieve.
- Questa voce viene dal modello 3.1 preview, quello dello spot C dal 3.8. Le misure di ritmo e pause sono in linea con il metro, anzi più lente (5,7 contro 6,3: va nella direzione che Nicola voleva, «meno veloce»). Il rischio non è il ritmo, è il tono su una frase.

**Correzione concreta.** Rifare la presa col 3.8 domattina (dopo le 9:40), stessa regia `tropico1`. Si accetta la nuova solo se: (a) nessuna frase sale (intonazione.py verde); (b) il salto massimo tra frasi vicine è 5 semitoni o meno (misura-frasi.py); (c) pause tra 0,35 e 0,50 s. Poi rilanciare tagli-sulla-voce.py, perché i tagli seguono la voce. Se la nuova è peggiore, resta questa: **si pubblica lo stesso**, con la riserva scritta.

## 2. GANCIO: preferenza forte, con una correzione di luce
- Il primo secondo: foto molto scura (luce al 25%), logo appena leggibile, scritta «Il lunedì il Tropico è chiuso.» in alto che entra parola per parola. Nel fotogramma 0,3 s si legge solo «Il lunedì il Tropico è» e il logo è nero su nero. Come miniatura e come primo colpo d'occhio è debole: nessun cibo, nessun volto, nessun movimento forte. Ferma chi scorre solo se la frase incuriosisce.
- Per confronto, la C apre luminosa, con una domanda diretta al bersaglio («Hai una bottega a Piacenza?») e una scheda ordine: più immediata.
- La svolta «A dicembre, apriamo.» funziona bene: la luce sale tra 3,5 e 4,0 s, con il logo pieno di giallo e rosso, e la scritta «apriamo» diventa gialla. È il momento migliore dello spot. Arriva a 3,6 s: è tardi per chi scorre, ma l'idea è costruita su quell'attesa e non la sposterei.
- Correzione: portare la luce della prima inquadratura da 25% a circa 35-40% e cominciare lo zoom dal primo fotogramma, così il logo si legge e il buio resta buio ma non nero. Preferenza, non blocco. Non allungare il buio.

## 3. IMMAGINI E RITMO
Funzionano:
- Piatto con tortilla e insalata (4,5-8,0 s): colori caldi, appetitoso, ben ritagliato. 
- Cucina/bancone con le tortillas (10,8-13,4 s) e piatti sul passe (13,4-16,0 s): calde, vere, danno la sensazione di cucina al lavoro. 
- Cartello giallo: pulito.
- Il montaggio non sembra un catalogo: sono foto del locale, con luce dal vivo, non fondi grigi da studio. Questo è un punto più forte della C, che usa clip generate.
Difetti:
- **Cameriere (8,03-10,8 s), difetto vero medio.** Il 60% dell'inquadratura è corpo nero, il piatto sta in una fascia bassa e piccola, la scritta «3 sere in più» galleggia sul nero. È la più scura e la meno appetitosa. Correzione: zoom più stretto sul piatto (da 1,10-1,14 a circa 1,35) con il centro sul piatto (y circa 0,70), oppure ridurre il nero con più luce sul piatto. Alternativa: tagliarla a 2,0 s e dare il tempo alla cucina.
- **Il logo/pappagallo torna tre volte** (0-4,5 s, 16,0-19,1 s, cartello). Il ritorno a 16 s è voluto, e la frase lo giustifica («Il pappagallo sul muro giallo»). Ma è la stessa foto, in versione più stretta e tagliata (si perdono «EL TROPICO» e «Taquería»), per 3,1 s. Preferenza: ridurre a 2,4 s o cambiare movimento (zoom out). In più il muro non è «giallo» in questa luce: è arancio-marrone con bordi scuri. Lieve incoerenza voce/immagine, non la correggerei.
- **«Prenota su WhatsApp» (19,1-21,9 s).** La foto delle mani con il piatto è larga quanto lo schermo, sopra e sotto c'è la sua copia sfocata: si vede la fascia, il piatto è piccolo. Funziona, ma è l'unica con un'impaginazione "da riempimento". Preferenza.
- Mancano persone allegre o piatti in tavola con gente: lo spot parla di cena degli auguri e mostra solo cucina e piatti. Preferenza, e la regia lo ha scelto di proposito (niente volti).
- Ritmo: tagli ogni 2,1-3,5 s, come la C. Non va veloce (la lezione sulla A è rispettata). 

## 4. SCRITTE
- Dicono la cosa giusta al momento giusto: «Lunedì 14 · 21 · 28 dicembre» compare numero per numero con la voce; «Dalle 18:30» e «Cucina fino alle 23:00» sono sincronizzate; si leggono bene, gialle e bianche su fondo scuro, con ombra. Non sono troppe (circa 9 scritte in 25 s) e nessuna copre il piatto.
- **«Via Mazzini, dal 1992»** (16,1 s) dice una cosa che la voce non dice: va bene, completa, ma la voce parla del pappagallo e l'occhio legge «dal 1992»: due messaggi insieme. Preferenza.
- **Intestazione piccola «Lun 14 · 21 · 28»** nelle inquadrature 8-14 s: è molto piccola (circa 36 px su 1080), si legge a stento su telefono. Utile come promemoria, ma può salire del 30%. Preferenza.
- «A dicembre» a 2,5 s compare in grigio e diventa bianco, e «apriamo.» in giallo: effetto ben pensato.

## 5. MUSICA
Non verificata a orecchio. Dai dati: volume complessivo -14,2 LUFS come la C, escursione 2,7 LU (stabile, nessun picco che copra la voce). Gemini: «mariachi/natalizio messicano, adatta». La regia sceglie «natalizio» (campanelle, celesta, fisarmonica): per me giusta per una cena messicana a dicembre, meglio di "caldo" (mandolino) e "energico" (hip hop). Da controllare a orecchio: che le campanelle non coprano «A dicembre» a 2,6 s e che il tratto scelto salga davvero su «apriamo».

## 6. CARTELLO FINALE (21,87-25,23 s)
Chiaro: fondo giallo, logo, «Prenota su WhatsApp», numero 331 217 3684 grande nella bolla, poi «Lunedì 14, 21 e 28 dicembre · 18:30–23:00 · Via Mazzini 77/A · Piacenza». Si capisce cosa fare. 3,4 s bastano. Riserva piccola: le ultime due righe sono piccole (circa 30-40 px) e vicine al bordo basso, dove Instagram mette didascalia e pulsante: possono finire coperte. Il messaggio essenziale (WhatsApp, numero, giorni) sta sopra e resta libero. Correzione: alzare di circa 40-60 px il gruppo delle righe piccole, o ingrandire di 1,2 volte. Preferenza-difetto lieve.
Nota: il numero non si può toccare, ma il pulsante dell'annuncio fa quello. Va bene.

## 7. CONFRONTO CON LO SPOT C (lancio-C-clip-vere-3-achird.mp4, 25,77 s)
| Aspetto | Tropico | C | Giudizio |
|---|---|---|---|
| Messaggio e chiarezza | Regola + eccezione, chiari | Chiaro | pari |
| Gancio primo secondo | Scuro, solo testo | Domanda al bersaglio, card | sotto |
| Svolta / momento forte | «apriamo» con luce, bellissimo | «10%», «I clienti restano tuoi» | pari |
| Immagini | Foto vere calde, ma ferme (zoom) e una inquadratura nera | Clip con movimento reale + schede | sotto sul movimento, sopra sull'autenticità del cibo |
| Voce: ritmo | 5,7 sill/s, più calmo | 6,3 | meglio, per la lezione sulla A |
| Voce: salti di tono | +8,2 e -6,0 st su una frase | max +5,2 st | sotto, un punto |
| Voce: naturale | Gemini 5/5 (cieco) | 4/5 (cieco) | pari |
| Musica e volume | -14,2 LUFS | -14,2 LUFS | pari |
| Cartello | Chiaro, un'azione sola | Chiaro, un'azione sola | pari |

Dove esattamente è sotto: (1) secondo 0-2,4 (scuro), (2) secondo 8,0-10,8 (cameriere), (3) secondo 11,0-13,2 (voce acuta su «Alle sei e mezza»).

## RISERVE, in ordine
| # | Secondo | Cosa non va | Correzione | Tipo |
|---|---|---|---|---|
| 1 | 11,0-13,2 | «Alle sei e mezza si accendono i fornelli.» più acuta di 8 semitoni della frase prima, e poi -6 | rifare la voce col 3.8 domattina, accettare solo con salto massimo ≤5 st | difetto vero, medio |
| 2 | 8,0-10,8 | inquadratura del cameriere quasi tutta nera, piatto piccolo | zoom circa 1,35 sul piatto o luce sul piatto | difetto vero, medio |
| 3 | 0-2,4 | apertura molto scura, logo illeggibile nel primo fotogramma | luce 25% → 35-40%, zoom subito | preferenza forte |
| 4 | 16,0-19,1 | stessa foto del logo per la terza volta, tagliata | ridurre a 2,4 s o zoom out; non obbligatorio | preferenza |
| 5 | 22,0-25,2 | righe piccole del cartello vicine al bordo basso | alzare 40-60 px o ingrandire 1,2 volte | difetto lieve |
| 6 | 8-16 | intestazione «Lun 14 · 21 · 28» troppo piccola | +30% | preferenza |
| 7 | 22,2-22,9 | «Ci vediamo lunedì» a 158 Hz e veloce | accettabile; da riascoltare con la nuova voce | preferenza |
| 8 | 15,6-17,7 | «I piatti escono fino alle undici» finisce piatta | riascoltare con la nuova voce | preferenza |

## KPI atteso
Il numero da muovere sono i messaggi WhatsApp per prenotare un tavolo nei tre lunedì. Non posso stimarlo (nessun budget, nessun dato di partenza). Lo spot non lo ostacola: chiaro, onesto, un solo passo.

## Dettagli tecnici
- Tabelle: fotogrammi a 2/s in `/tmp/claude-0/s/797654221231/scratchpad/tropico/giudice/sheet.jpg` (Tropico) e `.../sheetC.jpg` (C); sei fotogrammi grandi in `.../giudice/big.jpg`.
- Ascolto Gemini: modello gemini-3.5-flash-lite, script `.../giudice/ear.mjs`; domande pilotate sui segmenti `seg1.mp3` e `seg2.mp3`.
- Salti calcolati come 12·log2(F0 a / F0 b) sulle altezze medie per frase di misura-frasi.py.
- Metro scelto: `lancio-C-clip-vere-3-achird.mp4`, indicato in MONTAGGIO.md come «da pubblicare» (il -4 è successivo, non indicato come approvato).
