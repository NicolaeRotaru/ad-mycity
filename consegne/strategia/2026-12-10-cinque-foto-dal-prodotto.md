---
data: 2026-12-10 00:15
tipo: quaderno di bordo (brief della sessione che costruisce)
stato: da costruire
---

# Tre foto brutte del negozio, cinque foto professionali e la scheda completa

## In parole semplici

Il negozio fa 3 foto del prodotto, anche fatte male, da «Manda le foto». Al giro dopo l'AD scrive la scheda (già lo
fa, giro delle schede dalle foto acceso il 2026-12-09 23:55) e in più prepara 5 foto professionali, stile Amazon, e
propone allergeni e ingredienti letti dall'etichetta. Nicola approva o scarta ogni foto in Admin; il negozio
conferma allergeni e ingredienti uno per uno prima della vetrina.

## Le parole e le scelte di Nicola

- 2026-12-10 00:00: «al venditore bastano 3 foto fatte male per inserire un prodotto, perché l'AI oltre a compilare
  tutto crea 4 o 5 versioni della foto del prodotto fatte in modo professionale tipo Amazon».
- 2026-12-10 00:08, tre scelte: ① motore delle foto **vast.ai** (non Gemini, non solo-gratis) · ② la foto ambientata
  **sì, con la scritta «Foto creata con l'AI»** · ③ allergeni e ingredienti: **l'IA li propone dall'etichetta, il
  negozio li conferma uno per uno** prima della vetrina (cambia la regola «l'AD non scrive mai allergeni o ingredienti»).

## Le cinque foto (1:1, almeno 1600 px)

1. Principale: sfondo bianco puro, prodotto al centro, ombra morbida, dalla foto migliore delle tre.
2. e 3. Le altre due angolazioni, stesse regole, dalle altre due foto.
4. Dettaglio: un primo piano (crosta, consistenza, etichetta) dalla foto più nitida.
5. Ambientata: il prodotto in una scena (tagliere, bancone, tavola), segnata «Foto creata con l'AI» sulla scheda.

Regola d'onestà (ONESTA-RULES, tutela consumatori): il prodotto resta identico — forma, colore, etichetta, quantità,
misura. L'AD confronta ogni foto generata con le originali e scarta quella che cambia il prodotto. Mai inventare un
lato non fotografato. Le foto originali non si cancellano mai: si archiviano.

**Cosa ha insegnato la prima prova vera (2026-12-10 00:56, hummus di Pane Quotidiano, 0,35 $ in tutto).**
- Il modello che modifica le foto tiene identici logo, titolo e scritte grandi. Va bene per la principale e per
  l'ambientata: tutte e due sono uscite con l'etichetta uguale all'originale.
- Il testo piccolo invece lo cambia: lettere sbagliate sul retro, numeri della tabella nutrizionale alterati sul fianco
  (18 g invece di 19 g). Quindi i lati con testo fitto non si fanno con l'AI: si usano i pixel veri della foto.
- Per i pixel veri serve un vero programma che scontorna (toglie lo sfondo seguendo il bordo del prodotto). Il taglio
  semplice fatto in locale lascia bordi sfumati e mangia le parti bianche: la foto si legge ma non è da catalogo.
- Prima di consegnare, un programma legge il testo dell'etichetta (OCR) sull'originale e sulla foto nuova e li
  confronta. Se una parola o un numero cambia, la foto si scarta da sola.
- Per la regola d'onestà, la principale e il dettaglio sono foto ridisegnate dall'AI: vanno dichiarate anche loro,
  con una scritta più leggera («Foto ritoccata con l'AI»). Nicola può dire diversamente.
- Costo misurato su una scheda: circa 2-3 minuti per prodotto, cioè circa 0,05 $; per 10 prodotti al giorno circa 0,40-0,55 $.

## Cosa costruire

A. **Lato AD (ad-mycity)** — nella skill `schede-dalle-foto` un passo nuovo: un noleggio vast.ai per giro, con tutte
   le schede del giro in fila, poi la macchina si distrugge. Modello di modifica foto con licenza commerciale (es.
   Qwen-Image-Edit, Apache 2.0: verificare la licenza della versione esatta). Riusare `creativi/generatore/`
   (`lancia.mjs`, tetto di spesa, guardiano che spegne, `registro-spese.jsonl`). Misurato su Qwen-Image: ~1,4 centesimi
   a foto (skill `video-virali`).
B. **Allergeni e ingredienti dall'etichetta** — l'AD li legge solo se l'etichetta è leggibile, altrimenti vuoto; mai
   inventati. Arrivano come proposta «da confermare dal negozio»; un alimento va in vetrina solo dopo la conferma voce
   per voce. Lente legale del senior `etichettatura-alimentare` nel collaudo.
C. **Lato sito (mycity)** — la porta delle schede accetta fino a 5 foto per proposta (caricamento con tetto di
   dimensione); Admin le mostra con approva/scarta per foto; all'approvazione entrano fra le immagini del prodotto;
   la scheda pubblica mostra «Foto creata con l'AI» sulla foto 5; il negozio vede gli allergeni proposti da
   confermare. Skill `armonia` per ciò che si vede.

## Con chi ci si incrocia

- «AI seller panel integration» (`session_01R8112Kp8WKT5aGrpbLzs84`), mycity#432 + ad-mycity#1285: tocca gli stessi
  file (schede dalle foto, Admin «Da approvare», vetrina automatica). Il lato sito si costruisce **sopra la #432 unita**,
  o d'accordo con lei; migrazione dopo la 999zt.
- **Nota della #432 (2026-12-10 00:22, via la coordinatrice): leggila prima di disegnare.** La scheda compilata dalle
  foto c'è già nella #432. Il percorso è «Manda le foto» → porta dell'AD → «Da approvare» → in vendita da sola se è
  completa. Lì passa anche il controllo fisso della scheda: `lib/products/controllo-della-scheda.ts`, funzione
  `controllaLaScheda`. **Aggiornamento delle 00:55, verificato dall'AD su GitHub:** il controllo c'è sul ramo della #432
  (`claude/optimistic-sagan-rprqvt`, testa 0826ff06). Ha cinque regole: vietato, contatti, promessa, allergeni,
  numeri. La regola «allergeni» va letta prima di costruire la parte B: gli allergeni proposti dall'AI e confermati
  dal negozio devono passare da lì senza essere bloccati e senza saltarla. Se il lavoro nuovo scrive i testi di un prodotto, usa la stessa porta e lo stesso controllo:
  niente secondo percorso. Le foto generate invece non le guarda nessun controllo. Lì l'unico filtro è l'«Approva» di
  Nicola, quindi la parte C deve mostrargli ogni foto accanto all'originale. Le domande sulla porta vanno alla
  sessione della #432.
- Coordinamento sessioni: `session_01R8112L5J5Chpf7sAHpqzYK`. Unioni: «Review PR e migration».

## Freni

- Ogni noleggio vast.ai è 🔴: la prima prova su 1 prodotto vero (tetto 1 $) parte solo col sì scritto di Nicola; il giro
  automatico solo con una sua firma permanente con tetto al mese, scritta in DECISIONI.
- Niente deploy, niente migrazioni senza il suo ok; ogni modifica in una PR. Chi costruisce non collauda (skill
  `collaudo`): lenti soldi, legge, dati.
- Preventivo: al massimo 2 ondate, 12 sottoagenti, 2 milioni di token. Oltre, si chiede.

## Fatto vuol dire

Un negozio manda 3 foto → al giro dopo in Admin ci sono la scheda, 5 foto e gli allergeni proposti → «Approva» → il
prodotto ha le foto, e il negozio conferma gli allergeni. Provato una volta su un prodotto vero, col sì di Nicola.

## Prossimo passo

Leggere `creativi/generatore/LEGGIMI.md`, la skill `schede-dalle-foto`, `lib/products/schede-dalle-foto.ts` nel sito;
scrivere i casi da provare (dato → atteso); chiedere a Nicola il sì alla prova da 1 $.
