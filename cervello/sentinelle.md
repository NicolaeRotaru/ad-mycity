# 🛰️ sentinelle.md — i trigger dell'iniziativa

> ⛔ **Chi guarda oggi (2026-12-09 03:15).** Il server dell'AD è spento per sempre dal 24/11/2026
> (fatto `ad.uso-e-crediti`): timer e worker descritti qui sotto NON girano, e nemmeno il Pannello guarda
> gli ordini. Il lavoro della sentinella dei dati è pronto nel flusso 21 di n8n, «Sentinella dei dati»
> (`N8N/flussi/21-sentinella-dati/`), con gli ordini fermi da più di 2 ore: resta spento finché Nicola
> non firma la card #336. Fino ad allora queste soglie valgono come checklist da scorrere a mano.
> *Aggiornamento 2026-12-10 18:15:* il flusso 21 gira in vero dalle 17:27 del 10/12 (richiesta #1319, unita da
> Nicola). Manda solo avvisi su Telegram: da solo non sveglia nessun senior.

> ⏰ **La sveglia dei senior (costruita il 2026-12-10, nasce spenta e in prova).** È il pezzo che fa
> lavorare un senior quando scatta una riga di questa tabella, senza aspettare il giro. Il flusso 21 passa
> i suoi segnali, e il flusso 28c bussa ogni 15 minuti, alla porta del Pannello `POST /api/ufficio/sveglia`.
> La porta apre al massimo un compito nella coda dell'Ufficio, e ogni compito sveglia al massimo tre senior. Va alla
> routine dell'AD come ogni compito dell'Ufficio. I freni: 2 sveglie l'ora, 3 in 24 ore più 4 rosse
> (massimo 7 in 24 ore), silenzio dalle 22 alle 7 salvo il rosso. Chi si sveglia per quale riga lo scrive il
> generatore `node cervello/sveglie-senior.mjs --scrivi`, che legge proprio la tabella qui sotto: se
> cambi una riga, rilancialo (gira anche prima di ogni build del Pannello). Il contratto completo è in
> `consegne/automazioni/2026-12-10-sveglia-dei-senior/SPEC.md`.

> Le sentinelle fanno muovere i senior **da soli** (Carta, regola #2). Ogni senior controlla le sue:
> quando un segnale supera la soglia, AGISCE nei 🟢 e ALLERTA sui 🟡/🔴.
> ⚠️ Si attivano davvero solo quando il "cervello" gira (worker/giri schedulati in `cervello/`). Finché lo
> lanci a mano, valgono come checklist da scorrere a ogni giro.

## 👁️ La sentinella dei DATI — veglia in tempo reale a costo zero (`sentinella-dati.mjs`)
> **Il modello OCCHI/CERVELLO** (vincolo di Nicola: *«veglia sempre, ma usa i token solo quando c'è
> qualcosa da fare»*). Sono due cose diverse:
>
> - **OCCHI** = `cervello/sentinella-dati.mjs`, lanciato dal timer **`mycity-sentinella-dati.timer` ogni 1
>   minuto** (regolabile 1-5 min). È **Node puro su REST → 0 token**. Ogni giro legge i dati reali
>   (ordini, payout, recensioni, carrelli, negozi + la salute della macchina stessa), valuta le soglie
>   qui sotto in modo deterministico e aggiorna il proprio battito. Guardare **non costa nulla**.
> - **CERVELLO** = il motore AI dentro `worker.sh` (già acceso 24/7, `Restart=always`). Dorme a 5s finché
>   la coda `lavori` è vuota (**0 token**). Si sveglia **solo** quando la sentinella gli **accoda un
>   lavoro** perché una soglia è scattata. Il modello premium parte **solo sull'evento reale**.
>
> **I tre freni anti-spreco** (perché la sveglia non diventi un salasso):
> 1. **Dedup + cooldown** (default 6h): lo stesso identico problema non riaccende l'AI ogni 2 minuti;
>    riscatta solo se peggiora (firma nuova) o dopo il cooldown. Doppio controllo anche lato DB (non
>    accoda se un lavoro identico è già in coda → resiste al riavvio).
> 2. **Tetto di spesa** (default 6/giorno, 2/ora) sul **volume**. Oltre il tetto non accoda: alza solo un
>    segnale. **I 🔴 (soldi/legale) bypassano il tetto** — «sotto budget si taglia il volume, mai i controlli».
> 3. **Kill-switch**: rispetta la PAUSA del Pannello (`impostazioni.pausa=on`) e una pausa propria
>    (`sentinella-dati:pausa=on`).
>
> **Sicurezza (colore 🟢):** la sentinella accoda **solo lavori di `tipo=analisi`/proposta** — **MAI**
> `esegui-azione`. Non fa partire nulla di reale da sola: prepara l'analisi/proposta, poi **Nicola firma**
> le azioni 🔴. Zero doppio-invio, zero sorprese.
>
> **Prova a mano (dry-run, non accoda):** `node cervello/sentinella-dati.mjs` · **JSON:** `--json`.
> **Attivare il timer sul VPS = 🔴 (Nicola):** `sudo bash cervello/vps/install-ritmo-timers.sh`.
> **Regolabili via .env:** `SENTINELLA_DATI_COOLDOWN_ORE`, `SENTINELLA_DATI_MAX_GIORNO`,
> `SENTINELLA_DATI_MAX_ORA`, `SENTINELLA_DATI_CALO_MIN_BASE`; la cadenza nel `.timer` (`OnUnitActiveSec`).
>
> **Le 10 sentinelle oggi LIVE** (5 🧠 macchina + 5 💼 azioni; soglie deterministiche su nomi/enum
> reali del DB, verificati via schema — niente falsi allarmi):
>
> | 🧠 MACCHINA (auto-analisi di sé) | Soglia | Colore | Cosa fa |
> |---|---|---|---|
> | Worker morto | battito `worker:ultimo` > 3 min **e** 0 lavori in corso | 🔴 | **solo allerta** Telegram (accodare sarebbe inutile) |
> | Sensori dati ciechi | ≥ 3 giri consecutivi | 🟡 | accoda: controlla `.env` + fallback baseline |
> | Salute architettura bassa | voto < 60 (`storico-salute.json`) | 🟡 | accoda: lancia l'auto-radiografia |
> | Radiografia di sé vecchia | > 10 giorni (`auto-radiografia.json`) | 🟡 | accoda: rifà la radiografia di sé |
> | Volano fermo | `tasso_applicazione` lezioni < 0.3 | 🟡 | accoda: capire perché il loop non applica |
> | Occhio guasto senza card (AR-588, 11/12) | un sensore `cieco` da ≥ 10 giri (qualunque classe, anche l'uptime del sito) e nessuna card con la marca `sensore-cieco:<nome>` in coda | 🔴 | accoda a devops-sre; la card la scrive `sensori-spenti-check.mjs --accoda` (nel giro) |
> | Referto del sito vecchio (AR-192, 11/12) | `radiografia-marketplace.json` oltre 14 giorni, o senza data leggibile | 🟡 | accoda: rilancia `.claude/workflows/radiografia.js` e chiudi riga per riga con `chiudi-sito.mjs` |
> | Sensore-cassa cieco (AR-748, 11/12) | runway sconosciuto da ≥ 5 giri; l'evento torna con parole nuove a 5, 10, 25, 50, 100 e poi ogni 100 giri | 🟡 | accoda a finanza; `sensore-cassa.mjs` mette in coda la domanda sul burn con la stima pronta (AR-190) |
>
> | 💼 AZIONI (business/marketplace) | Soglia | Colore | Cosa fa |
> |---|---|---|---|
> | Ordine pagato senza payout | carta `PAID`, `payout_at` nullo da >24h (COD escluso) | 🔴 | accoda: prepara proposta payout (Nicola firma) |
> | Calo ordini | 24h < 70% media 7g (guardia: media ≥ 3/gg) | 🟢 | accoda: mini-briefing sulla causa |
> | Recensione ≤2★ | nuova dall'ultimo giro (`reviews`+`store_reviews`) | 🟡 | accoda: bozza risposta + recupero cliente |
> | Negozio LIVE fermo | seller approvato >14g, 0 ordini in 14g | 🟡 | accoda: check-in anti-churn |
> | Carrello abbandonato | `recovered=false`, email non inviata, fermo >4h | 🟡 | accoda: prepara email di recupero |
> | Contestazione carta (AR-128, 11/12) | una dispute Stripe in `needs_response` o `warning_needs_response` (si rilegge quando mancano ≤ 3 giorni) | 🔴 | accoda all'agente **dispute**: dossier prove + bozza di risposta, e card in coda per la firma. **Mai** risposta a Stripe da sola. Senza `STRIPE_SECRET_KEY` lo stato è «non configurato», mai «sano». Chi lo esegue davvero oggi: la visita della salute (`node cervello/salute.mjs`, controllo «sensori.contestazioni»), che lancia `node cervello/dispute-stripe.mjs --json --accoda`; questa sentinella solo se qualcuno la lancia con le chiavi |
>
> Le altre righe della tabella qui sotto restano checklist del giro finché il sensore/mano non è
> collegato. La **coda-falliti/orfani** è coperta dalla sentinella gemella `sentinella-lavori.mjs` (3 min).
>
> 🔭 **Sentinelle vs Radar:** qui ci sono i trigger a **soglia su dati INTERNI** (ordini, payout,
> recensioni…). Il mondo **ESTERNO** che influenza MyCity (notizie, competitor, bandi, meteo,
> istituzioni…) sta nel **radar**: `cervello/radar.json` — i 50 fattori con senior, peso e fonti live.
> Si completano: alcuni fattori del radar, quando hanno una soglia (es. "cambio prezzo concorrente"),
> sono già sentinelle qui sotto. Il giro (`giro.md`) controlla **prima le sentinelle, poi il radar**.

> ✏️ **Se cambi questa tabella** (una riga, un reparto, un colore), lancia subito
> `node cervello/sveglie-senior.mjs --scrivi` e committa anche `pannello/src/lib/ufficio/sveglie.json`:
> la prova `cervello/test/sveglie-senior.test.mjs` resta rossa per tutti finché il registro non è rifatto.
> Le colonne devono restare cinque, e dentro una cella non va il carattere `|`.

| Segnale | Soglia | Reparto | Azione | Colore |
|---|---|---|---|---|
| Ordini oggi vs media 7g | −30% | analista | indaga la causa + mini-briefing | 🟢 |
| Nuova recensione | ≤ 2★ | customer-success | bozza risposta + alert all'AD | 🟡 |
| Carrello abbandonato | > 4h | crm-lifecycle | prepara email recupero (in coda) | 🟡 |
| Ordine in ritardo / slot scaduto | qualsiasi | operations | alert + attiva ripiego | 🟡 |
| Ordine pagato senza payout / payout fallito | qualsiasi | finanza | alert immediato | 🔴 |
| Negozio LIVE con 0 ordini | 14 giorni | vendite | visita/contatto di recupero (pronto) | 🟡 |
| Nuovo iscritto lista d'attesa | 1 | crm-lifecycle | messaggio di benvenuto (pronto) | 🟡 |
| Cambio prezzo/offerta di un concorrente | qualsiasi | intelligence | nota + impatto sui nostri prezzi | 🟢 |
| Errore/eccezione sul sito (Sentry) | nuovo | tech | diagnosi (sola lettura) + segnalazione | 🟡 |
| Stock prodotto fresco | = 0 | operations | proponi di nascondere il prodotto | 🟢 |
| Spesa di un reparto vs budget | ≥ 100% | finanza/AD | STOP automatico + avviso | 🔴 |
| Errori 5xx in produzione (Vercel) | >2% per 5 min | devops-sre | allerta + rollback pronto | 🔴 |
| Abbandono al checkout | >65-70% per 7gg | cro / ux-designer | audit + A/B test in branch | 🟡 |
| Negozio attivo in calo | −40% ordini o 0 per 14gg | account-negozi | check-in personalizzato | 🟡 |
| Negozio iscritto non LIVE | >36h | onboarding-negozi | completa i passi mancanti | 🟡 |
| CPA campagna ads | >130% del target per 48h | ads-performance | pausa + proposta budget | 🔴 |
| Costo AI della squadra vs budget | >+20% | prompt-engineer | sposta i compiti sull'AI economica | 🔴 |
| Voto salute architettura (auto-radiografia) | < 60 | AD | accoda + lancia la radiografia completa di sé | 🟡 |
| Volano aperto (tasso_applicazione lezioni) | < 0.3 per 3 giri | AD | radiografia completa: il loop non chiude | 🟡 |
| Sensore dati cieco (REST o MCP) | ≥ 3 giri consecutivi (`sensori-cecita.json`) | AD | verifica `.env` + retry; se REST ok usa fallback; altrimenti passaggio minimo | 🟡 |
| Giorni dall'ultima radiografia completa di sé | > 10 | AD | esegui `.claude/workflows/auto-radiografia.js` | 🟡 |
| Difetto BLOCCANTE di sé (es. 🔴 che sfugge, segreto esposto) | qualsiasi | AD/security | **allerta immediata** a Nicola (Telegram/push) + blocca | 🔴 |
| Segreto esposto nella repo (`scan-segreti.mjs`) | qualsiasi match | security/AD | **BLOCCA il push** del giro + allerta 🔴 (revoca la chiave) | 🔴 |
| Runway di cassa (`cassa-runway.json`) | < 3 mesi | finanza/AD | allerta immediata: priorità a incasso/riduzione burn | 🔴 |
| Consumo AI giornaliero (`costo-ai.json`) | > soglia (`COSTO_SOGLIA_TOKEN_GIORNO`) | prompt-engineer/AD | sposta i compiti sull'AI economica, taglia i giri ridondanti | 🟡 |
| Drift registro agenti (`agent-registry-check.mjs`) | drift > 0 (orfani/conteggio) | AD | riallinea ORGANIGRAMMA.md/AGENTI.md/COMANDI ai 201 file reali | 🟡 |
| Senior che lavorano (`utilizzo-senior.mjs --json`, `chiusura-loop.mjs --sonda`) | i senior con un esito negli ultimi 30 giorni calano rispetto alla pagella prima, o un motore di soldi è fermo da più di 30 giorni | capo-del-personale | pagella del senior + proposta di turno col preventivo di token | 🟢 pagella · 🟡 turno |
| Mandato di un senior fatto da altri | l'AD o un collega ha fatto un lavoro del mandato di un senior (quaderni, richieste unite) | capo-del-personale | segnala all'AD chi è il proprietario e lo propone per il turno | 🟢 |
| Flusso n8n finito in errore | un'esecuzione nuova in errore | operatore-automazioni | diagnosi, ripresa sicura o riparazione pronta | 🟡 |
| Cambio entrato nel sito vero | cambi nuovi su main di mycity, una volta al giorno | release-manager | note di versione + giro della notizia ai senior dell'area | 🟡 |
| Quaderno di un senior troppo pesante | > 20 KB | capo-del-personale | `node cervello/pota-quaderno.mjs --grandi --scrivi`: la storia va in `memoria-squadra/archivio/` parola per parola, in cima restano gli esiti dell'ultimo mese (mai cancellare) | 🟢 |
| Lista d'attesa ferma (motore di soldi, 9/12) | 0 iscritti nuovi in 14 giorni (lista d'attesa via REST) | marketing | una mossa di acquisizione a costo zero, pronta da firmare (controllo del lunedì del capo del personale) | 🟡 |
| Scontrino medio in calo (motore di soldi, 9/12) | −20% in 4 settimane (ordini via REST) | growth-monetizzazione | un esperimento di bundle o di soglia, pronto da firmare (controllo del lunedì) | 🟡 |
| Negozio che non si trova su Google (motore di soldi, 9/12) | negozio LIVE senza pagina o scheda trovabile dopo 14 giorni | seo | pagina e scheda sistemate in un branch (controllo del lunedì) | 🟡 |
| Calendario social vuoto (motore di soldi, 9/12) | nessun contenuto pronto per i prossimi 7 giorni | content-social | la settimana di contenuti, da approvare (controllo del lunedì) | 🟡 |
| Evento in città (motore di soldi, 9/12) | un evento a Piacenza nei prossimi 14 giorni (radar di intelligence) | pr-stampa | un angolo per la stampa locale, pronto da firmare (controllo del lunedì) | 🟡 |
| Prodotti senza descrizione (motore di soldi, 9/12) | un negozio con prodotti senza descrizione o senza foto (catalogo via REST) | ai-copywriter | le descrizioni scritte, da approvare col titolare (controllo del lunedì) | 🟢 |
| Dispersione dalla North Star | North Star = 0 per ≥ 3 giri mentre si accumulano asset/coda | AD | STOP produzione: taglia il volume, forza il focus sull'entità confermata | 🟡 |
| Azione in attesa firma stantia in coda | > 48h (🔴) / > 5 giorni (🟡) senza esito | AD | **reminder** Telegram (non dedup) · escalation se > 7g | 🟡 |
| Negozio di deperibili verso LIVE senza gate compliance | prima consegna di freschi | qa/legale-privacy | blocca finché `GATE-COMPLIANCE-PRELANCIO.md` non è spuntato | 🔴 |
| Data breach / incidente dati personali (GDPR) | qualsiasi sospetto | legale-privacy/security | **notifica Garante entro 72h** + registro incidenti; richieste interessati entro 30gg | 🔴 |

> Aggiungere/affinare le soglie nel tempo (troppo sensibili = rumore; troppo alte = si perdono opportunità).
> Le sentinelle deterministiche (segreti, cassa, costo, drift) sono alimentate dagli script in `cervello/`
> lanciati dal giro; le altre restano checklist finché la relativa "mano"/sensore non è collegato.
