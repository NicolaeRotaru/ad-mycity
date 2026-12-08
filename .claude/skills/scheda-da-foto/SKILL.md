---
name: scheda-da-foto
description: >-
  Aprila appena una sessione riceve la FOTO di un negozio, di un locale o di un'azienda (insegna, vetrina,
  ingresso, biglietto da visita), anche senza una parola, oppure il solo NOME di un'attività con «fai la
  scheda», «scheda di questo negozio», «analizza questa attività», «proposta per [nome]», «preventivo per
  [nome]». Due momenti. ① La PROPOSTA, subito: la sessione legge chi è, cerca sul web indirizzo, telefono,
  sito, social e recensioni, e consegna la SCHEDA per il venditore (cosa ha, cosa non ha, cosa va
  migliorato, potenziale, offerta, domande, obiezioni) e la PROPOSTA per l'azienda (punti forti e deboli,
  bozza del sito, piano editoriale del mese, cosa cambia fra la versione gratis e l'abbonamento, prezzi, come si paga).
  ② Il PREVENTIVO, solo quando Nicola scrive che il TITOLARE ha detto sì («ha detto sì», «vuole aderire»,
  «ha accettato»). Dal 05/12/2026 è FERMO per i servizi: il sito ha ancora le tre fasce di prima, quindi al sì
  ai servizi la sessione lo scrive a Nicola e non fa nascere né manda nessun link. Per «Solo MyCity» (la
  vetrina senza servizi) resta com'è: iscrizione col flusso 20 di n8n e link. «Preventivo per [nome]» da solo
  non basta: fa il primo momento e chiede se il titolare ha già detto sì. Non manda mai niente al cliente.
---

# La scheda del cliente dalla foto

> **Da dove viene.** Nicola, 26/11/2026: «faccio la foto al negozio in cui entreremo … la mando a Claude, una
> nuova sessione, e in automatico deve crearsi la scheda del cliente e fare tutte le analisi … va a cercare i
> suoi social, la via, il numero … Nel preventivo ci deve essere già un piano editoriale, una bozza del sito
> seguendo gli standard, i punti deboli, forti, e tutto quello che possiamo offrire che oggi non ha».
> Prima prova: Ora del Gusto e La Ragazzetta, `consegne/clienti/2026-11-26-*`.

> **I due momenti (Nicola, 26/11/2026, pomeriggio).** «Prima del preventivo si farà la proposta … il
> preventivo lo si crea solo quando si ha l'ok dall'imprenditore che dice sì, voglio aderire … gli daremo
> tramite link, e lui basterà accettare». «Nella proposta si vedono i prezzi», «bisogna spiegare la
> personalizzazione del prodotto in base all'abbonamento», «paga con i contanti per il momento».
> Per esempio: lunedì il venditore fotografa un bar, pochi minuti dopo ha scheda e proposta; giovedì il
> titolare dice sì, Nicola lo scrive in chat, e la sessione fa nascere il link del preventivo. Dal 05/12/2026
> il link è fermo per i servizi, finché il sito non ha il listino nuovo: vedi il secondo momento.

> **Il listino del 05/12/2026 (Nicola, verso le 23:00).** Le tre fasce di prima (Base, Business, Premium,
> primo mese a metà) non si vendono più. I livelli sono due (`pricing.abbonamento`, `sdg.abbonamenti`): la
> **versione gratis**, per sempre, con un limite al mese, e l'**abbonamento** unico da 100 euro al mese, col
> primo mese gratis. Dal 06/12/2026 alle 23:05 anche l'abbonamento ha un limite al mese: vale 10 volte la
> versione gratis (tabella firmata da Nicola). Stare su MyCity resta gratis, col 10% sui prodotti venduti tramite MyCity.

## Le pagine del primo momento, e a chi servono

| Pagina | Per chi | Cosa dice |
|---|---|---|
| `scheda.html` | il venditore, **interna** | in 30 secondi · il gancio per aprire · ha / non ha / da migliorare · i dati con stato e fonte · reputazione · sito e social di oggi · potenziale · offerta e perché · domande · obiezioni · attenzione · fonti |
| `proposta.html` (+ `bozza-sito.html`) | l'azienda | punti forti · dove perde clienti · oggi/con noi · bozza del sito nel telefono · piano editoriale del mese · **cosa cambia fra gratis e abbonamento** · i due livelli coi prezzi · **come si paga** · i primi 30 giorni |

Nella proposta **non** c'è nessun pulsante per accettare o pagare, e nessuna promessa di un link: dice al
titolare che, se gli va, lo dice a chi gli ha portato la proposta, e lo iscriviamo noi. Le cartelle fatte prima del pomeriggio del 26/11 avevano `preventivo.html`:
era la stessa pagina, oggi si chiama `proposta.html`.

Le pagine le scrive **sempre** il programma `cervello/scheda-cliente.mjs`: la sessione scrive solo `dati.json`.
Così due sessioni diverse consegnano la stessa forma, e i controlli non dipendono dalla memoria di chi scrive.

## Primo momento: la proposta

1. **Leggi la foto, o parti dal nome.** Se arriva solo il nome, chiedi la città in una riga se non è
   Piacenza, e salta al passo 2. Nome sull'insegna, tipo di attività, via e numero civico (targhe, cartelli), telefono,
   orari esposti, profili social o QR in vetrina, adesivi che dicono cosa c'è già (Satispay, TheFork, Glovo,
   Deliveroo, Just Eat, Sisal, tabacchi), com'è curata la vetrina. Quello che leggi davvero nella foto è
   `confermato` con `"fonte": "foto"` (nella scheda diventa «foto del venditore»). La foto non si salva nel
   repository: può avere persone o targhe. Se dalla foto non si legge il nome (sfocata, insegna coperta),
   chiedi a Nicola il nome e la via in una riga, e non cercare a caso.
2. **Guarda se c'è già.** `ls consegne/clienti/ consegne/schede/` e, in sola lettura, `profiles` del
   database del sito (`store_name ilike`). Se c'è già una scheda, riparti da quella invece di rifarla.
3. **Cerca sul web.** `WebSearch` in modalità `extended`, in parallelo: «nome città», «nome via», «nome
   instagram / facebook», «nome recensioni», la stampa locale (Libertà, Il Piacenza, PiacenzaSera, Piacenza
   Diario, Piacenza24, Zerocinque23), gli elenchi (Tripadvisor, Sluurpy, Wanderlog, Restaurant Guru,
   Gastroranking). Cerca anche gli **omonimi** e scrivili in «attenzione». Se la misura Google del sito è già
   nel database (`analisi_negozi.sito`), usala.
4. **Scrivi `dati.json`** in `consegne/clienti/AAAA-MM-GG-<nome>/`. Lo schema è quello dei due esempi del
   26/11: copia la forma, mai i contenuti. I testi per il cliente stanno nel blocco `proposta`. Ogni dato
   ha `stato` e `fonte`:
   - `confermato` solo se l'hai letto sulla pagina o sul profilo **dell'attività**, aperto davvero;
   - `da_confermare` se viene da un elenco, un giornale o un riassunto della ricerca;
   - `frammento` se è un indizio incerto o discorde (orari diversi tra elenchi);
   - `non_trovato` se non c'è: valore `null`, nessuna fonte. Meglio un buco dichiarato che un numero inventato.
5. **Scegli il livello** con le tabelle firmate: `agenzia.sito-solo-dove-vale-di-piu` e
   `agenzia.social-come-il-sito` nel registro dei fatti. Dal 05/12/2026 quello che lì vale per Base e Business
   si rilegge sulla versione gratis, quello del Premium sull'abbonamento (proposta dell'AD, da confermare con
   Nicola). In `dati.json` scrivi `"consigliato": "gratis"` oppure `"abbonamento"`.
   I numeri dei due livelli **non si scrivono a memoria**: si leggono da `pricing.abbonamento` nel registro dei
   fatti, o da `FASCE` in `cervello/scheda-cliente.mjs`, che il programma confronta col registro a ogni giro.
   Al 06/12/2026 alle 23:05 sono questi, al mese:
   - **La versione gratis:** SDG passa 1 volta e fa 30 foto e 10 video; 30 storie, una al giorno; 15 contenuti
     (post, caroselli, reel) su Instagram e Facebook; risposte a 10 recensioni e 1 aggiornamento della scheda
     Google; sito fino a 5 pagine con 2 modifiche; 1 rapporto di analisi al mese, con 6 concorrenti e 1 domanda.
     Il piano editoriale ha **esattamente 15** contenuti, e al massimo 10 video.
   - **L'abbonamento** vale 10 volte la versione gratis: SDG passa 2 volte e fa fino a 300 foto e 100 video; fino
     a 300 storie, fino a 10 al giorno; fino a 150 contenuti su Instagram, Facebook, TikTok e Google; risposte a
     100 recensioni e 10 aggiornamenti; sito fino a 7 pagine con 20 modifiche; 1 rapporto a settimana, con 8
     concorrenti e 10 domande. Il piano non può mostrare meno dei 15 contenuti della versione gratis, né più di
     150. Nei testi i numeri dell'abbonamento sono un tetto: «fino a 100 video» va bene, «200 video» no.
   - **Nessuno dei due è illimitato.** «Tutto illimitato» o «senza limiti» detto di un livello ferma la proposta.

   Il programma controlla tutti e due. **La personalizzazione:** in `proposta.su_misura` scrivi una frase per
   OGNI livello (`gratis`, `abbonamento`) che dice cosa riceve in pratica *questo* cliente: il suo sito, i suoi
   temi, le sue foto. Due frasi diverse, solo promesse che il livello mantiene davvero (guarda `FASCE` nel
   programma). Il programma le mette in colonna accanto a sito, piano, foto e analisi di ogni livello. Ferma la
   proposta se ne manca una, se sono uguali, se un livello promette «illimitato», se un numero della versione
   gratis non è quello del registro, o se un numero dell'abbonamento lo supera. Nei testi
   liberi ferma anche i nomi delle tre fasce di prima, il «primo mese a metà» e ogni canone che non sia 0 o 100
   euro al mese. Le cartelle fatte prima del 05/12 con `base`, `business`, `premium` si leggono ancora (Base
   come versione gratis, Business e Premium come abbonamento: chi pagava una fascia passa all'abbonamento, come
   Caffè di Piacenza), ma le frasi coi numeri vecchi vanno riscritte.
   Una quantità che Nicola non ha detto non si scrive nella proposta: nei testi interni si scrive «da
   confermare con Nicola».
6. **Genera e controlla:** `node cervello/scheda-cliente.mjs consegne/clienti/<cartella>`. Deve stampare ✓.
   Se stampa ✗, correggi `dati.json`, mai il programma per farlo passare. Come si paga lo legge dal registro
   dei fatti (`sdg.pagamento`): non scriverlo a mano.
7. **Pubblica le due pagine** con lo strumento Artifact: `scheda.html` (icona `clipboard`) e `proposta.html`
   con `files: {"bozza-sito.html": …}` (icona `document`). Sono private: le vede solo Nicola finché non le
   condivide.
8. **Lascia la traccia:** una riga in `LAVORO-APERTO.md` (sezione dell'agenzia), commit sul ramo della sessione
   e PR (regola `flusso.pr-sempre`).
9. **Rispondi a Nicola** col formato «Il punto adesso»: i due link, il livello consigliato, le 3 domande più
   importanti da fare al titolare, e «Cosa non ho verificato». Ricordagli che, se il titolare dice sì ai
   servizi, per ora l'iscrizione la fa lui a mano: il link del preventivo dei servizi è fermo (secondo momento).

## Secondo momento: il preventivo, solo dopo il sì

> ⛔ **FERMO PER I SERVIZI dal 05/12/2026.** Il preventivo del sito (`app/preventivo/[codice]`,
> `lib/agenzia/preventivo.ts`, repo del sito) mostra ancora le tre fasce di prima e il primo mese a metà, senza
> la versione gratis. Finché il sito non ha il listino del 05/12 (brief per il reparto tech:
> `consegne/sessioni/2026-12-05-listino-gratis-e-abbonamento.md`), quando Nicola scrive che il titolare ha
> detto sì **ai servizi** (la versione gratis o l'abbonamento):
> - **scrivilo a Nicola** in una riga: chi, quale livello, e che l'iscrizione ai servizi per ora la fa lui a
>   mano, in contanti, di persona (`sdg.pagamento`);
> - **non** far nascere il link col flusso 20 per i servizi, **non** mandare nessun link e **non** scrivere al
>   titolare di premere «Accetto il preventivo»: accetterebbe un listino che non esiste più;
> - lascia la traccia del passo 5 qui sotto, con `"livello"` e `"iscrizione": "a mano, link fermo"`.
>
> Per **«Solo MyCity»** (la vetrina su MyCity senza servizi, gratis col 10% sui prodotti venduti tramite
> MyCity) il secondo momento resta com'è: i passi da 1 a 4 qui sotto, e il titolare sceglie «Solo MyCity» sulla
> pagina del link.

Parte **solo** quando Nicola scrive che il titolare ha detto sì. Mai prima, nemmeno «per avere il link pronto»:
iscrivere l'attività scrive sul database vero (🟡), e il sì di Nicola è la firma. Fino al 26/11 Nicola chiamava
«preventivo» anche la proposta: se scrive «fai il preventivo a [nome]» senza dire che il titolare ha accettato,
fai il primo momento e chiedi in una riga: «Il titolare ha già detto sì? Se sì, faccio nascere il link».

1. **Ritrova la cartella** del cliente in `consegne/clienti/`. Se non c'è, prima si fa il primo momento.
2. **Prendi i dati per l'iscrizione:** `node cervello/scheda-cliente.mjs consegne/clienti/<cartella> --iscrizione`.
   Stampa solo dati pubblici dell'attività: nome, città, tipo, l'indirizzo se trovato, il sito solo se è uno,
   confermato e letto sul sito stesso. Si ferma se trova un numero di telefono o un'email nei testi, e se la
   proposta non passa i controlli (prima si sistema quella).
3. **Iscrivi l'attività col flusso 20 di n8n** («20 · Iscrivi il cliente in MyCity», `s5vKU6Ml8PUjwn29`). Si
   avvia solo da un altro flusso: come il 25/11 per La Ragazzetta, crea un lanciatore una tantum che lo chiama
   con quei dati, avvialo **una volta** e archivialo subito (DECISIONI, 25/11 16:17). Il sito crea il negozio
   nascosto, senza accesso, e il **link col preventivo**; Nicola riceve l'avviso su Telegram. Se l'attività
   c'è già, MyCity risponde «era già in MyCity» e non fa doppioni.
4. **Il link lo manda Nicola**, da Admin → Preventivi col link, solo per «Solo MyCity» finché il listino del
   sito è quello di prima (vedi il riquadro sopra). Il titolare lo apre, lascia la sua email e sceglie «Solo
   MyCity». Per i servizi, quando il sito avrà il listino del 05/12, **si paga in contanti, di persona**
   (`sdg.pagamento`): sul sito il pagamento online è spento (`lib/agenzia/pagamento-servizi.ts`, repo del sito).
5. **Lascia la traccia:** in `dati.json` aggiungi `"adesione": {"data": "AAAA-MM-GG HH:MM", "livello": "gratis|abbonamento"}`,
   una riga in `DECISIONI.md` (🟡, iscrizione chiesta da Nicola) e in `LAVORO-APERTO.md`.

## I paletti

- 🟢 foto, ricerca, `dati.json`, pagine, pubblicazione privata. 🟡 iscrivere l'attività su MyCity (flusso 20):
  solo dopo che Nicola scrive che il titolare ha detto sì, e dal 05/12/2026 solo per «Solo MyCity» (per i
  servizi il link è fermo finché il sito non ha il listino nuovo). 🔴 mandare qualunque cosa al cliente o al titolare:
  mai da qui.
- Mai scritture nel database. Mai dati personali del titolare o dei clienti (nomi, telefoni privati, email):
  solo i recapiti pubblici dell'attività.
- Nei contenuti proposti mai gioco (Sisal, scommesse) né tabacco: in Italia la pubblicità è vietata.
- Nella proposta il 10% sui prodotti venduti tramite MyCity resta anche con l'abbonamento (`pricing.commissione`, 26/11): mai scrivere «nessuna percentuale». Sulle vendite al banco non si prende niente.
- Nella bozza del sito mai prezzi (stessa regola del sito, `lib/agenzia/bozza-sito-ad.ts`), e ogni testo è
  «da confermare dal titolare»: il nastro in cima lo dice.
- Prima dell'abbonamento solo fonti pubbliche e gratuite, guardate come le vede chiunque senza accesso. Le
  scelte di Nicola su questo valgono più di questa riga.
- La scheda per il venditore **non** è la scheda del cliente che riempie la vetrina MyCity: quella resta dopo
  l'abbonamento (`agenzia.analisi-e-scheda`).

## Il limite della rete (26/11/2026)

L'ambiente «Default» lascia passare solo n8n e i pacchetti: `WebFetch` e `curl` sulle pagine dei locali
rispondono 403. Il 26/11 Nicola non ha aperto la rete. Quindi, oggi, `WebSearch` funziona e le pagine no:
quasi tutto esce `da_confermare`, e social, scheda Google e recensioni si vedono solo nei riassunti. Se la rete
viene aperta, i passi 3 e 4 restano uguali: si aprono le pagine trovate e quello che si legge sull'attività
diventa `confermato`. Non chiedere di nuovo di aprire la rete nella stessa sessione se Nicola ha detto no.
