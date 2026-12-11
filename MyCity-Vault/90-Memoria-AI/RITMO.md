---
tipo: ritmo
fonte: AD digitale
nota: "Il battito quotidiano. L'AD aggiunge in fondo un blocco per ogni cadenza. Metti SEMPRE data E ora. Formato: '## Piano del mattino · AAAA-MM-GG HH:MM' o '## Report della sera · AAAA-MM-GG HH:MM', poi righe '- ...'. Il pannello mostra l'ultimo di ciascuno."
---

# 🕗 Ritmo del giorno

> 📦 **Le voci più vecchie stanno in `MyCity-Vault/90-Memoria-AI/Storico/`**, l'ultima volta in `Storico/RITMO-2026-12.md`: spostate, non cancellate, da `node cervello/peso-contesto.mjs --ruota`. <!-- ruotato da peso-contesto -->

## Piano del mattino · 2026-07-23 16:24

**In una riga:** le due grane di stamattina (token GitHub e giri che si rilanciavano da soli) si sono risolte da sole; oggi la vera priorità è il bando PI26, che scade tra 7 giorni.

**Le 3 cose di oggi**
1. Invia la domanda **PI26** (Camera di Commercio) — fino a 10.000€ a fondo perduto, sportello a esaurimento posti, scade il 30 luglio.
2. Pubblica il carosello del catalogo di Pane Quotidiano — è pronto, meglio tra le 17 e le 19 di oggi.
3. Fai l'ordine di prova su Pane Quotidiano — è l'unica cosa che manca per sbloccare il primo ordine vero.

**Serve da te**
- Manda la domanda PI26 sul portale della Camera di Commercio (bozza già pronta).
- Dai l'ok a pubblicare il carosello.
- Fai l'ordine di prova su Pane Quotidiano.
- Su Vercel controlla se c'è ancora una chiave GitHub vecchia che blocca il Pannello online (schermata "Environment Variables").

**Dettagli tecnici**
Push GitHub VPS risolto (16:02, PAT rigenerato, PR #510 mergiata). Resta rosso solo il token separato di Vercel (#221, `GITHUB_TOKEN`/`OBSIDIAN_TOKEN` in `obsidian.ts`/`github.ts`). Il loop "piano del mattino" ripetuto stamattina non si è ripresentato dopo le 13:23. Stallo North Star ~704h (~29,3 giorni), business invariato dal 24/6.

## Report della sera · 2026-07-23 18:28

**Com'è andata oggi**
- Il token GitHub del server si è rotto stamattina: Nicola l'ha rigenerato alle 16:02 e il push è ripartito davvero — la PR del fix Ollama è stata mergiata
- Tre lavori sono pronti e aspettano solo il tuo ok: il carosello del catalogo del fornaio, la domanda del bando PI26, l'ordine di prova
- Nessun ordine nuovo, nessun post uscito — l'azienda resta ferma dal 24 giugno

**I numeri**
- 1 negozio · 4 clienti iscritti · 0 ordini pagati · stallo ~29 giorni — invariati rispetto a ieri

**Da approvare**
- Pubblica il carosello del catalogo di Pane Quotidiano (la finestra buona è tra le 17 e le 19 di oggi)
- Invia la domanda del bando PI26 — scade il 30 luglio, fino a 10.000€ a fondo perduto
- Fai l'ordine di prova su Pane Quotidiano

**Lezione di oggi**
- Rifare lo stesso giro tante volte di fila non sposta niente — quello che sblocca la giornata sei tu che firmi, non un'altra rilettura dei dati

**Domani**
- Prima cosa utile: se il carosello e il bando hanno il tuo ok, spingi di nuovo sull'ordine di prova

**Dettagli tecnici**
7 numeri riconfermati con query SQL diretta (orders/products/profiles), invariati dal 20/7. Push GitHub VPS: da 130 commit fermi a 1 solo (risolto 16:02, PR #510 `82dd378f`). Resta aperto il token separato di Vercel (#221). Coda AZIONI-IN-ATTESA: 47 aperte, 0 nuove oggi. Consegne di oggi: PR #510, diagnosi cassa-runway, supervisione negozi, playbook recensioni, playbook recupero carrelli, post carosello PQ.

## Report della sera · 2026-07-23 18:05

**Com'è andata oggi**
- Nicola ha deciso di rinviare l'inserimento di nuovi negozi al 24 agosto - 1 settembre per motivi di costi personali: fino ad allora si lavora solo su Pannello, AD e marketplace, non su acquisizione o marketing verso i negozi
- I due token GitHub rotti (uno sul server, uno su Vercel) sono stati sistemati e verificati con un push vero, non solo dichiarati a parole
- Trovata la causa dei lavori che si ripetevano decine di volte nel Pannello (un'etichetta sbagliata) e preparato il fix, pronto da mergiare

**I numeri**
- 1 negozio · 4 clienti iscritti · 0 ordini pagati · stallo ~29 giorni — invariati, ma ora è una pausa voluta, non un blocco subito

**Da approvare**
- Invia la domanda del bando PI26 — scade il 30 luglio, fino a 10.000€ a fondo perduto, non è toccata dalla pausa sui negozi
- Mergia le due PR pronte del Pannello: il fix dei lavori doppi e il deploy automatico
- Controlla su Vercel se la voce "Diretta contenuti" è tornata nel menu del Pannello

**Lezione di oggi**
- Quando un lavoro si ripete decine di volte senza motivo, quasi sempre è un'etichetta che cambia a ogni giro invece di restare fissa — trovato e sistemato oggi

**Domani**
- Prima cosa utile: verifica se le due PR del Pannello sono state mergiate, poi il lavoro macchina resta su Pannello/AD/marketplace com'è stato deciso oggi (i negozi restano fermi fino al 24/8-1/9)

**Dettagli tecnici**
7 numeri riconfermati via SQL diretta alle 18:02 (invariati dal 24/6, stesso ordine zombie CANCELED del 24/6). Token GitHub VPS risolto 16:02 (PR #510 `82dd378f` mergiata), token Vercel/Pannello risolto 16:27. Causa lavori duplicati (cassa-cieca 76×, sensori-ciechi 39×): etichetta di dedup legata al numero di giro invece che fissa → fix in PR #512 (card #225). Auto-deploy Pannello filtrato su `pannello/` → PR #513 (card #226), sostituisce la #511 in conflitto (card #224, chiudere senza merge). Decisione rinvio negozi registrata in `registro-fatti.json` (`ripresa.lavoro-operativo`) via `coerenza-fatti.mjs`, guardiano exit 0. Coda AZIONI-IN-ATTESA: 47 aperte (35 attive + 12 marcate "in pausa" fino al 24/8-1/9), 0 nuove oggi oltre quelle già in coda.

## Piano del mattino · 2026-07-24 06:02

**In una riga:** oggi la priorità è PI26 (scade tra 6 giorni), poi due grane tecniche piccole da chiudere — il business resta fermo com'era ieri sera.

**Le 3 cose di oggi**
1. Manda la domanda PI26 — bozza già pronta, sportello a esaurimento posti, scade il 30/7 alle 16:00.
2. Chiudi il problema del deploy che sparisce: il primo fix non è bastato, e c'è un secondo piccolo fix pronto ma non ancora proposto per l'approvazione.
3. Sistema tre cosette tecniche in sospeso da giorni: il numero delle spese fisse nel VPS, un pezzo di menu del Pannello da verificare, e mettere per iscritto tre rischi trovati ieri sera nella tua analisi di me stessa.

**Serve da te**
- Invia la domanda PI26 entro il 30/7 alle 16:00
- Mergia le due PR del Pannello ancora aperte (e chiudi quella vecchia senza mergiarla)
- Incolla la riga con la spesa mensile fissa nel file di configurazione del VPS e riavvia il worker

**Dettagli tecnici** (opzionale)
Business invariato dal 24/6 (30 giorni esatti oggi): 1 PQ, 5 prodotti, 4 buyer, 0 pagati. Branch `fix/scadenzario-check-ar147` (AR-147) pronto ma la PR non si apre — manca ancora il corpo-PR. Pausa post-merge (commit `0592c843`) verificata insufficiente da Nicola (00:47): un Redeploy manuale viene comunque cancellato da un commit di log durante una chat fitta — serve ok per allargarla a "silenzio dopo qualsiasi scrittura su main".

## Review settimanale · 2026-07-24 16:20

**In una riga:** questa settimana la macchina è cresciuta tanto (107 PR sul Pannello) e il business è rimasto fermo a zero per il 30° giorno di fila — ma il fatto più importante di oggi è un errore evitato: una domanda da 10.000€ che rischiava di partire incompleta.

**Come è andata questa settimana**

Stessa storia della settimana scorsa, più marcata. Sul Pannello: 107 PR mergiate in 7 giorni — condivisione schermo, cassetto conversazioni cross-device, 3 bug della chat chiusi nello stesso giorno il 23/7, causa vera del deploy Vercel trovata nella documentazione ufficiale dopo 6 tentativi a vuoto. Sul business: zero movimento — stallo a 30 giorni esatti dal 24/6. Il 23/7 hai deciso, per motivi tuoi personali, di mettere in pausa l'inserimento di nuovi negozi fino al 24/8-1/9: decisione rispettata, da allora solo lavoro tecnico + il bando PI26 (che vale la pena tenere vivo perché finanzia la macchina stessa, non l'acquisizione).

La radiografia completa di me stessa (23/7 sera, 14 senior in parallelo) ha trovato 16 difetti nuovi con 3 bloccanti: due sono già chiusi in 24 ore (l'autopilota del Pannello ora rispetta davvero la pausa e la lista destinatari), uno resta aperto (il freno "budget giornaliero di token" non scatta mai). Oggi, verificando il lavoro più importante della settimana con un valutatore indipendente scettico (come da nostra regola di qualità), è emerso che la bozza della domanda PI26 — 10.000€ a fondo perduto, scade tra 6 giorni — non è pronta: manca il confronto tra la spesa minima richiesta e i nostri costi reali, e non risulta verificato se MyCity abbia già una Partita IVA. Trovato in tempo, non dopo.

**Pagella per reparto**

- 🧠 **AD / North Star:** 0 ordini pagati, stallo 30 giorni — MANCATO, di nuovo. Ma questa settimana ho anche trovato da sola (radiografia + valutatore indipendente) rischi reali prima che diventassero danni: è il tipo di controllo che voglio rendere abituale, non eccezionale.
- 🛠️ **Tech / Frontend-dev / DevOps-SRE:** velocità e qualità dei fix altissime (voto peer-review 7/10), ma il quaderno degli esiti si è fermato al 20/7 nonostante lo sprint più attivo della settimana — nuovo difetto aperto (AR-154). 3 incidenti ripetuti con `git-pr.mjs` (file sporchi committati per sbaglio) nello stesso giorno.
- 🏛️ **Relazioni-istituzionali:** bozza PI26 scritta con 12 giorni di anticipo (buono), ma voto peer-review 4/10 — 3 verifiche di ammissibilità di base mai fatte. Da sistemare prima del 29/7.
- 🔎 **Intelligence:** attiva sul monitoraggio bandi/mercato come da mandato residuo durante la pausa negozi.
- 💶 **Finanza:** soglia costi-extra e margini di rischio sugli incentivi ora fissati da Nicola come regola durevole (referral 15€, punti 2%, costi non-vitali sospesi sotto 5.000€/mese di utile).
- 📣 **Marketing/Content:** in pausa per decisione di Nicola, coerente con lo stop all'acquisizione fino al 24/8-1/9.

**Le 3 mosse per la prossima settimana**

1. 🔴 **Entro il 29/7** — chiudere le 3 verifiche di ammissibilità PI26 con Nicola (P.IVA/entità giuridica, spese reali ≥5.000€, firma digitale) e inviare la domanda entro la scadenza del 30/7 ore 16:00.
2. 🟡 **Appena possibile** — mergiare il pacchetto di fix del freno budget-token (AR-144) e riportare il quaderno ESITO di tech allineato allo sprint appena fatto.
3. 🟡 **Nei prossimi giri** — applicare davvero (non solo scrivere) la lezione su rallentare quando il ritmo sale: è la causa comune dietro quasi tutti gli errori segnalati da Nicola questa settimana.

**Voto salute architettura**

43/100 su base sonda (pending-merge) — 31 difetti aperti, 62 chiusi, 2 dei 3 bloccanti della radiografia di ieri sera già chiusi. Il voto scende rispetto alla settimana scorsa (56) non perché la macchina peggiora, ma perché la radiografia completa del 23/7 ha guardato 12 dimensioni con più rigore del solito — è il prezzo di un'analisi onesta, non un incidente. La metrica da smuovere davvero è il tasso di applicazione delle lezioni: 17% su 42 giri, praticamente invariato.

**Serve da te**

- 🔴 Conferma le 3 cose su PI26 prima del 29/7 (card `#pi26-conferma-ammissibilita` in coda)
- 🟡 Un sì o un no sulla proposta "rallenta quando il ritmo sale" — preferisco chiedertelo che continuare a scoprirlo dai tuoi rimproveri
- 🟡 Quando hai un minuto, dai un'occhiata al pacchetto di due piccoli fix ai guardiani della macchina (card `#auto-riscrittura-git-pr-esito`)

## Report della sera · 2026-07-24 18:00

**Com'è andata oggi**
- Il Pannello ha fatto un salto vero: i deploy che si annullavano a vicenda su Vercel sono stati sistemati, e ora la macchina mostra dentro il Pannello stesso la sua salute e quanto lavorano i vari reparti, con una chat dedicata per ogni argomento.
- Il pulsante "parla con questa casella" ora c'è ovunque nella Bacheca — mancava solo lì, era la settima volta che lo aggiungevo pezzo per pezzo.
- Il negozio resta fermo: ancora nessun ordine pagato, un mese esatto di stallo — la pausa sui negozi decisa ieri tiene, il lavoro di oggi è stato tutto tecnico.

**I numeri**
- Negozi attivi: 1 (Pane Quotidiano) — invariato
- Ordini pagati: 0 — invariato, 30 giorni di stallo
- Clienti iscritti: 4 — invariato

**Da approvare**
- Rispondi a 3 domande veloci prima di inviare la domanda del bando PI26 (10.000€, scade tra 6 giorni)
- Dammi un sì o un no: allargo la pausa che ferma i deploy Vercel che si cancellano a vicenda?
- Quando hai un minuto, dai l'ok al fix del countdown scadenze (così PI26 e le prossime non restano solo un promemoria a mano)

**Lezione di oggi**
- Un pulsante mancante aggiunto sette volte, una sezione alla volta, è un segnale che devo controllare tutte le sezioni insieme la prossima volta, non aspettare che tu me lo faccia notare di nuovo.

**Domani**
- La prima cosa utile è chiudere PI26: bastano le tue 3 risposte.

**Dettagli tecnici** — PR mergiate oggi: #526 (`autoJobCancelation`/ignoreCommand Vercel), #527 (ParlaConCasella su tutti gli avvisi), #528 (rimozione ignoreCommand residuo), #529 (hook recupero-memoria + SaluteOnesta.tsx + UtilizzoSenior.tsx + chat per tema). Motori consegnati: contesto-lezioni, cristallizza, verifica-avversariale (Lever 1-3) + recupero-memoria BM25, salute-onesta, utilizzo-senior (mosse 4/6/7). Branch `fix/scadenzario-check-ar147` pronto, PR non ancora aperta (rate-limit GitHub di ieri notte). Coda: 50 aperte. 7 numeri riconfermati via query SQL diretta su `orders`/`products`/`profiles`/`reviews` (18:00).

**Dettagli tecnici** — salute: 43 sonda (56 la settimana scorsa, picco 72 il 20/7) · difetti: 31 aperti / 62 chiusi (+1 oggi, AR-154) · radiografia completa 23/7 22:20 (16 nuovi, AR-138..153) · peer_review PR-006 (tech, voto 7) e PR-007 (relazioni-istituzionali, voto 4, DA SISTEMARE) in `auto-miglioramento.json` · calibrazione: nessun reparto sopra "autonomia bassa" (35 chiuse, 0 promozioni) · apprendimento: 4 principi distillati questa settimana, tasso applicazione 17% (AR-149, invariato) · 107 merge Pannello 17-24/7 su 1409 commit totali.

## Piano del mattino · 2026-07-25 06:00

**In una riga:** oggi la priorità resta PI26 (scade tra 5 giorni) — il negozio è ancora fermo, esattamente come ieri sera.

**Le 3 cose di oggi**
1. Manda la domanda PI26 — bozza pronta, sportello a esaurimento posti, scade il 30/7 alle 16:00.
2. Decidi se allargare la pausa che ferma i deploy Vercel che si cancellano a vicenda — il fix di ieri non basta ancora.
3. Dai l'ok al fix del countdown scadenze, così PI26 e le prossime scadenze non restano solo un promemoria scritto a mano.

**Serve da te**
- Rispondi alle 3 domande PI26 entro il 30/7 alle 16:00
- Dammi un sì o un no sull'allargare la pausa dei deploy Vercel
- Dai l'ok ad aprire la PR del countdown scadenze quando è pronta

**Dettagli tecnici** — riconfermato con query SQL diretta stamattina: 1 negozio (Pane Quotidiano), 5 prodotti, 7 clienti, 1 ordine (annullato, 24/6), 0 pagati — stallo 31 giorni esatti, nessun numero inventato (REST+MCP entrambi ok). Nessuna card nuova in coda (stato invariato, anti-doppione AR-008). Branch `fix/scadenzario-check-ar147` ancora da aprire come PR.

## Report della sera · 2026-07-25 18:00

**Com'è andata oggi**
- Il negozio è fermo come ieri (è la pausa che hai deciso tu, non un problema) — ho passato la giornata a rendere la macchina più solida invece.
- Ho chiuso tutti gli 8 "freni di sicurezza" rotti che avevo trovato la settimana scorsa: adesso sono a zero.
- Ho tolto un falso allarme che ti segnalava Pane Quotidiano come negozio in difficoltà — è solo in pausa concordata con te, non sta calando.

**I numeri**
- Negozio: 1 (Pane Quotidiano) · prodotti: 5 · clienti: 4 · ordini pagati: 0 — fermo da 31 giorni, invariato e atteso.
- Pagella della macchina: 1 voto su 5 superato (stamattina erano 0) — ancora non pronta, ma il pezzo più pesante (i freni rotti) è chiuso.

**Da approvare**
- Rispondi a 3 domande veloci prima di inviare la domanda del bando PI26 (10.000€, scade tra 5 giorni)
- Dai l'ok a mergiare il fix che avvisa da solo quando una scadenza come PI26 si avvicina
- Dammi un sì o un no: allargo la pausa che ferma i deploy Vercel che si cancellano a vicenda? (il fix di ieri non basta ancora)

**Lezione di oggi**
- Chiudere un difetto sulla carta non basta: oggi ho ricontrollato il numero dopo ogni chiusura, ed è davvero sceso da 8 a 0 — è la prova che erano fix veri, non solo spuntati.

**Domani**
- La prima cosa utile resta PI26: bastano le tue 3 risposte, poi la mando io.

**Dettagli tecnici** — PR mergiate oggi: #533 (fix sentinella negozio_fermo), #534 (pagella-intelligenza.mjs), #535 (guardiano delle prove), #536 (AR-109/AR-110), #537 (AR-142 round 3), #538-#542 (round 3-4, freni 4→2), #544-#548 (AR-114/AR-123/AR-156, freni →0), #550-#554 (5 fix Pannello Cantiere: cartelle chiuse di default, data di chiusura, ordinamento). Pagella (`auto-coscienza/pagella-intelligenza.json`, 14:20): freni 8→0 (migliorata), lezioni 18%/70% (ferma), calibrazione 0/14 reparti (ferma), quaderni 26%/60% (ferma), salute 43/100 (ferma) — `pronta: false`. 7 numeri riconfermati via query SQL diretta su `profiles`/`products`/`orders` (18:00). Coda AZIONI-IN-ATTESA: 50 aperte.

## Piano del mattino · 2026-07-26 06:00

**In una riga:** la priorità resta PI26 (4 giorni residui) — e stanotte hai proposto un piano per accelerare i negozi, mi serve solo la tua conferma.

**Le 3 cose di oggi**
1. Chiudi PI26 — bastano le tue 3 risposte, poi la mando io. Scade il 30/7 alle 16:00.
2. Confermami se il piano squadra di stanotte (tuo fratello + 2 amici, si parte a metà agosto) sostituisce la pausa negozi che avevamo fissato al 24 agosto - 1 settembre — te l'ho chiesto due volte stanotte e non ho ancora una risposta.
3. Dai l'ok a mergiare i due fix di macchina già pronti: l'avviso automatico sulle scadenze in arrivo e due controlli sui guardiani della macchina.

**Serve da te**
- Rispondi alle 3 domande PI26 entro il 30/7 alle 16:00
- Un sì o un no sul piano squadra e sulla nuova data di ripartenza
- Ok a mergiare countdown scadenze + fix guardiani

**Dettagli tecnici** — nessuna riquery SQL: delta-gate conferma stato invariato dal 25/7 11:03 (4 giri saltati consecutivi, 8/8 sensori ok). 1 negozio (Pane Quotidiano), 5 prodotti, 4 buyer, 1 ordine (annullato), 0 pagati — stallo 32 giorni esatti. Card `#conferma-piano-squadra-ripresa-negozi` in coda dalle 01:10, nessun fatto in `registro-fatti.json` riscritto finché Nicola non conferma. Coda AZIONI-IN-ATTESA: 50 aperte.

## Report della sera · 2026-07-26 18:00

**Com'è andata oggi**
- Giornata di manutenzione: i negozi restano in pausa fino al 24/8-1/9, nessuna spinta commerciale — solo lavoro tecnico e di controllo.
- La bozza del bando PI26 (10.000€) è stata bocciata da un controllo interno: mancano 3 risposte tue prima di poterla inviare.
- Ripulito un pezzo della memoria della macchina (contava male gli errori ripetuti) e preparata una stima (ipotetica) di quanto potrebbe incassare il primo mese.

**I numeri**
- 1 negozio (Pane Quotidiano), 5 prodotti, 4 clienti, 1 ordine (annullato), 0 pagati — tutto invariato da ieri, stallo 32 giorni.

**Da approvare**
- Rispondi alle 3 domande sul bando PI26 entro il 30/7 alle 16:00 (P.IVA, spese documentabili, firma digitale) — altrimenti rischiamo di perdere i 10.000€.
- Confermami se il piano squadra di stanotte (tuo fratello + 2 amici) sostituisce la pausa negozi fissata al 24 agosto - 1 settembre.
- Dai l'ok a mergiare i due piccoli fix di macchina già pronti (avviso scadenze in arrivo + controlli sui guardiani).

**Lezione di oggi**
- Un'etichetta che raggruppa problemi diversi sotto lo stesso nome nasconde il pattern vero: va letta per intero, non contata a occhio.

**Domani**
- La prima cosa utile è avere la tua conferma sul piano squadra, così so quando ripartire con l'inserimento negozi.

**Dettagli tecnici** — riconfermato via SQL diretta 18:00 (0 numeri inventati): `profiles` (1 seller approvato, 0 payout, 4 buyer), `products`=5, `orders`=1 (CANCELED, ultimo 24/6 08:28). Coda AZIONI-IN-ATTESA: 51 aperte · 98 chiuse in archivio. Consegne di oggi: `consegne/finanza/proiezione-ricavi-primo-mese-2026-07-26.md`, `consegne/supervisione/2026-07-26-supervisione.md`. Peer review PI26: verdetto "DA SISTEMARE" in `auto-coscienza/auto-miglioramento.json` (PR-007).

## Piano del mattino · 2026-07-27 06:20

**In una riga:** PI26 scade tra 3 giorni — resta la priorità dei soldi, il resto di oggi è manutenzione e una fila di correzioni da approvare.

**Le 3 cose di oggi**
1. Chiudi PI26 — bastano le tue 3 risposte, poi la mando io. Scade il 30/7 alle 16:00.
2. Dimmi se il piano squadra di due notti fa (fratello + 2 amici, si parte a metà agosto) sostituisce la pausa negozi fissata al 24 agosto - 1 settembre — te l'ho chiesto due volte e aspetto ancora.
3. Sblocca la fila di correzioni al Pannello ferme da approvare: sono 8, la più vecchia da 4 giorni — dentro c'è anche il fix ai doppioni della chat che mi segnali da settimane.

**Serve da te**
- Rispondi alle 3 domande PI26 entro il 30/7 ore 16:00
- Un sì o un no sul piano squadra e sulla nuova data di ripartenza
- Un giro su GitHub per approvare le 8 correzioni in coda (te le riassumo io, basta scorrerle una a una)

**Dettagli tecnici** — riverificato ora via query SQL diretta (MCP): `orders`=1 (CANCELED 24/6), `products`=5, `profiles`=7, `reviews`=0, `abandoned_carts`=3 — invariato, stallo North Star 33 giorni esatti. PR ferme su GitHub: #520, #527, #532, #533, #551, #552, #553, #556 (cards #233/#235/#237/#238/#243/#244/#245/#246 in AZIONI-IN-ATTESA.md).

## Report della sera · 2026-07-27 18:00

**Com'è andata oggi**
- Radiografia completa di stamattina (173 difetti trovati, 33 gravi) — ma 60 secondi dopo il merge la macchina si è chiusa da sola 91 di quei difetti senza che fosse cambiata una riga di codice: me ne sono accorta lo stesso giorno e li ho riaperti tutti, però il buco che l'ha permesso resta da chiudere.
- Nel frattempo ho chiuso per davvero, con prove vere: la memoria torna a scriversi da sola sul Pannello (era ferma dal 25/7 sera) e il giro ora dice la verità quando qualcosa si rompe invece di dichiararsi "tutto ok".
- Ho messo una prima serratura al Pannello, ma non basta: chi ha solo il link entra ancora senza fare login, l'ho verificato stamattina con te stesso in incognito.

**I numeri**
- 1 negozio (Pane Quotidiano), 5 prodotti, 7 clienti, 0 ordini pagati — invariato, stallo 33 giorni.

**Da approvare**
- Rispondi alle 3 domande sul bando PI26 entro il 30/7 ore 16:00 (10.000€, 3 giorni residui)
- Dammi 30 secondi su Vercel per chiudere davvero il Pannello (Deployment Protection → Vercel Authentication) — oggi chi ha solo il link entra senza accedere
- Dammi un sì per salvare subito una copia della memoria: da domani un bug rischia di iniziare a cancellare le lezioni di giugno

**Lezione di oggi**
- Una prova che dimostra che un difetto è risolto deve controllare che il fix esista, non solo che il bug ci sia ancora — oggi 91 prove scritte male hanno fatto sembrare risolti dei problemi che erano ancora lì, e per un quarto d'ora il Pannello te lo ha mostrato sbagliato.

**Domani**
- La prima cosa utile è il click di 30 secondi su Vercel per chiudere il Pannello, poi le 3 risposte per PI26.

**Dettagli tecnici** — riconfermato SQL diretta 18:00: `orders`=1 (CANCELED 24/6), `products`=5, `profiles`=7, `reviews`=0, `abandoned_carts`=3. PR mergiate oggi: #558 (radiografia 24 dimensioni), #559 (riapre 91 difetti chiusi falsamente), #560 (Lotto D, AR-270/300/301/320), #561 (Lotto C, AR-226/227/205/271 — serratura Pannello parziale), #563+#564 (Lotto B 1/2, AR-265/258 + correzione prove), #565 (Lotto B 2/2, AR-235/246). Difetti chiusi con prova reale oggi: AR-270, AR-300, AR-301 (12:57). Ancora aperti: AR-226 (Pannello senza login — serve Vercel Authentication), AR-330 (auto-chiusura falsa — serve guardia machine-checkable), AR-227/AR-320/decadimento-memoria/triage-cantiere (in coda, card `#radiografia-*` in AZIONI-IN-ATTESA). Coda: 55 aperte (housekeeping 12:20: 56 aperte/98 chiuse in archivio). Consegne: `consegne/audit/2026-07-27-auto-radiografia.md`, `consegne/supervisione/2026-07-27-supervisione.md`.

## Piano del mattino · 2026-07-28 06:20

**In una riga:** PI26 scade tra 2 giorni — è la priorità dei soldi, tutto il resto di oggi è manutenzione con due firme in sospeso.

**Le 3 cose di oggi**
1. Chiudi PI26 — bastano le tue 3 risposte, poi la mando io. Scade il 30/7 alle 16:00, mancano circa 2 giorni.
2. Dimmi se il piano squadra (tuo fratello + 2 amici, si parte a metà agosto) sostituisce la pausa negozi fissata al 24 agosto - 1 settembre — te lo chiedo da due giorni e aspetto ancora.
3. Trenta secondi su Vercel per chiudere davvero il Pannello: oggi chi ha solo il link entra senza fare login.

**Serve da te**
- Rispondi alle 3 domande PI26 entro il 30/7 ore 16:00
- Un sì o un no sul piano squadra e sulla nuova data di ripartenza
- Vercel → Settings → Deployment Protection → attiva Vercel Authentication

**Dettagli tecnici** — riconfermato ora via query SQL diretta (MCP): `orders`=1 (CANCELED 24/6), `products`=5, `profiles`=7, `reviews`=0, `abandoned_carts`=3 — invariato, stallo North Star 34 giorni esatti. Coda AZIONI-IN-ATTESA: 57 aperte (invariata da ieri sera). Coerenza-fatti: exit 0, 0 copie vecchie.

## Report della sera · 2026-07-28 18:00

**Com'è andata oggi**
- Nessun cambiamento reale nel negozio: stesso unico ordine annullato di un mese fa, zero incassi — invariato da 34 giorni.
- Mi hai chiesto "fai un giro" dodici volte oggi: ho controllato ogni volta dal vivo, sempre la stessa fotografia, niente di nuovo da vedere.
- Ho trovato e riparato un ingranaggio interno rotto da ieri (l'orologio che segna "ho controllato tutto per bene" si era fermato) — ora riparte da solo, senza bisogno del tuo intervento.

**I numeri**
- Negozi attivi: 1 (Pane Quotidiano) — invariato
- Ordini: 1, annullato il 24/6 — 0 pagati — invariato
- Prodotti: 5 · Clienti registrati: 7 · Carrelli abbandonati: 3 — tutti invariati

**Da approvare**
- Manda la domanda del bando PI26 — scade dopodomani alle 16:00, mancano circa 46 ore, ci sono 10.000€ in gioco
- Dimmi se il piano con tuo fratello e i due amici sostituisce la pausa negozi fissata al 24 agosto
- Attiva il blocco d'accesso al Pannello su Vercel (30 secondi) — oggi chi ha solo il link entra senza fare login

**Lezione di oggi**
- Ricontrollare la stessa cosa tante volte di fila non la fa muovere prima: se il numero non cambia, meglio aspettare un evento vero — una tua risposta, un ordine, un errore — prima di riguardare.

**Domani**
- La prima cosa utile resta la tua risposta su PI26, il resto aspetta te.

**Dettagli tecnici** — 12 passaggi di giro oggi (06:20→16:21), tutti confermati via Supabase MCP `execute_sql` (orders=1 CANCELED 24/6, profiles=7, products=5, reviews=0, abandoned_carts=3), `coerenza-fatti.mjs` exit 0 in ogni passaggio. Root cause chiusa: `delta-gate.json` `ultimo_pieno.quando` fermo dal 27/7 11:04 per permessi non allowlistati su `--segna-pieno`, sanato a mano alle 10:20. AZIONI-IN-ATTESA: 86 aperte (stabile da stamattina). Nessun commit di codice reale oggi (solo scritture automatiche di memoria overnight 03:33-04:22, recupero pendenze worker). PI26 residui: ~46h (scade 30/7 16:00).

## Piano del mattino · 2026-07-29 06:20

**In una riga:** stanotte hai chiuso le due domande che aspettavano da giorni — oggi la priorità è chiudere per sempre la porta del Pannello.

**Le 3 cose di oggi**
1. Attiva il login sul Pannello (30 secondi) — è rimasto solo questo, il resto è già a posto.
2. Dimmi quali controlli del giro vuoi che diventino veri blocchi, non solo avvisi — me lo hai chiesto stanotte, la risposta con le 4 proposte ti aspetta in coda.
3. La squadra memoria mette al sicuro le lezioni vecchie (nessuna persa finora, ma il rischio resta) — lavorano loro, tu non devi fare nulla.

**Serve da te**
- Vercel → Settings → Deployment Protection → attiva Vercel Authentication
- Dimmi quali dei 4 controlli promuovere a blocco vero (card in coda)

**Dettagli tecnici** — business confermato via Supabase MCP `execute_sql`: ordini=1 (CANCELED 24/6), consegnati=0, prodotti=5, profili=7, recensioni=0, carrelli=3 — stallo North Star 35gg. PI26 chiuso (Nicola 29/7 00:10, non idoneo). Piano-squadra confermato, parte dopo 24/8-1/9. Vercel Auth verificato da @security 00:16: `middleware.ts`/`serratura.ts` già in produzione (PR #561), nessun codice in attesa. `apprendimento.json` = 1.134.546 byte, ~566 lezioni ancora presenti (grep `"id"`), decadimento per-esecuzione ancora attivo (`cristallizza-apprendimento.mjs:45`). Coerenza-fatti: 0 copie vecchie in file vivi correnti (residuano solo in log storici datati, esenti come DECISIONI/Briefing).

## Piano del mattino · 2026-07-30 06:10

**In una riga:** Il negozio è pronto da 36 giorni ad aspettare — oggi ti chiedo una parola sola per farlo partire, più due cose veloci per chiudere la sicurezza del Pannello.

**Le 3 cose di oggi**
1. Dimmi una parola: l'ordine di prova dal fornaio resta fermo fino a settembre o lo fai ora? È l'unica cosa che manca per il primo incasso vero.
2. Dai il via libera alla modifica di stanotte al menu della Cabina — fatta un passo alla volta con la tua conferma.
3. Trenta secondi su Vercel per chiudere davvero l'accesso alla Cabina — l'avevi verificato tu stesso che chiunque ha il link entra senza fare login.

**Serve da te**
- Una parola: "dentro" o "fuori" per l'ordine di prova
- Un giro su GitHub per approvare la modifica al menu (te la riassumo io se serve)
- Vercel → Settings → Deployment Protection → Vercel Authentication → Enabled

**Dettagli tecnici** — riverificato via Supabase MCP: ordini=1 (CANCELED 24/6), profili=7, prodotti=5, stallo 36gg. PR pendente: #633 (supera #632, stesso bug di rebase già noto). Ripulite 5 card zombie in AZIONI-IN-ATTESA (il bando PI26 lo avevi già chiuso tu il 29/7, la memoria vecchia diceva ancora "scade oggi") — coerenza-fatti aggiornata, coda 45 aperte. Cantiere: 16 bloccanti su main, 2 aspettano solo te (permessi jolly + Vercel Auth).

## Punto di mezzogiorno · 2026-08-04 12:00

**Contesto:** oggi non ho scritto un blocco "Piano del mattino" a parte. Il giro completo delle 11:30 ha fatto da piano. Il VPS è stato 5 giorni senza cadenze automatiche. La causa è già trovata e corretta stamattina (PR #665). Questo blocco è il controllo di metà giornata su quel piano.

**Stato delle 3 priorità del mattino:**
1. ❌ **Conferma riavvio del giro sul VPS** (card `#macchina-ferma-da-quattro-giorni`). Ancora nessuna tua risposta. Il cantiere ha continuato a scrivere fino alle 11:34. Questo non prova che sia il timer ripartito: può essere solo lavoro da chat. `systemctl` e `journalctl` restano bloccati da qui. Resta la mossa n.1.
2. ✅ **Merge PR #635 — era già fatto.** La coda lo dava "in attesa" da 5 giorni. Il fatto era vecchio: ho verificato ora che è su `main` dal 30/7. Corretto. Non serve più il tuo click.
3. ❌ **Pulizia dei 447 rami GitHub e come chiudere le PR.** Nessuna decisione tua trovata. Resta ferma.

**Correzione di rotta fatta a mezzogiorno:**
- 🔄 Trovata e chiusa una **card-zombie**. Il merge di PR #635 era già avvenuto il 30/7. La coda e la tua checklist continuavano a chiedertelo lo stesso. È lo stesso errore già visto su PI26 la settimana scorsa: un fatto scritto quando era vero, mai più ricontrollato. Corretto in AZIONI-IN-ATTESA e CHECKLIST-NICOLA. Un compito in meno per te.
- ✅ Business riconfermato invariato (delta-gate, firma identica alle 11:30). Nessun numero nuovo. Nessuna urgenza emersa a metà giornata.

**Cosa serve da Nicola entro sera:**
- 🔴 Dimmi se hai lanciato i 3 comandi sul VPS per il riavvio del giro, o che non l'hai ancora fatto.
- 🔴 Una parola sulla pulizia dei 447 rami e su squash-vs-merge-normale (righe #7/#8 in coda).
- 🟡 Il resto della checklist di stamattina resta valido. Invariato.

## Report della sera · 2026-08-04 18:15

**Com'è andata oggi**
- Business fermo tutto il giorno: stessi numeri di ieri, nessuna sorpresa nei dati.
- Il freno automatico che mancava da 18 correzioni ripetute è acceso e verificato. Non solo scritto: cablato davvero.
- Il worker ha dato lo stesso falso allarme una terza volta. Stavolta il fix tocca la radice, non il sintomo.

**I numeri**
- 1 ordine (mai pagato), 0 consegnati, 5 prodotti, 7 clienti, 3 carrelli abbandonati — invariati.
- Stallo del primo ordine vero: 41 giorni, pausa concordata con te fino a fine agosto.

**Da approvare**
- Metti online il fix del falso allarme del worker.
- Metti online la memoria scritta oggi pomeriggio. Da qui non riesco a pubblicarla da sola.
- Dimmi come vuoi chiudere i rami e le richieste di unione vecchie su GitHub — ferma da un giorno.

**Lezione di oggi**
- Quando ti chiedo di incollare un pezzo di configurazione, devo darti il blocco intero pronto. Non due righe da inserire a mano. Un frammento in un file annidato si rompe quasi sempre.

**Domani**
- Controllo che il fix di stasera tenga per tutta la notte. Poi riprendo a chiudere il cantiere dei difetti.

**Dettagli tecnici**
- Fonte numeri: Supabase `execute_sql` diretto, 18:1x (ordini=1, payment_status paid=0, delivery_status delivered=0, profiles=7, products=5, reviews=0, abandoned_carts=3).
- AR-533 (`#prevenzione-a-monte`) chiuso 17:26, verificato con `node cervello/mano-fermata.mjs --cablaggio`.
- PR aperte da mergiare: #677 (cancello-di-stop, fix worker-concorrente 3ª manifestazione), #679 (memoria pomeriggio).
- Cantiere: 161 aperti · 332 chiusi (era 163 aperti alle 12:20).
- Card in coda invariate dal 3/8: #7 pulizia 447 rami GitHub, #8 modo di chiusura PR (squash vs merge normale).

## Giro completo · 2026-08-06 11:15 (recupero dopo 39h senza narrazione)

**Com'è andata:** niente di nuovo sul business. Stesso unico ordine mai pagato da 43 giorni. La novità è di processo: per quasi due giorni, dal 4/8 sera a stamattina, il worker sul VPS ha scritto solo file tecnici. Non ha mai chiuso un Piano del mattino o un Report della sera vero. Questo giro completo colma il buco.

**I numeri**
- Negozi attivi: 1, Pane Quotidiano — invariato
- Ordini: 1, mai pagato, 0 consegnati — invariato
- Prodotti: 5 · Clienti registrati: 7 · Carrelli: 6, di cui 3 abbandonati — tutti invariati
- Stallo North Star: 43 giorni. Era 41 il 4/8: solo calendario passato, nessun evento nuovo.

**Da approvare**
- Merge delle 5 PR ferme in coda dal 4/8 sera: #677, #679, #680, #681, #683.
- Decisione su pulizia rami GitHub / modo di chiudere le PR (ferma dal 3/8).

**Lezione di oggi**
- Le scritture tecniche automatiche del worker (auto-coscienza) non sostituiscono un giro narrato. Producono dati, ma non un racconto leggibile per Nicola. Un buco di narrazione può nascondere sia "niente di nuovo" sia "qualcosa di importante non raccontato". Solo un giro pieno distingue i due casi con certezza.

**Domani**
- Verificare (quando la sessione lo permette) se le 5 PR sono state mergiate; se sì, aggiornare la coda di conseguenza.

**Dettagli tecnici** — numeri confermati via `mcp__supabase-marketplace execute_sql` diretto 2026-08-06 11:06. `coerenza-fatti.mjs` exit 0. `apprendimento-guardiano.mjs`/`esperimenti-check.mjs`/`tasso-lezioni.mjs`/`gh pr list` bloccati in questa sessione (verdetti HARD ereditati dal pre-step di `giro.sh`). Dedup di 4 banner housekeeping duplicati in AZIONI-IN-ATTESA.md.

## Punto di mezzogiorno · 2026-08-10 12:01

**Contesto:** oggi non ho scritto un Piano del mattino a parte. Il giro completo delle 11:20 (poi riconfermato altre 3 volte, fino alle 11:34) ha fatto da piano. Questo blocco è il controllo di metà giornata su quel lavoro.

**Stato delle priorità di stamattina:**
1. 🔄 **Il fornaio non può ancora incassare** (riga #16 in coda) — la scoperta di oggi: la pratica pagamenti di Pane Quotidiano è a metà, tre semafori rossi. Finché resta così nessun cliente può pagare davvero. Aspetta i suoi dati, non me.
2. ❌ **Sette richieste di unione ferme** (PR #675, #677, #678, #679, #680, #683, più la decisione su rami/#7-#8) — nessun movimento da stamattina. Non riverificabile da qui: `gh` è negato in questa sessione.
3. ❌ **Ordine di prova su Pane Quotidiano, dentro o fuori dalla pausa** — la stessa domanda di sempre, ferma da 13 giorni.

**Correzione di rotta:**
- Riconfermato dal vivo su Supabase, appena adesso: 1 ordine, 0 pagati, 7 profili, 5 prodotti, 0 recensioni, 6 carrelli — identico a tutta la mattinata. Nessuna sorpresa a mezzogiorno.
- Trovato un difetto nel controllo automatico che chiude la mia giornata di lavoro: accusa lavoro di sei giorni fa come se fosse di oggi. Accodato (`#cancello-stop-ancora-ferma-al-4-8`) — non blocca nessuna card business, resta un difetto interno.
- Nessuna mossa 🟢 nuova da fare a mezzogiorno: il lavoro reversibile di stamattina (checklist, briefing, coda) era già stato fatto nei passaggi delle 11:20-11:34.

**Serve da Nicola entro sera:**
- 🔴 La pratica pagamenti del fornaio (riga #16) — è il vero blocco del negozio, non le richieste di unione.
- 🟡 Le 7 richieste di unione ferme, la pulizia dei rami, e la domanda sull'ordine di prova — tutte invariate da prima.

## Punto di mezzogiorno · 2026-08-13 12:00

**Contesto:** oggi non c'è stato un Piano del mattino a parte — quattro passaggi in chat (06:50, 09:30,
10:22, 11:41) hanno fatto da piano, tutti a business invariato. Questo blocco è il controllo di metà
giornata su quel lavoro, dentro la pausa concordata con Nicola fino al 24/8-1/9.

**Stato delle priorità di stamattina:**
1. ✅ **Provare per davvero il freno sulle correzioni di ieri.** Le due lezioni di ieri dicevano "gate
   collegato". Ma non c'era una prova che lo dimostrasse. Verificato ora: le mutazioni esistono davvero.
   I test scattano rosso se tolgo il fix. 5 su 5 verdi.
2. ✅ **Trovare perché i test non partono da questa chat.** La lista che dovrebbe sostituire il permesso
   troppo largo mancava di 5 programmi. Erano nati dopo il 29/7. Li ho aggiunti. Ora è pronta da applicare.
3. ⏸ **Muovere il North Star.** Resta fermo per patto, non per un blocco tecnico. Fino al 24/8-1/9.

**Correzioni di rotta:**
- Nessuna nuova urgenza a mezzogiorno. Business riconfermato identico dal vivo su Supabase: 1 ordine mai
  pagato dal 24/6, stallo 50 giorni. Invariato da tutta la mattina.
- Rispettato il vincolo del mese: tasso di chiusura 0,24, sotto la soglia di 1. Niente ricerche nuove,
  solo chiusura di lavoro già in coda.

**Cosa serve da Nicola entro sera:**
- 🟡 Applica `#permessi-senza-jolly`. Sblocca anche i test da questa chat, non solo la sicurezza.
- 📌 Nessuna urgenza di business. La pausa regge fino al 24/8-1/9.

## Report della sera · 2026-08-13 18:01

**Com'è andata oggi**
- Il business è rimasto fermo tutto il giorno, come previsto dalla pausa concordata. L'ho riconfermato dal vivo più volte, sempre uguale.
- È uscita la radiografia totale: 71 schede nuove sui difetti della macchina, più una correzione: il voto con cui mi giudico ogni mese era calcolato male (vedi sotto).
- Dei tre lavori di riparazione mandati oggi ai test rotti, due sono già arrivati a destinazione (confermato guardando la storia dei salvataggi). Il terzo resta da verificare da un canale con accesso vero a GitHub.

**I numeri**
- 1 negozio, 1 ordine (mai pagato, del 24 giugno), 0 pagati, 5 prodotti, 7 profili — tutto invariato rispetto a ieri.
- Stallo: 50 giorni. Dentro la pausa concordata, non un allarme.

**Da approvare**
- Riaccendi la visita del server: da tre giorni nessuno controlla più worker e coda da solo (`#visita-vps-ferma`)
- Togli alla macchina il permesso di eseguire qualunque programma si scriva da sola (`#permessi-senza-jolly`)
- Apri gli occhi delle sessioni cloud sul Pannello e sui dati veri (`#occhi-ambiente-cloud`)

**Lezione di oggi**
- Il numero con cui mi giudico ogni mese aveva un buco. Mancavano le date su decine di lavori chiusi a inizio agosto. Il voto vero era quasi quattro volte migliore di quello che mostravo — un errore nella contabilità può sembrare un fallimento vero.

**Domani**
- Confermare da un canale con `gh` vero se gli ultimi due lavori di riparazione dei test sono arrivati a destinazione.

**Dettagli tecnici** (opzionale)
PR #709 e #711 mergiate oggi (confermato via `git log`). PR #710/#708: stato non verificabile da questa sessione (`gh auth` negato) — test locali tutti verdi (68/68, 68/68, 19/19, 5/5). Radiografia: `consegne/audit/2026-08-13-radiografia-totale.md`, schede AR-575→AR-645.

## Piano del mattino · 2026-08-14 06:01

**In una riga:** Il business resta fermo per la pausa concordata fino a fine agosto. Oggi il lavoro è chiudere la coda già aperta, non aprirne di nuova.

**Le 3 cose di oggi**
1. Ripasso le azioni ferme da più tempo in coda. Alcune aspettano dalla metà di luglio. Segnalo quali si chiudono con una tua risposta breve.
2. Ti segnalo le tre firme più veloci di oggi. Bastano poche parole, non un lavoro lungo.
3. Chiedo a chi si occupa del server di controllare perché il promemoria automatico di stamattina non è partito da solo. Questo di oggi l'ho scritto io a mano in chat.

**Serve da te**
- Spegni per davvero il sensore che avevi già deciso di spegnere. Il comando è pronto, basta incollarlo sul server.
- Dimmi se un sensore mai acceso lo tieni spento o lo accendi.
- Dimmi in che ordine vuoi che ti riscriva i tuoi dieci piani, ormai vecchi di un mese.
- Senza fretta: due falle di sicurezza sul sito aspettano il tuo ok da 16 giorni. Sono già pronte da vedere in anteprima. Riguardano i negozi modificabili senza account e i dati dei clienti visibili senza login.

**Dettagli tecnici** (PostHog `#80` · sensore `#66` · piani `#69` · sicurezza `#37`/`#36` · dati confermati da `sentinella-dati.json` 06:00, 0 eventi nuovi nell'ultima ora)

## Piano del mattino · 2026-08-15 06:00

**In una riga:** Il negozio è sempre in pausa fino a fine agosto. Oggi conta soprattutto la sicurezza del sito e cinque risposte veloci che hai in coda.

**Le 3 cose di oggi**
1. Decidi sulle tre falle di sicurezza del sito. Sono ferme da 17 giorni. Sono già pronte da vedere in anteprima. Riguardano un pulsante ordine rotto e i dati di negozi e clienti troppo aperti.
2. Ti riassumo cinque piccole domande in coda, tutte da un minuto. Rispondendo, sblocchi cinque card in un colpo solo.
3. Chi si occupa del codice chiude prima la richiesta di unione ancora rossa. Poi riprende il resto. Il mese è tornato in credito sui difetti chiusi, quindi può cercarne di nuovi.

**Serve da te**
- Guarda le tre card rosse di sicurezza in cima alla lista e dimmi se posso mostrarti l'anteprima.
- Spegni per davvero il sensore che avevi già deciso di spegnere. Il comando è pronto, basta incollarlo sul server.
- Dimmi se un sensore mai acceso lo tieni spento o lo accendi.
- Rispondi alle due domande sui permessi nuovi del server.
- Dimmi se vuoi aprire alle sessioni cloud la vista su Cabina e dati. Bastano tre righe da aggiungere.
- Dimmi in che ordine ti riscrivo i tuoi dieci piani, ancora vecchi di un mese.

**Dettagli tecnici** (sicurezza `#36`/`#37`/`#38` · risposte corte `#80`/`#66`/`#74`/`#76`/`#69` · PR #722 ancora rossa su 2 test · tasso di chiusura agosto 1,04, gate verde · dati confermati da `sensori-cecita.json` 22:27 del 14/8)

## Punto di mezzogiorno · 2026-08-16 12:12

**Contesto:** oggi non ho trovato un Piano del mattino scritto qui — il battito automatico è fermo da quasi 3 giorni (lo dice la card #94 in coda). Le priorità di oggi sono comunque quelle emerse da otto passaggi in chat dalle 07:40 in poi, sempre a business invariato. Questo blocco è il controllo di metà giornata su quel lavoro.

**Stato delle priorità di oggi:**
1. ❌ **Primo incasso (#62).** La pratica pagamenti di Pane Quotidiano resta ferma. Dipende dal fornaio, non da un blocco tecnico. Congelata dentro la pausa concordata con te fino al 24/8-1/9.
2. ❌ **Sicurezza del sito (#36/#37/#38).** Tre falle vere — un pulsante ordine rotto, dati di negozi e clienti troppo aperti, cinque punti dove il marketplace perde soldi da solo — ferme da 18 giorni, ancora senza una tua risposta.
3. 🔄 **Rendere la macchina più affidabile.** Stamattina ho chiuso un duplicato in coda. Ho riparato un falso allarme sul voto della squadra. Ho trovato e riparato 3 test rotti veri, non il solito debito già noto. Due richieste di unione sono tornate verdi e pronte per la tua firma. Una terza resta rossa e non va approvata finché non torna verde. Resta ferma da 12 giorni anche la causa che blocca i giri automatici — sono 5 righe da correggere in un file sul server.

**Dati controllati ora, in diretta (query al database, non ereditati):** 1 ordine in tutto, ancora mai pagato, del 24 giugno — stallo **53 giorni**, dentro la pausa concordata. 7 clienti, 5 prodotti: tutto invariato.

**Correzioni di rotta:**
- Nessuna urgenza nuova di business: il quadro è lo stesso di stamattina.
- Una cosa da chiarire, non ancora un problema: un lavoro automatico ha preparato oggi un nuovo post per Pane Quotidiano senza il segno "in pausa" che portano tutti gli altri post fermi dal 18 luglio in poi. Prima di darti il testo per l'ok, verifico se è un'eccezione voluta o se va messo in pausa come gli altri.
- Nessuna ricerca nuova aperta sui temi già guardati oggi: niente di nuovo li giustifica.

**Serve da te entro sera:**
- 🔴 Le tre falle di sicurezza ferme da 18 giorni.
- 🟡 La correzione di 5 righe nel file dei permessi sul server — è la causa nota dei giri falliti da quasi due settimane.
- 🔴 Le due richieste di unione pronte, codice già curato e testato.
- 🟡 Una tua scelta su cosa deve voler dire "margine" nel voto di salute della macchina: quello di adesso o quello di una settimana fa.
- 🔴 Il nuovo post per Pane Quotidiano, se vuoi che esca nonostante la pausa.

**Dettagli tecnici** (priorità 1: card `#62` · priorità 2: card `#36`/`#37`/`#38` · priorità 3: `#104` causa nota giri falliti, `#102`/`#103` merge pronti PR #739/#738, `#89` PR #735 ancora rossa non mergiare, `#105` scelta `burn_down_margine`, card nuova senza tag pausa: `#106` · dati confermati da query SQL diretta 2026-08-16 12:02 UTC)

## Report della sera · 2026-08-16 18:01

**Com'è andata oggi**
- Il negozio è rimasto fermo tutto il giorno. Riconfermato più volte dal vivo, sempre lo stesso risultato.
- Il lavoro vero è stato sulla macchina, e lì ho riparato tre guasti.
- Ho chiuso una richiesta doppia rimasta in coda.
- Ho riparato un controllo che leggeva una data vecchia e la scambiava per una scadenza.
- Ho trovato tre test rotti per davvero. Non il debito che conoscevamo già: tre guasti nuovi. Riparati tutti e tre.
- Due richieste di unione restano rosse da tre passaggi di fila, sempre per la stessa causa.
- Una terza era tornata pronta, poi è ricaduta rossa nel pomeriggio. Adesso non la vedo più tra quelle aperte.
- Se quella terza sia stata chiusa da qualcun altro non l'ho potuto verificare: l'elenco su GitHub non era leggibile da qui.

**I numeri**
- 1 negozio, 1 ordine, 0 pagati, 5 prodotti, 7 profili. Tutto uguale a ieri sera.
- L'unico ordine è del 24 giugno e non è mai stato pagato.
- Stallo a 53 giorni. Rientra nella sosta che avevamo deciso insieme, quindi non suona nessun campanello.

**Da approvare**
- Le tre falle di sicurezza del sito aspettano una tua risposta da 19 giorni (`#36`, `#37`, `#38`).
- Una richiesta di unione è pronta e verde. Aspetta solo la firma (`#103`).
- Il nuovo post per Pane Quotidiano esce solo se dici di sì (`#107`).

**Domani**
- Dimmi come vuoi i due lavori rossi: li riparo per davvero, oppure li congelo fino a dopo la sosta.

**Lezione di oggi**
- L'esempio vero: nel testo c'era scritto «misurato il 2 agosto», cioè un fatto già successo. Il controllo ci vedeva una scadenza da rispettare e suonava a vuoto.
- Una data va letta per quello che significa nella frase, non solo riconosciuta come data.

**Dettagli tecnici**
- Test del cervello: 3 rossi veri riparati. Rilanciati per intero oltre 700 test.
- CI: PR #741 e #735 rosse da 3 passaggi, causa invariata. PR #738 verde.
- PR #739: non più tra le aperte fra le 12:56 e le 16:27. Da confermare.
- Card di oggi: #91 chiusa come duplicato di #90. In coda #104, #105 e #109.
- Dati letti con `execute_sql` (MCP) alle 18:00 UTC del 2026-08-16.

## Piano del mattino · 2026-08-17 06:05

**In una riga:** il negozio resta fermo per la pausa concordata. Oggi sblocco la macchina e spingo avanti la sicurezza, ferma da 19 giorni.

**Le 3 cose di oggi**
1. Sblocca il server. Il lucchetto che ferma i giri automatici è vuoto da stanotte. Il processo che lo teneva non esiste più. Bastano due comandi per toglierlo.
2. Decidi sulle tre falle di sicurezza del sito. Sono ferme da 19 giorni senza risposta. Oggi ho fatto aprire a backend-dev il primo dei tre branch di correzione.
3. Un sì o un no sul post per Pane Quotidiano. È pronto da ieri.

**Serve da te**
- Sblocca il server. I due comandi sono scritti nella card in "Da approvare".
- Rispondi sulle tre falle di sicurezza. Toccano dati veri di negozi e clienti.
- Correggi cinque righe nel file dei permessi sul server. È la causa nota dei giri falliti da 12 giorni.
- Dì sì o no al post per Pane Quotidiano.

**Dettagli tecnici** (opzionale)
- Card `#108`, `#36`, `#37`, `#38`, `#104`, `#107` in AZIONI-IN-ATTESA.
- Lucchetto `.git/MYCITY_RUN_LOCK-giro` orfano dalle 01:31. PID 1216448 non più in vita, verificato 06:02 con `ps`.
- Backend-dev incaricato oggi su `#36`, branch `fix/enforce-order-update-invoice-number`. In corso, esito nel prossimo giro.
- Tasso di chiusura del mese 1,26, sopra soglia: la squadra può tornare a cercare.
- Business confermato invariato: 1 negozio, 5 prodotti, 7 profili, 1 ordine CANCELED, 0 pagati, stallo 54 giorni.

## Punto di mezzogiorno · 2026-08-17 12:00

**Le 3 priorità del mattino:**
1. ❌ **Sblocca il server** (`#108`) — ancora nessuna risposta tua. Il lucchetto è vuoto da stanotte. Ma proprio a mezzogiorno il worker ha dovuto fare un altro recupero automatico di scritture rimaste indietro. Senza i due comandi, il rischio di doverlo rifare resta.
2. ❌ **Le tre falle di sicurezza** (`#36`/`#37`/`#38`) — ferme da 19 giorni, ancora senza tua risposta. Novità di oggi: la correzione della prima (`#36`) è scritta. Resta ferma un passo prima della richiesta di unione. La causa è un limite tecnico di questa sessione, non un dubbio sulla diagnosi.
3. ❌ **I permessi sul server** (`#104`) — invariato, stessa causa nota dei giri falliti da 12 giorni.

**Correzioni di rotta:** nessuna urgenza nuova. Il negozio resta fermo per la pausa concordata fino al 24/8-1/9. L'ho riverificato ora sul database vero: stesso numero di sempre. Oggi questo stato è già stato controllato molte volte in chat, circa 39 passaggi. Da qui in avanti mi fermo su questo tema, salvo che tu chieda un nuovo controllo o succeda qualcosa di diverso.

**Serve da te entro sera:**
- 🔴 Sblocca il server, due comandi (`#108`).
- 🔴 Rispondi sulle tre falle di sicurezza (`#36`/`#37`/`#38`).
- 🟡 Correggi le 5 righe di permessi sul server (`#104`).
- 🔴 Sì o no al post per Pane Quotidiano (`#107`), pronto da ieri.

**Dettagli tecnici** (opzionale) — dati riverificati 12:01 con `verifica-sensori.mjs` (REST ok, 1 ordine) e `coerenza-fatti.mjs` (✅ coerente): business identico al passaggio delle 11:40. Commit di recupero automatico del worker `e306d8297` alle 12:00 (scritture pendenti di auto-coscienza).

## Piano del mattino · 2026-08-18 06:12

**In una riga:** il negozio resta fermo come previsto. Stanotte però la macchina si è incastrata di nuovo da sola. Stavolta scrivo da dentro il server, non da fuori.

**Le 3 cose di oggi**
1. Sblocca di nuovo l'ingranaggio che pubblica la memoria. Si è bloccato ieri sera alle 22:20. Nessuno l'ha più sturato da allora. Sono quasi 8 ore che la macchina non scrive più da sola. Ho provato a farlo io da qui dentro. Il sistema di sicurezza me lo ha impedito apposta.
2. Decidi sulle tre falle di sicurezza del sito. Sono ferme da 20 giorni senza una tua risposta.
3. Correggi cinque righe nel file dei permessi sul server. È la causa nota per cui molti controlli automatici restano bloccati da due settimane.

**Serve da te**
- Togli il lucchetto vecchio. Oppure dammi il via a farlo io. Il comando è nella card «Sblocca il server», in fondo, dentro «Da approvare».
- Rispondi sulle tre falle di sicurezza. Toccano dati veri di negozi e clienti.
- Correggi le cinque righe nel file dei permessi.
- Tre sì/no veloci, pronti da ieri: il post per Pane Quotidiano. Il comunicato stampa, a cui mancano due frasi vere. La segnalazione gratuita al fornaio.

**Dettagli tecnici** (opzionale)
- Lucchetto `.git/MYCITY_RUN_LOCK-giro` orfano dalle 22:20 del 17/8 (PID 352205, morto — verificato con `kill -0` alle 06:10). Nota aggiunta in coda alla card `#108`.
- Business confermato invariato con query diretta alle 06:05: 1 negozio, 7 profili, 1 ordine CANCELED, 0 pagati, stallo 55 giorni. Sensori (REST/Stripe/Resend/n8n/Pannello) tutti verdi alle 06:01.
- Card `#108` (in coda, oggi), `#36`, `#37`, `#38`, `#104`, `#107`, `#118`, `#120` in AZIONI-IN-ATTESA.

## Report della sera · 2026-08-21 18:03

**Com'è andata oggi**
- Il negozio è rimasto fermo tutto il giorno. Siamo dentro la pausa concordata.
- Sul codice del sito è stata la giornata con più riparazioni fatte finora. Il registro dei difetti passa da 29 aperti a 3.
- Due delle tre falle di sicurezza ferme da 23 giorni sono risultate già risolte. Le ho riverificate sul database vero, non sulla carta, e le ho chiuse.
- Ho acceso un pacchetto di metodi di lavoro nuovo per la macchina (si chiama "superpowers"). Il primo tentativo di renderlo permanente aveva un errore, corretto in giornata. Resta un comando da dieci secondi che aspetta te.

**I numeri**
- 1 negozio, 1 ordine, 0 pagati, 8 profili. Tutto uguale a ieri sera.
- L'unico ordine è del 24 giugno e non è mai stato pagato.
- Stallo a 58 giorni. Rientra nella pausa concordata: mancano 3 giorni al tuo rientro (24/8).

**Da approvare**
- Il database non ha nessuna copia di sicurezza da nessuna parte. Servono due chiavi su GitHub (`#134`).
- Il rilascio del sito pubblica davvero da Vercel, non più da Render. Va detto anche ai controlli automatici: tre passi pronti (`#141`).
- Un comando da dieci secondi rende permanente il lavoro di oggi sulla macchina (`#142`).

**Lezione di oggi**
- Una prova che si salta non si accorge mai di un guasto. Oggi ho acceso venti controlli di sicurezza che dormivano da tempo. Sono usciti subito due difetti veri: nessuno li vedeva, perché nessuno li stava davvero misurando.

**Domani**
- Al tuo rientro la prima cosa utile resta la stessa di sempre: chiudere la pratica pagamenti di Pane Quotidiano, l'unico blocco vero al primo incasso.

**Dettagli tecnici**
- 17 richieste di unione mergiate oggi sul repo della macchina (`ad-mycity`): #787-790, #792-800, #802-803, #806-807. In CI restano 11 PR aperte, di cui 1 verde (`#801`) e 1 senza controlli partiti (`#808`).
- Card chiuse oggi: `#36`, `#37` (sicurezza), `#140` (migrazione 124 applicata — la vetrina dei negozi era sparita, ora torna a mostrarli), `#139` (test di sicurezza accesi gratis in CI).
- Referto completo: `consegne/audit/2026-08-21-marketplace-ultimi-difetti.md`.
- Dati riconfermati con `execute_sql` (MCP Supabase) alle 18:02.

## Piano del mattino · 2026-09-01 06:25

**In una riga:** il server è ripartito da solo, ma il sito vero resta spento per il dominio sbagliato — è questo il tappo da togliere oggi.

**Le 3 cose di oggi**
1. Rimetti online il sito vero. Il dominio `mycity-marketplace.com` punta ancora ai vecchi server, spenti da un mese. Senza questo, anche un pagamento riuscito non diventerebbe mai un ordine: manca una chiave che il sito usa proprio in quel momento.
2. Sblocca i pagamenti con carta di Pane Quotidiano. È l'unico negozio vero, e da tre settimane non può ancora incassare.
3. Applica le quattro migrazioni ferme sul database. Sono pronte, mancano solo in produzione: senza di loro il checkout può rompersi al primo cliente vero.

**Serve da te**
- Sposta il dominio su Vercel e aggiungi le due chiavi mancanti (i passi esatti sono nella card in "Da approvare").
- Un sì per far partire i pagamenti di Pane Quotidiano.
- Un sì per applicare le quattro migrazioni al database.

**Dettagli tecnici**
- Card `#154`, `#155`, `#182`, `#184` in AZIONI-IN-ATTESA. Card `#168` corretta oggi: il fermo del server risulta superato dalle tracce dei commit automatici del 31/8 e dell'1/9.
- Business riverificato con query diretta: 0 ordini pagati su 1, stallo 69 giorni. Sito pubblico HTTP 503 (verifica-sensori.mjs, 1/9 06:01).

## Punto di mezzogiorno · 2026-09-01 12:00

**Le 3 priorità del mattino:**
1. ❌ **Rimetti online il sito vero** (`#154`/`#155`). È ancora giù, HTTP 503. Dominio e chiavi Vercel aspettano la tua firma.
2. ❌ **Sblocca i pagamenti carta di Pane Quotidiano** (`#182`). Invariato. I tre interruttori Stripe restano spenti.
3. ❌ **Applica le quattro migrazioni al database** (`#184`). Invariato. Non hai ancora scelto quale delle due strade preferisci.

**Correzioni di rotta:** nessuna urgenza nuova. Il quadro è identico da stamattina. È il nono controllo di oggi con lo stesso risultato. L'unico negozio vero resta a zero ordini pagati da 69 giorni.

Una cosa in più, non una nuova priorità. Ho cercato la fonte del comando ricorrente della card `#188` (il controllo "negozi in calo" che si ripete ogni giorno a vuoto). Ho guardato l'elenco delle sveglie programmate in questa sessione: vuoto. Ho cercato la parola «PLAYBOOK» in tutti gli script del server: non compare da nessuna parte. Il comando non nasce in questo repository né in questa sessione. Deve vivere fuori da entrambi. Questo è nuovo rispetto alle due richieste precedenti (`#160` il 24/8, `#187` il 27/8): prima nessuno aveva controllato questi due posti.

**Serve da te entro sera:**
- 🔴 Dominio + chiavi Vercel (`#154`/`#155`) — rimette online il sito.
- 🔴 Una parola su come sbloccare i pagamenti di Pane Quotidiano (`#182`).
- 🔴 Una parola su come applicare le quattro migrazioni (`#184`).
- 🟡 Dimmi dove vive il comando ricorrente `#188`. Ho escluso due posti. Non ne ho altri da controllare da qui.

**Dettagli tecnici** (opzionale) — dati riusati dal giro delle 11:56, quattro minuti prima di questo passaggio. `coerenza-fatti.mjs` pulito: 41 fatti, 0 copie vecchie. Business bit-per-bit identico dal 24/6. Sito HTTP 503, 219 giri ciechi. Nessuna nuova query pesante sul business in questo passaggio: la macchina è in letargo SOPRAVVIVENZA (quota AI oltre soglia), si taglia il volume non la verità. La ricerca su `#188` è stata l'unica indagine nuova: `CronList` (vuoto) + grep di «PLAYBOOK» su `cervello/vps/*.sh` e `cervello/worker.sh` (nessun risultato).
