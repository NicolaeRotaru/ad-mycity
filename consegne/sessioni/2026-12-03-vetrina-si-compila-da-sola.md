---
tipo: passaggio-sessione
data: 2026-12-03 12:30
da: AD, sessione «Vetrina azienda marketplace» (session_01R8112NJtSvrXoPqmYPAVGF)
per: la sessione che costruisce la vetrina che si compila da sola (repo NicolaeRotaru/mycity)
stato: pronto, parte al «sì» di Nicola sul preventivo
---

# La vetrina si compila da sola — il quaderno per la sessione

> **In due righe.** Quando un negozio nuovo entra su MyCity, la sua vetrina si riempie da sola coi dati già
> trovati. Al titolare si chiede solo quello che manca. Questo è il foglio per la sessione che lo costruisce.

**In parole semplici.** Oggi il sito riempie nome, tipo, città, indirizzo e posizione. Telefono, orari e descrizione no.

**Cosa cambia per te.** Esempio: Frolla Couture nascerebbe già col telefono 0523 337540 e gli orari dalla mappa libera.
Il titolare confermerebbe con un clic invece di riscrivere tutto.

**Cosa devi fare.** Dire «sì» al preventivo qui in fondo e rispondere alle tre domande. Poi parte la sessione.

**Cosa non ho verificato.** Non ho controllato quali campi trova davvero l'AD su n8n per ogni negozio.
Non ho provato il codice: il lavoro non è ancora partito.

## Dettagli tecnici

## Il punto
Nicola, 2026-12-03 11:53: «C'è un processo che vorrei che fosse standard: deve compilare in automatico la
vetrina del cliente con tutti i dati che si possono recuperare». È la scelta A1 della carta #281, e l'idea
del 29/11 in `LAVORO-APERTO.md`. Primo caso vero: **Frolla Couture**, entrata «Solo MyCity»
(`consegne/clienti/2026-12-03-frolla-couture/vetrina.md`).

## Cosa fa già il sito (letto su main il 3/12, commit e86d72f)
- «Analizza» (`app/api/agente/analizza/route.ts`) legge del link di Maps solo l'indirizzo: **nessun dato di Google salvato**.
  Poi chiede a OpenStreetMap (`lib/agenti/osm.ts`), misura il sito e manda il lavoro all'AD su n8n.
- «Sì, aggiungi» (`app/api/agente/aggiungi/route.ts`) → `attivitaDallaScheda` (`lib/agenti/aggiungi.ts:57`)
  riempie solo **nome, tipo, dettaglio, città, indirizzo, sito**; la posizione da `posizioneDallaMappa`.
- Dopo la risposta, `completaDopoIlSi` (`lib/agenti/completa-dopo.ts`) aspetta l'AD fino a 120 s.
  Completa **tipo, indirizzo e sito**, solo a preventivo aperto. Quello che il titolare ha già scritto non si tocca.
- Il titolare in verifica legge cosa manca in «Dati del negozio» (mycity#408).

## Cosa manca (il lavoro)
1. Portare nel negozio anche **telefono dell'attività, orari, descrizione, social, logo**: trovare le colonne
   vere (`store_hours`, `store_description`, `store_logo`, i canali) e da quali campi della scheda arrivano.
2. **Entra da solo solo il certo** (Nicola, 28/11 15:35): copiato dal venditore, letto su una pagina che porta
   l'indirizzo del negozio, o scritto sulla mappa libera. Tutto il resto resta «da controllare».
3. Il titolare, in «Dati del negozio», vede i dati «da controllare» già scritti e li **conferma con un clic**.
   Gli si chiede solo quello che manca davvero.
4. Mai dati del titolare, solo quelli pubblici dell'attività. Mai dati presi da Google.

## Le domande per Nicola prima del codice (una riga ciascuna)
- Gli orari della mappa libera entrano da soli? Consiglio sì: la regola del 28/11 li conta come certi.
- La descrizione scritta dall'AD resta sempre «da controllare»? Consiglio sì: è un testo nostro, non copiato.
- Il logo preso dal sito del negozio resta «da controllare»? Consiglio sì: l'immagine è sua, la sceglie lui.

## I casi da provare (dato → atteso), prima di costruire
- Mappa libera con orari e telefono → entrano nel negozio, segnati «dalla mappa».
- Telefono trovato solo dall'AD su un elenco → resta «da controllare», non entra.
- Il titolare ha già scritto gli orari → non si toccano.
- Preventivo già accettato → non si scrive niente.
- Negozio «Solo MyCity» e negozio con abbonamento → lo stesso comportamento.

## I paletti
- Le cinque domande di `CONTESTO_BUSINESS.md`: passano (niente app nuova, meno fatica al negoziante,
  vetrina pronta in giorni invece che in settimane). Il messaggio al titolare lo manda Nicola su WhatsApp.
- Quello che si vede nel sito passa dalla skill `armonia`. Collaudo indipendente con due lenti (tocca dati),
  `npm run verify`, `node cervello/radiografia-in-corsa.mjs --repo ../mycity`, poi la PR. Il merge è di Nicola.
- Migrazioni nuove: solo se servono, e in produzione le lancia «Migrazioni a mano» col sì di Nicola.

## Il preventivo
Una sessione, un costruttore e due collaudatori. Stima: 3-5 milioni di token con le riletture, dalle misure
del manuale (80-150 mila per un agente che prova, 50-100 mila per un verificatore) e dai lavori simili del
2/12. Oltre i 5 milioni ci si ferma e si chiede. Al massimo due ondate.

## Da fare a lavoro finito
Rifare la vetrina di Frolla Couture col processo nuovo, se il titolare non ha ancora scritto i suoi dati.
Una riga in `DECISIONI.md`, la voce chiusa in `LAVORO-APERTO.md`, la memoria in una PR su ad-mycity.
