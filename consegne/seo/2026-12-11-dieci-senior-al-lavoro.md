---
data: 2026-12-11 11:25
tipo: consegna
reparto: seo
fonte: compito dell'Ufficio, Nicola 2026-12-11 11:05 — «Metti a lavoro tutti i senior che c'entrano o possono contribuire alla seo del marketplace»
---

# La SEO del marketplace: dieci senior al lavoro, ognuno col suo pezzo fatto

In due righe: dieci senior hanno lavorato insieme sulla SEO, cioè sul farsi trovare su Google senza pagare.
Ognuno ha consegnato un pezzo fatto, non un piano: due correzioni sono già in richieste di unione, il resto aspetta le tue firme.

## In parole semplici
Il 10/12 alle 23:47 hai chiesto perché nessuno si occupava della SEO del marketplace.
L'11/12 alle 10:28 ogni lavoro SEO aveva un nome e un giorno.
Alle 11:05 hai chiesto di mettere al lavoro tutti i senior che possono aiutare.
Qui c'è l'indice di quello che hanno fatto, con il file di ognuno.

## Cosa cambia per te
Il lavoro SEO non sta più solo sulla carta.
Le correzioni piccole del codice sono in una richiesta di unione del sito: le unisci tu.
Il pulsante SEO del Pannello ora mette le azioni nella coda che vedi.
Per esempio: la prossima volta che premi «SEO locale», la proposta arriva tra le card «Da approvare».

## Cosa devi fare
Unire le due richieste di unione, dopo che i controlli automatici di GitHub sono verdi.
Firmare le card 343, 344 e 345, e la 340 su Search Console, che resta la prima.

## Cosa non ho verificato
I test del sito non sono stati eseguiti qui: la rete della sessione non raggiunge il registro dei pacchetti npm. Li esegue GitHub sulla richiesta di unione.
Il sito vero non è stato aperto: la rete lo blocca. Tutto quello che si dice del sito viene dal codice.
Le ricerche indicate per ogni prodotto sono ipotesi: i numeri veri arrivano solo da Search Console.

## Chi ha fatto cosa

| Senior | Cosa ha consegnato | Dove |
|---|---|---|
| tech | Le correzioni piccole messe nel codice del sito e riviste, prova di riserva 0 su 4 prima e 4 su 4 dopo | mycity#437 |
| builder-automazioni | I 14 pulsanti playbook del Pannello accodano card nella coda vera, prova rossa e poi verde | `pannello/src/lib/playbook-catalogo.ts`, prova `playbook-catalogo.test.mts` |
| data-engineer | Il lettore di Search Console, pronto per la chiave di sola lettura | `cervello/sensore-search-console.mjs`, prova `cervello/test/sensore-search-console.test.mjs` |
| frontend-dev | Il disegno dei prodotti preparati dal server, con stima di 13-18 ore | `consegne/frontend/2026-12-11-prodotti-preparati-dal-server.md` |
| seo | Il testo della scheda Google di MyCity, la mappa ricerca e pagina, il tipo di negozio per Google | `consegne/seo/2026-12-11-scheda-google-mycity-e-parole.md` |
| ai-copywriter | Nomi e descrizioni nuove dei 5 prodotti di Pane Quotidiano | `consegne/copy/2026-12-11-schede-pane-quotidiano-per-google.md` |
| qualita-schede | Categorie, foto doppie e schede senza categoria | `consegne/qualita-schede/2026-12-11-schede-per-google.md` |
| accessibility | Titolo principale di riserva su negozio e home, testi delle foto delle recensioni | `consegne/accessibility/2026-12-11-alt-e-titoli-per-google.patch` e nota |
| platform-infra | Una correzione sicura di velocità sulla scheda prodotto, e la query per misurarla | `consegne/platform-infra/2026-12-11-pagine-piu-veloci-per-google.patch` e nota |
| elenchi-online | La scheda dati unica di MyCity e l'ordine degli elenchi | `consegne/elenchi-online/2026-12-11-scheda-dati-mycity-per-elenchi.md` |
| pr-stampa | Dieci siti di Piacenza da cui chiedere un link, con il testo pronto | `consegne/pr-stampa/2026-12-11-link-da-siti-di-piacenza.md` |

## Dettagli tecnici
- Card nuove: #343 (titolare di Pane Quotidiano), #344 (link social del piè di pagina), #345 (nome e indirizzo della scheda Google). Non doppie: #341 resta la descrizione del negozio, #337 allergeni, #340 Search Console, #342 le correzioni del codice.
- Non accodata: la richiesta di link ai siti di Piacenza. Il senior non ha potuto aprire nessuna delle pagine (errore di rete): si accoda dopo il controllo.
- Database letto solo con SELECT alle 11:06: 8 prodotti disponibili, 5 di c0b240c0-2a86-4218-9d0f-5154f08ff929 e 3 di 11111111-1111-1111-1111-5d9000000001.
- Trovato nel codice, da correggere al prossimo giro: `app/category/[slug]/layout.tsx:26` dice «Alimentari tipici piacentini», ma i 4 prodotti della categoria non lo sono (kefir bavarese, hummus, pesto genovese, budino).
