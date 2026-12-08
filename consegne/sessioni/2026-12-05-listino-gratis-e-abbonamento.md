---
tipo: quaderno
data: 2026-12-05 23:35
fonte: AD digitale, session_01R8112MMmowu1HtovTXJCYT
stato: aspetta il via di Nicola («via al sito»)
---

# Il listino nuovo nel sito, in SDG e nei flussi — quaderno di bordo

> **In breve.** I servizi diventano gratis con un limite al mese, oppure c'è un abbonamento solo da 100 euro.
> Questo foglio serve alla sessione che porta il cambio nel codice, e parte solo col tuo via.

## In parole semplici
Il 05/12/2026 verso le 23:00 Nicola ha cambiato il listino dei servizi. Il registro dei fatti lo dice già. Il sito MyCity,
il sito di SDG e i flussi n8n hanno ancora le tre fasce Base, Business e Premium. Questo quaderno è il brief della
sessione che le porta sui due livelli nuovi. Tiene solo lo stato di adesso.
Per esempio: il canone di Caffè di Piacenza oggi è di 200 euro al mese, e da quello che parte il 27/12 scende a 100.

## Cosa cambia per te
Finito il lavoro, chi apre il sito MyCity o quello di SDG vede due livelli e non più tre fasce.
Lo stesso vale per i flussi n8n, come quello che prepara le bozze degli abbonamenti.

## Cosa devi fare
Scrivi «via al sito» quando vuoi far partire la sessione.
Nel suo primo messaggio ti porta le quattro scelte qui sotto e il preventivo, da confermare prima del codice.
Restano tue anche l'unione delle richieste e il deploy, e le migrazioni partono solo col tuo «ok migrazioni».

## Cosa non ho verificato
L'elenco dei file qui sotto è stato letto il 05/12 alle 23:30 e non è completo: è il giro di mappa a dare quello esatto.
Il flusso 20 di n8n, quello dell'iscrizione, non è ancora stato riletto.

## Il listino (unica fonte: `registro-fatti.json`, fatti `pricing.abbonamento` e `sdg.abbonamenti`)
- **Gratis**, per sempre, con un limite al mese: una storia al giorno, 15 contenuti al mese, 30 foto e 10 video al mese
  che SDG va a fare sul posto (con l'AI accanto), il sito web fatto bene, l'analisi di mercato e di business, il resto.
- **Abbonamento** unico: 100 euro al mese, primo mese gratis. Dal 06/12/2026 alle 23:05 ha un limite al mese anche lui: vale 10 volte
  la versione gratis (tabella in `pricing.abbonamento`), non è «tutto illimitato». Nessun vincolo, disdetta a 30 giorni, contanti.
- Restano: MyCity gratis col 10% sui prodotti venduti tramite MyCity. SDG, che prima si chiamava scattiDG, ha l'abbonamento
  incluso. Anche Tropico Latino ce l'ha incluso. Caffè di Piacenza passa da 200 a 100 euro dal canone che parte il 27/12 (card #327).

## Le scelte prima del codice (regola ②): proposte dell'AD, da far confermare a Nicola nel primo messaggio
1. La versione gratis basta per uscire dalla demo, con l'approvazione dell'admin? Proposta: **sì**.
2. Nella versione gratis, sito e analisi sono quelli che dava il **Business**: sito a 5 pagine, 6 concorrenti, rapporto ogni mese.
   Nell'abbonamento sono quelli del **Premium**: 7 pagine, 8 concorrenti, tutto ogni settimana, modifiche quando chiede.
3. SDG va sul posto **ogni mese** per le 30 foto e i 10 video della versione gratis, o una volta all'iscrizione?
   L'AD l'ha registrato come ogni mese (risposta di Nicola), ma non l'ha detto con quella parola.
4. Le righe già nel database: `business` e `premium` diventano `abbonamento`, `base` diventa `gratis`? E chi non ha
   nessuna riga è già «gratis» senza scriverla? Proposta: sì e sì.

## Dove vivono le tre fasce (letto il 05/12 alle 23:30)
- **mycity**: `lib/agenzia/preventivo.ts` (`FASCE` riga ~142, `canonePrimoMese` riga ~484, `LISTINO`, sovrascrivibile da
  `site_settings.agenzia`); 53 file fuori dai test usano `FASCE`, circa 150 file nominano le fasce. Da guardare per primi:
  `lib/agenzia/etichetta-piano.ts`, `abbonamento-di-sdg.ts`, `abbonamento-contanti.ts`, `abbonamento-attivo-n8n.ts`,
  `mese-del-canone.ts`, `cassa-servizi.ts`, `lib/agenzia/sito-finito/standard.ts`, `analisi-standard.ts`, `rapporto.ts`,
  `components/products/AttivaAbbonamento.tsx`, la demo (`public.negozio_in_vetrina`, migrazione 709), la tabella
  `abbonamenti_servizi` (colonne `fascia`, `canone_centesimi`). I tre abbonamenti di SDG sono anche **servizi in vetrina**
  (migrazione 999g): vanno archiviati, mai cancellati.
- **N8N**: `flussi/19-bozze-abbonamenti/codice/prepara-bozze.js`, con le bozze dei 3 abbonamenti.
  Poi `flussi/16-nuovo-cliente-da-mycity/codice/fatti-componi.js` e `fatti-profili-concorrenti.js`.
  Il flusso 20, quello dell'iscrizione, va riletto.
- **SDG**: `src/content/abbonamenti.ts`, `src/app/abbonamenti/page.tsx`, `src/app/servizi/page.tsx`, `src/content/faq.ts`,
  `passi.ts`, `servizi.ts`, `come-lavoriamo/page.tsx` (la SDG#3 aveva messo i tre prezzi del 2/12).
- **ad-mycity, ancora a tre fasce:** `cervello/modelli/piano-editoriale-fasce.json` e `cervello/piano-editoriale.mjs` (il piano editoriale per fascia, non leggono il registro).
- **ad-mycity**: già fatto nella stessa proposta del registro: `cervello/scheda-cliente.mjs`, `cervello/kit-visita-check.mjs`,
  le tre proposte del 26/11, i testi social di gennaio. Restano da ridisegnare le grafiche già montate coi prezzi.

## Come si lavora
- Prima un **giro di mappa** piccolo: elenco esatto dei punti da cambiare, per repo, con le prove che diventano rosse.
  Da lì il preventivo con le misure (regola ㉖), prima di toccare il codice. Oltre 2 milioni di token o 12 agenti si chiede.
- Una funzione, al massimo due ondate. Chi costruisce non collauda: vale la skill `collaudo`, con due lenti perché tocca soldi.
  Ogni pagina che si vede apre la skill `armonia`. Prima di consegnare `node cervello/radiografia-in-corsa.mjs --repo ../mycity`.
- Rami: `ccr-…` o `claude/…` nei tre repo, una PR per repo, **niente unione e niente deploy**: la firma è di Nicola.
  Le migrazioni partono solo con il suo «ok migrazioni». Il canone di Caffè di Piacenza si cambia lì, mai a mano.
- Testi al titolare sul lato SDG: «la tua attività» (`sdg.lessico`). Prezzi letti dal registro, mai a memoria.

## Prossimo passo
Nicola scrive «via al sito» → l'AD apre la sessione con questo quaderno come brief e porta prima le 4 scelte e il preventivo.
