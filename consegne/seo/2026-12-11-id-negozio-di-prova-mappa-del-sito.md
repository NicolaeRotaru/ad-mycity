---
data: 2026-12-11 12:20
reparto: seo
lavoro: t-fc50f2
colore: giallo
---

# Il negozio di prova esce davvero dalla mappa del sito e da «Chi siamo»

## In parole semplici
Questa nota parla della mappa del sito e serve a dire che il negozio di prova non c'è più.
La mappa del sito è l'elenco di pagine che il sito passa ai motori di ricerca perché le leggano.
Il 5/12 una correzione doveva togliere da lì il negozio di prova. Lo cercava però con un codice sbagliato.
Quel codice non esiste nel database: la correzione non toglieva niente.
Oggi il codice giusto è al suo posto, in un elenco solo che leggono tutte e due le pagine.
Un esempio vero: l'11/12 alle 12:15 la vista pubblica dei negozi aveva 3 negozi, e uno era quello di prova, senza prodotti.
Prima di oggi la mappa elencava la sua vetrina; dopo l'unione la salta.

## Cosa cambia per te
Dopo l'unione, la mappa del sito non manda più a Google la vetrina del negozio di prova di Piazza Duomo 23.
La pagina «Chi siamo» conta i negozi veri: 2 invece di 3, letti dalla vista pubblica dei negozi alle 12:15.
La vetrina dei negozi lo mostra ancora: per quello serve la card 282, che è tua.

## Cosa devi fare
Guardare la richiesta di unione sul sito e unirla, se ti va bene: https://github.com/NicolaeRotaru/mycity/pull/439. Unirla pubblica subito il sito vero.
Quando vuoi: archiviare il negozio di prova dal pannello di amministrazione (card 282, rossa, ancora in attesa).

## Aggiornamento delle 12:35
Altre due sessioni hanno aperto PR sullo stesso lavoro: mycity#440 e mycity#437. Tutte e tre toccano gli stessi file.
Il coordinamento delle sessioni indica la #440 come quella da tenere: toglie il negozio di prova anche dalla vetrina e da «Vicino a te».
Si unisce una sola delle tre. Se tieni la #440, la #439 si chiude senza unirla.

## Cosa non ho verificato
Non ho visto la mappa del sito pubblicata: cambia solo dopo l'unione e la pubblicazione.
Non ho dati di Search Console: non so se Google ha già letto la pagina del negozio di prova.
La suite di prove del sito non è girata: in questa sessione il registro dei pacchetti npm è bloccato dalla rete.
La mappa del sito l'ho provata con un banco fatto a mano: rossa senza la correzione, verde con la correzione.
La pagina «Chi siamo» non l'ho fatta girare: il banco a mano non legge i file .tsx.

## Il controllo nel database (sola lettura, 11/12/2026 12:15 ora di Piacenza)
La vista pubblica dei negozi ha 3 righe:
- Pane Quotidiano, 5 prodotti, 5 disponibili.
- SDG Agenzia, 3 prodotti, 3 disponibili.
- il negozio di prova di Piazza Duomo 23, 0 prodotti.

Il codice escluso dalla correzione del 5/12 non c'è nella tabella dei profili: 0 righe.
Il negozio di prova vero ha il codice che comincia con ffb27af9.

## Dettagli tecnici
- Id escluso fino a oggi: `44444444-4444-4444-4444-aaaaaaaa0001` (inesistente in `profiles`).
- Id vero: `ffb27af9-ad17-42a5-8215-a7ad3dfe0224` (in `seller_public_profiles`, approvato, 0 prodotti).
- File: `app/sitemap.ts:18`, `app/about/page.tsx:40`, elenco condiviso nuovo in `lib/`, prova `tests/unit/riparazione-r01-negozio-di-prova.test.ts`.
- La correzione del 5/12 è nella PR mycity#421.
- Card collegata: #282 (archiviare il negozio di prova, rossa, accodata 2026-12-02 16:30). Lavoro trovato collegato: t-5f6b96 (la parte «mappa del sito» si chiude qui; la parte «vetrina» resta alla card 282).
- Alternativa più larga, non fatta: escludere per nome con `eUnAttivitaDiProva()` di `lib/agenzia/sito-finito/dominio.ts`, la stessa regola già usata per gli indirizzi vercel.app.
