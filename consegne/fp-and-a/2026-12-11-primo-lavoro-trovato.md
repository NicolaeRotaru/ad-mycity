---
data: 2026-12-11 17:20
chi: fp-and-a
---

# Il piano dei soldi di MyCity conta ancora su ricavi che non esistono più

## In parole semplici
Il piano dei soldi serve a dire quanto entrerà e dove mettere il prossimo euro.
Quello scritto nel vault è di questa estate. Conta su una commissione del 10% su ordini da 50 €.
Da stanotte la commissione è sospesa, e l'unico ordine vero visto finora valeva 11,95 €.
Quindi il piano a tre anni oggi non descrive MyCity: va rifatto sull'abbonamento da 100 € al mese.
Ripeto in altre parole: oggi l'unico modo in cui MyCity incassa è un negozio che si abbona.

## Il lavoro trovato (con la prova)
Rifare il piano dei ricavi a 12 mesi sull'unico motore di cassa vero di oggi: i negozi abbonati.

Le prove, una per riga:
- Il piano vecchio usa «AOV €50 · commissione 10% · costo rider €7/giro». Fonte: `MyCity-Vault/05-Soldi-Rischi/Finanza & Unit Economics.md:6`. La tabella a 3 anni (8 → 70 negozi, da 62 mila a 1,48 milioni di € di ricavi) sta alle righe 26-34.
- La commissione è sospesa dall'11/12/2026 verso le 00:10, finché non c'è la partita IVA. Fonte: `registro-fatti.json`, voce `pricing.commissione`.
- La consegna non fa guadagnare MyCity: quello che paga il cliente va alla consegna. Fonte: `registro-fatti.json`, voce `pricing.mycity_gratuita`.
- Il fattorino prende 3 € a giro, non 7 €. Fonte: `registro-fatti.json`, voce `logistica.compenso-fattorino`.
- L'unico ordine misurato valeva 11,95 €, non 50 €. È 1 ordine solo, quindi non è una media. Fonte: `MyCity-Vault/90-Memoria-AI/STATO.md:1214`.
- I costi fissi sono circa 302 € al mese, non i 3-4 mila del piano vecchio. Fonte: `registro-fatti.json`, voce `finanza.costi_infrastruttura` (ferma al 22/08/2026), contro `Finanza & Unit Economics.md:36`.
- Ordini pagati da quando esiste il sito: 0. Fonte: `STATO.md:1215`. Per questo il mio numero, «scostamento fra previsione e realtà sotto il 10%», oggi non si può misurare: manca la realtà.

## Cosa ho già fatto (verde: solo calcolo sulla carta)
L'albero dei ricavi di oggi è una riga sola:
**ricavo del mese = negozi abbonati × 100 €.**
La commissione rientra solo quando c'è la partita IVA. Anche allora copre la consegna e non lascia margine.

Il conto che ne esce:
- Costi fissi 302 € al mese diviso 100 € per abbonato fa 3,02.
- Quindi servono **4 negozi abbonati** per pagare i server, Claude e il dominio. Con 3 si resta sotto di 2 € al mese.
- L'obiettivo scritto è 100 negozi per 100 € al mese, cioè 10.000 € al mese. Fonte: voce `obiettivo.ricavi`, ferma all'11/08/2026, prima del listino nuovo.

Tre scenari a 12 mesi. Sono **ipotesi**: non ho un solo abbonato misurato da cui partire.
- Basso: 1 abbonato → 100 € al mese, mancano 202 € per coprire i costi fissi.
- Base: 4 abbonati → 400 € al mese, costi fissi coperti con 98 € di avanzo.
- Alto: 10 abbonati → 1.000 € al mese, il 10% dell'obiettivo.

Il driver che fa saltare il piano è uno solo: quanti negozi passano dalla versione gratis all'abbonamento.
Il prezzo è fisso, quindi non c'è altro da cui dipenda il ricavo.

La SELECT che servirebbe per avere il dato vero (ipotesi: nome tabella e colonne da verificare nello schema):
```sql
SELECT count(*) FILTER (WHERE livello = 'abbonamento' AND stato = 'attivo') AS abbonati_paganti,
       count(*) FILTER (WHERE livello = 'gratis') AS negozi_gratis
FROM abbonamenti_negozi;
```

La raccomandazione di allocazione: il prossimo euro e la prossima ora vanno a portare **un primo negozio** dalla versione gratis all'abbonamento.
Il faro è Pane Quotidiano, l'unico negozio reale (voce `negozio.faro`). Prima però vanno sistemati i suoi 5 ordini fermi da 8 a 26 giorni (`STATO.md:23-25`).
Un negozio con ordini fermi non firma un abbonamento.
L'alternativa scartata: spingere il volume degli ordini. Oggi un ordine in più non porta un euro a MyCity, perché la commissione è sospesa.

## Cosa serve da Nicola (giallo: il file del vault è suo)
**Titolo: Sostituisci la vecchia proiezione a tre anni con il conto degli abbonati**
- Cosa cambia: la pagina dei soldi nel vault smette di promettere 62 mila € il primo anno da commissioni che oggi sono sospese. Al posto della tabella entra il conto vero: servono 4 negozi abbonati a 100 € per pagare i 302 € di costi fissi.
- Se va bene: preparo il piano a 12 mesi completo, mese per mese, con un traguardo di abbonati da confrontare col dato vero ogni mese. Cambio anche il mio numero: da «scostamento sotto il 10%» a «abbonati paganti contro piano».

Due domande:
1. Un abbonamento da 100 € si può fatturare senza partita IVA? Se no, il ricavo è 0 € fino all'apertura. Allora la data della partita IVA diventa il driver numero uno del piano.
2. L'obiettivo «100 negozi per 100 €» vale ancora col listino del 05/12? Prima era «50 marketplace + 50 Worker».

## Cosa non ho verificato
- Non ho il database: non so quanti negozi sono abbonati oggi. Potrebbero essere zero.
- Non ho letto la voce `fiscale.partita-iva`. Quindi non so se senza partita IVA si può incassare l'abbonamento: l'ho scritto come domanda, non come fatto.
- I 302 € di costi fissi sono fermi al 22/08/2026. Il registro stesso dice che Vercel potrebbe costare di più.
- Il conto non tiene il costo di SDG per foto e video degli abbonati: non l'ho trovato. Se c'è, il pareggio sale sopra 4 negozi.
- Il valore dei 5 ordini fermi di Pane Quotidiano non l'ho letto.
- Il CONTESTO dice che «i tre negozi di prova pagano 50 €/mese» (`CONTESTO_BUSINESS.md:222`): è un prezzo diverso dai 100 €. Va riconciliato con la finanza prima di portare il piano.
