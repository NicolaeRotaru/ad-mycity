---
tipo: collaudo
data: 2026-12-02 20:25
autore: qa-designer, con la lente del direttore-creativo
oggetto: prima settimana dei social di MyCity e SDG (3-9 dicembre 2026)
da: 2026-12-03
a: 2026-12-09
marchi: mycity, sdg
esito: da correggere prima di accodare
---

# Collaudo della prima settimana social (3-9 dicembre)

## In parole semplici
Ho controllato uno per uno i 56 pezzi della prima settimana: 28 di MyCity e 28 di SDG.
Sono 14 pezzi del feed (reel, caroselli, un post) e 42 storie.
Per ogni reel ho estratto un fotogramma per scena, con due righe rosse sulla zona sicura. Le slide le ho aperte a grandezza vera.

La settimana è in gran parte pulita: 38 pezzi su 56 possono uscire così come sono. Nessun testo esce dalla zona sicura e non c'è nessun segnaposto stampato.
Però 2 pezzi non possono uscire così, e 8 vanno corretti prima.
Il caso più serio è il calendario disegnato di SDG. È quello di dicembre 2027, quindi mette Natale di sabato. E sta proprio nel reel che insegna a scrivere gli orari di Natale.

## Cosa cambia per te
Domani, 3 dicembre, il reel di MyCity delle 18:30 non è pronto. Dentro il telefono si vede una schermata del sito rovinata.
Le 6 storie di domani e il reel di SDG di domani possono uscire.
Le correzioni sono già scritte nella tabella qui sotto, come testo esatto: chi rimonta non deve ripensare niente.

## Cosa devi fare
Una cosa sola è tua: confermare cosa include ogni abbonamento SDG, prima del 5 dicembre.
Il carosello di quel giorno elenca post, video, rapporti e un incontro al mese. Queste voci non stanno nel brief, e il calendario stesso le segna «da rileggere».
Se non fai in tempo, ho scritto anche il testo senza quantità. Tutto il resto è rimontaggio dello studio.

## Cosa non ho verificato
- Ho guardato fotogrammi fermi: uno per scena, più il primo. Non ho ascoltato la musica e non ho visto i video a velocità normale.
- Non ho controllato sul sito se il latte si può ordinare davvero. Nelle schermate di oggi vedo kefir, hummus, pesto e budino, non latte.
- Non so se la sera prima si può prenotare la fascia 7:30-9 del giorno dopo. La correzione del reel del 9 dicembre lo dà per possibile: va provato sul sito.
- Le voci degli abbonamenti SDG le ho confrontate solo col numero di post del preventivo del 24 novembre (8, 12 e 20 post): tornano. Video, rapporti e incontro non li ho confrontati.
- Non ho visto i pezzi dentro Instagram o TikTok. La zona sicura l'ho misurata coi numeri del brief: fra 260 e 1580 punti dall'alto, su 1920.

---

## 1. Bloccanti e gravi: non si accodano finché non sono corretti

| Pezzo | Cosa non va | Gravità | Correzione esatta |
|---|---|---|---|
| SDG, reel del 7/12 «Che orari fai a Natale?» — `sdg-2026-12-07-feed` | Il calendario disegnato mette il 1° dicembre di mercoledì: è dicembre 2027. Così il 25 cade sotto la S di sabato, ma nel 2026 Natale è venerdì. In più è acceso il 7, che non è festa, e manca l'8, l'Immacolata. È nella copertina e in 2 scene di un reel che parla proprio delle date delle feste. Un titolare se ne accorge subito, e un'agenzia che sbaglia il calendario perde credito. | **bloccante** | Ridisegnare il calendario col 1° dicembre sotto il martedì: così il 25 cade sotto il venerdì. Giorni accesi: **8, 24, 25, 26, 31**. Poi rimontare il reel. |
| MyCity, storia delle 8:00 del 4/12 «Quanti passaggi…» — `mc-2026-12-04-storia-1` | Nella schermata del sito dentro il telefono si legge la scheda **«SDG Agenzia — Nuovo negozio»**, fra i negozi di MyCity. Il brief dice che i profili di prova o di sistema non si nominano. In più qui si mescolano i due marchi. E la barra di navigazione del sito sta a metà schermo e copre il nome «Pane Quotidiano». | **bloccante** | Rifare la schermata con la sola scheda di Pane Quotidiano: il nome leggibile, i prodotti, la barra in fondo. Niente scheda sotto. |
| MyCity, reel del debutto del 3/12 — `mc-2026-12-03-feed`, scena 4 | Nella schermata della pagina «Negozi» la tacca nera del telefono copre il titolo («Neg▬iacenza»). Anche qui il nome del negozio finisce sotto la barra. Si leggono «3 negozi locali pronti a consegnarti a casa» e 8 settori (Abbigliamento, Elettronica, Giocattoli…). Oggi però il negozio vero è uno solo. | grave | Usare la stessa schermata nuova della riga sopra: la scheda di Pane Quotidiano, senza la riga «3 negozi» e senza i settori. Il titolo della pagina va messo sotto la tacca. |
| MyCity, reel del 4/12 «4 passi» — `mc-2026-12-04-feed`, scena 3 | Il passo «2. Scegli la fascia» è uscito spezzato in due voci con la spunta: «✓ 2» e «✓ Scegli la fascia». Si vede subito che è un errore. | grave | Scena 3 nel calendario: `{"testo": "2. Scegli la fascia", "sotto": "dalle 7:30 alle 21", "stile": "frase", "foto": null}` |
| MyCity, storia delle 13:00 del 4/12, il quiz — `mc-2026-12-04-storia-2` | Sotto la domanda è stampato «Risposta giusta: 3 €». Il quiz è rovinato prima di cominciare. | grave | `"adesivo_testo": "Quanto costa la consegna per tutto il carrello?"`. La risposta giusta (3 €) si segna dentro l'adesivo quiz di Instagram al momento di pubblicare. |
| MyCity, reel del 7/12 «Ore 6» — `mc-2026-12-07-feed` | La copertina dice «Ore 6», ma l'orologio disegnato segna circa le 7:10, e intanto gira. È il primo fotogramma, quello che decide se uno si ferma. | grave | Orologio fermo sulle **6:00** (lancetta corta sul 6, lunga sul 12) nella copertina e nelle prime due scene. |
| MyCity, reel del 9/12 «POV: hai finito il latte» — `mc-2026-12-09-feed` | Il reel promette una cosa che il brief non copre. Racconta: alle 7:30 scopri che manca il latte, ordini per la fascia 7:30-9 e la colazione è salva. Vuol dire consegna quasi immediata. E non è detto che sul sito ci sia il latte. In più, nella scena «Sono le 7:30» l'orologio gira (arriva alle 8:20) e la fascia accesa è 11:00, non 7:30. In copertina gli scaffali hanno bottiglie bianche piene, mentre il testo dice che il latte è finito. | grave | Passare al pane ordinato la sera prima: va bene per Pane Quotidiano e non promette la consegna immediata. Scene: 1 «POV: domattina niente pane.» · 2 «Lo ordini stasera, dal divano.» (senza orologio) · 3 «Apri MyCity.» con sotto «scegli il negozio vicino a casa» · 4 «Scegli la fascia: 7:30-9.» · 5 «Oppure passi tu a ritirare: gratis.» · 6 «Colazione salva.» · 7 «Mandalo a chi resta sempre senza pane.» Didascalia: «POV: è sera e scopri che domattina non c'è pane. Con MyCity lo ordini adesso dal negozio vicino a casa e scegli la fascia (la prima è 7:30-9): te lo portano a 3 € per tutto il carrello, oppure passi tu a ritirarlo gratis. Mandalo a chi resta sempre senza pane.» Storia delle 8:00 dello stesso giorno: «Pane per domattina? Pensaci stasera.» |
| SDG, carosello del 5/12 «Quanto costa…» — `sdg-2026-12-05-feed`, la grafica | In copertina la terza card dei prezzi (Premium 900 €, primo mese 450 €) sta sotto il titolo e si legge in trasparenza dentro «Quanto costa far». Poi i numeri grandi: Base «01», Business «02», Premium senza numero, e «Il primo mese» col «04». Sembra un quarto abbonamento. In più sulla slide del Premium c'è la scheda Google «Orari non indicati», che col Premium non c'entra. | grave | Slide 1: `"foto": null` (copertina solo testo, senza le card che si sovrappongono). Slide 4, il Premium: `"foto": null`, così prende il «03» e perde il disegno sbagliato. Slide 5, «Il primo mese»: `"foto": "sdg-2026-12-05-f2"`, così non prende numero. |
| SDG, carosello del 5/12 — `sdg-2026-12-05-feed`, i contenuti | Cosa include ogni abbonamento non sta fra i fatti del brief: quanti post e video, che rapporto, l'incontro al mese. Il numero dei post torna col preventivo del 24/11. Ma una nota del piano editoriale di dicembre di un cliente dice che le fasce stanno cambiando. | grave (decidi tu) | Esce solo dopo la tua conferma. Se non confermi in tempo, usa questi testi senza quantità. Slide 2: «Foto all'avvio, sito di una pagina, post ogni mese, scheda Google sistemata. Per chi parte da zero.» Slide 3: «Foto ogni 3 mesi, sito completo, post e video ogni mese, risposte alle recensioni.» Slide 4: «Foto e video ogni mese, post, video e storie, scheda Google curata, analisi ogni settimana.» |
| SDG, reel del 6/12 «POV: è domenica» — `sdg-2026-12-06-feed` | È lo stesso calendario del 2027 nelle scene 3 e 4, con il 7 acceso. La copertina è pulita. | grave | Lo stesso calendario corretto della prima riga. |
| SDG, storia delle 8:00 del 6/12 — `sdg-2026-12-06-storia-1` | È lo stesso calendario del 2027 nel riquadro sotto il testo. | grave | Lo stesso calendario corretto della prima riga. |

## 2. Minori: si correggono nel rimontaggio, non fermano niente

| Pezzo | Cosa non va | Gravità | Correzione esatta |
|---|---|---|---|
| MyCity, carosello del 5/12 «Entri gratis» — `mc-2026-12-05-feed` | I numeri grandi saltano: ci sono «02» e «03», ma mancano «01» e «04», perché le slide col disegno non hanno numero. In copertina la firma «MyCity» si perde sul selciato beige: il «My» senape non si vede. La parola più forte, «gratis», è solo nella riga piccola. | minore | Slide 1, titolo: «Hai un'attività a Piacenza? Entri gratis.» Testo: «Ti diciamo come in 5 slide.» Slide 3 e 4: togliere i numeri grandi, oppure darli a tutte e quattro le slide centrali. |
| SDG, carosello del 9/12 «5 controlli» — `sdg-2026-12-09-feed` | La numerazione è doppia: «01» grande e poi «1. Gli orari». La slide 4, «3. Le foto», non ha il «03». In copertina si leggono in trasparenza «Chiama · Indicazioni · Sito» dietro il titolo. | minore | Titoli senza numero davanti: «Gli orari» · «Il telefono» · «Le foto» · «Le recensioni» · «Un post della settimana». Slide 4: `"foto": null`. |
| SDG, reel del 4/12 «Come funziona la diagnosi» — `sdg-2026-12-04-feed` | Titolo e didascalia dicono «5 passi», ma sullo schermo i passi numerati sono 4. Il passo 3 non ha il verbo. Il primo fotogramma è un telefono vuoto. | minore | Il testo nuovo è nella sezione 5. |
| SDG, reel dell'8/12 «La tua foto su Google» — `sdg-2026-12-08-feed` | Due disegni non c'entrano col testo. «Vede ancora il tavolino di giugno» mostra una ricerca «bar vicino a me». «Fuori è buio alle 17» mostra il riquadro astratto. In copertina il bordo del telefono passa sotto la riga piccola «// ERRORI CHE TI COSTANO CLIENTI». | minore | Scena 3: il disegno della scheda «La tua attività» con le tre foto, non la ricerca dei concorrenti. Copertina: il telefono va alzato di 40 punti, così non tocca la riga piccola. |
| SDG, reel del 6/12 — `sdg-2026-12-06-feed`, scena 2 | Il testo dice «Ti arriva un messaggio di un cliente». Il telefono però mostra la chat di SDG con «DIAGNOSI», cioè il nostro messaggio, non quello di un cliente. | minore | Scena 2: un telefono con una notifica generica (il disegno della foto `sdg-2026-12-06-f2`), senza la chat di SDG. |
| SDG, reel del 3/12 «Hai un'attività a Piacenza?» — `sdg-2026-12-03-feed` | Il gancio è uguale a quello di MyCity nella stessa settimana. Il primo fotogramma è il riquadro astratto sfocato. | minore | È fra i 3 più deboli: riscrittura nella sezione 5. |
| SDG, storia delle 8:00 del 5/12 — `sdg-2026-12-05-storia-1` | «Il sabato porta più gente» è un'affermazione senza fonte. | minore | «Consiglio del sabato: metti sulla scheda Google una foto di oggi, non di maggio.» |
| MyCity, reel del 4/12 — `mc-2026-12-04-feed`, didascalia | «Ti servirà la prossima volta che hai finito il latte» promette il latte, come il reel del 9. | minore | «Salvalo: ti servirà la prossima volta che manca il pane.» |

## 3. Difetti del motore: si sistemano una volta e valgono per tutti i pezzi
Non bloccano questa settimana, ma torneranno in ogni settimana nuova se nessuno li tocca.
- **Le liste si spezzano sul punto.** Ogni scena «lista» che contiene un punto seguito da uno spazio viene divisa in voci. È il guasto della scena «✓ 2». Succederà di nuovo, per esempio con «1. …», «2. …».
- **Le schermate del sito sono prese a pagina intera.** Così la barra fissa del sito finisce a metà dello schermo. È il guasto delle due schermate di MyCity. Vanno prese a schermo singolo, dopo aver fatto scorrere la pagina fino al punto giusto.
- **Il calendario SDG è disegnato con un dicembre fisso**, sbagliato di un giorno, e col 7 al posto dell'8.
- **Due tinte di MyCity non sono quelle ufficiali.** Sui fondi terracotta le parole evidenziate sono in senape chiara (`#F4BC53`), non nella senape `#E8A33D`. Sui fondi senape sono in terracotta scura (`#A03B25`). Non sono colori vietati: non c'è giallo Glovo, arancio Amazon o blu. Ma vanno o messe nel file del marchio o tolte.
- **SDG usa un terzo carattere.** Le righe piccole «// …» sono in un carattere da macchina da scrivere (JetBrains Mono). Il brief dice solo Bricolage e Inter: o lo aggiungiamo al marchio, o quelle righe passano in Inter maiuscolo.
- **La firma in fondo è incompleta, e per ora va bene così.** C'è «MyCity» col sito, mancano la frase-firma e il @profilo. Il profilo non è ancora aperto, quindi è giusto non stamparlo. Quando c'è, va aggiunto.
- **Lo stesso gancio sui due marchi.** «Hai un'attività a Piacenza?» apre il reel SDG del 3, il carosello MyCity del 5 e la storia MyCity delle 8:00 del 5. Chi segue tutti e due non capisce chi sta parlando.

## 4. I voti ai ganci (1 = scorre via, 5 = ferma il pollice)
Il voto guarda il primo fotogramma del reel o la copertina del carosello: testo più immagine, così come sono oggi.

| Giorno | MyCity | Voto | SDG | Voto |
|---|---|---|---|---|
| 3/12 | Reel «Una città resta accesa a turno.» Bella frase, ma astratta per chi non ci conosce ancora. | 2 | Reel «Hai un'attività a Piacenza?» Domanda giusta, ma su un riquadro sfocato e uguale a quella di MyCity. | 2 |
| 4/12 | Reel «La spesa dal negozio vicino: 4 passi.» Utile e da salvare. | 3 | Reel «Come funziona la diagnosi gratuita.» Spiega, non incuriosisce. | 2 |
| 5/12 | Carosello «Hai un'attività a Piacenza?» Il «gratis» è nella riga piccola. | 3 | Carosello «Quanto costa far curare a noi il tuo online?» Il prezzo chiaro attira, ma la copertina è sovrapposta. | 3 |
| 6/12 | Reel «Domenica mattina a Piacenza.» Il nome della città ferma chi ci vive, ma il disegno è lo stesso del 3. | 3 | Reel «POV: è domenica. Stai riposando.» Il titolare ci si riconosce, ma il disegno è astratto. | 3 |
| 7/12 | Reel «Ore 6: qualcuno è già in bottega.» Curiosità e un'ora precisa. L'orologio va corretto. | 4 | Reel «Che orari fai a Natale?» Arriva al momento giusto ed è diretto. Il calendario va corretto. | 4 |
| 8/12 | Post «Oggi comincia il Natale.» Generico: lo scrivono tutti l'8 dicembre. | 2 | Reel «La tua foto su Google è ancora d'estate?» Preciso, punge un po'. | 4 |
| 9/12 | Reel «POV: hai finito il latte.» Formato forte e quotidiano, ma la promessa va cambiata. | 4 | Carosello «5 controlli sulla tua scheda Google.» Lista da salvare, prima di Natale. | 4 |

## 5. I 3 pezzi più deboli e il testo nuovo
Ho scelto i tre col gancio più debole che si possono rimontare senza ripensarli.

**1. SDG, reel del 4/12 «Come funziona la diagnosi gratuita»** (`sdg-2026-12-04-feed`, voto 2).
Il gancio spiega invece di far venire una domanda. In più i passi annunciati sono 5 e sullo schermo ne arrivano 4.
- Scena 1 (gancio): «Chi ti cerca su Google, cosa trova?» Sotto: «la diagnosi gratuita te lo dice». Disegno: il telefono con la ricerca «bar vicino a me», non il telefono vuoto.
- Scena 2: «1. Ci scrivi il nome della tua attività.» Disegno: la chat con DIAGNOSI.
- Scena 3: «2. Guardiamo come ti vede chi ti cerca.»
- Scena 4: «3. Controlliamo Google, foto, recensioni, social.»
- Scena 5: «4. Ti diciamo cosa sistemare per primo.»
- Scena 6: «Si legge in un minuto. Zero impegno.» (resta uguale)
- Scena 7: «Scrivici DIAGNOSI in DM» (resta uguale)
- Titolo interno: «La diagnosi gratuita: come funziona, in 4 passi».
- Didascalia: «La diagnosi gratuita, in quattro passi. 1. Ci dici come si chiama la tua attività. 2. Guardiamo come ti vede chi ti cerca. 3. Controlliamo scheda Google, foto, recensioni, social. 4. Ti diciamo cosa sistemare per primo. Si legge in un minuto e non ti impegna a niente. Per averla scrivici DIAGNOSI in DM.»

**2. MyCity, post dell'8/12 «Oggi comincia il Natale»** (`mc-2026-12-08-feed`, voto 2).
Lo scrivono tutti, e la domanda per commentare sta nella riga piccola. Così la domanda va nel titolo grande, con tre esempi che rendono facile rispondere.
- Titolo della slide: «Primo giro di Natale: dove vai per primo?»
- Testo della slide: «Piazza, portici, la bottega di sempre? Scrivi il tuo posto qui sotto.»
- Gancio: «Primo giro di Natale: dove vai per primo?»
- Didascalia: «Oggi si accende il Natale: luci, sciarpa, primo giro in centro. Dove vai per primo? Raccontacelo nei commenti: con i vostri posti facciamo il giro di Piacenza.»

**3. SDG, reel del 3/12 «Hai un'attività a Piacenza?»** (`sdg-2026-12-03-feed`, voto 2).
È il primo pezzo del profilo SDG. Il gancio è uguale a quello di MyCity e il primo fotogramma è il riquadro sfocato.
- Scena 1 (gancio): «Hai chiuso alle 20. E adesso l'online?» Disegno: il bancone illuminato della scena 2, non il riquadro astratto.
- Scene 2-7: restano uguali.
- Gancio nel calendario: «Hai chiuso alle 20. E adesso l'online?»

## 6. Le sette domande, in breve
1. **Testo tagliato, sovrapposto o fuori zona sicura.** Nessun testo esce dalla zona sicura. Ci sono quattro sovrapposizioni. Due sono gravi: la copertina del carosello SDG del 5 e le due schermate del sito di MyCity. Due sono minori: la copertina SDG del 9 e il telefono sotto la riga piccola nel reel SDG dell'8.
2. **Segnaposti stampati.** Nessuno. Le scritte «ESEMPIO» sulle schede finte di SDG sono esempi dichiarati, quindi vanno bene.
3. **Numeri o promesse fuori dal brief.** Ce ne sono quattro. Il latte consegnato subito (MyCity, 9/12). Le voci degli abbonamenti (SDG, 5/12). «3 negozi» e gli 8 settori nella schermata (MyCity, 3/12). La scheda «SDG Agenzia» fra i negozi (MyCity, storia del 4/12). Nessun pezzo promette la carta: tutti dicono contanti. Nessun cliente di SDG è usato come caso.
4. **Disegni che non c'entrano.** I due orologi di MyCity sono sbagliati (7/12 e 9/12). C'è il calendario del 2027 di SDG. Poi ci sono quattro disegni scollegati, tutti minori: nel reel SDG dell'8, nel reel SDG del 6, la scheda Google sulla slide del Premium e le bottiglie piene sul «latte finito».
5. **Colori e caratteri.** Sono giusti su tutti e due i marchi, e non c'è nessun colore vietato. Ci sono due tinte non ufficiali di MyCity e un terzo carattere in SDG: vedi la sezione 3.
6. **Ganci.** I voti sono nella sezione 4. La media è 3 per tutti e due i marchi. I più forti (voto 4) sono «Ore 6» e «POV: il latte» per MyCity. Per SDG sono «Orari di Natale», «Foto d'estate» e «5 controlli».
7. **I 3 più deboli.** Sono nella sezione 5.

---

## Dettagli tecnici
- **Pezzi controllati:** 56 = 14 del feed + 42 storie, nelle cartelle `creativi/studio-social/output/mycity/2026-12-0[3-9]/` e `creativi/studio-social/output/sdg/2026-12-0[3-9]/`. Testi dai calendari `consegne/social/mycity/calendario-30-giorni.json` e `consegne/social/sdg/calendario-30-giorni.json` (dal 2026-12-03 al 2026-12-09).
- **Metodo:** con ffmpeg un fotogramma a 0,15 secondi più uno al 60% di ogni scena (durate prese dal calendario). Righe rosse a y=260 e y=1580 su 1920. Storie a 5 secondi su 6. Copertine e slide PNG aperte a grandezza vera. Fogli di lavoro nella cartella temporanea della sessione (non durano).
- **Pezzi senza correzioni (38):** tutte le storie tranne 5 (`mc-2026-12-04-storia-1`, `mc-2026-12-04-storia-2`, `mc-2026-12-09-storia-1`, `sdg-2026-12-05-storia-1`, `sdg-2026-12-06-storia-1`), più `mc-2026-12-06-feed`. Il post `mc-2026-12-08-feed` non ha difetti tecnici, ma è fra i 3 più deboli e va riscritto.
- **Calendario SDG:** `creativi/studio-social/grafiche-sdg.js`, funzione `calendario`. Riga 64: `i - 1` diventa `i` (dicembre 2026 comincia di martedì). Riga 65: `rossi = [7, 24, 25, 26, 31]` diventa `[8, 24, 25, 26, 31]`.
- **Liste spezzate:** `creativi/studio-social/motore.js`, funzione `dividiLista` (riga 142). Spezza su `\.\s+`, quindi «2. Scegli la fascia» diventa due voci. Va escluso il caso «numero + punto» all'inizio.
- **Schermate col menu a metà:** `creativi/studio-social/schermate.mjs`, righe 27 e 46, `fullPage: true` con la barra fissa del sito. Le schermate coinvolte sono `assets/schermate/negozi.png` (reel del 3/12 e storia del 4/12). Prodotti visti nelle schermate: kefir, hummus, pesto, budino.
- **Tinte fuori tavolozza:** `creativi/studio-social/motore.js`, righe 18-21: `#F4BC53`, `#A03B25`, `#d9932e`. Carattere in più per SDG: `mono: 'JetBrains Mono'` (riga 29).
- **Quiz:** in `mc-2026-12-04-storia-2` la risposta sta in `storia.adesivo_testo` e il motore la stampa sotto la domanda.
- **Contenuti degli abbonamenti:** il campo `da_confermare` di `sdg-2026-12-05-feed` rimanda a `lib/agenzia/preventivo.ts` del sito, che da qui non ho potuto leggere. Il confronto l'ho fatto con `consegne/preventivi/2026-11-24-ora-del-gusto/preventivo.html` (8, 12 e 20 post). La nota sulle fasce che cambiano è in `consegne/clienti/tropico-latino/piano-editoriale-2026-12.json`, riga 1059.
- **Niente di toccato:** questo è un lavoro di sola lettura. Non ho cambiato né codice né calendari.
