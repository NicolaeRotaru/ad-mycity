---
tipo: quaderno
data: 2026-12-10 18:58
chi: AD (sessione del 10/12, ramo claude/happy-mccarthy-1pc0ak in ad-mycity e N8N)
---

# La sveglia dei senior: a che punto siamo

## In parole semplici
Questo quaderno dice a che punto è la sveglia dei senior. La sveglia fa lavorare un senior da solo quando c'è un suo lavoro da fare adesso.
Un esempio: alle 15:00 un ordine di Pane Quotidiano è fermo da due ore. Il guardiano lo vede e sveglia operations. Operations prepara la telefonata al negozio senza aspettare nessuno.
È costruita, ma il collaudo l'ha bocciata. Adesso i costruttori la stanno riparando.

## Cosa cambia per te
Per ora niente: tutto nasce spento e in prova.
Quando la accendi, al massimo 7 sveglie in un giorno. Ogni sveglia costa circa 175 mila token.

## Cosa devi fare
Niente adesso. Alla fine ti arrivano due richieste di unione e la card #338 per accenderla.

## Cosa non ho verificato
Niente è stato provato su n8n vero né sul Pannello vero: solo con prove e dati finti.
Il costo di 175 mila token per sveglia è una stima presa da due corse vere dei senior, non misurato sulla sveglia.

## Fatto
- Il contratto e i casi di prova sono scritti (SPEC.md).
- Il lato Pannello e il lato n8n sono costruiti. Le prove passano: 33 file su 33 nel Pannello, 549 prove su 550 nei flussi.
- Il ramo è allineato a main. L'unione delle 18:03 ha avuto un solo conflitto, nella bacheca: ho tenuto tutte e due le righe.
- Il collaudo delle 18:45 ha bocciato il pezzo con tutte e due le lenti. I referti sono nella cartella del collaudo.
  - Primo difetto. La sveglia si ricaricava da sola: il senior scriveva un lavoro trovato, e il giro dopo veniva svegliato per quello.
  - Secondo difetto. Il tetto valeva per il giorno di calendario. A cavallo della mezzanotte uscivano 14 sveglie in 24 ore.
  - Terzo difetto. Ricaricare la sentinella con il comando delle istruzioni spegneva gli avvisi degli ordini fermi.
  - Quarto difetto. Con n8n spento, ogni giro lasciava una riga in errore: fino a 192 righe al giorno.

## In corso, dalle 18:50
- Due costruttori riparano: uno il Pannello, uno i flussi di n8n.

## Prossimi passi
1. Un ricollaudo stretto, solo sui punti bocciati. Lo fanno due collaudatori nuovi, uno per lente.
2. La radiografia in corsa, il cancello del lotto, le richieste di unione nei due depositi.
3. La card #338 per accendere. L'ordine conta, ed è scritto nei dettagli qui sotto.

## Il preventivo
Il preventivo era tra 1 e 1,5 milioni di token. Sopra i 2 milioni mi fermo e chiedo.
Alle 18:50 i quattro aiutanti avevano speso circa 1,25 milioni. Riparazione e ricollaudo devono stare sotto i 2 milioni.

---

## Dettagli tecnici
- Contratto: `SPEC.md` in questa cartella. Referti: `consegne/audit/2026-12-10-collaudo-sveglia/REFERTO-LENTE-A.md` e `REFERTO-LENTE-B.md`.
- Scelte di Nicola (10/12 verso le 17:20): le consigliate. Prepara e non manda; 3 risvegli al giorno più 4 rossi; silenzio 22-7; gruppo di prova di 5 senior; tutto spento e in prova.
- Ordine di accensione: prima il flusso 28 ricaricato da main, che conosce la fonte «sveglia». Poi il Pannello con la porta nuova. Poi il 28c in prova.
- Il 21 si ricarica tenendo il suo stato vero: mai il comando senza `--vero`. Solo dopo qualche giorno di prova si passa al vero.
- Prove: `node cervello/test-pannello.mjs`, `node cervello/test-cervello.mjs`, `node --test "/home/user/N8N/flussi/test/*.test.mjs"`, `node cervello/sveglie-senior.mjs --check`.
