---
data: 2026-12-09 04:10
tipo: attività pianificata da accendere
stato: accesa il 2026-12-09 23:55 (trig_01Sgp6Snc5KQ1bmp7QoMsLww)
---

# L'attività pianificata delle schede dalle foto

## In parole semplici

Questa pagina spiega il giro giornaliero che scrive le schede dei prodotti dalle foto dei negozi, e come si accende.

Ogni giorno alle 18:23 si apre da sola una sessione di Claude sui computer di Anthropic (il «cloud»), col tuo
abbonamento. Legge le foto che i negozi hanno mandato da «Manda le foto», scrive una proposta di scheda per ogni
prodotto e te la lascia in Admin → «Schede dalle foto». Alla fine ti arriva una notifica sul telefono.

Un esempio: alle 11 il fornaio di Pane Quotidiano fotografa una torta e scrive «Torta di mele, 3,50». Alle 18:23
la sessione guarda le foto e propone «Torta di mele della casa», due righe di descrizione e la categoria Dolci.
La sera tu apri Admin, leggi e premi «Approva». Il fornaio riceve l'avviso, aggiunge gli allergeni e la pubblica.

## Cosa cambia per te

Una volta al giorno trovi le schede pronte in Admin. Le leggi, premi «Approva» o «Scarta». Il negozio riceve
l'avviso solo per quelle che approvi.

## Cosa devi fare

Prima di accenderla servono tre cose, in quest'ordine: unire la PR del sito, applicare la migrazione 999zr,
mettere lo stesso segreto su Vercel e nel modulo dei segreti dell'ambiente cloud. Poi basta scrivere «accendi
il giro delle schede» in una sessione.

## Cosa non ho verificato

Non ho ancora visto girare l'attività sul sito vero: la porta del sito non è pubblicata e il segreto non c'è.
Il primo giro va guardato insieme.

## Dettagli tecnici

- Modo: una sessione nuova a ogni giro (`create_new_session_on_fire: true`), ambiente «SDG» (raggiunge già
  `www.mycity-marketplace.com` e l'archivio delle foto su Supabase), notifica push alla fine.
- Orario: `CRON_TZ=Europe/Rome 23 18 * * *`, cioè ogni giorno alle 18:23, quando i negozi hanno chiuso le
  foto del giorno e Nicola fa in tempo ad approvarle la sera (minuto 23 per non cadere sull'ora piena).
- Segreto: modulo dei segreti dell'ambiente, host `www.mycity-marketplace.com`, intestazione `x-mycity-secret`,
  senza parola davanti. La porta lo accetta solo per sé (`ancheInglese: true` in `lib/api/porta-col-segreto.ts`).
- Testo dell'attività (il prompt di ogni giro):

```
GIRO SCHEDE DALLE FOTO. Sei il senior che scrive le schede prodotto dalle foto dei negozi di MyCity, per Nicola.
Apri la skill `schede-dalle-foto` del repository ad-mycity e segui il giro passo per passo: leggi dal sito le
schede da scrivere, guarda le foto, manda una proposta per prodotto, poi scrivi il resoconto in tre righe semplici.
Non scrivere mai prezzo, stato, allergeni o ingredienti. Non scrivere ai negozi, non toccare il database, non
cancellare niente. Non fare commit e non aprire PR: questo giro non cambia nessun file. Se la porta risponde 401 o
503, fermati e scrivi nel resoconto cosa manca.
```
