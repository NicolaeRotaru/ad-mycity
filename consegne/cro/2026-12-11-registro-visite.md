---
data: 2026-12-11 12:15
reparto: cro
lavoro: t-eaac27 «Riaccendi il registro delle visite, fermo dal 3 dicembre»
colore: giallo
---

# Il registro delle visite non è rotto: dal 3 dicembre nessuno ha detto sì alle statistiche

## In parole semplici
Il sito salva una «pagina vista» solo per chi accetta i cookie delle statistiche.
Dal 3 dicembre nessuno li ha accettati: 6 visitatori hanno detto no, 0 hanno detto sì.
Per questo il registro delle visite è vuoto, mentre gli accessi continuano: quelli non chiedono il consenso.
Non c'è niente da riaccendere nel codice. Riaccenderlo senza consenso andrebbe contro la legge sulla privacy.

## Cosa cambia per te
Oggi MyCity non sa quante persone aprono il sito. Lo zero del registro non vuol dire «sito deserto».
Vuol dire «nessuno ci ha dato il permesso di contarlo».
Anche a novembre il registro vedeva un solo browser al giorno: il numero di visite non è mai stato vero.

## Cosa devi fare
Decidere se accendere un contatore delle visite senza cookie e senza dati personali (card #340 in coda).
Prima di decidere, leggi il parere del legale qui sotto.

## Cosa non ho verificato
- Non ho provato il sito vero da un browser: la conclusione viene dal codice e dal database.
- Non so se i 6 «no» sono 6 persone diverse: senza consenso il sito non tiene un id del browser.
- Il contatore senza cookie non è costruito: è solo una proposta.

## Le prove, una per una
Ogni numero qui è letto dal database del marketplace l'11/12 fra le 11:05 e le 11:07 UTC (12:05-12:07 ora di Piacenza).

**Le pagine viste si fermano, gli accessi no.**
L'ultima pagina vista registrata è del 3/12 alle 07:04 UTC. Dopo: zero righe.
Gli accessi continuano: 11 accessi il 5/12, 2 il 9/12, 1 il 10/12, 1 l'11/12 alle 09:20 UTC.
Quindi la scrittura nel database funziona: il registro non è «spento» per una chiave mancante.

**Il registro ha sempre visto un solo browser.**
Pagine viste per giorno: 51 pagine il 25/11, 56 pagine il 26/11, 38 pagine il 27/11, 35 pagine il 28/11, poi zero fino all'1/12, 2 il 2/12 (entrambe di robot), 1 il 3/12.
In ognuno di quei giorni c'è un solo id visitatore. Quasi certamente è un browser di casa MyCity, non un cliente.

**Il consenso alle statistiche: 4 sì e 35 no da novembre.**
Nel registro dei consensi, categoria statistiche, dall'1/11 all'11/12:
- sì: 1 il 6/11, 1 il 14/11, 1 il 21/11, 1 il 2/12. Nessuno dopo.
- no: 35 in tutto. 4 il 3/12 e 2 il 7/12, dopo l'ultima pagina vista.
Il sì del 2/12 spiega l'ultima pagina vista del 3/12 alle 07:04. Poi nessun browser con il sì è tornato.

**Anche le viste dei prodotti sono a zero dopo il 3/12.**
La tabella delle viste prodotto ha 0 righe dopo il 3/12 alle 07:05. Anche quella chiede il consenso alle statistiche.

**Il codice fa quello che deve.**
- Nel browser il segnale della pagina vista parte solo col sì alle statistiche.
- Nel server la pagina vista senza sì viene scartata. Accessi e uscite passano senza consenso: sono di sicurezza.
- Se il sì arriva dopo la prima pagina, il segnale parte lo stesso: il tracker ascolta il cambio di consenso.
- Il numero di versione del consenso è 2 dal 20 agosto 2026 e non è cambiato: nessun consenso vecchio è stato annullato a fine novembre.

**Un'ipotesi scartata.** cro aveva pensato che il 28/11 fosse cambiata la versione del consenso, annullando i sì vecchi.
L'AD l'ha controllato nella storia del codice: la versione 2 c'è dal 20/8. L'ipotesi non regge.

## La proposta: contare le visite senza cookie
Serve a sapere quante persone aprono il sito, senza chiedere niente a nessuno e senza seguire nessuno.
Come funziona: per ogni pagina aperta il server aggiunge +1 a una riga «pagina · giorno».
Esempio: «/store/… · 12 dicembre · 37».
Non salva cookie, IP, browser o id del visitatore. Scarta i robot noti. Nessun dato va a terzi.
Il registro di oggi resta com'è, per chi dice sì: dà il dettaglio, il contatore dà il totale.

### Parere del legale (legale-privacy, 11/12 alle 12:08)
Sì, si può accendere senza chiedere il consenso. Colore giallo, sicuro all'80% circa.
Il perché: la legge chiede il consenso per scrivere o leggere nel telefono del visitatore. Il contatore non lo fa: conta le richieste che il server riceve comunque.
La riga «pagina · giorno · numero» è un dato anonimo, quindi fuori dal GDPR.
Le condizioni, tutte necessarie:
- conta il server quando consegna la pagina, non uno script nel browser;
- i percorsi senza parametri né codici: «/ordine/123» diventa «/ordine/[id]»;
- il browser del visitatore si guarda solo per scartare i robot e non si salva; l'IP non si salva mai;
- nell'informativa e nella cookie policy una frase semplice: «contiamo quante volte si apre ogni pagina, senza cookie né codici che ti riconoscano; vale anche se rifiuti le statistiche»;
- conservazione prudente: 24 mesi; una riga nel registro dei trattamenti.
Torna «da consenso» se si aggiunge un identificativo (anche un'impronta per contare i visitatori unici), se si salvano IP, browser o pagina di provenienza, se lo si incrocia con gli account, se va a terzi o al marketing.
Cosa il legale non ha verificato: non ha potuto rileggere il testo ufficiale del Garante (il sito garanteprivacy.it è bloccato dalla rete di questa sessione) né quello del comitato europeo. I rimandi sono a memoria. La nuova cookie policy va fatta validare da un legale abilitato prima di pubblicarla.

## Un falso allarme da sistemare
Il lavoro t-eaac27 è nato da un controllo che legge «zero pagine viste» come «registro fermo».
Finché il consenso filtra, quel controllo suonerà di nuovo. Andrebbe insegnato a guardare anche i sì del giorno.
Esempio: «0 pagine viste e 0 sì alle statistiche» è normale; «0 pagine viste con 5 sì» è un guasto.

## Dettagli tecnici
- Filtro nel browser: `components/ActivityTracker.tsx:65` e `:110` (`!hasConsent('analytics')`), ascolto del cambio consenso `:123-136`, evento emesso da `lib/consent.ts:168`.
- Filtro nel server: `app/api/track/route.ts:154` e `:168` (`if (category === 'visitor' && !consent.analytics) return rispondi();`).
- Versione: `lib/consent.ts:31` `CONSENT_VERSION = 2`, introdotta da `af96feef` del 2026-08-20 (cercata con `git log -S`).
- Viste prodotto: `components/ProductViewTracker.tsx:72` `consenso: () => hasConsent('analytics')`.
- Query usate (sola lettura, progetto clmpyfvpvfjgeviworth):
  - `select date_trunc('day', created_at)::date, event_type, count(*) from activity_events where created_at >= '2026-11-25' group by 1,2`
  - `select created_at::date, valore, versione_testo, count(*) from consent_log where categoria='analytics' and created_at >= '2026-11-01' group by 1,2,3`
  - `select count(*) from product_views where viewed_at > '2026-12-03 07:05+00'` → 0
- Nessuna modifica al codice del sito: non c'è un guasto da riparare.
