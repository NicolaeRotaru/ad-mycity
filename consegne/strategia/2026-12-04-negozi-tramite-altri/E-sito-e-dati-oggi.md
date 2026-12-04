---
tipo: controllo
data: 2026-12-04 14:30
fonte: database del marketplace letto dal vivo (Supabase, progetto Mycity) e codice del sito al commit aa6954b
---

# Cosa c'è già sul sito per far entrare un negozio tramite altri

> **Correzione dell'AD, 4/12 15:40.** Le «11 attività iscritte» sono 11 preventivi degli agenti: ogni profilo nasce insieme al preventivo, come segnaposto. Ne è stato accettato 1. Vedi `I-dove-si-fermano-i-preventivi.md`.

**In breve:** oggi i negozi entrano solo con gli agenti o da soli, e il sito non registra chi li ha consigliati. Per farli portare da altri servono un link per ogni partner e una pagina d'ingresso.

## In parole semplici

Ho guardato il database vero del sito e il suo codice. Volevo sapere da dove entrano oggi i negozi. Volevo anche sapere cosa manca perché un ente o un fornitore li porti dentro da solo. Oggi c'è un canale solo che funziona: gli agenti, persone con un link d'invito. Un negozio può anche iscriversi da solo. Ma non c'è nessun modo di sapere chi gliel'ha consigliato.

## Cosa cambia per te

Se un'associazione, una torrefazione o uno studio ci portano negozi, oggi il sito non sa dire chi ha portato chi. Un esempio: la torrefazione visitata da un agente il 2/12 rifornisce tanti bar. Se un giorno ce ne portasse uno, oggi non risulterebbe da nessuna parte. Per il piano «tramite altri» mancano quattro pezzi, elencati in fondo.

## Cosa devi fare

Decidere sulla modifica al sito, che è una delle cinque scelte della strategia: un link per ogni partner e una pagina d'ingresso di tre righe. Gli altri due pezzi che mancano sono in fondo.

## Cosa non ho verificato

- Non ho provato l'iscrizione da telefono dall'inizio alla fine. So che le pagine ci sono, non quanti passi servono.
- Non so chi ha portato ciascuno degli 11 iscritti. Il database lo dice solo per chi ha un preventivo.
- I tre abbonamenti pagati di cui parla lo STATO non stanno nella tabella degli ordini dei servizi, che ha 1 riga. Non ho cercato dove sono.

## I numeri veri (letti il 2026-12-04 verso le 14:20)

| Cosa | Numero | Nota |
|---|---|---|
| Profili «venditore» | 14 | 3 approvati: Pane Quotidiano, SDG Agenzia e un negozio di prova. Quindi 1 solo negozio vero approvato |
| Attività vere iscritte, non ancora approvate | 11 | 10 senza richiesta di approvazione, 1 in attesa |
| Quando sono entrate | Tutte e 11 dal 27/11 al 3/12 | In otto giorni. Nello stesso periodo gli agenti hanno fatto 12 preventivi: quasi certamente le hanno portate loro. Due profili portano lo stesso cognome: forse due attività della stessa famiglia, forse un doppione |
| Agenti | 5 account, 4 attivi | 33 link d'invito creati |
| Preventivi fatti dagli agenti | 12, da 3 agenti, dal 27/11 | 2 accettati, 10 aperti |
| Attività in lista da contattare | 407 | Prese da OpenStreetMap il 24/5. Tutte «da contattare», nessuna contattata |
| Ordini sul marketplace | 6 | Contatore storico |
| Prodotti in vetrina | 8 | |

Fra i preventivi aperti c'è **una torrefazione** (2/12): non è ancora iscritta. Una torrefazione rifornisce di caffè tanti bar della città. Se accetta, è il primo «moltiplicatore» già dentro casa.

## Cosa c'è già nel sito

- **Iscrizione da soli:** chi crea un account può chiedere di vendere dalla pagina «Vendi» (`app/sell/page.tsx`). Poi arriva l'approvazione entro 48 ore lavorative.
- **Agenti:** link personale, pagina `/agente`, analisi dell'attività dal link di Google Maps, preventivo con codice. Il preventivo ricorda quale agente l'ha fatto (`preventivi_con_codice.agente_email`).
- **Codice d'invito `?ref=`** all'iscrizione: c'è, ma è **spento al lancio** (`INVITI_E_PUNTI_ACCESI = false` in `lib/funzioni-al-lancio.ts`). Ed è pensato per i clienti che invitano amici, non per i negozi.
- **Voti per il negozio del mese:** le tabelle ci sono (`shop_of_month_votes`), la pagina `/shop-of-month` pure.

## Cosa manca per il piano «tramite altri»

1. **Un link per ogni partner.** Un'associazione, una torrefazione o uno studio non hanno un link loro. Con un link sapremmo quale negozio ha portato ciascuno, e potremmo pagarlo o ringraziarlo. Oggi non lo sappiamo.
2. **Una pagina d'ingresso per il negoziante.** Oggi la pagina «Vendi» chiede l'account prima e spiega dopo. Manca una pagina che dica in tre righe: entri gratis, ti mettiamo online noi, paghi il 10% solo quando vendi.
3. **Un modo per i clienti di dire «voglio questo negozio».** Oggi «Segnala» serve solo a denunciare un abuso.
4. **La lista delle 407 attività non la usa il sito.** La usa solo il flusso n8n delle visite.
