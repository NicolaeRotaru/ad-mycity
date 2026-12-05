---
data: 2026-12-05 08:16
tipo: domande per Nicola della campagna dei difetti del sito del 4/12
---

# Le voci che aspettano Nicola

## In parole semplici
Questa pagina raccoglie le voci che un riparatore non può chiudere da solo.
Nell'onda 1 ne sono uscite 32: 26 aspettano una scelta di Nicola, 6 non sono codice.
Sono fuori dall'onda C e non si pagano: entrano in un'onda solo dopo la risposta di Nicola.
Per esempio: R01-002 è il bloccante «ogni unione su main va online senza aspettare la CI».
Per chiuderla bisogna spegnere il rilascio automatico di Vercel, e quella scelta è di Nicola.

## Cosa cambia per te
Ogni risposta fa entrare una voce in un'onda successiva.
Le porta a Nicola l'AD, quando vuole lui: la regia non si ferma per queste.

## Cosa devi fare
Chi la legge: l'AD, che porta queste domande a Nicola quando lui vuole (messaggio dell'AD alla regia del 5/12 alle 08:00).
La card «Rispondi alle domande sui difetti del sito» è in AZIONI-IN-ATTESA.md dal 2026-12-05 08:40.
Niente adesso. Quando Nicola risponde, la risposta va in un file per `perimetro --risposte`.

## Cosa non ho verificato
I testi qui sotto sono le note dei riparatori dell'onda 1, accorciate.
Non li ho riletti sul codice di main del sito @ ffc6eae5eeae.

## Dettagli tecnici

### Aspettano una scelta di Nicola (26)
- **R01-002** (bloccante): ogni unione su main pubblica in produzione senza aspettare la ci
  DETTO CHIARO: unendo questa voce la produzione va online solo dopo la CI verde, e non più a ogni unione. Oggi non si può: con "main": false e l’interruttore spento il sito non lo pubblicherebbe NESSUNO. Ordine (in cima a deploy-dopo-ci.yml, passi 1-5): segreti → database (docs/migrazioni-baseline-produzione.md se mancano più di 20 migrazioni) → Run workflow a mano su main, verde con «✅ Il sito risponde» → variabile…
- **R02-007** (grave): la consegna è un incasso di mycity, ma per quei soldi non nasce nessun documento fiscale e i termini mandano il cliente a chiedere la fattura al negozio
  Resta solo la nascita del documento fiscale: è una scelta di regime, non va inventata.
- **R01-004** (minore): zod, resend, @sentry/nextjs, minimatch e glob, librerie che vanno nel sito, hanno 10 avvisi pubblici di npm audit (zod alto) che si chiudono solo con aggiornamenti che rompono
  Il lock non è mio: qualunque strada passa da package-lock.json (serve_file_altrui per chi lo possiede: rigenerarlo con npm install dopo aver cambiato in package.json "zod": "^4.6.7", "@hookform/resolvers": "^5", "resend": "^6.42.0" e la versione di @sentry/nextjs scelta). A parte, fuori da questa voce: npm audit fix SENZA --force, che cambia solo package-lock.json e nessuna versione maggiore, chiude altri 3 avvisi…
- **R01-010** (minore): con il rilascio automatico acceso il ritorno indietro automatico non scatta quasi mai
  DETTO CHIARO, cosa cambia per la produzione unendo questa voce (la stessa diff della voce sulla produzione che aspetta la CI: vercel.json "main": true → false, più le due righe del cartello in deploy-dopo-ci.yml:315 e :329-330 e la prova altrui il-rilascio-che-non-ha-provato-niente-non-esce-verde.test.ts:79-88): Vercel non pubblica più da solo; la produzione va online solo dopo la CI verde, dal lavoro «Rilascio dopo…
- **R02-012** (minore): senza la casella vera, l'unico recapito del titolare nell'informativa e nella cookie policy è il modulo web
  Con la casella, la PEC o la sede su Vercel, il secondo canale compare da solo. Serve ripubblicare il sito.
- **R02-014** (minore): l'informativa non dice quanto teniamo i messaggi dei contatti e della chat, e per l'email con l'iban scrive «finché non la cancelliamo»
  Quanto teniamo nella casella dell'assistenza l'email con l'IBAN del rimborso, la copia per email dei messaggi dei Contatti e l'avviso interno del rimborso? Serve un numero (es. N mesi dal bonifico) da scrivere in lib/privacy/iban-per-email.ts:37 e :52 al posto di «finché non la cancelliamo».
- **R02-015** (minore): il campo città della cassa è testo libero
  Quali comuni (con i CAP) deve accettare il campo città della cassa? Oppure resta libero e la zona la decide solo il raggio di 5 km dal negozio?
- **R02-016** (minore): le domande sotto i prodotti si pubblicano subito, non si possono segnalare una per una e nessuno può toglierle
  Due parti su tre erano già sulla base. Si segnalano una per una: components/ProductQA.tsx:310-314 (Segnala tipo="domanda") e app/api/segnalazioni/route.ts:39,225. Si tolgono: ProductQA.tsx:248-257 (l'admin nasconde; l'autore cancella) e app/admin/segnalazioni/page.tsx:209-229 (accolta = nascosta). Verde: npx vitest run tests/unit/riparazione-r18-domanda-segnalabile.test.tsx…
- **R03-005** (minore): i termini chiamano i tempi di consegna «stimati e non vincolanti», mentre in cassa il cliente sceglie la sua fascia oraria
  La fascia oraria scelta in cassa è un impegno (termine pattuito, art. 61 Cod. Cons.: allora §6 in lib/legal/promessa-cliente-assente.ts:240-242 e §13(b) in app/terms/page.tsx:414 vanno riscritti, con annullamento e rimborso se la fascia salta, che oggi il codice non fa) o resta indicativa (allora «in giornata, nella fascia oraria che scegli» in lib/promesse-pubbliche.ts:180 e «scegli quando ricevere» in…
- **R05-006** (minore): il codice pgrst204 su una colonna della 124 ora fa scattare il ripiego per tutti: con la cache dello schema di postgrest vecchia, la scrittura salta gross_total_cents anche a migrazione applicata
  Il difetto c'è ancora sulla base: lib/db/migrazione-124.ts:133 (nominaUnaColonna124; il ramo del PGRST204 a :144 conta anche COLONNE_124) e :165-178 (conRipiegoSchema scrive l'errore nel registro ma esegue lo stesso senzaNuovo()). Dal solo PGRST204 non si distingue una colonna che manca da una memoria dello schema indietro, e conRipiegoSchema non ha un collegamento al database per controllare. Provato senza commit:…
- **R05-007** (minore): la scrittura della contestazione vinta toglie il numero del tentativo del bonifico anche quando a mancare è solo la cache di postgrest
  Il collaudo (qa Q3, giudizio pieno, rompe_altro) ha visto che con la correzione lib/stripe/webhook/rimborso-respinto-dalla-banca.ts:202, con la memoria vecchia di PostgREST, risponde 500 a ogni ripetizione: il rimborso respinto non si registra e nessun amministratore è avvisato (l'avviso parte dopo, :215); senza la 124 resterebbe bloccato per sempre; in dispute.ts:398 e :446 il gruppo ['payout_tentativo']…
- **R05-010** (minore): due migrazioni citano una migrazione 426 sui profili che nel deposito non c'è
  Si concede la deroga per cambiare solo il commento «migrazione 426» → «migrazione 541» in 422:8 e 425:16, riallineando l'md5 registrato per le due, o si lascia com'è (nessun comportamento cambia)?
- **R05-012** (minore): il finto clienteavvisi è riscritto in quattro posti e la prova da 1033 righe mescola rotte, notte e una scansione del sorgente
  Si concede che la prova chi-vuole-cancellarsi-… perda asserzioni spostando rotte e notte in due file nuovi, con i vi.mock comuni in un aiuto, o si chiude la voce così?
- **R07-016** (minore): un negozio entrato gratis che poi prende un abbonamento tiene scheda e pagella aperte senza pagare
  Il difetto c'è ancora. lib/agenzia/solo-mycity.ts:68: con conAbbonamento vero segnaSuMyCity scrive solo su_mycity e lascia visibile_senza_abbonamento com'è. Il file è identico in aa6954b e in ce8852a. Se la risposta è «torna falso», la cura è in quella riga: { visibile_senza_abbonamento: false } anche nel ramo con l'abbonamento. Su main quel ramo lo usa anche /sell (app/api/seller/apply/route.ts:238 di ce8852a), e…
- **R08-004** (minore): ferie salvate con l'editor di prima su 3 giorni o meno: il negozio resta aperto a qualunque ora
  Nessuna modifica: la soglia è una regola di business. Abbassarla rende «chiuso sempre» anche un negozio con 1-2 giorni vuoti per sbaglio (la regola «due giorni vuoti = non lo so» è fissata da tests/unit/ferie-con-la-domenica-mai-scritta-ferma-gli-ordini.test.ts:51-55). Riguarda solo dati del vecchio editor: quello di oggi scrive sempre 7 giorni, e per {fri:[],sat:[],sun:[]} mostra «Non impostato» e «per ora il…
- **R08-005** (minore): in admin «contanti da ritirare» resta per sempre: manca «incassato» e il promemoria del mese
  Nessuna modifica: il difetto c'è ancora (app/admin/preventivi/page.tsx:102; app/api/admin/abbonamenti-in-contanti/route.ts esporta solo GET). Le risposte decidono la regola: senza, sarebbe una scelta di soldi presa da me. Nemmeno il solo promemoria si fa nei file R08: senza «incassato» direbbe «da ritirare» ogni mese anche per i mesi incassati. Bozza da usare dopo le risposte (scritta supponendo annullo con riga,…
- **R08-006** (minore): un tasso di conversione fra il 50% e il 99% resta verde anche se gonfiato dal consenso ai cookie
  La voce stessa dice che la soglia è una scelta di Nicola, e nel registro dei fatti non ce n'è una. Con la soglia decisa la modifica è in app/seller/analytics/page.tsx:371-374 (file R08): sopra la soglia color 'accent' e nel delta «dato forse gonfiato: conta solo chi accetta i cookie», con una prova sulla tessera.
- **R08-007** (minore): la pagina clienti del negozio mostra solo i nomi, senza contatti né esportazione, e consiglia offerte che non si possono mandare
  Il commento di :222 dice ancora «il riquadro qui sopra lo invita a mandare offerte», ma è solo un commento nel codice, non si vede.
- **R09-004** (minore): ogni pagina scarica due caratteri in corsivo che quasi nessuna pagina usa
  Sulla base Fraunces è già preload:false (25/11), quindi il suo corsivo si scarica solo dove serve: metà della voce è già chiusa. Resta Inter, precaricato con i due file. Provati: togliere italic da Inter (rompe la regola del 3/9 sul corsivo vero) e preload:false su Inter (rompe il caso «il dritto resta precaricato» della stessa prova). Nessuna modifica nel ramo.
- **R09-005** (minore): il precarico proposto nel layout pesa su ogni pagina (costo dichiarato, da far decidere a chi lo applica)
  app/layout.tsx:39-43, :241, :301-319 (entrato con #368). Quei dati servono a menu, piede e vetrina di ogni pagina, quindi non c è una cura piccola senza scelte nel layout; la durata della cache sta in lib/queries/cache-pubblica.ts (non di R09). Nessuna modifica nel ramo.
- **R12-006** (minore): il webhook della carta non rifà il controllo della veloce (fattorini online, 8-21) quando arrivano i soldi
  Difetto ancora vero: grep veloceSiPuo|contaFattoriniOnline lib/stripe/webhook → 0; il webhook rifà solo motivoFasciaRifiutata (ordini.ts:176-185). Nel codice due strade diverse per casi vicini (rimborsaLaFasciaPersa in fascia-al-pagamento.ts; lib/ordini/veloce-non-confermata.ts), nessuna decide questo caso. Nessun codice.
- **R12-007** (minore): due veloci pagate con la carta nello stesso momento con un fattorino solo passano tutte e due
  Difetto ancora vero (route.ts:493-500 e 655-666 leggono i fattorini liberi senza lucchetto; il lucchetto della 840 vale solo per payment_method='cod'). In codice non si chiude niente senza scegliere la durata: contare le casse veloci aperte vorrebbe dire tenere il fattorino per tutta la vita della cassa (2 ore). Dopo la scelta: funzione SQL con lo stesso pg_advisory_xact_lock della 840 che prenota il fattorino sulla…
- **R12-010** (minore): indirizzo, cap e città del profilo non si correggono più
  Il danno su /sell è già chiuso sulla base: app/sell/page.tsx:140-163 legge solo legal_residence_* e non precompila più dal profilo. Resta il campo mancante nel Profilo (app/profile/page.tsx:19-25 ha solo full_name e phone, tolti apposta il 5/11 perché la cassa non li legge). Rimetterli contraddice tests/unit/minori-s08-profilo.test.tsx:182, che pretende i campi assenti.
- **R12-012** (minore): il campanello del sito conta ancora gruppi e aggiornamenti d'ordine di chi li ha spenti
  La parte «gruppi» è già riparata sulla base: components/hooks/useNotificationsCount.ts:42 `if (preferenze?.notif_groups === false) spente.push('group')`. Per gli aggiornamenti d'ordine il codice (righe 11-19) dice che togliere 'order' dal conto è una scelta di prodotto. Nessun codice toccato.
- **R12-014** (minore): due regole diverse per il tetto del portiere sulla sessione
  Difetto vero sulla base (lib/auth/cookie-di-sessione.ts:393-397 contro middleware.ts:521-524). Il lotto aveva pronto un commit che allineava tutto a 10 s, cambiando le attese di due prove esistenti (riparazione-r06-tetto-per-getuser, un-intoppo-del-fornitore-non-butta-fuori-chi-e-gia-entrato): non l'ho portato sul ramo perché è una soglia, e R19, R23 e R08 l'avevano già lasciata a Nicola. Dopo la scelta è una…
- **R12-015** (minore): una migrazione che aggiunge una colonna non si può consegnare da sola: i tipi generati vanno rigenerati nello stesso commit
  Le due prove r11 lanciano scripts/gen-db-types.mjs sulle migrazioni e confrontano con lib/database.types.ts: fanno bene il loro lavoro e non vanno cambiate. Il difetto è di processo, non c'è codice da riparare. Nessun file toccato.

### Non sono codice (6)
- **R01-003** (grave): la regola che dovrebbe fermare il codice rosso esiste su github ma è spenta, non guarda nessun ramo e aspetta un controllo che non esiste
  Cosa fa Nicola su GitHub (niente segreti): Settings → Rules → Rulesets → «Main» (id 16879481): 1) Target branches → Add target → «Include default branch» (cioè main; NON «Include all branches»); 2) lascia «Require status checks to pass» con il controllo di nome esatto «Main» (è il lavoro finale della CI, origine GitHub Actions); 3) Enforcement status → «Active», Save; 4) controlla: gh api…
- **R12-001** (grave): le email «ordine pronto» e «ordine consegnato» in produzione non partono mai: il grilletto che le accoda non c'è
  Nel deposito il grilletto c'è: migrations/150_l_ordine_pronto_e_consegnato_arrivano_per_email.sql:162-166 crea trg_enqueue_order_status_email, la funzione è ridefinita in migrations/215:394 e nessuna migrazione successiva la toglie; la route send-emails ha già la sentinella (lib/email/sentinella-posta-ordini.ts). Il difetto è sul database vero, che non posso interrogare. Nicola controlla in produzione: select…
- **R02-011** (minore): le schede degli agenti restano in n8n dopo la cancellazione dell'account
  Il difetto c'è ancora: cancellaAccount non parla con n8n. Il client esistente, lib/agenti/n8n.ts (non di R02), conosce solo avvia, risultato ed elenco: non c'è un'azione che tolga le schede di un'email. Prima serve Nicola in n8n: nel flusso 14c (webhook venditori-scheda) un'azione «archivia» che riceve {azione:'archivia', email} con l'intestazione x-scheda-segreto, toglie l'email dalle righe di «Schede per il…
- **R03-006** (minore): senza la migrazione 999b la stessa ora della visita si dà a due attività
  Il codice da solo non può chiudere niente: senza la 999b l'ora scelta non si salva in nessun posto su cui fare un controllo affidabile (finisce solo nel testo degli avvisi, notifications.body, e con la 999c in ordini_sdg.visita_il, che non ha un indice unico e non copre «Solo MyCity»). Anche `visita_il` della 999c dipende dalla 999b, e con «Solo MyCity» non nasce nessun ordine. Quindi nessun controllo nel codice può…
- **R06-004** (minore): il manifest blocca l'app in verticale e non ha le schermate per la finestra d'installazione
  Sulla base public/manifest.json non ha più `orientation` e ha già `"id": "/"` (riga 5) e `display_override` (riga 8): quella parte è già riparata. Mancano solo le `screenshots`, che vogliono due schermate VERE dell'app (PNG, una `form_factor: narrow` e una `wide`, con `sizes`): in public/ non ce ne sono e non si inventano. Nicola le fornisce (o approva quelle fatte sul sito vero), poi si aggiungono a public/ e al…
- **R08-014** (minore): il cliente legge «il tuo rider» e il negozio legge «cliente» al posto dei nomi, perché le due strade nuove per i nomi non esistono nel database vero
  Nicola: nel database vero (non l'ho guardato, divieto) controllare con `select to_regclass('public.nomi_pubblici') as vista, to_regprocedure('public.nomi_dei_clienti_del_negozio(uuid[])') as funzione;`. Se la vista manca: applicare migrations/164_i_nomi_pubblici_dopo_la_161.sql (va dopo la 161); se la 709 è già applicata la vista c'è già e la 164 NON va rilanciata (la sua DROP VIEW toglierebbe il filtro…

### Tolta dall'onda C perché aspetta un segreto su GitHub (1)
- **R01-009** (minore): le foto nuove dei resi escono dalla copia delle foto che gira sempre.
  Il codice c'è già. La copia di ogni giorno ha bisogno della chiave di servizio come segreto del deposito su GitHub, e quel segreto oggi manca. Metterlo è di Nicola.

### Nuove dall'onda 2 (aggiunte 2026-12-05 09:10)
- **Firma «prove_comuni» per l'onda 2** (chiesta dall'AD il 2026-12-05 08:45): per chiudere R14-001…005 (gravi), R16-001…003 e R17-003 serve cambiare una riga in prove che controllano anche file di altri riparatori. Per R14 la firma deve coprire anche la regola «prova_esistente_altrui» (una prova: ogni-servizio-ha-la-sua-voce-nel-menu). Senza firma queste voci tornano serve_file_altrui. I commit sono pronti a rientrare: R14 sul ramo `…-m14-prove-comuni` @ fc674242, R17 nella storia di m17 @ cf40f803, R16 nella storia di m16.
- **R19-002** (minore): il modulo di contatto e la porta usano due indirizzi diversi per SUPPORT_EMAIL. La correzione è pronta (commit 767707d sul ramo m19, tolto con un revert): aspetta la risposta sul dominio vero di SUPPORT_EMAIL su Vercel. Se «il modulo come la porta»: `git cherry-pick 767707d` più allineare route.ts:116.
- **R19-003** (minore): aprire /rider/onboarding al fattorino non ancora approvato ribalta la decisione 1 del 26/10 (decisione-portiere.ts:287-292). Per il sì: due righe, scritte nel referto di R19. Per il no: togliere 'rider' da RUOLI_DELL_ISCRIZIONE in app/api/auth/signup/route.ts:10.
- **R15-003** (grave, soldi): nel ritiro pagato in contanti, con la commissione non ancora regolata, il debito del negozio comprende anche la commissione della parte rimborsata. Viene dalla regola della migrazione 999zl: va confermato.
- **Migrazioni 999zr** di R13-005, R14-006, R15-001, R15-003, R15-005, R17-004, R18-002 e R21-002: l'SQL esatto è nei referti. Quando applicarle lo decide Nicola, con «ok migrazioni».
- **R14-006** (minore, soldi): quando lo sconto di MyCity supera quello che si addebita, chi versa la differenza? La domanda è nel referto di R14.
- **R18-008** (minore): il peso netto va reso obbligatorio sui prodotti confezionati? Il prezzo al chilo c'è già.
- **R20-003** (minore): nei giorni festivi, Sant'Antonino compreso, i negozi chiudono da soli? Oppure il negozio può restare aperto, o ognuno usa le sue chiusure negli orari?
- **R20-004** (minore): che soglia vale per i negozi che hanno scritto da 1 a 3 giorni d'orario, tutti vuoti? La regola di oggi la fissa una prova esistente.
- **R21-002** (minore): in «Venduto da» manca l'email del negozio, e nessuna fonte pubblica la dà. Si mostra la PEC, o un campo nuovo «email per i clienti»? L'SQL del campo nuovo è nel referto di R21.
- **R21-001** (minore): i dati del link di pagamento valgono un'ora, poi si cancellano. Un'ora va bene?
- **R21-004** (minore): per chiuderla va acceso il CAPTCHA in Supabase, una scelta già scritta in app/sign-up/azioni.ts:21-23. R21 ha tre note riservate su questa voce: stanno solo in chat, e vanno lette prima di applicare la sua diff.
- **R16-005** (minore, aggiunta 2026-12-05 09:52): la scala del testo è sostituita in 170-175 punti su 182. Restano 12 misure fissate da prove esistenti: 7 per nome, più 5 titoli `<h2>` che una prova misura sulla mediana. Si aggiornano quelle prove? Per i 5 titoli serve abbassare il titolo `<h2>` di partenza da 20 a 18 px. Restano fuori anche 9 file di altre sessioni.
- **R16-001** (minore): la sua SQL 999zr è nel referto, già corretta dal revisore di R16 su un buco nei permessi trovato prima che fosse applicata. Il dettaglio sta solo in chat: va letto prima di «ok migrazioni».
