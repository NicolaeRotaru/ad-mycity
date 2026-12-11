---
tipo: consegna
reparto: cro
data: 2026-12-11 12:15
lavoro: t-8e1252
colore: giallo
---

# Carrelli salvati con prodotti che non si vendono più

Questa nota parla dei carrelli che i clienti lasciano a metà, e serve a decidere se unire la correzione del promemoria email.

## In parole semplici
Alcuni clienti hanno lasciato nel carrello prodotti che il negozio ha poi tolto dal sito.
Il carrello sul sito li segna già come «Non più disponibile» e non li conta nel totale.
Il problema vero era l'email «hai dimenticato qualcosa nel carrello»: li avrebbe elencati lo stesso.
Per esempio: un carrello lasciato il 1/11 con dentro il miele di acacia da 8,50 € avrebbe ricevuto un'email che lo nominava, ma il miele dal sito non c'è più.

## Cosa cambia per te
Con la correzione, l'email di promemoria elenca solo i prodotti che si possono ancora comprare.
Se nel carrello restano solo prodotti spariti, l'email non parte e il carrello si chiude senza scrivere.
I dati dei clienti non si cancellano: si smette solo di mostrarli e di mandarli per email.

## Cosa devi fare
Guardare la richiesta di unione sul sito e decidere se unirla. Unirla pubblica subito il sito vero.

## Cosa non ho verificato
Le prove automatiche non sono girate in questa sessione.
La rete di questa sessione blocca il registro dei pacchetti (registry.npmjs.org): le dipendenze del sito non si installano.
Le prove girano nel controllo automatico della richiesta di unione: va unita solo se quel controllo è verde.
Non ho visto la prova diventare rossa togliendo la correzione: lo dice la lettura del codice, non un comando.

## Il motivo, ricontrollato
Letto dal database l'11/12 alle 12:05 (ora di Piacenza), solo lettura.
- Carrelli salvati: 10 carrelli in tutto, 6 su 10 con almeno un articolo.
- 4 carrelli su 6 contengono almeno un prodotto che non esiste più nella tabella dei prodotti.
  Il compito diceva «almeno 3»: oggi sono 4.
- I prodotti spariti sono 3: miele di acacia biologico 500 g (8,50 €), semi insalata mista (2,80 €),
  tinta per capelli Color Erbe 5.1 (8,90 €). Non sono «esauriti»: la riga del prodotto non c'è più.
- I prodotti in vendita oggi sono 8, tutti con stato «disponibile».
- L'ultimo carrello toccato con un prodotto sparito è del 10/12 alle 01:06.
- Carrelli abbandonati in attesa del promemoria (mai avuta l'email): 5. Di questi, 4 contengono un
  prodotto sparito. Sono gli stessi del lavoro «Richiama i 5 carrelli abbandonati» (t-cbc3e8):
  senza questa correzione, 4 email su 5 avrebbero promesso merce che non c'è.

## Perché non si cancellano le righe dal database
La regola di casa è «non si cancella mai niente, si archivia». Il carrello è del cliente.
Una pulizia diretta sul database sarebbe una scrittura su dati non nostri: non la fa questa corsa.
La correzione filtra al momento della lettura: il dato resta, l'errore sparisce.

## Dettagli tecnici
- Rotta corretta: `app/api/cron/abandoned-carts/route.ts` (repo mycity, ramo `claude/vibrant-planck-9zvqfb`).
  Una sola lettura `products (id, status)` per tutti i candidati; in email restano le righe con prodotto `available`;
  carrello senza righe vive → `chiudiSenzaEmail` (stesso segno dei carrelli senza consenso); lettura fallita → nessuna email, `errors+1`.
- Prova: `tests/unit/il-promemoria-del-carrello-non-elenca-prodotti-tolti.test.ts` (4 casi).
- Comando: `npx vitest run tests/unit/il-promemoria-del-carrello-non-elenca-prodotti-tolti.test.ts tests/unit/minori-s03-carrelli-abbandonati.test.ts tests/unit/riparazione-r30-carrelli-chiusi-senza-email.test.ts tests/unit/il-promemoria-del-carrello-parte-una-volta-e-in-tempo.test.ts tests/unit/riparazione-r03-rilascio-segno-carrello.test.ts`
- Controprova da fare: `git stash push app/api/cron/abandoned-carts/route.ts`, rilanciare la prova nuova (attesi rossi i casi 1, 2 e 4), `git stash pop`.
- Righe di `cart_data` senza `id` escono dall'email: oggi nel database tutte le righe hanno `id` (letto alle 12:05).

