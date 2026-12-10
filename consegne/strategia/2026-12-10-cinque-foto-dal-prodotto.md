---
data: 2026-12-10 00:15
aggiornato: 2026-12-10 01:20
tipo: quaderno di bordo (brief della sessione che costruisce)
stato: da costruire
---

# Tre foto brutte del negozio, cinque foto professionali e la scheda completa

**In breve.** Da 3 foto fatte male nascono la scheda, 5 foto da catalogo e gli allergeni proposti.
La prima prova è fatta e ha funzionato a metà; manca la costruzione nel sito.

## In parole semplici

Questo è il piano per un lavoro nuovo sulle schede prodotto. Serve alla sessione che lo costruirà.

Oggi il negozio manda le foto di un prodotto da «Manda le foto». Al giro dopo, l'AD scrive la scheda. Questo giro è acceso dal 2026-12-09 alle 23:55.

Con il lavoro nuovo, nascono anche 5 foto come su Amazon. In più l'AD legge l'etichetta e prepara la lista di allergeni e ingredienti.

## Cosa cambia per te

Nicola approva o scarta ogni foto in Admin, una per una. Il negozio controlla la lista di allergeni e ingredienti voce per voce. Solo dopo il prodotto va in vetrina.

## Cosa devi fare

Nicola guarda le foto della prima prova e dice se il livello va bene. Poi decide se far partire la sessione che costruisce.

## Cosa non ho verificato

La licenza del modello non è stata letta sulla sua pagina. Il confronto delle foto con le originali è stato fatto a occhio. Il costo di 10 prodotti al giorno viene da una corsa sola.

## Le parole e le scelte di Nicola

- 2026-12-10 00:00: «al venditore bastano 3 foto fatte male per inserire un prodotto». E poi: «crea 4 o 5 versioni della foto del prodotto fatte in modo professionale tipo Amazon».
- 2026-12-10 00:08, la prima scelta: il motore delle foto è **vast.ai**.
- La seconda scelta: la foto ambientata si fa, **con la scritta «Foto creata con l'AI»**.
- La terza scelta: **l'AI propone allergeni e ingredienti dall'etichetta**. Il negozio li conferma uno per uno prima della vetrina.
- La terza scelta cambia una regola vecchia. Prima l'AD non scriveva mai allergeni o ingredienti.
- 2026-12-10 00:13: «crea 5 foto di un prodotto di pane quotidiano». È il sì alla prima prova, con un tetto di 1 $.
- 2026-12-10 00:50: Nicola ha firmato anche il quarto noleggio della prova, entro 0,80 $.

## Le cinque foto

Tutte quadrate, di almeno 1600 pixel per lato.

1. La principale: sfondo bianco puro, prodotto al centro, ombra morbida. Parte dalla foto migliore delle tre.
2. Il secondo lato, con le stesse regole.
3. Il terzo lato, con le stesse regole.
4. Il dettaglio: un primo piano dell'etichetta o della consistenza. Parte dalla foto più nitida.
5. L'ambientata: il prodotto in una scena, per esempio un tavolo di cucina. Sulla scheda porta la scritta «Foto creata con l'AI».

La regola d'onestà viene da ONESTA-RULES e dalla tutela dei consumatori. Il prodotto resta identico: forma, colore, etichetta, quantità e misura.

L'AD confronta ogni foto nuova con le originali. Scarta quella che cambia il prodotto. Non inventa mai un lato che nessuno ha fotografato.

Le foto originali non si cancellano mai. Si archiviano.

## Cosa ha insegnato la prima prova vera

La prova è del 2026-12-10, sull'hummus di Pane Quotidiano. È costata 0,35 $ in tutto.

- Il modello che modifica le foto tiene identici il logo, il titolo e le scritte grandi.
- Va bene per la principale e per l'ambientata. Tutte e due sono uscite con l'etichetta uguale all'originale.
- Il testo piccolo invece lo cambia. Sul retro ha sbagliato delle lettere.
- Sul fianco ha alterato i numeri della tabella nutrizionale: 18 g al posto di 19 g.
- Quindi i lati con testo fitto non si fanno con l'AI. Si usano i pixel veri della foto.
- Per i pixel veri serve un programma che scontorna, cioè toglie lo sfondo seguendo il bordo del prodotto.
- Il taglio semplice fatto nella prova lascia bordi sfumati. La foto si legge, ma non è da catalogo.
- Prima di consegnare, un programma legge il testo dell'etichetta con l'OCR. Lo legge sull'originale e sulla foto nuova.
- Se una parola o un numero cambia, la foto si scarta da sola.
- Anche la principale e il dettaglio sono ridisegnati dall'AI. Per la regola d'onestà vanno dichiarati con «Foto ritoccata con l'AI». Nicola può decidere diversamente.
- Il costo misurato è circa 0,05 $ per prodotto, cioè 2 o 3 minuti di scheda.
- Per 10 prodotti al giorno servono circa 0,40-0,55 $.

## Cosa costruire

**A. Il lato dell'AD, nel repository ad-mycity.**

- La skill `schede-dalle-foto` riceve un passo nuovo.
- Ogni giro noleggia una sola scheda su vast.ai e mette in fila tutte le schede del giro.
- Alla fine la macchina si distrugge.
- Il modello deve avere una licenza commerciale. Quello provato è Qwen-Image-Edit-2509, Apache 2.0.
- La licenza della versione esatta va verificata sulla sua pagina.
- Si riusa il programma della prova: `creativi/generatore/foto-prodotto/lancia-foto.mjs`.
- Si riusano anche il tetto di spesa, il guardiano che spegne la scheda e il registro delle spese di `creativi/generatore/`.

**B. La lista letta dall'etichetta.**

- L'AD li legge solo se l'etichetta si legge bene. Altrimenti lascia il campo vuoto.
- Non li inventa mai.
- Arrivano come proposta «da confermare dal negozio».
- Un alimento va in vetrina solo dopo la conferma, voce per voce.
- Nel collaudo guarda anche il senior `etichettatura-alimentare`, con la lente della legge.

**C. Il lato del sito, nel repository mycity.**

- La porta delle schede accetta fino a 5 foto per proposta, con un tetto di dimensione.
- Admin mostra ogni foto accanto all'originale, con «Approva» e «Scarta» per ognuna.
- Le foto approvate entrano fra le immagini del prodotto.
- La scheda pubblica mostra la scritta sull'AI sulle foto che la richiedono.
- Il negozio vede gli allergeni proposti e li conferma.
- Per tutto quello che si vede vale la skill `armonia`.

## Con chi ci si incrocia

- La sessione «AI seller panel integration» lavora su mycity#432 e ad-mycity#1285. Il suo indirizzo è `session_01R8112Kp8WKT5aGrpbLzs84`.
- Tocca gli stessi file: le schede dalle foto, la pagina «Da approvare» e la vetrina automatica.
- Il lato del sito si costruisce sopra la #432 unita, oppure d'accordo con quella sessione.
- La migrazione viene dopo la 999zt.

**La nota della #432, da leggere prima di disegnare.**

- La scheda compilata dalle foto c'è già nella #432.
- Il percorso è «Manda le foto», poi la porta dell'AD, poi «Da approvare». Se la scheda è completa, va in vendita da sola.
- Su quel percorso passa il controllo fisso della scheda: la funzione `controllaLaScheda`.
- Il controllo sta in `lib/products/controllo-della-scheda.ts`.
- L'AD ha verificato su GitHub alle 00:55 che c'è, sul ramo `claude/optimistic-sagan-rprqvt` della #432.
- Ha cinque regole: vietato, contatti, promessa, allergeni, numeri.
- La regola «allergeni» va letta prima di costruire la parte B.
- Gli allergeni confermati dal negozio devono passare quel controllo. Non devono essere bloccati e non devono saltarlo.
- Se il lavoro nuovo scrive i testi di un prodotto, usa la stessa porta e lo stesso controllo. Niente secondo percorso.
- Le foto generate invece non le guarda nessun controllo. L'unico filtro è l'«Approva» di Nicola.
- Per questo Admin deve mostrargli ogni foto accanto all'originale.
- Le domande sulla porta vanno alla sessione della #432.

**Gli altri.** La coordinatrice delle sessioni è `session_01R8112L5J5Chpf7sAHpqzYK`. Le unioni le fa la sessione «Review PR e migration».

## Freni

- Ogni noleggio su vast.ai spende soldi veri.
- La prima prova è partita solo col sì scritto di Nicola, del 2026-12-10 alle 00:13.
- Il giro automatico di ogni giorno parte solo con una sua firma permanente, con un tetto al mese, scritta in DECISIONI.
- Niente rilascio del sito e niente migrazioni senza il suo ok.
- Ogni modifica va in una richiesta di unione.
- Chi costruisce non collauda: vale la skill `collaudo`, con le lenti di soldi, legge e dati.
- Il preventivo massimo è di 2 ondate, 12 sottoagenti e 2 milioni di token. Oltre, si chiede.

## Fatto vuol dire

Un negozio manda 3 foto. Al giro dopo, in Admin ci sono la scheda, 5 foto e gli allergeni proposti.

Nicola preme «Approva» e il prodotto ha le foto. Dopo il sì del negozio sulla lista, va in vetrina.

Tutto questo provato una volta su un prodotto vero, col sì di Nicola.

## Prossimo passo

1. Leggere `creativi/generatore/LEGGIMI.md`.
2. Leggere la skill `schede-dalle-foto`.
3. Leggere nel sito `lib/products/schede-dalle-foto.ts`.
4. Scrivere i casi da provare, ognuno con il dato e il risultato atteso.
5. Aspettare il giudizio di Nicola sulle foto della prima prova.
