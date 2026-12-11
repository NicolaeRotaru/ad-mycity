---
tipo: quaderno di bordo
data: 2026-12-11 23:10
fonte: richiesta di Nicola in chat, 2026-12-11 21:12, con lo schermo della pagina «Sito web» di Pane Quotidiano
---

# Il sito del pulsante: finito davvero, e «Rifai» che cambia solo un pezzo

## La richiesta di Nicola (11/12 21:12, a voce)
1. «Il sito deve essere fatto e finito, non solo una bozza … fatto bene, ragionato.»
2. «Quando schiaccio su Rifai voglio poter selezionare solo la cosa da rifare; il resto non deve rifarlo da capo.
   Deve chiedere cosa cambiare, in una chat dove anche lui può chiedere. La chat è personalizzata sul compito:
   non si può chiedere qualsiasi cosa.»

## Cosa ho visto sul sito vivo (pane-quotidiano-c0b240c0, 11/12 21:15, prima del secondo «Rifai»)
- La striscia di immagini sono 4 riquadri disegnati («Pane», «Miele biologico»…): la striscia vuole 4 foto, il
  negozio ne ha 1 (`store_media`). I suoi 5 prodotti hanno tutti la foto, ma il costruttore non le usa.
- In fondo a «Contatti» un riquadro vuoto con la borsa disegnata (`latoDisegnato`, foto[2] che non c'è).
- «Il locale» senza galleria (vuole 2 foto). «Il locale» e «In città» hanno testi generici.
- Nomi prodotto copiati crudi («Berchtesgadener Land kefir biologico 400g parzialmente scremato»).
- Il secondo «Rifai» (partito 21:12) è finito alle 21:32: titolo nuovo, stesso costruttore, stessi riquadri.

## Scelte dell'AD (prese per non fermare il lavoro; Nicola può cambiarle con una parola)
- **Chat senza spese nuove.** Niente API a pagamento (Nicola, 9/12 02:50). Le prime domande le fa la pagina,
  subito, diverse per ogni pezzo scelto; l'AD risponde passando da n8n come oggi, in pochi minuti, e può fare
  al massimo una domanda prima di cambiare. Un messaggio fuori dal compito riceve un no gentile e non conta.
- **Un ritocco conta come una pressione** (10 al mese gratis, nessun tetto con l'abbonamento, 3 al giorno).
  La domanda dell'AD e la risposta del negozio fanno parte della stessa pressione.
- **Foto:** prima quelle del negozio, poi quelle dei suoi prodotti (solo dal nostro archivio). I disegni
  restano solo se le foto non bastano.
- **«Tutto il sito, da capo»** resta, come ultima voce della scelta.

## Stato
- [x] 2026-12-11 23:10 brief scritto, lavoro affidato a una sessione separata (sotto)
- [ ] costruzione (backend-dev) → collaudo (qa + security, chi costruisce non collauda) → PR sul sito
- [ ] dopo l'unione: migrazione a mano (firma di Nicola), prova vera su Pane Quotidiano
