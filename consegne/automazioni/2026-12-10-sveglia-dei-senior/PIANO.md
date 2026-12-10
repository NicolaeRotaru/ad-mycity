---
tipo: quaderno
data: 2026-12-10 20:05
chi: AD (sessione del 10/12, ramo claude/happy-mccarthy-1pc0ak in ad-mycity e N8N)
---

# La sveglia dei senior: a che punto siamo

## In parole semplici
Questo quaderno dice a che punto è la sveglia dei senior. La sveglia fa lavorare un senior da solo quando c'è un suo lavoro da fare adesso.
Un esempio: alle 15:00 un ordine di Pane Quotidiano è fermo da due ore. Il guardiano lo vede e sveglia operations. Operations prepara la telefonata al negozio senza aspettare nessuno.
È costruita, riparata una volta e ricollaudata. Si può accendere in prova; il vero aspetta un'ultima riparazione.

## Cosa cambia per te
Per ora niente: tutto nasce spento e in prova.
Quando la accendi davvero, al massimo 7 sveglie in 24 ore. Ogni sveglia costa circa 175 mila token.

## Cosa devi fare
Unire le due richieste di unione. Se vuoi, «ok 338 prova»: in prova non si spende niente. E dirmi se vado avanti con l'ultima riparazione.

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

## Il ricollaudo delle 19:55
- I due costruttori hanno riparato tutto quello che era stato bocciato. Le prove passano: 33 file su 33 nel Pannello, 569 prove su 570 nei flussi, 531 file su 561 nella macchina (gli altri 30 non girano qui).
- Seconda lente: regge. Il ricarico della sentinella resta in vero, e col flusso dei compiti spento resta una riga all'ora.
- Prima lente: bocciato di nuovo, per una strada nuova. Un senior registra un lavoro durante la sveglia; dopo l'unione della sua richiesta viene risvegliato per quel lavoro.
- Restano quattro difetti minori: un falso «funziona di nuovo» su Telegram, il filtro del riquadro che prende anche i compiti di Nicola, un rosso fermo un'ora dopo un solo intoppo, una prova che manca.

## Dove mi sono fermato, e perché
È il secondo rosso sulla stessa lente, e la spesa ha passato i 2 milioni di token: circa 2,2 milioni nei sottoagenti. Per la regola che mi ero dato mi fermo e chiedo a Nicola.
La riparazione che propongo: un senior non viene mai svegliato per un lavoro trovato da lui stesso. Costo stimato: circa 400 mila token, riparazione più ricollaudo.

## Il preventivo
Il preventivo era tra 1 e 1,5 milioni di token. Sopra i 2 milioni mi fermo e chiedo.
Alle 18:50 i quattro aiutanti avevano speso circa 1,25 milioni. Alle 20:00, con riparazione e ricollaudo, circa 2,2 milioni: oltre il tetto, quindi mi fermo.

---

## Dettagli tecnici
- Contratto: `SPEC.md` in questa cartella. Referti: `consegne/audit/2026-12-10-collaudo-sveglia/` (REFERTO-LENTE-A/B e RICOLLAUDO-LENTE-A/B).
- Scelte di Nicola (10/12 verso le 17:20): le consigliate. Prepara e non manda; 3 risvegli al giorno più 4 rossi; silenzio 22-7; gruppo di prova di 5 senior; tutto spento e in prova.
- Ordine di accensione: prima il flusso 28 ricaricato da main, che conosce la fonte «sveglia». Poi il Pannello con la porta nuova. Poi il 28c in prova.
- Il 21 si ricarica con `--manda`: dopo la riparazione il costruttore tiene da solo la MODALITA e la SVEGLIA del flusso vivo. Solo dopo qualche giorno di prova si passa al vero.
- Prove: `node cervello/test-pannello.mjs`, `node cervello/test-cervello.mjs`, `node --test "/home/user/N8N/flussi/test/*.test.mjs"`, `node cervello/sveglie-senior.mjs --check`.
