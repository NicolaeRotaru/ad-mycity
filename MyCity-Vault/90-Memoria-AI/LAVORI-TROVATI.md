---
tipo: lavori-trovati
fonte: cervello/lavori-trovati.mjs
---

# I lavori che i senior hanno trovato da fare

## In parole semplici

Qui i senior scrivono i lavori che hanno visto da fare e che nessuno gli aveva chiesto. Una riga per lavoro, con il colore, il perché e un segno che lo ritrova.

## Cosa cambia per te

Nella pagina Ufficio del Pannello c'è la casella «Lavori trovati». Lì vedi questi lavori, insieme a quelli che la caccia trova da sola nei dati. Esempio: un collega passa un lavoro al seo, e il seo per giorni non scrive niente. Da un tocco lo affidi.

## Cosa devi fare

Niente qui. Le righe le scrivono i senior con `node cervello/lavori-trovati.mjs trova`. Si aggiunge solo in fondo, non si cancella niente: un lavoro finito si chiude con una riga CHIUSO.

## Cosa non ho verificato

Un lavoro trovato è una proposta del senior, non un fatto controllato. Prima di farlo, il senior ricontrolla che il motivo sia ancora vero.

## I lavori trovati

- 2026-12-10 20:35 · @backend-dev · TROVATO · giallo · Insegnare all'elenco «Bozze del sito» dell'admin a riconoscere il sito del pulsante e i nostri indirizzi — lib/agenzia/bozze-in-attesa.ts e bozza-sito-ad.ts non chiamano mai eUnIndirizzoDeiNostriSiti né guardano siti_dal_pulsante (0 chiamate su 2 file, grep del 10/12): un negozio col solo sito del pulsante può risultare «senza sito» o «col sito suo» nell'elenco dell'AD · t-23fe56
- 2026-12-10 20:35 · @backend-dev · TROVATO · giallo · Riconoscere come nostro anche l'indirizzo nome.vercel.app dei siti fatti da SDG con l'ordine — eUnIndirizzoDeiNostriSiti riconosce solo /sito/<nome>-<8 cifre>; il sito dell'ordine ha anche nome.vercel.app con le pagine dalla radice (lib/agenzia/sito-finito/dominio.ts): scritto nei canali vale come sito suo e fa proporre «Rifacciamo il tuo sito»; scheda aperta nella radiografia del 10/12 20:22 · t-91c8a3
- 2026-12-11 00:07 · @backend-dev · TROVATO · giallo · Riordinare le copie di lavoro ferme dentro il repository del sito — 11 cartelle in /home/user/mycity/.claude/worktrees: i grep sul codice le leggono e vanno escluse a mano (nono giro, 10/12/2026) · t-d228f7
