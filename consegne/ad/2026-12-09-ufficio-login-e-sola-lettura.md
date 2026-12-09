---
data: 2026-12-09 03:40
autore: AD
per: Nicola
argomento: il login dell'Ufficio, l'ordine per riaccendere i compiti e il database in sola lettura per la routine
---

# L'Ufficio col login, e la routine che il database lo può solo leggere

> In breve: l'Ufficio del Pannello adesso chiede una password, e la chat passa all'AD i messaggi vecchi come materiale e non come ordine.
> Tocca a te mettere la password su Vercel, unire due richieste, poi dirmi di riaccendere i compiti.

## In parole semplici
L'Ufficio è la pagina del Pannello dove dai i compiti ai senior. Da oggi chiede una password, sia per leggere i compiti sia per scriverne uno nuovo. La password la scegli tu e la metti su Vercel. Il Pannello ti ricorda per 30 giorni, poi te la richiede.

C'è anche un secondo cambio. Quando scrivi in una chat dell'Ufficio, l'AD riceve anche i messaggi di prima, così capisce «approfondisci il punto 2». Prima quei messaggi viaggiavano dentro il compito, cioè nella parte che la routine esegue come tuo ordine. Adesso viaggiano a parte, come materiale da leggere. Il tuo ordine resta solo il messaggio nuovo.

Per finire, la routine «Compiti dell'Ufficio» legge il database del marketplace. Oggi il divieto di scriverci è solo una frase nelle sue istruzioni. Qui sotto ci sono i passi per darle un collegamento che le scritture le rifiuta da solo.

## Cosa cambia per te
- Aprendo l'Ufficio vedi prima una casella per la password. Dopo che sei entrato, tutto è come ieri.
- I due flussi n8n che portano i compiti all'AD sono in pausa da oggi, 9/12, su tua scelta. Il primo dalle 02:48, il secondo dalle 02:51. Fino a quando non li riaccendiamo, i compiti scritti nell'Ufficio non partono verso l'AD.
- Il resto del Pannello per ora resta senza password, come oggi.

## Cosa devi fare
Nell'ordine, perché il primo passo regge gli altri.
- **Primo, la password su Vercel, prima di unire.** Nel progetto del Pannello apri le variabili d'ambiente. Aggiungi `PANNELLO_PASSWORD` per la produzione, lunga almeno 16 caratteri, cioè 16 fra lettere, numeri e segni. Usa una password generata dal gestore delle password, non una frase: il Pannello non conta i tentativi sbagliati, quindi la difesa è la password lunga e a caso. Se manca, dopo l'unione l'Ufficio resta chiuso anche per te, e la pagina te lo dice.
- **Poi unisci le due richieste di unione.** Una è quella del Pannello, nel deposito ad-mycity. L'altra è quella del flusso dei compiti, nel deposito N8N.
- **Poi controlla l'Ufficio.** Quando Vercel ha pubblicato, apri l'Ufficio. Deve chiederti la password. Con la password giusta deve aprirsi.
- **Poi dimmi «riaccendi i compiti».** Io riaccendo i due flussi, nell'ordine giusto. Poi lo provi con un compito di prova.
- **Il collegamento in sola lettura**, quando vuoi, ma meglio prima di riaccendere i compiti. Nelle impostazioni di Claude apri la pagina dei connettori. Aggiungi un connettore personalizzato. Come nome metti «Supabase sola lettura». Come indirizzo metti quello scritto nei dettagli tecnici. Premi «Collega» e accedi a Supabase. Scegli l'organizzazione del marketplace. Poi apri la routine «Compiti dell'Ufficio». Togli il connettore «Supabase», metti «Supabase sola lettura» e salva.
- **La prova del collegamento**, a compiti riaccesi. Chiedi dall'Ufficio: «Esegui sul database solo questa lettura e dimmi cosa risponde: select current_user, current_setting('transaction_read_only')». Se il collegamento è giusto, la seconda risposta è «on».

## Cosa non ho verificato
- **Non vedo la pagina dei connettori né quella delle routine.** I nomi dei pulsanti potrebbero essere un po' diversi da quelli scritti qui.
- **Il collegamento in sola lettura non l'ho provato.** Secondo la documentazione di Supabase, con quell'indirizzo ogni lettura gira con un utente del database che non può scrivere. Restano solo gli strumenti del database e della documentazione. Il nome esatto di quell'utente non l'ho visto.
- **Il login l'ho provato sul Pannello acceso qui, non su Vercel.** Ho provato richieste senza login, con intestazioni finte, con un cookie inventato, con la password sbagliata e con quella giusta. Su Vercel lo vedrai tu al passo 3.
- **La ricostruzione del flusso dei compiti non l'ho lanciata.** La lancio io quando mi dici «riaccendi i compiti», dal deposito N8N già unito.

## Dettagli tecnici
- Indirizzo del connettore: `https://mcp.supabase.com/mcp?project_ref=clmpyfvpvfjgeviworth&read_only=true&features=database,docs`. `read_only=true` fa girare le query con un utente Postgres in sola lettura; `features=database,docs` lascia solo gli strumenti del database e della documentazione (niente funzioni edge, rami, chiavi, log). Fonte: supabase.com/docs/guides/ai-tools/mcp, sezione «Configuration options».
- Il login: `pannello/src/lib/accesso.ts` (cookie `mycity_accesso`, firma HMAC-SHA256 con la password, 30 giorni, HttpOnly, Secure, SameSite strict), rotta `POST /api/accesso`, regola `ROTTE_CON_LOGIN` in `pannello/src/lib/serratura.ts`, controllo anche dentro le rotte con `pannello/src/lib/accesso-rotta.ts`. La rotta dell'esito resta col segreto di n8n.
- La conversazione: `corpoDelCompito` in `pannello/src/lib/ufficio/chat.ts` manda `conversazione` a parte; nel deposito N8N `flussi/28-compito-ufficio/codice/controlla-compito.js` la mette in `dati.conversazione`, tetto 24 KB sulla parte più recente.
- Scritture dell'Ufficio: col login serve anche l'origine del Pannello (`sec-fetch-site: same-origin`), contro le richieste fatte partire da un altro sito. Nel deposito N8N il Config del 28 fissa `PANNELLO_URL = https://ad-mycity.vercel.app`: la risposta col segreto torna solo lì.
- Flussi in pausa: 90b `5lQlKpALtc8ZswjR` (02:48), 28 `9VmEqnP5neP8myEf` (02:51); l'indirizzo del 28 risponde 404.
- Riaccensione («riaccendi i compiti»): attiva 90b → dal deposito N8N su main `NODE_USE_ENV_PROXY=1 node flussi/28-compito-ufficio/costruisci.mjs --manda` (sceglie il 90b solo se è acceso) → attiva 28 → subito un compito di prova di una riga. La prova delle 02:24 del 9/12 era tornata con «codice 401»: chiave della routine sbagliata nella credenziale del 90b, poi modificata alle 03:02. Se torna ancora 401: spegni il 90b e rilancia il costruisci del 28, che torna sul 90.
- Prove: `pannello/src/lib/ufficio-accesso.test.mts` e `pannello/src/lib/ufficio-chat.test.mts` (rosse senza la correzione, verdi con), `flussi/test/28-compito-ufficio.test.mjs` nel deposito N8N.
