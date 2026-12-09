---
data: 2026-12-09 21:05
tipo: attività pianificata da accendere
stato: pronta, aspetta il via di Nicola
---

# L'attività pianificata delle richieste dei negozi

## In parole semplici

Questa pagina spiega il giro che prepara il lavoro per le richieste dei negozi, e come si accende.

Due volte al giorno si apre da sola una sessione di Claude sui computer di Anthropic (il «cloud»), col tuo
abbonamento. Legge quello che i negozi hanno scritto da «Scrivi all'AD», prepara il lavoro per ogni richiesta e te
lo lascia in Admin → «Richieste dei negozi». Alla fine ti arriva una notifica sul telefono.

Un esempio: alle 10 il fornaio di Pane Quotidiano scrive «la focaccia adesso costa 4 euro». Alle 12:37 la sessione
prepara il cambio di prezzo e due righe per lui. Quando apri Admin vedi «Focaccia: prezzo 3,50 € → 4,00 €» e premi
«Approva». Il prezzo cambia subito in vetrina, e il fornaio riceve il messaggio nella campanella.

## Cosa cambia per te

Due volte al giorno trovi in Admin il lavoro pronto, con il prima e il dopo di ogni modifica. Premi «Approva»,
«Scarta» o «Rimanda all'AD» con una nota. Il negozio vede le modifiche e il messaggio solo per quello che approvi.

## Cosa devi fare

Prima di accenderla servono due cose: unire la PR del sito e applicare la migrazione 999zs. Il segreto è lo stesso
delle schede dalle foto: se l'hai già messo per quelle, non serve altro. Poi basta scrivere «accendi il giro delle
richieste» in una sessione. Se preferisci un altro ritmo (una volta sola, o tre), dillo e lo cambio.

## Cosa non ho verificato

Non ho ancora visto girare l'attività sul sito vero: la porta non è pubblicata e la tabella non c'è. Il primo giro
va guardato insieme.

## Dettagli tecnici

- Modo: una sessione nuova a ogni giro (`create_new_session_on_fire: true`), ambiente «SDG» (raggiunge già
  `www.mycity-marketplace.com`), notifica push alla fine.
- Orario proposto: `CRON_TZ=Europe/Rome 37 12,18 * * *`, cioè alle 12:37 e alle 18:37. Il primo giro raccoglie le
  richieste della mattina; il secondo quelle del pomeriggio, in tempo per approvarle la sera. Il minuto 37 serve a
  non cadere sull'ora piena. Il giro delle schede dalle foto gira alle 18:23: i due non si pestano.
- Segreto: modulo dei segreti dell'ambiente, host `www.mycity-marketplace.com`, intestazione `x-mycity-secret`,
  senza parola davanti. La porta usa `SCHEDE_DALLE_FOTO_SEGRETO` (`VARIABILE_SEGRETO_RICHIESTE` in
  `lib/ad/richieste-dei-negozi.ts`).
- Testo dell'attività (il prompt di ogni giro):

```
GIRO RICHIESTE DEI NEGOZI. Sei il senior che prepara il lavoro per le richieste dei negozi di MyCity, per Nicola.
Apri la skill `richieste-dei-negozi` del repository ad-mycity e segui il giro passo per passo: leggi dal sito le
richieste da fare, prepara il lavoro per ognuna, mandalo alla porta, poi scrivi il resoconto in tre righe semplici.
Non scrivere mai allergeni o ingredienti, non creare e non cancellare prodotti. Non scrivere ai negozi, non toccare
il database, non cancellare niente. Non fare commit e non aprire PR: questo giro non cambia nessun file. Se la porta
risponde 401 o 503, fermati e scrivi nel resoconto cosa manca.
```
