---
tipo: quaderno di bordo
data: 2026-12-11 23:10
fonte: richiesta di Nicola in chat, 2026-12-11 21:12, con lo schermo della pagina «Sito web» di Pane Quotidiano
---

# Il sito del pulsante: finito davvero, e «Rifai» che cambia solo un pezzo

> **In due righe (2026-12-11 23:56):** il sito finito e «Rifai» su un pezzo solo sono costruiti e collaudati.
> La richiesta di unione è aperta (#448). Restano a Nicola l'unione e la migrazione.

Questo quaderno segue un lavoro sul sito che il negozio si fa da solo col pulsante. Serve a ripartire senza rileggere la chat.

## In parole semplici
Il sito di Pane Quotidiano sembra ancora una bozza. Al posto delle foto ci sono quattro riquadri disegnati. Il lavoro lo rende finito. Poi fa scegliere al negozio il solo pezzo da rifare, con una chat su quel pezzo.

## Cosa cambia per te
Quando premi «Rifai», scegli un pezzo, per esempio «Cosa offriamo». La pagina ti chiede subito cosa cambiare. Tu scrivi «manca il pane di segale». L'AD cambia solo quella pagina. Il resto del sito resta com'è.

## Cosa devi fare
Dire se vanno bene le quattro scelte qui sotto. Poi unire la richiesta sul sito e premere la migrazione, quando arrivano.

## Cosa non ho verificato
Il sito nuovo delle 21:32 non l'ho riaperto. Che abbia ancora i disegni lo deduco dal programma, che non è cambiato.

## La richiesta di Nicola (11/12 21:12, a voce)
1. «Il sito deve essere fatto e finito, non solo una bozza. Fatto bene, ragionato.»
2. «Quando schiaccio su Rifai voglio selezionare solo la cosa da rifare. Il resto non deve rifarlo da capo.»
3. «Deve chiedere cosa cambiare, in una chat dove anche lui può chiedere. La chat è sul compito, non su tutto.»

## Cosa ho visto sul sito vivo
Il sito è `/sito/pane-quotidiano-c0b240c0`. L'ho guardato l'11/12 alle 21:15.
- La striscia di immagini vuole 4 foto. Il negozio ne ha 1 sua. Così escono 4 riquadri disegnati.
- I suoi 5 prodotti hanno tutti la foto. Il costruttore non le usa.
- In fondo a «Contatti» c'è un riquadro vuoto con una borsa disegnata.
- «Il locale» non ha la galleria. I testi del locale e della città sono generici.
- I nomi dei prodotti sono copiati crudi, per esempio «Berchtesgadener Land kefir biologico 400g».

## Le quattro scelte dell'AD
L'AD le ha prese per non fermare il lavoro. Nicola può cambiarle con una parola.
1. **Niente spese nuove.** Le prime domande le fa la pagina, subito. L'AD risponde passando da n8n, in pochi minuti.
2. **Un ritocco conta come un «Rifai».** Sono 10 al mese gratis, senza tetto con l'abbonamento. La domanda dell'AD non conta a parte.
3. **Le foto.** Prima quelle del negozio, poi quelle dei suoi prodotti. I disegni solo se le foto non bastano.
4. **«Tutto il sito, da capo»** resta come ultima voce della scelta.

## A che punto siamo
- Fatto, 2026-12-11 23:10: il lavoro è affidato a una sessione a parte.
- Fatto, 2026-12-11 23:56: backend-dev ha costruito tutto, in due ondate. Il collaudo l'hanno fatto qa e security, che non hanno costruito niente. Security non ha trovato difetti. QA ne ha trovati 1 grave e 3 minori: sono corretti, e la prova del grave è rossa sul codice vecchio e verde sul nuovo.
- Le prove passano tutte: 2935 file di prove, e i 45 controlli SQL del ritocco su un Postgres locale.
- Ramo `claude/sito-finito-e-ritocchi` del sito, commit `afd65eb` e `8d62b5c`. La PR è la #448, aperta dalla sessione dell'AD l'11/12 alle 23:58. Le foto dei 5 prodotti di Pane Quotidiano stanno nel nostro archivio: la striscia avrà foto vere.
- Dopo l'unione: la migrazione `999zu` a mano, con la firma di Nicola. Poi un «Rifai» vero su Pane Quotidiano, per vedere le foto vere nella striscia.
- Nel registro ho scritto tre difetti piccoli, fuori da questo lavoro.
  - Il sito cambia una tavolozza sconosciuta senza dirlo. Era così anche prima.
  - Un ritocco può restare «in corso» per sempre, se la sua lettura cade per più di 45 minuti.
  - Una prova del database era già rossa sul codice di partenza.
- Bocciato, 2026-12-12 00:26: un secondo collaudo ha trovato un'altra strada per lo stesso difetto grave. Se la lettura dei ritocchi cade per un attimo, la pagina crede il ritocco spento, e un clic rifà tutto il sito.
- Riparato, 2026-12-12 00:55: l'AD ha corretto il grave e due minori. Adesso un guasto mostra «Riprova», e il messaggio parla del pezzo, non del sito. Cinque prove nuove lo controllano. Il secondo collaudo può ripartire sul commit `34b30d2`.
- Promosso, 2026-12-12 01:10: il secondo collaudo regge. Ha trovato solo una cosa piccola. Dopo un guasto nostro sul ritocco, il pulsante diceva «Riprova», ma riprovare non serve. Corretta alle 01:20 nel commit `3231133`, con la sua prova. Ora la modifica aspetta solo l'unione di Nicola.
- Entrato, 2026-12-12 07:55: la sessione delle richieste ha unito il sito, come Nicola le aveva chiesto alle 07:43. La memoria è entrata alle 07:56. Restano a Nicola la migrazione `999zu` e un «Rifai» vero.

---
Dettagli tecnici: sessione del lavoro `session_015BmpnY56mf8sn4n43cv9ZF` · costruttore `lib/agenzia/sito-finito/costruisci.ts` (striscia con almeno 4 foto, `latoDisegnato` su foto[2]) · foto da `store_media` in `leggi.ts`.
