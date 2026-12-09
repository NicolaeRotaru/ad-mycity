---
tipo: consegna
data: 2026-12-09 03:10
reparto: AD, con builder-automazioni e live-ops
origine: radiografia del 9/12/2026 (ufficio, squadra, azioni)
---

# L'avviso degli ordini fermi, i due appuntamenti del Pannello e il fatto falso

> **In due righe.** Cinque ordini di Pane Quotidiano erano fermi da settimane e nessuno l'ha detto. L'avviso su Telegram è pronto nel flusso 21 di n8n e si accende con la tua firma.

## In parole semplici

Il 9/12 nel sito c'erano 5 ordini aperti di Pane Quotidiano, tutti in contanti. Nessuno era stato consegnato. Il più vecchio era «pronto» dal 13 novembre. Nessuno se n'era accorto, perché nessun programma guarda gli ordini da quando il server dell'AD è spento, cioè dal 24 novembre.

La strada più corta per un avviso c'era già: il flusso 21 di n8n, «Sentinella dei dati». È nato il 25/11, legge il database solo in lettura e manda i messaggi su Telegram, ma è sempre rimasto spento. Gli ho aggiunto la regola che mancava: **un ordine fermo da più di 2 ore fa partire un avviso**, con il negozio e da quanto tempo è fermo.

In memoria c'era scritto che «guardia e conto della sera girano nel Pannello». Era falso: l'ho corretto.

## Cosa cambia per te

Esempio. Una cliente ordina il pane alle 8:00 per la consegna delle 18:00, e il fornaio non conferma. Alle 10:15 al massimo ti arriva su Telegram: «1 ordine fermo da più di 2 ore: Pane Quotidiano, da confermare da 2 ore. Chiama il negozio».

L'avviso parte una volta sola, non ogni 15 minuti. Riparte quando l'elenco cambia, per esempio quando un altro ordine si ferma. Il primo giorno ti arriveranno subito i 5 ordini di oggi, il più vecchio fermo da 25 giorni.

Un ordine già confermato che aspetta la sua fascia oraria non suona: è normale che aspetti. Suona solo quando la fascia è finita e l'ordine non si è mosso.

## Cosa devi fare

- **Unisci le due richieste di unione.** La prima è nel repository dei flussi e porta la regola con le sue prove. La seconda è quella dell'AD e porta la memoria.
- **Scrivi «ok 336».** Accendo il flusso 21 con gli avvisi veri.
- **Scegli cosa fare dei due appuntamenti del Pannello**, card #335. Io consiglio di spegnerli. Ogni mattina mettono in coda 1 giro e circa 5 compiti che nessuno esegue.
- **Conferma l'orario di silenzio.** Di notte, dalle 22 alle 7, la sentinella non scrive. Alle 7 manda un messaggio solo con quello che è successo nella notte. Se vuoi altri orari, dimmeli.

## Cosa non ho verificato

- **Un collaudatore indipendente ha provato a romperla.** Ha trovato 1 difetto grave e 6 minori. Il grave era l'allarme rosso di notte per ogni ordine arrivato dopo le 22: l'ho corretto col silenzio. Ho corretto anche 5 minori, ognuno con la sua prova. Le correzioni non sono passate da un secondo collaudo, solo dalle prove.
- **Restano due rumori piccoli.** Lo stesso ordine può comparire sia come «in ritardo» sia come «fermo». E quando un ordine riparte arriva un messaggio con l'elenco aggiornato.
- **Il flusso vero su n8n non l'ho fatto girare.** Il 21 non è aperto agli strumenti di questa sessione. La regola l'ho provata col codice vero del flusso, su copie degli ordini, mai sul database. Il primo giro vero lo vediamo quando lo accendi.
- **La chiave del database in n8n funziona:** il 25/11 ha letto i 5 ordini. Non so se è ancora valida oggi.
- **Il report delle 20:07 non crea niente dal 5 agosto.** Non so perché: potrebbe essere il cancello d'ingresso della rotta o il cron stesso. Non cambia la proposta: si spegne comunque.
- **Il pulsante di Vercel per spegnere i cron non l'ho visto.** Lo ricordo nelle impostazioni del progetto. Se non c'è, si tolgono due righe da `pannello/vercel.json` e si ripubblica il Pannello.

---

## I numeri veri, letti in sola lettura il 9/12 tra le 02:00 e le 02:20

| Ordine | Negozio | Stato | Fermo dal | Fascia promessa |
|---|---|---|---|---|
| #0d5c8c5c | Pane Quotidiano | pronto, da ritirare | 13/11 | «Oggi · 16:30–18:00» |
| #c04fc6cc | Pane Quotidiano | da confermare | 16/11 | «Oggi · 11:00–13:00» |
| #a7a4dab6 | Pane Quotidiano | pronto, da ritirare | 23/11 | «Oggi · 9:00–11:00» |
| #210f7d33 | Pane Quotidiano | da confermare | 23/11 | «Domani · 11:00–13:00» |
| #0c967187 | Pane Quotidiano | da confermare | 1/12 | «Oggi · 18:00–19:30» |

C'è anche un sesto ordine, annullato il 3/7: la regola non lo conta. Tutti e 6 sono in contanti, nessuno pagato.

**La coda dei lavori che nessuno esegue** (database della memoria, tabella `lavori`, dal 24/11):
- Ogni mattina il battito mette in coda 1 giro e circa 5 compiti. Nessuno li prende.
- Dal 24/11 sono stati annullati a mano 14 giri e 67 compiti. Restano in attesa 1 giro dell'8/12 e 15 compiti del 7 e dell'8/12.
- Il report delle 20:07 (19:07 UTC) non crea lavori dal 5/8/2026. L'ultimo report fatto è di quel giorno.
- L'autopilota è spento dal 29/6. Il battito quindi scrive solo la sua ora, e la scheda «Cuore» del Pannello sembra viva.
- Il worker non si fa vedere dal 7/10/2026.

## La proposta per i due appuntamenti del Pannello (card #335)

| Strada | Cosa succede | Il mio parere |
|---|---|---|
| **A · Spegnerli** | Su Vercel, progetto del Pannello, si disattivano i due cron. Il pulsante «Aggiorna ora» resta. Nessun dato si cancella. I 16 lavori in attesa si segnano «annullato», come gli altri 81. | **Consigliata.** La scheda «Cuore» si ferma e dice la verità. |
| **B · Farli puntare a un programma che gira** | Il giro del mattino passa da n8n all'AD sul piano Max, come i compiti dell'Ufficio. | Costa quota del piano Max ogni giorno, per un giro che oggi nessuno legge. |
| **C · Al posto del report** | Si accende il flusso 25 di n8n, «Numeri del mattino e della sera»: numeri fatti dal programma, testo dell'AD solo se risponde. | Da valutare dopo il 21. Non l'ho guardato a fondo. |

Il battito accoda lavori solo quando c'è la memoria; toglierlo non tocca la chat, l'Ufficio né le azioni.

---

## Dettagli tecnici

- **Flusso:** `N8N/flussi/21-sentinella-dati/` (n8n `TAaW258Swe9Df02q`, spento, MODALITA «prova», non disponibile all'MCP). Ramo `claude/kind-dirac-hq0bcc`, commit `fdfa27b` e `dfc98c9`.
- **Regola:** `codice/valuta-sentinelle.js`, blocco «gli ordini fermi». Fermo = ultimo passo (max di `created_at`, `accepted_at`, `ready_at`, `picked_up_at`) più vecchio di `ORE_ORDINE_FERMO` (2) ore, e in più `delivery_status = NEW`, oppure fascia finita, oppure fascia illeggibile. Sentinella `ordini-fermi`, 🔴, firma = elenco degli `id`. `SILENZIO` «22-7» nel Config: di notte non manda e non tocca la memoria. Sostituisce la vecchia «fascia illeggibile e creato da più di 2 ore». La lettura degli ordini chiede in più `accepted_at,ready_at,picked_up_at` (nessun dato del cliente).
- **Prove:** `node --test flussi/test/21-sentinella-dati.test.mjs` → 29 su 29. Rimisurate il 2026-12-09 03:15 con le prove finali: 13 su 29 rosse sul codice di prima della regola (`f64cdec`), 8 su 29 rosse sul primo commit, prima delle correzioni del collaudo (`fdfa27b`). Mutanti: togliere «da confermare è sempre fermo» → 5 rosse; firma solo numero → 1 rossa; togliere il rimedio al taglio → 1 rossa. Suite intera `node --test "flussi/test/*.test.mjs"` → 424 passate, 0 fallite, 2 saltate su 426.
- **Collaudo** (agente `qa`, 9/12 ~03:20): grave `SILENZIO` mancante → corretto; minori corretti: firma con lo stato, durata di «affidato», date nulle e future, carta non pagata, taglio dell'entità HTML. Non corretti: doppio segnale ritardo+fermo; messaggio quando un ordine riparte; `quando(null)` = 1970 nelle altre sentinelle (vecchio, fuori da questa regola); stati in minuscolo (il vincolo del database su `delivery_status` accetta solo maiuscole).
- **Accensione (dopo «ok 336» e il merge):** `N8N_API_KEY=… node flussi/21-sentinella-dati/costruisci.mjs --manda --vero`, poi accendere il flusso in n8n. La chiave n8n la mette il proxy della sessione.
- **Cron:** `pannello/vercel.json` → `/api/heartbeat` `0 9 * * *` (UTC, cioè le 10:00 d'inverno a Piacenza) e `/api/report?genera=giornaliero` `7 19 * * *`. Rotte: `pannello/src/app/api/heartbeat/route.ts`, `pannello/src/app/api/report/route.ts`.
- **Fatto corretto:** `ad.uso-e-crediti`, caccia «Guardia e conto della sera girano nel Pannello», esenzioni `consegne/radiografia/` e `consegne/audit/` (storia). `node cervello/coerenza-fatti.mjs` → exit 0.
- **Referto del 9/12:** `consegne/audit/2026-12-09-radiografia-ufficio-squadra-azioni.md` non è su `main` né sui rami che ho cercato: ho lavorato coi fatti del messaggio di Nicola e coi dati letti qui.
