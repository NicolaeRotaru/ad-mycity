---
data: 2026-12-11 17:30
autore: dpo
lavoro: t-fbf8f2
tipo: registro dei trattamenti (art. 30 GDPR), bozza tecnica
stato: bozza, validita finale da DPO/legale abilitato umano
---

# Registro dei trattamenti di MyCity (art. 30 GDPR)

## In parole semplici
Il registro dei trattamenti è l'elenco scritto di tutto quello che MyCity fa con i dati delle persone.
Lo chiede la legge europea sulla privacy (art. 30 del GDPR). È il primo documento che il Garante chiede in un controllo.
Fino a oggi non esisteva: c'era solo l'informativa sul sito, che è un'altra cosa (è il testo per i clienti).
Qui sotto ci sono 10 schede, una per ogni uso dei dati, con i numeri veri del database di oggi alle 17:15.
Una buona notizia: molte regole sono già scritte nel codice del sito, con cancellazioni automatiche ogni notte alle 5:00 di Piacenza (4:00 UTC, cioè l'ora di Londra).
Una notizia meno buona: le 671 attività prese da OpenStreetMap non hanno né un'informativa né una data di scadenza.

## Cosa cambia per te
Da oggi hai un registro da mostrare se il Garante chiede. È una bozza: va validata da un DPO o un avvocato abilitato.
Gli indirizzi IP tenuti da 6 mesi **non** sono un buco. Il sito dichiara 12 mesi, e ogni notte azzera quelli più vecchi.
I buchi veri sono altri tre: le attività da visitare, il servizio n8n che non compare nell'informativa, e chi è legalmente il titolare.

## Cosa devi fare
- Decidi chi è il titolare legale insieme alla card sulla partita IVA già in coda. Senza questo il registro ha la prima riga vuota.
- Decidi con l'avvocato come avvisare le 671 attività da visitare entro circa il 1/1/2027 (card 1 qui sotto). Fino ad allora nessuno telefona a quei numeri.
- Apri il pannello di Sliplane: leggi in che paese gira n8n e accetta il contratto privacy (card 6).
- Approva la raccolta dei contratti con i fornitori (card 4): è lavoro d'ufficio, non costa niente.

## Cosa non ho verificato
- Non ho visto nessun contratto con i fornitori (DPA, cioè il contratto che obbliga il fornitore a proteggere i dati). Su tutti scrivo «DA CONFERMARE».
- Non ho controllato le regole di accesso del database (RLS, cioè chi può leggere quale riga): le cito dal codice, la verifica è di @security.
- Non so se le variabili del titolare (P.IVA, sede) sono impostate sul sito in produzione.
- Non so se la cancellazione notturna gira davvero ogni notte: è in calendario, ma non ho letto i suoi esiti.
- I numeri sono quelli letti dall'AD oggi alle 17:15; io non ho interrogato il database.
- Confidenza alta, circa 80%, sulle basi giuridiche che il sito dichiara già. Confidenza media, circa 60%, sulle schede nuove: attività da visitare e servizi SDG.

---

## Parte A: MyCity come titolare, cioè decide perché e come si usano i dati

**Titolare del trattamento:** DA CONFERMARE (ragione sociale o ditta, P.IVA, sede, PEC). Lo conferma Nicola.
Nota dell'AD (11/12 17:40): Nicola ha scelto di non aprire ancora la partita IVA (fatto `fiscale.partita-iva` nel registro dei fatti, card #330 della coda). Un titolare del trattamento serve lo stesso: chi gestisce MyCity oggi. Quale forma scrivere senza partita IVA lo dice il legale, insieme alla card #330.
Oggi il sito legge questi dati da impostazioni di configurazione: se mancano, mostra solo il marchio.
**Responsabile della protezione dei dati, o DPO, designato:** DA CONFERMARE se è obbligatorio. Dipende dalla scala del monitoraggio. Lo valuta il legale.
**Ultimo aggiornamento del registro:** 2026-12-11 17:30.

### Scheda 1: Clienti e ordini
- **Finalità:** creare l'account, eseguire l'ordine, consegnarlo, gestire pagamento, rimborsi e reclami.
- **Base giuridica:** contratto (art. 6.1.b) per ordine e consegna. Obbligo di legge (art. 6.1.c) per fatture e contabilità. Legittimo interesse (art. 6.1.f) per la prova di consegna e i reclami.
- **Interessati:** clienti (buyer). Oggi 7 account cliente su 23 profili.
- **Dati:** nome, telefono, indirizzo di consegna, email, storico ordini; posizione del rider durante la consegna; foto e firma alla consegna in contanti; IBAN solo per un rimborso con bonifico.
- **Numeri veri:** 6 ordini dal 24/6/2026. 10 carrelli salvati. 6 carrelli abbandonati. 0 indirizzi salvati in rubrica.
- **Destinatari:** il negozio che vende, titolare autonomo sui dati dell'ordine. Il rider. Stripe per i pagamenti, Supabase per il database, Vercel per il sito, Resend per le email.
- **Fuori UE:** database a Parigi (UE). Stripe Payments Europe in Irlanda (UE). Vercel e Resend negli Stati Uniti, con clausole contrattuali standard (SCC, cioè il contratto-tipo della Commissione europea). DPA firmati: DA CONFERMARE.
- **Conservazione:** ordini e fatture 10 anni, per obbligo fiscale: art. 2220 codice civile. La posizione del rider è cancellata alla chiusura dell'ordine. Foto e firma restano 90 giorni dalla consegna, o fino alla chiusura della contestazione. I reclami restano fino alla prescrizione, cioè 10 anni.
- **Sicurezza:** accesso per ruolo nel database (RLS), da verificare con @security. I pagamenti con carta li gestisce Stripe: il sito non vede il numero della carta.

### Scheda 2: Negozi, iscrizione e verifica d'identità (KYC)
- **Finalità:** iscrivere il negozio, verificare chi lo gestisce, pagargli gli incassi, rispettare gli obblighi fiscali.
- **Base giuridica:** contratto (6.1.b). Obbligo di legge (6.1.c) per dati fiscali. Legittimo interesse alla sicurezza della piattaforma (6.1.f) per la verifica dell'identità.
- **Interessati:** titolari e gestori dei negozi. Oggi 14 account negozio su 23 profili.
- **Dati:** nome, data di nascita, codice fiscale, residenza, partita IVA, PEC, codice SDI, IBAN; documento d'identità e selfie.
- **Numeri veri:** oggi 0 profili con codice fiscale, 0 con IBAN, 0 con documento caricato. I campi esistono ma sono vuoti.
- **Destinatari:** Supabase. Stripe, con il conto collegato del negozio per i pagamenti. Commissione europea, servizio VIES: controlla la partita IVA. È un ente pubblico, non un nostro fornitore. L'esame dei documenti lo fa MyCity, nessun fornitore esterno.
- **Fuori UE:** no per i dati KYC (database a Parigi). Stripe: UE.
- **Conservazione:** documenti e selfie cancellati alla chiusura dell'account. Domanda respinta: 90 giorni. Iscrizione lasciata a metà: 30 giorni.
- **Sicurezza:** archivio documenti con «misure rafforzate» secondo l'informativa. DA CONFERMARE con @security: cifratura, chi può aprire i file.
- **DPIA (valutazione d'impatto):** il confronto tra selfie e documento può diventare un dato biometrico, se fatto da una macchina. Va valutata **prima** del primo documento caricato. Oggi i documenti sono 0, quindi siamo in tempo.

### Scheda 3: Rider (fattorini)
- **Finalità:** iscrivere il rider, verificarne i requisiti, assegnargli le consegne, seguirle.
- **Base giuridica:** contratto (6.1.b). Legittimo interesse alla sicurezza (6.1.f) per i documenti.
- **Interessati:** rider. Oggi 1 account rider.
- **Dati:** nome, data di nascita, codice fiscale, tipo di mezzo, targa, scadenze di patente e assicurazione, certificato HACCP; posizione durante la consegna.
- **Destinatari:** Supabase. Stripe, con il conto collegato per i pagamenti. Google Maps quando il rider tocca «Naviga»: Google è titolare autonomo.
- **Fuori UE:** no per il database. Google: DA CONFERMARE.
- **Conservazione:** posizione cancellata alla chiusura dell'ordine; documenti come la scheda 2.
- **Punto aperto:** il ruolo del rider non è deciso. I Termini lo chiamano «titolare autonomo», un altro testo dice «per conto di MyCity». Lo decide Nicola con il legale.

### Scheda 4: Tracciamento delle visite e analytics
- **Finalità:** capire come si usa il sito, trovare errori, proteggere gli accessi.
- **Base giuridica:** consenso (6.1.a, cookie analitici) per statistiche e registrazione delle sessioni. Legittimo interesse (6.1.f) per sicurezza ed errori.
- **Interessati:** visitatori anonimi e utenti registrati.
- **Dati:** eventi di navigazione, percorso visitato, indirizzo IP, user agent (il nome del browser e del dispositivo), città, paese.
- **Numeri veri:** 3.134 eventi dal 9/6/2026. 28 visitatori anonimi e 12 utenti registrati distinti. 1.261 eventi con IP: il più vecchio è del 9/6/2026, cioè di 6 mesi fa.
- **Destinatari:** Supabase. PostHog per statistiche e filmato delle sessioni, solo con consenso e con il testo oscurato. Sentry per gli errori. Google Analytics solo se configurato e con consenso. Vercel per i registri del server. Upstash per i contatori anti-abuso, da 1 minuto a 24 ore.
- **Fuori UE:** PostHog, Sentry, Vercel, Upstash negli Stati Uniti con SCC. DPA firmati: DA CONFERMARE.
- **Conservazione:** IP e user agent azzerati dopo 12 mesi. Eventi di navigazione cancellati dopo 14 mesi. Eventi di accesso cancellati dopo 12 mesi. Lo fa il lavoro notturno delle 5:00 di Piacenza (4:00 UTC).
- **Verdetto sugli IP:** 6 mesi sono dentro i 12 dichiarati. Non è un buco.

### Scheda 5: Consensi
- **Finalità:** dimostrare che la persona ha dato o tolto il consenso a cookie, marketing e termini.
- **Base giuridica:** obbligo di dimostrare il consenso (art. 7.1, collegato al 6.1.c).
- **Dati:** categoria del consenso (analytics, functional, marketing, privacy_terms), data, IP, user agent.
- **Numeri veri:** 126 registrazioni di consenso.
- **Destinatari:** Supabase.
- **Conservazione:** la prova resta; IP e user agent azzerati dopo 24 mesi.

### Scheda 6: Email e notifiche
- **Finalità:** mandare email di servizio (ordine, account), notifiche nel sito e notifiche push.
- **Base giuridica:** contratto (6.1.b) per le email di servizio. Consenso (6.1.a) per newsletter e push.
- **Numeri veri:** 12 email in coda. 47 notifiche. 0 iscrizioni push. 0 iscritti alla newsletter.
- **Destinatari:** Resend per le email, negli Stati Uniti con SCC. Servizi push del browser: Apple, Google, Mozilla.
- **Conservazione:** iscrizioni push cancellate quando la persona le spegne. Coda email e notifiche: DA CONFERMARE (non ho trovato una scadenza scritta). Lo conferma @tech.

### Scheda 7: Attività da visitare e agenti
- **Finalità:** trovare attività di Piacenza a cui proporre i servizi di MyCity, e organizzare le visite degli agenti.
- **Base giuridica:** NON SCRITTA. Proposta (da validare da un avvocato abilitato): legittimo interesse (6.1.f), **solo per la visita di persona**. Servono tre cose: un test di bilanciamento scritto, i dati ridotti al necessario, e chi dice no tolto subito.
- **Interessati:** titolari di attività: per una ditta individuale nome e telefono sono dati personali. Poi gli agenti commerciali.
- **Dati:** nome dell'attività, indirizzo, telefono, sito, coordinate, punteggio, stato della visita; per gli agenti, account e prenotazioni.
- **Numeri veri:** 671 attività prese da OpenStreetMap dal 1/12/2026. 89 su 671 hanno un telefono. 1 è prenotata da un agente. 5 account agente. 34 inviti agente.
- **Fonte dei dati:** OpenStreetMap, non la persona. Quindi serve l'informativa dell'art. 14 (dati non raccolti dall'interessato).
- **Scadenza dell'informativa:** va data al primo contatto, e comunque entro un mese dall'arrivo dei dati. Vale la prima delle due. Le attività sono arrivate dal 1/12/2026: per le ditte col nome del titolare la scadenza è **circa il 1/1/2027**, visitate o no. Da oggi restano circa 21 giorni.
- **Il problema dei numeri:** 5 agenti non fanno 671 visite in un mese. Due strade proposte: ① una lettera per posta con la sola informativa, senza promozione; ② togliere il nome della persona dalla scheda fino alla visita. Lo «sforzo sproporzionato» (art. 14.5.b, l'eccezione che esonera dall'informativa) è debole per un uso commerciale.
- **Vietato:** email, SMS e WhatsApp a freddo senza consenso. Vietate anche le telefonate agli 89 numeri presi da OpenStreetMap: non è un elenco telefonico pubblico (art. 130 Codice privacy).
- **Trappola:** l'agente non deve «prenotare» la visita telefonando al negozio. Anche quella è una telefonata a freddo.
- **Punteggio:** il punteggio che decide l'ordine delle visite va scritto nell'informativa.
- **Licenza OpenStreetMap (ODbL):** se i dati si mostrano fuori da MyCity serve la scritta «© OpenStreetMap contributors». È un obbligo di licenza, non una base giuridica privacy.
- **Destinatari:** Supabase; gli agenti.
- **Conservazione:** NON SCRITTA. Nessuna cancellazione automatica nel codice. Proposta, da validare: attività mai visitate cancellate 6 mesi dopo l'arrivo. Visitate senza risposta: 12 mesi dopo la visita. Chi dice no: subito. Di chi dice no restano solo nome e indirizzo in una lista «non ripassare».
- **Lavori aperti collegati:** t-95d18b, per base giuridica e informativa delle 671 attività. t-acb868, per dire nell'informativa chi riceve la fila delle attività. Restano aperti.

### Scheda 8: Servizi SDG alle attività e abbonamenti
- **Finalità:** vendere e fornire alle attività i servizi digitali, e incassare l'abbonamento. I servizi sono sito, scheda, analisi e preventivo.
- **Base giuridica:** contratto (6.1.b). Obbligo di legge (6.1.c) per le fatture.
- **Numeri veri:** 4 abbonamenti, con il codice cliente Stripe. 12 schede cliente. 12 analisi di negozi. 12 preventivi con codice.
- **Destinatari:** Supabase. Stripe. n8n, il servizio di automazioni ospitato su Sliplane: riceve i dati dell'attività per la «pagella». Google PageSpeed, che riceve l'indirizzo del sito e non dati di persone.
- **Fuori UE:** Sliplane GmbH ha sede a Berlino. La regione del server la sceglie chi lo crea. Ci sono Germania e Finlandia, ma anche Stati Uniti e Singapore. La regione del nostro server n8n non è scritta da nessuna parte: si legge solo nel pannello di Sliplane. Germania è un'ipotesi. Il DPA di Sliplane non è incluso in automatico: si accetta con un clic dal pannello. Nei file non c'è traccia che sia stato accettato. n8n non compare nell'informativa.
- **Conservazione:** fatture 10 anni; schede e analisi DA CONFERMARE.

### Scheda 9: Sicurezza e registro delle azioni
- **Finalità:** sapere chi ha fatto cosa (approvazioni, sospensioni, rimborsi), fermare abusi e frodi.
- **Base giuridica:** legittimo interesse (6.1.f).
- **Numeri veri:** 38 righe nel registro delle azioni, con IP.
- **Destinatari:** Supabase. Upstash. Cloudflare per protezione e CAPTCHA, negli Stati Uniti con SCC.
- **Conservazione:** chi, cosa e quando restano; IP, user agent e dettagli azzerati dopo 12 mesi.

### Scheda 10: Assistenza e messaggi
- **Finalità:** rispondere alle richieste, gestire i messaggi tra cliente e negozio, ricevere segnalazioni di contenuti illeciti.
- **Base giuridica:** legittimo interesse (6.1.f) per l'assistenza. Per le segnalazioni, obbligo di legge (6.1.c, regolamento europeo sui servizi digitali).
- **Numeri veri:** 1 messaggio; 0 richieste di cancellazione dell'account.
- **Destinatari:** Supabase. Resend. Anthropic solo se il testo passa da una funzione AI, negli Stati Uniti con SCC.
- **Conservazione:** messaggi del modulo contatti 24 mesi; segnalazioni 12 mesi dalla decisione.

---

## Parte B: MyCity come responsabile, cioè tratta dati per conto dei negozi
Qui il negozio decide, MyCity esegue. La legge chiede un contratto scritto tra i due (art. 28 GDPR).

| Trattamento per conto di | Dati | Numeri veri | Contratto art. 28 |
|---|---|---|---|
| Negozio: note sui suoi clienti («vuole il pane ben cotto») | nota libera su un cliente del negozio | 0 note | DA CONFERMARE: non l'ho trovato nei Termini |
| Attività cliente SDG: sito e scheda fatti da MyCity | contatti e contenuti dell'attività; i dati dei visitatori del suo sito | 12 schede | DA CONFERMARE |

---

## Parte C — I buchi, in ordine di rischio

1. 🔴 **Attività da visitare senza base giuridica, informativa e scadenza.** 671 attività, 89 con telefono. L'informativa scade circa il 1/1/2027. Chi: Nicola con l'avvocato; io preparo il test di bilanciamento.
2. 🔴 **n8n riceve dati delle attività e non è nell'informativa.** La regione del server e il DPA di Sliplane non sono verificati. Chi: Nicola legge la regione e accetta il DPA nel pannello (card 6). Poi @legale-privacy scrive la riga.
3. 🟡 **Titolare legale non confermato.** Chi: Nicola con il legale. Non è una card nuova: dipende dalla card #330 sulla partita IVA, già in coda.
4. 🟡 **DPA dei fornitori: nessuno verificato.** 10 fornitori (Supabase, Stripe, Resend, Cloudflare, Anthropic, Vercel, Upstash, PostHog, Sentry, Google). Sliplane sta nella card 6. Chi: io raccolgo, Nicola accetta dove serve un clic.
5. 🟡 **Contratto art. 28 con i negozi e le attività SDG mancante.** Chi: @legale-privacy.
6. 🟡 **Ruolo del rider non deciso.** Chi: Nicola con il legale.
7. 🟢 **DPIA sulla verifica d'identità prima del primo documento.** Chi: io, bozza.
8. 🟢 **Scadenza scritta per coda email, notifiche, schede SDG.** Chi: io con @tech.
9. 🟢 **Registro delle richieste degli interessati.** Oggi 0 richieste; il registro va tenuto comunque. Chi: io.

### Card pronte (le accoda l'AD)

**Card 1 — 🔴 Decidi con l'avvocato come avvisare le 671 attività da visitare entro il 1° gennaio**
Cosa cambia: teniamo nome, indirizzo e telefono (89 su 671) di attività di Piacenza senza averglielo detto. La legge dà un mese dall'arrivo dei dati: la scadenza è circa il 1/1/2027. Con 5 agenti le visite non bastano. Fino ad allora: niente telefonate, email, SMS o WhatsApp a quei numeri, nemmeno per prenotare la visita.
Se va bene: l'avvocato sceglie tra la lettera per posta con la sola informativa e togliere il nome della persona fino alla visita. Poi valida il test, il testo e i tempi: mai visitate 6 mesi, senza risposta 12 mesi, chi dice no subito. @tech scrive la cancellazione automatica.

**Card 2 — 🔴 Aggiungi n8n e Sliplane tra i fornitori dichiarati nell'informativa**
Cosa cambia: il servizio di automazioni n8n, ospitato da Sliplane GmbH di Berlino, riceve i dati delle attività clienti. La pagina privacy non lo nomina: chi legge pensa che i dati non escano.
Se va bene: dopo la card 6 sappiamo il paese del server. @legale-privacy scrive la riga, e il sito la pubblica con la prossima modifica.

**Card 3 — non si accoda.** Il titolare legale dipende dalla card #330 sulla partita IVA, già in coda. Quando quella è decisa, completo il registro.

**Card 6 — 🟡 Leggi la regione del server n8n e accetta il contratto privacy di Sliplane**
Cosa cambia: solo tu puoi entrare nel pannello di Sliplane. Lì c'è scritto in che paese gira n8n: Germania è solo un'ipotesi, potrebbe essere Stati Uniti. Il contratto privacy (DPA) non è accettato in automatico: serve un tuo clic.
Se va bene: mi scrivi la regione. Scrivo nel registro «UE, sì» oppure apro il trasferimento fuori UE. Passo la riga a @legale-privacy per la card 2.

**Card 4 — 🟡 Raccogli i contratti privacy degli altri 10 fornitori**
Cosa cambia: oggi non sappiamo se i contratti con Supabase, Stripe, Resend e gli altri sono accettati. In un controllo è il secondo documento che chiedono.
Se va bene: scarico i PDF dove sono pubblici, ti segno solo quelli che chiedono un tuo clic, e aggiorno il registro con «firmato sì/no».

**Card 5 — 🟡 Fai scrivere il contratto per i dati che trattiamo per conto dei negozi**
Cosa cambia: le note sui clienti e i siti delle attività SDG sono dati dei negozi che noi gestiamo. Senza un contratto scritto la responsabilità resta confusa.
Se va bene: @legale-privacy aggiunge un capitolo ai Termini dei negozi e al contratto SDG.

---

**Colleghi sentiti (2026-12-11):**
- @legale-privacy: il legittimo interesse regge solo per la visita di persona. L'informativa va data entro circa il 1/1/2027. Sono vietati i contatti a freddo e le telefonate agli 89 numeri. Fiducia alta sui divieti e media sul resto. Tutto va validato da un avvocato abilitato.
- @builder-automazioni: Sliplane GmbH ha sede a Berlino. La regione del server si legge solo nel pannello: Germania è un'ipotesi. Il DPA si accetta con un clic. La fonte è una ricerca web in sintesi: il sito di Sliplane non era raggiungibile.

> Bozza tecnica. La validità legale finale è di un DPO o di un legale abilitato umano.

---

## Dettagli tecnici

**Fonti nel codice (repo marketplace, sola lettura):**
- Informativa: `app/privacy/page.tsx` (511 righe). Tabella finalità e conservazione: righe 168-278. Fornitori: righe 306-345. KYC: 125-128, 199. Rider posizione: 144, 231. Ruolo del rider aperto: commento 289-291.
- Titolare da variabili d'ambiente: `lib/legal/titolare.ts:227-236` (`NEXT_PUBLIC_TITOLARE_PIVA`, `_NOME`, `_INDIRIZZO`, `_PEC`, `_REA`, `_EMAIL_PRIVACY`).
- Potature notturne: `lib/privacy/potature-ritenzione.ts` — IP `activity_events` a 12 mesi (334-339), `consent_log` via RPC `pota_consent_log` (350-352), `audit_logs.ip` 12 mesi (377-381), navigazione `visitor` 14 mesi (443-449), accessi `auth` 12 mesi (458-464), `contact_messages` 24 mesi (riga 53 e 471), KYC iscrizione a metà 30 giorni (305).
- Calendario: `vercel.json:35` `/api/cron/process-deletions` alle `0 4 * * *`; importa `potatureNotturne` (`app/api/cron/process-deletions/route.ts:35-39`).
- Attività da visitare: `migrations/999i_la_mappa_dei_clienti_da_visitare.sql:35-60` (nessuna colonna di scadenza, nessuna potatura); usata da `lib/agenti/clienti.ts`, `app/api/agenzia/clienti-da-visitare/route.ts`. Non presente in `app/privacy/page.tsx`.
- n8n: `lib/agenzia/abbonamento-attivo-n8n.ts:18-36` (`N8N_PAGELLA_WEBHOOK_URL`, host su sliplane.app). Zero occorrenze di «n8n» o «sliplane» in `app/privacy/page.tsx`.
- Google PageSpeed: `lib/agenzia/analisi.ts:241`.
- Note sui clienti: `migrations/999zq_le_fondamenta_delle_undici_voci.sql:9, 95`.
- KYC: `lib/kyc/providers.ts` (VIES).

**Numeri:** letti dall'AD dal database del marketplace il 2026-12-11 17:15, solo SELECT, tabelle `profiles`, `orders`, `activity_events`, `consent_log`, `clienti_da_visitare`, `email_queue`, `notifications`, `audit_logs`, `abandoned_carts`, `user_carts`, `messages`, `push_subscriptions`, `newsletter_subscribers`, `user_addresses`, `note_sui_clienti`, `abbonamenti_servizi`, `schede_clienti`, `analisi_negozi`, `preventivi_con_codice`.

**Query di controllo suggerite (solo lettura):**
- IP oltre la soglia: `SELECT count(*) FROM activity_events WHERE ip IS NOT NULL AND created_at < now() - interval '12 months';` (atteso 0).
- Attività da visitare con telefono: `SELECT count(*) FROM clienti_da_visitare WHERE telefono IS NOT NULL;` (oggi 89).
