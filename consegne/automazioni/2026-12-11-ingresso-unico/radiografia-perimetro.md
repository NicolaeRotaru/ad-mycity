---
data: 2026-12-11 22:10
tipo: radiografia-in-corsa
chi: qa (revisore che non ha costruito), riportato dall'AD
su: ad-mycity db73150..a5206bbd3, sei file
---

# La radiografia del perimetro toccato dall'ingresso unico

## In parole semplici
Un revisore che non ha costruito niente ha riletto le righe cambiate di sei file, con tre lenti: la robustezza agli errori, la sicurezza della macchina, la coerenza dell'azione della sveglia.
Ha trovato un difetto grave e nove minori. Il grave è riparato nello stesso lavoro; i minori sono schede del cantiere.

## Cosa cambia per te
Il grave: il controllo «scritto durante una sveglia» teneva solo 5 compiti, e scartava il più nuovo, cioè spesso la sveglia. Un senior poteva risvegliarsi col lavoro che aveva scritto lui. Ora li tiene tutti (AR-1507).
I minori non cambiano niente finché la sveglia vera è spenta: sono casi al bordo, scritti per il lotto dopo.

## Cosa devi fare
Niente.

## Cosa non ho verificato
Il revisore non ha guardato il flusso 28c, `sveglie.json`, `caccia-server.ts` e `store.ts` (a parte l'ordine dei compiti).
Non ha misurato quanti compiti si accavallano davvero in un'ora e mezza, né quanti cambi entrano nel sito in 48 ore.

---

## Dettagli tecnici

### Lente robustezza-errori (github.ts, caccia.ts, sveglia.ts): trovati 4
1. `caccia.ts` `compitiInCorsoA`: `fuori.slice(-5)` su compiti in ordine `created_at desc` scarta la sveglia con 6 compiti nella finestra. **Grave**, prova che gira. → AR-1507, riparato.
2. `sveglia.ts` ~380: il controllo `durante` viene prima del ramo della promessa: un lavoro scritto in sveglia e poi preso con una data non sveglia mai alla scadenza. Minore. → AR-1509.
3. `sveglia.ts` ~896: una sveglia del sito finita in «errore» (non «non partita») sposta comunque l'istante `da`: i cambi che portava non si annunciano più. Minore, prova che gira. → AR-1508.
4. `github.ts` ~179: `per_page=50` senza pagine; oltre 50 cambi in 48 ore i più vecchi si perdono. Minore. → AR-1508.

### Lente rischio-sicurezza-se (notizia.mjs, sveglie-senior.mjs): trovati 5
1. `sospendi` salva le risposte di senior fuori dal piano e quelle vuote; poi `chiudi` rifiuta («non era nel piano») e una risposta vuota del padrone lo fa contare come arrivato. Minore, prova che gira. → AR-1510.
2. Con `--lavori` il piano salva il percorso intero del file della macchina; `sospendi` lo porta nel vault e la sessione dopo non lo trova. Minore, prova che gira. → AR-1511.
3. `piano --evento` guarda solo i giri chiusi, non quelli in sospeso: lo stesso lavoro tornato dopo 24 ore risveglia tutti. Minore (costo), prova che gira. → AR-1512.
4. Le righe scritte nella ripresa di un giro sospeso non contano come «durante una sveglia» e possono aprire un giro nuovo alla sveglia dopo. Minore, frenato dal tetto. → AR-1512.
5. `--parole "<…>"` è l'unico testo dai dati che finisce ancora in una riga di shell; i file `/tmp/*-N.json` a nome fisso possono incrociarsi fra due sessioni. Minore, non provato. → AR-1513.

A posto: nessun segreto esposto; i nomi dei file in sospeso nascono da un'impronta controllata (`^[0-9a-f]{10}$`); `GITHUB_REPO` punta al sito e la memoria usa `OBSIDIAN_*`, quindi nessun anello sulle unioni di ad-mycity.

### Lente coerenza-azioni (route.ts): trovati 1
1. `route.ts` ~102 e ~118: GitHub non collegato, in errore o lento danno lo stesso `null`, senza avviso: un sensore spento sembra un giorno senza cambi. Minore. → AR-1508.

A posto: il segreto si controlla per primo; il segnale del sito ha una chiave al giorno, ferma per 24 ore.
