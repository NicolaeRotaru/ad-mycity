---
tipo: lista-per-nicola
data: 2026-12-11 11:40
fonte: risposte-domande.tsv della campagna, scritto da lista-per-nicola.mjs
---

# Le voci del sito che aspettano una tua risposta

## In parole semplici
Sul sito ci sono 138 difetti che nessun riparatore può chiudere da solo.
Per 63 serve una tua scelta: per esempio quanto tempo teniamo i dati fiscali di un negozio che se ne va.
Gli altri 75 sono già stati provati da altre campagne, e si sono fermati per una ragione che va decisa da te.

## Cosa cambia per te
Ogni tua risposta fa entrare quel difetto nella prossima onda di riparazione.
Senza risposta il difetto resta aperto, anche quando ripararlo è facile.

## Cosa devi fare
Niente su questo file. Te le porto io in chat, venti alla volta, con le scelte già pronte.
Tu rispondi col numero e la lettera, per esempio «7 b».

## Cosa non ho verificato
Le domande le ha scritte la radiografia, non io: qualcuna può essere superata da un lavoro fatto dopo.
Tre le ho già risposte io dal registro dei fatti: la 14, la 17 e la 22. Te le mostro lo stesso, per conferma.

## Di cosa parlano le 63 domande

| Tema | Quante | Un esempio |
|---|---|---|
| Privacy e regole | 18 | per quanto teniamo i dati fiscali di un negozio che cancella l'account |
| Pagamenti e rimborsi | 16 | chi perde i soldi quando la banca rifiuta un rimborso |
| Come funziona il sito | 8 | il confine dei 10 km misurato in linea d'aria o per strada |
| Ordini e consegne | 7 | il fattorino che resta «online» tutta la notte |
| Altro | 14 | il menu del negoziante con quattordici voci |

## Dettagli tecnici
- Elenco completo, numerato: `risposte-domande.tsv` (colonne: numero, gruppo, chiave, testo dal registro, risposta).
- Le domande 1-63 vengono da `perimetro.json` → `fuori.domande`, in ordine di gravità.
- Le già tentate 64-138 vengono da `fuori.gia_tentate`, con il perché in `perche_gia_tentate`.
- Le risposte entrano in campagna con `perimetro --risposte <file>`, che legge la prima colonna come chiave: prima si estraggono le chiavi con risposta (`awk -F'\t' 'NR>1 && $5!=""{print $3}' risposte-domande.tsv`).
