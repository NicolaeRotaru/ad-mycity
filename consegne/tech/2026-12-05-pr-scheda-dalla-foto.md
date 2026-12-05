## In parole semplici

Questa richiesta prepara «Scrivi la scheda dalla foto»: il negoziante fotografa il prodotto e la sua etichetta, e il modulo del prodotto si compila da solo.
Lo strumento resta spento. Ha un interruttore solo suo, che giri tu.
Gli altri strumenti (assistente, chat, catalogo in blocco) restano spenti come oggi.

Una scheda costa circa un decimo di centesimo: 0,0008 euro con fronte ed etichetta, cioè 8 centesimi ogni 100 schede fatte.
Prima, con il modello di oggi, la stessa scheda costava circa 1,8 centesimi: ventidue volte tanto.
Il conto è una stima fatta sulla richiesta vera della rotta, non una lettura dal vivo (spiego sotto perché).

Ogni negozio ha un tetto di spesa al giorno: 50 centesimi, cioè circa 600 schede in un giorno per ogni negozio.
Così un negozio solo non consuma il budget di tutti gli altri.

## Cosa cambia per te

Oggi sul sito non cambia niente: l'interruttore è spento.
Il giorno che lo accendi, nel modulo «Nuovo prodotto» compare il riquadro «Scrivi la scheda dalla foto».
Gli allergeni e gli ingredienti letti dalla foto non entrano da soli: finiscono in «Da controllare», e il negoziante li conferma.
Se il controllo sul web serve (prodotto poco riconoscibile), quella lettura costa di più: circa 3 centesimi, per le tre ricerche.

## Cosa devi fare

- Prima: su Vercel metti la chiave `ANTHROPIC_API_KEY` (la chiave del servizio Anthropic) e controlla che `AI_GLOBAL_DAILY_BUDGET_EUR` abbia un numero, per esempio 20.
- Poi: in `lib/funzioni-al-lancio.ts` gira `SCHEDA_DALLA_FOTO_ACCESA` da `false` a `true`, con una richiesta di unione tua.
- Dopo: prova una scheda vera con un'etichetta e guarda nei log di Vercel la riga `ai_usage` con `feature: vision-extract`: dice i token e gli euro veri.

## Cosa non ho verificato

- Non ho fatto una lettura vera dal modello. Il servizio collegato a questa sessione (Vercel AI Gateway) risponde «credito esaurito». Il costo per scheda è quindi calcolato, non letto.
- Non ho provato che il modello nuovo (claude-haiku-5-5) legga bene un'etichetta piccola o storta. Va guardato con la prima scheda vera.
- Il tetto per negozio vale per tutte le copie del sito solo se Upstash (il contatore condiviso che il sito usa già per i freni) è collegato in produzione. Senza vale per ogni copia, quindi è più largo.
- Non so se Anthropic fa pagare una chiamata interrotta dal tempo scaduto: il conto del negozio la conta zero.

---

## Dettagli tecnici

### L'interruttore
- `lib/funzioni-al-lancio.ts`: nuovo `SCHEDA_DALLA_FOTO_ACCESA = false`.
- `lib/scheda-dalla-foto.ts`: `SCHEDA_DALLA_FOTO_ATTIVA` (suo interruttore oppure `AI_NEGOZI_ACCESA`), letto da pagine e rotta.
- `lib/ai/client.ts`: `getAnthropic(strumento)` lascia passare solo `'scheda-dalla-foto'` quando `AI_NEGOZI_ACCESA` è spento; gli interruttori si leggono a ogni chiamata.
- `app/api/vision/extract-product`: 503 in testa se spenta (il freno vero è la rotta).
- `components/seller/ProductForm.tsx`: il riquadro della foto ha la sua proprietà `schedaDallaFotoAccesa`; gli altri pulsanti restano su `aiAccesa`.
- Voce 9 delle dodici voci (`components/seller/usa-dodici-voci.ts`) e allarme del tetto (`lib/ai/tettoSpesa.ts`) leggono il nuovo interruttore.
- La lettura di più prodotti (`extract-products`, `BulkPhotoCreate`) resta sotto `AI_NEGOZI_ACCESA`: dopo la lettura passa dal filtro e da `catalog-create-bulk`, che restano spenti. Ne cambia solo il modello e il tetto per negozio.

### Il modello
- Scelto dalla guida ufficiale (skill `claude-api`, prezzi aggiornati al 3/11/2026): `claude-haiku-5-5`, 0,10 $ ingresso e 0,50 $ uscita per milione di token (fino a 100.000 token di richiesta). Legge le immagini, accetta lo strumento forzato.
- Solo per la foto (`MODELS.scheda`, cambiabile con `AI_MODELLO_SCHEDA_DALLA_FOTO`). Gli altri strumenti restano su `claude-sonnet-4-6`.
- Primo giro: strumento forzato (salta il pensiero), `max_tokens` da 1500 a 3000. Secondo giro con ricerca web: `effort: 'low'`, `max_tokens` da 1024 a 4000.
- Il rifiuto del modello (`stop_reason: refusal`) diventa `AiRifiutoError`: costo contato, messaggio «prova con un'altra foto». Questo modello non ha il ripiego automatico lato server.

### Il tetto per negozio (`lib/ai/run.ts`)
- `controllaTettoNegozio`: prenota la stima nel conto del negozio di oggi (giorno di Piacenza) prima della chiamata, poi la corregge con la spesa vera. Conto in Upstash a micro-euro; senza Upstash, conto della copia.
- `AI_TETTO_NEGOZIO_GIORNO_EUR`, predefinito 0,50 €. Un valore rotto non toglie il tetto. Un negozio senza id non passa.
- La stima ora conta anche le ricerche web (circa 0,92 centesimi l'una).
- `.env.example` non l'ho aggiornato: la lettura del file è bloccata in questa sessione. Le due variabili nuove sono `AI_TETTO_NEGOZIO_GIORNO_EUR` e `AI_MODELLO_SCHEDA_DALLA_FOTO`, entrambe facoltative.

### Il costo per scheda (stima sulla richiesta vera catturata dalla rotta)
| Lettura | Token in ingresso | Token in uscita | Euro per scheda | Euro per 100 schede |
|---|---|---|---|---|
| Solo il fronte | circa 4.800 | circa 240 | 0,00055 | 0,055 |
| Fronte ed etichetta lunga | circa 6.200 | circa 500 | 0,00080 | 0,080 |
| Con il controllo sul web (3 ricerche) | | | circa 0,030 | circa 3,0 (solo se tutte lo chiedessero) |
| Stessa scheda col modello di prima | | | circa 0,018 | circa 1,8 |

Metodo: la richiesta vera della rotta (strumento, testo, due foto da 1024 px), circa 4 caratteri a token più il 30% del tokenizzatore nuovo, foto a (larghezza × altezza)/750 token, cambio 0,92.

### Voci del registro
- Chiusa: «Se la lettura delle categorie cade, la lettura di più prodotti da foto le lascia tutte vuote senza lasciare traccia» (minore).
- Chiuse per la strada della foto, aperte per il resto: «Un solo venditore può bruciare da solo il budget AI giornaliero di tutto il sito» (il tetto vale dove si passa `negozioId`: le due rotte della foto); «La lettura del prodotto da foto e altre dieci rotte rispondono dati non validi a un corpo troppo grande» (sistemata la foto, restano le altre dieci); «Le due rotte delle foto chiamano JSON non valido un corpo troppo grande» (sistemata `extract-products`, resta `photo-order`).
- Gravi aperte sulla strada della foto: nessuna. Le gravi citate (modello spento il 30/11, 512 token, Giocattoli, «false», usato) risultavano già riparate e le ho ricontrollate nel codice.
- Nuovi difetti trovati dal collaudo e chiusi qui: la conservazione presa dal web sostituiva quella dell'etichetta (sicurezza alimentare); gli errori della foto dicevano «AI» al negoziante; il rifiuto del modello passava per «risposta inattesa»; la stima non contava le ricerche web; una risposta a metà di Upstash lasciava appesa la prenotazione del negozio; un negozio senza id saltava il tetto; lo stato «Leggo la foto…» non veniva annunciato ai lettori di schermo.

### Prove
- Tre file nuovi: `la-scheda-dalla-foto-ha-un-interruttore-suo-e-un-tetto-per-negozio`, `le-rotte-della-foto-usano-il-modello-e-l-interruttore-della-scheda`, `il-pulsante-della-scheda-dalla-foto-si-fa-sentire`. Togliendo la correzione dalle tre parti del server, 21 prove su 22 della prima versione diventano rosse; quella che resta verde protegge una riparazione già fatta sugli allergeni.
- Prove vecchie aggiornate: dichiarano la scheda accesa (la rotta ora ha l'interruttore), il nome nuovo del pulsante, la regola che conta ogni chiamata a `getAnthropic(`, e `max_tokens` 6400 che sta nel tempo della rotta.
- `npm run verify`: tipi e lint senza errori, 2888 file di prove verdi.
- Collaudo indipendente, tre lenti: costi e tetti, verità dell'etichetta, parti visibili. Tutti i difetti trovati sono chiusi qui, tranne quelli sotto.

### Cosa resta aperto
- Nel modulo la conservazione letta dalla foto entra senza passare da «Da controllare»: va aggiunta all'elenco condiviso delle dichiarazioni, scelta da fare con te perché tocca tutto il sito.
- Il conto non usa la tariffa sopra i 100.000 token (cinque volte tanto): una scheda non ci arriva, ma non è misurato con le pagine web del secondo giro.
- Il tetto per negozio non vale ancora per gli altri strumenti AI: restano spenti.

### Conto dei token
- Sessione principale: 407.473 senza le letture dalla cache, 26.340.071 con le letture.
- Tre collaudatori: 161.758, 192.353 e 117.585 token.
- Totale senza le letture dalla cache: circa 879.000, sotto il tetto di 1,5 milioni.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01R8112MNwFGnHRk8SXv37KC
