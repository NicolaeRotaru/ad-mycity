---
tipo: passaggio
data: 2026-12-06 01:45
fonte: AD digitale, session_01R8112MMmowu1HtovTXJCYT («Servizi gratuiti e abbonamento»), a 312 mila token su 400 mila
---

# Passaggio dell'AD: il listino nuovo (05-06/12/2026)

## In due righe
Il listino nuovo è nella memoria, nelle proposte e nei social, nella PR ad-mycity#1230 in bozza. Aspettano Nicola quattro risposte. Tre riguardano il sito: le 12 scelte, il sì su circa 150 dollari e ultracode. La quarta riguarda l'ultimo difetto delle proposte: semplifica, restringi o continua.

## In parole semplici
Questo foglio passa il lavoro sul listino nuovo dalla chat dell'AD a una chat nuova.
La chat vecchia era arrivata a 312 mila token su 400 mila. Qui sotto c'è a che punto siamo e cosa deve fare la chat nuova.

## Cosa cambia per te
Le risposte che aspettiamo da te le raccoglie la chat nuova dell'AD. Lei le registra e le passa alla regista del sito.

## Cosa devi fare
Rispondi alle quattro domande scritte in cima, e alla domanda aperta su Caffè di Piacenza più sotto.
A lavoro finito, l'unione della PR la fai tu.

## Cosa non ho verificato
Quando ho scritto, la CI sull'ultimo commit era ancora in corsa: il suo esito non lo so.
Non so neanche quanto ha pagato davvero Caffè di Piacenza per il primo mese: la card dice 200 €, il codice 100 €.

## Lo stato
- **Listino** (05/12 23:00, fatti `pricing.abbonamento`, `sdg.abbonamenti`, `sdg.pagamento`). Gratis per sempre con un limite al mese: una storia al giorno, 15 contenuti, 30 foto e 10 video che SDG fa sul posto, il sito e l'analisi. Abbonamento unico a 100 €/mese, primo mese gratis: dal 06/12/2026 alle 23:05 vale 10 volte la versione gratis, con un limite al mese (tabella in `pricing.abbonamento`).
- **PR ad-mycity#1230**, ramo `ccr-9e357ed9-17njdm`, in bozza. Ultimo commit `a1a5ec95b`. Main è già unito: le schede nuove del registro dei difetti sono AR-1432 e AR-1433. La CI era in corsa sull'ultimo commit; sul commit dell'unione 12 lavori su 14 sono verdi, gli altri 2 annullati dalla spinta dopo.
- **Collaudo**: tre passate, collaudatore separato (agente qa). La terza, firmata da Nicola alle 00:28, chiude 15 punti su 17. Resta un grave: «Abbonamento: 120 € al mese (Glovo vi prende il 30%)» passa nelle proposte e nel foglio della visita, perché in `cervello/listino-registro.mjs` il «:» fa da confine. È il terzo rosso sullo stesso pezzo: decide Nicola.
  - Semplifica (proposta dell'AD e del collaudatore): solo gli importi del listino nelle proposte e nel foglio della visita, come il calendario.
  - Restringi: si unisce così, col caso scritto come limite conosciuto.
  - Continua: quarta passata.
  - Minori aperti: nessuna prova sul legame mappa-registro, sinonimi e varianti del link `/sell`, tre frasi sul pagamento, importi senza €, i falsi rossi di `kit-visita-check` (n.6). Rapporto completo: `LAVORO-APERTO.md`, voce del listino.
- **Card #327** approvata («ok 327», 06/12 00:28). Caffè di Piacenza passa a 100 € dal canone del 27/12. Lo fa la migrazione `999zr` della sessione del sito, col «ok migrazioni» di Nicola. Piano di riserva: se il 20/12 il lavoro grande non è unito, una migrazione piccola solo per il canone.
- **Sessione del sito**: «Listino sito primo», `session_01R8112KUU5ZpHhYeUujS5BK`, etichetta `listino-05-12`. Ha consegnato la mappa (circa 14 $ su 20) e il passaggio per la sua seconda. Al via apre quattro sessioni, ognuna col suo repo come sorgente: «Listino mycity», «Listino SDG», «Listino flussi» e «Collaudo listino». Aspetta dall'AD le risposte di Nicola. La consegna completa (12 scelte, preventivo, punti per repo) è nel messaggio che ha mandato all'AD il 06/12 alle 01:04. Il riassunto per Nicola è nella chat dell'AD.
- **Le 12 scelte**, tutte con proposta «sì» dell'AD. ① gratis basta per uscire dalla demo ② gratis = sito e analisi del vecchio Business (5 pagine), abbonamento = Premium ③ SDG sul posto ogni mese ④ business e premium → abbonamento, base → gratis, canone a 100 su Caffè e sulla prova di Raquel ⑤ disdetta anche nel mese gratis ⑥ nessun limite oltre i quattro numeri ⑦ i limiti restano scritti, non contati dal sito ⑧ Solo MyCity = gratis ⑨ il flusso 20 parte gratis ⑩ primo mese gratis una volta sola e non all'indietro ⑪ i nomi «Gratis» e «Abbonamento» ⑫ un solo prodotto SDG in vetrina, gli altri archiviati.
- **Tetto del sito**: circa 150 $ (fra 110 e 230), 15 milioni di token, 10 agenti, 3 giorni. Partenza proposta dopo il 9/12 alle 02:00, quando si azzera la quota a sette giorni, oggi in avviso.
- **Ultracode**: `create_session` rifiuta il prompt `/effort ultracode` («can't open with "/"»). Le sessioni del codice nascono senza: lo accende Nicola dall'app. La regola 10 di `cervello/sessioni-insieme.md` va aggiornata: è giallo, serve il sì di Nicola.

## Domanda aperta a Nicola
Sulla card 327 l'AD aveva scritto che Caffè di Piacenza ha pagato 200 € per il primo mese. Il codice dice che il primo mese era a metà, cioè 100 €. Lo sa solo Nicola. Dal 27/12 non cambia niente.

## Cosa fa la chat nuova
1. Aspetta le risposte di Nicola, senza ricerche nuove.
2. Alle 12 scelte e al tetto: le registra (DECISIONI, BACHECA, fatti del registro se cambiano) e le manda alla regista del sito con `send_message`.
3. Alla scelta sull'ultimo difetto delle proposte. Con «semplifica» o «continua» lavorano un costruttore, l'agente builder-automazioni, e poi un collaudatore separato, l'agente qa. Con «restringi», la voce va nel registro dei difetti come limite conosciuto, poi la PR passa da bozza a pronta.
4. Quando la CI è verde e il collaudo è chiuso: la PR passa a pronta con `gh api repos/NicolaeRotaru/ad-mycity/pulls/1230/ccr/ready_for_review -X POST`. L'unione la fa Nicola.
