---
tipo: quaderno di bordo
data: 2026-11-29 15:45
fonte: AD, chat con Nicola del 29/11 (15:05-15:35)
fatto: clienti.archiviazione (registro-fatti.json)
---

# Il tasto «Archivia attività»: il quaderno del lavoro

> Di cosa parla: il tasto che, quando un'attività non diventa cliente, spegne tutto in un colpo senza cancellare niente. Serve alla sessione che lo costruisce: c'è tutto quello che le serve, senza rileggere la chat.

**In breve.** Chi dice no esce dalla vetrina con un clic, e il suo lavoro resta. Niente si cancella.

**In parole semplici.** Un esempio: Movida Cafè dice no. Oggi «Elimina» lo toglie dal sito, ma il foglio, il Drive e n8n tengono tutto, sparso. Il tasto nuovo spegne ogni pezzo insieme e non cancella niente.

**Cosa cambia per te.** Il no di un'attività si segna con un tocco, col motivo. Il suo lavoro resta pronto da riusare.

**Cosa devi fare.** Per ora niente: aspetti le richieste di unione della sessione che lo costruisce.

**Cosa non ho verificato.** Il tasto non esiste ancora: qui c'è solo il piano.

## Cosa ha deciso Nicola (29/11 verso le 15:35)
1. Un'attività che non diventa cliente, o che smette, **si archivia, non si cancella**. Il lavoro fatto si tiene per riusarlo e per imparare.
2. Dopo **6 mesi** di archivio si tolgono da soli i dati personali del titolare. Il lavoro resta, senza la persona.
3. Tutto continua a partire al sì del titolare (fatto `agenzia.lavoro-all-accettazione`, non si tocca).

## Perché serve (il difetto di oggi)
«Elimina» cancella davvero nel sito. Il codice sta in `mycity/app/api/admin/users/[id]/delete/route.ts`, che chiama `cancellaAccount` in `lib/account/cancellazione.ts`. Cancella 40 tabelle legate a `profiles` con CASCADE: `bozze_sito`, `schede_clienti`, `analisi_negozi`, `ordini_sdg`, `preventivi_con_codice`, `abbonamenti_servizi` e altre. Fuori dal sito non avvisa nessuno. Il 29/11 alle 14:47 Nicola ha cancellato 6 venditori. Restano 4 righe nel foglio «Social Clienti» (luna-rossa-pizzeria, prova-sdg-attivita, movida-cafe, osteria-carducci), le loro cartelle Drive e 11 lavori nella tabella n8n «Schede per il venditore» (`Stmyk8hvuUYE2sHa`). **Quelle 11 righe sono l'unica copia del lavoro: non toccarle.**

## Cosa costruire
**A · Sito (`NicolaeRotaru/mycity`)**
- Migrazione: tabella `attivita_archiviate` (id_attivita FK `profiles` ON DELETE CASCADE, archiviata_il, archiviata_da, motivo, nota, riaperta_il), con la storia di archivia e riapri. `negozio_in_vetrina` (migrazione 709) risponde falso per un'attività archiviata.
- Rotte `POST /api/admin/users/[id]/archivia` (motivo + nota facoltativa) e `.../riapri`, con `withAdminAuthRateLimit` e `writeAudit` come `delete`. Archiviare vuol dire: vetrina e `/sito/[indirizzo]` non più serviti, accesso bloccato in modo reversibile, `fermaInContanti`, un avviso a n8n. Riaprire rimette tutto com'era. Un amministratore non si archivia.
- Avviso a n8n: `N8N_ARCHIVIO_WEBHOOK_URL`, sullo stampo di `lib/agenzia/flusso-n8n.ts`. Se manca è spento, e non blocca mai l'archiviazione.
- `app/admin/users/page.tsx` (bottoni alle righe ~902-912 e ~1004-1010): per i venditori «Archivia» prende il posto di «Elimina». La conferma chiede il motivo con un tocco (prezzo · non interessato · tempi · altro) più una nota facoltativa. Una scheda «Archiviati» mostra «Riapri» e, in piccolo, «Cancella per legge»: è la vecchia cancellazione, solo su richiesta della persona. Gli altri ruoli restano come sono.
- I 6 mesi: un giro notturno prende le attività archiviate da più di 6 mesi e mai riaperte. Toglie la persona e tiene il lavoro. Niente `deleteUser`, perché la cascata cancellerebbe il lavoro: accesso chiuso per sempre, email e telefono del titolare sostituiti, campi personali del profilo azzerati. Analisi, bozza del sito, piano e scheda restano. Il confine fra persona e lavoro lo verifica `legale-privacy` prima di unire.
- Una pagina admin «Archivio» elenca le archiviate col motivo e i link al loro lavoro. È la base del riuso.

**B · n8n (`NicolaeRotaru/N8N`, regole in `flussi/LEGGIMI.md`)**
- Flusso nuovo «32 · Archivia cliente». Riceve un webhook POST dal sito, con un segreto. Cerca la riga in `Clienti` per id MyCity o per chiave. Controlla prima se il flusso 26 scrive l'id: se non lo scrive, aggiunge la colonna in fondo e la riempie per le 7 righe. Mette `attivo=no`, `risposte_automatiche=no`, e `stato=archiviato` con `archiviato_il` (colonne nuove in fondo, nessuna rinominata). Nel Calendario, i contenuti futuri non ancora usciti passano ad «archiviato». Su Drive sposta la cartella (appProperties `cliente`=chiave) in «Archivio clienti» sotto `CARTELLA_RADICE_CLIENTI`: cambia solo i parents, non cancella mai. Manda un messaggio a Nicola su Telegram. «Riapri» fa il contrario.
- Accetta anche la sola chiave, per le 4 attività che nel sito non ci sono più.
- Nasce spento. Si prova sulla riga prova-sdg-attivita, si accende (🟡, avvisa Nicola), poi archivia le altre 3 rimaste.

## Le prove (dato → atteso), rosse sul codice di oggi
1. Archivio un venditore in demo: non è in vetrina, il suo sito non si apre, non entra, il contanti è fermato, c'è la riga nel registro e n8n riceve `archivia`. Bozza, scheda, analisi e ordine SDG ci sono ancora (oggi «Elimina» li toglie: è la prova rossa).
2. Riapro: tutto torna com'era.
3. Senza `N8N_ARCHIVIO_WEBHOOK_URL`: l'archiviazione riesce lo stesso, e il log scrive «spento».
4. Archiviata da 6 mesi e un giorno: niente dati della persona, lavoro presente. Da 5 mesi: intatta. Riaperta: intatta.
5. Un amministratore non si archivia. Il limite delle 20 richieste all'ora vale come per `delete`.
6. «Cancella per legge» c'è solo nella scheda «Archiviati», con una conferma esplicita.

## Regole del lavoro
- Skill `armonia` per i pezzi che si vedono. Skill `collaudo` con due lenti, dati e permessi: chi costruisce non collauda. `npm run verify` e `node cervello/radiografia-in-corsa.mjs --repo ../mycity` prima della PR.
- PR in `mycity` e in `N8N`, unione di Nicola. **La migrazione sul database vero è 🔴**: si prepara, non si applica. In Drive e nel foglio non si cancella niente.
- Preventivo: una sessione, da 1 a 1,5 milioni di token, 2 collaudatori. Oltre i 2 milioni ci si ferma e si chiede.
- Il riuso vero (l'AD che usa come esempi le archiviate dello stesso tipo, e i motivi del «no» nel quaderno delle vendite) è il passo dopo, non questo lavoro.

## Stato adesso
- [ ] A sito · [ ] B n8n · [ ] collaudo · [ ] PR aperte · [ ] 4 righe rimaste archiviate
