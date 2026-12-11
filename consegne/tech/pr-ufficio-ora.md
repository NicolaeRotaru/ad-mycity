---
data: 2026-12-11 17:50
ramo: claude/gallant-babbage-b7k53y-ufficio-ora
verso: main
---

# Titolo

Le prove dell'Ufficio tornano verdi anche con la nebbia, e lo sfondo segue l'ora del telefono

# Corpo

## In parole semplici

Di cosa parlo: su ogni richiesta di unione GitHub fa girare da solo le prove della macchina, prima che tu la unisca. Se una prova è rossa, la richiesta resta ferma.

Oggi pomeriggio quelle prove erano rosse su ogni richiesta. Cadevano cinque prove della pagina dell'Ufficio, quelle che controllano i fumetti sul telefono. Alle 14:35 erano verdi, dalle 17:04 erano rosse.

Il sospetto era l'ora: alle 17:00 l'Ufficio passa dal giorno al tramonto. Non era l'ora. Era il tempo che faceva a Piacenza.

Quando c'è nebbia, pioggia o neve, l'Ufficio stende un velo sopra la pianta: è un secondo disegno, trasparente, messo sopra il primo. Le prove cercavano «il disegno della pianta» senza dire quale. Trovandone due, si fermavano. La pagina era giusta: era la prova che guardava male.

L'ho rifatto per essere sicuro. Con l'ora fermata a mezzogiorno, alle 17:30 e alle 22, e senza velo, le cinque prove passano tutte. Con la nebbia finta cadono esattamente quelle cinque, con lo stesso errore visto su GitHub.

Rifacendolo è uscito anche un difetto vero, piccolo. La luce del cielo si calcolava due volte: una sul server con la sua ora, una sul telefono con la sua. Se le due ore davano luci diverse, lo sfondo restava quello del server. Un esempio misurato: telefono a mezzogiorno, server alle 17:40. In alto c'era scritto «a Piacenza è giorno», ma lo sfondo era quello del tramonto. Succede nel minuto in cui la luce cambia, o con un telefono che ha l'ora sbagliata. Adesso il server dà solo la luce di partenza, uguale per tutti e due, e il telefono la corregge subito con la sua ora.

## Cosa cambia per te

- Le richieste di unione della macchina non diventano più rosse quando a Piacenza cambia il tempo: le prove decidono loro che tempo fa.
- La sera, nell'Ufficio, la scritta in alto e il colore di fondo dicono sempre la stessa luce.
- C'è una prova nuova che guarda l'Ufficio di giorno con la neve, al tramonto con la nebbia e di notte con la pioggia. Controlla che i fumetti non coprano i nomi delle stanze. Controlla anche che toccarli apra la scheda giusta col velo steso.

## Cosa devi fare

Niente sul Pannello. Se la richiesta di unione è verde, la puoi unire: tocca solo la pagina dell'Ufficio e le sue prove.

## Cosa non ho verificato

- Non ho potuto leggere il meteo vero di Piacenza alle 17:04, né i registri delle corse rosse su GitHub: da qui la rete verso il servizio del meteo e la lettura delle corse di GitHub sono chiuse. Che a Piacenza ci fosse nebbia, pioggia o neve è quindi una deduzione. La sostengono due fatti: con il velo cadono proprio le cinque prove della lista, e la sesta, che non cerca il disegno in quel modo, resta verde come su GitHub.
- Le prove le ho fatte girare qui, con Playwright 1.63. GitHub usa la 1.56.1: il comando che ferma l'orologio del browser esiste in tutte e due, ma sulla 1.56.1 non l'ho visto girare.
- Il collaudatore indipendente ha detto «regge». Con la nebbia vera, però, la sua prova vecchia della pagina perde altri 2 test, quindi i rossi su GitHub dovevano essere 7 e non 5. Senza le corse di GitHub non so dire perché lì fossero 5. La riparazione copre tutti e 7.

---

## Dettagli tecnici

**Causa.** `VeloMeteo` (`pannello/src/components/ufficio/Meteo.tsx`) aggiunge una `<canvas aria-hidden class="pointer-events-none …">` nello `.uf-stage` quando `/api/ufficio/meteo` dice nebbia, pioggia, neve o temporale. Su GitHub la rete è aperta, quindi il meteo è quello vero. `p.locator("canvas")` e `p.locator(".uf-stage canvas")` in modalità strict danno `strict mode violation: … resolved to 2 elements`. Cadono solo i test che usano un locator: il primo test di `c2-schermo-fumetti` usa `document.querySelector` e resta verde.

**Riproduzione (11/12, 17:15-17:30).** Pannello locale, orologio del browser fermato con `page.clock.setFixedTime`, meteo finto con `page.route`:
- 12:00, 17:30, 22:00 senza velo (nessun tempo, oppure «poco nuvoloso»): `c2-schermo-fumetti` 3 su 3 verdi a ogni ora.
- 17:30 con «nebbia»: fumetti 1 ok e 2 ko, vicini 0 ok e 1 ko, bordo 0 ok e 2 ko. Sono le stesse cinque prove della corsa di GitHub.
- Misura dell'intestazione: con il meteo nella riga, a 375 e 360 punti la riga va a capo e la pianta scende di 19 punti. La tela però resta 347×501 (375) e 332×457 (360), con la stessa scala, quindi i fumetti non si spostano.

**Cosa cambia nel codice.**
- `pannello/src/components/ufficio/Ufficio.tsx`: stato `cieloVero` che parte da `cieloIniziale` (la luce letta dal server in `pannello/src/app/ufficio/page.tsx`, pagina `force-dynamic`) e si corregge in `useEffect` a ogni `minuto` con l'ora del browser; `cielo = cieloScelto ?? cieloVero`. Prima era `luce(oraPiacenza())` nel render, quindi calcolato anche nel render del server. Con due ore su luci diverse: «A tree hydrated but some attributes … didn't match» e `style.background` della `.uf-root` mai corretto.
- `cervello/test/schermo-comune.mjs`: `PIANTA = '.uf-stage canvas[role="img"]'`. `apri(percorso, formato, { tempo = null, ora = null })` risponde sempre lui a `/api/ufficio/meteo` (di base `{tempo:null}`). Con `ora` porta l'orologio del browser all'ora di Piacenza di oggi (`istanteDiPiacenza`, ora legale compresa) con `page.clock.setSystemTime`, che lascia scorrere il tempo: con `setFixedTime` la pausa dei tocchi (`toccoInPausa`) non sarebbe mai finita. `compitoFinto(…, base)` per i compiti relativi all'ora fermata.
- `c2-schermo`, `c2-schermo-fumetti`, `c2-schermo-vicini`, `c2-schermo-bordo`: ogni ricerca della tela usa il selettore della pianta.
- Nuovo `cervello/test/c2-schermo-sera.test.mjs`, 2 test, 69 s. Primo test: la pagina riceve il meteo della prova e non c'è velo. Secondo test: giorno con neve a 360, tramonto con nebbia e notte con pioggia a 375 e 360. Controlla la frase della luce e del meteo, il velo presente, muto e che lascia passare i tocchi, lo sfondo della luce del browser, i fumetti che non si coprono, non coprono i nomi delle stanze e non escono, il tocco su ogni fumetto che apre la sua scheda, e zero errori in console.
- `cervello/mutanti.json`: due mutazioni nuove, lotto «2026-12-11 l'Ufficio e l'ora» (`Ufficio-cielo-del-server`, `Ufficio-velo-del-meteo`).
- `cervello/scorciatoie-note.md`: voce 41, «La prova che guarda il tempo che fa».

**Prove che diventano rosse senza la riparazione (lanciate a mano).**
- Cielo calcolato di nuovo nel render: `c2-schermo-sera` rossa. «360×740 alle 12:00 con neve: lo sfondo non è quello della luce del browser (rgb(49, 42, 36)): … rgb(58, 38, 32) …», cioè lo sfondo del tramonto del server.
- `PIANTA = "canvas"` e meteo non fissato di base: rossi tutti e due i test. Il primo dice «la pagina non ha avuto il meteo dalla prova». Il secondo dà `strict mode violation: locator('canvas') resolved to 2 elements`, lo stesso errore di GitHub.
- Velo senza `pointer-events-none`: `c2-schermo-sera` rossa. «il velo del meteo deve lasciar passare i tocchi».

**Prove verdi con la riparazione.** `c2-schermo-fumetti` 3 su 3 (76 s), `c2-schermo-vicini` 1 su 1 (91 s), `c2-schermo-bordo` 2 su 2 (99 s), `c2-schermo` 18 su 18 (139 s), `c2-schermo-sera` 2 su 2 (69 s). Typecheck del Pannello: 0 errori. `node cervello/radiografia-in-corsa.mjs`: 1 file riguardato dopo l'ultima modifica.

**Collaudo indipendente** (un collaudatore nuovo, `tech`, worktree e Pannello suoi sulla porta 3950, commit `d5c7a80`): **regge**, nessuna bocciatura.
- Il brutto tempo l'ha fatto arrivare dalla strada vera: un finto Open-Meteo che risponde sempre 45, cioè nebbia, dietro la rotta `/api/ufficio/meteo`. Le prove vecchie fanno 5 rossi con `strict mode violation`, e la busta resta verde: è l'impronta di GitHub.
- Le prove vecchie alle 17:49-17:52 vere, al tramonto e senza velo, sono verdi: l'ora da sola non rompe niente.
- Le due mutazioni nuove mordono. Morde ancora anche la vecchia `Ufficio-fumetti-stanze` con i selettori nuovi.
- Le cinque prove sono verdi, anche con la nebbia vera nel Pannello, tutte sotto i 280 s per file. Typecheck verde. `cancello-lotto.mjs --solo-prove` dice «SI PUÒ CONSEGNARE».
- `setFixedTime` e `setSystemTime` esistono in playwright-core 1.56.1 (codice letto, non eseguito).
- Minori applicati dopo il collaudo, nel commit `84ab37ed3`: il lampo di «notte» al primo disegno (adesso il server scrive lo sfondo della luce vera: alle 18:04 era `#3a2620`, il tramonto) e l'orologio fermo nelle prove. Dopo questi due ho rifatto girare le cinque prove, 26 su 26 verdi, e la mutazione del cielo presa dal registro è ancora rossa.
- Ricollaudo stretto sul commit `84ab37ed3`, stesso collaudatore: **regge**, nessun minore nuovo.
  - L'HTML del server alle 18:06 ha lo sfondo del tramonto (`#3a2620`).
  - `c2-schermo-sera` con `setSystemTime` dà 2 su 2, con la console vuota a ogni luce.
  - La mutazione del registro morde ancora.
  - Togliendo SOLO l'`useEffect` che corregge col browser, la sera cade: «in alto doveva dire «a Piacenza è giorno, 0° e neve», dice «… è il tramonto …»».
  - La pausa dei tocchi ora finisce: il tocco subito dopo una scelta è fermato, lo stesso tocco un secondo dopo passa.
- Buco aperto: con la nebbia, il `c2-schermo` vecchio perde anche «la pianta riempie la sua altezza» e «chi lavora porta un segnalino» (`locator('canvas').boundingBox`). Su GitHub erano 5 rossi, non 7: da verificare sulle corse. Una spiegazione possibile: ogni fetta gira su una macchina sua, con il suo Pannello e la sua lettura del meteo. Se il servizio non risponde in 4 secondi, la pagina non riceve nessun tempo e non stende il velo. Lo stesso spiega la prova del bordo, rossa nella suite e verde al rilancio.

**Non toccato.** Il rosso «porte gemelle» del cancello del lotto, cioè l'esenzione scaduta di `cervello/round2-applica.mjs`: non è di questo lavoro.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_015BmpnZGxBxk8kPuo8Kff7E
