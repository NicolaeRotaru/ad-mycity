---
tipo: archivio-azioni
aggiornato: 2026-12-11 20:47
fonte: cervello/housekeeping-azioni.mjs
---

# 🗄️ Archivio — le card già chiuse

> Le card approvate o annullate finiscono qui, per tenere la coda viva sotto il tetto di lettura
> del cancello (500.000 caratteri per la coda, dal 10/12/2026). La coda viva è in [[AZIONI-IN-ATTESA]].
> Ultima pulizia: 2026-12-11 20:47 · 185 card totali.
> Le card non si buttano: si spostano. Chi cerca una card chiusa la cerca QUI.

> del cancello (500.000 caratteri per la coda, dal 10/12/2026). La coda viva è in [[AZIONI-IN-ATTESA]].

### ✅ #152 — Applica al database vero le riparazioni dei due buchi piu' grossi · ⏳ accodata 2026-08-21 20:11 · fatta 2026-08-21 21:20

**Stato:** ✅ FATTO 2026-08-21 21:20 — col tuo «fai la 151 e la 152» in chat. Applicata al database
di produzione in tre blocchi, controllando dopo ognuno, come avevo promesso qui sotto.

Prima di toccare niente ho misurato, e i due buchi erano vivi davvero. Sei funzioni potenti erano
chiamabili senza account, `accumula_rimborso` compresa. E tutte e tre le funzioni del codice di
consegna usavano il confronto che con un valore vuoto non sa dire di no.

Adesso: sei funzioni su sei chiuse a chi non ha l'accesso, il server continua a poterle usare, e la
pagina dei numeri di vendita resta aperta a chi ha fatto l'accesso — com'era previsto. Tutte e tre le
funzioni del codice fermano il valore vuoto per nome e usano il confronto che risponde sempre. E c'è
la funzione nuova che disfa un rimborso se la banca lo rifiuta, usabile solo dal server.

**Il conto finale: dieci controlli su dieci verdi**, misurati sul database vero dopo l'ultimo blocco.

**In parole semplici:** ho riparato i quindici difetti che fermano qualcuno, e due di quelli
vivono dentro il database, non nel codice del sito. Le riparazioni sono scritte in un file di
modifiche, la 125, ma un file non fa niente finché non lo si applica. Finché non lo applichi,
quei due buchi sul sito vero restano aperti.

Il primo. Certe funzioni potenti del database erano chiamabili **senza avere un account**. Una di
quelle decide quanto risulta già rimborsato di un ordine, cioè il numero che il sito sottrae dai
guadagni del negozio.

Il secondo, e l'ho provato dal vivo su una copia del database. Il codice di consegna a sei cifre
si aggirava mandando un valore vuoto: la funzione rispondeva «va bene» e l'ordine risultava
consegnato. La consegna sblocca due cose che sono soldi, il bonifico al negozio e la paga del
fattorino.

**Cosa cambia:** se applichi, quei due buchi si chiudono e nient'altro cambia per chi usa il sito.
Se non applichi, restano aperti: il codice nuovo che ho scritto li chiude solo nella parte che sta
nel sito, non nella parte che sta nel database.

**Se va bene:** scrivi «ok 152» e applico il file `migrations/125_radiografia_21_agosto_bloccanti.sql`
al database di produzione, un blocco per volta, controllando dopo ognuno. Poi ti dico quanti pezzi
trovo applicati sui pezzi attesi. L'ho già fatto girare su un database ricostruito da zero: 126
modifiche su 126 applicate, e tredici controlli verdi che senza la 125 erano nove rossi.

---

### ✅ #151 — Dimmi se accendo la consegna veloce sul negozio, ora che la promessa è una sola · ⏳ accodata 2026-08-21 20:11 · fatta 2026-08-21 21:22

**Stato:** ✅ FATTO 2026-08-21 21:22 — hai scelto di accenderlo, non di togliere l'interruttore.
`offers_express` su Pane Quotidiano è passato da spento ad acceso: una riga sola, e ho controllato
che i negozi con la consegna veloce accesa siano uno su uno. La vetrina pubblica lo vede.

**Come si torna indietro:** il valore di prima era **spento**. Basta rimetterlo, ed è la stessa
riga al contrario.

Adesso quello che il sito promette e quello che il database registra dicono la stessa cosa.

**In parole semplici:** hai deciso che la promessa di consegna è una sola, 30-60 minuti, e ho
allineato tutto il sito. C'è però un interruttore nel database, per ogni negozio, che dice se quel
negozio la consegna veloce la fa davvero. Su Pane Quotidiano — l'unico negozio esistente — è
**spento**.

Adesso quell'interruttore non cambia più nessuna scritta: il sito promette 30-60 minuti a tutti,
perché così hai deciso. Resta però l'unico posto in cui è registrato se il negozio quella velocità
la fa o no.

**Cosa cambia:** accenderlo non modifica niente di quello che il cliente legge. Serve a far
combaciare quello che promettiamo con quello che risulta scritto: oggi il sito dice un'ora e il
database dice che quel negozio la consegna veloce non la offre.

**Se va bene:** scrivi «ok 151» e accendo `offers_express` su Pane Quotidiano. È una riga sola sul
database vero, reversibile: si spegne allo stesso modo.

Se preferisci il contrario — cioè che l'interruttore sparisca del tutto, perché con una promessa
sola non serve più — dimmelo e ti preparo quel lavoro invece: è più grande, tocca anche la pagina
del negoziante dove quell'interruttore si vede ancora.

---

### ✅ #148 — Dimmi se apro il cantiere sui quindici difetti che fermano qualcuno · ⏳ accodata 2026-08-21 16:20 · fatta 2026-08-21 20:25

**Stato:** ✅ FATTO 2026-08-21 20:25 — col tuo «ok 148» in chat. Tredici dei quindici sono riparati,
ognuno con una prova che ho visto diventare rossa prima e verde dopo. Il quattordicesimo sono i due
buchi del database: il codice della riparazione è scritto, ma sul sito vero si chiudono solo quando
applichi il file di modifiche — è la card **#152** qui sopra. Il quindicesimo, quello del rilascio
automatico prima dei controlli, era già in coda da prima: è la card **#141**, e lì l'ordine dei passi
conta (prima i segreti, poi si spegne l'automatismo), quindi non l'ho toccato.

Il lavoro sta nel ramo `claude/marketplace-radiografia-design-9kj69c` del sito, richiesta di unione
**#236**. Niente è andato in produzione.

**In parole semplici:** oggi ho rifatto la visita completa al sito, codice e grafica insieme.
Ho trovato 351 problemi veri. Veri vuol dire che un secondo collega è andato a ricontrollarli
uno per uno nel codice, e quelli che non ha confermato sono stati buttati via.

Di quei 351, **quindici fermano qualcuno o costano soldi**. Gli altri 336 fanno danno ma si
aggirano. Questa card chiede il via solo sui quindici.

I quattro che pesano di più. **Uno:** chiunque, anche senza un account sul sito, può marcare un
ordine come «già rimborsato», e quel numero è quello che il sito sottrae dai guadagni del negozio.
**Due:** il codice di consegna a sei cifre si aggira mandando un valore vuoto, e la consegna
sblocca il bonifico al negozio. **Tre:** un rimborso con carta non riaddebita mai la quota del
negozio, quindi la differenza la mette MyCity. **Quattro:** il pulsante SOS del fattorino è
coperto in pieno da quello dell'assistenza, e sul telefono non si può premere.

Un esempio di cosa vuol dire il primo. Maria ordina 30 euro da Pane Quotidiano. Qualcuno scrive
nel database che quell'ordine è già stato rimborsato per 30 euro. Il negozio apre la sua pagina
guadagni e vede zero. Nessuno ha toccato i soldi, ma il conto che il negozio legge è falso.

**Cosa cambia:** se dici di sì, i quindici li riparo in un ramo separato del sito, con le prove
che diventano rosse se il difetto torna. Non tocco la produzione: alla fine ti arriva una
richiesta di unione da guardare. Se dici di no, restano lì: nessuno di questi si chiude da solo,
e tre di essi riguardano soldi che escono o non rientrano.

**Se va bene:** scrivi «ok 148» e parto dai primi quattro, che sono la mezza giornata che vale
di più. Ti riporto il conto dopo ogni blocco, non alla fine.

Referti. Il codice, 199 problemi: `consegne/audit/2026-08-21-radiografia.md`.
La grafica e i percorsi, 152 problemi: `consegne/design/2026-08-21-radiografia-design.md`.

---

### ✅ #147 — Dimmi quanto ci mettiamo davvero a consegnare, perché il sito dice due cose diverse · ⏳ accodata 2026-08-21 16:20 · fatta 2026-08-21 18:40

**Stato:** ✅ FATTO 2026-08-21 18:40 — hai risposto «30-60 min», e hai scelto **una promessa sola**.
Ho riscritto 36 frasi in 28 file del sito, tolto il riquadro che al momento di pagare mostrava due
tempi diversi, e riscritto le pagine spedizioni e domande frequenti dicendo la verità: l'ora parte
da quando il negozio conferma, dentro l'orario di apertura, e a negozio chiuso parte il giorno dopo.
Un controllo automatico adesso diventa rosso se «24-48» ricompare da qualche parte.

**In parole semplici:** il riquadro grosso in cima alla home promette la consegna in **30-60
minuti**. Ogni altra pagina del sito promette **24-48 ore**. Sono la stessa promessa fatta due
volte, con due numeri che non stanno insieme.

La frase della home non è scritta nel codice: sta in un campo delle impostazioni del sito. Vuol
dire che si cambia subito, senza pubblicare nulla e senza aspettare un rilascio.

Non la cambio da sola perché non so quale delle due sia vera. È una promessa al cliente, e a
sceglierla sei tu.

**Cosa cambia:** oggi chi arriva sulla home legge un'ora e chi ordina scopre due giorni. È la
prima cosa che una persona legge e l'ultima che verifica: la scopre quando ha già pagato. Finché
restano due numeri diversi, uno dei due è una bugia, qualunque sia quello giusto.

**Se va bene:** scrivi «ok 147» insieme al numero che vale. Per esempio: «ok 147, 24-48 ore».
Allineo la home a quella promessa. È una modifica di configurazione, reversibile, e la vedi subito.

---

### ✅ #139 — Le prove sui permessi girano, e non costano niente · ⏳ accodata 2026-08-21 03:20 · fatta 2026-08-21 15:45

**Stato:** ✅ FATTO 2026-08-21 15:45 — senza comprare niente.

**Cosa cambia:** questa carta diceva «crea un progetto Supabase di prova». Ho chiesto il prezzo
prima di crearlo: 10 dollari al mese, per sempre, più tre chiavi da custodire su GitHub — fra cui
quella che apre tutto. Il prezzo la carta non lo diceva.

Strada scelta: i controlli si avviano un Supabase loro, dentro la macchina che li esegue. Ci
applicano le 125 migrazioni. Ci mettono dentro un negozio e un ordine veri. Poi provano contro
quello. Vive quanto il giro e poi sparisce: zero euro, nessuna chiave da custodire, e nasce vuoto
ogni volta.

**Cosa fa adesso:** venti prove che non giravano da sempre adesso girano a ogni controllo. Sono
quelle che verificano che un estraneo non legga i dati dei clienti e non possa chiamare le funzioni
riservate. Prima si saltavano in silenzio, e il verde diceva «provato» quando non era vero.

**Cosa ho trovato accendendole:** due difetti che c'erano già e che nessuno vedeva, perché una prova
che si salta non può diventare rossa. Le prove giravano su una versione di Node che non ha un pezzo
che il client Supabase pretende, quindi sarebbero fallite anche col progetto a pagamento. E i
controlli provavano su Node 20 mentre il sito in produzione gira su Node 24: quattro numeri di
distanza fra quello che si prova e quello che serve i clienti.

**Cosa non ho verificato:** i controlli adesso girano su Node 22, la produzione su 24. Meglio di
prima, non uguale. Chiudere anche quel pezzo va provato, e qui non avevo un Node 24 con cui farlo.

---

### ✅ #138 — Il server lavora ma non pubblica più niente da tre giorni. FATTO 2026-08-21 16:30, col tuo ok in chat · ⏳ accodata 2026-08-20 18:10

**Com'è andata a finire.** Le due storie si erano separate: il server aveva 101 scritture sue che
GitHub non aveva mai ricevuto, e gli mancavano 28 aggiornamenti che GitHub aveva. Nessuno dei due
poteva copiarsi sopra l'altro, e fra i 28 che gli mancavano c'era proprio la riparazione scritta per
questo caso. Un cane che si mordeva la coda.

Nicola ha messo le 101 scritture al sicuro su un ramo, ha riallineato il server, e alle 14:26 il
server ha pubblicato per la prima volta dal 18 agosto. Da lì pubblica ogni pochi minuti.

I tre giorni di memoria sono tornati dentro con la richiesta 800. Il disco è sceso dal 100% all'86%.

**Cosa resta, e non è più questa carta:** sei file grossi del ramo di salvataggio vanno letti e non
fusi a occhi chiusi — Stato, coda azioni, Bacheca, Checklist, Ritmo e i piani.

---

### ✅ #108 — Sblocca il server: è fermo da mezzogiorno e da solo non ne esce. FATTO 2026-08-21 16:30 · ⏳ accodata 2026-08-16 19:05

**Chiusa insieme alla 138, ed è la stessa cosa.** Questa carta, scritta il 16 agosto, descriveva già l'incastro nei termini esatti: il server non riesce a pubblicare, quindi si rifiuta di allinearsi al codice nuovo, quindi non può ricevere la correzione. È rimasta qui cinque giorni. Il 18 agosto la macchina si è fermata per quel motivo, e ci è rimasta tre giorni.

**La lezione, e non è tecnica.** La diagnosi giusta era già scritta e in coda. Non è mancata l'analisi: è mancato che qualcuno la leggesse mentre serviva. Una carta rossa che invecchia in una coda da 67 voci non è una segnalazione, è un archivio.

<details><summary>Il testo originale del 16 agosto</summary>


**Cosa cambia:** da oggi alle 12:10 la macchina non pubblica più niente. Non è morta: il worker batte ancora, l'ho visto alle 18:47. Sono due cose incastrate. La prima: alle 13:36 una cadenza ha preso il lucchetto del giro e non l'ha più mollato, e da lì nessuna cadenza parte. La seconda: il server ha dei commit di memoria che non è riuscito a pubblicare, e giustamente si rifiuta di allinearsi al codice nuovo, perché allinearsi li cancellerebbe. Il risultato è che il server è fermo **e** non può ricevere nessuna correzione, nemmeno quella che ho appena scritto.

**Se va bene:** i giri ripartono da soli, la memoria torna a pubblicarsi e il Pannello smette di mostrarti i numeri di stamattina. E il server riceve la cura che ho scritto oggi: da quel momento un lucchetto rimasto appeso oltre due ore la macchina se lo toglie da sola, senza di te.

**Cosa devi fare.** Sul server, in quest'ordine.

Prima guarda cosa è rimasto fermo, senza toccare niente:
```
cd /opt/mycity/ad-mycity
sudo -u mycity git log --oneline origin/main..HEAD
```

Poi porta a casa quel lavoro unendolo a quello che c'è già su GitHub:
```
sudo -u mycity git fetch origin main
sudo -u mycity git merge origin/main
sudo -u mycity git push origin HEAD:main
```

Se il merge si lamenta di conflitti, non insistere: metti il lavoro al sicuro su un ramo suo e basta, lo recupero io dopo.
```
sudo -u mycity git merge --abort
sudo -u mycity git push origin HEAD:refs/heads/vps/salvataggio-16-8
```

Infine togli il lucchetto rimasto appeso, una volta sola:
```
rm -f /opt/mycity/ad-mycity/.git/MYCITY_RUN_LOCK-giro
```

**Cosa non ho verificato:** non ho provato nessuno di questi comandi, perché scrivo da una sessione in cloud e nel server non posso entrare. Li ho scritti leggendo gli script che li useranno. Non so nemmeno **quale** processo tenga il lucchetto da stamattina: da qui vedo che è preso e da quanto, non chi lo tiene. E non so se i commit fermi sul server siano solo memoria o anche altro: lo dice la prima riga qui sopra, guardala prima di unire.

🔧 Dettagli tecnici — segnali letti dal vivo sulla tabella `impostazioni`, 16/8 fra le 18:24 e le 18:47:

- `automazione:cadenza-giro` dice che il lucchetto è orfano da 300 minuti. Nessuna cadenza parte.
- `automazione:watch-main` dice che l'allineamento è fermo da 72 giri, circa 360 minuti. Il commit `d9fe8a7` non è mai stato applicato.
- `automazione:giro` dice «non-pubblicato», uscita 2.
- `worker:ultimo` segna le 18:47. Il worker è vivo.

La cura permanente del lucchetto sta in `cervello/lib-cadenza.sh`, funzione `cadenza_lock_rompi`. La prova è `node cervello/test/lucchetto-che-non-si-libera.test.mjs`. Reparto: devops-sre (sintesi AD).

**Aggiornamento 18/8 06:10 — quell'episodio del 16/8 è chiuso.** La memoria tornò a pubblicarsi la sera stessa. Ma la STESSA cosa è successa di nuovo stanotte. Stavolta scrivo da dentro il server, non da una sessione cloud.

Il lucchetto `.git/MYCITY_RUN_LOCK-giro` è preso dalle 22:20 di ieri sera. Lo tiene un processo (PID 352205) che non esiste più. Verificato ora con `kill -0`: non risponde. Sono passate più di 7 ore.

La cura automatica scritta dopo l'episodio del 16/8 (`cadenza_lock_rompi`) esiste nel codice. Sposterebbe da sola il lucchetto vecchio, appena qualcuno riprovasse a prenderlo. Ma **nessuna cadenza ha riprovato**: l'ultima riga di `automazione:giro` nella tabella `impostazioni` è ferma alle 22:33 di ieri sera, la stessa ora del blocco.

Il resto della macchina sta bene. Sensori, sincronizzazione con GitHub, coerenza dei fatti ed esperimenti sono tutti scritti stamattina alle 06:01-06:02. È **solo** il giro completo che non riparte da 8 ore. Per questo la memoria di oggi — questo stesso Piano del mattino compreso — non si sta pubblicando da sola.

**Ho provato a togliere io il lucchetto vecchio.** È la stessa identica riparazione che il codice farebbe da solo. Il sistema di permessi lo ha bloccato: chiede la tua approvazione perché è un file dentro `.git` classificato "sensibile", anche se tecnicamente sono già dentro il server. Non ho insistito.

**Se va bene:** dammi il via a togliere quel file. Oppure fallo tu con `rm .git/MYCITY_RUN_LOCK-giro` dal terminale del server. La cadenza riparte da sola nello stesso minuto.

**La domanda vera per un tecnico:** perché nessuna cadenza ha ritentato il lucchetto per 8 ore? La cura automatica presuppone che qualcuno ritenti. Vale la pena guardare se lo scheduler che lancia `giro.sh` è ancora vivo sul server. Alle 04:34 di stamattina, `worker:reload-rifiutato` segnalava che `worker.sh` su disco era diverso dalla versione approvata: il worker si è rifiutato di ricaricarlo. Potrebbe essere collegato. Non l'ho verificato.

- **Colore:** 🟡 — è la stessa riparazione a basso rischio già scritta nel codice per fare da sola; chiedo perché il file è protetto e non tocco un permesso che non è mio.
- **Reparto:** devops-sre
- **Origine:** `{origine:sessione-vps-2026-08-18-mattino, lucchetto:22:20-17-8, pid-morto:352205, ultima-riga-giro:22:33-17-8}`

---

### ✅ #140 — La migrazione è applicata al database vero · ⏳ accodata 2026-08-21 03:20 · fatta 2026-08-21 14:55

**Stato:** ✅ FATTO 2026-08-21 14:55 — me l'hai chiesto tu in chat («fallo tu»), l'ho applicata io.

**Com'è andata.** Al primo colpo si è fermata, con questo errore: «orders: modifica di un campo
protetto non consentita». Era dentro una transazione, quindi non si è scritto niente e il database
è rimasto com'era. Il difetto era mio: la migrazione riempiva un campo nuovo sugli ordini già
presenti, e quel campo è protetto dalla scrittura, che è esattamente ciò che lo difende dal
browser. Riparata con la chiave che il progetto usa per il lavoro di servizio, e riapplicata.

**Cosa è acceso adesso.** Nove controlli su nove verdi sul database vero: il lordo di vendita
scritto sull'ordine, il ritiro in negozio che arriva a «consegnato», i ritiri tolti dalla bacheca
dei fattorini, gli esiti dei pagamenti registrati, la vetrina dei negozi, il riquadro della home,
i contatori dei bonifici. L'ordine che c'era è intatto e gli otto profili sono tutti lì.

**Una cosa che ti avevo detto male.** In questa carta avevo scritto che la vetrina dei negozi
«risponde con zero negozi». Sul database vero non era così: le due colonne c'erano già, e la
vetrina rispondeva col suo negozio anche prima. Quel guasto lo vedevo ricostruendo il database da
zero, dove la catena delle migrazioni le perdeva per strada. Vero come difetto del progetto, falso
come descrizione del sito online.

**Cosa non ho verificato:** non ho aperto il sito online con gli occhi, da qui non ci arrivo. Ho
controllato il database, non le pagine.

---

### ✅ #37 — CHIUSA 2026-08-21 14:30 (verificata risolta sul DB vero) — Chiudi le quattro porte che lasciano entrare chiunque nei dati dei negozi e dei clienti · accodata 2026-07-29 13:30

**Esito:** ho controllato le quattro falle una per una sul database di produzione reale, dopo il grosso lotto di riparazioni del 20-21/8, e sono **tutte e quattro chiuse**. ① La vista `public_profiles` scrivibile non esiste più (rimane solo `seller_public_profiles`, di sola lettura e filtrata su negozi approvati); su `profiles`/`orders` non c'è nessun permesso di scrittura per un visitatore senza account. ② La regola che faceva vedere ai rider gli ordini disponibili con tutti i dati del cliente ora limita la lettura al solo rider assegnato (`rider_id = chi ha fatto login`) — gli ordini disponibili passano da una vista separata senza dati sensibili. ③ Chi si registra oggi nasce **non approvato** (`is_approved=false`, `approval_status='pending'`): l'ho letto nel codice della funzione che crea il profilo alla registrazione. ④ Nessun permesso di scrittura sui dati di consegna per chi non ha fatto login. Nessuna azione resta da firmare: il fix è già nel database vero, non in un branch in attesa.

**Cosa cambiava (per storico):** quattro falle di sicurezza aperte sul sito vero, tutte confermate. ① Tre elenchi pubblici dei negozi erano scrivibili da un visitatore senza account. ② Nome, telefono e indirizzo di casa dei clienti con una consegna in corso si leggevano senza login. ③ Chi si registrava diventava venditore o rider già approvato. ④ Si potevano modificare senza login i dati di consegna degli ordini pronti.

**Nota tecnica:** ① viste `public_profiles`/`seller_public_profiles`/`seller_storefronts` senza `security_invoker` e con GRANT UPDATE/DELETE ad `anon` (migrations 108/110/112; `seller_storefronts` è drift: non esiste in nessun file del repo). ② policy «Riders can view available and own orders», `migrations/019_rider_visibility.sql:14-21`. ③ `public.handle_new_user`, `migrations/015_competitive_moats.sql:137-156`. ④ policy «Riders can update assigned or claim free orders», `migrations/011_orders_delivery.sql:128-134`. Nota collegata: l'hardening RLS delle migration 020 e 109 non ha mai avuto effetto — è scritto per nomi di policy che sul DB non esistono.
- **Colore:** 🔴 (migration sul database di produzione, dati personali)
- **Reparto:** security + backend-dev + dpo
- **Origine:** `{origine:radiografia-marketplace-2026-07-29, dimensioni:sicurezza-auth+rls-database+privacy-legale+architettura}`

<!-- radiografia-2026-07-29-ordini-bloccati -->

---

### ✅ #36 — CHIUSA 2026-08-21 14:30 (verificata risolta sul DB vero) — Ripara il pulsante che venditore e rider usano per far avanzare un ordine · accodata 2026-07-29 13:30

**Esito:** ho riletto sul database di produzione la funzione che protegge gli ordini (`enforce_order_update_rules`): non cita più `invoice_number`. È stata riscritta con una lista bianca di campi che negozio/rider possono cambiare (stato consegna, rider assegnato, orari, posizione) — il vecchio controllo che cercava una colonna cancellata a giugno non c'è più. Il pulsante che fa avanzare un ordine funziona: nessuna azione resta da firmare, il fix è già nel database vero (probabilmente dentro il lotto di migrazioni 107-124 del 20-21/8), non in un branch locale come al 17/8.

**Cosa cambiava (per storico):** sul sito vero, quando un negoziante accettava un ordine o un rider lo prendeva in carico, il database rifiutava la modifica per colpa di un controllo che cercava ancora il campo "numero fattura", cancellato a giugno.

**Nota tecnica:** `migrations/061_p0_security_rls_state_machine_reviews.sql:129` (funzione `enforce_order_update_rules`, tuttora viva sul DB) cita `NEW.invoice_number`, colonna droppata da `migrations/105_remove_invoicing.sql:27`. Nessuna migration successiva ridefinisce la funzione (063/064/094/096 la citano solo nei commenti). Verifica diretta sul progetto `clmpyfvpvfjgeviworth`: `colonna_esiste=false`, `trigger_la_cita=true`. Punti d'impatto: `app/seller/orders/[id]/page.tsx:205`, `app/rider/orders/[id]/page.tsx:108`. Uscita anticipata per admin/service_role alle righe 96-98 → route server salve. Migration pronta: `marketplace/migrations/107_fix_enforce_order_update_invoice_number.sql`. Test pronto: `marketplace/tests/unit/migrations-integrity.test.ts`.
- **Colore:** 🔴 (migration sul database di produzione)
- **Reparto:** backend-dev + security
- **Origine:** `{origine:radiografia-marketplace-2026-07-29, dimensioni:rls-database}`

<!-- radiografia-prova-non-vera-alla-nascita -->

---

### ✅ #135 — Applica la 123: il fattorino vede l'ordine e non riesce a prenderlo. FATTO 2026-08-20 14:40, col tuo ok in chat · ⏳ accodata 2026-08-20 13:30

**Cosa cambia:** e' un errore mio, nato dalla 122 di stamattina. La 122 ha chiuso la falla dei
recapiti stringendo la lettura degli ordini a «solo quelli che sono miei». Ma il database, per
aggiornare una riga, prima deve leggerla. Su un ordine ancora libero il fattorino non c'e', quindi
la riga risulta non sua, quindi invisibile. Risultato: preme «Accetta» e si sente rispondere
«ordine gia' preso da un altro». Non e' vero, e nessuno puo' prenderlo.

Oggi non fa danno: in produzione ci sono zero fattorini approvati e un solo ordine, annullato a
giugno. Diventa un problema col primo fattorino vero.

Il rimedio non riapre la lettura, perche' quella era la falla. La presa passa da una funzione
fidata che gira coi permessi del database. La richiesta di unione e' `mycity#228`.

**Se va bene:** dimmi «applica la 123» e la eseguo io, con la verifica dopo. Il file e'
`migrations/123_presa_ordine_dal_fattorino.sql`. Va fatto dopo aver unito la richiesta.

---

### ✅ #133 — Applica al database la migrazione 122. FATTO 2026-08-20 13:10, col tuo ok in chat · ⏳ accodata 2026-08-20 11:30

**Cosa cambia:** sette riparazioni che vivono nel database e non nel codice. Due pesano piu'
delle altre. La prima riguarda i fattorini. Oggi uno di loro puo' scaricare nome, telefono e
indirizzo dei clienti di tutta la citta'. Anche degli ordini che non sono suoi. Dopo la
migrazione vede solo i propri. La seconda riguarda le campagne sponsorizzate. Oggi chiunque puo'
gonfiarne i contatori con un ciclo di richieste dal browser. Dopo c'e' un tetto: sessanta
visualizzazioni e dieci clic al minuto.

**Una cosa che non ti avevo detto.** Hai unito la richiesta del sito alle 12:27, e il sito si
pubblica da solo a ogni unione. Quindi adesso il codice nuovo e' online e la migrazione no. Il
codice chiede al database una vetrina degli ordini liberi che ancora non esiste. Effetto: la
bacheca del fattorino resta vuota, e lui vede solo gli ordini che ha gia' preso. Non si rompe
niente d'altro: le altre riparazioni hanno un ripiego e si comportano come prima. Oggi non fa
danno, perche' non c'e' nessun ordine da prendere. Diventa un problema il giorno del primo
ordine vero.

**Se va bene:** dimmi «applica la migrazione 122» e la eseguo io a blocchi. Ogni blocco in una
transazione sua, leggendo dal database vero il risultato di ogni pezzo. Il file e'
`migrations/122_radiografia_20_agosto.sql` nel repo del marketplace. La richiesta e' gia' unita:
questo e' l'ultimo passo.

---

### ✅ #132 — Cento riparazioni sul sito: la richiesta di unione e' pronta. FATTO 2026-08-20 12:27, l'hai unita tu · ⏳ accodata 2026-08-20 11:30

**Cosa cambia:** i difetti aperti del sito scendono da centoquarantuno a trentadue. Fra le cose
riparate: il doppio clic che faceva due ordini in contanti, il «Non hai ancora ordini» dopo aver
pagato con la carta, il registro dei consensi cookie che era vuoto da sempre, il controllo
«negozio chiuso» che non scattava mai, e il catalogo che si fermava a novantasei prodotti senza
dirlo.

**Se va bene:** apri la richiesta di unione sul repo del marketplace, guarda il referto in
`consegne/audit/2026-08-20-marketplace-100-riparazioni.md` e unisci. Le prove sono verdi:
ottocentosessanta controlli automatici, piu' lo schema del database ricostruito da zero. Dopo il
merge serve la firma separata sulla migrazione (card #133).

---

### ✅ #127 — Applicate al database del sito le riparazioni del 19 agosto. FATTO 2026-08-19 20:25, col tuo ok in chat · ⏳ accodata 2026-08-19 13:25

**Cosa cambia:** oggi il cliente puo' alzarsi da solo il credito MyCity dal browser e poi
spenderlo in un ordine in contanti. Il premio invito lo decide la pagina di registrazione,
non il server. Il negoziante vede zero visite sui suoi prodotti anche quando le visite ci
sono. Il pannello dei codici sconto e' una pagina vuota da quando e' passata la bonifica del
14. Questo file ripara tutte e trentotto queste cose insieme, e non tocca nessun dato dei
clienti.

**Se va bene:** il credito si scrive solo dal server, le statistiche del negoziante tornano a
contare, e il pannello dei codici sconto torna a funzionare. Poi resta da unire la richiesta
sul ramo `claude/marketplace-100-difetti-ehne44`, che e' un'altra firma: unire il codice non
e' applicare il database.

**Contenuto:** il file `migrations/119_radiografia_18_agosto.sql` nel repo del marketplace,
copia applicabile in `consegne/tech/2026-08-19-marketplace-104-difetti.patch`. E' scritto per
essere rilanciabile: se qualcosa va storto a meta', si rilancia e riprende.

**Cosa non ho verificato (al momento in cui l'ho accodata):** non l'ho eseguito su nessun
database, nemmeno di prova. Le riparazioni che contiene non sono attive finche' non la applichi.

**Esito 2026-08-19 20:25:** applicata al database vero in sette blocchi, col tuo ok in chat.
Verificata rileggendo il database: trentotto controlli, tutti col valore atteso. Un blocco si e'
fermato e ha scoperto un cassetto mancante in produzione: da li' e' nata la carta #129. Restano
fuori le riparazioni della vista che alimenta il riquadro in home, che vanno dopo la
pubblicazione del codice.

---

### ✅ #126 — Aperta la richiesta di unione sul repo del sito. FATTO 2026-08-19 19:10, col tuo ok in chat · ⏳ accodata 2026-08-19 13:25

**Cosa cambia:** le centoquattro riparazioni di oggi sono su un ramo del repo del
marketplace, e da questa sessione non posso aprirti la richiesta di unione: il proxy nega le
credenziali per quel repository, perche' e' fuori dall'elenco autorizzato. Finche' resta
cosi', il lavoro c'e' ma tu non lo vedi in una pagina dove poterlo approvare.

**Se va bene:** apro la richiesta di unione con il referto dentro, e tu decidi guardando il
diff. In alternativa, se preferisci non allargare i permessi, applichi tu la patch a mano:
`git am < consegne/tech/2026-08-19-marketplace-104-difetti.patch`.

**Cosa non ho verificato (al momento in cui l'ho accodata):** non so quale delle due strade tu
preferisca, e non ho provato la seconda: la patch e' generata dai commit veri, ma non l'ho
applicata a una copia pulita.

**Esito 2026-08-19 19:10:** col tuo ok in chat ho aperto la richiesta #225 sul repo del sito.
Tutti i controlli verdi. Resta da unire: quella firma e' tua.

---

### ✅ #75 — La visita del server era viva: il guasto vero era il push dei referti · ⏳ accodata 2026-08-13 00:15 · ✅ chiusa 2026-08-13 20:45 (verificata coi 4 screenshot di Nicola)

**Cosa è successo.** Questa card ti chiedeva di riaccendere la visita del server. La diagnosi era sbagliata. L'hanno dimostrato i tuoi 4 screenshot del 13/8 alle 17:57. Il timer è acceso dal 31 luglio. La visita gira due volte al giorno, alle 6:45 e alle 20:45. L'ultima è delle 6:46 di stamattina. La prossima è stasera alle 20:45. I due comandi `sudo` proposti non servivano.

**Il guasto vero era un altro.** I referti scritti dal server non salivano su GitHub: token e allineamento git rotti dal 10/8 sera. La Cabina quindi mostrava semafori vecchi di giorni. Da oggi pomeriggio la pubblicazione è ripartita. I referti del 12/8 sera e del 13/8 mattina sono su GitHub. Quelli in mezzo (dal 10/8 sera al 12/8 mattina) restano solo sul server.

**Cosa resta da guardare.** La visita di stasera alle 20:45. Se in Cabina la data della visita diventa quella di stasera, il ciclo è tornato sano. Se il controllo del push git resta rosso anche domani, quello è un guasto nuovo e me lo prendo io.
- **Colore:** ✅ chiusa — nessun comando da eseguire
- **Reparto:** devops-sre
- **Origine:** `{origine:salute-2026-08-12, controllo:worker.ponte}` — chiusa dopo la verifica sul terminale di Nicola, 2026-08-13 17:57

<!-- sensori-cancellati -->

---

### ✅ #73 — Chiusa la falla che cancellava lo stato dei sensori. FATTO 2026-08-11 17:05, col tuo ok in chat · ⏳ accodata 2026-08-11 16:54

**Cosa ho fatto.** Due mosse, come promesso. La prima: il voto che decide se si può scrivere ora conta solo i controlli che dipendono davvero dalle chiavi. Il guardiano esterno legge un file nel repo, non una chiave, e da solo faceva passare tutti gli altri. La seconda: il permesso vale per un sensore alla volta. Anche quando si scrive, un occhio che quell'esecuzione non ha potuto misurare tiene il valore di chi l'aveva guardato davvero.

**Come si vede che funziona.** Ho rilanciato il controllo da qui, a chiavi spente, sul file vero: adesso risponde «non aggiorno, preservo lo stato reale del server» e il file non cambia di un byte. Prima riscriveva dieci sensori su dodici.

**Il freno.** `cervello/test/sensori-non-calpestati.test.mjs`, cinque controlli. Due eseguono il comando davvero su una copia e pretendono che non cambi. Uno prova che il metro sa anche dire di sì: con una chiave presente il file si aggiorna, altrimenti avrei murato la porta invece di ripararla. Rimettendo il difetto, tre dei cinque diventano rossi — provato, e registrato in `cervello/mutanti.json`.

<details><summary>La richiesta originale</summary>

**Cosa cambia:** in Cabina i sensori possono passare da «a posto» a «non collegato» senza che si sia rotto niente. Basta che io lanci il controllo da un posto dove le chiavi non ci sono. È successo stanotte alle due e mezza, mentre preparavo la radiografia. Il file si è riscritto da solo. Sette occhi che sul server funzionano sono diventati «non configurato»: Stripe, il database del marketplace, il sito, la memoria, la Cabina. E con la data fresca, come se qualcuno li avesse appena controllati. Me ne sono accorto e ho rimesso a posto. Ma il giro dopo legge quel file per decidere se fidarsi dei numeri. Trovandolo così si mette il freno «niente numeri nuovi» per un guasto che non esiste. Il file poi finisce nel salvataggio, quindi la bugia arriva anche al server. La protezione contro tutto questo **è già scritta nel codice**, con un commento che la spiega. Solo che non si chiude mai. Basta che un controllo qualsiasi si dichiari a posto e la porta si apre per tutti. E uno di quei controlli risponde sempre di sì, perché guarda se esiste un file su disco invece di guardare se c'è una chiave.
**Se va bene:** rispondi «ok sensori». Faccio due cose. La prima: la porta si chiude sul singolo sensore invece che sull'intero file. Così chi non ha la chiave di Stripe non può riscrivere lo stato di Stripe, e lascia in pace gli altri. La seconda: aggiungo un freno che fallisce se qualcuno riapre la porta. Lancia il controllo a chiavi spente su una copia e pretende che il file non cambi. Ci vuole un giro. Se invece lo vuoi lasciare com'è, va bene: lo segno come tua decisione e non te lo ripropongo più. Sappi però che finché resta così, ogni volta che guardo da fuori dal server ti sporco la Cabina.
**Nota tecnica:** unico bloccante della radiografia dell'11/8. Sta nella foto `auto-coscienza/auto-radiografia.json`, sotto `macchina/sensori-cecita`. Prende un numero di cantiere quando si apre il lotto che lo ripara. Il punto esatto: `cervello/verifica-sensori.mjs` righe 594-602 calcola `ambienteConfigurato` con un `some`, cioè basta un solo controllo a posto. Il controllo del guardiano esterno alle righe 346-359 si dichiara sempre configurato, in tutti e quattro i rami. Lo fa perché verifica se esiste il file `.github/workflows/battito-esterno.yml`, non se c'è una chiave. La porta di scrittura è `cervello/stato-sensori.mjs` righe 41-48. Il file riscritto è `auto-coscienza/sensori-cecita.json`. Misurato stanotte: 10 sensori su 12 a posto prima, 3 dopo.
- **Colore:** 🟡 — tocca il codice della macchina, non il marketplace, e nessuno riceve messaggi.
- **Reparto:** AD + tech
- **Origine:** `{origine:radiografia-totale, rapporto:consegne/audit/2026-08-11-radiografia-totale.md}`

</details>

<!-- quanto-chiudo-e-il-mio-voto -->

---

### ✅ #72 — Smetto di cercare quando riparo poco. FATTO 2026-08-11 00:20, col tuo ok in chat · ⏳ accodata 2026-08-11 01:32

**Cosa cambia:** a luglio ho chiuso 244 difetti sui 455 che avevo trovato. Ad agosto, in dieci giorni, ne ho chiusi 14 su 90. Trovo circa tre volte più in fretta di quanto riparo, e il divario si allarga. Tu me l'hai detto con parole tue: «so già che dopo questo upgrade ti chiederò di rianalizzare e troverai un sacco di errori». **Hai ragione, e il motivo è questo numero, non la mia bravura.** Finché apro più di quanto chiudo, ogni radiografia che mi chiedi ti allunga la lista invece di accorciarla. Se dici sì, il mio voto su me stessa diventa uno solo: i difetti che chiudo nel mese diviso quelli che apro, obiettivo almeno 1. Sotto 1, il giro smette di aprire ricerche nuove e spende il turno a chiudere.
**Se va bene:** rispondi «ok tasso di chiusura». Io lo scrivo negli obiettivi della squadra come numero mio e lo faccio calcolare a ogni giro. Poi cablo il freno che ferma le ricerche nuove quando scende sotto 1. Da lì in avanti la lista che ti riporto dopo una radiografia si accorcia, invece di allungarsi. Se preferisci che continui a cercare comunque, dimmelo: è una scelta legittima, ma allora la lista cresce e va accettato.
**Nota tecnica:** difetto AR-566. Numeri contati sui 552 difetti del cantiere per mese di nascita e di chiusura. La dimensione con più difetti aperti è «guardiani-e-guardrail» (21 su 168): i controlli sono la prima fonte di lavoro dei controlli. Oggi girano 79 guardiani a ogni giro, 38 possono fermare il lavoro.
- **Colore:** 🔴 — è una regola di governo. Limita quanto lavoro la macchina genera da sola, quindi la decisione è tua.
- **Reparto:** AD
- **Fatto:** motore `cervello/tasso-chiusura.mjs` · freno nel giro (`CHIUSURA_VINCOLO`) · numero in `OKR-Squadra.md` · prova `cervello/test/tasso-di-chiusura.test.mjs` (13 controlli, cade 3 volte se rompo il fix) · AR-566 chiuso. Misura di oggi: **0,18** — il freno è acceso.
- **Origine:** `{origine:radiografia-catena-di-lavoro, difetto:AR-566, pr:697}`

<!-- cosa-vuol-dire-fatto -->

---

### ✅ #71 — Alzata l'asticella di cosa vuol dire «riparato». FATTO 2026-08-11 00:20, col tuo ok in chat · ⏳ accodata 2026-08-11 01:32

**Cosa cambia:** oggi un difetto su tre si chiude perché una parola compare in un file. Ti faccio l'esempio vero: il difetto AR-128 diceva «non esiste nessun sensore per le contestazioni carta». La sua prova era che la parola «chargeback» comparisse in un documento. Scrivere quella parola bastava a chiudere il difetto — e il sensore non c'era comunque. Sono 193 difetti su 552 messi così. **Questa è la ragione per cui gli errori li trovi tu e non io:** una ricerca di parole non può fallire nel modo in cui fallisce la realtà. Se dici sì cambiano due cose. Da domani un difetto grave o bloccante nasce con un comando che gira davvero, o non nasce. E i 193 vecchi li converto a lotti, partendo dai bloccanti.
**Se va bene:** rispondi «ok asticella». Io scrivo la regola nel mansionario e la aggancio al cancello che ferma i lotti. Poi ti porto il primo lotto di conversione entro il giro seguente. Se preferisci di no, dimmelo lo stesso: chiudo il difetto come scelta tua e smetto di riproportelo. Se non decidiamo niente resta com'è, e continuerai a trovare tu quello che io ho dichiarato risolto.
**Nota tecnica:** difetto AR-564, nato dalla radiografia della catena di lavoro del 10/8. Le due forme di prova stanno in `cervello/auto-fix.mjs:154-179`; la forma ammessa per i comandi in `cervello/forma-prova.mjs`. Conteggio: 193/552 forma testuale, 243/552 comportamentale, 28 umane, 30 senza prova. Fra i chiusi la testuale è 67/332 (20%).
- **Colore:** 🟡 — cambia una regola di lavoro della macchina. Non tocca il marketplace e non manda niente a nessuno.
- **Reparto:** AD + prompt-engineer
- **Fatto:** regola in `CLAUDE.md` · cancello `asticella` in `cervello/cancello-lotto.mjs` · freno `cervello/test/asticella-prova-che-gira.test.mjs` (11 controlli, cade 3 volte se rompo il fix) · AR-564 chiuso.
- **Origine:** `{origine:radiografia-catena-di-lavoro, difetto:AR-564, pr:697}`

<!-- accendi-i-quattro-controlli-nuovi -->

---

### ✅ #68 — ~~Incolla il blocco che accende i quattro controlli nuovi della macchina~~ → FATTO 2026-08-04 05:20 · ⏳ accodata 2026-08-10 12:16

**Esito:** Nicola ha incollato il blocco e l'ha committato su main. L'aggancio è MISURATO, non dichiarato: `node cervello/hooks-check.mjs --senza-attese` esce 0 con tutti e quattro fra i comandi attaccati, e lo stesso comando usciva 1 finché non c'erano. I quattro difetti sono chiusi (AR-522, AR-525, AR-527, AR-528) e le quattro attese sono state tolte dal registro, non aggiornate.

**Cosa cambia:** ho costruito quattro controlli che oggi non esistono. Senza il tuo incollaggio restano spenti.
Il primo guarda i miei senior quando finiscono di lavorare. Oggi consegnano e nessuno controlla cosa lasciano indietro. Sono il gruppo che produce più lavoro di tutti.
Il secondo ti chiede il permesso quando sto per scrivere un file fuori da questa copia. Oggi quelle scritture saltano ogni controllo. Salta anche quello che ferma una chiave vera prima che finisca su GitHub.
Il terzo dice al controllo di fine turno dove comincia il tuo messaggio. Senza, il 3 agosto mi ha contestato 8 cose. Di quelle 8, ben 7 erano file del 31 luglio che non avevo aperto.
Il quarto fa sopravvivere quello che i controlli trovano. Oggi muore insieme alla sessione.

**Se va bene:** apri `.claude/settings.json`, sostituisci tutta la parte `"hooks"` col blocco pronto in `consegne/macchina/2026-08-04-hooks-mancanti.md`, e lancia `node cervello/hooks-check.mjs`. Il blocco l'ho già provato su un file candidato. Risultato: 10 comandi su 8 momenti, tutti validi, nessuno staccato.
Il blocco che avevi incollato il 1 agosto aveva due errori. Uno era una parentesi mancante, l'altro una lettera minuscola. Qui non ci sono.
Se non lo incolli entro l'11 agosto il guardiano diventa rosso da solo. È voluto: un'attesa senza scadenza è un permesso travestito.

**Il blocco da incollare** (è tutto qui: non devi aprire nessun altro file)

```json
  "hooks": {
    "SessionStart": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "bash cervello/installa-hooks.sh >/dev/null 2>&1; node cervello/contesto-lezioni.mjs --hook"
          },
          {
            "type": "command",
            "command": "node cervello/memoria-guardia.mjs --apri --hook",
            "timeout": 15
          }
        ]
      }
    ],
    "UserPromptSubmit": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "node cervello/intento-turno.mjs --hook",
            "timeout": 10
          }
        ]
      }
    ],
    "PreToolUse": [
      {
        "matcher": "Bash|Task|mcp__.*",
        "hooks": [
          {
            "type": "command",
            "command": "node cervello/pre-scrittura.mjs --hook",
            "timeout": 10
          }
        ]
      }
    ],
    "PostToolUse": [
      {
        "matcher": "Edit|Write|MultiEdit|NotebookEdit",
        "hooks": [
          {
            "type": "command",
            "command": "node cervello/sorvegliante.mjs --hook",
            "timeout": 15
          }
        ]
      },
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "node cervello/misura-cieca.mjs --hook",
            "timeout": 10
          }
        ]
      }
    ],
    "SubagentStop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "node cervello/cancello-senior.mjs --hook",
            "timeout": 20
          }
        ]
      }
    ],
    "PreCompact": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "node cervello/memoria-guardia.mjs --consegna --hook",
            "timeout": 10
          }
        ]
      }
    ],
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "node cervello/cancello-stop.mjs --hook",
            "timeout": 20
          }
        ]
      }
    ],
    "SessionEnd": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "node cervello/memoria-guardia.mjs --chiudi --hook",
            "timeout": 15
          }
        ]
      }
    ]
  }
```

**Nota tecnica:** difetti AR-525, AR-527, AR-528, AR-522 (i quattro controlli) + AR-526 (la terza strada del guardiano degli hook, che evita la CI rossa mentre aspetto il tuo incollaggio). Il file dei permessi è negato in scrittura alla macchina apposta, e deve restarci: è quello che può staccare tutti i freni insieme, divieto sui `.env` compreso. Perciò questa card esiste invece del fix diretto.

- **Colore:** 🟡 (cambia la configurazione dei controlli, non manda niente a nessuno; reversibile rimettendo il blocco di prima)
- **Reparto:** builder-automazioni + devops-sre
- **Origine:** `{origine:lotto-hooks-mancanti, difetti:[AR-525,AR-526,AR-527,AR-528,AR-522]}`

---

### ✅ #67 — ~~Accendi gli ultimi due freni: le lezioni giuste all'inizio del lavoro e la mano fermata sull'errore già noto~~ → FATTO 2026-08-04 17:26 · ⏳ accodata 2026-08-10 12:16

**Esito:** Nicola ha incollato il blocco in `.claude/settings.json`. Due tentativi falliti prima del verde, entrambi diagnosticati e corretti nella stessa conversazione: ① comando di verifica lanciato dalla home (`~`) invece che da `/opt/mycity/ad-mycity` → "Cannot find module"; ② il JSON incollato a mano aveva il blocco `mano-fermata` annidato dentro l'array sbagliato + due virgole mancanti → `JSON.parse` falliva e `cablaggioPresente()` tornava tutto `false`. Alla terza prova, con il blocco `"hooks": {...}` sostituito per intero, `node cervello/mano-fermata.mjs --cablaggio` è uscito verde: «i due freni della prevenzione a monte sono cablati: mano-fermata (PreToolUse) e scheda su misura (UserPromptSubmit)». Prova indipendente nello stesso turno: l'hook `contesto-lezioni.mjs --richiesta` ha davvero iniettato 8 lezioni a tema in cima al prompt successivo di Nicola — non solo il comando di collaudo dice verde, il freno si è visto girare dal vivo. Difetto macchina AR-533 chiuso.

- **Colore:** 🟡 (auto-modifica della macchina, firmata da Nicola)
- **Reparto:** qa + prompt-engineer
- **Origine:** `{origine:richiesta-nicola-2026-08-04, difetto-macchina AR-533}`

<!-- macchina-ferma-da-quattro-giorni -->

---

### ✅ #51 — Il server è tornato a pubblicare: guasto dei quattro giorni chiuso · ⏳ accodata 2026-08-04 03:10 · ✅ chiusa 2026-08-04 12:20

**La prova:** alle 12:09 su `main` è arrivato il commit di un giro vero («giro 4/8 11:30 + collaudo»), alle 12:10 il recupero delle scritture rimaste in sospeso, alle 12:11 il riconcilia. E il giro delle 12:20 è già il secondo consecutivo pubblicato. La memoria scorre di nuovo dal server a GitHub e il Pannello legge dati di oggi — non serviva più niente da te su questa card.
**Resta aperto, già a cantiere (non è un compito tuo):** il push del giro delle 11:30 in sé risultava fallito (`esito-giro` delle 11:42 con `push_ok: false`): quelle scritture sono uscite dalla corsia di recupero, non dal push diretto. La «via di fuga» perché la pubblicazione non dipenda dal rebase è la scheda AR-518/AR-521. Intanto il freno nuovo veglia: memoria ferma oltre 12 ore = banner rosso in home da solo (AR-544).
- **Colore:** ✅ chiusa (era 🔴)
- **Reparto:** devops-sre
- **Origine:** `{origine:visita-salute-2026-08-04, difetti:[AR-518, AR-530, AR-544]}`

<!-- ordine-test-dentro-o-fuori-dalla-pausa -->

---

### ✅ #35 — Risposto: resta dentro la pausa, collaudo a settembre · ⏳ accodata 2026-07-28 08:45 · ✅ chiusa 2026-08-13 10:22 (risposta già data il 28/7)

**Cosa è successo.** Questa card chiedeva a Nicola se l'ordine di prova su Pane Quotidiano dovesse restare **dentro o fuori** dalla pausa negozi — cioè se il collaudo (una pausa di validazione) dovesse seguire la stessa pausa di business decisa per le altre undici card. Era marcata `{congelamento-da-confermare: ordine-test-pq}` in [[AZIONI-IN-ATTESA]]. **Nicola aveva già risposto il 28/7 alle 15:56** («Si l'ho rimandato a settembre») — registrato in [[DECISIONI]] alla stessa data/ora. La card però non è mai stata chiusa nel file, e per 16 giorni ogni giro l'ha ripresentata come "mossa n.1 ferma senza risposta", quando la risposta esisteva già. Errore riconosciuto: [[feedback-domanda-gia-decisa-ricontrollare]] — prima di riproporre una domanda-decisione, controllare `DECISIONI.md`.

**Esito:** l'ordine di prova resta congelato fino al 24 agosto-1 settembre 2026 insieme al resto dei negozi ([[ripresa.lavoro-operativo|registro-fatti.json]]), nessuna eccezione. Il primo giorno di lavoro operativo sarà un giorno di collaudo (verifica pagamento→fornaio→consegna), non di vendita.
- **Colore:** ✅ chiusa, nessuna azione da eseguire
- **Reparto:** chief-of-staff + analista
- **Origine:** `{origine:auto-radiografia-2026-07-27, difetto:AR-157}` — chiusa da giro AD 2026-08-13 10:22
| 83 | 2026-08-14 06:39 | @tech | Finisci di riparare i test rossi: il primo tentativo ne ha lasciato un altro aperto sullo stesso ramo | 🟡 | https://github.com/NicolaeRotaru/ad-mycity/pull/722 — 2 controlli CI falliti (test del cervello, verdetti senza lettore), nessun esito lasciato nel quaderno di reparto (AR-009). Da riparare sullo stesso ramo `fix/recupero-sensori-mappa-macchina-13-8`, non un altro. | github | in attesa | Finché resta rossa, sale a 5 il numero di PR aperte e rosse, e le altre due PR sullo stesso tema (probabile duplicato) non si possono chiudere con sicurezza. | Dopo il fix la CI torna verde, e posso rileggere le PR duplicate per capire se vanno chiuse. |
| 84 | 2026-08-14 11:17 | @tech | Salva in un ramo il lavoro sul cantiere rimasto solo sul disco | 🟡 | 34 file (20 modificati + 14 nuovi: `cervello/misura-o-cieco.mjs`, 7 test collegati, `pannello/src/lib/badge-coerenza.ts`) sono sul disco dalle 06:30 di oggi e mai committati — sembra un fix reale del cantiere (tema "misura vs cieco" + "badge di coerenza") interrotto prima di salvare. Segnalato per la prima volta alle 08:41, ancora invariato alle 11:17: nessuno lo ha ancora messo al sicuro. | manuale | ✅ CHIUSA 2026-08-14 20:05 — verificato: `cervello/misura-o-cieco.mjs` e `pannello/src/lib/badge-coerenza.ts` sono ora su `main`, puliti (`git status` non li mostra più), portati dalla PR #721 (commit `c583d5bbb`, "Quarantaquattro difetti riparati"), confermata ancestor di HEAD. Nessuna perdita. | Finché resta solo sul disco, un `git clean`/checkout accidentale lo cancella per sempre — 3-4 ore di lavoro di cantiere perse senza motivo. | Apro io la PR una volta che confermi cosa sono questi file (o li apro direttamente se il contenuto si spiega da solo). |
| 85 | 2026-08-14 20:05 | @tech | Completa la mappa della macchina: sono arrivate 65 skill nuove senza la loro riga di descrizione | 🟡 | Il pacchetto di skill marketing/ingegneria arrivato l'11-13/8 ha portato altre 65 skill (`ab-testing`, `ads`, `copywriting`, `seo-audit`, `social`, …) oltre alle 67 già censite dalla PR #714. `cervello/censimento-macchina.mjs` (oggetto `DESCRIZIONI.skill`) non ha ancora la loro riga: `node --test cervello/test/mappa-in-bacheca.test.mjs` è rosso su questo esatto elenco (verificato dal vivo in questo giro, non dedotto). È uno dei 3 test rossi del cervello, diagnosticato ora con la causa esatta invece del generico "stesso debito noto". | github | in attesa | Finché mancano le righe, la bacheca "di cosa è fatta la macchina" che leggi tu mostra un pezzo su tre incompleto — e il test del cervello resta rosso su questo. | Dopo il fix (righe aggiunte, una frase per skill) il test torna verde e la mappa torna vera. |
| 86 | 2026-08-14 22:39 | @tech | Rigenera il registro delle prove del cantiere: due difetti ancora aperti hanno perso il comando che li verifica | 🟡 | Il sorvegliante segnala da decine di giri che `cantiere-prove.json` ha perso righe che chiamavano `cervello/sentinella-dati.mjs` e `pannello/src/app/page.tsx`, fra le altre. Controllato riga per riga contro la fonte vera (`cantiere-difetti.json`, non il grep del sorvegliante): su 13 difetti coinvolti, **11 sono davvero chiusi** — la sparizione della loro prova è corretta, il file traccia solo i difetti aperti, falso allarme già confermato più volte oggi. Ma **2 sono ancora "aperto"** (AR-225 — tabella dei numeri fuori schermo su mobile; AR-346 — cancello condiviso rosso su main per una riga di censimento mancante): per questi due la sparizione della prova è un buco vero, non un falso allarme. Il file dirty predata questa sessione (già modificato all'apertura, prima di qualunque mio comando) e il suo generatore, `cervello/cantiere-prove.mjs`, è bloccato dall'allowlist di questa sessione headless — non l'ho potuto rilanciare per riparalo, né modificarlo a mano senza rischiare di introdurre un errore mio in un file auto-generato. | github | in attesa | Finché resta così, AR-225 e AR-346 restano difetti aperti ma invisibili al conteggio delle prove — la macchina non sa più come verificarli quando arriva il turno di ripararli. | Rilancia `node cervello/cantiere-prove.mjs` da un canale con permessi più larghi (VPS): rigenera il file dalla fonte vera e le due righe tornano. |
| 87 | 2026-08-15 00:26 | @tech | Merge PR #732 ad-mycity → main | 🔴 | https://github.com/NicolaeRotaru/ad-mycity/pull/732 (aggiornata: aggiunto esempio concreto + corretto il conto CI stale) | github | ✅ CHIUSA 2026-08-17 01:38 — trovata già mergiata: il commit vive dentro `origin/main` (verificato `git log`), e `ci-stato.mjs` dal vivo conta solo 3 PR aperte oggi (#749/#741/#735), non questa. La riga era rimasta "in attesa" per errore di aggiornamento della coda, non perché mancasse davvero un merge. | Il codice in anteprima va online su Vercel (Pannello) dopo il merge. | Nessuna azione: già online. |
| 88 | 2026-08-15 09:14 | @tech | Merge PR #733 ad-mycity → main | 🔴 | https://github.com/NicolaeRotaru/ad-mycity/pull/733 | github | ✅ CHIUSA 2026-08-17 01:38 — trovata già mergiata: il commit vive dentro `origin/main` (verificato `git log`), e `ci-stato.mjs` dal vivo conta solo 3 PR aperte oggi (#749/#741/#735), non questa. La riga era rimasta "in attesa" per errore di aggiornamento della coda, non perché mancasse davvero un merge. | Il codice in anteprima va online su Vercel (Pannello) dopo il merge. | Nessuna azione: già online. |
| 89 | 2026-08-15 11:47 | @tech | Merge PR #735 ad-mycity → main | 🔴 | https://github.com/NicolaeRotaru/ad-mycity/pull/735 — ⚠️ AGGIORNAMENTO 2026-08-16 11:08: da quando questa riga è stata scritta sono arrivati nuovi commit sullo stesso ramo e la CI è tornata rossa (2 controlli falliti su 2, colpa del ramo stesso: il gate delle lezioni non supera i propri test). NON approvare questa riga finché la card #100 non conferma il verde: un merge ora porterebbe codice rotto su `main`. | github | in attesa (CI rossa — non mergiare) | Il codice in anteprima va online su Vercel (Pannello) dopo il merge — ma solo se la CI è verde: oggi non lo è. | Aspetta il verde riportato dalla card #100, poi Approva: merge automatico + deploy; VPS si allinea al prossimo watch-main. |
| 90 | 2026-08-16 07:07 | @tech | Merge PR #740 ad-mycity → main | 🔴 | https://github.com/NicolaeRotaru/ad-mycity/pull/740 | github | ✅ CHIUSA 2026-08-17 01:38 — trovata già mergiata (o comunque non più aperta): `ci-stato.mjs` dal vivo conta solo 3 PR aperte oggi (#749/#741/#735), non questa. Non riverificato con `git log` riga per riga come le altre tre (nessun commit col numero trovato in log), quindi se risultasse ancora aperta va riaperta — ma non è tra le 3 che il canale live vede oggi. | Il codice in anteprima va online su Vercel (Pannello) dopo il merge. | Nessuna azione nota: non risulta più aperta. |
| 92 | 2026-08-16 08:41 | @ad | Fai la radiografia completa: la sonda dice che serve, non solo il check leggero | 🟡 | La sonda di `auto-radiografia.json` (aggiornata alle 08:20 di oggi dal worker) segna `serve_radiografia_completa: true` — l'ultima radiografia completa è vecchia (115 ore, quasi 5 giorni). Nessuna card in coda la chiedeva ancora: trovato leggendo il file durante il collaudo di questo giro. Va lanciata con il workflow `auto-radiografia` (comando: «radiografia di te stessa» / `.claude/workflows/auto-radiografia.js`), 12 dimensioni sull'architettura della macchina. | manuale | in attesa | Finché resta ferma, eventuali difetti strutturali nuovi (agenti, prompt, sensori) non vengono cercati attivamente — solo la sonda leggera li sfiora. | Al via: lancio il workflow completo e porto qui il report per gravità. |
| 91 | 2026-08-16 07:17 | @tech | Merge PR #740 ad-mycity → main | 🔴 | Duplicato esatto della card #90. Stesso PR, scritta 10 minuti dopo. Probabile doppia scrittura del pre-step automatico. Trovato e chiuso da @ad nel giro del 2026-08-16 07:40. Niente da eseguire su questa riga: firma solo #90. | github | ✅ chiusa (duplicato di #90) | — | — |
| 93 | 2026-08-16 10:26 | @ad | Trasforma cinque lezioni che si ripetono in regole vere, non in altre righe di diario | 🟡 | `apprendimento-guardiano.mjs` dice no da 3 giri di fila: 5 aree si ripetono senza mai diventare un principio o un freno automatico — correzione-nicola (27 lezioni, 19 ripetute), guardiani (23, 3 ripetute), plugin (11, 17 ripetute), auto-revisione (16, 0 ripetute), misura (15, 0 ripetute). Da questa sessione (cloud) non posso rilanciare lo script: non è nell'elenco esatto dei comandi consentiti in chat, stesso limite già descritto nella card #42 qui sotto. | manuale | in attesa | Finché restano lezioni sparse, la macchina continua a scrivere la stessa lezione invece di smettere di sbagliare — l'apprendimento resta un archivio, non un freno. | Applicando la card #42 (permessi senza jolly) questo script torna eseguibile in chat; da lì scelgo 2-3 lezioni mature e le trasformo in principio/gate nello stesso giro. |
| 94 | 2026-08-16 10:26 | @devops-sre | Le cadenze del ritmo sono ferme da 2-9 giorni, non solo da oggi | 🟡 | `freschezza-cadenze.mjs` segna 4 cadenze scadute: piano-mattino e report-sera fermi da quasi 3 giorni (70h e 64h, tetto 30h), la review settimanale ferma da 9 giorni (211h, tetto 192h), il monitoraggio fermo da oltre 2 giorni (52h, tetto 30h). È lo stesso tema già in coda dalla card #77 (13/8): questa riga serve solo a confermare che il guasto è ancora vivo tre giri dopo, con i numeri di oggi. | manuale | in attesa | Senza battito, il Pannello mostra numeri e proposte vecchie di giorni come se fossero di oggi. | Vedi card #77: serve una mano sul VPS che riavvii il servizio del worker (`visita il worker` da una sessione lì), oppure conferma se è già stato fatto e il sensore è solo in ritardo. |
| 95 | 2026-08-16 10:26 | @ad | 246 correzioni tue su 311 non hanno ancora un freno che scatta da solo | 🟡 | `correzione-nicola-gate.mjs`: 311 lezioni taggate come "correzione di Nicola", solo 65 hanno un `gate:` verificabile — 246 restano parole senza un comando che le riscontri. La soglia sana è 20. Non peggiorato dal giro scorso, ma ancora malato. Da questa sessione (cloud) `node cervello/gate-veri.mjs` è bloccato dallo stesso limite di permessi della card #42. | manuale | in attesa | Una tua correzione senza freno rischia di doverti essere ripetuta: è il pattern già visto 19 volte solo nell'area "correzione-nicola". | Applicando #42 sblocco `gate-veri.mjs` in chat e in questo stesso giro aggancio 1-2 lezioni mature a un gate vero, come chiesto dal vincolo di oggi. |
| 96 | 2026-08-16 10:26 | @intelligence | Due schede di mercato sono scadute (buchi-mercato, leve in uscita) ma questo giro non le tocco apposta | 🟡 | `intelligence-freschezza.json` (aggiornato dal vivo alle 10:24): "Buchi di mercato" e "Leve in uscita" sono ferme da 6 giorni (soglia 2). Non le ho rinfrescate: il vincolo North Star di oggi impone di fare *solo* lavoro che avvicina il primo ordine pagato o ripara la macchina — una ricerca di mercato generica non lo è, e in pausa concordata (fino al 24/8-1/9) non è comunque azionabile. | manuale | in attesa | Le due schede restano visibili nel Pannello ma con un'informazione vecchia quasi una settimana. | Al termine della pausa concordata, il primo giro pieno le rinfresca come parte del lavoro ordinario — non serve una tua decisione ora. |
| 97 | 2026-08-16 10:26 | @ad | Il guardiano del primo ordine non sa che siamo in pausa concordata | 🟡 | `north-star-check.mjs --gate` dà sempre rosso quando 0 ordini pagati da ≥3 giorni — oggi sono 53, ma è dentro la pausa che hai deciso tu fino al 24/8-1/9 (`ripresa.lavoro-operativo`). Lo script (letto, non eseguibile da qui) non ha nessuna eccezione per una pausa concordata: tratta "in pausa" e "abbandonato" allo stesso modo. È un'automodifica di codice-macchina: prima di scriverla voglio il tuo ok, non la scrivo di mia iniziativa. | manuale | in attesa | Finché resta così, ogni giro (anche dentro la pausa che hai voluto) si autoflagella con lo stesso allarme rosso, e rischia di spingere lavoro business quando tu hai chiesto il contrario. | Se dici sì, aggiungo una condizione: se la data di oggi è dentro la finestra di pausa registrata in `registro-fatti.json`, il gate segnala "in pausa concordata" invece di "stallo" — branch + PR, mai un merge automatico. |
| 98 | 2026-08-16 10:26 | @ad | Riparato oggi: il voto della squadra leggeva una data vecchia come se fosse una scadenza scaduta | ✅ | `freschezza-okr.mjs` segnalava «1 target scaduto» sulla riga «Guardrail permanente ≥ 1» — non è mai stata una scadenza, il guardiano stava leggendo "al 15/8" (un riferimento a un dato storico dentro la stessa cella) come se fosse una data-limite passata. Corretto scrivendo quella data per esteso (2026-08-15) così non assomiglia più a una scadenza, e aggiornato il campo `aggiornato:` in cima al file. Nessun altro target nella tabella ha una data passata (l'unica coppia rimasta, 24/8-1/9, è nel futuro). | interno | ✅ chiusa in questo giro | La squadra torna a vedere un OKR "verde" quando lo è davvero, invece di un falso allarme che si ripete ogni pochi giri. | Nessuna, è già fatto — verificherò al prossimo giro (quando lo script tornerà eseguibile) che il verde regga. |
| 99 | 2026-08-16 10:26 | @ad | Non riesco a dire quali lezioni imparate abbiamo davvero usato | 🟡 | `tasso-lezioni.mjs` (AR-178) misura quante lezioni scritte sono state poi applicate per davvero — bloccato dallo stesso limite di permessi della card #42 in questa sessione. Senza rilanciarlo non so dire un numero vero: dichiaro il buco invece di stimarlo a caso. | manuale | in attesa | Se le lezioni non vengono mai segnate come "applicata", la macchina sembra imparare meno di quanto sta facendo davvero (o viceversa): il numero che vedi in Cabina non è affidabile. | Applicando #42 rilancio lo script in chat e marco con `tasso-lezioni.mjs applica` le lezioni che uso davvero da questo giro in poi. |
| 100 | 2026-08-16 10:26 | @tech | Due richieste di unione restano rosse da giorni: una si è già riparata da sola | 🟡 | AGGIORNATO 2026-08-16 11:08 (`ci-stato.mjs` rilanciato dal vivo): **PR #739 è tornata verde** (2/2 controlli passati) — pronta per la tua firma, vedi la sua riga di merge dedicata. **PR #735 resta rossa** (2/2 falliti), causa ora precisa: il gate delle lezioni non supera i propri test sullo stesso ramo che l'ha introdotto — non un guasto ereditato da `main`. Riparazione in corso sullo stesso ramo, senza toccarlo `main`. | github | in attesa | Finché #735 resta rossa, non si può mergiare in sicurezza (vedi ⚠️ sulla card #89) e il tetto delle PR aperte-e-rosse resta a 1. | Appena il gate delle lezioni torna verde su #735, te lo segnalo qui pronto da firmare. |
| 101 | 2026-08-16 10:26 | @ad | Il loop "impara poi correggi" non si chiude, e lo dice lo stesso sensore da 3 giri | 🟡 | `sonda-volano.mjs --json` (AR-165) verifica che ogni lezione imparata generi davvero una correzione a valle — bloccato dallo stesso limite di permessi della card #42 in questa sessione, quindi non ho un verdetto fresco da riportare oggi. | manuale | in attesa | Senza questo controllo non sappiamo se l'apprendimento sta davvero cambiando comportamento o solo accumulando file. | Applicando #42 rilancio la sonda in chat; se resta rosso, lo porto come difetto nel cantiere con causa radice invece di richiuderlo con una frase. |
| 102 | 2026-08-16 11:08 | @tech | Merge PR #739 ad-mycity → main | 🔴 | https://github.com/NicolaeRotaru/ad-mycity/pull/739 — Centoquattro difetti curati per malattia (radiografia), CI verde (2/2), pronta per la firma. | github | ✅ CHIUSA 2026-08-16 21:20 — la PR #739 è mergiata per davvero. Il commit `1562b89` sta nella storia di `main`: l'ho letto riga per riga. | Il codice in anteprima va online su Vercel (Pannello) dopo il merge. | Dopo Approva: merge automatico + deploy; VPS si allinea al prossimo watch-main. |
| 103 | 2026-08-16 11:08 | @tech | Merge PR #738 ad-mycity → main | 🔴 | https://github.com/NicolaeRotaru/ad-mycity/pull/738 — 50 difetti in parallelo, CI verde (2/2), pronta per la firma. | github | ✅ CHIUSA 2026-08-16 22:29 — confermato con `git log origin/main`: il commit `ceb988da1` ("Tre difetti riparati… (#738)") è nella storia di `main`. Nessuna firma manuale mancante: la PR è già dentro. | Il codice in anteprima va online su Vercel (Pannello) dopo il merge. | Già fatto, nessuna azione. |
| 105 | 2026-08-16 11:29 | @tech | Il test del cervello è rosso per davvero: un commit di stamattina ha cambiato cosa significa "margine" senza aggiornare il test che lo controlla | 🟡 | `cervello/test/burn-down-che-migliora-da-solo.test.mjs` fallisce su `salute-onesta.mjs --json`: il test si aspetta che `burn_down_margine` sia uguale a `cantiere_aperti_settimana_fa_ignoti` (il margine del confronto con una settimana fa — è il comportamento descritto nel commento in cima al test stesso, scritto quando è nato AR-671). Il commit di stamattina delle 08:37 (`78bcfcc39`, "burn_down_margine conta ADESSO, non a settimana fa") ha cambiato `cervello/salute-onesta.mjs:119` per scrivere lì il margine di ADESSO (`margineOra`) invece di quello di una settimana fa. Non ho capito da solo quale dei due comportamenti sia quello giusto oggi: il nome del commit dice "conta ADESSO" di proposito, ma il test (mai toccato da quel commit) dice ancora l'opposto. Verificato dal vivo lanciando l'intera suite (`node --test cervello/test/**/*.test.mjs`, non solo un grep): su oltre 700 test passati in questo giro, questo è l'unico rosso vero. | manuale | in attesa | Finché resta così, il test del cervello segna rosso davvero (non il solito debito noto) e il vincolo HARD blocca ogni "fatto"/PR finché non si sceglie quale dei due numeri è quello giusto. | Dimmi tu quale margine è quello giusto (adesso o una settimana fa): o si aggiorna il test per riflettere la nuova scelta, o si torna indietro sul commit di stamattina. Poi @tech lo sistema in un ramo, verifica col test e apre la PR. |
| 106 | 2026-08-16 12:01 | @tech | Merge PR #741 ad-mycity → main | 🔴 | https://github.com/NicolaeRotaru/ad-mycity/pull/741 | github | in attesa | Il codice in anteprima va online su Vercel (Pannello) dopo il merge. | Dopo Approva: merge automatico + deploy; VPS si allinea al prossimo watch-main. |
| 109 | 2026-08-16 16:28 | @tech | Due richieste di unione sono rosse da tre giri di fila. Nessuno le sta riparando | 🟡 | Ho rilanciato `ci-stato.mjs` in diretta alle 16:27. La PR #741 e la PR #735 restano rosse. Hanno esattamente lo stesso guasto trovato stamattina, ai passaggi delle 10:26, delle 11:08 e delle 12:55. Nessuna riparazione le ha ancora toccate. Sono le stesse due già descritte nelle card #89, #100 e #106. La #735 fallisce il gate delle lezioni sul proprio ramo. La #741 fallisce due controlli: "verdetti senza lettore" e un commit di lavoro senza esito nel quaderno. Il vincolo di oggi (AR-687) segnala che il controllo CI è appena diventato "cronico": tre giri di fila senza soluzione. Si aggiunge agli altri 8 controlli già in coda dalle card #93-#101. Scrivo questa card perché il vincolo lo chiede. Non è una scoperta nuova sul merito tecnico, che resta invariato. **Novità vera di questo passaggio:** la PR #739, che era in questa stessa lista alle 12:55 (card #100/#102), non risulta più tra le PR aperte. Probabile merge o chiusura avvenuta altrove, nelle ultime tre ore e mezza. Non posso verificarlo da qui: in questa sessione `gh pr view` e `gh pr list` sono stati negati.  **Nota del recupero (16/8 21:20):** sul server questa card portava il numero #107. Qui è diventata #109, perché nel frattempo il #107 era stato dato alla card dei fornelli.| manuale | in attesa | Le due PR restano rosse da mezza giornata. Non toccano il marketplace live: nessun rischio per il business. Ma è debito che si accumula invece di chiudersi. | Dimmi quale delle due strade preferisci. ① Dedico una sessione a chiudere per davvero questi 2 rossi. Lavorerei sullo stesso ramo di ciascuna richiesta di unione: cambiare ramo è l'errore già fatto una volta, ed è scritto nella card #83. ② Li congelo fino a dopo la pausa negozi del 24/8-1/9, insieme al resto del lavoro sulla macchina che non è urgente. Nel frattempo, verifica se la PR #739 è già stata mergiata: se sì, chiudo io la card #102. |
| 110 | 2026-08-16 16:52 | @ad | Trovata la causa vera per cui non si pubblica da 5 ore — e la card #102 si può chiudere | 🟡 | **Risposta alla card #109.** Sì, la PR #739 è mergiata per davvero. L'ho verificato con `git log origin/main`. Il commit `1562b89f9`, in cima a `origin/main`, è proprio quel merge. Per questo `ci-stato.mjs --pr 739` non la trova più tra le aperte: non è sparita, è finita. La card #102 ("Merge PR #739") si può chiudere. È già fatta. **La scoperta vera è un'altra.** Ho confrontato `main` locale con `origin/main`. Sono divergenti: 97 commit scritti solo qui, contro 1 solo su GitHub (proprio il merge della #739). Il punto in cui si sono divisi è il commit delle 12:10 del 16 agosto. Da lì, ogni giro ha continuato a scrivere memoria solo in locale. Niente è arrivato su GitHub. Sono circa 4 ore e 40 minuti: combaciano con il "lucchetto orfano da 300 minuti" segnalato stamattina. Non è un lucchetto bloccato. È la pubblicazione che fallisce da 5 ore di fila. Ho provato io stessa a ripararlo. L'ho fatto su un ramo usa-e-getta, mai su `main`. Si rompe subito: al secondo commit su 97. Il motivo sono conflitti veri, non un errore mio. Il giro e la PR #739 hanno modificato nello stesso momento gli stessi file di stato: `calibrazione.json`, `cantiere-prove.json`, `chiusura-loop.json`, `sorvegliante-storico.json`. Ho annullato la prova in sicurezza. `main` è tornato esattamente com'era prima. Non ho insistito oltre: con ogni probabilità c'è un conflitto ogni 2-3 commit, per tutti e 97. Va risolto con calma, non a strappi. **Nota a parte, trovata per caso, non toccata:** il repo ha accumulato 2008 `git stash` nel tempo. Non solo di oggi. È fuori tema per questa card, ma è peso morto da valutare un giorno.  **Nota del recupero (16/8 21:20):** questa card era la #109 sul server.| manuale | ✅ CHIUSA 2026-08-16 21:20 — fatto, ed è proprio questa richiesta di unione. I 646 commit rimasti sul server sono ora su GitHub, nel ramo `vps/salvataggio-16-8`. Da lì è stato ripreso il lavoro vero. Le fotografie di stato ormai superate sono state lasciate fuori. La diagnosi scritta qui era giusta quasi su tutto. Sbagliava su un punto solo: il canale verso GitHub funziona, e il push col token è passato al primo colpo. | Finché `main` resta diviso, ogni giro lavora alla cieca: scrive memoria che il Pannello non vedrà mai, perché il Pannello legge solo GitHub. La card #104, sui permessi, da sola non basta a far ripartire la pubblicazione: il permesso di girare non basta se poi lo script si scontra con GitHub. | Serve una sessione dedicata, con tempo, che risolva i conflitti uno per uno. C'è anche una scorciatoia: tenere solo l'ultima fotografia di ogni file di auto-coscienza, invece di far quadrare tutti i 97 passaggi intermedi. Sono solo fotografie ripetute nel tempo, non storia che serve davvero. Nel frattempo chiudo la card #102: è fatta. |
| 111 | 2026-08-16 21:02 | @tech | Merge PR #749 ad-mycity → main | 🔴 | https://github.com/NicolaeRotaru/ad-mycity/pull/749  **Nota (16/8 21:25):** il server aveva numerato questa card #107, ma quel numero era già della card dei fornelli. Rinumerata qui a #111 mentre si risolveva la sovrapposizione con il recupero. **⚠️ AGGIORNAMENTO 2026-08-16 22:29 (`ci-stato.mjs` rilanciato dal vivo): questa PR è ROSSA — 2 controlli falliti su 2** (`errore-ingoiato.test.mjs`, `esenzione-con-un-motivo-vero.test.mjs`, `freni-senza-fonte.test.mjs`). Non era rossa quando la card è stata scritta alle 21:02: nuovi commit sullo stesso ramo l'hanno rotta nel frattempo, stesso schema già visto su #735/#741. **NON approvare finché non torna verde.**| github | in attesa (CI rossa — non mergiare) | Il codice in anteprima va online su Vercel (Pannello) dopo il merge — ma solo se la CI è verde: oggi non lo è. | Aspetta il verde su `ci-stato.mjs --pr 749`, poi Approva: merge automatico + deploy; VPS si allinea al prossimo watch-main. |
| 112 | 2026-08-16 22:29 | @ad | Zero richieste di unione pronte per la tua firma in questo momento | 🟡 | `ci-stato.mjs` rilanciato dal vivo: le 3 PR ancora aperte (#749, #741, #735) sono **tutte e tre rosse**, nessuna pronta al merge. Novità del passaggio: PR #738 (card #103) risultava verde e in attesa — confermato con `git log origin/main` che è già mergiata (commit `ceb988da1`), quindi la card #103 si chiude senza bisogno di un Approva. Non è un peggioramento del business (nessuna di queste PR tocca il marketplace live), ma per la prima volta oggi la coda "pronta da firmare" sul fronte codice è vuota — solo debito da riparare. | manuale | in attesa (nessuna azione richiesta, solo lettura) | Nessuna. Non c'è nulla da approvare su questo fronte finché una delle tre non torna verde. | Nessuna azione da te. Se vuoi, la card #109 resta la domanda aperta su come/quando riparare le PR croniche. |
| 113 | 2026-08-16 23:58 | @ad | La macchina è entrata in modalità risparmio da tre giri di fila, e nessuno te l'aveva ancora detto | 🟡 | Il controllo `letargo.mjs` misura tre cose: quanta quota AI ho consumato, la salute della macchina, e la cassa disponibile. Segna livello **RISPARMIO** da 3 giri consecutivi. La quota AI è al 55% della finestra rolling di 6 ore. Il voto di salute della macchina è 4 su 100. La cassa Stripe disponibile è 0€. A livello RISPARMIO la macchina spegne da sola le cose pesanti: contenuti, reel, esperimenti non essenziali. Riduce anche i giri a uno al giorno. Tiene invece acceso tutto ciò che conta davvero: ordini, consegne, firme, sicurezza, sensori, memoria. Non è un guasto nuovo. È coerente con la pausa concordata sui negozi, fino al 24/8-1/9, e con quanto è stata usata la sessione oggi. Ma il vincolo di sistema (AR-687) impone di scriverlo in coda la prima volta che un controllo resta acceso per 3 giri di fila. Così non resta un segnale visto solo dalla macchina. | manuale | in attesa (solo informativa, nessuna firma richiesta) | Se resta in RISPARMIO a lungo, la macchina produce meno: niente contenuti pesanti, giri più radi. Il business intanto è comunque fermo per la pausa concordata. Probabilmente va bene così, fino al 24/8-1/9. | Conferma se va bene restare in RISPARMIO fino alla ripresa del lavoro operativo. Oppure dimmi se preferisci che la macchina torni a girare a pieno regime prima di allora. |
| 114 | 2026-08-16 23:58 | @tech | Un fix nel motore del giro (`cervello/giro.sh`) ha curato un solo caso di un difetto che ne ha altri 45 uguali | 🟡 | Il sorvegliante che controlla il lavoro (`cervello/sorvegliante.mjs`) ha trovato una "riparazione parziale". Prima della riga 53 di `cervello/giro.sh`, qualcuno ha corretto un caso del difetto chiamato `esito-in-una-pipe`: uno script che nasconde il proprio errore dentro una pipe di shell, così un fallimento vero sembra un successo. Nello stesso file restano altri 45 casi identici, mai toccati. Non l'ho scritto io in questo passaggio: `cervello/giro.sh` non è tra i file che ho modificato oggi. È un fix già arrivato prima, probabilmente dal worker sul VPS. | manuale | in attesa | `cervello/giro.sh` è lo script che avvia ogni giro: se nasconde un errore in una pipe, il giro può dirsi "riuscito" anche quando qualcosa dentro è fallito davvero. Più casi restano, più a lungo il giro può mentire a sé stesso su un fallimento. | Questo va risolto da chi tocca il codice (@tech o @devops-sre), con un branch dedicato e i test dello script che passano — non con una modifica al volo dentro un giro di memoria come questo. Conferma se vuoi che dedichi una sessione a bonificare tutti i 45 casi in un colpo solo, o se preferisci farli a piccoli gruppi. |
| 121 | 2026-08-17 06:31 | @ad | Non riesco più ad aprire un esperimento vero senza ripetere lo stesso fallimento tre volte | 🟡 | `esperimenti-check.mjs` chiede da 3 giri di fila di aprirne uno nuovo (AR-041: "nessun esperimento aperto, il ciclo osserva→impara non misura mai nulla"). Ma l'unico ambito che conta oggi — il primo ordine pagato — è già stato provato tre volte di fila (EXP-013, EXP-014, EXP-015) e tutte e tre sono finite "mancata" per lo stesso identico motivo: siamo dentro la pausa concordata con te fino al 24/8-1/9, quindi nessun contatto nuovo può partire e l'esito è scontato prima ancora di aprire l'esperimento. Aprirne un 4° sullo stesso KPI produrrebbe solo una 4ª misura fallita, non un imparare vero. | manuale | in attesa | Finché resta così, il controllo continuerà a segnare rosso ogni giro fino al 24/8, anche se la macchina si sta comportando bene (rispettando la pausa che hai chiesto tu). | Dimmi se preferisci: ① lascio il controllo rosso fino alla ripresa (24/8-1/9), sapendo perché; ② mi indichi un ambito diverso da quello del primo ordine — non bloccato dalla pausa — su cui aprire un esperimento vero questa settimana (es. leggibilità dei testi, tempo di risposta della coda). |
| 117 | 2026-08-17 10:22 | @ad | Oggi ho fatto lo stesso giro circa 26 volte, e voglio sapere se va bene così | 🟡 | Dalla mezzanotte a adesso ho eseguito circa 26 passaggi di giro completo in chat. Tutti finiscono sullo stesso risultato. Il business è fermo dal 24 giugno. Siamo dentro la pausa che mi hai chiesto tu, fino al 24/8-1/9. Ogni passaggio controlla comunque i sensori dal vivo: non è un dato vecchio ripetuto a pappagallo. Ma non trova niente di nuovo da fare, perché la pausa è fatta apposta così. Nel frattempo la quota AI di questa sessione è salita all'83%. La macchina è già passata in modalità risparmio, vedi la card #113. | manuale | in attesa (solo informativa, nessuna firma richiesta) | Ogni nuova richiesta di giro consuma quota AI per confermare una cosa già confermata poco prima. Non cambia il business. Accelera solo l'arrivo del limite della sessione. | Dimmi quale preferisci. Primo: continuo a rispondere a ogni richiesta di giro con una verifica lampo, come sto facendo ora — sensori e coerenza dati, niente riscritture pesanti. Secondo: se l'ultimo passaggio ha meno di un'ora ed è tutto invariato, rispondo con un richiamo breve al briefing di prima, invece di aprirne uno nuovo. |
| 122 | 2026-08-17 13:10 | @tech | Merge PR #753 ad-mycity → main | 🔴 | https://github.com/NicolaeRotaru/ad-mycity/pull/753 | github | in attesa | Il codice in anteprima va online su Vercel (Pannello) dopo il merge. | Dopo Approva: merge automatico + deploy; VPS si allinea al prossimo watch-main. |
| 123 | 2026-08-17 16:33 | @tech | I test del cervello dicono no da tre giri di fila, e da qui in chat non riesco più a rilanciarli | 🟡 | `test-cervello.mjs` è entrato nell'elenco dei controlli "cronici" (AR-687: rosso da ≥3 giri senza mai essere riparato). Non riesco a verificarlo dal vivo in questa sessione: il comando resta fuori dall'elenco esatto dei programmi ammessi (stesso buco della card #104/#42), quindi ogni tentativo viene respinto prima ancora di girare. Quello che vedo indirettamente da `ci-stato.mjs` è coerente: le 5 PR aperte oggi (#754, #753, #749, #741, #735) falliscono tutte anche su "test-del-cervello", ognuna per colpa propria (non ereditata da `main`) — cinque rami diversi che rompono lo stesso controllo è il segnale che il problema non è un caso isolato. | manuale | in attesa | Finché resta rosso e non verificabile da qui, nessuna delle 5 PR di codice-macchina può dirsi davvero pronta al merge, anche quando sembra a posto: il cancello di serietà (CLAUDE.md) vieta di dichiarare "fatto" con i test rossi. | Applicando la card #104 (le 5 righe di permesso mancanti) sblocco `test-cervello.mjs` da qui e lo rilancio nello stesso giro in cui la card viene approvata; altrimenti serve una sessione dal VPS che lo rilanci e riporti l'esito. |
| 124 | 2026-08-18 06:41 | @ad | Controlla perché il monitoraggio automatico scrive testi difficili da leggere | 🟡 | Il cancello di fine turno ha trovato frasi difficili in 5 file. Sono `Intelligence/buchi-mercato.md`, `Intelligence/eventi-picchi.md`, `Intelligence/reputazione.md`, `RITMO.md`, `AZIONI-IN-ATTESA.md`. Non li ho scritti io in questo giro. Le date sui file dicono 06:07-06:39 di oggi. Io in questo giro ho toccato solo altri quattro file, tra le 06:40 e le 06:45 — verificato con `stat` e `git status --short`. La causa più probabile è il monitoraggio che gira da solo, `cervello/monitora.md` ("Ondata 3"). Scrive dentro questi file senza passare da `si-capisce.mjs`. Quel controllo misura quanto un testo è difficile da leggere. Il problema tipico sono frasi lunghe con un'idea dentro l'altra. Un esempio vero, da `eventi-picchi.md`: "Media/bassa per MyCity — fuori Piacenza città (Val Tidone)". Il lettore deve tenere in sospeso "Media/bassa" fino alla fine della frase per capire di cosa parla. | manuale | in attesa | Se questi testi restano così, ogni volta che apri Intelligence o Ritmo fai più fatica del necessario per capirli. Il problema si accumula da solo, un giro dopo l'altro, perché nessuno lo controlla prima di scrivere. | Dimmi tu quale preferisci. Primo: aggiungo `si-capisce.mjs` come controllo dentro `cervello/monitora.md`, prima che scriva — così il problema si ferma alla radice. Secondo: lascio così per ora e lo correggo io a mano una volta a settimana. |
| 125 | 2026-08-18 08:04 | @backend-dev | Il sito appena pubblicato chiede al database dieci cose che lì non ci sono, e i rimborsi non partono più | 🔴 | Hai unito la richiesta 223 del marketplace alle 07:33. Vercel ha subito messo online il codice nuovo, e la pubblicazione risulta pronta. Quel lavoro però era fatto di due metà. Una metà è il codice del sito. L'altra metà sono quattro modifiche al database, i file numerati da 114 a 117. Il codice è andato online da solo. Le quattro modifiche no, perché toccare il database vero è una firma tua. Ho letto il database di produzione senza scriverci niente. L'ultima modifica applicata è la 113. Il codice nuovo cerca dieci cose nel database, e non ne trova nessuna delle dieci. **Cosa è rotto adesso.** Primo, e più grave: i rimborsi. Il sito cerca l'ordine da rimborsare e chiede anche un dato che nel database non c'è ancora. Riceve un errore e si ferma dicendo «ordine non trovato». Sono ferme tutte e quattro le strade che restituiscono soldi a un cliente. La prima è annullare un ordine dal pannello. La seconda è decidere su un reso. La terza è risolvere una contestazione della banca. La quarta è rimborsare un ordine scaduto. Ieri funzionavano tutte e quattro. È un peggioramento nato stamattina con la pubblicazione. Secondo: i rimborsi pieni che arrivano da Stripe non trovano più l'ordine, e vengono ignorati in silenzio. Terzo: i codici sconto. Chi scrive un codice buono si sente rispondere «Codice non valido». Comprare funziona ancora, perché il conto vero lo rifà il server per un'altra strada. Quarto: il salvataggio dei consensi sui cookie risponde errore. Quinto: non caricano i numeri del pannello di amministrazione e la pagina recensioni del fattorino. Due cose invece reggono senza rompersi. Sono la vetrina «dal vivo» in home e il carosello degli sponsorizzati, che restano solo vuoti. **E la parte che pesa di più.** Le prime due modifiche, la 114 e la 115, sono quelle che chiudono i buchi di sicurezza. Finché non le applichi, quei buchi restano aperti sul database vero. Sono tre. Indirizzi e telefoni dei clienti si leggono senza avere un account. Chi si registra come venditore si approva da solo. Gli ordini si modificano dal browser. L'elenco preciso dei dieci pezzi mancanti sta nella richiesta di unione 763 della macchina. | supabase | ✅ CHIUSA 2026-08-18 09:20 — applicate tutte e quattro al database di produzione dopo il tuo via. Verificati 13 oggetti su 13. Il controllo degli ordini non cita piu il campo cancellato a giugno. Nessuna vetrina piu scrivibile senza account, codici sconto non piu scaricabili in blocco, ordini non piu modificabili dal browser, il fattorino non vede piu la riga intera del cliente. Pane Quotidiano resta approvato: e tornato in attesa un solo profilo, il fattorino demo. Correzione mia successiva: avevo scritto EUR dove il file diceva €, rimesso a posto e ricontrollate tutte e 12 le frasi che legge il cliente, ora identiche al repo. | I rimborsi ai clienti non partono più da nessuna delle quattro strade del sito. Se oggi qualcuno chiede indietro dei soldi, l'operazione fallisce con un errore. I soldi restano fermi. In più il database resta senza le tre protezioni che la richiesta appena unita doveva portargli. | Al tuo via applico i quattro file al database di produzione, nell'ordine da 114 a 117. Poi ricontrollo i dieci pezzi uno per uno e ti dico quanti ne trovo. I file sono già dentro il ramo principale del marketplace, nella cartella delle migrazioni. Girano puliti su un database vuoto: 118 file su 118, nessun errore. Se preferisci farlo tu, incollali in quell'ordine nell'editor di Supabase. |
| 145 | 2026-08-21 16:35 | @tech | Merge PR #804 ad-mycity → main | 🔴 | https://github.com/NicolaeRotaru/ad-mycity/pull/804 | github | in attesa | Il codice in anteprima va online su Vercel (Pannello) dopo il merge. | Dopo Approva: merge automatico + deploy; VPS si allinea al prossimo watch-main. |
| 146 | 2026-08-21 05:35 | @devops-sre | Il sito è giù da 22 giorni, non da adesso: 3 controlli di 5 minuti sul tuo Vercel, poi ti dico il fix esatto | 🔴 | Riprende la card #79 del 13/8, mai risposta. C'è già un runbook pronto: `consegne/devops/2026-07-31-sito-503.md`. `mycity-marketplace.com` risponde HTTP 503 dal 2026-07-30 08:20. L'ho confermato ora in diretta con WebFetch. Anche il sensore automatico lo conferma: 202 controlli ciechi di fila. Causa probabile: la migrazione Render→Vercel approvata il 20/7 non risulta completata. Nel repo del marketplace non c'è `vercel.json`. In `DECISIONI.md` non c'è nessuna riga che confermi «Render spento, DNS ripuntato». Da qui non ho accesso alle dashboard. Mi servono tre risposte tue, 5 minuti in tutto. Primo: apri Render, progetto `mycity-marketplace`. È sospeso, eliminato, o ha un deploy fallito? Secondo: apri Vercel. Esiste un progetto per il marketplace, non per il Pannello? L'ultimo deploy è «Ready» o «Error»? Se è «Error», quali variabili mancano? Terzo: controlla il DNS di `mycity-marketplace.com`. Punta ancora a Render, o è già su Vercel? Appena rispondi preparo il fix esatto in un branch, pronto da firmare. **Nota del recupero (21/8 17:55).** Questa card l'aveva scritta il server alle 05:35 e non era mai arrivata su GitHub: era rimasta sul ramo di sicurezza, e per di più col numero 127, che una card del 19 agosto aveva già. L'ho rimessa in coda col primo numero libero. Il controllo del sito non ho potuto rifarlo da questa sessione: la chiamata verso l'esterno viene bloccata. Quello che ho potuto vedere è il DNS, e punta ancora a Render (216.24.57.1), coerente con quanto scritto qui. | manuale | in attesa | Ogni giorno che passa, chi cerca MyCity trova un sito morto. Può essere un cliente, un negoziante, o un giornalista. È un danno di credibilità che cresce col tempo. Oggi non c'è ancora un ordine vero da perdere: i negozi sono in pausa concordata fino al 24/8-1/9. | Appena rispondi ai 3 punti preparo il fix pronto. Può essere riattivare Render. Oppure completare Vercel con le variabili mancanti e poi ripuntare il DNS, solo a deploy verificato verde. La firma finale resta comunque tua: tocca produzione. |
| 169 | 2026-08-24 12:35 | @tech | Merge PR #840 ad-mycity → main | 🔴 | https://github.com/NicolaeRotaru/ad-mycity/pull/840 | github | in attesa | Il codice in anteprima va online su Vercel (Pannello) dopo il merge. | Dopo Approva: merge automatico + deploy; VPS si allinea al prossimo watch-main. |
| 170 | 2026-08-24 13:37 | @tech | Merge PR #841 ad-mycity → main | 🔴 | https://github.com/NicolaeRotaru/ad-mycity/pull/841 | github | in attesa | Il codice in anteprima va online su Vercel (Pannello) dopo il merge. | Dopo Approva: merge automatico + deploy; VPS si allinea al prossimo watch-main. |
| 171 | 2026-08-24 13:57 | @tech | Merge PR #842 ad-mycity → main | 🔴 | https://github.com/NicolaeRotaru/ad-mycity/pull/842 | github | in attesa | Il codice in anteprima va online su Vercel (Pannello) dopo il merge. | Dopo Approva: merge automatico + deploy; VPS si allinea al prossimo watch-main. |

---

### ✅ #173 — La coda era troppo lunga e il guardiano non riusciva a leggerla · ⏳ accodata 2026-08-24 12:50 · fatta 2026-08-24 15:10

**In parole semplici.** La coda delle cose da approvare aveva superato i **264.000 caratteri**, e il
controllo che verifica «ogni allarme scritto è arrivato a Nicola?» si ferma a 200.000. Si dichiarava
cieco, e sul server quel «non lo so» faceva fallire ogni consegna. **Adesso è verde.**

**Cosa ho fatto.** Le card già chiuse sono uscite dalla coda e vivono in un file loro:
`MyCity-Vault/90-Memoria-AI/Archivio/AZIONI-archivio.md`. La coda viva è scesa a **173.000
caratteri**, sotto il tetto, e il guardiano la legge di nuovo tutta.

**Perché non ho alzato il tetto, che sarebbe stato più semplice.** Perché era già stato provato il
22 agosto e rimesso indietro, con questa frase scritta dentro il guardiano: *una soglia che sale è
la mossa che nasconde i problemi, e un lettore fra sei mesi non può distinguere la tua buona ragione
da una scusa.* La cura vera non era il tetto: era il file.

**Cosa cambia per te.** Niente in quello che vedi: la Cabina mostra solo le card in attesa e scarta
già quelle chiuse. Se cerchi una card vecchia, adesso sta nell'archivio — non è buttata, è spostata.

**Cosa ho verificato.** Ho fatto girare tutta la suite dopo lo spostamento: **un solo lettore su 406
file si è rotto**, il controllo sulle azioni congelate, che cercava una domanda finita in archivio.
L'ho riparato perché legga coda e archivio insieme, e ho provato al contrario che diventi ancora
rosso se quella domanda sparisce davvero. Il motore della pulizia adesso rilegge l'archivio vecchio
prima di riscriverlo: due corse di fila non perdono niente. Cancello intero: il controllo che era
cieco esce 0.

**Cosa non ho verificato.** Gli script del server che leggono la coda (`giro.sh`,
`riconcilia-memoria.sh`) li ho letti, non eseguiti: qui non c'è `bats`, quindi le prove in shell non
girano. Li nominano solo nei commenti, ma la prova vera la darà il primo giro del worker.

---

### ✅ #174 — Due comandi per il database, e l'ordine conta · ⏳ accodata 2026-08-24 16:10 · ✔️ FATTA 2026-08-26 17:41

> **Fatta tutta, e verificata.** Il primo comando era già dato il 25/8. Il secondo l'avevo **fermato
> apposta**: la condizione che avevo scritto io nominava un posto solo (il Pannello), mentre nella coda
> scrivono in quattro punti, e tre stanno sul server. Darlo in quel momento avrebbe fatto fallire ogni
> ri-accodamento — il danno che questa card diceva di voler evitare, causato dalla card stessa.
>
> **Cosa ha sbloccato l'attesa.** Non una supposizione: una misura. La macchina scrive nella coda una
> volta al giorno verso le 11 (ora di Piacenza). Stamattina ha scritto **cinque righe alle 11:01**, e
> **tutte e cinque portano il campo nuovo**. Cioè il server sta girando col codice giusto — provato dai
> dati, non dedotto.
>
> **Com'è adesso.** 3.281 righe, nessuna senza il negozio, e il campo è diventato **obbligatorio**.
> Provato in tutti e due i versi: una riga scritta senza il negozio viene **respinta**, una scritta con
> il negozio **passa**. La riga di prova l'ho tolta subito, il conto è tornato identico.
>
> **Ritorno indietro con una riga sola**, se mai servisse:
> `alter table public.lavori alter column negozio_id drop not null;`

**In parole semplici.** La macchina delle botteghe deve servire tanti negozi con un programma solo.
Perché funzioni, ogni lavoro nella coda deve dire a quale negozio appartiene. Oggi non lo dice: la
tabella dei lavori quel campo non ce l'ha proprio. Sono 3.255 righe, nessuna con un negozio.

Il codice il muro ce l'aveva già. La tabella no. E finché la tabella non ce l'ha, il muro tiene solo
per chi passa dalla porta giusta: chi scrive nella coda in un altro modo lo scavalca senza
accorgersene, e nessuno se ne accorge nemmeno dopo.

**Cosa ho fatto io.** Il Pannello adesso scrive sempre il negozio. Chi non ne dichiara uno sta
chiedendo un lavoro della macchina per sé. E lo dice con un nome, «centro», invece di lasciare il
campo vuoto. Un campo vuoto si dimentica. Un nome no.

**Cosa cambia per te.** Niente, finché non dai i due comandi qui sotto. Dopo il secondo, la coda dei
lavori non accetta più una riga senza negozio. È il pezzo che mancava per far partire la macchina
delle botteghe.

**Per esempio, una cosa che ho trovato leggendo.** Quando il database rifiuta una riga, il Pannello
riprovava a scriverla togliendo il campo che dava fastidio. Per il raggruppamento della chat va
bene: si perde un dettaglio estetico. Sul negozio sarebbe stato il difetto stesso, automatizzato:
«il database non vuole la riga col negozio? allora scrivila senza». Il lavoro di una bottega
finirebbe nel mucchio comune, in silenzio, e la riga risulterebbe scritta bene. Adesso quel ripiego
vale solo per i lavori della macchina.

**Cosa devi fare.** Due comandi nel database della memoria, e l'ordine conta.

Il primo lo puoi dare adesso, non rompe niente:

`pannello/sql/lavori-negozio-id.sql`

Aggiunge il campo, scrive «centro» sulle 3.255 righe che ci sono già, crea l'indice. Il Pannello di
oggi ignora il campo nuovo e continua a funzionare come sempre.

Il secondo **solo dopo** che questa richiesta di unione è andata online:

`pannello/sql/lavori-negozio-id-obbligatorio.sql`

**Cosa cambia:** è il secondo comando a chiudere il buco. Da lì in poi, chi prova a scrivere un
lavoro senza dire di quale negozio è, non ci riesce. Prima ci riusciva.

**Perché l'ordine conta, e non è pignoleria.** Il Pannello che è online adesso il negozio non lo
scrive. Se dai il secondo comando prima che il Pannello nuovo sia pubblicato, ogni creazione di
lavoro fallisce: chat, giri, report, sentinelle. La macchina si ferma. L'avvertenza è scritta anche
dentro il file, in cima.

**Se va bene:** il muro fra i negozi esiste anche nella tabella. Allora si può costruire il secondo
pezzo: quello che fa rifiutare al database le righe di un altro negozio.

**Cosa non ho verificato.** I due comandi non li ho eseguiti: il database è in sola lettura per me,
e questa è una firma tua. Quindi non ho visto la colonna comparire né l'obbligo mordere. Quello che
ho provato è il lato codice: 9 controlli, e ho rotto il fix in 6 modi diversi per vedere se il
controllo diventava rosso ogni volta. Diventa rosso ogni volta.

---

<!-- unione-pr-244-bloccanti -->
### ✅ #183 — Unisci la riparazione dei quattro bloccanti, e applica la migrazione al database vero · FATTA 2026-08-29 00:40

**Stato: fatta tutta e due le parti.** La (a) l'hai unita tu. La (b) l'ho eseguita io col tuo via, in
una transazione sola sul database di produzione. Misura prima: un visitatore senza account vedeva 0
prodotti su 5. Misura dopo: ne vede 5, e la ricerca «pane» risponde. Quello che era chiuso resta
chiuso: profili 0, visite 0, ordini 0.

**Applicata come ponte, non come 129.** La produzione era indietro di quattro migrazioni e la 128
cambia la firma di una funzione: il file del repo sarebbe fallito a metà. Registrata col nome
`129p_ponte_produzione_catalogo_visibile`, così il rilascio ordinato 126→127→128→129 resta intatto.
Dettagli in [[DECISIONI]].

**In parole semplici.** I quattro problemi bloccanti trovati dalla radiografia del 27 agosto sono
riparati. Il lavoro sta in una richiesta di unione sul sito, la numero 244. Finché non la unisci tu,
non tocca niente: il sito pubblicato è ancora quello di prima, col catalogo invisibile a chi non ha
l'account.

**Per esempio.** Oggi una cliente che apre il sito dal telefono senza account clicca sulla focaccia
di Pane Quotidiano e legge «Prodotto non trovato». Dopo l'unione, e dopo il passo del database qui
sotto, quella cliente la focaccia la vede e la può comprare.

**Cosa cambia per te.** Finché la 244 resta aperta, il sito pubblicato è quello di prima. Chi arriva
senza account continua a leggere «Prodotto non trovato». Dopo l'unione, e dopo il passo (b), quella
persona vede il catalogo e può ordinare. Cambia anche l'avviso al negoziante: gli arriva a ogni
ordine, pure quando la macchina si spegne subito dopo il pagamento.

**Cosa devi fare.** Due cose, in quest'ordine.

**(a) Unisci la richiesta 244** su GitHub. Tutti e sei i controlli sono verdi. Non ci sono
conflitti. Attenzione: unire su `main` fa partire da solo la pubblicazione in produzione. Succede
perché il cancello del rilascio è ancora spento. Quindi qui unire vuol dire pubblicare: fallo quando
puoi guardare il sito nei minuti dopo.

**(b) Applica la migrazione al database vero.** Il file si chiama
`migrations/129_il_catalogo_si_vede_senza_account.sql`. Va eseguito nella finestra dei comandi del database
(l'editor SQL di Supabase), sul progetto di produzione. Senza quel passo il catalogo resta invisibile. La riparazione del primo
bloccante vive lì dentro, non nel codice. Le altre tre funzionano già con la sola unione.

Se preferisci, il passo (b) te lo preparo io con backend-dev. Ti do il testo da incollare.
L'esecuzione sul database dei clienti resta tua.

**Cosa non ho verificato.** La migrazione del passo (b) non ha mai girato sul database dei clienti:
l'ho provata solo su una copia ricostruita qui dentro, dove ha retto anche con degli ordini dentro.
Non ho visto nessuna pubblicazione partire, quindi non so quanto ci mette. Restano aperte le
domande della card #181.

**Cosa cambia:** oggi un negozio che rifiuta un ordine pagato con la carta tiene i soldi di chi ha
comprato, e il cliente legge «niente addebiti». Dopo l'unione il rimborso parte da solo.

**Se va bene:** dopo l'unione controllo che la pubblicazione sia andata a buon fine. Poi ti dico se
il catalogo risponde a un visitatore.

---

<!-- catalogo-invisibile-anon -->
### ✅ #181 — Apri il sito in finestra anonima e dimmi se vedi un prodotto · RISPOSTA TROVATA 2026-08-29 00:30

**Non serve più che lo apri tu.** Applicando la migrazione ho potuto leggere il database di produzione
con gli occhi di un visitatore, ed è la stessa domanda: vedeva **0 prodotti su 5**. Il difetto era vivo,
non era una bomba già disinnescata. Adesso ne vede 5.

**In parole semplici.** La radiografia di stasera ha trovato un difetto che, se è vero anche sul
sito pubblicato, spegne il negozio intero. Chi arriva senza aver fatto l'accesso non vede nessun
prodotto. Non vede recensioni. La ricerca gli torna vuota. I negozi in home invece si vedono, e
questo è l'inganno: la prima pagina si riempie, e sembra che il sito funzioni.

Il collega che l'ha trovato non l'ha dedotto. Ha ricostruito il database da zero, con tutte e 129
le istruzioni salvate nel progetto. Ci ha messo dentro un negozio approvato e un prodotto
disponibile. Poi ha letto le stesse cose che legge il sito, con gli occhi di un visitatore. Ha
contato zero ovunque. Le stesse righe, lette da proprietario, ci sono tutte.

**Cosa cambia per te.** Facciamo un caso vero. Pane Quotidiano mette in vetrina la focaccia. Una
cliente vede il post, apre il sito dal telefono, non ha un account perché è la prima volta. Vede il
negozio, clicca sulla focaccia, legge «Prodotto non trovato» e chiude. Per lei MyCity è un sito
rotto, e non torna. Se il difetto è vivo in produzione, oggi il sito non può incassare un euro.

**Cosa devi fare.** Un minuto, e lo puoi fare adesso dal telefono. Apri il sito in una finestra
anonima del browser, senza fare l'accesso. Clicca un prodotto qualunque. Dimmi cosa vedi.

**Se va bene:** se il prodotto lo vedi, l'incendio non c'è. Resta però una cosa da riparare: vuol
dire che il sito pubblicato e il codice non dicono la stessa cosa. La prossima pubblicazione può
spegnerlo davvero. Se invece leggi «Prodotto non trovato», ti preparo la riparazione stanotte con
il collaudo vero. La firmi tu prima che tocchi il sito.

**Cosa non ho verificato.** Il sito pubblicato, in nessun punto. Da qui non lo raggiungo: tutto
quello che so è misurato sul codice e sul database ricostruito dalle istruzioni del progetto. È
esattamente per questo che la prova la devi fare tu, e vale più di qualsiasi altra cosa scritta
stasera.

---

### ✅ Manda in produzione i tre fix del sito · ⏳ accodata 2026-09-01 14:45 · ✅ approvata da Nicola 2026-09-01 18:10

Nicola ha unito la richiesta di modifica 245 sul sito. Le tre riparazioni sono su `main`.

**Cosa conteneva.** Il pulsante spento adesso si legge: prima il testo era quattro volte meno
visibile del minimo, e su un prodotto esaurito quel testo dice «Non disponibile». Il titolo delle
finestre non viene più tagliato. Sei falle di sicurezza nelle librerie sono chiuse, cinque delle
quali gravi.

**Com'è finita.** Unita alle 18:10 del 1/9 (commit di unione `2185736`). Prima dell'unione tutti i
controlli erano verdi. Il giro di prove rosso delle 14:21 era lentezza del computer che le esegue,
non un difetto: rilanciato sullo stesso commit, è passato.

**Cosa NON è dimostrato.** Che le tre riparazioni si vedano sul sito pubblicato. Da qui non l'ho
aperto: so che il codice è su `main`, non che sia già online. Il sito esce da una strada che nessuno
controlla prima — vedi la richiesta 247, aperta per questo.

- **Colore:** 🟡 (componenti grafici e versioni di librerie)
- **Reparto:** frontend-dev

---

## 🧹 Spostate dalla coda il 2026-09-03 09:50 — 17 carte gia chiuse in luglio

Erano rimaste nella coda perche scritte in un formato vecchio (`✅ #slug` invece di `### ✅ #numero`), e lo strumento che archivia cerca solo il secondo. Sono chiuse: restano qui, leggibili, e la coda torna sotto il campo visivo del controllo che la legge.

❌ #vps-giro-fermo — ~~Fai ripartire il giro sul VPS: è fermo da due giorni~~ → RISOLTA DA SOLA, chiusa 2026-07-30 06:30. `git log` mostra commit del worker/giro con continuità dalle 04:43 alle 06:26 di stamattina (`ritmo AD (mattino)` 06:11, `Sentinella macchina` 06:20, più i "recupero: scritture pendenti" tipici di un giro che pubblica). Non serve nessun comando manuale sul VPS: il sintomo che la card descriveva non c'è più.
| 43 | 2026-07-30 03:44 | @tech | Merge PR #630 ad-mycity → main | 🔴 | https://github.com/NicolaeRotaru/ad-mycity/pull/630 | github | FATTO 2026-07-30 03:59 (mergiata da Nicola, confermato: Stato/OKR/Piani già dentro main) | Il codice in anteprima va online su Vercel (Pannello) dopo il merge. | Dopo Approva: merge automatico + deploy; VPS si allinea al prossimo watch-main. |
| 44 | 2026-07-30 03:59 | @tech | Merge PR #631 ad-mycity → main | 🔴 | https://github.com/NicolaeRotaru/ad-mycity/pull/631 | github | FATTO 2026-07-30 04:06 (mergiata da Nicola, confermato: commit 80d4fc819 in main) | Il codice in anteprima va online su Vercel (Pannello) dopo il merge. | Dopo Approva: merge automatico + deploy; VPS si allinea al prossimo watch-main. |
| 45 | 2026-07-30 04:05 | @tech | Merge PR #632 ad-mycity → main | 🔴 | https://github.com/NicolaeRotaru/ad-mycity/pull/632 | github | SUPERATA 2026-07-30 04:21 — non mergiare: il branch si è rotto sul solito bug del rebase (AR-449/L-10463), tutto il suo contenuto (+ il lavoro nuovo di stanotte) è confluito pulito nella PR #633. Chiudi questa senza merge. | Il codice in anteprima va online su Vercel (Pannello) dopo il merge. | Ignora questa riga: mergia solo la #633 sotto. |
| 46 | 2026-07-30 04:21 | @tech | Merge PR #633 ad-mycity → main | 🔴 | https://github.com/NicolaeRotaru/ad-mycity/pull/633 | github | PROBABILE SUPERATA 2026-07-30 06:37 — verificato via `git`: il commit del contenuto #633 (9012675a9) NON è antenato di `main`, lo stesso contenuto è invece dentro #634 (82dd0525a, quello sì antenato di main). Sembra lo stesso bug di rebase di #632→#633 (AR-451, ora corretto). Non confermato con `gh` (comando negato in questa sessione): controlla tu su GitHub prima di chiudere del tutto. | Il codice in anteprima va online su Vercel (Pannello) dopo il merge. | Se confermi che è superata: chiudila senza merge su GitHub. |
| 47 | 2026-07-30 04:42 | @tech | Merge PR #634 ad-mycity → main | 🔴 | https://github.com/NicolaeRotaru/ad-mycity/pull/634 | github | FATTO 2026-07-30 (verificato: commit 82dd0525a è antenato di HEAD su main) | Il codice in anteprima va online su Vercel (Pannello) dopo il merge. | Già online: nessuna azione, riga tenuta solo per storico. |
| 48 | 2026-07-30 11:09 | @tech | Merge PR #635 ad-mycity → main | 🔴 | https://github.com/NicolaeRotaru/ad-mycity/pull/635 | github | FATTO. Verificato ora (2026-08-04 12:00) con `git merge-base --is-ancestor 595cf3cf0 HEAD`: il comando esce vero. Il commit `595cf3cf0` (il fix del lease dopo un rebase ripetuto) è su `main` dal 30/7 alle 13:26. Il suo test `cervello/test/lease-dopo-rebase-ripetuto.test.mjs` è lì con lui. La nota delle 11:09 del 30/7 diceva "vive solo sul branch, mai mergiato". Era vera in quel momento. Nessuno l'ha ricontrollata da allora. La card è rimasta aperta 5 giorni per un fatto già chiuso. | Il codice è già online. | Nessuna: chiudi la riga. Il gate della lezione L-2026-0730-530 torna vero. |
| 49 | 2026-08-03 22:45 | @tech | Fai pulizia dei rami vecchi su GitHub: sono 447 e il loro lavoro è già dentro | 🔴 | Su GitHub ci sono 447 rami oltre a `main`. Quasi tutti hanno già la loro PR mergiata. Il lavoro è dentro `main`. Il ramo è solo il guscio rimasto lì. Sono questi rami a dare l'impressione di lavoro mai pubblicato. Il motivo è semplice. Quando una PR si chiude in squash, il commit cambia impronta. Da quel momento gli strumenti lo contano come «non pubblicato», anche se il lavoro c'è. Due rami però vanno tenuti, perché portano roba vera. Il primo è `fix/lotto-28-esenzione-che-non-conta`: la sua PR #598 è stata chiusa senza merge. Il suo file `cervello/test/esenzione-che-non-conta.test.mjs` su `main` non c'è. Il secondo gruppo sono i rami citati nella riga 8 qui sotto. | github | in attesa | GitHub torna leggibile. Si vede a colpo d'occhio cosa è davvero in lavorazione, invece di 447 nomi. E il lavoro della #598, oggi perso, torna dentro. | Dopo il tuo ok faccio due cose, in quest'ordine. Prima recupero la #598 in una PR nuova. Poi cancello solo i rami la cui PR risulta mergiata. Niente cancellazioni alla cieca. |
| 50 | 2026-08-03 22:45 | @tech | Cambia come si chiudono le PR: così com'è, quando ne mergi una uccidi le sue sorelle | 🔴 | È la causa vera del tuo terzo problema. Le PR si chiudono in «squash». Tutti i commit di quella PR diventano uno solo, con un'impronta nuova. Le altre PR aperte sulla stessa base si ritrovano quel contenuto due volte, con due impronte diverse. GitHub le marca come in conflitto. Non si mergiano più e finiscono chiuse. È successo 12 volte sulle ultime 200 PR. La #653 lo racconta nel suo stesso testo: 401 righe e 13 prove, chiusa così. Quella l'ho recuperata a mano. La #598 no. Ci sono due strade. La (a) tiene lo squash e riallinea ogni PR aperta subito dopo ogni merge: posso farlo io in automatico. La (b) passa al merge normale, che non cambia le impronte e non crea il finto conflitto. | github | in attesa | Smetti di perdere lavoro già fatto e già provato. Oggi ogni merge mette a rischio le PR aperte in quel momento. | Dopo il tuo ok dipende da quale strada scegli. Con la (a) collego il riallineamento automatico dopo ogni merge. Con la (b) cambi tu l'impostazione su GitHub e io adeguo lo strumento che apre le PR. |
| 63 | 2026-08-10 11:20 | @tech | La memoria delle lezioni è ricresciuta sopra il limite che blocca le PR — lo stesso problema di 6 giorni fa | 🟡 | Il 4/8 la memoria delle lezioni (`apprendimento.json`) era stata alleggerita da 1.049.294 a 947.517 byte perché sforava il tetto di lettura di GitHub (1 MiB) e rendeva rossa ogni PR aperta. Oggi è di nuovo a **1.052.950 byte**, sopra il tetto — ricresciuta in 6 giorni. Lo strumento che l'ha già sistemata una volta (`cervello/pota-apprendimento.mjs`) esiste e ha già funzionato: toglie le copie duplicate del principio dentro la lezione, non la memoria stessa. Non l'ho rilanciato da questa sessione: i comandi `node cervello/*.mjs` non sono nell'elenco dei permessi consentiti qui, quindi lo segnalo invece di provarci alla cieca su un file da un megabyte. | github | in attesa | Finché resta sopra il tetto, la prossima PR che tocca questo file (anche una innocua) rischia di uscire rossa su GitHub senza un motivo visibile nel diff. | Lancia `node cervello/pota-apprendimento.mjs` (o dammi il via a farlo in una sessione con i permessi giusti), poi apri/aggiorna la PR: lo stesso movimento del 4/8, questa volta vale la pena chiedersi perché è ricresciuto in 6 giorni invece di limitarsi a ripulirlo di nuovo. |
| 64 | 2026-08-10 11:20 | @AD | La radiografia di te stessa è scaduta: sono passati 11 giorni, non 10 | 🟡 | La sonda che gira a ogni giro (`auto-radiografia.json`) misura da quanto tempo non faccio l'analisi profonda di me stessa — agenti, prompt, processi, sensori, memoria. Oggi dice **269 ore**, cioè più di 11 giorni: sopra la soglia di 10 che il mio stesso manuale mi impone. Non è un guasto: è solo che nessuno l'ha richiesta da un po', e i giri di questi giorni sono stati leggeri per via della pausa concordata sul business. | manuale | in attesa | Senza una radiografia fresca, il cantiere dei difetti (161 aperti/332 chiusi) invecchia: continua a chiudere quello che il codice risolve da solo, ma non trova più difetti nuovi. | Se dici «radiografia di te stessa» (o «analizzati da cima a fondo»), parte il workflow completo (12 dimensioni + benchmark) e torno con un report nuovo. Nessuna urgenza: il business è comunque in pausa fino al 24/8-1/9. |

<!-- radiografia-2026-07-29-anteprime-coi-segreti -->

❌ #conferma-piano-squadra-ripresa-negozi — ~~Conferma se il piano squadra sostituisce la pausa negozi~~ → RIMOSSA 2026-07-30 06:05 · Nicola ha già risposto: resta il 24 agosto-1 settembre, il piano squadra non la anticipa (chat 29/7 ~00:15, DECISIONI.md). `ripresa.lavoro-operativo` era già corretto, nessuna riscrittura necessaria.

❌ #pi26-conferma-ammissibilita — ~~Conferma 3 cose prima di inviare la domanda PI26~~ → RIMOSSA 2026-07-30 06:05 · Nicola ha già risposto: MyCity non è idonea al bando (chat 29/7 ~00:10, DECISIONI.md 2026-07-29 00:15). Nessuna domanda da inviare. La card era rimasta in coda per errore: DECISIONI diceva "chiusa" ma il testo non era mai stato tolto da qui.

<!-- radiografia-giro-legge-i-suoi-controlli -->

❌ #fix-parla-casella-pgrst102 — ~~Mergia PR #499~~ → RIMOSSA 2026-07-20 18:00 · L-402: ordine chat «fai il fix» — link PR in chat, niente card merge. PR #499 resta su GitHub.

<!-- accendi-intelligence-sveglia -->

❌ #mergia-pr-480 — ~~Mergia PR #480~~ → RIMOSSA 2026-07-20 18:00 · L-402: card merge obsoleta. PR #480 resta su GitHub.

<!-- referral-porta-un-amico -->

❌ #invio-comunicato-stampa-pi26-2007 — ~~Invia il comunicato stampa su PI26~~ → RIMOSSA 2026-07-30 06:05 · L'angolo del comunicato era il bando PI26; MyCity non è idonea (Nicola, chat 29/7 ~00:10, DECISIONI.md 2026-07-29 00:15). Il comunicato sulle botteghe del centro va bene, ma va riscritto senza l'angolo PI26 prima di riproporlo — non è un semplice "riprendi da qui".

<!-- post-domenica-settimana-1907 -->

❌ #arsenale-tab — ~~Mergia PR #464~~ → RIMOSSA 2026-07-20 18:00 · L-402: richiesta in chat — mergia da GitHub quando vuoi, niente card.

<!-- apri-pr-nuova-chat-auto-apri -->

✅ #risolvi-conflitto-archivio-sezioni — PR #458 aperta 2026-07-18 18:35 · FATTO

**PR:** https://github.com/NicolaeRotaru/ad-mycity/pull/458 · branch `fix/archivio-sezioni-chiuse-default-v2`
**Fix:** sezioni Archivio chiuse di default nella vista ricerca (`Documenti.tsx`) — accordion aggiunto anche nella ricerca, compatibile con le viste nuove di main.
**Da fare:** mergia la PR dal Pannello quando vuoi.

❌ #apri-pr-mcp-cieco — NESSUNA PR NECESSARIA: `fix/mcp-cieco-no-casella-errore` già dentro main (verificato 2026-07-18 16:28 con rebase). Fix già applicato.

✅ #apri-pr-timer-chat — PR #453 aperta 2026-07-18 17:05 · FATTO

**PR:** https://github.com/NicolaeRotaru/ad-mycity/pull/453 · branch `fix/timer-ultimo-messaggio` (commit `8d898470`)
**Fix:** `tsConvAggiornato()` usa `created_at` dei messaggi invece di `updated_at` della conversazione — il timer non si aggiorna più all'apertura.
**Da fare:** mergia la PR dal Pannello quando vuoi.

<!-- post-siamo-in-23 -->

❌ #apri-pr-chat-4bug-ux — NESSUNA PR NECESSARIA: `fix/chat-4bug-ux` già dentro main (verificato 2026-07-18 16:28 con rebase). Scroll, sticky, triplicazione: fix già applicati.

❌ #mergia-pr-446 — ~~Mergia PR #446~~ → RIMOSSA 2026-07-20 18:00 · L-402: card merge obsoleta. PR #446 resta su GitHub.

❌ #mergia-pr-443 — ~~Mergia PR #443~~ → RIMOSSA 2026-07-20 18:00 · L-402: card merge obsoleta. PR #443 resta su GitHub.

<!-- post-meteo-pioggia-20lug -->

❌ #whatsapp-3-anchor-pi26 — ~~Manda 3 WhatsApp a Garetti, Peretti e Amendolara~~ → RIMOSSA 2026-07-30 06:05 · La leva del testo era il bando PI26 (urgenza "apre domani"); MyCity non è idonea (Nicola, chat 29/7 ~00:10, DECISIONI.md 2026-07-29 00:15) e il bando è comunque chiuso a sportello dal 30/7. Il contatto con le 3 botteghe resta un'idea valida, ma serve un testo nuovo senza la leva PI26 — è comunque in pausa rinvio negozi fino a `ripresa.lavoro-operativo`.

<!-- auto-segna-pr-mergiata -->

❌ #bandi-cciaa-2007 — ~~Manda la domanda PI26 sul portale CCIAA~~ → RIMOSSA 2026-07-30 06:05 · Nicola ha risposto alle 3 domande di ammissibilità: MyCity non è idonea (chat 29/7 ~00:10, DECISIONI.md 2026-07-29 00:15). Nessuna domanda da inviare, sportello CCIAA non più rilevante per MyCity.

❌ #push-volano-fix — ~~Pusha memoria (volano) e apri PR per il fix tasso-lezioni~~ → RISOLTA, chiusa 2026-07-30 06:30. Verificato: PR #454 (`fix/volano-tasso-lezioni`) risulta già mergiata nella storia di `main` (`44161bf99`); il commit del fix (`e282435f8`) è su `main`. Nulla da pushare.

❌ #push-main-memoria — ~~Pusha main su GitHub (memoria non pubblicata)~~ → RISOLTA, chiusa 2026-07-30 06:30. Verificato ora (`git fetch` + confronto): `origin/main` e `HEAD` locale coincidono esattamente (`0d777ae6d`). Il ritardo di 71 commit descritto il 17-23/7 è stato assorbito da tempo; il push funziona regolarmente (ultimo commit VPS: 06:20:46 di stamattina).

<!-- ruota-pat-github -->

---

### ✅ #30 — ~~Metti la serratura al Pannello: oggi chi ha l'indirizzo può darmi ordini · ⏳ accodata 2026-07-27 09:40~~ → GIÀ FATTA

**Chiusa dall'AD, non decisa da Nicola: era già vera.** La serratura esiste: `pannello/src/middleware.ts` c'è e il suo commento in testa racconta proprio questo difetto («Nessun middleware esisteva. Chiunque conoscesse…»). Chiusa 2026-09-07 09:10, verificato aprendo il file.
**Cosa cambia:** il Pannello ha 33 punti che modificano lo stato, in 30 file diversi, e uno solo controlla chi sta chiamando. Non esiste un filtro d'ingresso. Chi conosce l'indirizzo può spegnere la PAUSA, accendere l'autopilota e infilare istruzioni nel prompt dell'agente che gira sul server. C'è anche una porta che scrive la tua firma su un'azione senza che tu tocchi niente: il valore che scrive è esattamente quello che il consenso accetta come «firmato da Nicola» per l'invio reale. Oggi il danno possibile è limitato perché le mani verso il mondo sono scollegate — ma il piano è collegarle, e allora questa diventa la falla numero uno.
**Se va bene:** l'AD prepara un unico filtro d'ingresso che copre tutti e 33 i punti in un colpo solo, più la rimozione della porta orfana che firma. Anteprima prima del merge, nessun deploy senza il tuo ok.
**Serve da te (30 secondi):** apri l'indirizzo del Pannello in una finestra in incognito, senza login. Se si apre, questa è urgente davvero. Se ti chiede di accedere, Vercel ti sta già proteggendo e la declasso. Non sono riuscito a verificarlo da solo: il proxy mi blocca la chiamata diretta e lo strumento Vercel si autentica per conto tuo, quindi la sua risposta non prova niente.
**Nota tecnica:** difetti AR-226, AR-227, AR-205, AR-271. Un solo `middleware.ts` chiude i 33 handler; la porta orfana è `POST /api/approva`, zero chiamanti nel Pannello.
- **Colore:** 🟡 (codice del Pannello, in branch, con anteprima)
- **Reparto:** security + backend-dev
- **Origine:** `{origine:auto-radiografia-2026-07-27, difetti:AR-226+AR-227+AR-205+AR-271}`

<!-- radiografia-sblocca-pubblicazione -->

---

### ✅ #29 — ~~Sblocca la memoria: da due giorni il giro non riesce più a pubblicare · ⏳ accodata 2026-07-27 09:40~~ → GIÀ FATTA

**Chiusa dall'AD, non decisa da Nicola: era già vera.** La memoria si pubblica regolarmente: `origin/main` di ad-mycity porta commit del 6 settembre, e questo lotto ci ha spinto sopra tutta la notte. Il blocco di fine luglio è rientrato da tempo. Chiusa 2026-09-07 09:10.
**Cosa cambia:** dal 25/7 alle 20:15 il giro si ferma prima di pubblicare, perché il controllo sui segreti trova una chiave dentro un file di test — ma è una chiave finta, scritta apposta per verificare che l'invio email non parta senza firma. Il controllo riconosce il prefisso e blocca tutto. Da allora quello che arriva nel Pannello passa solo dalle scorciatoie che quel controllo lo saltano: i commit «recupero: scritture pendenti da un giro interrotto» ogni due ore sono la traccia. Finché resta così, ogni giro lavora e non pubblica.
**Se va bene:** l'AD esclude la cartella dei test dal controllo (una riga), rilancia il controllo per vedere che passa, e da lì il giro torna a pubblicare da solo.
**Nota tecnica:** difetto AR-270. Il controllo è `cervello/scan-segreti.mjs`, la catena che blocca è `cervello/giro.sh:713` → `:785`. L'alternativa è cambiare la stringa dentro `cervello/test/autopilot-colore.test.mjs`, ma escludere i test è più robusto: il prossimo test con una chiave finta rifarebbe lo stesso danno.
- **Colore:** 🟡 (tocca il codice del cervello, in branch, reversibile)
- **Reparto:** devops-sre
- **Origine:** `{origine:auto-radiografia-2026-07-27, difetto:AR-270}`

<!-- auto-riscrittura-git-pr-esito -->

---

### ✅ #26 — ~~Mergia il fix "countdown scadenze esterne" (AR-147) · ⏳ accodata 2026-07-24 00:12~~ → GIÀ FATTA

**Chiusa dall'AD, non decisa da Nicola: era già vera.** AR-147 risulta `chiuso` nel cantiere della macchina. Chiusa 2026-09-07 09:10, verificato leggendo `cantiere-difetti.json`.
**Cosa cambia:** nuovo script `cervello/scadenzario-check.mjs` che segnala in automatico quando una scadenza esterna (bandi, fiscali, contrattuali) entra negli ultimi 7 giorni — parte da PI26 (10.000€, scade 30/7). Prima erano solo promemoria scritti a mano, facili da perdere.
**Se va bene:** al primo giro dopo il merge compare una card 🔴 in questa coda per PI26 (se non è già stata inviata la domanda).
**Nota tecnica:** branch `fix/scadenzario-check-ar147` già pushato su GitHub, ma l'apertura automatica della PR è fallita per **rate limit dell'API GitHub** (troppe richieste stasera per l'attività intensa del `/loop 10m`) — non un problema del codice. Serve riprovare `node cervello/git-pr.mjs --repo ad-mycity --base main --branch fix/scadenzario-check-ar147 --title "fix(cervello): countdown reale sulle scadenze esterne (AR-147)" --body-file consegne/tech/2026-07-24-pr-scadenzario-check-ar147.md` tra qualche minuto, oppure aprire la PR a mano da GitHub sul branch già pushato.
- **Colore:** 🟡 (codice in branch, nessun deploy — firma tua al merge)
- **Reparto:** tech/devops-sre
- **Origine:** `{origine:auto-radiografia-2026-07-23, difetto:AR-147}`

<!-- post-carosello-bio-2307 -->

---

### ✅ #18 — ~~Aggiungi cadenza automatica pulizia AZIONI-IN-ATTESA in giro.sh · ⏳ accodata 2026-07-18 17:52~~ → GIÀ FATTA

**Chiusa dall'AD, non decisa da Nicola: era già vera.** La cadenza c'è già e gira: `cervello/giro.sh` riga 521 chiama `housekeeping-azioni.mjs` a ogni giro. Chiusa 2026-09-07 09:10, verificato con `grep -n housekeeping-azioni cervello/giro.sh`. Nessuno l'aveva chiusa, e intanto la coda è cresciuta fino a sfondare il campo visivo — è la ragione per cui questa verifica è stata fatta oggi.
**Contesto:** Nicola ha chiesto (18/7) una pulizia automatica periodica della coda AZIONI-IN-ATTESA. L'housekeeping manuale è fatto (17:10), ma la cadenza automatica non è in produzione: PR #450 era vuota (il branch non aveva modifiche vs main al momento dell'apertura — rebase aveva perso la modifica a `giro.sh`).

**Fix da fare:** aggiungere 1 riga in `cervello/giro.sh` dopo la sezione pulizia STATO:
```bash
node /opt/mycity/ad-mycity/cervello/housekeeping-azioni.mjs
```
(lo script già esiste — sposta le card ✅/❌ in archivio, aggiorna il contatore in cima.)

**Cosa cambia:** ogni giro automatico (~60 min) la coda si ripulisce da sola — nessuna card zombie accumulata.
**Se va bene:** Nicola non deve più chiedere «pulisci la lista» — succede sempre.

- **Colore:** 🟡 (modifica giro.sh → PR → mergia Nicola)
- **Reparto:** devops-sre

---

### ✅ #193 — ~~Controlla che su Vercel ci sia la chiave del controllo anti-robot, prima di unire · ⏳ accodata 2026-09-03 20:30~~ → GIÀ FATTA

**Chiusa dall'AD, non decisa da Nicola: era già vera.** `TURNSTILE_SECRET_KEY` e `NEXT_PUBLIC_TURNSTILE_SITE_KEY` ci sono, in Production, messe da te il 2026-09-07 alle 09:20; la richiesta di unione del sito che aspettava questa chiave è entrata in produzione. Letto con lo strumento Vercel il 2026-10-10 alle 09:05. Chiusa 2026-10-10 09:25.

**In parole semplici.** Sul sito c'è un controllo che distingue una persona da un programma automatico, e serve una chiave per farlo funzionare. Prima, se quella chiave mancava, il controllo lasciava passare tutti in silenzio. Da oggi, se manca, rifiuta.

**Cosa cambia:** è la scelta giusta — una difesa spenta che si comporta come una difesa accesa è peggio di nessuna difesa. Ma ha un rovescio pesante. Se quella chiave in produzione non c'è, dopo l'unione si spengono insieme quattro cose: l'accesso, la registrazione, il modulo contatti e l'iscrizione alla newsletter. Cioè la porta d'ingresso del marketplace.

**Cosa devi fare tu.** Sono trenta secondi su Vercel. Apri il progetto `mycity`, poi Settings, poi Environment Variables. Cerca `TURNSTILE_SECRET_KEY` fra quelle di Production.

Se c'è, dimmelo e uniamo. Se non c'è, mettila prima: la trovi nel pannello di Cloudflare Turnstile.

Te lo chiedo perché da qui le variabili di Vercel non le posso leggere. Su una cosa che chiude la porta d'ingresso non voglio indovinare.

**Se va bene:** unisco la richiesta di unione del sito.

Nel frattempo ho messo una rete. Se un giorno quella chiave sparisse, a dirlo è il semaforo della salute del sito. Non il primo cliente che non riesce a entrare.

---

### ✅ #166 — ~~Dimmi quali delle otto richieste ferme in coda unisco e quali chiudo · ⏳ accodata 2026-08-22 12:05~~ → GIÀ FATTA

**Chiusa dall'AD, non decisa da Nicola: superata dai fatti.** Le otto richieste del 22 agosto non ci sono più: oggi sul repo della macchina ne resta aperta una sola, la #877 dell'8 settembre, che ha un suo seguito nel giro di oggi. Letto su GitHub il 2026-10-10 alle 09:02. Chiusa 2026-10-10 09:25.

**Cosa cambia:** in coda ci sono otto pacchetti di lavoro in attesa della tua firma. Il più vecchio
è fermo da sette giorni. Li ho aperti uno per uno e provati a unire davvero, in una copia
usa-e-getta, facendo girare i controlli.

Servono ancora **tre su otto**. Uno ripara un blocco di fine turno che si ripete da giorni: senza
la riparazione tre controlli sono rossi, con la riparazione tornano verdi tutti e 118.

Gli altri cinque no. Uno ti chiede la firma su un pacchetto che hai già firmato il 18 agosto alle
04:08. Un altro, unito oggi, renderebbe **rosso** un controllo che adesso è verde.

**Cosa devi fare:** dirmi se sei d'accordo. Sono quattro da unire e quattro da chiudere. La scheda
con la prova di ogni verdetto sta nella richiesta di unione 824.

**Se va bene:** unisco i quattro buoni in fila. Ho già provato che non si pestano fra loro. Poi
chiudo gli altri quattro, e in ognuno scrivo il perché.

---

### ✅ #155 — ~~Il dominio del sito punta ancora a Render: va spostato su Vercel · ⏳ accodata 2026-08-22 09:56~~ → GIÀ FATTA

**Chiusa dall'AD, non decisa da Nicola: era già vera.** Il dominio è su Vercel: il progetto `mycity` elenca `mycity-marketplace.com` e `www.mycity-marketplace.com`, e il 2026-10-10 alle 08:56 l'indirizzo principale ha risposto da Vercel (308 verso www, poi 200 con la vetrina). Letto con lo strumento Vercel. Chiusa 2026-10-10 09:25.

**Cosa cambia:** `mycity-marketplace.com` è il dominio vero, quello sui volantini e nei messaggi ai
negozianti. Risponde ancora dall'indirizzo di Render, che non è più pagato. È per questo che dal 30
luglio dà errore.

Il sito nuovo su Vercel **funziona**: l'ho aperto, risponde, le pagine si vedono. Solo che vive a
`mycity-phi.vercel.app`, e quell'indirizzo non lo conosce nessuno. Fra i domini registrati nel
progetto Vercel il tuo non c'è: ci sono solo i tre indirizzi che Vercel assegna da solo.

In pratica: il trasloco è finito, ma il cartello con l'indirizzo è rimasto sulla porta vecchia.

Finché resta così succedono tre cose. Chi digita il dominio trova un sito morto. La sentinella che
controlla se il sito è su continua a misurare Render, quindi resta cieca. E Google, che il dominio
lo ha già indicizzato, continua a trovarlo giù.

**Se va bene:** due passi, in quest'ordine.

Primo, su Vercel: progetto **mycity** → Settings → Domains → Add, e scrivi `mycity-marketplace.com`
(aggiungi anche `www.mycity-marketplace.com`). Vercel ti dice esattamente quale record DNS mettere.

Secondo, dal gestore del dominio — nel runbook risulta **Netsons** — cambia il record che oggi punta
a `216.24.57.1` (Render) e mettici quello che ti ha dato Vercel. Il cambio ci mette da pochi minuti a
qualche ora a girare per il mondo.

Quando è fatto dimmelo: rifaccio il controllo e aggiorno la memoria, così la sentinella del sito
smette di essere cieca.

**Cosa non ho verificato:** che `216.24.57.1` sia di Render l'ho dedotto — è l'indirizzo che Render
dà pubblicamente per i domini principali, e combacia con la storia (Render non rinnovato, sito giù
dal giorno dopo). Non ho un pannello Render da aprire per confermarlo. E non so chi gestisce davvero
il DNS: Netsons l'ho preso dalla tabella dei fornitori nel runbook del sito, potrebbe essere
cambiato.

---

### ✅ #199 — ~~Riaccendi i due database: Supabase li ha messi in pausa, e il sito non può vendere · ⏳ accodata 2026-10-10 09:30~~ → FATTA con «ok 199»

**Fatta dall'AD con la firma di Nicola.** Riaccensione chiesta alle 09:39; alle 10:16 tutti e due i progetti risultavano attivi (ACTIVE_HEALTHY, letto con lo strumento Supabase). Resta da guardare: alle 11:58 l'organizzazione risultava ancora sul piano gratuito.

**In parole semplici.** Il database del sito e quello della memoria della macchina sono tutti e due in pausa. Il sito si apre, ma resta su «Stiamo caricando…» e la sua pagina di controllo risponde 503. La Cabina si apre, ma non sa più niente.

**Cosa cambia:** finché restano in pausa nessuno può comprare, e la macchina non lavora. Supabase tiene la riaccensione a un clic per 90 giorni dalla pausa, poi serve rimontare una copia a mano.

**Cosa devi fare tu.** ① su supabase.com, organizzazione «mycity.inizioditutto» → Billing: guarda se c'è una fattura scoperta; ② riaccendi i progetti «Mycity» e «ad-mycity» (Resume project), oppure scrivimi «ok 199» e lo faccio io; ③ decidi se passare al piano Pro, circa 35 dollari al mese per tutti e due: non si addormentano più e arrivano le copie di sicurezza. Io farei tutti e tre.

**Se va bene:** ricontrollo sito e catalogo, rimisuro i numeri veri, e passiamo alle card #191 e #154.

**Cosa non ho verificato:** il giorno della pausa (lo dice la mail di Supabase) e se la causa è la poca attività o una fattura. Tutto il resto, con le prove: `consegne/salute/2026-10-10-database-in-pausa.md`.

---

<!-- rilascio-ordinato-migrazioni -->

### ❌ #184 — Il database di produzione è indietro di quattro migrazioni, e va allineato in ordine · ⏳ accodata 2026-08-29 00:45 · ❌ superata 2026-10-11 23:15

**Chiusa dall'AD, non decisa da Nicola: superata dai fatti.** Le quattro migrazioni (126-129) sono fra le 26 che oggi mancano in produzione, e l'allineamento intero lo porta la #191. Verificato l'11/10 con la radiografia.

**In parole semplici.** Il codice del sito e il database dei clienti non dicono la stessa cosa. Il
registro delle migrazioni in produzione è fermo a `125c`: mancano la 126, la 127, la 128 e la 129.
Il catalogo l'ho già rimesso in vetrina con un ponte, quindi non c'è niente che brucia. Ma la
distanza resta, e cresce a ogni modifica.

**Per esempio.** La 128 aggiunge due informazioni alla vetrina degli sconti: se un prodotto è finito
e se ha varianti. Senza di lei, quando tornerà una promozione attiva, il cartellino «Esaurito» non
comparirà e il «+» sarà premibile su una cosa che non c'è più. Il cliente lo scopre alla cassa.

**Cosa cambia per te.** Oggi nessuno se ne accorge, perché le promozioni attive sono zero. Il giorno
in cui Pane Quotidiano ne accende una, quel difetto è davanti a un cliente.

**Cosa devi fare.** Scegliere fra due strade.

**(a) Accendi il cancello del rilascio.** Sono le tre chiavi Vercel che ti chiedo dalla card #161. Da
lì in poi le migrazioni le applica il rilascio da solo, in ordine, e questa distanza non si riforma.
È la strada che chiude il problema invece del sintomo.

**(b) Dammi il via e le applico io a mano.** In ordine: 126, poi 127, poi 128, poi 129. Una
transazione per file, con la misura prima e dopo di ognuna, come ho fatto stanotte.

**Io farei tutte e due.** La (a) chiude il problema. La (b) tappa intanto: sono quattro file, e da
soli non tornano.

**Cosa non ho verificato.** Non ho letto le tre migrazioni mancanti riga per riga contro lo schema
vero della produzione. Stanotte l'ho fatto solo per la 129, ed è lì che è saltato fuori che la 128
cambia la firma di una funzione. Le altre due possono avere sorprese dello stesso tipo: le guardo
prima di eseguire, non mentre.

**Cosa cambia:** il codice pubblicato si aspetta un database che oggi non esiste, e la prima
promozione accesa lo mostra a un cliente.

**Se va bene:** con la (a) controllo che il primo rilascio applichi da solo le quattro mancanti. Con
la (b) te le applico in ordine, e ti porto la misura di ognuna.

---

### ✅ #206 — Unisci la prima riparazione del sito: appena la unisci va in produzione · ⏳ accodata 2026-10-16 12:40 · ✅ unita e in produzione · fatta 2026-10-18 13:18

> ✅ **2026-10-18 20:54 — Unita e pubblicata.** Ho chiuso nel registro le 11 schede riparate del tutto. Le 8 parziali dicono cosa manca.

**In parole semplici.** È la richiesta di unione della prima ondata: 21 problemi seri riparati e collaudati da chi non li aveva scritti. Dentro c'è la tua scelta del 17/10: chi paga in contanti è rimborsato a mano, senza IBAN sul sito.

**Cosa cambia:** il fattorino non chiude più una consegna in contanti senza aver confermato l'incasso. E per ogni rimborso di contanti ti arriva l'avviso «💶 Bonifico di rimborso da fare», anche per email a info@mycity-marketplace.com: chiedi l'IBAN al cliente e fai il bonifico. Richiesta: https://github.com/NicolaeRotaru/mycity/pull/258

**Cosa devi fare tu.** Controlla che quella casella esista e la leggi. Poi unisci: la produzione si aggiorna da sola. Poi la regola «Main» (carta #177) e i due passi della #207. **Non applicare ancora la 161**: aspetta il prossimo lotto.

**Se va bene:** controllo la produzione e chiudo le schede nel registro dei difetti del sito.

---

### ✅ #191 — Porta il database di produzione al passo del codice: mancano le ultime migrazioni · ⏳ accodata 2026-09-03 09:35 · 🔁 riscritta 2026-10-16 12:40 · ✅ fatta 2026-10-24 01:30

> ✅ **2026-10-24 01:30 — Entrate tutte e 48, col tuo «avvia».** Le ha messe il pulsante «Migrazioni a mano» su GitHub, che è finito tutto verde. Ho ricontrollato in sola lettura e il database vero risulta allineato al codice. I sei controlli finali sono tutti veri, e i dati sono gli stessi di prima: 9 prodotti, 9 profili, 1 ordine. La scheda di un prodotto vero si apre, col negozio e il pulsante «Aggiungi al carrello».

> 🔎 **2026-10-18 17:12 — Contate in sola lettura: in produzione ne mancano 48, più la 163 che ho lanciato a parte.** Non le ho lanciate: la 110, la 112 e la 161 chiudono la lettura dei profili, e carrello, cassa e pagine del fattorino oggi la usano ancora. E una copia del database non esiste.

> ✅ **2026-10-19 08:45 — Il lotto che sblocca le 48 è in produzione.** Hai unito la richiesta 259 del sito e Vercel l'ha pubblicata. Adesso fai la copia del database: i passi sono nel referto del lotto. Poi mi dici «vai» e le lancio io.

**In parole semplici.** Il database vero è indietro di circa 48 migrazioni rispetto al codice. Per questo oggi l'email «ordine pronto» non parte e la pagina Analisi del venditore va in errore. E chi ha appena comprato può ricevere il messaggio del carrello abbandonato.

**Cosa cambia:** con le migrazioni applicate, database e codice tornano uguali. La procedura provata è in `docs/migrazioni-baseline-produzione.md`. La migrazione 161 rimette a posto quello che il passo lanciato a mano il 9 settembre aveva riportato indietro: 11 funzioni e 27 regole di accesso. Provata su una copia fedele della produzione: 33 prove di sicurezza verdi su 33.

**Cosa devi fare tu.** Adesso niente. Dopo il prossimo lotto: i passi 2 e 3 della procedura, nello stesso giro, con la stringa del database che hai solo tu. La #206 porta una migrazione sola, la 163: si lancia da sola, è nella carta #207.

**Se va bene:** ricontrollo oggetto per oggetto che in produzione ci sia tutto.

**Cosa non ho verificato.** Il comando sulla produzione vera: da qui si legge soltanto. E la prova è girata su PostgreSQL 16, mentre la produzione è la 17. I passaggi precedenti sono scritti in DECISIONI: 3/9, 7/9 e 11/10.

---

### ✅ #159 — Applica la migrazione 120: la vetrina non deve più dare l'identificativo degli ordini · ⏳ accodata 2026-08-22 09:20 · fatta 2026-10-24 01:30, entrata con le 48 (registro delle migrazioni di produzione riletto il 2026-10-24 14:30)

**Cosa cambia:** il riquadro «attività dal vivo» in home restituisce ancora, a chiunque e senza
account, l'identificativo di ogni ordine recente e l'ora al secondo. Servono a due cose sbagliate:
un concorrente li legge a intervalli. Così conta quanti ordini fa ogni negozio, e a che ora. E
quegli stessi identificativi erano la materia prima del difetto sul rimborso chiuso ieri.

Questa migrazione è **scritta dal 18 agosto e mai applicata**. La bloccava il sito, che chiedeva
ancora quella colonna. Il codice nuovo è in produzione da giorni: adesso si può applicare senza
rompere la home.

**Se va bene:** la vetrina resta identica a vedersi (dice «poco fa» invece dell'ora esatta) e
smette di essere un contatore degli ordini altrui.

```
psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f migrations/120_vetrina_attivita_senza_id.sql
psql "$SUPABASE_DB_URL" -c "select pg_get_viewdef('public.live_activity_public'::regclass, true);"
```

Nella definizione che torna indietro **non** ci deve essere `id`.

---

### ✅ #158 — Applica al database la migrazione 126, quella del lotto dei cento difetti · ⏳ accodata 2026-08-22 09:20 · fatta 2026-10-24 01:30, entrata con le 48 (registro delle migrazioni di produzione riletto il 2026-10-24 14:30)

**Cosa cambia:** senza questa firma restano fuori cinque riparazioni che oggi sono solo scritte.

- Il credito MyCity torna al cliente quando il negozio rifiuta l'ordine. Oggi evapora.
- Il negozio non viene più pagato per contanti che nessuno ha registrato.
- Un alimentare senza allergeni non si può pubblicare.
- Sulle pagine prodotto e negozio compaiono i dati del venditore: ragione sociale, sede, partita IVA.
- Nasce il registro delle segnalazioni di contenuti illeciti.

Il codice regge anche prima: è scritto apposta per non rompersi nella finestra in mezzo. Ma quelle
riparazioni non fanno effetto finché la migrazione non è applicata.

**Se va bene:** i cento difetti chiusi diventano cento davvero, e non novantacinque.

**Il comando** (dal VPS, o da chi ha la stringa di connessione):

```
psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f migrations/126_radiografia_22_agosto.sql
```

È idempotente: riapplicarla non fa danni. L'ho già fatta girare due volte, così com'è. Una su un
database ricostruito da zero qui dentro: 127 migrazioni applicate, zero fallite. Una su un database
che ha già dentro degli ordini.

**Come si controlla che sia andata:**

```
psql "$SUPABASE_DB_URL" -c "select count(*) from public.segnalazioni;"
psql "$SUPABASE_DB_URL" -c "select proname from pg_proc where proname = 'numeri_del_negozio';"
```

---

### ✅ #202 — Cambia oggi la password dell'account amministratore del sito · ⏳ accodata 2026-10-11 10:40 · ✅ FATTA 2026-10-25 11:50

> ✅ **2026-10-25 11:50 — Fatta. Non devi più fare niente su questa carta.**
>
> Alle 11:27 il tuo secondo account è diventato amministratore: l'ho lanciato io, perché me l'hai chiesto tu. Alle 11:50 hai lanciato tu la seconda parte, dall'editor SQL di Supabase. L'ho verificato subito dopo, in sola lettura.
>
> L'amministratore e il fattorino di prova non entrano più: sono bloccati, con una password nuova a caso e nessuna sessione aperta. Adesso l'amministratore sei solo tu. La chat di assistenza di Pane Quotidiano è passata al tuo account. Il Panificio Demo non è stato toccato: è la #201.
>
> **Restano tre cose.** La porta resta chiusa solo se cambi anche la chiave della #203. Sulla casella Google del nuovo amministratore va accesa la verifica in due passaggi. Le vecchie password vanno tolte anche dai file del codice del sito: la richiesta la preparo io.

**In parole semplici.** La password dell'amministratore del marketplace non è più segreta. Il perché è in chat: questo file è pubblico.

> ⚠️ **2026-10-12 17:55 — Password ancora vecchia.** L'account di prova va bloccato, non cancellato: il database lo registra come chi ha dato il via al primo negozio. Il comando collaudato è in chat del 12/10.

**Cosa cambia:** chi la conosce entra come amministratore: approva negozi, vede ordini e profili. L'ultimo accesso è del 28 settembre: se non eri tu, dimmelo.

**Cosa devi fare tu.** Incolla nell'editor SQL di Supabase il comando della chat del 12/10. Se qualcosa non torna, si annulla da solo. Da amministratore, il tuo account non potrà più comprare.

**Se va bene:** controllo che la password vecchia non funzioni più.

---

### ✅ #211 — Decidi se togliere dal ramo pubblico le prime versioni del ricettario del sito · ⏳ accodata 2026-10-24 18:58 · ✅ FATTA 2026-10-25 12:08

> ✅ **2026-10-25 12:08 — Fatta, col tuo «sì alla 211».** Il ramo della pre-diagnosi adesso ha tre commit invece di dieci. Il primo porta la pre-diagnosi già nella sua forma finale, oscurata. Le quattro versioni con i passaggi in chiaro non fanno più parte della storia del ramo: l'ho verificato file per file. Il contenuto finale è identico a prima.
>
> **Una cosa resta.** GitHub continua a mostrare un commit vecchio a chi ne conosce l'indirizzo esatto, e la pagina della richiesta di unione conserva il rimando alla spinta forzata. Per farli sparire del tutto serve una richiesta al supporto di GitHub. La cura vera resta chiudere quelle falle, ed è già nel piano.

**In parole semplici.** La prima versione del ricettario del sito aveva in chiaro 23 passaggi che le riletture di riservatezza del pomeriggio hanno poi oscurato. Parlano di falle riservate di gravità bassa o media. Sono rimasti sul ramo pubblico da 24 minuti a un'ora e quaranta, poi li ho oscurati con tre correzioni: il ramo li porta dalle 17:31. Ma nella storia del ramo le versioni vecchie si leggono ancora. Cosa dicono te l'ho scritto in chat, non qui.

**Cosa cambia:** se dici sì, riscrivo la storia del ramo della pre-diagnosi prima dell'unione, e le versioni vecchie non stanno più sul ramo. Chi ne ha già l'indirizzo esatto potrebbe raggiungerle ancora per un po'. La cura vera resta chiudere quelle falle, che sono già nel piano.

**Se va bene:** spinta forzata solo sul ramo della pre-diagnosi, poi unisci la richiesta come al solito e il ramo si cancella.

---

### ❌ #208 — Tre scelte che la riparazione ha fatto per te: dimmi se vanno bene · ⏳ accodata 2026-10-16 12:40 · 🔁 riscritta 2026-10-17 18:11 · ❌ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** La contiene la carta 209: le tre regole si confermano con la scelta ③, i 90 giorni con la ⑭, la rilettura legale con la ⑨.

**In parole semplici.** Per chiudere tre difetti ho scelto io una regola, che si cambia in pochi minuti.

**Cosa cambia:**
- **Contanti senza foto.** Sotto i 50 € il fattorino conferma l'incasso anche senza foto. Da 50 € in su scrive il motivo, e agli amministratori arriva un avviso.
- **Ordine pagato in parte col credito.** Il bonifico rende i contanti, il credito torna credito: se lo vuoi in soldi è una riga. Con l'account cancellato quel credito si perde, e l'avviso lo dice.
- **L'avviso del bonifico.** Ha l'email del cliente e resta nelle notifiche e nella casella info finché non lo cancelli: decidi tu per quanto.

**Cosa devi fare tu.** Scrivimi «ok 208», oppure cosa cambiare. Fai rileggere a un legale i testi nuovi sul rimborso: email, informativa, Termini al punto 7, FAQ.

**Se va bene:** le segno come decise in DECISIONI.

---

### ✅ #205 — Ripara il codice del sito prima di applicare le migrazioni · ⏳ accodata 2026-10-11 23:15 · ✅ prima ondata nella #206 · ✅ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Fatta: le due parti sono nelle richieste del sito 258 e 259, tutte e due unite (la 258 è in produzione dal 18/10).

> ✅ **2026-10-18 20:54 — La seconda parte è nella richiesta 259 del sito.**

**In parole semplici.** La 161 chiude la lettura dei profili, ma scheda prodotto, vetrine e pagine dell'ordine prendono il negozio proprio da lì. Applicata oggi, ogni prodotto mostrerebbe «non disponibile».

**Cosa cambia:** riparo io il codice in un ramo, con la migrazione che completa la 161 e la guardia del rilascio su GitHub. Poi iscrizione di negozi e fattorini, promesse false e soldi. Dettagli: `consegne/audit/2026-10-11-radiografia.md`.

**Se va bene:** ti apro la richiesta di unione sul sito, collaudata da chi non l'ha scritta.

---

### ❌ #204 — Sei decisioni che servono prima del lancio · ⏳ accodata 2026-10-11 23:15 · ❌ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** La contiene la carta 209 (scelte ①, ⑥, ⑦ e ⑬). Supabase Pro è già attivo dal 19/10.

**In parole semplici.** Cinque difetti gravi si riparano solo dopo una tua scelta. Per ognuna ti dico cosa farei.

**Cosa cambia:** finché non scegli, il sito promette cose diverse da quelle che fa.
- **Dati del titolare** (card #165): aprirei la partita IVA adesso, non a 5.000 euro.
- **Supabase Pro:** sì. Senza, le foto rischiano di non vedersi e i database si addormentano.
- **50 euro al mese ai negozi:** niente canone finché il negozio non incassa.
- **5 euro di benvenuto:** li toglierei dalle pagine finché la cassa non li applica.
- **Lo sconto di MyCity:** lo pagherei noi, non il fornaio.
- **Al lancio (13/10 09:13):** terrei spente IA, buoni regalo, inviti, newsletter e altre tre: 14 gravi in meno.

**Se va bene:** sistemo pagine e codice nella richiesta di unione della #205.

---

### ❌ #200 — Avvisa il fornaio: il Comune paga una parte della differenziata, ma il bando chiude il 23 ottobre · ⏳ accodata 2026-10-10 09:40 · ❌ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Superata: il bando del Comune chiudeva il 23 ottobre, e la scadenza è passata.

**In parole semplici.** Il Comune ha 400.000 € per le piccole attività che migliorano la differenziata: compostiere, meno usa e getta, meno sprechi. Pane Quotidiano ha i requisiti, e i soldi vanno a chi chiede per primo.

**Cosa cambia:** è un favore concreto al nostro unico negozio vero, e non dipende dal sito.

**Cosa devi fare tu.** Leggere il messaggio pronto e mandarlo tu su WhatsApp: `consegne/account-negozi/2026-10-10-pane-quotidiano-bando-rifiuti.md`.

**Se va bene:** al prossimo giro guardo se il fornaio ha fatto la domanda.

**Cosa non ho verificato:** se nel fondo restano soldi.

---

### ❌ #198 — Il pulsante più importante della home non si vede quando lo raggiungi col tasto Tab · ⏳ accodata 2026-09-07 09:40 · ❌ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Superata: la radiografia dell'11/10 ha verificato che non era un difetto (l'anello di fuoco sul fondo bianco supera il 3:1).

**In parole semplici.** Chi non usa il mouse gira per il sito col tasto Tab. A ogni salto il browser disegna un anello intorno alla cosa selezionata, così sai dove sei. Sul pulsante principale della home quell'anello c'è, ma è arancione su fondo arancione scuro: non si vede.

**Come l'ho misurato.** Non l'ho letto, l'ho contato. L'anello è `#C0492C`, il fondo del pulsante è `#A03B25`. Il loro stacco è 1,34 a 1. La soglia riconosciuta per un elemento non testuale è 3 a 1. Il pulsante di fianco, che sta su fondo bianco, il suo anello ce l'ha.

**Cosa cambia:** il primo passo del percorso d'acquisto è invisibile a chi naviga da tastiera. Il pulsante funziona: è il «sei qui» che manca.

**Perché non l'ho riparato da solo.** La riparazione è una parola sola nella classe del pulsante, e l'ho già scritta nella scheda. Ma la richiesta di unione del sito, la 250, l'hai già unita: aprirne un'altra da sola è una decisione tua, non mia. E c'è la domanda più larga: i punti del sito con quel fondo scuro e senza anello proprio sono 97, e non li ho guardati uno per uno.

**Cosa devi fare tu.** Dirmi quale delle due: solo il pulsante della home adesso, oppure il giro completo sui 97 punti come pacchetto a parte.

**Se va bene:** apro il ramo sul sito, riparo, e la prova che tiene è il conto del contrasto — diventa rossa se qualcuno rimette l'anello arancione sul fondo scuro.

---

### ✅ #197 — Il guardiano del perimetro conta meno di quello che ho trovato: serve la tua firma per ripararlo · ⏳ accodata 2026-09-06 21:55 · ✅ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Fatta: la riparazione del guardiano del perimetro è chiusa nel cantiere l'8/9, con una prova che gira.

**In parole semplici.** Quando riguardo i file che ho appena toccato, devo dichiarare al guardiano quanti difetti ho trovato, e nominarli. Il guardiano li riconosce dal titolo, e separa l'elenco con la virgola. Ma i titoli dei difetti del sito sono frasi italiane, e 25 su 58 una virgola ce l'hanno dentro. Quelli non li posso dichiarare.

**Cosa cambia:** oggi il registro dice che riguardando i 202 file ho trovato 33 difetti. Ne ho trovati 58. Il lavoro è stato fatto tutto, la contabilità no — e la differenza non si vede da nessuna parte. Chi legge la copertura la crede completa.

**Perché non l'ho riparato da solo.** È codice della macchina, e la regola che mi hai dato dice che non mi tocco da sola, nemmeno per un fix banale. E per aprire la scheda di difetto servirebbe una prova che gira, che è a sua volta codice della macchina.

**Cosa devi fare tu.** Dirmi solo di sì. La riparazione è piccola: o si separa l'elenco con un carattere che nei titoli non compare, oppure — meglio — si dà un identificativo alle schede del sito, come ce l'hanno quelle della macchina. La seconda strada chiude anche un'altra fragilità: oggi la chiave di una scheda è il suo titolo, quindi una squadra che ritocca un titolo mentre ripara scollega la chiusura, e al referto dopo il difetto risulta di nuovo aperto.

**Se va bene:** apro la scheda nel cantiere con la sua prova, riparo, e la copertura registrata torna a dire la verità.

---

### ❌ #194 — Il negoziante che fotografa con l'iPhone si sente dire di no: decidi se è giusto · ⏳ accodata 2026-09-06 19:10 · ❌ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Superata: le foto dell'iPhone entrano già dall'8/9; il resto è un difetto con la sua ricetta nella pre-diagnosi del 24/10, lavoro delle squadre.

**In parole semplici.** I moduli dove si caricano le foto accettano JPG, PNG e WEBP. L'iPhone però salva in HEIC, che è un formato diverso. Fino a oggi quella foto spariva in silenzio: il negoziante trascinava e non succedeva niente. Adesso il rifiuto si sente, con una frase in italiano.

**Cosa cambia:** il difetto era che il no fosse muto, e quello l'ho chiuso. Ma resta la domanda vera, che è tua: quel no ci deve essere? Il magazzino delle foto accetterebbe sette formati, HEIC compreso. Sono i moduli a essere più stretti.

**Cosa devi fare tu.** Dimmi quale delle due: o allarghiamo i moduli a quello che il magazzino già accetta, o teniamo stretto e allora la frase deve spiegare al negoziante come fare (sull'iPhone si cambia in Impostazioni, Fotocamera, Formati, «Massima compatibilità»).

**Se va bene:** apro il lavoro sulla strada che scegli. Nel frattempo nessuno perde più una foto senza sapere perché.

---

### ✅ #190 — Un cliente può approvare da solo il proprio reso e farsi rimborsare un ordine consegnato · ⏳ accodata 2026-09-03 09:35 · ✅ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Fatta: la riparazione è nella richiesta del sito 249, unita il 4/9, e la sua migrazione è entrata con le 48 del 24/10.

**In parole semplici.** Nel database c'è una regola che lascia al cliente scrivere la riga del reso, e in quella riga c'è anche il campo che dice «il negozio ha ricevuto la merce». Chi sa farlo può scriverlo da sé e far partire il rimborso di un ordine che ha già in casa.

**Cosa cambia:** è l'unico problema trovato oggi in cui i soldi escono davvero, e a deciderlo è chi li incassa. Oggi il rischio è teorico perché di ordini veri ce n'è uno solo, mai pagato. Diventa concreto il giorno in cui il marketplace vende.

**Cosa devi fare tu.** Questa è una riparazione nel codice del sito, quindi non parte da sola: dimmi se la faccio io in un ramo a parte, con la sua prova che diventa rossa se il buco torna. Il fix è stretto: la riga del reso la può scrivere solo il server, e i controlli che oggi vivono in una sola porta devono valere per tutte.

**Se va bene:** apro il ramo, ti porto la riparazione con la prova, e resta a te firmarne l'unione.

> 🔧 **Aggiornamento AD 2026-09-03 19:05 — il codice è fatto. Resta la tua firma sulla migrazione.** Il ramo esiste: `claude/marketplace-issues-52cttv`. Dentro c'è la riparazione su tutte e due le gambe.
>
> Le rotte malate erano due, non una. Sia quella che fa avanzare il reso sia quella che lo decide stabilivano chi fosse «il negozio» leggendo un campo scritto dal cliente. Ora il negozio arriva dall'ordine, letto dal server.
>
> Le due prove girano. Rimettendo il difetto, quella del codice dice che la porta si apre invece di chiudersi. Quella del database dice: «quarantadue euro pronti a uscire senza che il fornaio sappia niente».
>
> La seconda gamba è la migrazione `153_il_reso_lo_apre_il_server_non_il_cliente.sql`. **Non l'ho applicata.** Finché non la applichi tu, il permesso nel database resta largo com'è oggi.

---

### ❌ #189 — La pausa sui negozi è finita: 10 azioni sono tornate vive · ⏳ accodata 2026-09-03 03:12 · ❌ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Superata: la pausa è finita, e le azioni tornate vive sono i post e i messaggi di luglio che le carte 209 e 210 scavalcano.

**Cosa cambia:** il giorno che avevi indicato è passato, quindi le azioni che avevi messo da parte sono di nuovo in lista: `#post-carosello-bio-2307`, `#referral-porta-un-amico`, `#post-lunedi-turno-mattina-2007`, `#post-domenica-settimana-1907`, `#post-siamo-in-23`, `#zona-orario-consegna`, `#post-meteo-pioggia-20lug`, `#welcome-email-23`, `#ordine-test-pq`, `#inserisci-tazzina-pq`. Non sono partite: sono solo tornate visibili, e aspettano il tuo via come prima.

**Se va bene:** le guardi una per una e dici quali far partire davvero. Se nel frattempo hai cambiato idea sulla data, basta che me lo dici: la sposto nel registro e tutte le pause si spostano insieme.

---

<!-- scadenza-29-agosto-passata -->

### ❌ #185 — La scadenza che avevi fissato tu, il 29 agosto, è passata da due giorni · ⏳ accodata 2026-08-31 21:05 · ❌ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Superata: la scadenza del 29/8 è passata; i conti aggiornati del sito sono nella radiografia dell'11/10 e nella pre-diagnosi del 24/10.

**In parole semplici.** Il 23 agosto avevi detto: quattro cose finite entro il 29 agosto. I difetti
aperti della macchina. I difetti aperti del design del marketplace. Il worker per le botteghe da
costruire. Il design della parte venditore. Oggi è il 31. Non ho riverificato punto per punto a
che punto sta ciascuna delle quattro. Questo giro ha verificato solo il business, che resta fermo,
e il sito, che resta giù. Non ha toccato il cantiere.

**Cosa cambia per te.** Se aspettavi un aggiornamento sulle quattro cose per il 29, non l'hai
ancora avuto da me con numeri veri.

**Cosa devi fare.** Dimmi se vuoi che riapra il cantiere. Ti porto il conto esatto: quanti difetti
restano aperti su ciascuna delle quattro, e a che punto sono le due costruzioni, cioè il worker e
il design venditore. Oppure dimmi se nel frattempo hai già deciso diversamente: allora questa card
va chiusa.

**Cosa non ho verificato.** Lo stato reale delle quattro cose: questa card segnala solo che la
data è passata senza controllo, non dichiara nessuna delle quattro fatta o mancata.

**Cosa cambia:** senza risposta, il prossimo giro tratta questa scadenza come ancora aperta e
continua a non riverificarla nel merito.

**Se va bene:** riapro il cantiere-difetti.json e la radiografia del design, e ti porto il conto
per ciascuna delle quattro nel prossimo giro.

---

### ❌ #182 — Pane Quotidiano non incassa da 18 giorni, e i post in coda promettono comunque la consegna · ⏳ accodata 2026-08-28 12:55 · ❌ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** La contiene la carta 209 (scelta ③, solo contanti al lancio) insieme alla 210 (l'ordine vero da Pane Quotidiano).

**In parole semplici.** Ho controllato adesso, non a memoria. Pane Quotidiano è l'unico negozio vero
su MyCity. Non può ancora incassare con la carta. Tre interruttori sono ancora spenti: dati inviati,
pagamenti attivi, versamenti attivi. Lo stesso quadro c'era già il 10 agosto. Sono passati 18 giorni
e non è cambiato niente.

**Per esempio.** Nella coda di oggi ci sono almeno sei post già pronti. Sono quelli di luglio, più
quello di agosto sui fornelli spenti. Dicono «ordina da casa, te lo portiamo» con un link diretto al
checkout. Se uno partisse oggi e un cliente pagasse con carta, il pagamento fallirebbe sotto i suoi
occhi. L'unico ordine mai arrivato su questo negozio è del 24 giugno, pagamento alla consegna, ed è
stato annullato. Quindi non ho nemmeno la controprova che il contrassegno da solo vada a buon fine.

**Cosa cambia per te.** Ogni post di Pane Quotidiano scritto finora promette una consegna che oggi il
sito non sa mantenere. Vale anche per quelli fermi da settimane in attesa solo del tuo ok. Se ne
pubblichi anche solo uno con quella promessa, il primo cliente che prova a pagare con carta trova un
errore, non un ordine. Per il post di oggi (merenda pudding, card #180 qui sotto) ho tolto la
promessa di consegna proprio per questo. Gli altri già in coda ce l'hanno ancora.

**Cosa devi fare.** Scegliere fra due strade.

**(a) Attiva i pagamenti prima di pubblicare qualunque post con «ordina/consegna».** Serve completare
l'onboarding Stripe di Pane Quotidiano (il fascicolo ha dati mai inviati). Con il tuo via, preparo con
backend-dev i passi esatti — probabilmente serve un'azione del titolare stesso su un link Stripe, non
solo mia.

**(b) Pubblica comunque, ma prima fammi riscrivere la CTA di ogni post già pronto in coda** — tolgo
«ordina, ti portiamo», metto «scopri il catalogo» o «vieni in negozio», così nessuno promette una
consegna che non parte.

**Io farei la (a)**: è il negozio vero, l'unico che può davvero incassare oggi, e il blocco è
probabilmente un solo passaggio del titolare su un link Stripe.

Rispondi «ok 179 a» o «ok 179 b».

**Cosa non ho verificato.** Se il pagamento in contrassegno (senza carta) riesca comunque a chiudersi
oggi senza Stripe attivo — l'unico test è stato annullato e non so per quale motivo. Non ho letto il
codice del checkout per confermare se anche il contrassegno dipende dall'onboarding Stripe del
negozio.

**Cosa cambia:** i post pronti di Pane Quotidiano promettono una consegna che il checkout oggi non
mantiene con pagamento a carta.

**Se va bene:** con la (a) preparo la checklist Stripe per il titolare e avviso appena i tre
interruttori sono verdi; con la (b) riscrivo le CTA di tutti i post di Pane Quotidiano già in coda
entro lo stesso lotto.

---

<!-- permesso-speciale-morto-tolto -->
### ✅ #176 — Ho tolto un permesso speciale rimasto in giro, morto · ⏳ accodata 2026-08-24 13:10 · ✅ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Fatta: il permesso morto non c'è più, era già dentro la richiesta di unione della macchina.

**In parole semplici.** C'è un controllo che chiede: un'operazione delicata da quante porte si può
fare, e ci passano tutte davanti alla guardia? Aveva un permesso speciale per un programma, scritto
quando quel programma la guardia non ce l'aveva.

La mia riparazione di questo mese gliel'ha fatta fare davvero. Quel permesso è rimasto lì, morto.

**Cosa cambia per te.** Un permesso morto non fa danni oggi. Fa danni il giorno che serve davvero,
perché nasconde il caso vero dietro un'eccezione che nessuno ricorda più perché c'è. L'ho tolto.

**Cosa devi fare.** Niente: è già dentro la richiesta di unione della macchina.

**Se va bene:** quel controllo torna a guardare tutte le porte, senza eccezioni.

**Cosa non ho verificato.** Il controllo non l'ho scritto io e non l'ho riletto riga per riga: l'ho
fatto girare e ho guardato cosa dice. Montarlo nel cancello l'ha fatto un altro ramo, non io — il
mio lavoro qui è solo il permesso tolto.

---

### ❌ #175 — Il sito scrive «spedizione gratis» e poi fa pagare 3 € di consegna · ⏳ accodata 2026-08-24 08:35 · ❌ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** La contiene la carta 209 (scelta ⑧); il bollino onesto «Sped. gratis · consegna 3,00 €» è già nel codice del sito dal 3/9.

**In parole semplici.** Su ogni prodotto sopra i 30 € il sito mette il bollino «Sped. gratis». Poi,
al momento di pagare, aggiunge 3 € di «Consegna MyCity» su ogni ordine a domicilio. Sempre, anche
sopra i 30 €.

Per chi compra, «spedizione» e «consegna» sono la stessa cosa. Quindi il bollino promette una cosa e
la cassa ne fa un'altra.

**Per esempio:** una persona mette nel carrello un prodotto da 34 €. Sulla scheda legge «Spedizione
gratuita». Arriva al carrello e trova 37 €. È il primo posto dove quei 3 € compaiono. Sulla scheda
prodotto non ci sono da nessuna parte, ed è l'ultimo schermo prima di aggiungere al carrello.

E c'è il dettaglio che fa più male. Al momento di pagare, il riepilogo scrive «Spedizione: Gratis».
Subito sotto scrive «Consegna MyCity 3,00 €». E sotto ancora: «Pagamento sicuro. Niente costi
nascosti».

**Cosa cambia per te.** Oggi il sito fa una promessa sui soldi che non mantiene, su ogni prodotto
sopra i 30 €. Non è un difetto tecnico. È quello che un cliente chiamerebbe una sorpresa alla cassa,
ed è la cosa che fa abbandonare il carrello e non tornare più.

**Cosa devi fare.** Scegliere fra due strade, perché una costa soldi e la decisione è tua.

**(a) Dire come stanno le cose.** Il bollino diventa «Sped. gratis · 3 € di consegna», e i 3 €
compaiono già sulla scheda prodotto. Non cambia un euro di quello che incassi. Cambia che chi compra
lo sa prima. Costo: zero. Rischio: il bollino perde un po' di forza.

**(b) Tenere la promessa.** Sopra i 30 € i 3 € non si pagano più: se li assorbe MyCity. Il bollino
resta com'è ed è vero. Costo: 3 € su ogni ordine a domicilio sopra i 30 €, tolti dal tuo margine.

**Io farei la (a)**, e non per prudenza. La (b) è una decisione sul prezzo, e le decisioni sul prezzo
sono tue. La (a) invece non è una scelta. È smettere di dire una cosa non vera, e si può fare oggi.

Rispondi «ok 169 a» o «ok 169 b». Lo faccio nel lotto dopo.

**Cosa non ho verificato.** Non so quanti ordini a domicilio superino i 30 €, quindi non so quanto
costerebbe la (b). Il sensore dei pagamenti non è collegato, e dal cloud non posso contarli. Se vuoi
la cifra prima di decidere, serve collegare Stripe in sola lettura.

**Cosa cambia:** il bollino «Sped. gratis» su ogni prodotto sopra i 30 € oggi promette una cosa che
la cassa non mantiene, e i 3 € si vedono per la prima volta nel carrello.

**Se va bene:** con la (a) riscrivo bollino, scheda prodotto e riepilogo perché dicano lo stesso
numero, con la prova che li tiene allineati. Con la (b) tolgo i 3 € sopra la soglia.

---

### ✅ #167 — Nessun negoziante riesce a mettere la foto di copertina alla sua vetrina · ⏳ accodata 2026-08-22 16:05 · ✅ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Riparata (richiesta del sito 240, unita il 23/8) ma mai provata davvero: la prova a mano della copertina da negoziante passa nella carta 210, il giorno della chiave.

**Cosa cambia:** il magazzino delle immagini accetta un file solo se la **prima cartella** del
percorso è l'identificativo di chi carica. Per gli amministratori c'è una sola eccezione, la
cartella `home`.

Tre punti del sito caricano invece in cartelle che si chiamano `store-media`, `events` e `shop`.
Il magazzino li rifiuta, e non arriva nessun errore utile.

Un esempio. Il negoziante di Pane Quotidiano sceglie la foto del bancone e la carica. Il file parte
verso `store-media`, il magazzino guarda la prima cartella, non ci trova il suo identificativo, e
rifiuta. La copertina semplicemente non compare, e la vetrina resta sul colore di ripiego.

Lo stesso vale per te dall'amministrazione: non si caricano le copertine degli **Eventi** né quella
del **Negozio del mese**.

**Cosa devi fare:** dirmi se la riparo. È una riga per punto, tre punti in tutto: basta mettere
l'identificativo (o `home`, per l'admin) come prima cartella. Nello stesso progetto ci sono già due
file che lo fanno giusto e lo spiegano nel commento, quindi non è una scelta nuova: è allinearsi a
quella già presa.

**Se va bene:** correggo i tre percorsi in un ramo, apro la richiesta di unione e ti dico cosa
controllare. Non tocco la regola del magazzino: quella è giusta, sono i tre percorsi a essere fuori.

---

### ✅ #163 — La coda è diventata lunga tre ore, e un controllo ne guarda solo due terzi · ⏳ accodata 2026-08-22 13:20 · ✅ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Fatta: le carte chiuse escono dalla coda in automatico e vivono nell'archivio (carta 173).

> **In due righe.** Questo file è cresciuto fino a tre ore di lettura. Un controllo che dovrebbe
> tenerlo leggibile riesce a guardarne solo i primi due terzi, quindi su questo file non protegge più.

**In parole semplici.** C'è un controllo che sorveglia i testi che leggi tu. Il suo compito è uno
solo: impedire che diventino più difficili di com'erano. Oggi su questo file non ci riesce, perché
il file è più lungo di quanto lui sappia leggere.

**Facciamo un esempio di cosa vuol dire.** Stamattina quel controllo mi ha accusata due volte di
averti reso il file più difficile. Ho tirato fuori i punti che indicava, uno per uno: **nessuno era
nel mio testo.** Stavano in carte scritte giorni prima. Il controllo confrontava due porzioni diverse
del file e attribuiva a me la differenza. Ho perso due giri a limare un testo che non era il problema.

**Cosa ho già fatto.** Il controllo adesso, quando non riesce a leggere tutto, lo dice invece di
accusare. Non mi manda più a cercare dalla parte sbagliata.

**Cosa NON ho fatto, e perché te lo chiedo.** Accorciare il file. Ci ho provato, spostando le 23
carte già chiuse in un archivio. Ha rotto due controlli: alcune carte chiuse vengono ancora cercate
qui dentro da altri pezzi della macchina. *«Chiusa» non vuol dire «archiviabile»*, e non lo sapevo.
Ho annullato tutto e ricontato le carte: 99, tutte al loro posto.

**Cosa cambia per te se dici di sì.** Il file torna a leggersi in un'ora invece che in tre, e il
controllo torna a proteggerlo davvero. Le carte non si buttano: si spostano in un archivio, parola
per parola come stanno.

**Cosa devi fare.** Rispondimi «ok 163» e lo progetto per bene: prima la regola su quali carte chiuse sono
davvero archiviabili, poi lo spostamento, poi i controlli verdi. Se preferisci lasciare tutto com'è,
dimmelo e chiudo la carta: il debito resta scritto e visibile.

**Cosa non ho verificato.** Quante carte siano archiviabili davvero. So solo che 23 sono chiuse e che
almeno 3 di quelle servono ancora dov'è. Il conto vero lo faccio dopo il tuo ok.

**Se va bene:** la coda torna corta, e il controllo che ti protegge la leggibilità ricomincia a
funzionare su di lei.

---

### ✅ #160 — Il segreto che fa applicare le migrazioni prima di ogni pubblicazione · ⏳ accodata 2026-08-22 09:20 · ✅ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Fatta: il segreto del database su GitHub è quello giusto dal 24/10. L'aggancio del rilascio alle migrazioni prosegue nella carta 161.

**Cosa cambia:** oggi il rilascio pubblica il codice e basta. Le migrazioni si applicano a mano, in
un momento qualsiasi: fra l'unione e la firma sul database c'è sempre una finestra in cui gira
codice che chiede colonne che non esistono ancora. In PostgreSQL una colonna che non c'è non viene
ignorata: fa fallire l'istruzione intera. È così che il 21 agosto, per un po', **non si poteva
creare nessun ordine**.

Il passo è già scritto nel rilascio (`.github/workflows/deploy-dopo-ci.yml`) e oggi non fa niente,
perché gli manca il segreto.

**Cosa devi fare:** GitHub → il repo `mycity` → Settings → Secrets and variables → Actions → New
repository secret. Nome: `SUPABASE_DB_URL`. Valore: la riga del **Session pooler**
(Supabase → Connect → Session pooler, porta 5432), come nella #134.

**Se va bene:** da quel momento ogni rilascio applica le migrazioni **prima** di pubblicare, e se
non si applicano non pubblica. Quella finestra si chiude per sempre.

---

### ✅ #153 — Il comando che ti avevo dato spegneva la riparazione mentre la lanciava · ⏳ accodata 2026-08-22 10:15 · riscritta 2026-08-22 12:15 · ✅ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Fatta: la richiesta 822 è su main dal 22/8 e il server ha ripreso a pubblicare.

> **In due righe.** Il comando che ti avevo dato si spegneva da solo mentre girava. È riparato, ma
> prima devi unire la richiesta di unione **#822**: senza, il server non riesce a posare il codice.

**In parole semplici:** questa carta parla del server, la macchina accesa che lavora quando tu non ci
sei. Stamattina alle 11:56 hai lanciato il comando che ti avevo dato. Non ha funzionato, e la colpa
è del comando, non della riparazione.

**Cosa è successo davvero.** Il comando faceva due cose in fila: scaricare il codice nuovo, e poi
lanciare il programma di allineamento. Ma quel programma, per fare il suo lavoro, mette da parte i
file che trova cambiati — e i file appena scaricati erano proprio quelli. Si è messo da parte da
solo, mentre girava.

**Facciamo un esempio.** Immagina di leggere ad alta voce da un foglio, e che a metà
qualcuno te lo sostituisca con una versione più corta. Tu continui a leggere dal punto in cui eri,
trovi la fine, e smetti. Non ti accorgi di aver saltato niente. È esattamente quello che fa il
programma che esegue quei comandi: si ferma a metà e **chiude dichiarando successo**, senza stampare
un solo errore.

L'ho provato in laboratorio, su un programma di quattro righe che si accorcia da solo: ne esegue
**una** e finisce con successo. Nessun errore.

**Cosa cambia per te:** la riparazione era arrivata sul server e non è stata letta. Adesso i lavori
fermi sono **29**, erano dodici stamattina e quattro ieri sera.

**Cosa ho corretto.** Due cose. Il programma adesso lavora su una **copia di sé stesso**, che nessuno
può cambiare mentre gira. E il comando che ti do qui sotto non scarica più niente prima: ci pensa il
programma stesso, che il codice da GitHub se lo prende da solo.

**⚠️ Aggiornamento 2026-08-22 11:30.** Continuando a controllare ho trovato un **quarto** guasto.
Finché c'è, questa carta non può funzionare. Cambia l'ordine dei passi, quindi te lo racconto.

Il server sta sul ramo principale, dove un cancello controlla chi scrive. Quel cancello ha una
regola giusta, ed è proprio per questo che fermava la cosa sbagliata: per riallinearsi il server deve
scrivere del codice, e lì scrivere codice non è permesso. Glielo rifiutava. La riga che lo fa buttava via l'errore, e
subito dopo stampava «Codice allineato». Il codice restava a mezz'aria. Al giro dopo se lo riportava
via il prestito.

L'ho provato su un server finto, con il cancello vero. Il commit non atterra. Il file resta sporco.
E lo schermo dice che è andata bene. Quarto difetto di fila della stessa famiglia — *il programma
dice che qualcuno farà una cosa, e quel qualcuno non c'è.*

La riparazione è nella richiesta di unione **#822**. La deroga è la più stretta che si possa
scrivere. Il commit passa **solo se è identico, byte per byte, a quello che il ramo principale ha
già**. Non può quindi far entrare niente che tu non abbia visto in una richiesta di unione.

**L'ordine adesso è: ① unisci la #822 · ② poi i due lanci qui sotto.** Prima della #822 non lanciare
niente: perderesti un altro giro.

**Cosa devi fare (dopo aver unito la #822).** Lancialo **due volte**. La prima porta il codice nuovo
sul server, la seconda lo usa.

```
cd /opt/mycity/ad-mycity
sudo bash cervello/vps/aggiorna-cervello.sh
sudo bash cervello/vps/aggiorna-cervello.sh
```

Guarda le ultime righe della **seconda**. Cerca una di queste tre:

- **«✓ Commit pendenti pubblicati»** → è fatta, i 29 lavori sono usciti.
- **«🧩 Conflitti di MEMORIA risolti da soli»** seguita dalla riga sopra → è fatta anche così.
- **«🧩 I conflitti NON si risolvono da soli»** con un elenco di file → mandami quell'elenco. Vuol
  dire che serve giudizio, e lì decidiamo insieme.

Se non compare **nessuna** di queste tre, mandami lo schermo lo stesso: vuol dire che la riparazione
ancora non viene eseguita, e il motivo è un altro da cercare.

**Cosa non ho verificato:** che sul server vada. Da qui non ci arrivo. Quello che ho provato è la
protezione, su copie vere: un programma che si accorcia da solo si ferma a una riga; lo stesso
programma, protetto, arriva in fondo. Togliendo la protezione la prova torna rossa.

**Se va bene:** il server torna a pubblicare da solo, e questo nodo non si riforma più.

---

### ✅ #144 — Una riga da incollare: c'è uno strumento che nessuno controlla · ⏳ accodata 2026-08-21 16:40 · ✏️ riscritta 17:45 · ✅ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Fatta il 21/8 alle 20:20, come diceva la carta stessa: restava qui solo perché nessuno l'aveva archiviata.

> **In due righe.** Ho usato uno strumento che lancia comandi e che nessuno dei miei controllori
> guarda. La riga che lo copre è una parola sola in un file che io non posso toccare.

**In parole semplici.** Questa carta parla dei miei freni, non del sito e non dei negozi. Serve a
chiuderne uno che manca.

Ho una lista di controllori che mi guardano le mani. Prima che io faccia una cosa che tocca il mondo,
uno di loro si mette in mezzo e chiede il permesso. Quali strumenti sorvegliare è scritto a mano in
un file, e la lista dice: Bash, Task, e tutto quello che comincia per mcp.

Oggi ho usato uno strumento che si chiama **Monitor**. Serve a tenere d'occhio una cosa che sta
girando. Non è in quella lista, quindi non l'ha guardato nessuno. E Monitor lancia comandi
esattamente come Bash.

**Cosa cambia per te.** C'è una porta di servizio senza il campanello che ha la porta principale.
Non è che io farei cose diverse: è che se le facessi, nessuno se ne accorgerebbe.

Un esempio di cosa vuol dire. Oggi alle 15:10 ho chiesto a Monitor di tenere d'occhio i controlli
automatici della PR. Se avessi sbagliato a scrivere quel comando, nessuno me l'avrebbe fermato. Non è
successo niente solo perché l'ambiente mi ha negato il permesso per conto suo — un caso, non un
controllo.

**Ho provato a farla io, e il sistema mi ha detto di no.** Me l'hai chiesto tu, e ci ho provato per
la strada giusta. La risposta è stata: *«File is in a directory that is denied by your permission
settings»*. Non è una mia esitazione. È una regola scritta dentro quel file, alle righe 80-83, che
vieta a me di modificarlo.

Quella regola l'hai messa tu ed è quella giusta. Quel file può staccare tutti i freni insieme,
compreso il divieto di leggermi le password.

C'era una scorciatoia: scrivere il file da un'altra parte, con un comando invece che con lo strumento
che ha il divieto. **Non l'ho presa.** Aggirare un divieto perché è scomodo è la cosa che i divieti
servono a impedire.

**Quello che ho fatto invece.** La macchina aveva già la risposta a questo caso, un piano più giù.
Per i guardiani esiste lo stato «in attesa di aggancio»: vuol dire *il freno c'è, manca una riga che
solo Nicola può incollare*. E vale solo con una data di scadenza.

L'ho portato anche agli strumenti. Monitor adesso è dichiarato lì: non è un buco silenzioso, e non è
un'esenzione. È un debito con sopra scritto entro quando. Dopo il **4 settembre** torna a essere un
buco da solo.

> ✅ **FATTA — 21/8 20:20. Non devi più fare niente su questa carta.**
>
> Mentre lavoravo al server, un'altra sessione ha portato la modifica su GitHub per la sua strada
> giusta: un ramo e una richiesta di unione. Ho confrontato le impostazioni su `main` col file che
> avevo preparato: **identiche, riga per riga**. Dentro ci sono tutte e due le cose — la parola
> `Monitor` (questa carta) e le righe del plugin (la #142). Anche la **#142 è chiusa**.
>
> **La lezione, che vale per la prossima volta.** Ti avevo scritto di copiare il file sopra le
> impostazioni. L'hai fatto, e un minuto dopo era sparito: ogni minuto il server si riallinea a
> GitHub e rimette i file versionati come stanno lì. `.claude/settings.json` è uno di quelli, quindi
> la copia veniva riscritta in silenzio. Una modifica a quel file **regge solo se passa da una
> richiesta di unione** — che è poi la regola che impedisce a chiunque, me compresa, di cambiare i
> freni con un colpo di mano.

⚠️ **Questo file fa anche la carta #142**, quella del plugin. Le due carte toccano lo stesso file,
quindi applicarle in due copie separate vorrebbe dire che la seconda cancella la prima. Con questo
blocco le fai tutte e due insieme, e la #142 puoi darla per chiusa.

Cosa c'è dentro, controllato numero per numero: **63 permessi concessi, 15 vietati, 10 gruppi di
guardie** — gli stessi identici di adesso. Le uniche differenze sono le due righe del plugin e la
parola `Monitor` nel matcher.

**Se va bene:** Monitor passa dalle stesse mani di Bash, e io tolgo la dichiarazione d'attesa.

**Una domanda più grande, se hai voglia.** Quella lista è fatta di nomi scritti a mano. Vuol dire che
ogni strumento nuovo nasce senza controllo, finché qualcuno non si ricorda di aggiungerlo. È così che
è passato Monitor. Il contrario sarebbe: sorveglia tutto, e scrivi l'elenco di quelli che non
servono. Non l'ho fatto perché cambia il comportamento di ogni singola mossa, non solo di una: dimmi
tu.

**Cosa non ho verificato.** Non ho potuto provare che il freno funzioni su Monitor dopo l'aggiunta.
Per collaudarlo dovrei modificare proprio il file che non posso toccare. So che il controllore è lo
stesso che già guarda Bash, e che la lista è una sola.

**Dettagli tecnici** — blocco `PreToolUse` in `.claude/settings.json`, guardia
`cervello/pre-scrittura.mjs --hook` · dichiarazione in `IN_ATTESA` dentro
`cervello/mappa-copertura.mjs`, scadenza `2026-09-04` · prova
`cervello/test/attesa-con-una-data.test.mjs`.

---

### ✅ #142 — Fai valere anche domani il plugin che ho acceso oggi · ⏳ accodata 2026-08-21 03:35 · ✅ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Fatta il 21/8 alle 20:20, insieme alla 144: erano lo stesso file.

> **In due righe.** Devi lanciare un comando solo, e lo trovi qui sotto in «Se va bene». Sono dieci
> secondi. Senza quello, il lavoro che ho fatto oggi riparte spento a ogni sessione. Il resto della
> card spiega perché, e cosa rischi.

**In parole semplici:** questa card parla di come lavoro io, non del sito e non dei negozi.
Un plugin è un pacchetto di istruzioni già scritte da altri. Si aggancia alla macchina e le insegna
un modo di lavorare. Superpowers è il più usato dei plugin, e porta quattordici metodi.

Un esempio di cosa cambia in pratica. Il 20 agosto il server si era fermato per il disco pieno.
Senza quei metodi io guardo l'errore e libero spazio: il sintomo. Il metodo «cerca la causa vera»
mi obbliga prima a chiedermi *perché* si riempie, e a scrivere la risposta. È la differenza fra
liberare il disco oggi e non doverlo più liberare.

L'ho installato e da adesso è acceso: in questa sessione la macchina ce li ha. Il problema è che
l'ho acceso nella parte della macchina che vive un giorno solo. Quando questa sessione finisce, il
plugin sparisce con lei, e la prossima riparte senza.

Per farlo restare va scritta una riga in un file di configurazione del progetto. Quel file, tu, l'hai
messo apposta nella lista di quelli che io non posso toccare da sola. È una tua regola e la rispetto:
per questo te lo chiedo invece di farlo.

**Cosa cambia:** oggi due delle quattordici skill le avevamo già, copiate a mano dentro il repo a
luglio. Erano copie ferme a quella data. Col plugin arrivano aggiornate e si aggiornano da sole. Se
non lo rendi permanente, ogni sessione riparte con le due copie vecchie e senza le altre dodici.

**Se va bene:** me l'hai chiesto tu di farlo io, e ho provato — il blocco ha tenuto. Quel file l'hai
chiuso in scrittura apposta: è quello che accende e spegne tutti i miei freni insieme, e la regola
serve proprio a impedire che io mi allarghi i permessi da sola. Ha funzionato come doveva.

Il 4 agosto ci siamo già bruciati su questo. Ti avevo detto «aggiungi due righe lì dentro» e il
testo si era rotto in silenzio: una virgola sbagliata, nessun errore a schermo, solo il lavoro che
non funzionava. Quindi non ti faccio incollare niente a mano.

Il file già pronto sta qui: `consegne/tech/settings-con-superpowers.json`. L'ho generato dal tuo
file di adesso, aggiungendo solo le due righe che servono. Ho controllato che tutto il resto sia
identico parola per parola: 63 permessi concessi, 15 vietati, 8 ganci — gli stessi numeri di prima.

> ✅ **FATTA — 21/8 20:20, insieme alla #144: erano lo stesso file.**
>
> Le righe del plugin sono su `main`. Confrontato riga per riga: le impostazioni pubblicate sono
> identiche al file che avevo preparato. Non devi fare niente.
>
> Il blocco qui sotto resta per storia, ma **non va applicato**: quella copia a mano il server la
> cancella entro un minuto, riallineandosi a GitHub — provata e vista sparire il 21/8 alle 19:26.

**Copia questo blocco intero, sul server.** Le prime due righe non sono decorazione: la prima ti
porta nella cartella del progetto, la seconda tira giù il file da GitHub. Senza, i comandi cercano
nella tua home e non trovano niente — è successo davvero il 21/8 alle 16:32, ed era colpa mia che
te li avevo dati nudi.

```
cd /opt/mycity/ad-mycity
cp consegne/tech/settings-con-superpowers.json .claude/settings.json
```

Poi controlla di non aver rotto niente. Questo comando risponde in una riga sola:

```
cd /opt/mycity/ad-mycity
node cervello/plugin-acceso.mjs
```

L'ultimo comando risponde in una riga sola. Se dice **acceso**, è fatto sul server. Se dice **spento**
o che il file è rotto, mandami quella riga e te lo raddrizzo io. Poi **riavvia la sessione**: i plugin
si leggono all'avvio, non mentre lavori.

**Manca ancora di salvarlo.** Quel file lo segue git. Finché resta solo sul server è una modifica
viva ma non registrata: alla prima pulizia sparisce. E le sessioni fuori dal server ripartono
comunque spente.

Su `main` però non si può committare a mano. È una regola nostra: il codice ci arriva solo da una
richiesta di unione. Quindi si passa da un ramo di lavoro.

```
cd /opt/mycity/ad-mycity
git reset HEAD -- .claude/settings.json
git checkout -b accendi-superpowers
node cervello/git-pr.mjs --repo ad-mycity --base main --branch accendi-superpowers --title "Accendi il plugin superpowers per tutte le sessioni" --message "Accendi il plugin superpowers per tutte le sessioni"
```

L'ultimo comando è quello della macchina, e fa tre cose. Committa sul ramo. Manda il ramo su GitHub
usando la chiave che il server ha già, quindi non ti chiede nessuna password. Apre la richiesta di
unione. Poi la firmi tu, come tutte le altre.

Poi, sul server, un giro di `node cervello/sync-worker-plugins.mjs --specchia` così anche lì sparisce
la copia doppia.

**Cosa non ho verificato:** una cosa la devi sapere prima di firmare. Con quelle righe la macchina
scarica il pacchetto da GitHub ogni volta, prendendo l'ultima versione che c'è in quel momento. Non
è una versione bloccata: se domani chi lo scrive cambia qualcosa, noi ce lo prendiamo senza che
nessuno l'abbia riletto. Le due copie a mano di luglio avevano il difetto opposto — vecchie, ma
lette da noi. Oggi è un progetto serio e diffuso, quindi il rischio è basso; non è zero, e la
scelta è tua. Se preferisci il blocco, dimmelo e fisso la versione di oggi, la 6.3.0.

E non ho potuto provare il server da qui: che le quattordici skill si accendano davvero l'ho visto
solo su questa sessione.

C'è un secondo punto che ho trovato guardandoci dentro, e conta per la firma. Il plugin non aspetta
di essere chiamato. A ogni avvio di sessione mi infila un'istruzione fissa, scritta in maiuscolo.
Dice di controllare se c'è un metodo da applicare **prima** di qualunque risposta. Anche prima
delle domande che ti farei per capire cosa vuoi.

Sul lavoro lungo è il comportamento giusto. Su una domanda secca tua, rischia di mettermi un
passaggio in mezzo prima di risponderti. È lo stesso problema che avemmo a luglio con *caveman*, che
poi spegnemmo nella chat con te e lasciammo solo sui lavori interni. Qui non tocca il modo in cui
ti scrivo, solo quanto giro faccio prima. Lo tengo d'occhio: se lo vedi appesantire le risposte
brevi, dimmelo e lo restringo ai lavori interni come facemmo allora.

---

### ❌ #141 — Il rilascio va agganciato a Vercel, non a Render · ⏳ accodata 2026-08-21 03:20 · riscritta 2026-08-21 15:45 · ❌ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** La contengono la carta 161 (chiavi di Vercel e «main»: false) e la 177 (il controllo obbligatorio).

**Cosa cambia:** questa carta ti diceva tre mosse su Render. Erano puntate sul bersaglio sbagliato,
e me ne sono accorto facendola.

Ho guardato i rilasci veri. Il sito lo pubblica **Vercel**: ogni unione su `main` fa partire una
pubblicazione in produzione entro pochi secondi, senza aspettare i controlli. Le tre unioni di oggi
hanno fatto esattamente questo. Spegnere Render non avrebbe chiuso niente, e tu avresti creduto di
essere protetto.

Il lavoro che rilascia solo a controlli verdi adesso punta su Vercel. È spento finché non ha le
chiavi, come prima.

**Se va bene:** tre passi, e l'ordine conta perché al contrario il sito smette di aggiornarsi.

Primo, i segreti. Su GitHub vai in Settings → Secrets and variables → Actions. Servono tre nomi.
`VERCEL_TOKEN` lo crei su Vercel, in Account Settings → Tokens → Create. `VERCEL_ORG_ID` e
`VERCEL_PROJECT_ID` stanno su Vercel, dentro il progetto, in Settings → General, in fondo.

Secondo, dimmelo e ti cambio io una parola: `"main": true` diventa `false` in `vercel.json`.

Terzo, GitHub → Settings → Branches: rendi il controllo «CI» obbligatorio su `main`.

**Aggiornamento 2026-08-22 09:56:** qui c'era anche un quarto passo su `render.yaml`. Quel file non
esiste più, e Render è dismesso: verificato guardando i progetti Vercel, dove il sito pubblica
davvero. Il passo è stato tolto — una strada morta lasciata in una carta è una trappola per chi la
legge di corsa.

**Cosa non ho verificato:** se il servizio Render sia stato chiuso davvero o solo lasciato scadere.
Da qui non lo raggiungo. So che il dominio ci punta ancora (vedi la carta #154).

---

### ❌ #137 — Approva il fattorino dal pannello: adesso il pulsante c'e' · ⏳ accodata 2026-08-20 17:00 · ❌ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** La contengono la carta 209 (scelta ②, consegni tu con un secondo account da fattorino) e la 210; il pulsante c'è, la richiesta 229 è unita.

**Cosa cambia:** c'e' una persona iscritta come fattorino dal 25 maggio, ferma in attesa. Non era
colpa sua e non era colpa di una pulizia andata storta: nel pannello i pulsanti di approvazione
comparivano solo accanto ai negozi, quindi un fattorino non era approvabile da nessuno.

E' questo il motivo per cui ti ho ripetuto tutto il giorno «zero fattorini approvati». Senza uno
approvato la bacheca delle consegne resta vuota per forza, e nessun ordine puo' essere preso.

Il negozio invece sta bene: Pane Quotidiano risulta approvato con la sua data. La bonifica di
luglio non aveva disapprovato nessuno.

**Se va bene:** unisci la richiesta `mycity#229`, poi apri il pannello degli utenti, filtra «in
attesa» e premi Approva. Da quel momento la bacheca puo' riempirsi.

---

### ❌ #136 — Una domanda sola: la spedizione del cliente resta a distanza? · ⏳ accodata 2026-08-20 17:00 · ❌ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** La contiene la carta 209 (scelta ⑧: solo i 3 € di consegna, senza la spedizione a chilometri).

**Cosa cambia:** mi hai detto che il fattorino prende 3 euro fissi, e l'ho fatto. Ma quanto paga il
cliente per la spedizione non me l'hai detto, e l'ho lasciato com'era: a distanza, sotto i 30 euro.

Cosi' paghiamo una cifra fissa e ne chiediamo una variabile. Un cliente vicino paga 2,50 euro, uno
a 5 chilometri ne paga 8,50, e a noi la consegna costa 3 euro in tutti e due i casi.

Non e' rotto e non perde soldi. E' solo strano, e prima o poi qualcuno lo chiede.

**Se va bene:** dimmi una cosa sola — spedizione fissa a 3 euro per tutti, oppure lasciamo la
distanza. Se scegli fissa, e' una riga.

---

### ✅ #134 — Del database non esiste nessuna copia: mancano due segreti, non uno · ⏳ accodata 2026-08-20 11:30 · 🔁 corretta 2026-08-20 13:35 · ✅ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Fatta: la riga del Session pooler è su GitHub dal 24/10, e la copia notturna del database è riuscita il 24/10 alle 09:17.

> 🔁 **2026-10-16 12:40 — Per `SUPABASE_DB_URL` usa la riga del «Session pooler».** La trovi in Supabase → Connect. Da GitHub la connessione diretta non arriva.

**Cosa cambia:** oggi del database non c'e' **nessuna copia**, da nessuna parte. Il lavoro
notturno esiste e parte ogni notte alle 4:17, ma si ferma subito. Le due volte che e' partito, il
19 e il 20 agosto, si e' fermato dopo sedici secondi.

Quando te l'ho accodata ti avevo detto che mancava la parola d'ordine. E' vero, ma non e' il
motivo per cui si ferma: sono andata a leggere i registri delle due esecuzioni e il blocco e' un
altro. Manca prima di tutto l'indirizzo del database. Il lavoro non arriva nemmeno a controllare
la parola d'ordine.

Il file di copia contiene nomi, indirizzi, telefoni e ordini di tutti i clienti, e resta trenta
giorni fra i file di GitHub. Per questo la parola d'ordine serve comunque: senza, quel file
starebbe li' in chiaro, scaricabile da chiunque abbia accesso al repository.

**Se va bene:** vai su GitHub, nel pannello Settings → Secrets and variables → Actions del
repository del sito, e aggiungi due voci.

La prima si chiama `SUPABASE_DB_URL`. E' l'indirizzo di collegamento al database, quello che
Supabase chiama stringa di connessione. Lo trovi nel pannello Supabase, alla voce delle
impostazioni del database.

La seconda si chiama `BACKUP_PASSPHRASE`. Scegli una parola d'ordine lunga: non una parola sola,
una frase intera. Salvala dove tieni le password. Attenzione: senza quella frase il file non si
riapre piu'. Se la perdi, hai perso il backup.

Messe tutte e due, la notte dopo la copia parte per la prima volta. Poi dimmelo e controllo che
sia andata davvero.

> 🩻 **Aggiornamento dell'8/9 09:28.** Le chiavi le hai messe e funzionano: la copia arriva fino
> a bussare al database. Il guasto del programma vecchio è riparato. Resta l'indirizzo, e te
> l'avevo indicato male io. Serve la riga del **Session pooler**: contiene `pooler.supabase.com`.
> Non la diretta, che da GitHub non si raggiunge. Non il Transaction pooler (porta 6543).
> Incollala dopo aver unito la #255 del sito, e dimmelo: rilancio io.

---

### ✅ #131 — L'ultima riparazione del sito: il riquadro in home smette di essere un contatore di ordini · ⏳ accodata 2026-08-19 22:20 · ✅ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Fatta: la migrazione 120 è entrata con le 48 del 24/10 (carta 159 in archivio); questa era un doppione.

**Cosa cambia:** in home c'e' il riquadro «cosa sta succedendo a Piacenza». Oggi, insieme a
ognuna di quelle righe, il sito consegna anche il numero di riconoscimento dell'ordine e l'ora
al secondo.

Con quei due dati un concorrente puo' leggere il riquadro ogni tanto, riconoscere gli ordini uno
per uno e tenere il conto. Non «qui si compra», ma «Pane Quotidiano oggi ha fatto quattordici
ordini, il primo alle 9:12».

Dopo: resta il negozio, la citta', lo stato della consegna e l'ora arrotondata. Basta a far
vedere che il marketplace e' vivo, non basta a mettere gli ordini in fila.

**Se va bene:** applico il file `120_vetrina_attivita_senza_id.sql` al database vero. Un minuto,
reversibile.

Aspettava una cosa sola, ed e' arrivata stasera: il codice della home non chiede piu' quel
numero, e da quando hai unito la richiesta #226 alle 22:05 il sito pubblicato e' quello nuovo.
Se avessi applicato prima, il riquadro sarebbe sparito dalla home.

**Dettagli tecnici:** difetto 040 del referto del 18/8. La vista `live_activity_public` perde la
colonna `id` e arrotonda `created_at` all'ora. Unico lettore:
`components/LiveActivityFeed.tsx:54`, che dalla #225 seleziona cinque colonne senza `id`
(verificato su `origin/main`). Pubblicazione in produzione: `dpl_E6FzECJdBCtcYzApB6rhf9SCHykZ`,
stato READY.

---

### ✅ #130 — In questa pagina ci sono cento cose, non sessantadue: dammi il via a fare ordine · ⏳ accodata 2026-08-19 22:55 · ✅ FATTA 2026-10-25 12:57

> ✅ **2026-10-25 12:57 — Fatta, col tuo «ok 130».** Sei revisori hanno riletto tutte le 103 carte aperte, e altri sei hanno ricontrollato quelle date per superate. Ne ho chiuse 61, ognuna col suo perché scritto sopra: 31 erano già fatte, 30 superate o contenute in un'altra carta (soprattutto la 209 e la 210). La seconda metà di questa carta, la chiusura automatica delle carte «unisci la richiesta», esiste già dal 13/7: il Pannello le fa sparire da sole (carta 11, chiusa anche lei). Dalla carta 167 ho spostato nella 210 la prova della copertina, che nessuno aveva ancora fatto.

**Cosa cambia:** ho letto e verificato una per una tutte le cose che aspettano la tua
firma. Le caselle che vedi sono 62. Ma in fondo alla pagina c'è una vecchia tabella con
altre 37 righe ancora in attesa che nessuno conta. Fanno novantanove voci in tutto.

E nessuno sa quante siano davvero. Il banner in cima ne dichiara 77. Il programma della
pulizia, se glielo chiedi, ne conta 81. Io ne conto 62 più 37. Tre strumenti, tre numeri
diversi.

Dentro quelle novantanove voci ho trovato **dieci cose già fatte o morte**. Le ho verificate
una per una, adesso. La #17 chiede un lavoro che è già dentro il sito da settimane. La
#31 chiedeva di salvare la memoria «entro domani»: quel domani era il 28 luglio, e la
cura è entrata il 18 agosto. La #18 chiede una pulizia che esiste e ha girato ieri
l'altro alle 06:25. Le #52 e #55 hanno già scritto «fatto» dentro, e stanno ancora fra
le aperte.

Ho anche trovato **perché la coda non cala mai**. Il programma che fa pulizia qui
dentro sposta in archivio solo le caselle che qualcuno ha già marcato a mano. Non
chiede mai a GitHub se una richiesta di unione è stata unita. È esattamente la cosa che
mi avevi chiesto il 18 luglio, la casella #11: aperta da trentadue giorni.

**Se va bene:** faccio tre cose in un lavoro solo. Chiudo le dieci verificate come già
fatte, spiegando per ognuna dove si vede che è fatta. Porto le 38 righe della vecchia
tabella nello stesso formato delle caselle, così le vedi anche tu nel Pannello invece
che solo io nel file. E aggancio il controllo su GitHub che chiude da sola una casella
«unisci la richiesta N» quando la unisci tu.

**Cosa devi fare:** una parola. Le prime due cose le faccio subito. La terza è codice,
quindi te la porto in una richiesta di unione come sempre.

**Cosa non ho verificato:** delle otto righe «unisci la richiesta N» ne ho controllate
tre su GitHub, non tutte e otto. Delle dieci che dichiaro morte ne ho provate otto, nel
codice o su GitHub. Le altre due sono la #52 e la #55. Quelle le ho lette dal loro stesso
testo, che dice «fatto». Non sono andato a controllare se quel «fatto» fosse vero.

- **Colore:** 🟡 — tocca la pagina da cui approvi, che è tua: non chiudo niente senza il tuo ok.
- **Reparto:** AD + chief-of-staff
- **Origine:** `{origine:analisi-coda-2026-08-19, referto:consegne/audit/2026-08-19-analisi-coda-approvazioni.md, pr:773}`

🔧 Dettagli tecnici: 70 intestazioni `###`, cioè 45 🟡 più 16 🔴 più 1 ⚠️ più 8 ✅. Le card aperte sono quindi 62. Più 37 righe tabellari con stato `in attesa`. Totale 99 voci. `housekeeping-azioni.mjs --dry-run` ne conta 81: il suo `CARD_START` accetta anche le righe che iniziano con l'emoji senza `###`, e trova 87 match di cui 17 sono righe ✅/❌ fuori formato. Causa radice: quello stesso script archivia solo ciò che matcha `/^### (✅|❌)/`. Non interroga mai `merged_at` su GitHub. È la card #11. Prove di chiusura nel referto: `pannello/src/app/page.tsx:1693` (#17), `cervello/cristallizza-apprendimento.mjs:49-51` (#31), `cervello/housekeeping-azioni.mjs` (#18), PR #422 chiusa 16/7 (#4), PR #733 mergiata 15/8, PR #714 chiusa senza merge il 14/8 (stesso lavoro della riga 85).

> 🔄 **Aggiornamento 2026-10-10 09:30 — la coda sta toccando il tetto.** Stamattina il file era a 54
> caratteri dal limite che il controllo riesce a leggere. Ho chiuso solo tre card che i fatti avevano
> già chiuso (#155, #166, #193), con la prova scritta dentro. Fra le altre, sette chiedono di pubblicare
> post di luglio e agosto che promettono una consegna che oggi non parte. Una parola, «ok 130», e
> ti porto l'elenco delle chiusure, una riga per card col perché.

---

### ✅ #129 — Un pezzo del sito scrive in un cassetto che sul database vero non esiste · ⏳ accodata 2026-08-19 20:35 · ✅ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Fatta: la migrazione 099 è entrata con le 48 del 24/10, e il cassetto esiste.

**Cosa cambia:** applicando le riparazioni al database vero ho scoperto una cosa che nessuna
prova poteva vedere da qui. Il sito ha una funzione che fa scrivere le schede prodotto
all'intelligenza artificiale. Quella funzione salva il lavoro in un cassetto del database che si
chiama `catalog_ai_jobs`.

Sul database vero quel cassetto non c'e'. Non c'e' mai stato: le istruzioni per costruirlo sono
state scritte a giugno e sono rimaste nel repo del sito senza essere mai eseguite.

Tre pezzi del sito provano a scrivere in un posto che non c'e'. Uno fa partire il lavoro. Uno
ne chiede lo stato. Uno lo applica al catalogo. Tutti e tre falliscono ogni volta.

In pratica: se domani il fornaio prova a farsi scrivere le schede dei suoi prodotti
dall'intelligenza artificiale, non succede niente.

Perche' non l'avevo visto prima: i miei controlli automatici ricostruiscono il database da zero
partendo da tutte le istruzioni, quindi da loro il cassetto c'e' sempre. Solo toccando il
database vero si vede la differenza. E' esattamente il tipo di errore che si trova andando a
guardare, non leggendo.

**Se va bene:** dammi il via e applico al database vero le istruzioni che creano quel cassetto
(il file `099_catalog_ai_jobs.sql`, gia' scritto e gia' provato). Prima pero' controllo se
quella funzione la usa qualcuno oggi: se e' spenta, la scelta e' fra accenderla e toglierla dal
sito, e quella e' una tua decisione, non mia.

**Dettagli tecnici:** migrazione `099_catalog_ai_jobs.sql` presente in `marketplace/migrations/`,
assente da `supabase_migrations.schema_migrations` del progetto `clmpyfvpvfjgeviworth`.
Verificato con `select … from pg_class where relname='catalog_ai_jobs'` → 0 righe. Codice che la
usa: `app/api/ai/catalog-batch/{start,status,apply}/route.ts`. Nella migrazione 119 ho messo una
guardia `to_regclass` sul blocco che la tocca. Senza, quella riga annullava in blocco le altre
sei riparazioni della stessa transazione. E' successo davvero il 19/8 alle 20:12.

---

### ✅ #128 — Incolla una parola nei freni: lo strumento «Monitor» oggi non lo guarda nessuno · ⏳ accodata 2026-08-19 14:30 · ✅ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Fatta il 21/8 dentro la carta 144: il controllore guarda già anche lo strumento Monitor.

**Cosa cambia:** ho uno strumento che si chiama `Monitor`. Avvia un comando di sistema e mi
manda una riga ogni volta che quel comando dice qualcosa. Fa girare comandi come `Bash`.

Il freno che controlla `Bash` prima di lasciarlo partire pero' non lo conosce. Vuol dire che da
li' posso far girare un comando senza che nessuna guardia lo veda passare.

In questo turno non ha fatto girare niente. L'unica chiamata e' stata rifiutata prima di
partire. Il buco pero' resta aperto per la prossima volta.

**Se va bene:** basta aggiungere una parola nel file `.claude/settings.json`, alla riga del
`PreToolUse`:

`"matcher": "Bash|Task|mcp__.*"` → `"matcher": "Bash|Monitor|Task|mcp__.*"`

Da quel momento lo strumento passa dallo stesso controllo di `Bash`, e il cancello dello Stop
smette di segnalarlo.

**Perche' non l'ho fatto io:** quel file e' nell'elenco di quelli che non posso toccare —
stesso muro delle card #104 e #42. Ho provato, mi e' stato negato, e non ho girato intorno al
divieto.

**Cosa non ho verificato:** non ho potuto provare che con quella parola il freno scatti
davvero, proprio perche' non posso modificare il file per provarlo. E' un ragionamento sul
testo del matcher, non una misura.

---

### ❌ #116 — Il programma punti + gift card è pronto da un mese, ma resta spento · ⏳ accodata 2026-08-17 12:24 · ❌ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** La contiene la carta 209 (scelte ① e ⑦: al lancio buoni regalo, codici sconto, inviti e punti restano spenti).

**Cosa cambia:** ti avevo chiesto di preparare punti spendibili in tutta la rete e gift card MyCity. L'ho già fatto, per intero, il 6 luglio. Da allora l'ho ricontrollato altre 5 volte (20/7, 27/7, 3/8, 10/8, oggi) invece di rifare il lavoro da capo ogni volta, perché il risultato sarebbe stato identico: il testo e la meccanica sono fermi in `consegne/growth/2026-07-06-playbook-fedelta-di-rete.md`. Restano spenti perché mancano ancora tutti e 5 i via libera che avevo scritto il 6/7: almeno 5 negozi veri (oggi 1 solo, Pane Quotidiano), ordini pagati (oggi 0), Stripe collegato in scrittura (ancora solo lettura), la percentuale di cashback firmata da te, e un parere legale sulla gift card. In più oggi Pane Quotidiano da solo non riesce nemmeno a incassare (dati mai inviati, incassi e versamenti disattivati) — quello è il blocco più urgente, non la fedeltà. Le due card che tenevano visibile questa proposta (#44 e #45) sono sparite dalla coda durante una pulizia automatica: questa le rimpiazza con una sola, per non perdere la traccia che il lavoro è già pronto.

**Se va bene:** quando il primo negozio vero incassa un ordine pagato (o arrivano altri negozi), riprendo il playbook e lo accendo per davvero — non serve rifare la meccanica, solo aggiornarla ai numeri veri e mandartela per la firma su cashback e gift card.

**Cosa non ho verificato:** non ho verificato di persona il testo del 6/7, solo che esiste ed è lo stesso citato nelle 5 volte precedenti — se lo vuoi rileggere prima che arrivi il momento di accenderlo, è nel file sopra.

- **Colore:** 🔴 — tocca soldi veri (percentuale di cashback, gift card come denaro anticipato): resta ferma finché non firmi tu, e comunque non parte prima che i 5 via libera siano tutti sbloccati.
- **Reparto:** growth-monetizzazione + loyalty-membership
- **Origine:** `{origine:playbook-fedelta-rete, invocazione:6, gate:invariato-dal-2026-08-10}`

---

### ❌ #115 — Nessuna guardia controlla quando delego lavoro a un senior · ⏳ accodata 2026-08-17 06:20 · ❌ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** La contiene la carta 119, che dà la riga concreta per agganciare la guardia allo strumento di delega.

**Cosa cambia:** stamattina ho dato a un senior (backend-dev) un compito vero: verificare un bug e preparare una correzione. L'ho fatto con lo strumento che uso per delegare. Il controllo di fine turno mi ha segnalato una cosa vera: quello strumento non ha nessuna guardia agganciata. Gli strumenti di sola lettura non ne hanno bisogno, e sono dichiarati esenti con un motivo scritto. Questo invece può scrivere file, aprire branch, toccare il mondo — attraverso il senior a cui delego. Oggi gli ho dato istruzioni caute e i risultati sono stati verificati (il senior ha controllato la sua stessa diagnosi riga per riga). Ma la guardia non c'è: se un giorno delegassi con istruzioni meno caute, o un senior capisse male, nessun freno se ne accorgerebbe prima che sia fatto.

**Se va bene:** due strade, decide un tecnico con te. (a) Si aggancia una guardia vera allo strumento di delega. Controlla cosa fanno i senior prima che tocchino file sensibili. È coerente con le altre guardie già in campo su modifica e comando. (b) Si accetta il rischio per ora, scrivendolo esplicitamente come eccezione, col motivo. Non ho scelto io: la scelta tocca la sicurezza del sistema, non un dettaglio tecnico.

**Cosa non ho verificato:** non so se una guardia su questo strumento sia facile da scrivere o se richieda un lavoro grande. Non ho verificato quante altre volte questo varco è stato usato prima di oggi.

- **Colore:** 🟡 — nessuna scrittura sul mondo reale in questa card, ma la decisione su come chiudere il varco tocca `.claude/settings.json`, che solo tu puoi modificare.
- **Reparto:** security + prompt-engineer
- **Origine:** `{origine:cancello-stop-2026-08-17, strumento:Agent, guardiano:mappa-copertura.mjs}`

---

### ❌ #107 — Pubblica il post "I fornelli restano spenti" per Pane Quotidiano · ⏳ accodata 2026-08-16 12:05 · ❌ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Superata: post legato al caldo di metà agosto, che promette una consegna che oggi il sito non fa.

**Cosa cambia:** esce un post nuovo per Pane Quotidiano, l'unico negozio vero su MyCity. L'angolo è diverso da tutti quelli fatti finora. Aggancia il caldo di metà agosto: chi non ha voglia di stare ai fornelli. Lo lega a due prodotti reali del suo catalogo, già pronti. Il primo è l'hummus di ceci bio, a 2,95€. Il secondo è il pesto genovese bio, a 5€ — basta cuocere la pasta. Prezzi e descrizioni sono letti oggi, in diretta, dal database del marketplace. Zero numeri inventati. Zero recensioni finte: il negozio non ne ha ancora, e il post non ne parla.

**Se va bene:** il post porta qualche click in più verso la scheda del negozio su MyCity. Si misura col codice `no-fornelli-1608`. Apre anche un filone da ripetere ogni settimana, con un'altra coppia prodotto-bisogno. Ogni volta la coppia va letta dal vivo dal database: così non si rischia mai di inventare un numero.

**Cosa devi fare:** scrivi «ok 106» se va bene così. Il testo e l'immagine sono già pronti, basta pubblicarli sui canali social di MyCity (Instagram, la sua Storia, Facebook e i gruppi locali).

**Cosa non ho verificato:** non ho controllato con il titolare di Pane Quotidiano se oggi è aperto per davvero. L'orario nel suo profilo è quello standard settimanale, non una conferma per questo giorno specifico. Il post comunque non promette apertura oggi: parla solo del prodotto ordinabile online. Non ho scattato foto vere dei due prodotti: l'immagine proposta è tipografica (testo su sfondo colorato), non una foto reale del vasetto.

🔧 Dettagli tecnici: testo completo, caption per i gruppi Facebook e idea visual in `consegne/content/2026-08-16-post-del-giorno-no-fornelli-caldo-PQ.md`; sintesi anche in [[AZIONI-PRONTE]] A41. Reparto: content-social (sintesi AD). Fonte prezzi/descrizioni: query SQL diretta `products` (seller Pane Quotidiano), 2026-08-16 ~12:00.

---

### ✅ #80 — Spegni davvero il sensore PostHog sul server, come avevi deciso · ⏳ accodata 2026-08-13 18:15 · ✅ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Fatta: il sensore PostHog è spento per decisione dal 5/7, anche senza la riga nel file del server.

**Cosa cambia:** il 5 luglio hai deciso di spegnere PostHog. Nel codice lo spegnimento c'è, ma sul server manca l'interruttore: la chiave è ancora nel file di configurazione e il sensore gira davvero — oggi alle 14:14 risultava verde. Con questa azione il server smette di interrogare PostHog e la Cabina lo mostra come «spento per decisione», non come acceso.

**Se va bene:** i sensori raccontano solo ciò che hai scelto di tenere acceso, e se un giorno vorrai riaccendere PostHog basterà togliere la riga.

**Cosa fare.** Apri il terminale del VPS e aggiungi una riga al file di configurazione:
```
echo 'POSTHOG_OFF=1' >> /root/ad-mycity/.env
```
(la scheda tecnica è AR-653 nel cantiere)

<!-- occhi-ambiente-cloud -->

---

### ❌ #70 — Togli le dieci righe che riempiono di avvisi ogni analisi · ⏳ accodata 2026-08-10 16:25 · ❌ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** La contengono la carta 104 (il foglio del server) e la 42 (punto ③, i divieti del repository).

**Cosa cambia:** quel muro di scritte in inglese in cima a molte analisi non lo scrivo io. Lo scrive
il programma che mi fa girare, appena parte. Dieci righe del foglio dei permessi sono in una forma
vecchia: lui le legge, non le applica, e ti avvisa ogni volta. Cinque stanno nel foglio del server e
dovevano darmi il permesso di scrivere in memoria, nelle consegne e nel Pannello. Oggi non me lo danno.

**Se va bene:** due comandi, uno per file, con la copia di sicurezza inclusa. Sono pronti in
`consegne/sicurezza/2026-08-10-avvisi-permessi.md`, insieme alla prova che ho fatto e alla tabella di
cosa resta protetto. Nessuna protezione salta: le righe che tolgo hanno già la loro gemella valida.

**Serve da te:** lanciarli sul server e riavviare il worker. Io non posso: quei due file sono negati
in scrittura alla macchina, ed è giusto così.
- **Colore:** 🟡 (cambia il foglio dei permessi: non manda niente a nessuno, ma dopo va visto che worker e giro girino)
- **Reparto:** devops-sre + security
- **Origine:** `{origine:segnalazione-nicola-2026-08-10, difetto:AR-571}`

<!-- piani-da-rivedere -->

---

### ✅ #56 — Il controllo automatico grida al lupo su un referto che si aggiorna da solo · ⏳ accodata 2026-08-04 18:30 · ✅ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Fatta: il sorvegliante salta i referti che si rigenerano da soli.

**Cosa cambia:** `cantiere-prove.json` è il referto dei difetti aperti. La macchina lo salva spesso. Ogni volta il controllo di sicurezza accusa "hai tolto una difesa" — anche quando il difetto è semplicemente chiuso e il referto si è aggiornato di conseguenza. È successo 153 volte in questa sola sessione. Non è un buco di sicurezza vero: l'ho verificato riga per riga, i test esistono ancora, girano ancora, 131/131 passano. Ma il rumore nasconde i controlli veri.

**Se va bene:** un tecnico sceglie una delle due cure proposte nel dettaglio. Le porta in un branch. Con la prova che il fix non spalanca la porta ad accuse vere. Non è urgente. Per ora la macchina lavora attorno al problema: esclude il file dal commit quando serve.

- **Colore:** 🟡 (fix di codice in `cervello/sorvegliante.mjs` o `cervello/cantiere-prove.mjs`, serve branch+PR)
- **Reparto:** tech
- **Origine:** `{origine:giro-2026-08-04-sera, collaudo-giro-16}`

🔧 Dettagli tecnici: analisi completa e due cure proposte in `consegne/tech/2026-08-04-sorvegliante-esenzione-vault.md`. Causa: `eCodice()` esclude `MyCity-Vault/` (AR-554). Per questo nessun marcatore di esenzione può vivere in un commit che tocca solo memoria.

<!-- pr-678-rinforzo-lezione-worker-concorrente -->

---

### ✅ #55 — Mergia il rinforzo della lezione sul worker che scrive mentre lavoro io · ⏳ accodata 2026-08-04 18:20 · ✅ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Chiusa il 10/8 alle 17:05 senza unirla: la lezione che portava era già su main.

**Cosa cambia:** questa PR scrive più a fondo, nei quaderni di memoria, una lezione già imparata. Il worker sul VPS può muovere HEAD/branch mentre una sessione come questa lavora in parallelo: mai forzare sopra dati più freschi. Aggiunge anche in coda il comando per mergiare la PR #677, il fix vero del falso allarme ripetuto 3 volte.

**Se va bene:** nessuna azione tua richiesta per capire cosa contiene — solo il click di merge quando vuoi portarla su `main`, come le altre PR di memoria di oggi.

- **Stato:** ✅ CHIUSA 2026-08-10 17:05 — chiusa senza unirla. La lezione che portava è già su main.
- **Colore:** 🟡 (PR di memoria, merge sempre a tua firma)
- **Reparto:** AD
- **Origine:** `{origine:giro-2026-08-04-sera, pr:678}`

🔧 Dettagli tecnici: repo `ad-mycity`, branch `memoria/2026-08-04-rinforzo-lezione-worker-concorrente` → `main`, https://github.com/NicolaeRotaru/ad-mycity/pull/678. Riepilogo in `consegne/tech/pr-ad-mycity-678.md`.

<!-- pr-675-gate-settings-json-rossa -->

---

### ✅ #52 — PR #675 aperta da un'altra sessione, i controlli automatici sono rossi · ⏳ accodata 2026-08-04 17:30 · ✅ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Fatta il 10/8 alle 11:28: l'hai unita tu, coi controlli verdi.

**Cosa cambia:** un'altra sessione della macchina (parallela a questa) ha aperto una PR per costruire un test che in futuro accorge se `.claude/settings.json` si rompe come è successo oggi con l'incollaggio della card #prevenzione-a-monte. Non l'ho scritta io in questo turno, ma nessuno l'aveva ancora messa in coda — la metto ora perché non resti solo in uno screenshot.

**Se va bene:** nessuna azione tua richiesta subito. Il test è ancora rosso (3 controlli falliti), quindi non è pronta per il merge. La prossima sessione che se ne occupa deve leggere l'errore dei controlli e sistemarlo prima di riproporla; se resta ferma qualche giorno, chiedimi di controllare a che punto è.

- **Stato:** ✅ FATTO 2026-08-10 11:28 — l'hai unita tu, e i controlli erano verdi.
- **Colore:** 🟡 (PR di codice, merge sempre a tua firma)
- **Reparto:** tech
- **Origine:** `{origine:sessione-parallela-2026-08-04, pr:675}`

🔧 Dettagli tecnici: repo `ad-mycity`, branch `fix/gate-lezione-settings-json-l20260804-01` → `main`, https://github.com/NicolaeRotaru/ad-mycity/pull/675. Riepilogo in `consegne/tech/pr-ad-mycity-675.md`.

<!-- permessi-senza-jolly -->

---

### ✅ #41 — Rimetti in funzione il comando «radiografia» prima che ti serva davvero · ⏳ accodata 2026-07-29 13:30 · ✅ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Fatta: tutti e cinque i workflow, radiografia compresa, partono e arrivano in Cabina.

**Cosa cambia:** il comando «radiografia» oggi è rotto in **due punti diversi**, e tutti e due li ho scoperti sbattendoci contro invece che leggendo il codice.

① **Non parte.** Il motore dei workflow è cambiato e adesso pretende che il file cominci con la sua scheda di presentazione, mentre il nostro comincia con tre righe tecniche prima: lo rifiuta senza nemmeno provarci. Me ne sono accorto perché l'ho lanciato io e l'ho aggirato con una copia a mano — se lo lanciavi tu, tornava un errore e basta.

② **Il risultato non arrivava nella Cabina.** Questo l'hai visto tu: dopo che avevo consegnato tutto, la pagina «Salute sito» mostrava ancora il 7 luglio. Il Pannello non legge il report — legge un file riassunto che va generato con un comando a parte (`radiografia-marketplace-digest.mjs`), e quel passaggio **non è scritto da nessuna parte** nella spec del comando: né in `CLAUDE.md` né in `AUDIT-MARKETPLACE.md`. Non l'ho saltato per distrazione: il mansionario non lo nomina. In più il file grezzo che avevo scritto aveva la forma sbagliata (lista nuda invece dell'oggetto completo), quindi anche lanciando il comando giusto sarebbe uscito un riassunto **vuoto** senza dire niente a nessuno. Il ② l'ho già riparato a mano — la Cabina ora mostra il 29/7 — ma il buco che l'ha permesso è ancora lì e ricapita alla prossima radiografia.

**Se va bene:** ① sposto la scheda di presentazione in cima nei file che ne hanno bisogno e calcolo il percorso del codice del sito senza le righe tecniche di prima; ② scrivo il passaggio del riassunto dentro la spec del comando in tutti e due i posti, e faccio sì che il file grezzo lo scriva il comando stesso nella forma giusta, invece di lasciarlo a chi passa. Poi due controlli che girano da soli: uno prova ad avviare i cinque comandi e diventa rosso se uno non parte; l'altro diventa rosso se in `consegne/audit/` esiste una radiografia più recente di quella che la Cabina sta mostrando — così un risultato consegnato non può più restare invisibile.

**Nota tecnica:** ① `.claude/workflows/radiografia.js` — `export const meta` deve essere la prima istruzione, oggi è preceduto da tre `import` e dalla risoluzione di `MARKETPLACE_REPO`. Stessa forma in `auto-radiografia.js`, `audit-design.js`, `audit-pannello.js`, `giro-operativo.js`: da verificare uno per uno. ② `cervello/radiografia-marketplace-digest.mjs` legge `raw.result` e `raw.agentCount` → il raw deve essere l'oggetto completo del workflow, non il solo array dei risultati. Il passaggio va aggiunto alla riga «radiografia» di `CLAUDE.md` e alla sezione «Come funziona» di `MyCity-Vault/07-Agenti/AUDIT-MARKETPLACE.md` (passo 3). Il guardiano della freschezza confronta la data del raw più recente in `consegne/audit/` con `data` in `auto-coscienza/radiografia-marketplace.json`. Entrambi i controlli al cancello del giro.
- **Colore:** 🟡 (auto-modifica della macchina: la firmi tu)
- **Reparto:** builder-automazioni + devops-sre
- **Origine:** `{origine:radiografia-marketplace-2026-07-29, difetto-macchina}`

---

### ✅ #40 — Togli le chiavi vere di Stripe e del database dalle anteprime delle modifiche · ⏳ accodata 2026-07-29 13:30 · ✅ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Superata dal passaggio a Vercel: il file di Render non esiste più. Il cancello sul rilascio è nella carta 177.

**Cosa cambia:** ogni volta che si apre una proposta di modifica al sito, Render tira su un ambiente di anteprima che usa **le chiavi di produzione**: stessa Stripe, stesso database, stesse email. Vuol dire che una modifica ancora da approvare può incassare soldi veri, scrivere sugli ordini veri e mandare email a indirizzi veri. In più il deploy automatico su `main` non ha nessun cancello: un test rosso va in produzione lo stesso.

**Se va bene:** in un branch metto le anteprime su chiavi di test (Stripe test mode e un database separato) e aggiungo il cancello che blocca il deploy se i test sono rossi. È la modifica che rende sicuro tutto il resto del lavoro sui bloccanti: senza, ogni fix che provo tocca la produzione.

**Nota tecnica:** `render.yaml:13-14` (`previews: generation: automatic`) + `:32-73` (envVars `sync:false` → ereditano i valori del servizio di produzione); `autoDeploy` su `main` senza gate CI.
- **Colore:** 🟡 (configurazione di deploy in branch, non tocca la produzione finché non la mandi tu)
- **Reparto:** devops-sre + security
- **Origine:** `{origine:radiografia-marketplace-2026-07-29, dimensione:deploy-sre}`

<!-- radiografia-2026-07-29-privacy-da-sistemare -->

---

### ❌ #39 — Metti la partita IVA vera nell'informativa e cancella davvero i documenti d'identità · ⏳ accodata 2026-07-29 13:30 · ❌ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** La contengono la carta 209 (scelte ⑥ e ⑭) e la 165 (i dati del titolare); il segnaposto della partita IVA non c'è più.

**Cosa cambia:** quattro cose che oggi ci mettono fuori regola. ① Nell'informativa privacy pubblica il titolare del trattamento ha la partita IVA `IT00000000000` — un segnaposto mai sostituito: un'informativa senza titolare identificabile è nulla. ② Quando un utente chiede di cancellare l'account, carta d'identità, selfie e patente restano nello storage **per sempre**. ③ Il registro delle attività scrive telefono, indirizzi e nomi in chiaro, e la cancellazione dell'account glieli copia dentro invece di toglierli. ④ Il rider vede l'**intera** riga del profilo del cliente, codice fiscale e IBAN compresi, non solo quello che gli serve per consegnare. Sono tutte cose che un controllo del Garante trova in mezz'ora, e la ② e la ③ sono l'opposto di quello che promettiamo nella pagina privacy.

**Se va bene:** ① la partita IVA me la dai tu e la scrivo (è l'unica che non posso dedurre); ② e ③ le sistemo in un branch — la cancellazione tocca anche i file caricati e ripulisce il registro invece di riempirlo; ④ il rider passa a vedere solo nome, telefono e indirizzo. Anteprima e poi vai tu in produzione.

**Serve da te:** la partita IVA reale (o la ragione sociale con cui è intestato il sito) per il punto ①.

**Nota tecnica:** ① `app/privacy/page.tsx:48-58` e 176-177. ② `app/api/cron/process-deletions/route.ts:48-65` e 108-140 (nessuna rimozione dai bucket dei documenti). ③ `migrations/073_activity_tracking.sql:88` e 108-118. ④ policy su `profiles`, `migrations/011_orders_delivery.sql:149-158` → serve una vista ristretta.
- **Colore:** 🟡 (branch e bozze; la partita IVA e il deploy restano tuoi)
- **Reparto:** dpo + legale-privacy + backend-dev
- **Origine:** `{origine:radiografia-marketplace-2026-07-29, dimensione:privacy-legale}`

<!-- radiografia-2026-07-29-soldi-che-scappano -->

---

### ❌ #38 — Tappa i cinque punti dove il marketplace perde soldi da solo · ⏳ accodata 2026-07-29 13:30 · 🔍 riverificata sul DB vero 2026-08-21 14:30 · ❌ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** La contengono la carta 209 (scelta ③) e il piano di riparazione del 24/10; quattro punti su cinque sono già nel codice.

**Aggiornamento 2026-08-21:** ho controllato punto per punto sul database di produzione, dopo il grosso lotto di riparazioni del 20-21/8. **Due dei cinque sono già a posto**: ③ il campo del compenso rider (`rider_fee_cents`) NON è più tra quelli che rider/venditore possono cambiare — l'ho letto nella funzione che protegge gli ordini, la lista dei campi liberi non lo contiene; ② la funzione che restituisce l'uso di un coupon dopo un checkout abbandonato (`release_coupon`) ora esiste sul database, prima non c'era. **Gli altri tre non li ho potuti verificare da qui**: doppia vendita (①) e reclamo che blocca per sempre (⑤) dipendono dal codice del sito (cron, webhook) che da questa sessione non leggo — il trigger del reclamo che ho trovato (`dispute_block_payout`) blocca il pagamento all'apertura ma non mostra un modo per sbloccarlo, quindi il punto ⑤ potrebbe essere ancora aperto. **Non chiudo la card**: la declasso da "cinque falle" a "tre da verificare col codice, due già chiuse".

**Cosa cambia:** cinque difetti che costano soldi veri appena arriva il primo volume. ① **Doppia vendita:** la merce viene "rimessa a scaffale" dopo 2 ore, ma la pagina di pagamento resta valida 24 — chi paga dopo compra roba già venduta. È lo stesso bloccante del 7 luglio, ancora lì. ~~② Campagne che si spengono a un terzo~~ — RISOLTO, vedi sopra. ~~③ Il rider si decide lo stipendio~~ — RISOLTO, vedi sopra. ④ **Il rider non viene mai pagato** sugli ordini con spedizione gratuita, e il programma automatico ci riprova all'infinito. ⑤ **Un reclamo blocca il negozio per sempre:** una volta aperto, lo stato del reclamo non torna mai indietro e il negoziante non viene più pagato. In più: gift card, sponsorizzazioni e abbonamenti pagati possono sparire in silenzio se il database fa i capricci, perché il sistema li segna come riusciti comunque.

**Se va bene:** apro un branch e affronto solo i tre punti rimasti (①④⑤, doppia vendita/payout gratuito/reclamo permanente) leggendo il codice del sito. Ti consegno l'anteprima e mandi in produzione tu.

**Nota tecnica:** ① `lib/stripe/client.ts` non passa `expires_at`, `migrations/042_multi_seller_checkout.sql:43` vs cron `expire-checkouts`; `app/api/stripe/webhook/route.ts:210` non gestisce EXPIRED/CANCELED. ② `claim_coupon` (migration 108) chiamata prima di `reserve_stock`, nessuna `release_coupon` esiste. ③ `rider_fee_cents` assente dal freeze di `enforce_order_update_rules` → `lib/stripe/payout.ts`. ④ `lib/stripe/payout.ts:161-166` + `app/api/cron/release-payouts/route.ts:113-136`. ⑤ trigger `dispute_block_payout`, `migrations/063_p1_db_hardening.sql:69-84`. Webhook: handler gift card/sponsor/abbonamento fanno `return` invece di `throw`, il dispatcher marca `processed=true`.
- **Colore:** 🔴 (tocca pagamenti, payout e database di produzione)
- **Reparto:** backend-dev + marketplace-payments + finanza
- **Origine:** `{origine:radiografia-marketplace-2026-07-29, dimensioni:api-backend+pagamenti-stripe+qa-flussi}`

<!-- radiografia-2026-07-29-porte-aperte -->

---

### ✅ #34 — Ferma la macchina che si chiude da sola i difetti appena scritti · ⏳ accodata 2026-07-27 12:45 · ✅ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Fatta: il difetto è chiuso nel cantiere dal 27/7, e i due controlli chiesti esistono.

**Cosa cambia:** oggi, sessanta secondi dopo che hai mergiato la radiografia, la macchina ha chiuso da sola 91 dei 173 difetti appena consegnati — il 53%, di cui 17 bloccanti. Per un quarto d'ora il Pannello ti ha mostrato «105 aperti, 163 chiusi» invece dei 196 veri. Nessuna di quelle chiusure poteva essere vera: fra le 9:40 e le 12:15 non è entrato nessun fix. Il motivo: ogni difetto porta una prova per chiudersi da solo, e quelle 91 prove descrivevano **il bug** invece del **fix**. Erano già vere nell'istante in cui il difetto nasceva. Le ho già rovesciate e i difetti sono tornati aperti. Ma il buco che l'ha permesso è ancora lì, e ricapiterà alla prossima radiografia.
**Se va bene:** l'AD mette due controlli. Il primo: un difetto non può nascere con una prova già vera — se lo fa, il guardiano che gira a ogni giro se ne accorge e blocca. Da solo avrebbe fermato tutti e 91. Il secondo: non chiudere un difetto se il file che dovrebbe contenere il fix non è mai stato toccato da quando il difetto è nato. In più la regola sul come si scrive una prova entra nello stampo del prompt, così non dipende più da chi se la ricorda.
**Nota tecnica:** difetto AR-330. Il punto è `cervello/auto-fix.mjs:122-129` (`verificaFix`), che considera risolto un difetto quando la prova è soddisfatta senza chiedersi se quella prova descriva il fix o il sintomo. È la manifestazione su scala di AR-144: lì era un sospetto su 72 chiusure vecchie, qui è un fatto misurato su 91.
- **Colore:** 🟡 (tocca il cervello e il modo in cui la macchina si autovaluta)
- **Reparto:** internal-audit + devops-sre
- **Origine:** `{origine:auto-radiografia-2026-07-27, difetto:AR-330}`

<!-- radiografia-triage-cantiere -->

---

### ❌ #33 — Decidi cosa fare dei 193 difetti aperti: così com'è non è una lista di lavoro · ⏳ accodata 2026-07-27 09:40 · ❌ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Superata: il cantiere si governa con le regole decise dopo (tasso di chiusura, asticella, lotti a pacchetti).

**Cosa cambia:** la radiografia ha trovato 170 difetti veri, tutti verificati e tutti con la prova per chiudersi da soli quando il fix entra. Sommati ai 23 già aperti fanno 193. Sono onesti, ma 193 voci non sono una coda di lavoro: sono un magazzino, e sul telefono diventano illeggibili. Il report mette in cima i più gravi per impatto sulla crescita — quella è la coda vera. Serve decidere cosa fare del resto.
**Se va bene:** scegli tu fra tre strade — (a) tenerli tutti aperti e lavorare solo dalla cima; (b) marcare come «accettati» quelli minori, così spariscono dalla vista ma restano tracciati; (c) tenerne aperti solo un numero fisso alla volta e pescare dal magazzino quando se ne chiude uno. La mia raccomandazione è la (c): tiene la coda leggibile senza buttare niente.
**Nota tecnica:** il cantiere passa da 147 KB a ~400 KB. È sotto il limite di 1 MB, ma è la stessa strada su cui `apprendimento.json` è già caduto — e quando cade, il Pannello non lo dice: mostra zero e sembra a posto.
- **Colore:** 🟡 (cambia come si organizza il lavoro della macchina)
- **Reparto:** AD
- **Origine:** `{origine:auto-radiografia-2026-07-27, difetti:AR-157..AR-326}`

---

### ✅ #32 — Fai in modo che il giro legga i propri controlli invece di ignorarli · ⏳ accodata 2026-07-27 09:40 · ✅ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Fatta: i tre difetti sono chiusi nel cantiere dal 27/7, con le riparazioni in giro.sh.

**Cosa cambia:** oggi il giro si dichiara «completato» anche quando i controlli sono tutti rossi. I quindici vincoli che dovrebbero fermarlo finiscono soltanto dentro il testo del prompt — cioè sono consigli che dà a sé stesso, non cancelli. Su venti vincoli, quindici sono decorativi. Conseguenza pratica: il Pannello ti mostra verde e il worker segna «fatto» anche quando qualcosa è andato storto, e nessun numero di salute della macchina è affidabile finché resta così. È il difetto che viene prima di tutti gli altri.
**Se va bene:** l'AD promuove a esito reale i tre o quattro controlli che contano davvero (quelli su cui decidi tu), copiando lo schema del controllo sulla coerenza della memoria, che già funziona ed è l'unico coi denti. Gli altri restano avvisi, ma dichiarati come tali invece di sembrare cancelli.
**Nota tecnica:** difetti AR-300, AR-301, AR-320. L'esito è calcolato in `cervello/giro.sh:894-914`; il modello da copiare è `MEMORIA_INCOERENTE`. Da decidere insieme quali vincoli promuovere: promuoverli tutti bloccherebbe quasi ogni giro.
- **Colore:** 🟡 (cambia quando un giro si considera riuscito — impatto su tutto il resto)
- **Reparto:** devops-sre + internal-audit
- **Origine:** `{origine:auto-radiografia-2026-07-27, difetti:AR-300+AR-301+AR-320}`

<!-- radiografia-congela-memoria -->

---

### ❌ #31 — Salva la memoria prima di domani: da domani le lezioni di giugno iniziano a cancellarsi · ⏳ accodata 2026-07-27 09:40 · ❌ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Superata: la scadenza era il 28/7; la riparazione che la rendeva urgente è nel codice.

**Cosa cambia:** il decadimento della memoria conta le esecuzioni, non i giorni. Dal 28/7 le lezioni più vecchie di 28 giorni muoiono in circa quattro giri — cioè poche ore, non settimane. Tutto quello che l'azienda ha imparato a giugno può sparire in una mattinata senza che nessuno lo decida. Non è un rischio teorico: è una data, ed è domani.
**Se va bene:** l'AD fa due cose nello stesso lavoro — congela subito una copia della memoria di oggi (così qualunque cosa succeda niente è perso) e cambia il decadimento perché conti i giorni veri invece delle esecuzioni.
**Nota tecnica:** `cervello/cristallizza-apprendimento.mjs:45`, `DECAY_DAYS=28` applicato per esecuzione. Collegato: `apprendimento.json` ha superato 1 MB e il Pannello in produzione mostra già 0 lezioni su 476 in silenzio — quando il decadimento sgonfierà il file la scheda tornerà a funzionare da sola, facendo sembrare risolto un problema risolto buttando via la memoria.
- **Colore:** 🟡 (tocca il cervello e la memoria, reversibile con la copia congelata)
- **Reparto:** bi-lead + data-engineer
- **Origine:** `{origine:auto-radiografia-2026-07-27, difetto:decadimento-per-esecuzione}`

<!-- radiografia-serratura-pannello -->

---

### ✅ #28 — Due piccoli fix ai guardiani della macchina (da chiudere un incidente ripetuto 3 volte e un buco nel rituale ESITO) · ⏳ accodata 2026-07-24 16:00 (review settimanale) · ✅ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Fatta: tutti e due i guardiani chiesti sono nel codice.

**Cosa cambia:** (1) `cervello/git-pr.mjs` fallirebbe con un errore chiaro se trova file NON legati al lavoro dichiarato invece di committarli in silenzio — è successo 3 volte in 24 ore il 23/7 (PR #513, #516, #517) con file diversi ogni volta, sempre per lo stesso motivo. (2) Un gate che impedisce di segnare chiuso un lavoro 🟡/🔴 senza la riga ESITO in `chiusura-loop.mjs` — questa settimana il quaderno di @tech si è fermato al 20/7 nonostante decine di PR mergiate dopo (AR-154), proprio nei giorni con più da imparare.
**Se va bene:** l'AD scrive le due modifiche in un branch, le testa (script + 1 caso finto), apre la PR e te la segnala qui per il merge — nessun rischio per il sito, sono solo controlli interni della macchina.
**Nota tecnica:** dettaglio completo in `auto-coscienza/auto-miglioramento.json` (proposte_auto_riscrittura, finding AR-154 + episodi LEZIONI-CHAT 23/7).
- **Colore:** 🟡 (tocca script interni della macchina, non il sito)
- **Reparto:** tech/prompt-engineer
- **Origine:** `{origine:review-settimanale-2026-07-24}`

<!-- merge-pausa-post-merge-worker -->

---

### ❌ #27 — Il fix "aspetta 3 minuti dopo un merge" è live ma NON BASTA · ⏳ accodata 2026-07-24 00:33 · **VERIFICATO INSUFFICIENTE 2026-07-24 00:47** · ❌ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Superata: il 24/7 la teoria delle cancellazioni di Vercel è stata smentita, e la causa vera era un'altra.

**Cosa è cambiato:** hai chiesto di applicare la pausa dopo la caccia al perché Vercel "parte e sparisce" — trovato che l'AD stessa uccideva i tuoi deploy, scrivendo un commit di log su `main` a pochi secondi da ogni merge, mentre Vercel stava ancora buildando. Quel commit ora aspetta 3 minuti prima di partire.
**Verifica reale 00:47 — insufficiente:** hai provato un Redeploy manuale su Vercel e hai riportato «mi cancella il deploy manuale» — cancellato di nuovo, fuori da qualsiasi finestra post-merge. Causa: il fix copre solo il commit-di-log-dopo-un-merge, ma OGNI turno di chat produce comunque un commit su `main` (anche solo per rispondere) — e quel commit basta da solo a interrompere un deploy in corso, merge o no.
**Prossimo passo proposto (non ancora fatto):** allargare la pausa da "dopo un mio merge" a "silenzio di qualche minuto dopo QUALSIASI scrittura recente su `main`" — costo: durante una chat fitta la memoria arriva al Pannello con più ritardo (nulla si perde). Serve conferma di Nicola prima di implementarlo (🟡, tocca il worker).
**Nota tecnica:** fix parziale entrato su `main` con commit `0592c843` ("fix(worker): pausa il push memoria dopo un merge") — direttamente, non tramite il branch `fix/sync-vault-pausa-post-merge`/commit `812e945a` di questa chat, la cui PR non si è mai aperta (rate limit GitHub): un'altra sessione parallela (`/loop 10m`) ha scritto e portato in main lo stesso fix in autonomia. Vedi [[vercel-deploy-cancellato-da-commit-main]].
- **Colore:** 🟡 (codice del worker — già in main, ma va allargato)
- **Reparto:** tech/devops-sre
- **Origine:** caccia Vercel-deploy-cancellato (chat 24/7 00:08→00:47, ancora aperta)

<!-- merge-scadenzario-check-ar147 -->

---

### ❌ #25 — Pubblica il carosello "Cosa c'è di buono questa settimana" su Instagram e Facebook · ⏳ accodata 2026-07-23 11:23 · ❌ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Superata: post del 23/7 con prezzi e promessa di consegna di allora.

- **▶️ Pausa finita:** rinvio negozi · classe **business** · riprende con `ripresa.lavoro-operativo`

**Contenuto completo:** `consegne/content/2026-07-23-post-del-giorno-carosello-bio-settimana-PQ.md` · anteprima [[AZIONI-PRONTE]] **A40**

**Testo pronto (hook IG/carosello):**

> 🛒 Cosa c'è di buono questa settimana da Pane Quotidiano (Via Calzolai, bio dal 1976): kefir di capra bio 2,95€, kefir Berchtesgadener 2,05€, hummus di ceci bio 2,95€, pesto genovese bio 5€, pudding alla vaniglia bio 2,05€ — tutto ordinabile ora. Scorri il carosello → link in bio.

**Visual:** carosello 6 slide (copertina + 1 slide a prodotto, prezzo reale) tipografico su palette brand — pubblicabile subito senza foto; boost futuro = foto reale dei 5 prodotti (serve ok titolare).

**Timing:** oggi **17:00–19:00** (pre-cena). Non duplica #post-lunedi-turno-mattina-2007 (BTS/volto) né il post kefir del 14/7 (prodotto singolo) — oggi è il PRIMO carosello con tutto il catalogo reale, letto in diretta dal DB (0 numeri inventati, 0 prova sociale perché 0 ordini pagati reali).

**Cosa cambia:** esce il primo post-rubrica "tutto il catalogo" — se funziona diventa appuntamento settimanale fisso (si aggiorna da solo dal DB, zero rischio di inventare numeri).
**Se va bene:** click marketplace via UTM `carosello_bio_2307`; PQ può ripubblicare; nasce una rubrica ricorrente riusabile ogni settimana.

- **Colore:** 🔴 (pubblicazione — bozza 🟢 già fatta)
- **Reparto:** content-social

---

### ❌ #23 — Accendi «porta un amico» (5€+5€) e manda il primo invito a samir · ⏳ refresh 2026-07-20 11:36 · ❌ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** La contiene la carta 209 (scelta ⑦: al lancio niente regali in euro, gli inviti si spengono).

- **▶️ Pausa finita:** rinvio negozi · classe **business** · riprende con `ripresa.lavoro-operativo`

**Contenuto completo:** `consegne/crm/2026-07-20-playbook-referral-refresh.md` · playbook base `consegne/crm/2026-07-06-playbook-referral.md` · anteprima [[AZIONI-PRONTE]] **A17**

**Cosa c'è già nel sito (verificato 20/7):** tabella `referrals`, premio €5 al referrer solo su ordine **CONSEGNATO** (mig.089), welcome €5 nuovi iscritti (mig.029), no self-referral (mig.092), pagina `/profile/referral` live. **Non serve nuovo codice** per partire.

**Economia:** messaggio pubblico 5€+5€ · costo incrementale MyCity ≈ **€5** per nuovo cliente che riceve un ordine (i 5€ invitato = welcome standard). Cap mensile proposto **250€** (≈25 conversioni) — da firmare.

**Anti-frode (già attiva):** premio solo su CONSEGNATO · no auto-invito · un premio per invitato · welcome solo ≥€10. A volume (🟡 branch): tetto 5 inviti/7g, clawback rimborso.

**Gate — NON partire finché tutti ❌→✅:**
- [ ] Ordine-prova Pane Quotidiano **Consegnato** (oggi 0 — North Star bloccato)
- [ ] Feedback cliente contento (A13 👍)
- [ ] Firma Nicola su incentivo + cap 250€/mese
- [ ] Codice referral samir recuperato da admin/DB

**Testo WhatsApp pronto (samir · 🔴):**

> Ciao [Nome], com'è andata la consegna da **Pane Quotidiano**? Se ti è piaciuto, **dillo a un vicino.**
> Quando qualcuno si iscrive col tuo link e riceve il primo ordine, **5€ vanno a lui e 5€ a te** — automatici.
> 👉 https://mycity-marketplace.com/sign-up?ref=**[CODICE-SAMIR]**
> Ogni vicino che ordina è una bottega del centro che incassa. 🧡 Nicola — MyCity

**Cosa cambia:** si accende il canale di crescita più economico (CAC ≈€5) — passaparola incentivato del quartiere.
**Se va bene:** un cliente reale porta un vicino → secondo buyer senza ads; poi si misura k-factor.

- **Colore:** 🔴 (incentivo € reale + messaggio a cliente — firma Nicola)
- **Canale:** WhatsApp 348 642 1766 (Resend spento — email opzionale dopo accensione mani)
- **Reparto:** crm-lifecycle
- **Nota:** rimandato 9/7 «dopo primo negozio» — PQ è live dal 1/7; blocco reale = zero consegne. **Prima:** ordine test PQ (#ordine-test-pq).

<!-- post-lunedi-turno-mattina-2007 -->

---

### ❌ #22 — Pubblica "Lunedì mattina: il turno è già iniziato" su Instagram e Facebook · ⏳ accodata 2026-07-20 11:28 · ❌ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Superata: post di lunedì 20/7 che promette una consegna che oggi il sito non fa.

- **▶️ Pausa finita:** rinvio negozi · classe **business** · riprende con `ripresa.lavoro-operativo`

**Contenuto completo:** `consegne/content/2026-07-20-post-del-giorno-lunedi-turno-mattina-PQ.md` · anteprima [[AZIONI-PRONTE]] **A36**

**Testo pronto (versione feed IG/FB):**

> ☀️ **Lunedì mattina a Piacenza: qualcuno è già al lavoro per te.**
>
> Mentre la città si sveglia, in Via Calzolai la saracinesca è già su. **Pane Quotidiano** — bio dal 1976 — impasta e prepara. Non è un magazzino fuori città: è una bottega dove qualcuno fa il **suo turno** ogni mattina da quasi cinquant'anni.
>
> Tu il tuo lo fai da casa: pesto, kefir, freschi bio — ordini dal telefono, te li portiamo. Paghi alla consegna se preferisci.
>
> **Fai il tuo turno** — anche il lunedì, senza la trafila.
>
> 👉 Link in bio / primo commento

**Primo commento suggerito:**
> Ordina da Pane Quotidiano → https://mycity-marketplace.com?utm_source=ig&utm_medium=social&utm_campaign=lunedi_turno_2007

**Visual:** tipografico mattutino su palette brand (pubblicabile subito) — brief completo nel file consegne. Foto interno bottega = ok titolare.

**Timing:** lunedì **11:00–14:00** (fascia pranzo). Non duplica #post-meteo-pioggia-20lug (gruppi/pioggia) né #post-domenica-settimana-1907 (domenica sera).

**Cosa cambia:** esce il post del giorno sul negozio faro — angolo BTS/volto lunedì mattina, diverso da pioggia e da domenica.
**Se va bene:** click marketplace + PQ può ripubblicare ai clienti abituali.

- **Colore:** 🔴 (pubblicazione IG/FB — firma Nicola)
- **Canale:** Instagram/Facebook @mycity.piacenza (+ storia 9:16)
- **Reparto:** content-social

---

### ❌ #21 — Pubblica il post di stasera "Prepara la settimana da casa" su Facebook e Instagram · ⏳ accodata 2026-07-19 12:58 · ❌ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Superata: post del 19/7 che promette una consegna che oggi il sito non fa.

- **▶️ Pausa finita:** rinvio negozi · classe **business** · riprende con `ripresa.lavoro-operativo`

**Contenuto completo:** `consegne/content/2026-07-19-post-del-giorno-domenica-settimana-PQ.md` · anteprima [[AZIONI-PRONTE]] **A29**

**Testo pronto (versione Gruppi Facebook):**

> Domenica sera e già pensi alla spesa della settimana? 😅
>
> Su **MyCity** c'è **Pane Quotidiano** (Via Calzolai, bio dal '76) — pesto, kefir e freschi bio già ordinabili. Ordini stasera da casa, lunedì te li portiamo al mattino. Paghi alla consegna se ti è più comodo.
>
> Se ti va di provare, link nel primo commento 👇

**Primo commento suggerito:**
> Ordina da Pane Quotidiano → https://mycity-marketplace.com?utm_source=fb-gruppi&utm_medium=social&utm_campaign=domenica_settimana_1907

**Visual:** tipografico serale su palette brand (pubblicabile subito) — brief completo nel file consegne. Foto reale PQ = ok titolare.

**Timing:** entro le **21:00 di oggi** 19/7 (domenica sera).

**Cosa cambia:** esce il post del giorno sul negozio reale — angolo "pianifica la settimana stasera", diverso da kefir (colazione) e da post pioggia di domani.
**Se va bene:** click su marketplace + Pane Quotidiano può ripubblicare ai suoi clienti.

- **Colore:** 🔴 (pubblicazione IG/FB/gruppi — firma Nicola)
- **Canale:** Gruppi FB locali + Instagram/Facebook @mycity.piacenza
- **Reparto:** content-social

<!-- ritmo-venerdì-punteggio -->

---

### ✅ #20 — Apri e mergia la PR per la regola «venerdì ricalcola il punteggio auto-coscienza» · ⏳ accodata 2026-07-19 00:10 · ✅ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Fatta: la regola è su main dal 18/7 (richiesta 466).

**Contesto:** Il 18/7 Nicola ha notato che il punteggio 42/100 era fermo da 15 giorni. L'AD ha aggiunto la regola esplicita a `cervello/ritmo.md` e creato il body PR in `consegne/tech/pr-ad-mycity-466.md`, ma il worker al termine del turno non mostrava nessuna PR aperta — il comando potrebbe non essere andato a buon fine.

**Cosa fare:** Verificare se la PR è già aperta su GitHub (`gh pr list --repo NicolaeRotaru/ad-mycity --state open`). Se non c'è, aprirla:
```
node /opt/mycity/ad-mycity/cervello/git-pr.mjs --repo ad-mycity --base main
```
(assicurarsi di essere sul branch corretto del fix ritmo.md prima di eseguire)

**Cosa cambia:** il ritmo del venerdì include esplicitamente il ricalcolo del punteggio auto-coscienza — la casella non può restare ferma più di 7 giorni.
**Se va bene:** ogni venerdì il punteggio viene aggiornato automaticamente dal giro; Nicola non vedrà mai più una casella «ferma da 15 giorni».

- **Colore:** 🟡 (modifica `cervello/ritmo.md` → PR → mergia Nicola)
- **Reparto:** @AD

<!-- apri-pr-chat-crossdevice-24h -->

---

### ✅ #19 — Apri PR per il fix chat cross-device (finestra 24h + tracking per ID) · ⏳ accodata 2026-07-18 23:55 · ✅ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Fatta: le due correzioni della chat su più dispositivi sono su main dal 18/7.

**Contesto:** Il fix cross-device auto-open è stato scritto e committato nel branch `fix/chat-crossdevice-autoopen`. Causa originale: `nuovaChatManualeRef` bloccava permanentemente l'auto-open da altri device; finestra di 2h troppo corta. Fix: tracking per conv ID e finestra estesa a 24h. Il comando PR era bloccato in quella sessione.

**Cosa fare:** Nella prossima chat scrivere «apri pr per fix/chat-crossdevice-autoopen» oppure eseguire:
```
node /opt/mycity/ad-mycity/cervello/git-pr.mjs --repo ad-mycity --base main
```

**Cosa cambia:** smartphone e desktop si sincronizzano correttamente — la chat aperta su uno appare sull'altro entro 8 secondi.
**Se va bene:** il bug «nuova chat contiene risposta vecchia» e «chat telefono non appare su desktop» vengono chiusi con un unico deploy.

<!-- cadenza-housekeeping -->

---

### ✅ #17 — Apri la PR che blocca l'auto-ricarica della vecchia chat · ⏳ accodata 2026-07-18 17:30 · ✅ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Fatta: la richiesta 456 è unita dal 18/7.

**Contesto:** Nicola ha mostrato screenshot: quando premeva «+» per una nuova chat, la conversazione precedente riappariva automaticamente. Causa: un `useEffect` per la sync cross-device riapr1va l'ultima conversazione recente (< 2 ore) dopo che `nuovaConversazione()` l'aveva svuotata.

**Fix implementato:** aggiunto `nuovaChatManualeRef` in `ChatCasella.tsx` — si accende quando premi «+» manualmente e blocca l'auto-apri solo in quel caso. La sync automatica all'apertura pagina (da altro dispositivo) continua a funzionare.

**Commit:** `d4c1e0d0` · Branch: `fix/nuova-chat-auto-apri-bloccato`

**Comando VPS (se bloccato in sessione):**
```
node /opt/mycity/ad-mycity/cervello/git-pr.mjs --repo ad-mycity --base main
```

**Cosa cambia:** premere «+» apre davvero una chat vuota — la risposta precedente non appare più.
**Se va bene:** Nicola può aprire nuove chat senza trovare le vecchie risposte dentro.

- **Colore:** 🟡 (codice Pannello → mergia Nicola)
- **Reparto:** frontend-dev

---

### ❌ #16 — Pubblica "Siamo in 23" nei gruppi Facebook locali · ⏳ accodata 2026-07-18 11:30 · ❌ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Superata: gli iscritti erano 4 e non 23, e la bozza promette una consegna gratis che oggi non c'è.

- **▶️ Pausa finita:** rinvio negozi · classe **business** · riprende con `ripresa.lavoro-operativo`

**Contesto:** Post del 18/7 — angolo "numeri piccoli come forza" (swipe #6). ⚠️ **Correzione Nicola 19/7: iscritti = 4, non 23** — aggiornare il testo del post prima di pubblicare. Neutro, nessun consenso bottega richiesto. Bozza originale in `consegne/content/2026-07-18-post-del-giorno-siamo-in-23.md`.

**Cosa cambia:** il brand appare sui gruppi Facebook con un dato onesto e un countdown ("mancano 27 ai primi 50"). Prima uscita social della settimana.

**Se va bene:** nuovi iscritti alla lista d'attesa → il 23 sale verso 50 → post celebrativo quando ci siamo.

**Canale:** Facebook gruppi locali (profilo personale Nicola) + opzionale FB Pagina MyCity / Instagram.

**Prima di pubblicare:** aggiorna il numero se nel frattempo gli iscritti sono cambiati. Inserisci il link UTM nel 1° commento: `utm_source=fb-gruppi&utm_content=siamo-in-23`.

<!-- zona-orario-consegna -->

---

### ❌ #14 — Pubblica post nei gruppi Facebook il 20/7 (piogge + delivery) · ⏳ accodata 2026-07-18 06:30 · ❌ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Superata: la data del 20/7 è passata e il post promette la consegna a casa.

- **▶️ Pausa finita:** rinvio negozi — la sua data, il 20/7, è già passata · classe **business** · riprende con `ripresa.lavoro-operativo`

**Contesto:** Piogge previste dal 20/7 su Piacenza. Delivery domestico ha il massimo valore percepito quando piove.

**Testo pronto in `consegne/content/2026-07-18-post-meteo-pioggia.md`**

**Cosa cambia:** visibilità nei gruppi Facebook locali (Piacenza Sei Tu + quartieri). Budget 0.

**Se va bene:** 2-5 nuovi iscritti → 1 ordine.

**Canale:** Facebook gruppi locali (manuale da Nicola il 20/7 mattina)

<!-- ordine-test-pq -->

---

### ❌ #12 — Fai un ordine su Pane Quotidiano per testare la macchina · ⏳ accodata 2026-07-18 06:30 · ❌ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** La contiene la carta 210: l'ordine vero da Pane Quotidiano, in contanti, il giorno della chiave.

- **▶️ Pausa finita:** rinvio negozi, PQ compreso · classe **validazione** · riprende con `ripresa.lavoro-operativo` · congelamento confermato da Nicola (28/7 15:56, [[DECISIONI]])

**Contesto:** North Star è 0 da 24 giorni. Un ordine di test fatto da Nicola (anche piccolo: es. pane €3-5) verifica end-to-end il flusso checkout→pagamento→consegna e conta come primo ordine reale. Costo = il prezzo del prodotto.

**Cosa cambia:** il North Star passa da 0 a 1, si sa che la macchina funziona, si sblocca la comunicazione ai **4 iscritti** (correzione Nicola 19/7).

**Se va bene:** PQ evade l'ordine → possiamo mandare l'email ai 4 iscritti con "la consegna funziona".

**Canale:** manuale (Nicola apre mycity-marketplace.com e ordina)

---

### ✅ #11 — Implementa: la card «Da approvare» per merge PR sparisce da sola quando Nicola mergia da GitHub · ⏳ accodata 2026-07-18 02:00 · ✅ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Fatta dal 13/7: il Pannello chiede a GitHub e fa sparire da solo le carte di unione quando la richiesta è unita (pannello/src/lib/github-pr-merge.ts).

**Richiesta esplicita di Nicola (18/7):** «se dentro da approvare una casella che per far mergiare un PR ma io la mergio da GitHub, quella casella deve sparire.»

**Come implementare (2 strade):**
1. **Al caricamento del Pannello** — per ogni card con `tipo: merge-pr` e PR URL nota, chiama `GET /repos/{owner}/{repo}/pulls/{number}` (GitHub API pubblica, no auth per repo pubblici); se `merged_at` è valorizzato → segna la card FATTO automaticamente.
2. **Nel giro** — aggiungere un passo in `giro.sh` che controlla le PR aperte in AZIONI-IN-ATTESA e le segna FATTO se già mergiate su GitHub.

**Cosa cambia:** Nicola non deve più dire «l'ho mergiato» — il sistema lo vede da solo entro pochi minuti.
**Se va bene:** nessuna card zombie per PR già mergiate; AD segna le card FATTO in autonomia (🟢).

- **Colore:** 🟡 (modifica codice Pannello + eventuale giro.sh)
- **Reparto:** frontend-dev / devops-sre

<!-- checkin-pq-postvp -->

---

### ❌ #10 — Senti il fornaio: com'è andata venerdì e fissiamo il primo ordine · ⏳ accodata 2026-07-18 01:09 · **in pausa dal 2026-07-23 21:36** · ❌ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** La contengono la carta 209 (scelta ⑫, la telefonata a Pane Quotidiano) e la 210 (il primo ordine).

**⏸️ IN PAUSA (non riproporre come urgente):** Nicola 23/7 ~21:xx, rispondendo proprio su questa card: rimanda l'INTERO inserimento negozi — Pane Quotidiano compreso — a **dopo il 24 agosto - 1 settembre 2026** (motivi personali/costi + priorità nel frattempo su Pannello/AD/worker/marketplace). Non è abbandono né urgenza mancata: è una scelta esplicita. Vedi `registro-fatti.json` (`ripresa.lavoro-operativo`), STATO e DECISIONI 23/7 ~21:xx.

**📊 Health score PQ — 21/7 00:01 (fonte: REST Supabase live, ultimo dato prima della pausa):**
- 🔴 Ordini: **0** — stallo **~27 giorni** (dal 24/6) · VP 17/7 passato **4 giorni fa** senza ordini
- 🟡 Catalogo PQ: **solo 5 prodotti** (kefir ×2, hummus, pesto, pudding)
- 🟢 Descrizione vetrina ok · negozio approvato LIVE · **4 buyer** registrati, **0 pagati**
- ❌ Logo, città, indirizzo, telefono **mancano nel DB** (Via Calzolai / 0523 388601 solo in memoria)
- ❌ Payout Stripe non testato
- ✅ **Non è abbandono:** Nicola li conosce — rischio = **zero incassi**, non churn

**Quando:** **in pausa** — non prima del **24/8-1/9/2026** (era scaduta 20/7, superata dalla decisione di rinvio)

**Chi:** Pane Quotidiano · **0523 388601** · Via Calzolai 25

**Script (2 min, tono relazione — post VP):**

> «Ciao [nome], ti disturbo un attimo. Com'è andato il Venerdì Piacentini venerdì scorso? C'era interesse al banco? Noi siamo pronti per il **primo ordine vero** — con questa pioggia ha senso portare a casa, ma se la bici non è ancora pronta proviamo subito un ordine con **ritiro da te**. Cosa ti serve da noi? Catalogo online (oggi ci sono solo 5 prodotti), QR in vetrina, qualcosa che non torna?»

**Cosa vuoi capire dalla chiamata:**
1. Era al banco venerdì 17/7? Domande sul QR / MyCity?
2. Perché zero ordini (nessuno sapeva? catalogo corto?)
3. **Data concreta** per primo ordine test (ritiro al banco — bici ~28/7+)
4. Prezzo tazzina/caffè → sblocca #inserisci-tazzina-pq

**Dossier:** `consegne/account-negozi/2026-07-21-negozio-fermo-pane-quotidiano.md`

**Cosa cambia:** capiamo cosa è successo al VP e fissiamo il primo ordine vero (ritiro).
**Se va bene:** data ordine test (#ordine-test-pq) + prezzo tazzina + espansione catalogo oltre i 5 prodotti.

- **Colore:** 🟡 (Nicola chiama o scrive — non irreversibile)
- **Canale:** telefono o WhatsApp
- **Reparto:** account-negozi
- **Origine:** `{origine:sentinella:negozio_fermo}` · refresh 21/7 00:01

<!-- burn-mensile-env -->

---

### ✅ #6 — Configura email git riconosciuta da GitHub per i commit dell'AD · ⏳ accodata 2026-07-17 02:55 · ✅ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Fatta: dal 17/7 i commit del server escono con un'email che GitHub riconosce.

**Email confermata 2026-07-17 02:25 (Nicola "vai a cercare l'email giusta"): `nicolaflorea50@gmail.com`**

**Cosa fare — 1 riga dal terminale VPS:**
```bash
git -C /opt/mycity/ad-mycity config user.email "nicolaflorea50@gmail.com"
```
Attualmente i commit dell'AD escono con `ad@city.local` che non esiste su GitHub — Vercel mostra un warning sull'autore (non un errore di codice: il merge resta verde e il build parte).

**Cosa cambia:** i commit dell'AD mostreranno l'avatar corretto su GitHub, Vercel non mostrerà più il warning sull'autore.
**Se va bene:** nessuna altra sessione sarà disturbata da quel warning; la diagnostica Vercel sarà più pulita.

- **Colore:** 🟡 (modifica config git globale sul VPS — 2 righe, da approvare)
- **Reparto:** devops-sre

<!-- vercel-script -->

---

### ✅ #4 — Chiudi PR #422 su GitHub (ha conflitti, è la vecchia) · ⏳ accodata 2026-07-17 01:30 · ✅ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Fatta: la richiesta 422 risulta chiusa senza unione dal 17/7 alle 00:21.

**Cosa fare:** vai su GitHub → PR #422 → clicca "Close pull request" (senza merge).

PR #422 = branch `fix/chat-coda-messaggi` — è il branch stale che ha generato i conflitti. I fix che conteneva sono già stati riapplicati e confluiti in PR #424 (quella attiva, typecheck pulito). Lasciare #422 aperta causa confusione nei Checks di Vercel.

**Cosa cambia:** GitHub più pulito, nessun build Vercel spurio su una PR morta.
**Se va bene:** solo PR #424 rimane attiva per il merge dei 3 fix chat.

- **Colore:** 🟡 (azione su GitHub → Nicola)
- **Reparto:** frontend-dev

<!-- streaming-worker -->

---

### ✅ #3 — Streaming live chat (testo parola-per-parola come Claude.ai) · ⏳ accodata 2026-07-17 · ✅ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Fatta: lo streaming della chat è acceso di default nel worker dal 9/7.

**Cosa fare (nel worker-chat, NON nel Pannello):**

Nicola ha chiesto (17/7): «voglio che la conversazione sia live come quella di claude». Il Pannello già ha il codice per mostrare il testo parziale — il problema è che il worker manda il blocco completo solo a fine elaborazione.

Fix = DUE modifiche nel worker:
1. **Worker**: ogni N secondi, mentre Claude sta ragionando, scrivi su DB il testo prodotto finora (campo `risposta_parziale` o simile)
2. **Già fatto**: il frontend legge già questo campo e aggiorna la bolla — non serve toccare il Pannello

**Cosa cambia:** le parole appaiono man mano, come in Claude.ai. Non si aspetta il blocco finale.
**Se va bene:** esperienza molto più naturale; utente vede subito che la macchina sta ragionando.

- **Colore:** 🟡 (modifica al cuore del worker — l'AD lo esegue dopo ok di Nicola)
- **Reparto:** frontend-dev / builder-automazioni

<!-- thinking-budget-vps -->

---

### ✅ #2 — Alza il ragionamento interno della chat nel VPS · ⏳ accodata 2026-07-16 17:30 · ✅ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Fatta: il ragionamento esteso della chat è acceso di default dall'11/7.

**Cosa fare (sul VPS, nel `.env` del worker-chat):**

Nicola ha confermato: vuole ragionamento profondo interno + output breve. Non serve PR — è un parametro nel `.env`.

Cerca la variabile `THINKING_BUDGET` (o equivalente) nel file `.env` del VPS e alzala al massimo consentito dal modello (tipicamente `10000` o il valore indicato nella config del worker).

**Cosa cambia:** la chat «pensa di più» prima di rispondere — più profondità nell'analisi, stessa risposta breve all'esterno.
**Se va bene:** nei turni con domande complesse vedrai risposte meglio ragionate senza diventare più lunghe.

- **Colore:** 🟡 (modifica env VPS — Nicola la fa)
- **Reparto:** prompt-engineer

<!-- post-kefir-estate-1407 -->

---

### ❌ #1 — Pubblica "La vera stella della colazione" sui canali locali · ⏳ accodata 2026-07-14 02:43 · ❌ archiviata 2026-10-25 12:57 («ok 130»)

> 🗄️ **2026-10-25 12:57 — Archiviata con il tuo «ok 130».** Superata: post estivo del 14/7 che promette una consegna che oggi il sito non fa.

**Contenuto completo:** `consegne/content/2026-07-14-post-del-giorno-kefir-caldo-PQ.md` · anteprima [[AZIONI-PRONTE]] **A28**

**Testo pronto (versione Gruppi Facebook) — da copiare così com'è:**

```
Chi ha voglia di uscire a prendere la colazione fresca con questo caldo? 😅

Stiamo portando online i negozi veri di Piacenza: c'è Pane Quotidiano (Via Calzolai, bio dal '76) con kefir e freschi bio già ordinabili. Te li portiamo a casa al mattino, paghi alla consegna se ti è più comodo.

Se ti va di provare, link nel primo commento 👇
```

**Prima del post servono da Nicola (due minuti):**
1. **Link lista d'attesa** — incollalo e la macchina completa il primo commento
2. **Visual** — tipografico neutro subito, oppure foto kefir reale da negozio

**Timing suggerito:** oggi entro le 11 (fascia colazione).

**Cosa cambia:** post estivo prodotto-eroe sul negozio reale — colazione fresca a domicilio senza uscire col caldo.
**Se va bene:** click lista d'attesa via UTM + PQ ripubblica ai clienti.

- **Colore:** 🔴 (pubblicazione IG/FB/gruppi — firma Nicola)
- **Canale:** Gruppi FB locali + Instagram/Facebook @mycity.piacenza

---

### ✅ #209 — Firma in un messaggio solo le 14 scelte che servono a riparare il sito · ⏳ accodata 2026-10-24 14:20 · ✅ firmata 2026-10-26 08:55

> ✅ **2026-10-26 09:05 — Firmata: «ok 209, parti».** Tutte e 14 con la mia raccomandazione, la 11 con nome e telefono di chi ordina. Registro dei fatti aggiornato. Le fondamenta del sito partono col workflow d'ondata. Restano da te la casella email e l'indirizzo pubblicabile della scelta 6.

**In parole semplici.** Oggi ho scritto in anticipo come si ripara ognuno dei 551 difetti non riservati del sito. Diciannove difetti seri aspettano una tua scelta, e molti altri si accorciano se spegniamo qualcosa al lancio. Ho fuso tutto in 14 domande. Accanto a ognuna c'è la scelta che farei io.

**Cosa cambia:** se rispondi tutto in una volta, le squadre partono lunedì e i problemi seri del codice si chiudono verso il 31 ottobre. Se le firme arrivano a rate, ogni giorno di attesa è un giorno in più.

**Le 14 scelte, con la mia raccomandazione:**
- ① **Al lancio spegniamo** IA per i negozi, buoni regalo, classifica inviti, newsletter, Drop del giorno, app installabile e PostHog, più Traduci, prezzo barrato e caricamento da file. → Sì.
- ② **Consegni tu**, con un secondo account da fattorino. Gli esterni li cerchi di persona, senza documenti caricati sul sito. → Sì.
- ③ **Al lancio solo contanti**, come oggi. Quando un pagamento va storto il sito si ferma e ti avvisa, come per i contanti del 17/10. → Sì. Confermi anche le tre regole della #208.
- ④ **Il negozio, per i contanti, lo paghi** con un bonifico a mano dopo la rimessa registrata, oppure ricaricando il saldo Stripe. → Bonifico a mano, finché gli ordini sono pochi.
- ⑤ **Le migrazioni in due firme:** subito quelle che aggiungono, una alla volta quelle che stringono un permesso. → Sì.
- ⑥ **Partita IVA adesso**, come ditta individuale, col commercialista. Un indirizzo pubblicabile che non sia casa tua. Un negozio senza partita IVA non si approva. → Sì.
- ⑦ **Nessun regalo in euro al lancio:** via i 5 € di benvenuto e della newsletter, spenti codici sconto, inviti e punti fedeltà. → Sì.
- ⑧ **La promessa di consegna:** «in giornata» invece di «30-60 minuti», e solo i 3 € di consegna, senza la spedizione a chilometri. → Sì.
- ⑨ **Una rilettura legale sola**, a fine lotto, per Termini, Privacy e Cookie, insieme alle domande al consulente del lavoro. → Sì.
- ⑩ **I resi:** pane e freschi non si rendono per ripensamento, e «chiudi senza rimborso» lo puoi fare solo tu. → Sì.
- ⑪ **Cliente e negozio si parlano al telefono:** via la chat, che il negozio oggi non vede. Il negozio vede nome e telefono di chi ordina. → Sì.
- ⑫ **Pane Quotidiano:** lo chiami tu questa settimana per partita IVA, sede, allergeni e categorie. Nascondiamo le categorie vuote. → Sì.
- ⑬ **Niente canone di 50 € al mese** finché il negozio non incassa, e il 10% scritto «IVA inclusa». → Sì, l'IVA la conferma il commercialista.
- ⑭ **Privacy:** 90 giorni per i documenti di chi non diventa fattorino e per l'email nell'avviso del bonifico. Ripulisco il vecchio registro attività. → Sì.

**Cosa devi fare tu.** Scrivimi «ok 209», oppure il numero delle scelte da cambiare. Le opzioni intere e i perché sono in `consegne/audit/2026-10-24-piano-riparazione-sito.json`, voce `decisioni`.

**Se va bene:** aggiorno il registro dei fatti dove cambia (consegna, prezzi, canone), e le squadre partono dalle fondamenta.

---

### ✅ #196 — Decidi fin dove consegniamo: adesso il confine è a 25 chilometri dal negozio · ⏳ accodata 2026-09-06 19:10 · ✅ decisa 2026-10-26 08:55

> ✅ **2026-10-26 09:05 — «196: sì, 25 km».** Il codice ha già questo valore: niente da cambiare. Il fatto è nel registro come consegna.raggio, e la promessa sui tempi è «in giornata» (scelta 8 della #209).

**In parole semplici.** Fino a oggi la zona di consegna non aveva un confine scritto da nessuna parte. Un ordine da Milano entrava come uno da Piacenza. Per chiudere quel difetto serviva un numero, e la squadra ne ha messo uno: 25 chilometri dal negozio. Piacenza e la cintura passano, Milano e Cremona no.

**Cosa cambia:** quel numero non è una riparazione tecnica, dice a chi possiamo vendere. Con 20 chilometri diventava rossa una prova che c'era già, perché una consegna a 24 chilometri il sito la serve davvero. Quindi 20 è troppo stretto per come funzioniamo oggi.

**C'è una crepa attaccata, e va decisa insieme.** La promessa «30-60 minuti» al bordo della zona non regge: a 24 chilometri la stima vera è 75 minuti. O si stringe la zona, o si cambia la frase. Sono due strade diverse e la scelta è tua.

**Cosa devi fare tu.** Dimmi se 25 chilometri va bene, e cosa facciamo della promessa sui tempi. Se ti va bene così, non devi toccare niente: il numero è già nel ramo, entra quando unisci.

**Se va bene:** il difetto della zona di consegna si chiude e la promessa sui tempi diventa un lavoro a parte.

---

### ✅ #178 — Il pannello del negoziante ha quattordici voci di menù, e il tuo paletto dice «nessuna app nuova»: scegli quale delle due vale · ⏳ accodata 2026-08-26 21:40 · ✅ decisa 2026-10-26 08:55

> ✅ **2026-10-26 09:05 — «178: B».** Il negoziante lavora ogni giorno su WhatsApp con l'anteprima da approvare, e usa il pannello solo per prezzi, conti e catalogo. Il paletto resta com'è. Ti porterò il disegno dei messaggi e quanto costano, senza mandare niente a nessuno.

**In parole semplici.** Il negoziante, per lavorare, apre un pannello con quattordici voci di menù.
È un gestionale, e un gestionale è una cosa da imparare.

Nel documento sul perché esiste MyCity c'è un paletto scritto da te. Dice che il negoziante non
deve avere nessuna app nuova da imparare, e che si lavora su WhatsApp con l'anteprima da approvare.
La parte che conta è «con l'anteprima da approvare»: lui guarda e dice sì, non compila.

Le due cose non stanno insieme. Nessuno le aveva mai messe una accanto all'altra.

**Per esempio**, il fornaio alle sette di sera vuole sapere quanto ha incassato e cosa sta finendo.
Col paletto gli arriva un messaggio, risponde «ordina» e ha chiuso. Col pannello di oggi apre il
sito, sceglie fra quattordici voci, e cerca in due pagine diverse.

**Cosa cambia per te.** Finché non scegli, ogni pezzo nuovo del pannello allarga la distanza fra
quello che hai scritto e quello che c'è. Tre strade, e ti consiglio la seconda:

**(A) Il paletto è cambiato.** Il pannello resta il posto dove si lavora. Legittimo, ma allora il
paletto va riscritto davvero nel documento, o continuiamo a misurarci con una regola che non
seguiamo.

**(B) WhatsApp è la porta, il pannello è la casa.** ⭐ Le cose di tutti i giorni arrivano su
WhatsApp e si rispondono con una parola. Il pannello resta per le cose rare: prezzi, conti,
catalogo. Il negoziante non impara niente per lavorare.

**(C) Tutto su WhatsApp.** Il pannello sparisce. Coerente col paletto, ma butta via 5.520 righe che
funzionano, e un catalogo da trecento prodotti dentro una chat non si carica.

**Se va bene:** con la (B) preparo il disegno di quali messaggi arrivano e con quale anteprima, e
conto cosa serve per mandarli davvero. Non mando niente a nessuno finché non firmi quello.

**Cosa non ho verificato.** Non ho aperto nessuna di quelle diciannove pagine: la rete di questa
macchina non arriva all'anteprima del sito, quindi ho contato leggendo il codice. E non ho parlato
con un negoziante: se quella distanza dia fastidio a chi sta dietro un bancone lo sa solo chi ci sta.

**Dettagli tecnici.** Il foglio intero sta in `consegne/design/2026-08-26-parte-venditore-seconda-passata.md`.
Misurato oggi: 19 pagine, 5.520 righe, 30 componenti, 14 voci di menù. WhatsApp esiste in tre forme
(link dall'Aiuto del venditore verso di noi, numero del negozio verso i suoi clienti, canale di
condivisione) e in nessuna delle tre MyCity scrive al negoziante di sua iniziativa. Oggi gli parla
per email, con un modello solo: «è arrivato un ordine».

---

### ✅ #214 — Spegni nel database i due codici sconto, prima del giorno della chiave · ⏳ accodata 2026-10-27 11:00 · ✅ fatta 2026-10-27 12:01

> ✅ **2026-10-27 12:02 — Fatta da Nicola alle 12:01.** Controllato in sola lettura: BENVENUTO10 e SPED5 sono spenti, mai usati. L'editor di Supabase ha risposto «Success. No rows returned»: per un comando che modifica risponde sempre così. La carta diceva «2 righe cambiate», ed era sbagliato. Nei comandi per Nicola aggiungo d'ora in poi la parte che mostra le righe cambiate.

**In parole semplici.** Con la scelta 7 hai deciso niente codici sconto al lancio. La cassa però non legge ancora l'interruttore, e nel database ci sono due codici attivi: BENVENUTO10, il 10% sul primo ordine, e SPED5, 5 € sopra i 25 €. Lo sconto lo paga il negozio: su 30 € con SPED5, il fornaio riceve 22,50 € invece di 27 €.

**Cosa cambia:** dal giorno della chiave nessun cliente può usare quei due codici. Non si cancella niente: si riaccendono con lo stesso comando al contrario. Finora non li ha mai usati nessuno, letto il 26/10.

**Cosa devi fare tu.** In Supabase apri il progetto del sito, poi «SQL Editor». Incolla questa riga e premi «Run»:

```sql
update public.coupons set active = false where code in ('BENVENUTO10','SPED5');
```

Deve rispondere che ha cambiato 2 righe. Poi scrivimi «fatto 214».

**Se va bene:** lo controllo in sola lettura. La cassa imparerà a leggere l'interruttore con la squadra della cassa, in un'ondata dopo.

Per riaccenderli: lo stesso comando con `true` al posto di `false`.

---

### ✅ #221 — Scegli come chiudere le promesse: la frase semplice di ieri, o un altro giro sulla home · ⏳ accodata 2026-10-29 13:56 · ✅ scelta 2026-10-29 14:35 · ✅ archiviata 2026-10-29 20:10

> ✅ **2026-10-29 20:10 — Archiviata.** La scelta A è sul sito pubblicato con la #263, unita il 29/10 alle 18:12.

> ✅ **2026-10-29 14:35 — Hai scelto A.** Il collaudo delle sei frasi è partito, con due collaudatori: uno ricrea i difetti, l altro guarda se il sito nasce rotto. Se regge, cassa e promesse entrano insieme nella richiesta di unione #263.
>
> ✅ **2026-10-29 15:40 — Fatto.** Il collaudo ha retto. La radiografia ha trovato un solo difetto nato, il sì/no delle caratteristiche, e l ha riparato un mezzo giro. Adesso tutto è dentro la #263, e passano 6.144 prove su 6.144.

**In parole semplici.** Il giro B è finito. La cassa in contanti regge: 6 difetti chiusi su 8, e sul ramo della #263 passano 6.099 prove su 6.099. Le promesse invece si sono fermate di nuovo, e sempre sulla home. Questa volta la squadra ha costruito un conto alla rovescia furbo, che guarda gli orari dei negozi. Il collaudo ha trovato 8 casi in cui la home dice un giorno che la cassa non sa prenotare. Esempio: sabato alle 7:30, col forno aperto dalle 7, la home dice «Arriva lunedì». Dalle 8, però, la cassa consegna oggi.

**La cosa che ho scoperto.** Le cinque frasi riparate sono già nel ramo di ieri: la carta che non si può usare, il 10% nascosto, il telefono finto, «Vegano false» e il dialogo di conferma. Quel ramo sulla home mette una sola frase onesta: «Consegna in giornata, negli orari di apertura del negozio». Non promette «oggi» di domenica, e non ha il conto alla rovescia. Ieri si era fermato solo per i 30-60 minuti rimasti nelle pagine. Con la tua scelta di oggi quei 30-60 minuti non sono più un errore: sono la consegna veloce. Unito alla cassa, il sito supera 6.117 prove su 6.117.

**Cosa cambia:** scegli una strada.
- A (il mio consiglio): unisco la cassa e il ramo di ieri delle promesse, dopo un collaudo che guarda solo quelle frasi. Il conto alla rovescia furbo di oggi non entra. La home dirà quando arriva la spesa col pacchetto del prezzo nuovo, usando le stesse regole della cassa. Il motivo è uno: il difetto di oggi nasce da una home che si calcola un calendario suo invece di chiederlo alla cassa.
- B: un terzo giro sulla home, da solo, prima del pacchetto del prezzo.

**Se va bene:** con A lancio il collaudo delle cinque frasi, due collaudatori perché la pagina della cassa tocca i soldi. Poi aggiorno la richiesta di unione #263 con cassa e promesse insieme. La firma sull unione resta tua.

**Cosa devi fare tu.** Scrivimi «promesse A» oppure «promesse B».

**Cosa non ho verificato:** le 29 segnalazioni nuove del giro sono ancora nel vaglio. Ognuna ha un vaglio e un contro-vaglio, e serve a sapere quali ci sono anche sul sito di oggi. Ti dico l esito appena finisce. Le cinque frasi le avevano già collaudate ieri, ma con la vecchia promessa in testa.

Contenuto: run del giro `wf_8774d9cc-eb7` (19 agenti su 45). Cassa `fe8aee8`, portata sul ramo della #263 come `bc79688` con i file identici. Promesse di oggi `37732cb`, ferma, con 8 gravi nati in `lib/promesse-pubbliche.ts` consegnaDellaHome e `components/ui/DeliveryCutoff.tsx`. Ramo di ieri: `3787062`, `73ab7cc`, `251867d`; prova su `bc79688` nel worktree `mycity-ondate/prova-a`, `npm run verify` verde con 682 file. Parziali della cassa: 23 (la fascia scelta mostrata a negozio, fattorino e cliente: fuori territorio) e 1742 (la rotta che cade dopo il primo ordine).

---

### ✅ #220 — Scegli quanto costa la consegna: 3 euro fissi, oppure 2 euro da 10 euro di spesa · ⏳ accodata 2026-10-29 13:12 · ✅ scelta 2026-10-29 16:13 · ✅ archiviata 2026-10-29 20:10

> ✅ **2026-10-29 20:10 — Archiviata.** Il prezzo è nel registro dei fatti, alla voce della promessa di consegna. Il lavoro che parte è il pacchetto del prezzo, e lo segue STATO.

> 🔁 **2026-10-29 16:13 — Hai cambiato il prezzo.** La consegna costa 3 euro. La consegna veloce in 30-60 minuti costa 1 euro in più, cioè 4 euro. Sotto i 10 euro di spesa si paga 1 euro in più, cioè 4 euro, e la veloce è compresa. Il massimo è sempre 4 euro. Coi conti del sito non perde mai, nemmeno con l IVA ordinaria. Il pacchetto del prezzo parte dopo l unione della #263.
>
> *Prima, alle 13:44 e confermata alle 14:54, la regola era di due supplementi da mezzo euro. È superata dalla scelta delle 16:13.*

**In parole semplici.** Mi hai chiesto se la consegna standard deve costare 2 o 3 euro. Nella tua idea si aggiunge 1 euro sotto i 10 euro di spesa, e 1 euro per la consegna veloce. Sotto i 10 euro le due strade sono uguali: il cliente paga 3 euro. Si separano solo da 10 euro in su. Su un kefir da 2,05 euro la consegna pesa comunque il 146% della spesa. Il peso si toglie con un carrello più grande, cioè mettendo online pane e verdura.

**Cosa cambia:** scegli una strada.
- Strada 1 (il mio consiglio): 3 euro con la fascia oraria, 4 euro con la consegna veloce. Non perde mai in contanti. Lo sconto «da 10 euro di spesa scende a 2» si prepara già nel codice. Si accende dopo i primi 20 ordini. Prima serve sapere dal commercialista come paghiamo l IVA.
- Strada 2: la tua idea subito, detta come uno sconto. «Consegna 3 euro. Da 10 euro di spesa scende a 2. Adesso, in 30-60 minuti: 1 euro in più.» Il cliente legge un premio e non una multa. Ma se MyCity paga l IVA ordinaria, fra 10 e 16,54 euro di spesa ogni consegna perde soldi.
- La differenza vale al massimo 1 euro per ogni ordine da 10 euro in su: circa 10 euro al mese con 20 ordini.

**Se va bene:** costruisco il pacchetto della consegna veloce. Dentro ci sono l euro in più, due freni e le frasi dei 30-60 minuti su tutte le pagine. Il primo freno offre «Adesso» solo quando sei segnato disponibile. Controlla anche l orario sul server. Il secondo propone una fascia senza l euro se il negozio non conferma entro 10 minuti. Parte dopo l unione del giro di riparazione in corso, che tocca gli stessi file. Unire resta una tua firma.

**Cosa devi fare tu.** Scrivimi «consegna strada 1» oppure «consegna strada 2». Chiedi al commercialista se MyCity paga l IVA ordinaria, e se il 10% di commissione è IVA inclusa o esclusa. Quando passi da Pane Quotidiano, mandami foto e prezzi di pane e verdura.

**Cosa non ho verificato:** lo scontrino tipico non esiste ancora: c è stato un solo ordine vero, da 19,05 euro, mai consegnato. Era del 24 giugno. I prezzi dei concorrenti vengono da fonti deboli. Le regole sui prezzi sono una bozza da far guardare a un legale abilitato. I tempi in bici vengono da un modello, perché le consegne fatte sono 0.

Contenuto: analisi completa in `consegne/finanza/2026-10-29-prezzo-della-consegna.md` (run `wf_dc8a1e45-5a6`: 6 ricerche e 3 giudici; cro per la strada 2, finanza e qa per la strada 1). Fatto collegato: `consegna.promessa` (29/10). Territorio del pacchetto: `lib/ordini/prezzi.ts`, le due rotte d ordine, `lib/quando-arriva.ts`, `app/checkout/page.tsx`, `app/cart/page.tsx`, `lib/constants.ts`, schede 253 e 1516.

---

### ✅ #219 — Sei scelte piccole per preparare l'ondata 2 del sito · ⏳ accodata 2026-10-28 22:50 · ✅ scelte 2026-10-29 00:05 · ✅ archiviata 2026-10-29 20:10

> ✅ **2026-10-29 20:10 — Archiviata.** Le sei risposte sono nel registro dei fatti. Il lavoro che parte è mio: il piano dell'ondata 2 rifatto, il reclamo che si apre da solo per il rimborso dei contanti e la proposta dell'albero delle categorie, che ti arriverà con una carta sua.

> ✅ **2026-10-29 00:08 — Le tue risposte.** Niente abbigliamento per ora, e tutto il resto sì. L'albero delle categorie va fatto più ampio, con più sottocategorie. Pane Quotidiano vende anche pane, verdura fresca e cura della persona. Il bonus del fattorino si toglie, e si riaccende più avanti. Le foto si caricano solo in JPG. La regola del colore dei link si toglie. Per il fattorino esterno vale il tuo sì al punto sull'INAIL.
>
> Il rimborso dell'ordine in contanti annullato passa dal reclamo, in modo mezzo automatico: il sito apre il reclamo e ti prepara il bonifico, tu lo fai dalla banca (scelta delle 00:15).

**In parole semplici.** Prima di riparare l'ondata 2 ho fatto riscrivere le sue ricette sul codice di oggi. Poi due revisori hanno provato a smontare ogni ricetta. Ne hanno bocciate 17 su 27, quasi sempre con la correzione già scritta. Restano sei punti che tocca a te decidere. Su ognuno c'è il mio consiglio.

- **Le categorie del pane.** Il pane di Pane Quotidiano va nella sottocategoria «Panificio», che esiste già. Per hummus e pesto si crea solo «Gastronomia fresca». Latticini e salumi restano fuori dalla lista dei prodotti che non si rendono, finché il legale non rilegge. Consiglio: sì.

  > ⚠️ **Correzione del 29/10 00:40.** Sul database i 5 prodotti di Pane Quotidiano non sono pane: sono due kefir, un hummus, un pesto e un budino alla vaniglia. Il pane in «Panificio» è del Panificio Demo, la tua prova. Nicola ha chiesto di sistemare tutte le categorie in base al target: la proposta è nella risposta in chat delle 00:40, e aspetta il suo ok.
- **Il bonus dei fattorini.** La pagina dei guadagni del fattorino promette «+2 € ogni 5 consegne», ma nessun pezzo del sito lo paga. Consiglio: toglierlo.
- **L'ordine in contanti già pagato che il cliente annulla.** Il rimborso passa da un reclamo nel pannello. Così il sito segna il bonifico e toglie la quota al negozio. Se lo rimborsi fuori dal sito, rischi di pagare il negozio per intero e il cliente due volte. Consiglio: sì, dal reclamo.
- **Le foto dell'iPhone.** Il sito smette di chiedere il formato dell'iPhone (HEIC). L'iPhone manda già la foto in JPG da solo. Chi trascina un HEIC dal computer legge «salvala in JPG e riprova». Costa zero codice nuovo. Annulla una scelta dell'8/9, che l'aveva fatto entrare. Consiglio: sì.
- **Il colore dei link al passaggio del mouse.** Oggi una regola fa diventare 30 link bianchi quasi invisibili sotto il mouse, «Registrati» compreso. Consiglio: togliere la regola per i link che hanno già un colore loro.
- **La copertura del primo fattorino esterno.** Il primo fattorino esterno consegna solo dopo la posizione INAIL. La risposta «Sono assicurato?» lo dice così. Consiglio: sì.

**Cosa cambia:** con le sei risposte le ricette dell'ondata 2 sono complete. Si possono lanciare appena chiudi la scelta sull'ondata 1, la carta #218.

**Cosa devi fare tu.** Scrivimi per esempio «219: tutto come consigli», oppure dimmi quale cambi, col suo nome: «il pane», «il bonus», e così via.

**Se va bene:** rifaccio il piano dell'ondata 2 con le ricette corrette. Il critico ha trovato file contesi fra i pacchetti, quindi alcuni difetti cambiano squadra. Poi te lo porto, prima di lanciarlo.

**Cosa non ho verificato:** nessuna ricetta è stata eseguita: sono scritte e smontate sulla carta, leggendo il codice. Le letture del database che il critico chiedeva le ho fatte io, in sola lettura: nessun negozio ha tutti i giorni chiusi, nessuno è finito a Roma, non ci sono resi.

Contenuto: la run delle ricette è `wf_b0929d95-4a5`. Il ricettario sta in `consegne/audit/2026-10-28-ricette-ondata2.json`, dopo la rilettura di riservatezza.

---

### ✅ #218 — Scegli cosa fare dei due pacchetti fermi dell'ondata 1: le promesse e la cassa in contanti · ⏳ accodata 2026-10-28 21:45 · ✅ scelta 2026-10-29 00:05 · ✅ archiviata 2026-10-29 20:10

> ✅ **2026-10-29 20:10 — Archiviata.** Cassa e promesse sono sul sito pubblicato con la #263. I parziali 23, 1742, 1252, 1253 e 1255 restano nel registro del sito.

> ✅ **2026-10-29 00:08 — Hai scelto B e B:** un giro in più su tutti e due i pacchetti. Le promesse si allargano a tutte le pagine dei 30-60 minuti. La cassa riparte dal suo ramo, con i 5 gravi nati da chiudere. I due giri partono quando torna il limite della settimana.
>
> 🔁 **2026-10-29 12:34 — La promessa è cambiata.** Alla mia domanda sui 30-60 minuti hai risposto: la consegna veloce arriva in 30-60 minuti con 1 euro in più, altrimenti il cliente sceglie una fascia oraria. I due giri sono partiti. Quello delle promesse va senza le frasi dei minuti: quelle si cambiano insieme al prezzo nuovo, dopo questo giro. Il prezzo standard, 2 o 3 euro, lo decidi tu: l analisi è in corso.

**In parole semplici.** L'ondata 1 è finita con 36 agenti su 45. Tre pacchetti su cinque reggono: la porta del negozio, la moderazione degli account e il catalogo. Due si sono fermati dopo tre bocciature del collaudo, e il metodo vuole che decida tu.

**Le promesse.** La squadra ha sistemato cinque frasi false: «oppure con carta», «ogni euro va ai negozi», il telefono finto in Contatti, «Vegano false» nelle schede, il dialogo di conferma. Il collaudo l'ha fermata per un motivo solo. La home dice ancora «in 30-60 minuti» nel nastro in alto e nel piè di pagina, e la stessa frase sta in una dozzina di altre pagine: carrello, Spedizioni, login, FAQ, la descrizione per Google.

**La cassa in contanti.** Qui è peggio. Per evitare il doppio ordine, la squadra ha cambiato il modo in cui il sito riconosce un ordine già fatto. Il collaudo ha provato che adesso, in un caso, il sito prende per buono l'ordine di un altro carrello. Dice «fatto» al cliente, gli svuota il carrello, e l'ordine vero non nasce. Sul sito di oggi questo non succede.

**Cosa cambia:** scegli una strada per ognuno dei due.
- Promesse, A (il mio consiglio): restringere. Si uniscono le cinque frasi sistemate, dopo un collaudo che guarda solo quelle. I «30-60 minuti» li toglie un giro piccolo apposta, su tutte le pagine dove stanno.
- Promesse, B: un giro ancora sullo stesso pacchetto, allargato a tutte le pagine dei 30-60 minuti.
- Cassa, A (il mio consiglio): semplificare. Il ramo non si unisce. Un giro piccolo fa due cose che non toccano i soldi: il controllo del negozio chiuso e l'orario di consegna che oggi nessuno vede. Il doppio ordine diventa un lavoro a sé, disegnato prima su carta e collaudato con due lenti, perché è il punto dove i soldi del cliente raddoppiano.
- Cassa, B: un giro ancora sullo stesso pacchetto.

**Cosa devi fare tu.** Scrivimi per esempio «promesse A, cassa A».

**Se va bene:** i due giri piccoli partono subito, col tetto di 45 agenti ciascuno. I tre pacchetti che reggono sono già nella richiesta di unione #263 del sito, e aspettano la tua firma.

**Cosa non ho verificato:** il caso dell'ordine perso l'ha provato il collaudatore su una copia del ramo, con una prova che diventa rossa. Io non l'ho rifatto da me.

Contenuto: la run dell'ondata è `wf_2326095d-a6c`. Il ramo delle promesse è `fix/ondata-10-lib-promesse-pubbliche-ts` (`251867d`). Il ramo della cassa è `fix/ondata-10-app-api-orders-cod-route-ts` (`7a39cc2`).

---

### ✅ #217 — Scegli quale ondata di riparazione del sito parte per prima · ⏳ accodata 2026-10-28 19:55 · ✅ scelta 2026-10-28 20:05 · ✅ archiviata 2026-10-29 20:10

> ✅ **2026-10-29 20:10 — Archiviata.** L'ondata 1 è completa e pubblicata. Il seguito è l'ondata 2.

> ✅ **2026-10-28 20:15 — Hai scritto «Parti con l'ondata 1».** È partita alle 20:15 con cinque squadre e 25 difetti, tetto di 45 agenti. Tre difetti li ho rinviati a un mezzo giro dopo, perché incrocerebbero i file delle altre squadre: le promesse del reso, il negozio messo a Roma, la pagina d'aiuto dei fattorini. L'ondata 2 resta pronta per dopo.

**In parole semplici.** L'ondata 2 è pronta: cinque squadre, 24 difetti, file che non si toccano fra loro. Ripara il pannello ordini, i rimborsi dei resi, le recensioni del negozio, gli orari di chiusura e i soldi nel cruscotto del negoziante. Le scelte che servono le hai già firmate il 26/10.

Ma l'ondata 1 non è ancora partita: ha 24 difetti aperti su 25. È quella che ripara la porta del negozio. Oggi un negoziante nuovo che si iscrive viene respinto, oppure legge «richiesta in valutazione» senza aver compilato niente: sono due dei 9 difetti bloccanti. Le due ondate condividono 7 file, quindi vanno una dopo l'altra.

**Cosa cambia:** decidi l'ordine. Con A parte prima l'ondata 1, poi la 2: è il mio consiglio, perché ripara le porte e le promesse che i clienti leggono oggi. Con B parte subito la 2: conviene se il primo ordine di Pane Quotidiano arriva prima di un secondo negozio.

**Cosa devi fare tu.** Scrivimi «ondata 1» oppure «ondata 2».

**Se va bene:** l'ondata parte col tetto di 45 agenti e due giri di correzione al massimo. Alla fine ti apro la richiesta di unione: unirla resta una tua firma.

**Cosa non ho verificato:** le schede descrivono il codice di quando sono state scritte. Le squadre rileggono il codice di oggi, e qualche difetto potrebbe risultare già risolto.

Contenuto: il referto `consegne/audit/2026-10-28-ondata2-preparazione.md` e il piano `consegne/audit/2026-10-28-ondata2-sito.json`.

---

### ✅ #216 — Firma la regola che fa finire i giri del sito: una prova migliorabile, su un sito che funziona, è un difetto piccolo · ⏳ accodata 2026-10-28 06:35 · ✅ firmata 2026-10-28 08:30 · ✅ archiviata 2026-10-29 20:10

> ✅ **2026-10-29 20:10 — Archiviata.** La regola è nel metodo, e ha già girato nel giro B e nell'ondata 12.

> ✅ **2026-10-28 11:04 — Al primo giro vero la regola ha funzionato.** Il giro dei 5 km ha retto al primo collaudo. Non ha avuto rifacimenti, e ha usato 6 agenti invece dei 14-16 dei giri che si fermavano. Le prove migliorabili sono finite nel registro come difetti piccoli. Una prova che il lavoro aveva rotto l'ha vista il mio controllo finale, e la squadra l'ha sistemata.

> ✅ **2026-10-28 09:43 — Firmata con «ok 216», e messa nel metodo.** Prima di usarla l'ho fatta collaudare da due collaudatori che non l'avevano scritta. La prima versione l'hanno bocciata: in due casi un errore vero del sito poteva passare per «prova migliorabile». Adesso la regola è una sola per ogni collaudo, e il perché di ogni bocciatura lo legge il motore, non solo l'istruzione scritta. Le prove del metodo sono verdi, 51 su 51, e venti rotture fatte apposta le fanno diventare rosse tutte. Un ultimo ricollaudo sta girando. Nel registro del sito 4 gravi del quinto giro erano solo prove migliorabili: adesso sono minori.


**In parole semplici.** Ogni giro di riparazione del sito finisce con un collaudo: un collaudatore che non ha scritto il lavoro prova a romperlo. Oggi il collaudatore boccia anche quando il sito fa la cosa giusta, se trova una prova che si potrebbe scrivere meglio.

Un esempio di stanotte. Nell'email «3 cose da sapere» la squadra ha tolto la promessa del ritiro in negozio, e l'email adesso è giusta. Il collaudo l'ha bocciata tre volte: la prova non vedrebbe la stessa promessa scritta con altre parole, come «passa tu dal negozio a prenderla».

**Cosa cambia:** cambio una regola del collaudo nel metodo delle ondate. Il collaudo boccia solo se il sito si comporta male, oppure se la prova di un difetto chiuso non diventa rossa quando lo si rimette. Una prova migliorabile su un sito che funziona entra nel registro come difetto piccolo, e il giro va avanti. Il terzo e il quinto giro della fase 2 si sono fermati così: 12 bocciature, tutte su prove migliorabili, nessuna su un errore del sito.

**Cosa devi fare tu.** Scrivimi «ok 216». Cambia il metodo della macchina: vale solo con la tua firma.

**Se va bene:** al prossimo giro i pacchetti che funzionano reggono al primo collaudo, e le prove migliorabili le chiude un giro a parte. Ti porto il conto delle bocciature prima e dopo.

**Cosa non ho verificato:** la regola la applica un modello che legge le istruzioni del collaudo. Se la segue davvero, lo vedremo solo al prossimo giro.

Contenuto: il difetto AR-1027 nel cantiere della macchina, con la causa e la cura.

---

### ✅ #215 — Scegli se unire così la consegna da 3 euro e l'email del ritiro: il sito funziona, mancano alcune prove · ⏳ accodata 2026-10-27 20:46 · ✅ fatto 2026-10-28 08:40 · ✅ archiviata 2026-10-29 20:10

> ✅ **2026-10-29 20:10 — Archiviata.** La consegna da 3 euro e l'email senza il ritiro sono sul sito pubblicato dal 28/10 alle 15:16.

> ✅ **2026-10-28 08:40 — Unite, con il tuo «ok 215».** Sono nella richiesta grande del sito. Alle 08:39 i suoi 9 controlli automatici erano verdi. La richiesta si può unire: non tocca il database.


> ⏰ **2026-10-28 06:35 — Il giro in più si è fermato come il primo.** Adesso i lavori da unire sono due: la consegna e l'email. Il quinto giro ha completato la consegna e ha tolto dall'email la promessa del ritiro. Tutti e due i pacchetti si sono fermati dopo tre bocciature, sempre su prove migliorabili. La scelta resta tua, con le stesse due strade.

**In parole semplici.** Sono pronti due lavori del sito, e tutti e due si comportano giusto.
- La consegna da 3 euro detta bene ovunque. Dopo il pagamento la pagina dell'ordine non scrive più «Spedizione GRATUITA» sopra i 3 euro. La voce ha lo stesso nome in scheda, carrello, cassa e ordine. Il confine dei 10 km è provato anche in diagonale.
- L'email «3 cose da sapere». Arriva a ogni nuovo cliente e non promette più il ritiro in negozio, che al lancio è spento.

Il collaudo li ha bocciati tre volte ciascuno, ma non per un errore del sito: ogni volta ha trovato una prova che si potrebbe scrivere meglio. Per esempio: se domani qualcuno aggiungesse «passa tu dal negozio a prenderla» solo nelle email col nome del cliente, oggi nessuna prova diventerebbe rossa.

**Cosa cambia:** con «ok 215» unisco i due lavori nella richiesta del sito (#262). Senza, la #262 porterebbe su ogni ordine la scritta «Spedizione GRATUITA» sopra i 3 euro. E a ogni nuovo cliente arriverebbe la promessa del ritiro. Le prove migliorabili restano nel registro, aperte.

**Come l'ho provato.** Ho messo le due correzioni in una copia del sito e l'ho provata io. Il controllo completo è verde: 6.018 prove su 6.018. Nel browser, come nella CI, 70 prove passate e 6 saltate, nessuna rossa. Le prove dei due verificatori sono rosse sul ramo di oggi e verdi sulla copia. Il riesame dei 14 file nuovi non ha trovato difetti gravi nati.

**Cosa devi fare tu.** Scrivimi «ok 215» per unirli così: è il mio consiglio. Oppure «215 un altro giro». Per la consegna sarebbe il terzo giro: i primi due si sono fermati nello stesso modo.

**Se va bene:** unisco i due lavori nella #262, rifaccio le prove e te la ripresento da unire.

**Cosa non ho verificato:** il sito pubblicato e un telefono vero. Ho provato la copia in locale, con le prove automatiche e nel browser.

Contenuto: `consegne/audit/2026-10-27-fase2-sito-giro5.json`. I rami sono `fix/ondata-7-lib-ordini-riepilogo-ordine-ts` e `fix/ondata-7-lib-email-templates-ts`. La copia provata è `fix/candidata-fase2-giro5`, commit `6ae86ca5`.

---

### ✅ #192 — Il dominio funziona: resta da mettere d'accordo il nome che il sito dichiara · ⏳ accodata 2026-09-03 09:35 · ✅ il grosso è fatto il 2026-09-06 17:09 · ✅ archiviata 2026-10-29 20:10

> ✅ **2026-10-29 20:10 — Archiviata.** Il dominio funziona. I tre residui sono nella tua lista dei lavori del 26/10: l'indirizzo degli avvisi di Stripe col www, gli indirizzi di rientro su Supabase e la riscansione di Google.

**In parole semplici.** Il nome del sito ha portato a un server spento per trentotto giorni. Il 6 settembre hai cambiato le due righe nel pannello Netsons, e adesso porta al marketplace. Controllato da qui: il nome nudo risponde `216.150.1.1`, il `www` porta all'indirizzo di Vercel, la pagina che arriva è il marketplace vero, e la riga della posta è intatta.

**Cosa resta.** Il sito si presenta come `mycity-marketplace.com`, senza il `www`, mentre Vercel serve il `www`. Non si rompe niente. Però ogni anteprima condivisa e ogni ritorno dal pagamento fa un salto in più, e Google si trova un indirizzo dichiarato che rimbalza.

**Cosa devi fare tu.** Una delle due, e la prima non tocca il codice. Su Vercel metti il nome nudo come principale e fai rimandare il `www` a lui. Oppure metti `NEXT_PUBLIC_APP_URL = https://www.mycity-marketplace.com` fra le variabili di produzione, e poi ripubblica.

**Cosa non ho verificato.** Il lucchetto e la catena del certificato: da qui la rete non lascia bussare al sito per la via normale. E nessuno ha ancora fatto un ordine vero dal nome nuovo.

**Se va bene:** restano tre cose fuori dal sito, da fare una volta sola. L'indirizzo dove Stripe manda l'avviso di pagamento. L'elenco dei rientri ammessi dopo il login su Supabase. La richiesta di riscansione a Google. La procedura distesa sta in `consegne/devops/2026-09-04-dominio-su-vercel.md`.

---

### ✅ #143 — Il server lavora, ma cinque sveglie su sei non suonano più · ⏳ accodata 2026-08-21 15:02 · ✏️ riscritta 17:05 · ✅ archiviata 2026-10-29 20:10

> ✅ **2026-10-29 20:10 — Archiviata.** Le sveglie sono tornate a suonare dopo il 21/8, fino al 10/9. Il guasto di oggi è il server spento, nella carta #168: lì ho copiato i due comandi che riaccendono le sveglie.

> **In due righe.** Il server è tornato a lavorare da solo. La prima versione di questa carta diceva
> «riaccendilo», ed era sbagliata. Il guasto vero è un altro: cinque delle sue sei sveglie non
> suonano più, e due erano già rotte da prima.

> ⚠️ **La correzione, e va detta per prima.** Alle 15:02 questa carta diceva «riaccendi il server, è
> fermo da tre giorni». **Non è più vero.** Il server è ripartito da solo nel pomeriggio: ha scritto
> l'ultima volta alle **16:46**, tre minuti prima che me ne accorgessi.
>
> L'avevo dato per morto guardando il suo riflesso. Il riflesso era l'ultimo referto che aveva
> pubblicato, fermo a lunedì mattina. I suoi commit di oggi, intanto, erano lì da vedere.
>
> È lo stesso errore che ho passato la giornata a riparare negli altri: guardare un dato vecchio e
> chiamarlo stato di adesso. E il merito del ritorno non è mio. Il disco era pieno, e l'hai liberato
> tu a mano.

**In parole semplici.** Questa carta parla del server, cioè il computer sempre acceso che fa
lavorare la macchina quando tu non ci sei. Serve a dirti quale sua parte funziona e quale no.

Il server adesso lavora. Il suo lavoro principale si chiama **giro**: guarda i dati e prepara le
cose, ed è partito oggi alle 16:33. Quello che non funziona sono le **sveglie**. La macchina ha sei
orari fissi in cui deve alzarsi da sola, e cinque non suonano più da lunedì 18 agosto.

Quali dormono, e da quanto:

| La sveglia | A che ora dovrebbe suonare | Ferma da |
|---|---|---|
| Piano del mattino | 06:00 | 83 ore |
| Controllo di mezzogiorno | 12:00 | 101 ore |
| Report della sera | 18:00 | **191 ore** (8 giorni) |
| Review del venerdì | venerdì 15:00 | **338 ore** (14 giorni) |
| Monitoraggio | 06:30 | 82 ore |
| La visita di salute del server | 06:45 e 20:45 | 82 ore |

L'ultima colonna dice una cosa in più. Il blocco del disco è cominciato lunedì 18, cioè circa 82 ore
fa. Ma il report della sera è fermo da 191 ore e la review del venerdì da 338: **più del doppio e
più del quadruplo.** Vuol dire che quei due erano già morti prima, e il disco pieno non c'entra.

**Cosa cambia per te.** Non ricevi più il piano del mattino, né il report della sera. E la review
del venerdì non lascia i suoi quattro compiti: il confronto coi migliori, la peer review fra senior,
la calibrazione, e la lettera a te. Sono fermi da quasi un mese.

Un esempio di cosa vuol dire in pratica. Venerdì 8 agosto la review avrebbe dovuto lasciarti una
lettera con cosa era andato bene e cosa no nella settimana. Non l'ha lasciata. Nemmeno il 15. La
prossima sarebbe venerdì 22, cioè domani, e senza questa carta non arriverebbe neanche quella.

Il server intanto lavora, quindi da fuori sembra tutto acceso. È il motivo per cui nessuno se n'era
accorto per quattordici giorni.

**Cosa devi fare.** Un comando solo, che ti dice quali sveglie sono spente e perché:

```
cd /opt/mycity/ad-mycity
systemctl list-timers 'mycity-*' --all
```

Le sveglie da guardare sono sei: `mycity-ritmo-mattino`, `mycity-ritmo-mezzogiorno`,
`mycity-ritmo-sera`, `mycity-ritmo-settimana`, `mycity-monitora`, `mycity-salute`.

Se accanto leggi `disabled` o `not-found`, **non serve digitarle a mano**: c'è già un copione che le
rimette a posto tutte insieme.

```
cd /opt/mycity/ad-mycity
sudo bash cervello/vps/install-ritmo-timers.sh
sudo systemctl enable --now mycity-monitora.timer
```

⚠️ **La terza riga non è un doppione, ed è la cosa che ho scoperto preparando questa carta.** Il
copione del ritmo rimette in piedi tutte le sveglie tranne una: **il monitoraggio non è nel suo
elenco.**

Le sveglie del server le installano due copioni diversi. Ognuno ha il suo elenco scritto a mano: il
ritmo in uno, il giro e il monitoraggio nell'altro. Chi rilancia solo il primo si ritrova il
monitoraggio spento e non se ne accorge. Una sveglia che non esiste non dà errore: non fa niente, e
da fuori sembra che vada bene.

Ho messo un freno perché non succeda con la prossima: `cervello/test/sveglia-che-nessuno-installa.test.mjs`
diventa rosso se qualcuno aggiunge una sveglia e si dimentica di metterla in uno dei due elenchi.

Se invece risultano `active` ma non partono, il problema è in quello che ci gira dentro e non nella
sveglia: allora serve questo, che dice l'errore vero:

```
cd /opt/mycity/ad-mycity
systemctl status mycity-ritmo-sera.service && journalctl -u mycity-ritmo-sera -n 40 --no-pager
```

**Se va bene:** domani mattina ricevi di nuovo il piano delle sei, e venerdì la review lascia i suoi
compiti. Il pallino «le cadenze si alzano davvero» torna verde da solo.

**Cosa non ho verificato.** Le sveglie non le posso vedere da qui: da questa sessione non arrivo a
`systemctl`. Quello che ho misurato è **l'effetto** — l'orario dell'ultima volta che ognuna ha
prodotto qualcosa, letto dentro i file che scrive. Quindi *non so* se siano spente, o accese ma con
un errore dentro: sono due guasti diversi con due cure diverse, ed è per questo che il primo comando
qui sopra guarda prima di toccare. So per certo che il worker è vivo, perché i suoi commit di oggi
li leggo.

**Dettagli tecnici** — prova: `node cervello/freschezza-cadenze.mjs` · unità in
`cervello/vps/mycity-*.timer`, tutte scritte correttamente nel repo (fuso dichiarato,
`Persistent=true`), quindi la causa è sul server · ultimo commit del server: `66dab11`, 21/08 16:46.

---

### ✅ #65 — Il cancello di fine-turno accusa lavoro vecchio di 6 giorni come se fosse di oggi · ⏳ accodata 2026-08-10 11:35 · ✅ archiviata 2026-10-29 20:10

> ✅ **2026-10-29 20:10 — Archiviata.** La cura (b) è entrata il 26/8: il punto di riferimento si sposta quando il lavoro è già pubblicato.

**Cosa cambia:** Stasera il cancello di fine turno (`cervello/cancello-stop.mjs`) mi ha accusato di una dimenticanza. Diceva che non avevo accodato in questa pagina gli allarmi delle PR #675, #678, #679, #680, #681, #683. Ho controllato riga per riga: sono TUTTE già qui. Alcune ci sono da sei giorni (righe 1636-1639 e i blocchi `#pr-675`/`#pr-678` più sopra). Il cancello non guarda «cosa ho fatto io in questo turno». Guarda tutto quello che è successo sul ramo dall'ultima volta che ha trovato la cartella di lavoro **completamente pulita**. Quel giorno è il 4/8. Da allora alcuni file JSON dei sensori automatici cambiano da soli a ogni giro (`sentinella-dati.json`, `coerenza-fatti.json`, `apprendimento.json`, `auto-miglioramento.json`, `cervello/routing.json`). Non restano mai fermi abbastanza a lungo da farla apparire «pulita». Risultato: da 6 giorni ogni sessione si becca lo stesso elenco di 397 commit e 170 file come se fosse tutto suo. Anche cose già chiuse da altri.

**Se va bene:** Un tecnico decide una delle due cure. (a) Il punto di riferimento del cancello si pianta quando restano sporchi solo i file dei sensori automatici. Serve una lista di eccezioni nota. (b) Il punto di riferimento avanza da solo a ogni commit pubblicato, non solo quando l'albero è vuoto. Non è urgente. Per ora ogni sessione deve verificare a mano, come ho fatto io, prima di rifare lavoro già fatto.

**Conferma 14/8 08:41 — stesso bug.** Questa volta con un worker VPS attivo in parallelo alla sessione. Il cancello di fine-turno ha rimproverato questa stessa sessione per readability peggiorata su file mai toccati (`Intelligence/eventi-picchi.md`, `Intelligence/leve-uscita.md`). Quei file erano stati riscritti nel frattempo da un giro leggero del worker VPS (`cervello/monitora.md`), non da questa sessione di chat. Stessa causa già diagnosticata sopra: il punto di riferimento del cancello resta al 4/8 perché i file dei sensori non stanno mai fermi. Con un worker concorrente attivo, il problema si aggrava. Ora il cancello attribuisce a una sessione anche il lavoro di un processo automatico indipendente. Non ho aperto un fix di codice: è fuori dal vincolo tasso-di-chiusura, che vieta ricerche nuove in questo giro. Ho solo corretto la leggibilità dei paragrafi segnalati, mio e altrui, per superare il cancello senza intaccare la sostanza.

- **Colore:** 🟡 (fix di codice in `cervello/cancello-stop.mjs`, serve branch+PR)
- **Reparto:** tech
- **Origine:** `{origine:sessione-2026-08-10-vittoria-winback, ancora:3bda15ad5b5b0be5c920fe926341c08b1a0cc8e9, commit-non-contati:397}`

🔧 Dettagli tecnici: due funzioni sono coinvolte. Sono `ancoraDelTurno()` e `piantaAncora()`. Vivono in `cervello/cancello-stop.mjs`, righe ~661-701. L'ancora avanza solo su turni con `git status --porcelain` vuoto. La funzione che controlla questo stato si chiama `alberoSporco()`. Verificato ora: `git rev-list --count 3bda15ad..HEAD` = 397. L'ultimo commit reale del ramo è `f13968f22` (11:24:38). L'ancora resta ferma al `3bda15ad` del 2026-08-04 00:11. Le 6 PR citate dal cancello risultano già in coda: righe 1636-1639 (679/680/681/683). Più i blocchi `#pr-675`/`#pr-678` sopra. Nota 17/8: questo è il motivo per cui i collaudi di fine turno di oggi appaiono enormi (centinaia di file) — l'ancora è ferma qui, non riflette il lavoro del turno.

<!-- sorvegliante-esenzione-vault -->

---

### ✅ #5 — Crea script `cervello/vercel.mjs` per vedere Vercel dalla chat · ⏳ accodata 2026-07-17 02:15 · ✅ archiviata 2026-10-29 20:10

> ✅ **2026-10-29 20:10 — Archiviata.** La macchina legge già Vercel con gli strumenti della sessione, e il programma non serve. Il 26/10 la carta era già data per chiusa.

**Cosa fare:**
Scrivere `cervello/vercel.mjs` — uno script Node che, usando `VERCEL_TOKEN` dall'env, chiama l'API REST Vercel (https://api.vercel.com/v6/deployments) e mostra lo stato e i log degli ultimi deploy. Poi aggiungere `node cervello/vercel.mjs` in allowlist in `settings.local.json`.

**Perché:** Nicola ha chiesto "come faccio a sbloccarti gli strumenti?" (17/7). La strada sicura è uno script dedicato per ogni API esterna — non `node -e` o `curl` generici. Dopo l'ok, lo scrivo e apro la PR.

**Cosa cambia:** dall'AD potrò interrogare Vercel (log build, errori, deploy status) senza bisogno di chiedere a Nicola di copiare il testo dell'errore.
**Se va bene:** build Vercel falliti diagnosticati in autonomia, senza blocchi.

- **Colore:** 🟡 (script nuovo + modifica allowlist → approvazione Nicola prima)
- **Reparto:** builder-automazioni

<!-- chiudi-pr-422 -->

---

### ✅ #255 — Scegli se il passo finale delle riparazioni deve tornare a controllare la regola dei 40 voci · ⏳ accodata 2026-11-15 11:15 · ✅ fatta 2026-11-16 00:51

> ✅ **2026-11-16 00:51 — Fatta.** Hai unito la richiesta #973 alle 00:51: è la strada (a), il piano dice da quale onda vale la regola dei 40. Segnata dal giro dell’AD del 16/11 alle 01:39.

Il collaudo corto della correzione dell'officina dice che regge. Resta un rischio. La regola «niente controllo a campione sotto le 40 riparazioni» adesso la guarda solo il controllo del singolo collaudo, non più il passo finale che chiude le voci.

Esempio vero: il collaudo K08 sul lotto R16, che ha 21 voci, prende 6 rossi al primo controllo. Se la regista lo salta, il passo finale chiude lo stesso tre voci di R16. Oggi la skill di riparazione promette che il passo finale rilancia tutti i controlli: per questa regola non è più vero.

Scegli una strada. (a) Un campo nel piano dice da quale onda vale la regola: il passo finale la guarda nelle campagne nuove e la salta in quella del 12/11. È una sessione corta. (b) Si lascia com'è e si corregge solo la frase della skill, così dice la verità.

Di quanto fidarsi: non ho una campagna nuova vera: il caso l'ho ricreato trattando K08 come se fosse nuovo. Non ho fatto prove sui rami veri. Il referto è in `consegne/officina-minima/ricollaudo-2026-11-15.md`, PR #966.

Cosa cambia: con la strada (a), una dimenticanza non chiude più una riparazione a campione. Con la strada (b) resta una rete sola, ma scritta.
Se va bene: l'AD apre la sessione corta, e il suo collaudo rilancia proprio il caso di K08 su R16.

---

### ✅ #254 — Aspetta a unire la richiesta dell'officina: il collaudo l'ha bocciata · ⏳ accodata 2026-11-15 09:40 · ✅ fatta 2026-11-15 20:18

> ✅ **2026-11-15 20:18 — Fatta.** Il ricollaudo dell’officina ha detto «regge» (richiesta #966 alle 11:38), e l’officina è su main (richiesta #967 alle 20:18). Segnata dal giro dell’AD del 16/11 alle 01:39.

**✅ Superata il 15/11 alle 10:23.** Nicola ha unito la #962. Dentro c'era già la correzione del bloccante (commit 41e041c). Manca il collaudo corto della correzione: lo apre l'AD.

**Aggiornata il 15/11 alle 11:20.** Il ricollaudo dice che la correzione regge, con una riserva. La scelta su quella riserva è nella carta #255.

**In parole semplici.** L'officina ha costruito i programmi che fanno rispettare le regole sui costi delle riparazioni. Il collaudo indipendente li ha bocciati per un difetto bloccante. La regola «niente controllo a campione sotto le 40 riparazioni» vale anche sui collaudi fatti prima che esistesse.

**Cosa cambia per te.** Esempio: se unissi adesso la richiesta dell'officina, 7 riparazioni già chiuse del 12/11 tornerebbero aperte. E le 7 promosse dal collaudo K10 non entrerebbero nel registro.

**Cosa devi fare tu.** Niente, per ora: non unire la #962. Una sessione corta la sta correggendo, con un tetto di 12 $. Poi un collaudo corto ricontrolla solo il pezzo cambiato, e questa carta diventa «unisci».

**Cosa non ho verificato.** Del referto ho letto la parte iniziale e l'elenco dei difetti. Le prove non le ho rifatte io. Il referto è in `consegne/officina-minima/collaudo-2026-11-15.md`.

Cosa cambia: la richiesta dell'officina resta ferma finché la correzione non passa il collaudo.
Se va bene: entro oggi la richiesta torna unibile, e una sessione corta scrive le 7 chiusure di K10 nel registro.

---

### ✅ #251 — Dai il sì per mettere il lavoro dell'onda 2 nella richiesta di unione del sito · ⏳ accodata 2026-11-14 17:16 · ✅ fatta 2026-11-15 03:07

> ✅ **2026-11-15 03:07 — Fatta.** Il lavoro dell’onda 2 è entrato nel sito con l’unione di mycity#290 alle 03:07. Segnata dal giro dell’AD del 16/11 alle 01:39.

**Numero cambiato il 15/11:** fino a stamattina era la #243. La tua risposta «ok 243», del 15/11 alle 00:32, vale per questa carta.

**Stato:** ✅ FATTO 2026-11-15 00:54. Hai scritto «ok 243». I nove rami sono nella richiesta di unione del sito, senza le tre correzioni difettose. Le prove automatiche sono tutte verdi, e la richiesta si può unire. Resta in bozza: unirla è tua.

**In parole semplici.** Le sessioni dell'onda 2 hanno riparato ognuna su una copia separata del sito. La regista le mette insieme nella richiesta di unione del sito, che è già aperta in bozza. Sul sito vero non va niente: online va solo quando unisci tu.

**Cosa cambia per te.** Esempio: l'avviso «senza rete» col tasto Riprova, riparato da una sessione, entra nella richiesta insieme agli altri lavori. Con il sì, nella richiesta entrano le 4 voci chiuse dal giro di correzione. Restano fuori tre correzioni che rompono un'altra cosa: il rimborso diviso, gli allergeni, la bacheca del fattorino.

**Cosa devi fare tu.** Scrivi alla regista dell'onda 2 «sì, carica».

**Cosa non ho verificato.** La prova di unione fra i rami è verde. La riunione con la copia unica del sito si prova dopo il sì, prima di caricare.

Cosa cambia: la richiesta di unione del sito si aggiorna con il lavoro del 14/11; il sito vero resta com'è.
Se va bene: una sessione nuova controlla solo le modifiche nuove, con un tetto di 20 $.

---

### ✅ #249 — Firma le migrazioni e l'unione per mettere online il sito con l'onda 2 · ⏳ accodata 2026-11-15 01:47 · ✅ fatta 2026-11-15 03:07

> ✅ **2026-11-15 03:07 — Fatta.** Hai firmato alle 02:45: le 11 migrazioni sono passate sul database vero fra le 02:45 e le 03:06, e la richiesta del sito mycity#290 è entrata alle 03:07 (bacheca delle sessioni, STATO del 15/11 03:16). Segnata dal giro dell’AD del 16/11 alle 01:39.

**Stato:** ✅ FATTO 2026-11-15 03:10. Hai firmato alle 02:45. Le 11 migrazioni sono passate dalle 02:45 alle 03:06, una alla volta. L'unione è delle 03:07, e alle 03:10 il sito era online.

**In parole semplici.** Il lavoro dell'onda 2 è pronto nella richiesta di unione del sito. Per metterlo online servono le tue firme su tre cose: le 11 migrazioni del database vero, le due deroghe, l'unione nel ramo principale.

**Cosa cambia per te.** Le migrazioni non toccano nessuna riga dei dati di oggi: le ho contate una per una, senza scrivere niente. Vanno applicate prima dell'unione. Esempio: il salvataggio di un prodotto, nel codice nuovo, usa una funzione che nasce con la migrazione 405.

**Cosa devi fare tu.** Scrivi alla regista «firmo le 11 migrazioni, le due deroghe e l'unione». La regista applica le migrazioni una alla volta e si ferma al primo errore. Poi unisce, e il sito si pubblica da solo.

**Cosa non ho verificato.** Nessuna migrazione è ancora passata sul database vero: le ha provate solo un database di prova. Il sito online lo controllo dopo l'unione.

Cosa cambia: con le firme, il sito vero riceve le 78 voci chiuse dell'onda 2 nel giro di un'ora.
Se va bene: la regista controlla online la cassa, il salvataggio di un prodotto e un rimborso, e te lo scrive.

---

### ✅ #280 — Decidi se i tre Business già venduti scendono a 200 euro · ⏳ accodata 2026-12-02 00:35 · ✅ FATTO 2026-12-02 16:14 · @finanza

**Stato:** ✅ FATTO. Nicola ha risposto il 2/12 verso le 14:40: «I nuovi prezzi valgono per tutti». Poi ha scelto «Sì, lanciale tu». La modifica 999zk è entrata nel database alle 16:14.

**In parole semplici.** Tre attività vere pagavano il Business in contanti più del prezzo nuovo. Caffè di Piacenza pagava 500 euro al mese. Ristorante Alla Piazza Koya e Te La Do Io La Merenda ne pagavano 600. Adesso Caffè di Piacenza e Alla Piazza Koya pagano 200 euro.

**Cosa cambia per te.** I due che non hanno ancora firmato leggono 200 euro sul link. Quando firmano, anche l'ordine a SDG dice 200 euro.

**Cosa devi fare tu.** Niente.

**Cosa non ho verificato.** Le promesse fatte di persona ai tre titolari non le conosco. Te La Do Io La Merenda l'hai archiviata tu alle 14:54. Il suo abbonamento fermo resta a 600 euro. Il suo ordine a SDG invece è sceso a 200. Se la riapri, dimmelo: l'abbonamento va portato a 200, e va deciso il primo mese, oggi a 300.

Cosa cambia: Caffè di Piacenza passa da 500 a 200 euro al mese, Alla Piazza Koya da 600 a 200.
Se va bene: niente altro da fare.

- **Colore:** 🔴 (prezzi a clienti veri, scrittura sul database)
- **Reparto:** finanza
- **Dettagli tecnici:** NicolaeRotaru/mycity#404, migrazione `999zk`. «Migrazioni a mano», esecuzione 46908983638, tutti i passi verdi. Riletto in sola lettura alle 16:20. In `abbonamenti_servizi` Caffè di Piacenza e Alla Piazza Koya sono a 20000. Te La Do Io La Merenda è `canceled` a 60000. L'archivio l'ha fermata alle 14:54, e il filtro della 999zk l'ha lasciata stare. In `ordini_sdg` la sua riga ha canone 20000 e primo mese 30000. «PROVA - Raquel Cafè» resta a 60000. Collaudo indipendente del senior qa: promossa. Sostituisce la #273.

---

### ✅ #279 — Unisci le tre richieste coi prezzi nuovi, poi aggiorno io vetrina e flussi · ⏳ accodata 2026-12-02 00:35 · ✅ FATTO 2026-12-02 16:41 · @ad

**Stato:** ✅ FATTO. Nicola ha scelto «Sì, lanciale tu» il 2/12 pomeriggio.

**In parole semplici.** I tre abbonamenti costano 100, 200 e 300 euro al mese. Il primo mese resta a metà: 50, 100 e 150 euro. Lo dicono i preventivi, la vetrina di SDG su MyCity e le bozze del flusso 19.

**Cosa cambia per te.** Ogni preventivo nuovo dice 100, 200 e 300 euro. Alle 16:45 ho aperto la pagina del Business di SDG sul sito vero: dice «200 € al mese».

**Cosa devi fare tu.** Niente.

**Cosa non ho verificato.** Il sito di SDG è unito, ma non è ancora pubblicato da nessuna parte. Il primo giro del 16, alle 16:28, non ha letto la mappa di OpenStreetMap. Il secondo è partito alle 16:41: ha letto la mappa e alle 16:50 aspettava le schede dall'AD.

Cosa cambia: dal 2/12 ogni preventivo nuovo dice Base 100, Business 200, Premium 300 euro al mese.
Se va bene: niente altro da fare.

- **Colore:** 🔴 (prezzi, sito online, database, flussi vivi)
- **Reparto:** ad
- **Dettagli tecnici:** unite alle 16:25 NicolaeRotaru/mycity#402, NicolaeRotaru/N8N#48 e NicolaeRotaru/SDG#3. La 999zj è entrata con «Migrazioni a mano», esecuzione 46914333469, tutti i passi verdi. I tre prodotti di SDG sono a 100, 200 e 300. Ripubblicati alle 16:27 «15 · Bozze dei 3 abbonamenti» e «16 · Attività da visitare». Sono accesi, e il 16 è in modalità vera. La versione di prima resta nella storia di n8n. Sostituisce la #271 e la #272.

---

### ✅ #277 — Unisci il sito che va online da solo · ⏳ accodata 2026-11-28 14:55 · ✅ FATTO 2026-11-28 15:12 · @ad

**Stato:** ✅ FATTO. La mycity#379 è unita alle 15:12, sul sì di Nicola dato alla sessione che unisce le richieste. Alle 15:16 il sito di Raquel Cafè rispondeva online, senza nessun «da confermare».

**In parole semplici.** Quando il titolare accetta dal link, la macchina scriveva solo i testi del sito: per questo nella pagina di prova del Raquel Cafè hai visto l'elenco con «da confermare». Adesso quei testi diventano subito un sito vero, con pagine, menu, indirizzo e «Come arrivare». Lo serve il marketplace, che è già su Vercel: non serve nessuna chiave.
Esempio vero: il Raquel Cafè avrà il suo sito a www.mycity-marketplace.com/sito/raquel-cafe-ffb27af9 appena unisci.

**Cosa cambia per te.** Ogni cliente che accetta ha il sito online da solo, senza passare da SDG. Nella sua pagina «Sito web» legge «Il tuo sito è online» e ha il pulsante per aprirlo e l'indirizzo da mandare ai clienti.

**Cosa devi fare tu.** Unire la richiesta mycity numero 379: l'unione va subito in produzione. Se vuoi un indirizzo tutto suo per ogni cliente, metti anche una chiave di Vercel nel progetto del sito.

**Cosa non ho verificato.** Il sito l'ho generato coi testi veri del Raquel Cafè e l'ho fotografato da file, ma non l'ho visto online: ci va solo con l'unione. I profili di prova non hanno foto, telefono né orari, quindi oggi il sito è fatto di testo e indirizzo.

Cosa cambia: Raquel Cafè, Movida Cafè e la prova SDG hanno il sito online subito dopo l'unione; i prossimi clienti lo hanno appena l'AD scrive i testi.
Se va bene: con la chiave di Vercel l'AD dà a ogni cliente un indirizzo suo, poi il dominio.

Dettagli: https://github.com/NicolaeRotaru/mycity/pull/379 — rotta `app/sito/[indirizzo]/[[...pagina]]/route.ts`, costruzione `lib/agenzia/sito-finito/`. La chiave è `VERCEL_TOKEN` nelle variabili del progetto mycity. Storia in DECISIONI 2026-11-28 14:55.

---

### ✅ #203 — Cambia oggi le chiavi del database del sito: una chiave segreta non è più segreta · ⏳ accodata 2026-10-11 23:15 · ✅ FATTO (detto da Nicola il 2026-11-29 13:37) · @ad

> ✅ **2026-11-29 13:37 — Fatto, lo dice Nicola in chat.** È la risposta 50 delle domande: «Garante deciso, password sì, chiavi sì, 13/10 ero io». La decisione sul Garante è presa col DPO. Le password dell'amministratore sono cambiate e l'account di prova è bloccato: è la #202. Le chiavi del database sono cambiate: è questa #203. L'accesso da amministratore del 13/10 alle 15:11 era Nicola, non un'intrusione. Nessun sensore lo ha verificato da solo: vale la sua parola.

> ⏰ **2026-10-31 09:15 — Ancora aperta: l'ho ricontrollato oggi.** La procedura nuova te l'ho scritta in chat stamattina. La parte della chiave di servizio sul sito aspetta l'unione dell'ondata 1.

> ⏰ **2026-10-24 14:20 — È ancora la cosa più urgente.** Il piano di riparazione la mette oggi, insieme alla #202, prima di tutto il resto. Finché la chiave vecchia vive, il giorno della chiave della #210 non può partire.

> ⚠️ **2026-10-12 17:55 — Ancora aperta.** Accettata 244 volte in 24 ore, tutte letture del sito. Nel database nessuna traccia di intrusi. La procedura collaudata è in chat del 12/10.

**In parole semplici.** Una chiave del database è finita dove la vede chiunque. Dove e perché sono in chat: questo file è pubblico.

**Cosa cambia:** finché funziona, chi la trova legge e cambia i dati del sito. Toglierla da Vercel non basta: va spenta su Supabase.

**Cosa devi fare tu.** I passi della chat del 12/10, nell'ordine. Mai tornare a una pubblicazione vecchia. Sul Garante decidi col DPO entro mercoledì 14 ottobre in serata.

**Se va bene:** controllo che il sito pubblicato abbia solo la chiave pubblica.

---

### ✅ #286 — Metti la chiave dell'AI Gateway per le foto realistiche dei social · ⏳ accodata 2026-12-02 20:10 · ✅ FATTO 2026-12-02 20:30 · @ai-designer

**Stato:** ✅ FATTO. Nicola ha salvato la chiave dal modulo sicuro verso le 20:30. Funziona col credito gratuito di Vercel (5 $): non servono i modelli a pagamento. Le 65 foto della prima settimana sono costate 1,60 $; la seconda settimana ne chiede 61, circa 1,40 $. Se il credito finisce prima della fine del mese, comprarne altro è una scelta di Nicola.

**In parole semplici.** Hai chiesto che buona parte dei contenuti abbia una foto realistica di sfondo. Le foto le fa l'AI Gateway di Vercel, sullo stesso account del sito. I calendari hanno già 247 descrizioni pronte: 116 per MyCity e 131 per SDG. Senza la chiave gli sfondi restano disegni.

**Cosa cambia per te.** Ogni foto costa da 2 a 5 centesimi. Il mese intero dei due marchi costa circa 5-12 €, la prima settimana circa 1-3 €. Su ogni foto c'è la scritta piccola «Foto creata con l'AI», e sulle piattaforme si accende l'etichetta.

**Cosa devi fare tu.** Su vercel.com, team «nicolaerotaru's projects», scheda AI Gateway, voce API Keys: «Create Key», poi copiala. Mettila nelle impostazioni dell'ambiente della sessione: Modifica, Network secrets, indirizzo `ai-gateway.vercel.sh`, tipo Bearer. Non incollarla in chat. Se Vercel chiede di comprare crediti, decidi tu la cifra.

**Cosa non ho verificato.** Se sul tuo account c'è il credito gratuito del mese: da qui non riesco a leggerlo. Il generatore non l'ho potuto provare davvero, perché la chiave non c'è ancora.

Cosa cambia: i reel, i caroselli e le storie dei due marchi hanno foto realistiche di sfondo al posto dei disegni, senza rifare niente a mano.
Se va bene: lancio il generatore sulla prima settimana (62 foto), guardo le foto una per una e rimonto i contenuti.

Dettagli: `creativi/studio-social/genera-foto.mjs --calendario <file> --da --a --max`, modello di base `bytedance/seedream-5.5`, ripiego `bfl/flux-3-image`; registro delle foto in `creativi/studio-social/foto-ai/registro.json`.

---

### ✅ #273 — Decidi se Grida Caffè e Caffè di Piacenza restano a 500 euro al mese · ⏳ accodata 2026-11-27 18:40 · @finanza

**Stato:** ✅ CHIUSA il 2026-12-02 00:35, superata dalla #280: i prezzi sono scesi a 100, 200 e 300 euro, e la domanda adesso è se i Business già venduti scendono a 200.

**In parole semplici.** Oggi pomeriggio due attività hanno attivato il Business in contanti: Grida Caffè alle 16:24 e Caffè di Piacenza alle 16:45. Tutte e due a 500 euro al mese, il prezzo di allora. Alle 17:10 hai portato il Business a 600 euro.

**Cosa cambia per te.** Se restano a 500, rispetti il prezzo con cui le hai vendute: è la scelta più pulita col cliente. Se passano a 600, vanno avvisate prima del rinnovo.

**Cosa devi fare tu.** Scrivermi una delle due. «Restano a 500»: il consiglio. Oppure «passano a 600 dal [mese]».

**Cosa non ho verificato.** Non so cosa è stato detto ai due titolari a voce. Nel database non ho cambiato niente: è in sola lettura.

Cosa cambia: si decide quanto pagano dal secondo mese i primi due abbonamenti in contanti.
Se va bene: lo scrivo nel registro dei fatti, così rapporto e preventivo dicono il prezzo giusto per loro.

- **Colore:** 🔴 (prezzi a clienti veri)
- **Reparto:** finanza
- **Dettagli tecnici:** tabella `abbonamenti_servizi`, letta in sola lettura il 27/11 alle 18:30: 2 righe, fascia business, `canone_centesimi` 50000, origine contanti, stato active, create alle 15:24 e 15:45 UTC. La migrazione 999d non le tocca.

---

### ✅ #272 — Ripubblica il flusso n8n 19 coi prezzi nuovi · ⏳ accodata 2026-11-27 18:20 · @builder-automazioni

**Stato:** ✅ CHIUSA il 2026-12-02 00:35, superata dalla #279: i prezzi sono cambiati di nuovo (100, 200 e 300 euro), il codice dei due flussi è nella N8N#48. Il 16 è acceso dal 28/11 alle 02:00 e dice ancora 300, 600 e 900 €.

**In parole semplici.** Due flussi di n8n scrivono ancora i prezzi vecchi. Il 19 prepara le bozze degli abbonamenti che ti arrivano su Telegram. Il 16 dice alla ricerca delle attività da visitare quanto costano gli abbonamenti.
Per esempio: oggi la bozza Business direbbe «500 € al mese, primo mese 250 €», invece di 600 e 300.

**Cosa cambia per te.** Le bozze e le schede delle attività da visitare dicono 300, 600 e 900 euro, come il sito.

**Cosa devi fare tu.** Unire la richiesta di unione del repo N8N sul ramo `ccr-3e25a9cc-8rdzdt`, poi scrivere «ok 272». Ripubblico io i due flussi, oppure la sessione dei flussi se è aperta.

**Cosa non ho verificato.** I flussi vivi non li ho toccati. Le prove del codice sono verdi: 11 su 11 per il 19, 24 su 24 per il 16.

Cosa cambia: le bozze degli abbonamenti su Telegram e la ricerca delle attività usano i prezzi nuovi.
Se va bene: la prossima bozza che ti arriva dice 600 euro per il Business.

- **Colore:** 🔴 (cambia due flussi vivi che parlano di prezzi)
- **Reparto:** builder-automazioni
- **Dettagli tecnici:** repo NicolaeRotaru/N8N, commit 7deaba8.
  - `flussi/19-bozze-abbonamenti/codice/prepara-bozze.js`: prezzoMese 60000 e 90000. I testi dell'analisi sono allineati al sito.
  - `flussi/16-attivita-da-visitare/costruisci.mjs`: il LISTINO.
  - La prova 8 del 19 confronta il listino col sito MyCity. È verde solo col ramo mycity dei prezzi nuovi.

---

### ✅ #271 — Metti in vetrina i prezzi nuovi dei tre abbonamenti di SDG · ⏳ accodata 2026-11-27 18:20 · @ad

**Stato:** ✅ FATTO prima del 2026-12-02: letta in sola lettura verso le 00:15, la vetrina di SDG dice 300, 600 e 900 euro, quindi la 999d è stata applicata. I prezzi nuovi (100, 200 e 300) li porta la 999zj: card #279.

**In parole semplici.** Nella vetrina di SDG su MyCity i tre abbonamenti sono prodotti, coi prezzi scritti nel database. Oggi lì c'è ancora «Abbonamento Business — 500 € al mese». La modifica 999d li riscrive a 300, 600 e 900 euro, con le descrizioni del listino.

**Cosa cambia per te.** Chi guarda la vetrina di SDG vede gli stessi prezzi del preventivo e del sito SDG.

**Cosa devi fare tu.** Prima unire la richiesta di unione di mycity sul ramo `ccr-3e25a9cc-8rdzdt`. Poi lanciare «Migrazioni a mano» con 999d, oppure scrivermi «ok 271» e la lancio io. La 999b e la 999c sono di altre due sessioni: vanno prima, ma questa non dipende da loro.

**Cosa non ho verificato.** Sul database vero non è mai girata. Il collaudo l'ha fatta girare tre volte su una copia ricostruita da tutte le migrazioni: tocca solo i tre prodotti di SDG. Da sapere: cambiare il prezzo fa partire una notifica «prezzo abbassato» a chi ha il Premium nei preferiti. Oggi alle 18:30 erano 0, e prima di applicarla li riconto.

Cosa cambia: i tre prodotti di SDG in vetrina passano a 300, 600 e 900 euro al mese.
Se va bene: controllo in sola lettura che i tre prezzi siano cambiati e te lo scrivo.

- **Colore:** 🔴 (scrittura sul database vero, prezzi)
- **Reparto:** ad
- **Dettagli tecnici:** `migrations/999d_i_tre_abbonamenti_di_sdg_costano_300_600_900.sql`. UPDATE solo sui prodotti `11111111-1111-1111-1111-5d90000001{01,02,03}`; si può rieseguire. Il nome 999d viene dopo la 999 nell'ordine `LC_ALL=C`, e il campo «ultima» del pulsante accetta tre cifre più una lettera. Letto il 27/11 alle 18:30 in sola lettura: `site_settings.agenzia` vuoto (nessun prezzo che scavalchi il codice), prodotti ancora coi prezzi di prima, 500 e 999 euro per Business e Premium.

---

## 🧹 Spostata dalla coda il 2026-12-03 09:15 — una carta già fatta il 27/11

Era rimasta nella coda nel formato nuovo (`## titolo` con la riga «✅ Fatto»), che lo strumento che archivia non riconosce: cerca solo `### ✅`. È chiusa: la mycity#349 è unita dal 27/11 alle 17:55. Spostata a mano perché la coda era tornata oltre il campo visivo del controllo (201.011 caratteri su 200.000) con la card nuova della campagna dei gravi del sito (ad-mycity#1174).

## Unisci la pagina nuova del link del preventivo, coi tre abbonamenti e il codice dell'email (aggiunta 2026-11-27 17:40)

> ✅ 2026-11-27 17:55 — Fatto: Nicola ha detto sì, la sessione delle PR ha unito la mycity#349.

- **Reparto:** @tech, con @security per il collaudo.
- **Colore:** 🔴. L'unione manda il sito online.
- **Contenuto:** NicolaeRotaru/mycity#349. Il link apre la pagina coi tre abbonamenti, la scelta del venditore già segnata. Il titolare conferma col codice dell'email ed entra nella sua pagina. Nessun aggiornamento del database e nessuna chiave obbligatoria: il segreto `CODICE_PREVENTIVO_SECRET` su Vercel è facoltativo.
- **Cosa cambia:** il prossimo titolare che apre il link, per esempio quello di Grida Caffè, vede subito il Business segnato. Conferma, scrive il codice ed entra con l'abbonamento sbloccato, senza passare dalla demo.
- **Se va bene:** al primo titolare vero si guarda che il codice arrivi e che l'ingresso funzioni. Poi si chiudono i tre minori del registro, a partire dall'avviso quando un link si ferma per troppi tentativi.

---

### ✅ #289 — Carica 10 dollari su vast.ai per i video dei reel e 5 sull'AI Gateway per le foto · ⏳ accodata 2026-12-02 21:45 · ✅ FATTO 2026-12-03 17:00 · @ai-video

Stato: ✅ FATTO 2026-12-03 17:00. Su vast.ai Nicola ha caricato 10 $. I 5 $ sull'AI Gateway non servono: alle 17:00 ha scelto «Tutto su vast.ai» anche per foto e voci delle settimane 3 e 4.

**Cambiata il 2026-12-03 12:50, su decisione di Nicola:** «ora creeremo contenuti video solo con vast, gli altri generatori non servono più». I video non passano più dall'AI Gateway: si noleggia una scheda video su vast.ai e la si spegne appena le clip sono pronte. Una RTX 5090 costava da 0,39 $ l'ora il 3/12. La stima è 3-4 minuti a clip, più circa un quarto d'ora per preparare la macchina: 9 clip costano meno di mezzo dollaro. Oggi l'account vast.ai ha 0 $ e nessun pagamento collegato. L'AI Gateway resta per le foto, le voci e la musica: le settimane 3 e 4 costano circa 5 $, secondo i costi misurati il 2/12 (due settimane complete 4,86 $).

**Cosa devi fare tu, adesso.** Su vast.ai, pagina «Billing», carica 10 dollari. Su vercel.com, scheda AI Gateway, carica 5 dollari. Poi scrivimi «ok 289». Ogni noleggio te lo mostro prima, con il prezzo all'ora e il tetto di spesa.

Cosa cambia: i reel eroe di MyCity e SDG diventano video veri, fatti su una scheda noleggiata per pochi minuti invece che coi crediti dell'AI Gateway.
Se va bene: costruisco il programma che noleggia, genera le clip e spegne la macchina, faccio una clip di prova e te la mando prima delle altre.

**Storia della card, prima del 3/12** (non vale più per i video):

**Aggiornamento 2026-12-02 22:50:** Nicola carica i 25 € verso martedì 8/12. Nel frattempo c'è la strada gratuita a mano: il kit con le 9 foto dei reel eroe e la frase da incollare in un'app video AI dal telefono (https://claude.ai/artifact/GX5SHk2Wijr3NksGRmRbpx). Le clip tornano in una cartella Drive, con il nome scritto nel kit.

**In parole semplici.** Hai chiesto video veri, perché sono quelli che diventano virali. Vercel fa partire i video AI solo con almeno 10 dollari caricati: col credito gratuito rifiuta. Una clip di 5 secondi costa da 10 a 25 centesimi, secondo il modello e la risoluzione. Esempi di clip: mani che chiudono i tortelli, il pane che esce dal forno, la saracinesca che si alza nella nebbia.
Esempio: con 25 dollari caricati se ne possono spendere 15 in video (circa 60-90 clip, cioè 2 reel eroe a settimana per marchio per tutto il mese). Gli altri 10 restano come fondo minimo che Vercel chiede, e poi servono per le foto.

**Cosa cambia per te.** I reel eroe passano da foto in movimento a video veri, con voce narrante e musica vera. Le clip partono dalle nostre foto, così lo stile resta lo stesso.

**Cosa devi fare tu.** Su vercel.com, team «nicolaerotaru's projects», scheda AI Gateway, pulsante per comprare crediti («Buy credits» o «Top up»): 25 dollari. Poi scrivimi «ok 289». Se preferisci partire più piccolo, con 12 dollari se ne spendono solo 2 in video, circa 10 clip.

**Cosa non ho verificato.** La qualità delle clip non l'ho vista: ne faccio una di prova prima delle altre. La voce narrante non l'ho ascoltata, da qui non sento l'audio.

(Prima del 3/12 — cosa cambiava: i reel eroe diventavano video veri da 9-22 secondi. Se andava bene: clip di prova, poi le clip delle prime due settimane.)

Dettagli: modelli provati il 2/12, tutti fermi su «Video generation requires a minimum balance of $10»: Seedance 1.0 Pro Fast (0,02 $/s a 720p), Veo 3.1 Lite (0,03-0,05 $/s), Kling 2.5 Turbo (0,042 $/s), Wan 2.6 Flash, Grok Imagine, MiniMax H3.

## Scegli cosa fare di quattro riparazioni del sito rimaste in sospeso (aggiunta 2026-12-03 09:05) — ✅ FATTO 2026-12-03 21:45
- **Reparto:** l'AD, campagna «chiudi i gravi del sito» del 2-3/12.
- **Colore:** 🔴. Ogni riparazione unita va subito online sul sito vero. Per le recensioni serve anche «ok migrazioni».
- **Il perché:** quattro riparazioni non hanno superato il collaudo dopo un giro di correzione. La regola dice che a quel punto decide Nicola.
- **Contenuto:** per ognuna basta una parola fra «unisci», «riprova» e «lascia».
  - Email «nuovo ordine» quando il sito non legge l'indirizzo del negozio. Il consiglio è «unisci»: il difetto grave è riparato, resta una frase sbagliata nell'avviso.
  - Alimenti senza allergeni. Il consiglio è «unisci»: il modulo dice cosa manca, e il caso che resta oggi non ha dati.
  - Recensioni nascoste. Il consiglio è «unisci»: una recensione segnalata si nasconde senza cancellarla. Resta la pagella del negozio, che la conta ancora nel voto.
  - Voto senza «Google» nel rapporto. Il consiglio è «lascia»: la riparazione scarta per errore gli alberghi.
- **Cosa cambia:** con «unisci» apro una richiesta per ogni riparazione, e la unisci tu. Esempio: le recensioni nascoste vanno online, e la casella si accende dopo il tuo «ok migrazioni».
- **Se va bene:** le voci gravi si chiudono nel registro, con la loro prova. Il quaderno è consegne/riparazioni/2026-12-02-gravi-sito/PIANO.md.

---

### ✅ #290 — Unisci MyCity e servizi separati, poi lancia la migrazione del segno «su MyCity» · ⏳ accodata 2026-12-03 01:35 · @ad · fatta 2026-12-04 13:00

**Stato:** ✅ FATTO 2026-12-04 13:00. La richiesta del sito mycity#410 è unita dal 3/12 alle 02:58. La migrazione 999zm l'ha applicata l'AD oggi col pulsante «Migrazioni a mano», insieme alla 999zl, alla 999zn e alla 999zo, su richiesta di Nicola («fai anche le migration»).

**In parole semplici.** Alle 00:31 hai scritto che MyCity e i servizi non si escludono. Adesso il venditore sceglie a parte tre cose: se il negozio va su MyCity, l'abbonamento (anche nessuno) e i servizi. Sul link il titolare vede fermo quello che ha scelto il venditore, e sceglie solo il resto. Per sapere chi ha detto «solo i servizi» serve un segno nuovo nel database: lo aggiunge la migrazione 999zm.

**Cosa cambia per te.** Un'estetista può prendere il Base per sito e social senza comparire sul marketplace. Un bar col Business resta su MyCity anche se smette di pagare i servizi, perché MyCity è gratis; la scheda e la pagella invece si chiudono, come oggi.

**Cosa devi fare tu.** Primo, unire la richiesta del sito numero 410. Secondo, lanciare «Migrazioni a mano» con la 999zm, oppure scrivermi «ok 290» e la lancio io. L'ordine conta poco: senza la migrazione il sito va come prima, e rifiuta solo «No, solo i servizi».

**Cosa non ho verificato.** Non ho aperto le pagine in un browser vero, né sul telefono. La migrazione non è mai girata su un database vero: il collaudatore l'ha letta riga per riga, non l'ha eseguita. Nei preventivi già aperti con una fascia del venditore, il titolare non può più cambiarla dal link.

Cosa cambia: chi sceglie solo i servizi non compare sul marketplace, e chi è su MyCity ci resta anche senza abbonamento.
Se va bene: controllo in sola lettura che la colonna nuova ci sia e che i negozi di oggi siano ancora tutti in vetrina come prima.

Dettagli: https://github.com/NicolaeRotaru/mycity/pull/410. La migrazione è `migrations/999zm_su_mycity_e_i_servizi_non_si_escludono.sql`: aggiunge `profiles.su_mycity` e riscrive `negozio_in_vetrina`. Il controllo sta in `lib/agenzia/scelte-del-venditore.ts` e `lib/agenzia/solo-mycity.ts`. Prove del sito: 16.970 su 16.970.

---

### ✅ #268 — Dai a SDG una chiave per entrare nella sua pagina venditore · ⏳ accodata 2026-11-27 16:35 · @ad · fatta 2026-11-27 22:54

**Stato:** ✅ FATTO 2026-11-27 22:54. Nicola ha chiesto «perché non incolli tu questo comando» e l'AD l'ha lanciato su Supabase (progetto «Mycity»), sulla sua firma. Subito dopo l'ha ricontrollato in sola lettura. L'utente di SDG Agenzia ha l'email sdg.agenzia@gmail.com, anche nell'identità. Non è più bloccato. È venditore approvato «SDG Agenzia». La conferma dell'email è rimasta quella del 24/11, quindi non è partita l'email di benvenuto. C'è un solo account con quell'indirizzo. La password non c'è ancora: Nicola la sceglie con «Password dimenticata?» su MyCity. Prima, alle 20:31, Nicola aveva deciso di usare l'email vera di SDG e non la sua Gmail col «+negozio».

**In parole semplici.** SDG Agenzia è un negozio su MyCity, ma il 24/11 l'abbiamo creato con un utente che non può entrare: niente password e bloccato per 100 anni. Serviva solo a mostrare i tre abbonamenti in vetrina.
Adesso vuoi entrare come SDG e vedere, dentro «Servizi», il sito, il piano dei social e l'analisi. Per farlo l'utente di SDG deve avere un indirizzo email vero e una password.

**Cosa cambia per te.** Entri su MyCity come SDG, con un indirizzo diverso dal tuo da amministratore, e vedi la tua area venditore come la vede un cliente Premium. Il tuo accesso da amministratore resta com'è.

**Cosa devi fare tu.** Tre passi, cinque minuti.
1. L'indirizzo è deciso: sdg.agenzia@gmail.com. È libero su MyCity (controllato il 27/11 alle 20:28).
2. Il comando dei dettagli tecnici si lancia nell'editor SQL di Supabase. L'AD l'ha già lanciato alle 22:54.
3. Su MyCity apri «Accedi», scrivi sdg.agenzia@gmail.com, premi «Password dimenticata?» e scegli la password dal link che arriva in quella casella.

**Cosa non ho verificato.** Non ho provato l'accesso: da qui non posso scrivere sul database, ed è giusto così. Può darsi che al primo ingresso il sito ti chieda di accettare le condizioni del venditore: è normale.

Cosa cambia: SDG Agenzia smette di essere un negozio che non entra mai e diventa un negozio con cui entri tu, come cliente Premium di se stesso.
Se va bene: entri, apri Servizi e guardi Sito web, Gestione social e Analisi del business; quello che non ti torna lo scrivi all'AD.

- **Colore:** 🔴. È una scrittura a mano sul database vero. Tocca l'accesso di un utente.
- **Reparto:** ad
- **Dettagli tecnici:** utente `11111111-1111-1111-1111-5d9000000001` creato dalla migrazione 707 (`sdg.servizi@mycity-system.local`, `encrypted_password` vuota, `banned_until` = +100 anni). Comando:
  ```sql
  begin;
  update auth.users
     set email = 'sdg.agenzia@gmail.com', banned_until = null, updated_at = now()
   where id = '11111111-1111-1111-1111-5d9000000001'
     and email = 'sdg.servizi@mycity-system.local';
  update auth.identities
     set identity_data = identity_data || jsonb_build_object('email', 'sdg.agenzia@gmail.com'), updated_at = now()
   where user_id = '11111111-1111-1111-1111-5d9000000001' and provider = 'email';
  commit;
  select email, banned_until from auth.users where id = '11111111-1111-1111-1111-5d9000000001';
  ```
  L'ultima riga deve mostrare `sdg.agenzia@gmail.com` e `banned_until` vuoto. `email_confirmed_at` non si tocca: è già
  pieno dal 24/11, così non parte l'email di benvenuto (trigger `trg_email_confermata_accoda_benvenuto`, che scatta solo
  da vuoto a pieno). La condizione sull'email vecchia impedisce di rilanciarlo per sbaglio su un utente già cambiato.
  Il comando va nel progetto «Mycity», codice `clmpyfvpvfjgeviworth`.
  Per tornare indietro, si blocca di nuovo l'utente:
  ```sql
  update auth.users set banned_until = now() + interval '100 years' where id = '11111111-1111-1111-1111-5d9000000001';
  ```
  Le pagine col lavoro consegnato arrivano con la richiesta di unione di mycity, ramo `ccr-3e25a9cc-8rdzdt`. Finché non è unita, entrando vedi ancora i preventivi.

---

### ✅ #264 — Unisci la correzione che impedisce di crearsi una scheda da amministratore, poi applicala al database · ⏳ accodata 2026-11-25 16:19 · @security · fatta 2026-11-25 18:06

**Stato:** ✅ FATTO 2026-11-25 18:06. Nicola ha unito la correzione dentro la PR unica del sito e ha scritto «fai tu le migrazioni 861 e 862». L'AD ha applicato la 862 insieme alla 861 col pulsante «Migrazioni a mano», alle 18:06. Le due prove qui sotto, rilanciate in sola lettura alle 18:12, danno 0 e false.

**In parole semplici.** Ogni utente ha nel database una scheda che dice se è cliente, negozio, fattorino o amministratore. Chi aveva un account senza scheda poteva crearsela dal browser e scriverci «amministratore, approvato». La correzione toglie quella possibilità: la scheda la crea solo la registrazione, o il server.
Per esempio: un cliente la cui scheda viene cancellata per sbaglio, prima poteva rientrare e diventare amministratore; adesso il database gli dice «non hai il permesso».

**Cosa cambia per te.** Oggi nessuno poteva usare la porta: in produzione 0 utenti senza scheda su 12. La correzione la chiude prima che serva.

**Cosa devi fare.**
- Guardare la richiesta di unione del sito e unirla, se ti va bene.
- Poi applicare la migrazione 862 con il pulsante «Migrazioni a mano» (oppure dire all'AD «fai tu la migrazione 862»).

**Cosa non ho verificato.** In produzione non l'ho applicata. L'ho provata su un database ricostruito qui con tutte le migrazioni; due collaudatori diversi da me dicono che regge.

**Cosa cambia:** nessun utente collegato può più crearsi da solo una scheda da amministratore approvato, nemmeno se la sua scheda sparisce.
**Se va bene:** dopo la migrazione, l'AD ricontrolla in sola lettura che in produzione non ci siano più né la regola né il permesso di inserire.

- **Colore:** 🔴 (migrazione sul database di produzione)
- **Reparto:** security
- **Dettagli tecnici:** https://github.com/NicolaeRotaru/mycity/pull/328, ramo `claude/il-profilo-lo-crea-solo-la-registrazione`. Migrazione `migrations/862_il_profilo_lo_crea_solo_la_registrazione.sql`: `DROP POLICY "Profile is created on signup"` + `REVOKE INSERT ON public.profiles FROM anon, authenticated`. Prova `tests/sql/rls/il-profilo-lo-crea-solo-la-registrazione.test.sql` (senza 862: 4 rossi su 8; con 862: 8 verdi). Controllo in produzione del 25/11 16:10: `profiles` e `handle_new_user()` di `postgres`, INSERT diretto del proprietario, `service_role` con INSERT: la registrazione non si ferma.
- **Verifica dopo, prima prova:** `select count(*) from pg_policies where schemaname='public' and tablename='profiles' and cmd='INSERT'` deve dare 0.
- **Verifica dopo, seconda prova:** `has_table_privilege('authenticated','public.profiles','INSERT')` deve dare false.

---

### ✅ #263 — Genera la chiave della routine «Chiedi all'AD» e scegli il modello · ⏳ accodata 2026-11-25 13:35 · @builder-automazioni · fatta 2026-11-25 17:11

**Stato:** ✅ FATTO 2026-11-25 17:11

**In parole semplici.** Questa card serviva a far lavorare l'AD per n8n col piano Max, senza pagare l'API di Claude. Servivano due cose da Nicola: la chiave della routine e la scelta del modello. Sono fatte tutte e due.
Esempio vero: oggi alle 17:10 il flusso dei testi ha chiesto all'AD la didascalia di un post di prova per El Tropico Latino. La risposta è tornata a n8n in 17 secondi.

**Cosa cambia per te.** I testi dei post, il controllo prima di pubblicare e la scelta delle foto passano dall'AD. Non si spende niente a consumo: si usa la quota del piano Max.

**Cosa devi fare tu.** Niente su questa card. La chiave è in n8n dalle 13:58. Il pezzo di n8n è acceso dalle 14:08. Il modello è Sonnet dalle 17:07.

**Cosa non ho verificato.** Quanta quota consuma in un giorno normale: finora ho misurato poche corse.

Cosa cambia: i lavori di n8n con l'IA usano il piano Max invece dell'API a pagamento.
Se va bene: si guarda la quota dopo una settimana di lavoro vero.

---

### ✅ #257 — Fai entrare nel sito le 6 riparazioni di R27, bloccate da un falso allarme · ⏳ accodata 2026-11-16 02:00 · fatta 2026-11-16 08:50

**Stato:** ↪️ ASSORBITA 2026-11-16 08:50 nella carta 258, domanda 1. Il collaudo di R27 ha cambiato i numeri: delle sue riparazioni ne reggono 3, e solo 2 sono chiusure nuove.

**In parole semplici.** Prima che il lavoro di un riparatore entri nel sito, un programma lo controlla: si chiama guardia. Uno dei suoi controlli guarda i messaggi dei salvataggi. Se un messaggio nomina una voce che non è di quel riparatore, la guardia diventa rossa e il lavoro non entra.
Esempio vero: R27 ha riparato 6 voci e ne ha portate a metà 4. Il suo revisore dice che reggono, anche quelle sui soldi. Ma in due salvataggi R27 ha citato il codice che la stessa voce aveva nell'onda 2. La guardia non lo riconosce, diventa rossa, e il lavoro resta fuori.

**Cosa cambia per te.** Oggi quel controllo non ammette eccezioni. Altri controlli della guardia, invece, accettano un'eccezione firmata da te su un salvataggio preciso. La modifica fa lo stesso qui: il controllo resta acceso, e su quei due salvataggi vale la tua firma, scritta e visibile.

**Cosa devi fare tu.** Rispondi all'AD della chat 5 con una lettera:
- a: sì alla modifica piccola della guardia e alla tua eccezione sui due salvataggi di R27. Lo consiglio. Costa circa 6 $ per costruirla e 5 $ per il collaudo, dentro i 215 $ del pezzo.
- b: R27 riscrive i due messaggi e risalva il ramo da capo. Costa poco, ma cambia i salvataggi che il collaudatore K13 sta giudicando proprio adesso: il suo giudizio andrebbe rifatto.
- c: R27 resta fuori da questo pezzo e va nel resto dell'onda dopo giovedì.

**Cosa non ho verificato.** Il falso allarme me l'ha descritto la regista. Io ho letto la riga della guardia che lo fa scattare, ma non ho visto i due messaggi di R27.

Cosa cambia: con la «a», le 6 riparazioni di R27 possono entrare nel sito in questo pezzo, invece di aspettare dopo giovedì.
Se va bene: una sessione corta costruisce la modifica, una collaudatrice prova a romperla, tu la unisci, e la regista scrive la tua eccezione nel piano prima di unire R27.

Dettagli: il controllo è alla riga 1187 di `cervello/riparazione-sessioni.mjs`. La modifica lo fa passare da `ctx.deroga(...)`. Poi aggiunge la regola alla lista `REGOLE_PER_COMMIT`, alla riga 858. È lo stesso schema di `id_nel_commit`, righe 1181-1185. Lo stato della regia è in `consegne/riparazioni/2026-11-12-sito-tutto/REGIA-ONDA-3.md`, blocco «Stato al passaggio (16/11 alle 01:55)».

---

### ✅ #256 — Scegli quanta onda 3 del sito partire prima di giovedì · ⏳ accodata 2026-11-15 11:35 · fatta 2026-11-15 23:35

**Stato:** ✅ RISPOSTA 2026-11-15 23:35: «1 = 12%, 2 fatto, 3a, 4a, 5a». Parte il primo pezzo. Ultracode resta spento su tutti i riparatori. La regola del collaudo va nel piano. Il freno però alle 23:37 non c'era in nessuno dei due depositi: l'AD l'ha chiesto di nuovo.

**In parole semplici.** Hai detto «Parti con l'ondata 3». L'onda intera conta 261 voci da riparare e, coi costi veri dell'onda 2, vale circa 2.030 $. Fino a giovedì 19/11 alle 10:00 restano circa 215 $ su 350 $, il tetto firmato stamattina. Quindi propongo un primo pezzo misurato.

**Cosa cambia per te.** Esempio: tre riparatori da 22 voci l'uno e un collaudo delle riparazioni mai giudicate, circa 195 $ in tutto, cioè circa il 6% della settimana. Si chiudono circa 30-45 difetti entro giovedì, e le altre circa 195 voci partono dopo le 10:00 di giovedì col limite nuovo.

**Cosa devi fare tu.** Rispondi all'AD della chat «Ondata 3» con cinque risposte, per esempio «1 = 12%, 2 fatto, 3a, 4a, 5a»:
- 1: la percentuale del limite settimanale che vedi nell'app;
- 2: il freno sugli agenti incollato in due posti, nelle impostazioni della macchina e in quelle del sito;
- 3, ultracode sui due riparatori che hanno un grave. a: spento, lo consiglio. b: acceso.
- 4, quanta onda. a: il primo pezzo fino a giovedì, lo consiglio. b: solo il collaudo delle riparate. c: l'onda intera, alzando il tetto.
- 5, la regola del collaudo senza campione. a: scritta nel piano, così la leggono tutti e tre i programmi, lo consiglio. b: la regola resta in un programma solo, e il manuale lo dice.

**Cosa non ho verificato.** Il margine di 215 $ somma le spese dette dalle sessioni, non quello che vedi nell'app. La divisione l'ho provata solo su una copia. Il freno non l'ho provato su una sessione vera: quasi certamente non vede le sessioni aperte con ultracode.

Cosa cambia: entro giovedì si chiudono circa 30-45 difetti del sito, con una spesa che ha un tetto per ogni sessione.
Se va bene: giovedì dopo le 10:00 parte il resto dell'onda 3, col preventivo fatto sui costi misurati in questo pezzo.

Dettagli: `consegne/riparazioni/2026-11-12-sito-tutto/FERMATA-1-ONDA-3.md` (richiesta di unione ad-mycity#968).

---

### ✅ #253 — Firma l'eccezione per il pulsante di emergenza del fattorino · ⏳ accodata 2026-11-14 17:16 · fatta 2026-11-15 00:32

**Numero cambiato il 15/11:** fino a stamattina era la #245. La tua risposta «245 sì», del 15/11 alle 00:32, vale per questa carta. Il numero 245 è rimasto alla carta dell'AD nata alle 06:23: le due carte erano nate su due rami diversi con lo stesso numero, e unendo i rami il numero sarebbe valso due carte.

**Stato:** ✅ FATTO 2026-11-15 00:32. Hai scritto «245 sì»: l'eccezione è firmata. La riparazione rientra con le voci gravi.

**In parole semplici.** Il pulsante di emergenza del fattorino promette «stiamo chiamando il 112», poi apre solo il tastierino. La riparazione è pronta e provata. È stata tolta solo perché una prova comune a tutti controlla ancora la frase sbagliata.

**Cosa cambia per te.** Esempio: un fattorino in difficoltà oggi legge che il 112 è chiamato, e non è vero. Con l'eccezione, il testo dice la verità, e una delle 20 voci gravi dell'onda 2 si può chiudere.

**Cosa devi fare tu.** Scrivi alla regista «sì all'eccezione del pulsante di emergenza».

**Cosa non ho verificato.** La riparazione non l'ho riprovata io oggi: si riprova nel controllo dopo la riunione dei rami.

Cosa cambia: la prova comune si aggiorna alla frase giusta e la riparazione rientra.
Se va bene: la voce entra nel giro allargato o nel controllo, e si chiude se regge.

---

### ✅ #252 — Scegli quanto fare del giro allargato dell'onda 2, perché intero sfora il tetto · ⏳ accodata 2026-11-14 17:16 · fatta 2026-11-15 00:58

**Numero cambiato il 15/11:** fino a stamattina era la #244. La tua risposta «244 a», del 15/11 alle 00:32, vale per questa carta. Il perché del cambio è scritto nella carta 253.

**Stato:** ✅ FATTO 2026-11-15 00:58. Hai scelto la «a». Il preventivo è la carta 248.

**In parole semplici.** Il giro allargato riprende 84 voci rimaste a metà o ferme per il file di un'altra sessione. Al ritmo vero dell'onda 2, circa 5,66 $ a voce, costerebbe circa 475 $. Prima di arrivare al tetto di 1.650 $ ne restano circa 185.

**Cosa cambia per te.** Fra le 84 ci sono 6 voci gravi, fra cui il bonifico del lunedì e il pulsante di emergenza del fattorino. Esempio: fare solo quelle 6 costa una frazione del totale e tocca i difetti che pesano di più.

**Cosa devi fare tu.** Scrivi alla regista una lettera. «a»: solo le 6 gravi, con un preventivo vero prima di partire (la regista consiglia questa). «b»: tutte le 84, alzando il tetto. «c»: niente adesso, tutto all'onda 3.

**Cosa non ho verificato.** I 475 $ sono una stima sul costo medio per voce dell'onda 2, non un preventivo voce per voce. Il resoconto intero dell'onda 2 sta in `consegne/riparazioni/2026-11-12-sito-tutto/RESOCONTO-ONDA-2.md`.

Cosa cambia: con la «a» le gravi possono chiudersi in questa onda; con la «c» aspettano l'onda 3.
Se va bene: la regista prepara il preventivo delle 6 gravi e te lo porta prima di aprire le sessioni.

---

### ✅ #247 — Fai finire il controllo dei 90 file di codice che nessuno ha guardato · ⏳ accodata 2026-11-14 17:16 · fatta 2026-11-15 01:34

**Stato:** ✅ FATTO 2026-11-15 01:34. Il controllore ha guardato i 90 file e le modifiche nuove: nessuna voce rossa, nessun file rimasto senza controllo, 12,78 $.

**In parole semplici.** Il controllore finale dell'onda 2 si è fermato al suo tetto. Ha guardato 80 file di codice su 170: gli altri 90 non li ha visti nessuno.

**Cosa cambia per te.** Fra i 90 ci sono proprio i file del pulsante di emergenza e della pagina «non trovata», due voci aperte. Un errore lì entrerebbe nel sito senza che nessuno l'abbia visto.

**Cosa devi fare tu.** Scrivi alla regista «sì, controlla i 90 file» (tetto 20 $), oppure «dopo»: li guarda il controllore di fine campagna.

**Cosa non ho verificato.** I 20 $ sono una stima sul costo del primo controllore.

Cosa cambia: con il sì, ogni file dell'onda 2 avrà avuto almeno un controllo prima dell'unione.
Se va bene: una sessione nuova parte col tuo clic su «Create Session».

---

### ✅ #246 — Rispondi su cosa fare quando un reso respinto arriva dopo il bonifico del lunedì · ⏳ accodata 2026-11-14 17:16 · fatta 2026-11-15 00:32

**Stato:** ✅ FATTO 2026-11-15 00:32. Hai scelto la «a»: l'ordine fermo si segna come già pagato.

**In parole semplici.** Il lunedì il negozio riceve un bonifico. Se su un ordine si apre un reso dopo il bonifico, e poi il reso viene respinto, quell'ordine chiede di essere pagato una seconda volta.

**Cosa cambia per te.** Esempio: versi 36 €, su un ordine si apre un reso, segni 18 €. Il reso viene respinto: il lunedì dopo, quell'ordine chiede di nuovo 18 €. Sono soldi pagati due volte.

**Cosa devi fare tu.** Rispondi con «a» se l'ordine fermo va segnato come già pagato, e non si paga due volte (la regista consiglia questa). Oppure «b»: si lascia com'è e la voce resta a metà.

**Cosa non ho verificato.** Se sia già successo davvero: il database vero non lo guardo.

Cosa cambia: con la «a» il bonifico del lunedì non paga mai due volte lo stesso ordine.
Se va bene: la riparazione entra nel giro allargato delle voci gravi.

---

### ✅ #245 — Unisci la richiesta della macchina col piano per chiudere più difetti · ⏳ accodata 2026-11-15 06:23 · fatta 2026-12-04 12:55

**Stato:** ✅ FATTO 2026-12-04 12:55. Le due richieste ad-mycity#958 e #956 sono unite (15/11 alle 06:54 e alle 08:55): controllato su GitHub dall'AD il 4/12.

**In parole semplici.** La richiesta contiene il piano delle onde, le 5 lezioni e le regole nuove che hai firmato stamattina. Tocca solo testi, dati e due date di scadenza: nessun programma nuovo.

**Cosa cambia per te.** Esempio: dopo l'unione, ogni sessione nuova che parte dal ramo principale trova già le regole nuove. Il tetto di 6 agenti per riparatore e ultracode solo sui difetti gravi valgono anche per lei.

**Cosa devi fare tu.** Quando i controlli automatici sono verdi, unisci la richiesta ad-mycity#958 con «Create a merge commit». Non tocca il Pannello, quindi non pubblica niente.

**Cosa non ho verificato.** La richiesta della macchina #956 tocca le stesse due righe sulla scadenza del glossario dei numeri. Se entra prima quella, va tenuta la sua versione.

Cosa cambia: le regole firmate stamattina diventano quelle di tutte le sessioni, non solo di questa.
Se va bene: la regista della fase 1 e l'officina lavorano già con queste regole, senza leggerle da un ramo a parte.

---

### ✅ #239 — Scegli come trattare le prove comuni toccate nella prima onda · ⏳ accodata 2026-11-13 01:10 · fatta 2026-11-13 03:27

**In parole semplici.** Una regola del risolutore dice che una prova usata da più riparatori la cambia solo la regista. Nella prima onda 9 riparatori su 12 l'hanno toccata lo stesso: 57 prove comuni. Per questo il programma che chiude i difetti oggi dà 63 errori sulla campagna.

**Cosa cambia per te.** Esempio: finché non scegli, i 115 difetti riparati della prima onda non si possono segnare come chiusi nel registro.

**Cosa devi fare tu.** Rispondi con una lettera. «a»: la regola resta stretta, e per la sola prima onda firmi un'eccezione, perché quelle modifiche le hanno già guardate i collaudatori. «b»: la regola si allenta, se il numero di controlli dentro la prova non cala. «c»: diventa solo un avviso. Io consiglio «a»: niente codice nuovo, e dalla seconda onda vale la regola stretta.

**Cosa non ho verificato.** Non ho riletto io le 57 prove: il numero viene dalla regista.

Cosa cambia: i difetti chiusi della prima onda entrano nel registro, e la regola per le onde dopo resta decisa.
Se va bene: la regista lancia la chiusura dei difetti della prima onda dopo che hai unito le due richieste.

**Stato:** ✅ DECISO 2026-11-13 03:27. Hai scelto «a» dopo la spiegazione: la regola resta severa, e per la sola prima onda vale un'eccezione firmata. La mette in pratica la regista nuova, prima di chiudere i difetti della prima onda. Il programma oggi non ha un interruttore per onda su questa regola. La strada più corta è un'impostazione nel piano, come quella che c'è già per la verifica legata al commit: poche righe, con la loro prova. Messa in pratica il 13/11 alle 05:40 dalla regista dell'onda 2. Con «Allarga la a» copre anche i 6 errori che non erano prove comuni. La chiusura a vuoto della prima onda adesso è verde: 115 difetti si chiudono.

---

### ✅ #238 — Riprova le tre migrazioni del sito rimaste, ma non la 350 · ⏳ accodata 2026-11-12 23:55 · fatta 2026-11-13 03:17

**In parole semplici.** Le migrazioni cambiano il database vero del sito. Delle 15 nate nella prima onda del risolutore, 12 sono già applicate col tuo ok. Ne restano tre: la 361, la 363 e la 364. La conferma del database è scaduta due volte prima della tua risposta.

**Cosa cambia per te.** Esempio: la 361 crea la tabella dei codici sconto usati, che oggi non esiste. Senza, il sito usa ancora la strada vecchia.

**Cosa devi fare tu.** Scrivi «riprova» qui all'AD. Le tre migrazioni le riprova la regista nuova dell'onda 2, perché quella di prima si è fermata. Quando nella sua chat compare la conferma del database, ti dico io dove cliccare. La 350, quella del bonifico del lunedì, non va applicata: in un caso fa pagare due volte lo stesso ordine.

**Cosa non ho verificato.** Le tre migrazioni contengono comandi che cancellano: la conferma del database lo dice, e va letta.

Cosa cambia: sul database vero arrivano le ultime tre migrazioni della prima onda; la 350 resta fuori finché non è riparata.
Se va bene: la regista controlla le tabelle sul database e scrive l'esito nella richiesta del sito.

**Stato:** ✅ FATTO 2026-11-13 03:17. Su tuo «riprova 361, 363 e 364» delle 03:15, le ha applicate l'AD, una alla volta. Il controllo sul database dice che tutto è al suo posto: la tabella dei codici usati, la colonna dell'obbligo degli allergeni (vera solo su «alimentari»), la guardia sulle categorie, il tipo «domanda» nelle segnalazioni e le tre regole sulle domande. La 350 resta fuori.

---

### ✅ #237 — Di' alla regista se parte la seconda onda del risolutore · ⏳ accodata 2026-11-12 23:55 · fatta 2026-11-13 05:15

**In parole semplici.** La prima onda ha lavorato 300 difetti del sito e ne ha chiusi davvero 115, per circa 610 $ di consumo. La seconda onda parte solo col tuo «via la seconda». Ora i riparatori lavorano a lotti piccoli, e la stima scende a circa 435 $ per onda.

**Cosa cambia per te.** Esempio: dentro ci sono anche i 25 difetti di R05, il riparatore che non è mai partito.

**Cosa devi fare tu.** Il via lo dai tu, in una sessione nuova che non c'entra con le chat dell'AD (tua scelta del 13/11 alle 03:36). I passi sono tre. Primo, fatto: hai unito la richiesta del sito mycity#288 alle 04:33, con «Create a merge commit». La migrazione del bonifico l'AD l'aveva tolta prima (tua scelta «a»). Secondo: apri una sessione nuova sul deposito ad-mycity, ramo `main`, e accendi ultracode dall'app. Terzo: incolla il testo che trovi in `consegne/riparazioni/2026-11-12-sito-tutto/AVVIO-ONDA-2.md`.

**Cosa non ho verificato.** Il risparmio dei lotti piccoli è una stima: lo misuriamo alla fine della seconda onda.

Cosa cambia: si lavora il prossimo blocco di difetti del sito, a lotti piccoli e con un controllore alla fine.
Se va bene: alla fine della seconda onda la regista ti porta i numeri veri e il costo misurato.

**Stato:** ✅ FATTO 2026-11-13 05:15. Hai dato il via nella sessione «Ondata 2», con «parti con l'ondata 2». La regista ha diviso l'onda: 12 riparatori per 259 difetti. Alle 05:49 hai passato la sessione in modalità Auto, e i riparatori partono da lì.

---

### ✅ #236 — Scegli se togliere alla macchina il permesso di usare il database vero senza chiedere · ⏳ accodata 2026-11-12 23:55 · fatta 2026-11-13 03:24

**In parole semplici.** Nel foglio dei permessi della macchina c'è una riga che lascia usare lo strumento del database vero senza chiedere. Nella prima onda un aiutante l'ha usato per leggere il database di produzione.

**Cosa cambia per te.** Collaudatori e controllori lavorano nella copia della macchina. Il divieto che dovevano mettersi da soli all'inizio **non si può mettere**: lo stesso foglio dei permessi vieta di scrivere il file del divieto. Lo ha provato la radiografia della notte del 12/11, con Claude Code vero. Quindi oggi il buco della prima onda è ancora aperto. Le strade sono due (aggiornato 2026-11-13 01:00 dalla regista della riparazione):
1. **Togliere la riga dal foglio dei permessi della macchina.** Si fa con una riga sola, e chiude il buco per tutti. Il prezzo: anche le sessioni dell'AD chiedono prima di leggere il database da lì; i numeri si leggono già prima dal canale ufficiale.
2. **Un freno automatico.** Blocca gli strumenti del database vero, della messa online e di Stripe solo quando nella copia c'è un file segnale. Collaudatori e controllori lo mettono come primo passo, e la regista controlla che il blocco scatti. Le sessioni dell'AD restano come sono. Il prezzo: è un pezzo nuovo da costruire e collaudare.
La regista consiglia la 1. Finché non scegli vale un controllo dopo. A ogni giro la regista guarda se quelle sessioni hanno chiamato quegli strumenti, e alla prima chiamata le ferma. Vede la chiamata quando è già partita.

> **Aggiornamento dell'AD, 13/11 alle 03:18.** Hai risposto «ok 236» alle 03:15. La riga però non la posso togliere io: la macchina non può scrivere il proprio foglio dei permessi, e il blocco è scattato due volte. Resta un passo a mano su GitHub, di un minuto. Apri `.claude/settings.json` sul ramo `main` e premi la matita. Cancella la riga `"mcp__Supabase__execute_sql",` (riga 62) e salva con «Commit changes».

**Cosa devi fare tu.** Rispondi «ok 236» per la strada 1, «freno 236» per la strada 2, oppure «no 236» per lasciare solo il controllo dopo.

**Cosa non ho verificato.** Non ho contato quante volte le sessioni dell'AD usano quello strumento per leggere i numeri.

Cosa cambia: collaudatori e controllori non possono più leggere il database vero senza chiedere. Con la strada 1 il divieto vale per tutte le sessioni della macchina, con la 2 solo per chi ha messo il segnale.
Se va bene: il buco della prima onda è chiuso prima della seconda, e il controllo dopo non serve più.

**Stato:** ✅ FATTO 2026-11-13 03:24. Hai tolto tu la riga dal foglio dei permessi, direttamente su `main` (commit 3a5778e). L'AD ha controllato: su `main` lo strumento del database vero non è più fra quelli che si usano senza chiedere.

---

### ✅ #235 — Unisci le due richieste del risolutore quando ti va · ⏳ accodata 2026-11-12 23:55 · fatta 2026-12-04 12:55

**Stato:** ✅ FATTO 2026-12-04 12:55. Le due richieste sono unite: ad-mycity#944 il 13/11 alle 02:55 e mycity#288 il 13/11 alle 04:33. Controllato su GitHub dall'AD il 4/12.

**In parole semplici.** Il lavoro di oggi sta in due richieste di unione. Quella della macchina porta il risolutore migliorato e la radiografia in sessioni. Quella del sito porta le riparazioni della prima onda.

**Cosa cambia per te.** Esempio: unita la richiesta del sito, l'allarme d'emergenza dei fattorini arriva agli amministratori una sola volta.

**Cosa devi fare tu.** Unisci le due richieste quando vuoi. La pubblicazione del sito resta un passo a parte.

> **Aggiornamento dell'AD, 13/11 alle 02:58.** Quella della macchina, ad-mycity#944, l'hai unita tu alle 02:55, con i due controlli verdi. Resta solo quella del sito. Quella del sito, mycity#288, resta in bozza: la skill `riparazione` la fa uscire di bozza solo dopo il controllore finale della campagna. Inoltre il controllore dell'onda 1 ha trovato 14 voci rosse, e mancano tre migrazioni.

**Cosa non ho verificato.** La richiesta del sito resta in bozza fino al controllore finale della campagna.

Cosa cambia: le regole nuove del risolutore e le riparazioni della prima onda entrano nei rami principali.
Se va bene: chi ripara dopo lavora sul codice già unito, senza ricucire niente a mano.

---

### ✅ #244 — Scegli cosa fare col controllo della macchina bocciato due volte · ⏳ accodata 2026-11-15 06:23

**✅ Fatto il 15/11 alle 07:24.** Nicola ha scritto «ok 244 b». Il taglio della #956 lo fa una sessione corta aperta dall'AD.

**In parole semplici.** Stanotte la regista dell'onda 2 ha costruito due controlli per la macchina. Uno, quello del glossario dei numeri, ha retto al secondo collaudo. L'altro, il sorvegliante che distingue i programmi morti dai freni staccati, è stato bocciato due volte. Ha ancora un difetto grave: dei programmi morti nelle sottocartelle danno allarmi gravi falsi.

**Cosa cambia per te.** Esempio: finché non scegli, la richiesta della macchina #956 non si può unire. E con lei resta fuori anche il controllo del glossario, che invece funziona.

**Cosa devi fare tu.** Al terzo rosso la scelta è tua. «a» semplifica: si tiene solo la parte che regge e si toglie quella delle sottocartelle. «b» restringi: il sorvegliante esce dalla #956, e il glossario entra da solo. «c» un terzo giro. La correzione interrotta è già scritta, ma non è collaudata.

**Cosa non ho verificato.** Quanto costa la «c»: il secondo giro si è fermato a metà per il tetto dell'onda 2.

Cosa cambia: con la «b» il controllo del glossario entra subito, e il sorvegliante torna nel cantiere.
Se va bene: la regista della fase 1 o l'AD preparano la versione scelta, e la #956 diventa unibile.

---

### ✅ #231 — Decidi se fare un quarto giro per i difetti rimasti senza verifica · ⏳ accodata 2026-11-06 19:17

> ✅ FATTO 2026-11-07 00:34 — Il quarto giro ha rifatto gli 8 difetti, e sono veri tutti e 8. Entrano nel registro come una falla riservata grave (R310) e 7 minori. Le voci aperte passano da 688 a 696.

**In parole semplici.** Nella radiografia ogni difetto va rifatto da un verificatore che non l'ha trovato. Per due gruppi non è stato possibile. Il prompt vieta un quarto giro senza di te.

**Cosa cambia per te.** Esempio: un difetto trovato alla fine dice che un negozio con Stripe a metà legge «pagamenti pronti». Il server però non gli manda i soldi. Oggi non è nel registro, perché nessuno l'ha rifatto.

**Cosa devi fare tu.** Scegliere una di tre strade. Un quarto giro piccolo per gli 8 difetti in chiaro. Una sessione nuova per le falle riservate. Oppure niente, e restano scritti come «non verificati».

**Cosa non ho verificato.** Proprio questi difetti: per questo esiste la carta.

Cosa cambia: col quarto giro, 8 difetti in chiaro entrano nel registro o vengono scartati; con la sessione nuova, le falle riservate hanno una seconda verifica.
Se va bene: lancio i verificatori, al massimo 4 agenti per il quarto giro, e aggiorno registro e referto.

**I due gruppi.**
- Il terzo giro ha lasciato 8 difetti senza verificatore: 2 gravi e 6 minori. Uno dei gravi tocca la privacy dei clienti, e lo descrivo solo in chat. Ci sono anche 2 sospetti di sicurezza, solo contati.
- Le 16 falle riservate nuove e i 37 ricontrolli delle vecchie. Il filtro di sicurezza del modello ha fermato l'agente che doveva passarle ai verificatori.

Fonti: `consegne/audit/2026-11-06-radiografia.md` e il diario della radiografia.

---

### ✅ #229 — Revoca i token vecchi su GitHub, poi lancia la radiografia in 12 sessioni · ⏳ accodata 2026-11-06 02:30

> ✅ FATTO 2026-11-07 00:37 — Il token pubblicato l'11/7 non c'è più. Resta solo quello del Pannello, nato il 23/7. Fra i token classic non c'è niente. La protezione dei salvataggi è accesa sull'account di Nicola.

> **Aggiornamento del 06/11 alle 19:17.** La radiografia in 12 sessioni è finita: referto `consegne/audit/2026-11-06-radiografia.md`, carte #230, #231 e #232.

> **Aggiornamento del 06/11 alle 09:51.** La seconda metà della carta è partita. Col tuo «via la prima ondata» ho aperto 5 sessioni su 12: il ricontrollo dei difetti aperti, la carta, il viaggio del cliente, l'aspetto e il sito dal vivo. Aspettano la tua approvazione dei piani. Resta aperta la prima metà: revocare i token vecchi su GitHub (carta #7). La radiografia è nella bozza NicolaeRotaru/ad-mycity#936.

**In parole semplici.** La radiografia del sito in 12 sessioni è pronta: un prompt controllato tre volte e quattro parti corte da incollare, una per fase. Prima però c'è una cosa urgente: un token GitHub è rimasto scritto nella storia pubblica della memoria, l'11/7.

**Cosa cambia per te.** Esempio: se quel token è ancora valido e può scrivere, uno sconosciuto può cambiare il codice del sito. La pagina della cassa potrebbe arrivare sul sito vero col rilascio automatico. Revocarlo costa dieci minuti.

**Cosa devi fare tu.**
- Fai la carta #7, aperta dal 17/7 e mai chiusa: revocare i token vecchi. Oggi c'è un motivo in più, perché uno di quei token sta anche nella storia pubblica. Dopo, accendi «Secret scanning» nei due repository.
- Leggere i dodici controlli prima dell'apertura: quasi tutti tuoi, quasi tutti sotto la mezz'ora.
- Quando vuoi lanciare la radiografia: scegli D0, D7, D8 e D10 nella parte 1, e incollala in una sessione nuova nell'ambiente «mycity».

**Cosa non ho verificato.** Se quel token è ancora valido: per saperlo bisognerebbe usarlo, e non l'ho fatto. Il prompt non l'ha ancora eseguito nessuno.

Cosa cambia: chiudi l'accesso al codice del sito rimasto nella storia pubblica, e hai pronto il lancio della radiografia più completa fatta finora, con la palestra dentro.
Se va bene: incolli la parte 1, la sessione prepara il lavoro e si ferma a mostrarti il collaudo dei controlli.

Il token: commit `1f0c01267` e `bfd749929` dell'11/7, tolto dai file con `f54dd5068` il 16/7. I controlli: `consegne/ad/2026-11-06-controlli-prima-dell-apertura.md`. Le parti: `consegne/audit/PROMPT-radiografia-12-sessioni-PARTI.md`. Il prompt: `consegne/audit/PROMPT-radiografia-12-sessioni.md`. Richiesta: NicolaeRotaru/ad-mycity#935.

---

<!-- metodo-snello-ondate -->

### ✅ #223 — Firma il metodo snello delle ondate del sito · ⏳ accodata 2026-10-30 19:56 · aggiornata 2026-10-30 20:27

> ✅ FATTO 2026-10-30 22:46 — hai unito la #904: il motore snello è online, e i giri 21-24 l'hanno usato.

> ✏️ **2026-10-30 20:27 — Hai unito la #903 alle 20:12 e hai detto «vai».** Il motore snello è nella richiesta di unione di stasera. Quando la unisci, questa carta è fatta. L'agente leggero per le squadre non nasce: il perché è nel referto `consegne/audit/2026-10-30-motore-snello.md`.

**In parole semplici.** Un'ondata del sito costa soprattutto in controlli. Quella del 28/10 ha acceso 54 subagenti e riletto 118 milioni di token, e 27 subagenti su 36 controllavano. Le otto regole spostano il primo controllo su una prova automatica, fanno un solo collaudo per ondata e fermano una funzione dopo due ondate.

**Cosa cambia per te.** Stima: un'ondata da circa 12 subagenti, fra un quinto e un ottavo del costo di oggi. Le scelte che toccano a te arrivano prima del codice.

**Cosa devi fare tu.** Unire la richiesta #903 della memoria, se le regole ti vanno bene. Poi scrivere «vai» per il motore snello, che costa circa un decimo di un'ondata di oggi. Se puoi, spegni «ultracode» nella sessione.

**Cosa non ho verificato.** La stima non è misurata: la misuro sulla prima ondata snella, la cassa che legge gli orari del negozio. Il costo delle ondate dalla 13 alla 20 non c'è più.

Cosa cambia: le ondate del sito seguono otto regole nuove, e le 11 ondate dei gravi scendono da circa 1,3 miliardi a 165-275 milioni di token riletti (stima).
Se va bene: costruisco il motore snello e lo provo sulla cassa che legge gli orari di Pane Quotidiano.

Referto: `consegne/audit/2026-10-30-metodo-snello.md` · richiesta: https://github.com/NicolaeRotaru/ad-mycity/pull/903

---

### ✅ #7 — Ruota i token GitHub trovati in chiaro nel config git del VPS · ⏳ accodata 2026-07-17 03:30

> ✅ FATTO 2026-11-07 00:37 — Chiusa con la carta #229: i token vecchi non ci sono più.

> **Aggiornamento del 6/11 alle 02:35.** Questa carta è ancora aperta, e ora è più urgente. Uno dei token è scritto anche nella storia pubblica del repository della macchina, dall'11/7. Vedi la #229.

**Cosa fare:** vai su GitHub → Settings → Developer settings → Personal access tokens → revoca i PAT attuali e crea uno nuovo se necessario.

L'AD ha trovato due PAT in chiaro nel file di configurazione git locale del VPS durante il fix dell'email. Non li ha scritti nella risposta, ma sono visibili a chiunque abbia accesso shell al server.

**Cosa cambia:** i vecchi token non potranno essere usati da terzi anche se il VPS fosse compromesso.
**Se va bene:** sicurezza ripristinata; se il PAT è lo stesso usato nei remote git, aggiornare il remote URL con il nuovo token.

- **Colore:** 🔴 (azione su account GitHub reale — Nicola)
- **Reparto:** security / devops-sre

<!-- fix-git-email -->

---

### ✅ #318 — Fai costruire il link per ogni portatore e la pagina d'ingresso per i negozi · ⏳ accodata 2026-12-04 14:53 · @product-manager · fatta 2026-12-04 22:12

**Stato:** ✅ FATTO 2026-12-04 22:12. La richiesta del sito mycity#419 è unita, e la migrazione 999zp è in produzione dalle 22:02 (ricontrollata: colonna, controllo sul formato e registro). Resta solo il tuo elenco dei portatori veri, prima di mandare i link.

**Stato 2026-12-04 16:35:** costruito in un ramo e collaudato due volte. È la richiesta mycity#419, da unire, con la migrazione 999zp da applicare prima di mandare i link. Corregge anche il negozio che restava nascosto dopo l'approvazione.

**In parole semplici.** Oggi un negozio può iscriversi da solo dalla pagina «Vendi», ma nessuno sa chi gliel'ha consigliato. E la pagina chiede l'account prima di spiegare. Servono due cose piccole.
La prima è un link per ogni portatore. Per esempio, chi entra dal link di Vita in Centro si porta dietro quel nome.
La seconda è una pagina di tre righe per il negoziante: entri gratis, la pagina la facciamo noi, paghi il 10% solo su quello che vendi tramite MyCity. Sotto c'è un modulo con nome, telefono e cosa vendi. Poi parte da sola l'analisi che oggi fanno gli agenti, e il titolare riceve la sua pagina da confermare.

**Cosa cambia per te.** Ogni lunedì sai quanti negozi ha portato ogni portatore. Il premio va a chi l'ha meritato. E nessuno deve andare in negozio per iscrivere qualcuno.

**Cosa devi fare tu.** Scrivere «ok 318». La squadra lo fa in un ramo del sito, con le prove, e ti apre la richiesta da unire.

**Cosa non ho verificato.** Quanti passi servono oggi per iscriversi dal telefono dall'inizio alla fine: non l'ho provato.

Cosa cambia: chi porta un negozio ha il suo link, e il negozio si iscrive da solo, senza visita.
Se va bene: la squadra parte dalla pagina «Vendi» e dalle pagine degli agenti di oggi. Consegna una richiesta da unire, con la prova che il nome del portatore resta attaccato al negozio. Va unita prima del 7 gennaio, quando le associazioni scrivono ai soci.

Dettagli: sezione 9 di `consegne/strategia/2026-12-04-negozi-tramite-altri/STRATEGIA.md`; codice di partenza `app/sell/page.tsx`, `app/agente/`, `preventivi_con_codice.agente_email`. Il `?ref=` dei clienti resta spento (`INVITI_E_PUNTI_ACCESI`).

---

### ❌ #295 — Fai controllare a un esperto il rischio di concorso a premi · ⏳ accodata 2026-12-03 23:20, superata 2026-12-04 00:24 · @legale-privacy

**Stato:** 🗄️ SUPERATA 2026-12-04 00:24. Era per il via del 7 dicembre. La campagna ora parla solo ai titolari (Nicola, 2026-12-04 00:10): niente più nomine dei cittadini e niente video regalati alle botteghe scelte, quindi il dubbio sul concorso a premi non c'è più. La card resta qui come storia.

**In parole semplici.** Nella campagna di MyCity le persone scrivono il nome di una bottega, e noi ne scegliamo fino a tre a settimana per dedicare loro un video. Chi scrive non riceve niente e non compra niente. Per questo, secondo me, non è un concorso a premi.
C'è però un dubbio. La legge sui concorsi (DPR 430/2001) vale anche per i premi dati ai negozianti. Un video regalato a una bottega scelta perché la nominano in tanti potrebbe essere letto così.

**Cosa cambia per te.** Se un esperto conferma, la campagna parte com'è lunedì 7 dicembre. Se ha dubbi, la soluzione è semplice. Chiamiamo il video «un racconto che dedichiamo alla bottega», non «un regalo». E scegliamo le botteghe con un criterio nostro, non contando i voti. Cambiano poche righe.

**Cosa devi fare tu.** Far leggere il carosello delle regole dell'8 dicembre e il documento della campagna a un consulente, o al commercialista, entro sabato 5 dicembre. Poi dirmi la risposta.

**Cosa non ho verificato.** Questo non è un parere legale: è la mia lettura delle regole.

Cosa cambia: la campagna parte senza il rischio di essere scambiata per un concorso a premi non dichiarato.
Se va bene: segno il parere in memoria e lascio i testi come sono, oppure li cambio come dice l'esperto.

Dettagli: le regole sono nel pezzo `mc-2026-12-08-campagna`. Le stesse sono in `mc-2027-01-08-feed`. Il resto è nella sezione «Privacy e regole» di `CAMPAGNA.md`.

---

### ✅ #291 — Scegli come continuare la ricerca dei difetti del sito dopo l'onda 3 · ⏳ accodata 2026-12-03 18:16 · @ad · fatta 2026-12-04 22:12

**Stato:** ✅ FATTO 2026-12-04 22:12. Nicola ha scelto la strada B il 2026-12-03 alle 18:20 (bacheca delle sessioni); la ricerca si è chiusa alle 22:50.

**In parole semplici.** L'onda 3 della ricerca dei difetti è finita alle 18:05 con 17 gravi nuovi. Ha speso circa 210 $ su 225. Per restare sotto il tetto ho fermato due sessioni a metà, e 13 lotti di ricerca sono rimasti da fare.

**Cosa cambia per te.** L'onda 4 non è partita da sola. La tua regola la permetteva, ma l'onda 3 è rimasta sotto il tetto solo grazie al taglio. Oggi un lotto costa circa 9 $, non 2,5 come stimato. Con 135 $ l'onda 4 fa circa 15 lotti su 20.

**Cosa devi fare tu.** Scegliere una strada e dirla all'AD. Prima strada: l'onda 4, circa 180 $ per finirla. Seconda: i 13 lotti rimasti, circa 120 $. Terza: tutte e due, circa 300 $. Quarta: subito il controllore finale.

**Cosa non ho verificato.** Otto dei 17 gravi non hanno ancora un verificatore: li controlla il controllore finale. Per esempio, chi sceglie il ritiro in negozio legge ancora «paga alla consegna».

Cosa cambia: con l'onda 4 o i lotti rimasti si trovano altri difetti, e si spende di più; col controllore finale si chiude prima.
Se va bene: l'AD apre la regia nuova dal foglio di passaggio e parte con la strada scelta.

Dettagli: quaderno `consegne/radiografia/2026-12-02-tutto/REGIA.md`, passaggio `PASSAGGIO-3.md` nella stessa cartella, PR ad-mycity#1197 in bozza.

---

### ✅ #266 — Guarda il ricontrollo del sito e unisci la richiesta, se ti va bene · ⏳ accodata 2026-11-26 15:30 · @ad · fatta 2026-12-04 22:12

**Stato:** ✅ FATTO 2026-12-04 22:12. La richiesta ad-mycity#1030 col ricontrollo del 26/11 è unita il 2026-11-27 00:19.

**Stato:** ⏳ in attesa di Nicola, senza fretta

**In parole semplici.** Oggi quattro sessioni hanno riletto 272 difetti aperti del sito: 45 su 272 non ci sono più. Le voci aperte passano da 598 a 553.
Per esempio: l'avviso per un ordine non accettato ora parte dopo 5 minuti, non dopo un'ora, e la voce si chiude.

**Cosa cambia per te.** Il registro dei difetti del sito dice il vero su 272 voci in più. È costato 64,73 $, contro 77,04 $ del preventivo.

**Cosa devi fare tu.** Primo: guardare e unire la richiesta ad-mycity#1030. Secondo, solo se vuoi: dirmi se nascondere nel registro i titoli delle 9 falle trovate fra le voci aperte. Io non l'ho fatto, perché sono pubblici da settimane e la riparazione deve vederli. Terzo: firmare la riscrittura del passo della guida che accende lo sforzo massimo delle sessioni, che oggi non funziona più.

**Cosa non ho verificato.** I 40 minori chiusi vengono dalla lettura del codice, senza un secondo agente. Diciassette voci non si potevano verificare da qui, perché serve il sito vero.

Cosa cambia: il registro del sito scende a 553 voci aperte, con 62 gravi e 5 bloccanti.
Se va bene: la riparazione in corso lavora su una lista più corta e più vera.

- **Colore:** 🟡
- **Reparto:** ad
- **Dettagli tecnici:** referto `consegne/audit/2026-11-26-radiografia.md`, quaderno `consegne/radiografia/2026-11-26-ricontrollo/REGIA.md`, ramo `ccr-aa566c13-nvkbaw`.

---

### ✅ #228 — Rileggi i testi legali e unisci il lavoro delle dieci sessioni sui difetti piccoli · ⏳ accodata 2026-11-05 18:30 · fatta 2026-12-04 22:12

**Stato:** ✅ FATTO 2026-12-04 22:12. Lo diceva già la nota del 2026-11-06 00:16: richieste unite e migrazioni applicate.

> ✅ FATTO 2026-11-06 00:16 — col tuo «ok migrazioni» ho fatto partire io il pulsante delle migrazioni. Ne mancavano 21, non 6: c'erano anche le 15 delle settimane scorse. Sono entrate tutte, e il catalogo si vede come prima. Resta da guardare il primo rilascio.

**In parole semplici.** Dieci sessioni hanno riparato i difetti piccoli del sito. Nel registro ne risultano riparati 844, e un collaudo a campione dice che circa 8 su 10 reggono fino in fondo. Tutto il codice sta in una richiesta sola, che aspetta te.

**Cosa cambia per te.** Esempio: chi ritira il pane in negozio vede il suo codice di ritiro appena il forno accetta l'ordine. Prezzi, commissione del 10% e compensi del fattorino restano identici. I minori aperti scendono da 1.294 a 459.

**Cosa devi fare tu.**
- Rileggere le tre pagine legali: termini, privacy e cookie. È sparito il riquadro «Avviso legale», e la versione della privacy resta la 2.0.
- Firmare la richiesta col codice delle dieci sessioni: è il passo che manda il sito online.
- Dopo l'unione, applicare a mano sei aggiornamenti del database: 200, 205, 215, 230, 231 e 245, in quest'ordine.
- Per seconda, la richiesta con la memoria dell'AD.

**Aggiornamento del 5/11 alle 23:50.** Hai unito tutte e due le richieste alle 23:45. Della carta resta solo un passo: applicare a mano le sei migrazioni, in quest'ordine: 200, 205, 215, 230, 231 e 245.

**Cosa non ho verificato.** Il collaudo ha guardato 80 riparazioni su 858 dichiarate. Niente è andato online, e non ho provato Stripe né la posta vera.

Cosa cambia: 844 difetti piccoli del sito escono dalla lista, il ritiro in negozio mostra il codice giusto al cliente, e i controlli automatici del sito tornano verdi.
Se va bene: applichi i sei aggiornamenti del database, io guardo il primo rilascio e segno «chiuso» le schede nel registro.

Richiesta del sito: NicolaeRotaru/mycity#287. Richiesta della memoria: NicolaeRotaru/ad-mycity#932. Referto: `consegne/audit/2026-11-05-dieci-sessioni-minori/REFERTO.md`. Domande: `consegne/audit/2026-11-05-dieci-sessioni-minori/domande-per-nicola.md`.

---

<!-- piano-difetti-sito -->

### ✅ #224 — Unisci le fasce nuove della cassa: sette fasce e il ritiro quando il negozio è aperto · ⏳ accodata 2026-10-31 01:30 · aggiornata 2026-10-31 01:45 · fatta 2026-12-04 22:12

**Stato:** ✅ FATTO 2026-12-04 22:12. Lo diceva già la nota del 2026-10-31 01:55: tutte e due le richieste sono unite. La scelta sulle fasce vecchie non serve più da un mese.

> ✅ FATTO 2026-10-31 01:55 — hai unito anche la memoria, la #905. Resta la scelta su fino a quando le rotte accettano le fasce vecchie.

> ✏️ Aggiornata il 2026-10-31 01:45. Hai unito la richiesta del sito alle 01:36. Resta da unire quella della memoria.

**In parole semplici.** La cassa propone sette fasce dalle 7:30 alle 21, e ogni negozio vede solo quelle che può servire. La merce si ritira quando il negozio è aperto e la teniamo fino alla fascia scelta.

**Cosa cambia per te.** Lunedì alle 12:00 un cliente ordina il pane per le 13-16:30. Il forno legge «accettalo entro le 12:45», tu ritiri prima delle 13 e consegni dopo pranzo.

**Cosa devi fare tu.** Unire la richiesta del sito e quella della memoria. Poi dirmi fino a quando le rotte accettano le fasce vecchie: il mio consiglio è una settimana.

**Cosa non ho verificato.** Il sito pubblicato non l'ho aperto. Il controllo completo del sito è verde, 6.560 prove su 6.560.

Cosa cambia: il cliente sceglie fra sette fasce che seguono gli orari veri dei negozi, e il negozio legge l'ora giusta entro cui accettare.
Se va bene: il sito pubblicato propone le fasce nuove, e il prossimo giro sono le email di annullo.

Referto: `consegne/audit/2026-10-31-ondate-21-24-fasce-nuove.md` · richiesta del sito: https://github.com/NicolaeRotaru/mycity/pull/266

---

### ✅ #201 — Cancella il «Panificio Demo»: è una tua prova, e i clienti lo vedono come un negozio vero · ⏳ accodata 2026-10-10 12:05 · fatta 2026-12-04 22:20

**Stato:** ✅ FATTO 2026-12-04 22:20. Ricontrollato in sola lettura il 2026-12-04 alle 22:20: nel database non ci sono più il negozio, i 4 prodotti e l'account del «Panificio Demo».

> ⏰ **2026-10-27 15:20 — Hai scritto che l'hai creato tu e che si può cancellare.** Il comando è qui sotto, pronto. L'ho controllato in sola lettura: niente ordini, recensioni, conversazioni o file collegati.

**In parole semplici.** Il «Panificio Demo» è un account di prova con 4 prodotti, approvato come un negozio vero. Il comando toglie in un colpo solo i 4 prodotti, il negozio e l'account.

**Cosa cambia:** sul sito resta solo Pane Quotidiano, coi suoi 5 prodotti. La cancellazione non si può annullare: il negozio di prova non torna più.

**Cosa devi fare tu.** Apri Supabase, poi «SQL Editor». Incolla il comando e premi «Run». Deve uscire una riga sola: 4 prodotti, «Panificio Demo» e l'indirizzo seller.demo@piacenza-demo.local. Se esce un errore, mandami la foto e non riprovare.

```sql
with prodotti as (
  delete from public.products
  where seller_id = '44444444-4444-4444-4444-aaaaaaaa0001'
  returning name
),
negozio as (
  delete from public.profiles
  where id = '44444444-4444-4444-4444-aaaaaaaa0001'
  returning store_name
),
account as (
  delete from auth.users
  where id = '44444444-4444-4444-4444-aaaaaaaa0001'
  returning email
)
select
  (select count(*) from prodotti) as prodotti_cancellati,
  (select store_name from negozio) as negozio_cancellato,
  (select email from account) as account_cancellato;
```

**Se va bene:** scrivimi «fatto 201» e lo ricontrollo nel database.

**Cosa non ho verificato:** se nel magazzino delle foto ci sono immagini del negozio salvate con un nome diverso dal suo codice. Col suo codice non ne ho trovata nessuna.

> 📜 **Storia.** 12/10 17:55: l'account nasce il 5/9 da un programma, insieme ad altri due di prova; il 7/9 alle 21:37 qualcuno ci entra, tre minuti dopo un accesso dal tuo account. 26/10 09:05: hai detto di toglierlo prima della chiave. 27/10: hai confermato che eri tu.

---

### ✅ #195 — Metti su Vercel la variabile del mittente delle email, prima di unire · ⏳ accodata 2026-09-06 19:10 · fatta 2026-12-04 22:20

**Stato:** ✅ FATTO 2026-12-04 22:20. Ricontrollato il 2026-12-04 alle 22:20: su Vercel, fra le variabili di produzione del progetto mycity, c'è RESEND_FROM (solo il nome, il valore non l'ho letto).

**In parole semplici.** Da oggi, se manca l'indirizzo da cui partono le email, la posta non parte più in silenzio da un mittente finto: si ferma e lo scrive nel semaforo della salute. È la scelta giusta, perché una posta che parte da un dominio inventato viene buttata dal destinatario e noi non lo sappiamo.

**Cosa cambia:** ha lo stesso rovescio della card #193. Se quella variabile in produzione non c'è, dopo l'unione le email di servizio smettono di partire — conferma d'ordine, ordine pronto, ordine consegnato.

**C'è un motivo concreto per sospettare che manchi.** Il manuale del progetto insegna da sempre il nome `RESEND_FROM_EMAIL`. Il codice legge `RESEND_FROM`. Chi ha configurato Vercel leggendo il manuale ha messo il nome sbagliato.

**Cosa devi fare tu.** Su Vercel, progetto `mycity`, Settings, Environment Variables: controlla che fra quelle di Production ci sia `RESEND_FROM`, con dentro un indirizzo su un dominio che Resend ha verificato. Se trovi `RESEND_FROM_EMAIL`, è quello il problema: va aggiunta quella giusta.

Te lo chiedo perché da qui le variabili di Vercel non le posso leggere.

**Se va bene:** unisco, e il semaforo della salute inizia a sorvegliare quella variabile da solo.

---

### ✅ #303 — Dai il via al controllo finale dei difetti del codice nuovo del sito · ⏳ accodata 2026-12-04 17:35 · fatta 2026-12-04 21:10

**In parole semplici.** La ricerca dei difetti nel codice del sito cambiato dopo il 2-3/12 ha finito le sue due onde. Dodici sessioni hanno trovato 98 difetti nuovi: 3 gravi, 95 minori, nessuno che blocchi il lancio. Per esempio: se un prodotto arriva dalla chat con una sottocategoria scritta male, il pane perde l'esclusione dal diritto di recesso.

**Cosa cambia per te.** La seconda onda è costata 95,15 $ invece dei 74,02 $ previsti, il 29% in più. Per questo la regista si è fermata e non ha lanciato da sola il controllo finale. Il conto di questa parte è circa 155 $ su 200 $ firmati.

**Cosa devi fare tu.** Dire all'AD «ok 303» se il controllore finale può partire: costa circa 15-25 $, e porta il conto a circa 180 $. Con un no, i 98 difetti restano nella cartella e non entrano nel registro.

**Cosa non ho verificato.** Il sito vero e il database vero: le sessioni guardano una copia del codice. I 98 difetti non li ha ancora riletti nessuno uno per uno: è proprio il lavoro del controllore finale.

Cosa cambia: con il sì un controllore indipendente rilegge i difetti, decide le due coppie quasi uguali e guarda le quattro falle di sicurezza; poi i difetti entrano nel registro.
Se va bene: l'AD apre la regista nuova, che riparte dal foglio di passaggio e lancia il controllore finale.

Dettagli: preparata sul ramo del sito alle 13:35. Quaderno `consegne/radiografia/2026-12-04-funzione/REGIA.md`, passaggio `PASSAGGIO-2.md` nella stessa cartella, ramo `claude/busy-cray-zr9sr5-sito`.

---

### ✅ #302 — Dai il sì per scrivere i difetti nuovi nei due registri · ⏳ preparata 2026-12-04 16:25, accodata 2026-12-04 17:35 · @ad · fatta 2026-12-04 21:10

**In parole semplici.** La radiografia delle quattro repo ha trovato 506 difetti. Sono 244 nella macchina, 179 nel codice del sito, 59 in N8N e 24 nel sito di SDG. Niente è ancora scritto nei registri: c'è solo il prospetto di cosa entrerebbe.

**Cosa cambia per te.** Col tuo sì, il cantiere della macchina prende 244 voci nuove, chiude 36 voci non più vere e ne riapre 9 tornate vere. Il registro del sito prende 179 voci nuove. Sedici voci aperte del cantiere sono falle e diventano riservate.

**Cosa devi fare tu.** Scrivere all'AD «ok 302», oppure dire quali parti no. Il registro del sito si scrive solo dopo il controllo finale della parte del sito.

**Cosa non ho verificato.** 71 voci nuove del sito toccano lo stesso file di una voce già aperta: prima di scrivere vanno confrontate a una a una, per non fare doppioni.

Cosa cambia: i difetti trovati oggi diventano lavoro da riparare, con un numero ciascuno.
Se va bene: l'AD scrive i registri con le regole del cantiere, poi lancia il controllo d'integrità e il riassunto del registro del sito una volta sola.

Dettagli: `consegne/radiografia/2026-12-04-quattro-repo/registri-a-vuoto.json`, resoconto `consegne/audit/2026-12-04-radiografia-quattro-repo.md` §7. Le voci nuove partono da AR-1198. La bloccante riservata di M04 è una riapertura.
### ❌ Firma la prima prova del generatore su vast.ai, fino a 2,50 $ · aggiunta 2026-12-04 12:50, superata 2026-12-04 18:45
**Stato:** 🗄️ SUPERATA 2026-12-04 18:45. Alle 18:35 hai firmato le clip vere per il video dei negozi, fino a 3 $. Quella è la prima prova del generatore sulla scheda vera, con un video che serve davvero. Questa non va più firmata: la tengo solo per memoria.
- **Reparto:** @tecnico-video-ai.
- **Colore:** 🔴. Spesa: restano 2,68 $ su 10.
- **Contenuto:** creativi/generatore, piano esempi/pane-quotidiano.json: Wan 2.2, 3 varianti a scena, giudice, rifinitura. Stima: 0,89 $ in 64 minuti. Il programma smette di generare quando arriva al tetto. La scheda però oggi non si spegne da sola. L'ha trovato il secondo collaudo, alle 15:40 del 4/12, e la correzione è in corso. Non firmare prima che sia chiusa.
- **Cosa cambia:** vediamo se il generatore regge sulla scheda vera e quanto costa davvero un reel.
- **Se va bene:** «ok prova grande».

---

<!-- SUPERVISIONE-NEGOZI:FINE -->

### ❌ Metti il controllo della forma nel pacchetto dei reel · aggiunta 2026-12-04 12:30, superata 2026-12-04 23:10
**Stato:** 🗄️ SUPERATA 2026-12-04 23:10: accorpata nella card «Scegli cosa fare del controllo dei tagli nei reel, poi mettilo nel pacchetto», perché il pacchetto aspetta prima quella scelta.
- **Reparto:** @montatore-video, con @builder-automazioni.
- **Colore:** 🟡. È una modifica alla macchina: vale con la tua firma.
- **Contenuto:** il 4/12 il controllo nuovo ha bocciato 5 reel su 5 per gancio e ritmo (prima scena fino a 4,3 s). Il motore tiene la prima scena entro 2,5 s, il picco sotto −1, e non parte se creativi/studio-social/controlla-reel.mjs è rosso.
- **Cosa cambia:** ogni reel esce già con la forma giusta; i 4 reel di MyCity si rimontano.
- **Se va bene:** «ok controllo forma».

---

## 🧹 Spostata dalla coda il 2026-12-05 08:55 — una carta già fatta il 28/8

Era rimasta nella coda come riga di tabella, che lo strumento che archivia non riconosce. È chiusa: la PR #853 l'ha unita Nicola il 2026-08-28 alle 10:56. La sposta la regia quinta della riparazione del sito, per tenere la coda sotto il tetto di lettura dopo la card delle domande sui difetti del sito.

| 179 | 2026-08-28 12:13 | @tech | Merge PR #853 ad-mycity → main | 🔴 | https://github.com/NicolaeRotaru/ad-mycity/pull/853 | github | ✅ fatto: unita da Nicola il 2026-08-28 10:56 (letto su GitHub il 2026-10-10) | Il codice in anteprima va online su Vercel (Pannello) dopo il merge. | Dopo Approva: merge automatico + deploy; VPS si allinea al prossimo watch-main. |

---

### ❌ #248 — Dai il via al giro sulle 6 voci gravi dell'onda 2, per circa 70 $ · ⏳ accodata 2026-11-15 00:58 · superata, chiusa 2026-12-06 12:41
> ❌ 2026-12-06 12:41 — Superata: la carta diceva «senza via vanno all'onda 3», e l'onda 3 è partita il 16/11 con le voci gravi (R25 e R26 riparano gravi; LAVORO-APERTO, 16/11 00:50). Il via a questo giro da circa 70 $ non è mai arrivato e non serve più. (Verifica del collaudatore della ad-mycity#1230, 2026-12-06 00:58; archiviata a parte per riportare la coda sotto i 200.000 caratteri.)

**In parole semplici.** Hai scelto di riprendere solo le 6 voci gravi (carta 252 «a», che allora era la 244). Ecco il preventivo. Le voci si dividono in tre gruppi: due sui soldi, tre sulla vetrina e sul fattorino, una falla di sicurezza riservata.

**Cosa cambia per te.** I due riparatori lavorano sul codice già riunito, quindi nessun file è di un'altra sessione. Esempio: il bonifico del lunedì e la pagina Guadagni stanno nello stesso file, e li ripara la stessa sessione.
- Soldi: il bonifico del lunedì, con la tua scelta «a» della carta 246, e la pagina Guadagni coi soli contanti. Tetto 20 $.
- Vetrina e fattorino: le foto delle categorie da cambiare dal pannello e le categorie vuote in home e nel piè di pagina. Poi il pulsante di emergenza, con la tua eccezione della carta 253 (allora 245). Tetto 18 $.
- Un collaudatore per tutte e 6. Tetto 20 $.
- La falla riservata va su una strada a parte, con i dettagli solo in chat. Tetto 12 $.

**Cosa devi fare tu.** Scrivi alla regista «ok 248». Ogni sessione nuova chiede il tuo clic su «Create Session»: sono quattro.

**Cosa non ho verificato.** I tetti vengono dal costo misurato del giro di correzione: 22,31 $ per 4 voci sui soldi, 14,23 $ per 2 voci della vetrina. Le sessioni di oggi hanno sforato in media del 20-50%. Il conto vero può arrivare a circa 100 $, e ci sta: prima del tetto di 1.650 $ ne restano circa 150, già tolti i 35 $ del controllore.

Cosa cambia: con il via, le 6 voci gravi possono chiudersi in questa onda; senza, vanno all'onda 3.
Se va bene: la regista divide le voci, apre le quattro sessioni e le sorveglia ogni 30 minuti.

---

### ❌ #243 — Leggi nell'app quanto del limite settimanale è già usato · ⏳ accodata 2026-11-15 06:23 · superata, chiusa 2026-12-06 12:41
> ❌ 2026-12-06 12:41 — Superata dalla #275 del 27/11, che chiede la stessa cosa (la percentuale del limite settimanale nell'app) con la data giusta. La domanda resta aperta lì. (Verifica del collaudatore della ad-mycity#1230, 2026-12-06 00:58; archiviata a parte per riportare la coda sotto i 200.000 caratteri.)

**In parole semplici.** Tutto il piano per chiudere più difetti si appoggia a un numero: quanto del limite di questa settimana è già speso. Oggi lo stimo da una tua frase del 12/11, che vale solo come tetto.

**Cosa cambia per te.** Esempio: se l'app dice 60%, fino a giovedì 19/11 alle 10:00 restano circa 1.200 $ e il piano può fare di più. Se dice 85%, ne restano circa 450 $ e mi fermo prima.

**Cosa devi fare tu.** Apri l'app di Claude, Impostazioni, Utilizzo. Scrivimi la percentuale del limite settimanale, adesso e di nuovo martedì sera.

**Cosa non ho verificato.** Da qui non vedo la percentuale: vedo solo se il sistema è in allarme. Stanotte alle 05:55 era «consentito», senza spese extra.

Cosa cambia: il tetto fino a giovedì passa dalla stima prudente di 350 $ al numero vero.
Se va bene: ricalcolo il preventivo delle fasi e lo scrivo nel piano.

---

### ❌ #242 — Decidi se un riparatore può spendere di più per sbloccare la cassa del centro · ⏳ accodata 2026-11-13 07:22 · superata, chiusa 2026-12-06 12:41
> ❌ 2026-12-06 12:41 — Superata: la domanda era sul tetto di R13 dentro la seconda onda. La seconda onda è sul sito dal 15/11 (mycity#290) e la terza è partita il 16/11 (LAVORO-APERTO, 16/11 00:50): senza un sì, le voci di R13 sono passate alla terza onda, come diceva la «b». Non c'è più niente da decidere qui. (Verifica del collaudatore della ad-mycity#1230, 2026-12-06 00:58; archiviata a parte per riportare la coda sotto i 200.000 caratteri.)

**In parole semplici.** Nella seconda onda ogni riparatore ha un tetto di 35 $ di listino. R13, il riparatore che lavora su cassa, consegne e rimborsi, arriva al tetto dopo il terzo lotto. Restano fuori 22 voci, fra cui il difetto più grave dell'onda: chi abita in via Roma o in via Cavour, in pieno centro, si sente dire «troppo lontano» alla cassa, e l'ordine non parte.

**Cosa cambia per te.** Esempio: senza un sì, quel difetto aspetta la terza onda, cioè qualche ora in più, e un cliente del centro intanto non può ordinare. Con il sì, R13 lo ripara adesso, insieme al grave della posizione del negozio salvata lontano da Piacenza.

**Cosa devi fare tu.** Di' all'AD fin dove può spendere R13. «a»: R13 arriva fino a circa 90 $ e fa tutte le 22 voci (è la sua proposta). «b»: si ferma a 35 $ e tutto passa alla terza onda. «c»: fa solo il lotto del difetto bloccante e della posizione del negozio, per circa 6-10 $ in più. La regista consiglia la «c»: è il difetto che pesa di più, e costa poco.

**Cosa non ho verificato.** I 6-10 $ della «c» sono una stima dai lotti gravi di R14, che costano 5-6 $ l'uno, non una misura di R13. E il tetto della regia di quest'onda, 60 $, è già superato.

Cosa cambia: con la «c» la cassa del centro torna a funzionare in questa onda; con la «b» resta rotta fino alla terza.
Se va bene: la regista dice a R13 il tetto nuovo, e il bloccante entra nel collaudo di quest'onda.

---

### ✅ #232 — Firma il piano della palestra, la copia del sito per le prove · ⏳ accodata 2026-11-06 19:17 · firmata 2026-11-07 00:55, chiusa 2026-12-06 12:41
> ✅ 2026-12-06 12:41 — Chiusa: la firma è arrivata il 07/11 alle 00:55 e la palestra è stata costruita e accesa il 07/11 alle 02:16. I quattro lotti di prove sono nel registro (ultimo il 12/11 alle 13:55). Quello che resta è lavoro dell'AD, non una firma di Nicola. (Verifica del collaudatore della ad-mycity#1230, 2026-12-06 00:58; archiviata a parte per riportare la coda sotto i 200.000 caratteri.)

> ✍️ FIRMATA 2026-11-07 00:55 — Nicola: «fallo per tutti i giorni che ti servono per tutti i controlli e ricontrolli finché non sei sicuro che tutto funzioni». Scelte: progetto Vercel separato, intelligenza artificiale finta, anche la carta in modalità test. La palestra è in costruzione.
>
> 🔨 2026-11-07 01:22 — Il database di prova è pronto. Ha 178 migrazioni su 178 e 76 tabelle protette. Dentro ci sono 16 negozi finti, 240 prodotti, 4 clienti, 2 fattorini e un amministratore. Sono pronti anche l'intelligenza artificiale finta e il ramo del sito per la palestra. **Aspetta Nicola.** Vercel non mi lascia creare il progetto. Gli ho chiesto quattro passi: il progetto, la regola di costruzione e due tipi di chiavi.
>
> 🏋️ 2026-11-07 02:16 — La palestra è accesa. Nicola ha creato il progetto e messo le chiavi. Il database di prova ha gli stessi permessi del sito vero. I controlli di sicurezza sono verdi: il sito della palestra parla solo col database di prova e usa Stripe di prova. Partiti il giro completo del pane e lo smistamento delle 533 prove.
>
> 📋 2026-11-07 12:55 — Primi risultati nel registro: 28 difetti nuovi, fra cui un bloccante sugli indirizzi del centro, e 20 già noti confermati. Il racconto sta nella cartella `consegne/audit/2026-11-07-palestra/`. Gira il lotto del cliente.

> 📋 2026-11-08 01:57 — Il lotto del cliente è nel registro: 44 difetti nuovi, 4 gravi, e 30 già noti confermati, 4 dei quali alzati a gravi. Il primo grave è il buono regalo valido che non si riscatta. Voci aperte 770. Gira il lotto del negozio.

> 📋 2026-11-08 08:35 — Il lotto del negozio è nel registro: 20 difetti nuovi, 1 grave, e 38 già noti confermati. Il grave: chi scrive il prezzo all'italiana, «1.250,00», mette in vendita a 1,25 €. Quattro voci date per riparate tornano aperte. Voci aperte 795. Gira il lotto di amministratore e fattorino.

> 📋 2026-11-12 13:55 — Il lotto di amministratore e fattorino è nel registro: 32 difetti nuovi, 1 grave (il funnel conta meno della metà dei clienti). Voci aperte 828. Entrato con 4 agenti e mezzo milione di token: da adesso vale il conto dei token. Niente più lotti larghi.

**In parole semplici.** La palestra è una copia del sito fatta solo per le prove. Lì si usa il sito come tanti clienti, negozi e fattorini insieme. Il sito vero non si tocca mai. La radiografia ha scritto 533 prove da fare lì.

**Cosa cambia per te.** Esempio: oggi nessuno ha mai fatto un ordine in contanti da capo a fondo, da utente collegato. In palestra si fa con un cliente, un negozio e un fattorino finti. Così escono i difetti che leggendo il codice non si vedono.

**Cosa devi fare tu.** Decidere la domanda aperta sulla palestra, poi firmare o correggere il piano. Senza la tua firma non parte niente, perché il ramo del database costa soldi veri.

**Cosa non ho verificato.** Il prezzo del ramo l'ho letto il 6/11 nella documentazione di Supabase: va ricontrollato il giorno che parte. Il consumo di Vercel sotto carico non l'ho misurato.

Cosa cambia: nasce una copia del sito con dati finti; il database costa circa 0,32 $ al giorno finché esiste, più l'uso di Vercel.
Se va bene: costruisco la palestra e controllo che non possa toccare il sito vero; poi faccio girare le prove a lotti e ti porto i difetti.

Il piano completo, con le variabili per nome, i costi e cosa non si può provare: `consegne/audit/2026-11-06-radiografia-12-sessioni/piano-palestra.md`.

---

### ✅ #213 — Comincia dal messaggio delle firme: la tua lista dei lavori è rifatta da capo · ⏳ accodata 2026-10-26 08:50 · fatta, chiusa 2026-12-06 12:41
> ✅ 2026-12-06 12:41 — Chiusa: il messaggio delle firme è arrivato il 26/10 alle 09:05, e il cambio delle chiavi del database (#203) è segnato fatto in DECISIONI («Le carte #202 e #203 sono segnate fatte»). I nove lavori trovati dall'analisi vivono nella lista «Cose da fare per me», non in questa carta. (Verifica del collaudatore della ad-mycity#1230, 2026-12-06 00:58; archiviata a parte per riportare la coda sotto i 200.000 caratteri.)

> ⏰ **2026-10-26 09:05 — Il messaggio è arrivato.** Resta il cambio delle chiavi del database insieme a me: scrivimi «inizio la 203». Poi le visite brevi della tappa 2.

**In parole semplici.** Ho messo in fila tutti i lavori che toccano a te: 133 aperti, raccolti in 50 voci in «Cose da fare per me». Oggi ne servono due: il messaggio delle firme, che ti ho scritto già pronto, e il cambio delle chiavi del database insieme a me.

**Cosa cambia:** le squadre del sito partono appena arriva il messaggio, e la chiave esposta dall'11/10 smette di funzionare. Con le firme oggi, il primo ordine vero è stimato fra il 30/10 e il 1/11.

**Cosa devi fare tu.** Copia il messaggio dal referto, cambia quello che non ti va e mandamelo. Poi scrivimi «inizio la 203».

L'analisi ha trovato anche nove lavori tuoi che non avevano una carta. Stanno nella lista, alle tappe indicate:
- **Tappa 2:**
  - la verifica in due passaggi su Vercel, Supabase, Stripe, Resend, Netsons e Hetzner;
  - l'email di prova alla casella info del sito;
  - la data del prossimo addebito di Supabase e la scadenza della carta;
  - il token di gestione di Supabase diviso in due;
  - gli avvisi di GitHub sulle librerie con falle note.
- **Tappa 3:**
  - le consegne del fresco, cioè corso HACCP, contenitori termici e comunicazione all'ASL;
  - se I Frutti della Terra, La Canteina e Il Pollivendolo sono negozi veri e d'accordo.
- **Tappa 7:**
  - gli accordi sul trattamento dei dati coi fornitori, Supabase per primo;
  - una persona di riserva per consegne ed emergenze.

**Se va bene:** con il tuo messaggio aggiorno il registro dei fatti e faccio partire le squadre. Le quattro carte che l'analisi dà per chiuse del tutto le sistemo io: la #5, la #15, la #186 e la #188.

Contenuto: `consegne/ad/2026-10-26-lavori-di-nicola.md` (testo del messaggio, la fila per tappe, le tabelle con le prove).

---

### ✅ #212 — Firma il metodo nuovo delle ondate del sito, quello che consuma molti meno gettoni · ⏳ accodata 2026-10-25 15:10 · firmata, chiusa 2026-12-06 12:41
> ✅ 2026-12-06 12:41 — Chiusa: il metodo è unito dal 26/10, il sì al tipo snello è del 27/10, e le ondate del sito girano col flusso `ondata-snella` (ondate 1 e 2 in DECISIONI). (Verifica del collaudatore della ad-mycity#1230, 2026-12-06 00:58; archiviata a parte per riportare la coda sotto i 200.000 caratteri.)

> ⏰ **2026-10-27 15:20 — Hai detto sì al tipo snello.** Lo costruisco appena finisce il giro del sito che sta girando adesso: cambiare il tipo di squadra a metà giro mescolerebbe due misure dei gettoni. Ti arriva in una richiesta di unione sua, col conto prima e dopo.
>
> ⏰ **2026-10-26 09:05 — Il metodo è unito, e l'ondata delle fondamenta parte coi senior tech e qa.**

**In parole semplici.** Un'ondata del sito si mangiava la settimana: ogni agente rilegge tutto a ogni passo, e la prima ne ha accesi più di 600. Il metodo nuovo ne accende al massimo 45, più leggeri. Cambia il manuale dell'AD: serve la tua firma.

**Cosa cambia:**
- Un'ondata: al massimo 45 agenti e due giri di correzione, poi si ferma e ti chiede.
- Il manuale che ogni agente rilegge scende da 75 a 35 KB.
- Un comando misura i gettoni veri, agente per agente.

**Cosa devi fare tu.** Niente, per ora. Il metodo è unito e il sì al tipo snello è arrivato: quando è pronto, ti porto la sua richiesta di unione da firmare.

**Se va bene:** alla prossima ondata uso il metodo nuovo, e ti porto il conto vero accanto a quello dell'ondata 1.

Contenuto: `consegne/audit/2026-10-25-consumo-token.md`.

---

### ❌ Firma quanto promette ogni abbonamento ai social · aggiunta 2026-11-26 19:30, superata 2026-12-05 23:00

> ❌ 2026-12-06 00:58 — Superata dal listino del 05/12/2026 (Nicola, verso le 23:00, fatto `pricing.abbonamento`): le tre fasce non si vendono più. Ci sono la versione gratis con un limite al mese e un abbonamento solo, tutto illimitato. Le quantità della versione gratis le ha già decise Nicola, quindi non c'è più niente da firmare fascia per fascia.
- **Reparto:** @content-social, con @marketing e @finanza.
- **Colore:** 🔴. Cambia cosa vendiamo ai clienti.
- **Contenuto:** il modello delle tre fasce è in `cervello/modelli/piano-editoriale-fasce.json`. L'esempio del Tropico a dicembre è in `consegne/clienti/tropico-latino/piano-editoriale-2026-12.html`.
  - ⚠️ Dal 2026-12-02 i prezzi sono 100, 200 e 300 euro: queste quantità erano pensate per 300, 600 e 900, quindi vanno riviste prima della firma.
  - Base, 100 €: 8 contenuti con 2 reel dalle foto. Poi 4 storie, 4 post e 4 foto su Google, il sito di una pagina.
  - Business, 200 €: 12 contenuti con 4 reel, di cui 2 girati. Poi 12 storie, 8 post e 8 foto su Google, TikTok e le risposte alle recensioni. In più un messaggio WhatsApp alla lista, una mossa al mese, un creator a trimestre e una spinta pubblicitaria.
  - Premium, 300 €: 20 contenuti con 8 reel, di cui 4 girati. Una storia ogni sera di apertura, 12 post e 15 foto su Google, TikTok e YouTube Shorts. In più 2 WhatsApp, una email, l'evento, 2 creator, campagne su Meta e Google, giornali e aziende vicine.
  - La frase del Premium: «tutti i mestieri di un'agenzia completa». Si dice chiaro che il lavoro ripetitivo lo fa l'intelligenza artificiale. Mai «50 persone».
  - Insieme decidi il tetto dei clienti Premium, io dico 5, e mi dici il costo di scattiDG.
- **Cosa cambia:** dopo il tuo sì aggiorno il preventivo sul sito, la proposta che nasce dalla foto e il registro dei fatti. Lo faccio nello stesso lavoro. Il prossimo cliente vede le quantità nuove.
- **Se va bene:** i clienti che pagano vedono le quantità nuove da subito. Il Tropico gira sul Premium gratis, come prova (Nicola, 26/11 verso le 19:40). A gennaio ci dice cosa spostare fra le fasce, e il modello passa alla 1.1.

---

### ✅ #327 — Abbassa a 100 euro il canone di Caffè di Piacenza dal mese prossimo · ⏳ accodata 2026-12-05 23:30 · approvata 2026-12-06 00:28 · @contabilita

**Stato:** ✅ APPROVATA 2026-12-06 00:28 col tuo «ok 327» (in DECISIONI alla stessa ora). Il canone nel database scende a 100 euro con la migrazione del sito, al tuo «ok migrazioni». Archiviata il 2026-12-07 alle 13:40.

**Approvata da Nicola il 2026-12-06 00:28 («ok 327»).** Il canone non si cambia a mano: lo cambia la migrazione della sessione del sito, che porta il sito al listino nuovo e parte col «ok migrazioni» di Nicola. Deve girare prima del 27/12, quando parte il canone da 100 euro. La card si archivia quando il canone in Admin dice 100 euro.

**In parole semplici.** Stasera hai deciso il listino nuovo: un abbonamento solo, da 100 euro al mese. Caffè di Piacenza oggi paga il Business a 200 euro al mese, in contanti, dal 27 novembre. Hai detto che passa a 100 euro dal prossimo mese. Nel database il suo canone dice ancora 200 euro.
Esempio: il mese di novembre-dicembre, già incassato a 200 euro, resta com'è. Il canone successivo, quello che parte il 27 dicembre, è di 100 euro.

**Cosa cambia per te.** Il titolare paga la metà e riceve tutto senza limiti. Glielo dici tu di persona, come per ogni cosa che riguarda i soldi.

**Cosa devi fare tu.** Dire «ok 327». Poi dirlo al titolare del Caffè di Piacenza alla prossima visita.

**Cosa non ho verificato.** Se in Admin c'è già un comando che cambia il canone senza toccare il database a mano. Non ho guardato quando cade davvero il prossimo pagamento in contanti: nel database il rinnovo è vuoto.

Cosa cambia: Caffè di Piacenza passa da 200 a 100 euro al mese dal canone che parte il 27 dicembre.
Se va bene: il canone in Admin dice 100 euro e il prossimo incasso in contanti è di 100 euro.

Dettagli: tabella `abbonamenti_servizi`, riga di Caffè di Piacenza (fascia `business`, `canone_centesimi` 20000, origine contanti, creata il 2026-11-27). Il valore nuovo è 10000. Va fatto con la stessa migrazione o lo stesso comando dell'admin che porta il sito al listino del 05/12 (brief `consegne/sessioni/2026-12-05-listino-gratis-e-abbonamento.md`). Mai una scrittura a mano sul database dalla macchina. Fatto `pricing.abbonamento`.

---

### ❌ #24 — Accendi la sveglia intelligence (bandi alle 7 + Telegram) · ⏳ accodata 2026-07-20 12:02 · archiviata 2026-12-08 15:25
> ❌ 2026-12-08 15:25 — Ferma da luglio senza risposta. Il bando a cui serviva è chiuso per MyCity (`bandi.pi26.scadenza`, 30/7). Archiviata per riportare la coda sotto il tetto (Nicola, 8/12 alle 15:20, alla domanda «posso archiviare le cinque card di luglio?»: «fai il tuo lavoro»). Il piano per accenderla resta nel playbook qui sotto.

**Playbook:** `consegne/intelligence/PLAYBOOK-ACCENSIONE-2026-07-20.md` (**PR #496 ✅ mergiata 17:44** — codice su main)

1. Importa in n8n il workflow **n.41** (RSS bandi — file aggiornato, non più stub)
2. Aggiungi `TELEGRAM_BOT_TOKEN` e `TELEGRAM_CHAT_ID` in n8n
3. Test workflow → se ok **Active** (messaggio alle 7:00 solo se ci sono bandi)
4. Stesso per workflow **n.31** (card Da approvare → Telegram) — sblocca le notifiche pendenti

**Cosa cambia:** intelligence ti avvisa da sola su bandi e scadenze, senza chiedere in chat.
**Se va bene:** domani mattina ricevi il riassunto bandi su Telegram; ogni nuova card 🔴 arriva subito.

- **Colore:** 🔴 (chiavi Telegram + Active n8n)
- **Reparto:** builder-automazioni / intelligence

---

### ❌ #15 — Definisci zona, orario e ordine minimo per la prima consegna · ⏳ accodata 2026-07-18 06:30 · archiviata 2026-12-08 15:25
> ❌ 2026-12-08 15:25 — Superata dai fatti già registrati: il raggio è di 5 km dal negozio (`consegna.raggio`, 29/11), le fasce sono sette (`consegna.fasce-orarie`, 30/10), la consegna costa da 3 euro con la soglia dei 10 euro per negozio (`consegna.promessa`, 29/10). Archiviata per riportare la coda sotto il tetto (Nicola, 8/12 alle 15:20, alla domanda «posso archiviare le cinque card di luglio?»: «fai il tuo lavoro»).

- **▶️ Pausa finita:** rinvio negozi · classe **business** · riprende con `ripresa.lavoro-operativo`

**Contesto:** Bici presto operativa (settimana 21-25/7). Prima di accettare ordini dal pubblico serve definire: raggio max (es. 3 km dal centro), fasce orarie (es. 12-14 / 18-20), ordine minimo (es. €10).

**Cosa decide Nicola:** 3 parametri (raggio, fascia, minimo). L'AD li imposta poi via `cervello/marketplace.mjs`.

**Cosa cambia:** evita over-promise al primo cliente. Regole chiare = primo ordine evadibile senza imprevisti.

**Se va bene:** parametri impostati → attivi per il lancio.

**Canale:** decisione Nicola → l'AD applica 🟢

<!-- welcome-email-23 -->

---

### ❌ #13 — Invia la welcome email ai 4 iscritti via Gmail · ⏳ accodata 2026-07-18 06:30 · archiviata 2026-12-08 15:25
> ❌ 2026-12-08 15:25 — Ferma da luglio, legata a un Pane Quotidiano pronto a consegnare. Archiviata per riportare la coda sotto il tetto (Nicola, 8/12 alle 15:20, alla domanda «posso archiviare le cinque card di luglio?»: «fai il tuo lavoro»). Non è fatta: se vuoi ancora scrivere ai 4 iscritti, si riprende da qui.

- **▶️ Pausa finita:** rinvio negozi — gate su PQ operativo · classe **business** · riprende con `ripresa.lavoro-operativo`

**Contesto:** **4 clienti iscritti** (correzione Nicola 19/7 — non 23) non hanno mai ricevuto un messaggio da MyCity. Nessuna welcome email. Rischio: si dimenticano di noi.

**Gate:** PQ deve essere pronto ad evadere ordini (conferma da Nicola). Senza PQ operativo, rimandare.

**Cosa fare:** recupera le 4 email da /admin/users del Pannello → invia via Gmail BCC. Testo: `consegne/crm/welcome-email-23.md` (da adattare al numero reale 🟢 prima dell'invio).

**Cosa cambia:** 4 clienti ricevono il primo messaggio → 1-2 risposte/click attesi → 1 primo ordine entro 48h.

**Se va bene:** 1 ordine completato → sblocca tutto il funnel (recensioni, referral, reputazione).

**Canale:** email manuale via Gmail BCC

---

### ❌ #9 — Aggiungi il burn mensile nel .env VPS per calcolare il runway · ⏳ accodata 2026-07-17 23:35 · archiviata 2026-12-08 15:25
> ❌ 2026-12-08 15:25 — Il numero è già nel registro: 302 euro al mese (`finanza.costi_infrastruttura`, 22/8). Non so se la riga è anche nel server. Ferma da luglio, archiviata per riportare la coda sotto il tetto (Nicola, 8/12 alle 15:20, alla domanda «posso archiviare le cinque card di luglio?»: «fai il tuo lavoro»). Se il server deve calcolare i mesi di cassa, si riprende da qui.

**Da aggiungere in `cervello/vps/.env` sul VPS (poi riavviare il worker):**

Hai due opzioni — scegli quella che rispecchia la realtà di oggi:

**A) Costi infrastruttura confermati da Nicola (20/7/2026, valore aggiornato 21/7 con dominio incluso)** — Claude 200 + Vercel 30 + Supabase 50 + VPS 20 + dominio ~2 = **302 €/m** (Render in dismissione → marketplace su Vercel):
```
BURN_MENSILE_EUR=302
```

**B) Burn Anno 1 proiettato** (fondatore parzialmente pagato + marketing, da vault):
```
BURN_MENSILE_EUR=3000
```

**Comando completo (una riga nel terminale VPS):**
```bash
echo "BURN_MENSILE_EUR=302" >> /opt/mycity/ad-mycity/cervello/vps/.env && sudo systemctl restart mycity-worker-chat.service
```
_(302 = Claude 200 + Vercel 30 + Supabase 50 + VPS 20 + dominio ~2 — fonte unica: registro-fatti.json, confermato Nicola 20/7, aggiornato 21/7; aggiorna se Vercel sale dopo migrazione marketplace)_

**Cosa cambia:** il sensore smette di essere "sconosciuto" da 128 giri — calcola `runway = cassa / burn`. Oggi cassa=0€ → runway=0 mesi (critico) finché non entra liquidità. Il Pannello mostra il numero reale invece del punto interrogativo.

**Se va bene:** il sensore-cassa produce risultato valido al prossimo giro; la sentinella "runway < 3 mesi" si attiva se serve.

- **Colore:** 🟡 (modifica file .env sul VPS — Nicola lo fa dal terminale)
- **Reparto:** finanza/AD
- **Nota:** se il burn reale è diverso dai due valori sopra, indicalo tu e aggiorno.

<!-- inserisci-tazzina-pq -->

---

### ❌ #8 — Inserisci tazzina espresso decorata su Pane Quotidiano · ⏳ accodata 2026-07-17 10:10 · aggiornata 2026-07-17 12:52 · archiviata 2026-12-08 15:25
> ❌ 2026-12-08 15:25 — Ferma da luglio: la scelta della tazzina e del prezzo non è mai arrivata. Archiviata per riportare la coda sotto il tetto (Nicola, 8/12 alle 15:20, alla domanda «posso archiviare le cinque card di luglio?»: «fai il tuo lavoro»). Non è fatta: se Pane Quotidiano vuole ancora venderla, si riprende da qui.

- **▶️ Pausa finita:** rinvio negozi · classe **business** · riprende con `ripresa.lavoro-operativo`

**Prodotto:** tazzina da espresso bianca con decorazioni colorate (blu/rosso, stile decorativo italiano) — PQ vende la tazzina stessa (oggetto fisico), non il caffè.

**Bloccato su:** Nicola deve dire QUALE tazzina è tra i due candidati trovati e il PREZZO:
- Candidato 1 — Excelsa "Stile Siciliano" (set 6 tazzine ~€31)
- Candidato 2 — Ginori 1735 "Oriente Italiano" (~€55-80 singola)

**Appena Nicola risponde:**
- Foto royalty-free già reperite, foto prodotto su sfondo bianco pronti
- L'AD prepara la riga prodotto e la accoda via `marketplace.mjs aggiorna` per approvazione finale

**Cosa cambia:** primo prodotto non-food a catalogo PQ inserito dall'AD con foto pro trovate online.
**Se va bene:** workflow "AD inserisce prodotto per il negozio" validato, replicabile su tutta la gamma PQ.

- **Colore:** 🟡
- **Reparto:** supervisione-negozi / onboarding-negozi

---

## 🧹 Spostata dalla coda il 2026-12-09 03:35 — una carta fatta il 9/12

Chiusa dall'AD: Nicola ha scritto «risolvi tutti le undici le cose che oggi non fanno i senior», e la cura della terza era questa regola. La sposto qui perché con la riga «Stato» la coda passava di 109 caratteri i 200.000 che il controllo legge.

## Scegli se il lavoro che esce verso il mondo lo fa sempre l'esperto del mestiere (aggiunta 2026-12-04 13:15)
- **Reparto:** l'AD.
- **Colore:** 🟡. È una regola nuova per me, e vale solo se la firmi.
- **Il perché:** quando qualcuno chiama un esperto, la scelta è giusta 48 volte su 48. Ma le istruzioni generali di Claude dicono di fare da sé le cose piccole. Così un post o una email corta li scrive l'AD, senza le regole del mestiere.
- **Contenuto:** una riga in `cervello/MANUALE-AD.md`: «post, email, grafiche, testi per i clienti e codice che va sul sito li fa l'esperto del mestiere, anche se piccoli; risposte, letture ed elenchi li fa l'AD». All'inizio è una regola solo scritta: nessun programma la controlla.
- **Cosa cambia:** ogni cosa che esce porta le regole dell'esperto, cioè colori, consensi e nessun numero inventato. Costa di più: ogni chiamata legge il mansionario e il quaderno dell'esperto, da 35 a 100 mila token.
- **Se va bene:** rispondi «sì alla regola» e la scrivo nel manuale con una richiesta di unione.
- **Stato:** ✅ fatto il 2026-12-09 03:20. Nicola il 2026-12-09, poco dopo le 03:05 (ora non registrata al minuto), ha scritto «risolvi tutti le undici le cose che oggi non fanno i senior», e la cura della terza era questa regola: l'ho letta come un sì. La riga è in `cervello/MANUALE-AD.md`, sezione «I tuoi senior», nella richiesta di unione ad-mycity#1260. Ora un programma la misura: `node cervello/pagella-squadra.mjs`, riga ③. Si toglie con un no.

### ❌ Metti la chiave dell'IA su Vercel: la modifica che riaccende i prodotti con l'IA è già unita (aggiunta 2026-12-05 22:45, chiusa 2026-12-09 02:55)
**Stato:** ❌ NON SI FA — 2026-12-09 02:50, Nicola: «non voglio pagare api, usa il mio obbonamento ovunque c'è bisogno di api a pagamento di claude». Il sito non può usare l'abbonamento: Anthropic non permette di far passare dal piano Max le richieste dei propri utenti (pagina «Legal and compliance» della documentazione di Claude Code, letta il 9/12 alle 02:50). Resta la decisione del 24/11: l'IA del sito si rispegne (richiesta del sito numero 430) e i prodotti con l'IA li prepara l'AD.
- **Reparto:** @tech, con l'AD.
- **Colore:** 🔴. È una spesa nuova: ogni prodotto fatto con l'IA costa qualche centesimo. Il tetto c'è già: al massimo 20 euro al giorno, poi l'IA si ferma da sola fino al giorno dopo. La variabile del tetto su Vercel l'ho vista il 2026-12-05 alle 23:30, solo il nome.
- **⚠️ Cambia una tua decisione:** il 24/11 hai deciso «si resta sul piano Max e non si paga MAI un'API di IA: le funzioni IA del sito restano spente». Riaccendere i prodotti con l'IA vuol dire pagare l'API. Con il tuo sì aggiorno il fatto nel registro (`ad.uso-e-crediti`). Stima mia, non misurata: circa 2 centesimi per prodotto fatto da una foto.
- **Contenuto:** Nicola, 5/12 verso le 22:35: «I prodotti bisogna inserirli con l'IA, così come è stato ben impostato». L'interruttore nel codice è riacceso nella richiesta di unione del sito di stasera. Manca la chiave del modello: su Vercel, progetto `mycity`, non c'è `ANTHROPIC_API_KEY` (controllato stasera alle 22:45, solo i nomi delle variabili).
  1. Su console.anthropic.com crea una chiave (API Keys → Create Key) e metti un limite di spesa mensile sull'account, per esempio 50 euro.
  2. Su vercel.com → progetto `mycity` → Settings → Environment Variables aggiungi `ANTHROPIC_API_KEY` con quella chiave, ambiente Production, tipo Sensitive.
  3. La richiesta 427 è già unita, il 6/12 alle 21:07 (https://github.com/NicolaeRotaru/mycity/pull/427). Finché manca la chiave, i pulsanti dell'IA rispondono «servizio non configurato».
  4. **2026-12-09 02:40 — il guasto si vede già.** Nicola ha aperto il Copilota del catalogo dal pannello di Pane Quotidiano: ha scritto «ciao» due volte e in alto a destra è uscito «Servizio AI non configurato.». Su Vercel, progetto `mycity`, `ANTHROPIC_API_KEY` ancora non c'è (letti i soli nomi delle 30 variabili). Una variabile nuova vale dalla pubblicazione successiva: se la chiave entra prima di unire la richiesta del sito numero 430 (il menu), quella pubblicazione accende anche l'IA. Altrimenti su Vercel serve «Redeploy» sull'ultima pubblicazione.
- **Cosa cambia:** il fornaio di Pane Quotidiano, nella pagina «Nuovo prodotto», fa una foto alla focaccia e la scheda si compila da sola: nome, descrizione, categoria e caratteristiche. Lui controlla il prezzo e pubblica. Tornano anche «AI sul catalogo», la dettatura a voce e il codice a barre. Lo sfondo bianco delle foto resta spento: usa un altro servizio a pagamento, che su Vercel non c'è, e ha un interruttore suo.
- **Se va bene:** provi tu un prodotto dalla foto dal pannello di Pane Quotidiano; se la scheda esce giusta, lo dici ai negozi alla prossima visita.

---

### ✅ #336 — Accendi l'avviso su Telegram per gli ordini fermi da più di due ore · ⏳ accodata 2026-12-09 03:15 · @builder-automazioni · archiviata 2026-12-10 17:35

**Stato:** ✅ APPROVATA 2026-12-10 17:24. In chat Nicola ha scritto «sì, accendi il turno del lunedì e fai le 3 cose che aspettano me». Questa era la prima delle tre, ed è in DECISIONI alla stessa ora. Il silenzio resta dalle 22 alle 7, come proposto. Alle 17:27 il flusso 21 è ricaricato in vero ed è acceso. Archiviata il 2026-12-10 alle 17:35.

Il 9/12 cinque ordini di Pane Quotidiano erano fermi da 8 a 26 giorni, e nessuno l'aveva visto. Il flusso 21 di n8n adesso riconosce un ordine fermo da più di 2 ore. Lo scrive su Telegram una volta sola, e dalle 22 alle 7 tace.
- Le due richieste sono unite dal 9/12 alle 04:49.
- Conferma l'orario di silenzio, poi scrivi «ok 336».

Non ho verificato il flusso vero su n8n, né la chiave del database dentro n8n: l'ultima volta buona è il 25/11.

Cosa cambia: un ordine che nessuno muove ti arriva su Telegram entro 2 ore e un quarto, non dopo 26 giorni.
Se va bene: lo ricarico su n8n con gli avvisi veri e lo accendo; al primo messaggio controlliamo insieme che i 5 ordini di oggi ci siano tutti.

Dettagli: `N8N/flussi/21-sentinella-dati/` (n8n `TAaW258Swe9Df02q`), poi `node flussi/21-sentinella-dati/costruisci.mjs --manda --vero` e accensione. Consegna: `consegne/audit/2026-12-09-avviso-ordini-fermi.md`.

---

### ✅ #339 — Premi «Migrazioni a mano» per accendere il pulsante «Genera il mio sito» · ⏳ accodata 2026-12-11 03:19 · fatta 2026-12-11 10:15

**Stato:** ✅ FATTO 2026-12-11 10:15 — col «margia» di Nicola la richiesta del sito è unita alle 09:57. Col suo «fai anche le migrazioni», detto alla sessione delle richieste, «Migrazioni a mano» ha applicato la 999zt: 1 applicata, 301 già presenti, e il controllo dopo dice 302 su 302. Il sito è online su Vercel. Resta da provare il primo sito vero di un negozio.

Aggiornata il 2026-12-11 09:57: Nicola ha detto «margia», e la richiesta del sito è unita. Resta solo «Migrazioni a mano».

Il pulsante che fa nascere il sito del negozio è pronto. Il collaudo del decimo giro è promosso, senza difetti gravi né medi. Per funzionare gli servono tre tabelle nuove sul database vero, dove tiene il conto.
- Premi «Migrazioni a mano» su GitHub: il primo lavoro conta le migrazioni che mancano e te le mostra.
- Finché non lo premi, il negozio non vede il pulsante: legge «Il pulsante per generare il sito si accende a breve.»
- Scrivi «ok 339» e controllo con te il conto delle migrazioni.

Non ho verificato il percorso vero n8n → AD → sito, né il database vero: le prove girano su una copia locale.

Cosa cambia: i negozi si fanno il sito da soli dalla pagina «Sito web». Un negozio gratis ne genera fino a 10 al mese, un abbonato senza tetto al mese, e ognuno al massimo 3 volte al giorno.
Se va bene: con le tabelle create il pulsante si accende da solo; proviamo insieme il primo sito di un negozio vero e guardiamo che arrivi entro 45 minuti.

Dettagli: PR NicolaeRotaru/mycity#434, migrazione `migrations/999zt_il_sito_dal_pulsante_del_negozio.sql` (dopo la 999zs, NicolaeRotaru/mycity#432), fatto `sito.pulsante-genera`. Difetti vecchi trovati dal collaudo, da aprire a parte: E-1 il preventivo tratta l'abbonato come gratis se la lettura dell'abbonamento cade; E-2 le 12 voci dicono al negozio gratis «Il sito arriva con l'abbonamento Base».

---

### ✅ #342 — Firma le correzioni piccole del codice che aiutano Google a leggere il sito · ⏳ accodata 2026-12-11 10:28 · @seo · fatta 2026-12-11 20:45

**Fatta il 2026-12-11 alle 20:45.** Le correzioni sono entrate nel sito con la richiesta mycity#437, sul tuo via delle 19:50. Prima di unirle sono girate tutte le prove del sito, verdi. La mappa per Google non ha più il negozio di prova, i negozi vuoti e la pagina della ricerca; le pagine private restano chiuse.

**In parole semplici.** Le correzioni sono pronte in un file, controllate ma non ancora provate coi test. Nella mappa del sito c'è ancora il negozio finto, perché il codice lo cerca con un numero che non è il suo. La mappa dà a Google anche la ricerca interna e i negozi senza prodotti. Le regole per i motori non chiudono tre pagine private, per esempio i preferiti.

**Cosa cambia per te.** Google riceve una mappa pulita: oggi i negozi dentro sarebbero 2, Pane Quotidiano e SDG Agenzia, senza il negozio di prova. Il sito vero non cambia finché tu non unisci.

**Cosa devi fare tu.** Nella chat dell'Ufficio sulla SEO basta un «vai». Una sessione mette le correzioni in un ramo del sito, esegue i test e apre la richiesta di unione. Poi la unisci tu, entro venerdì 18/12.

**Cosa non ho verificato.** I test non sono stati eseguiti: qui l'installazione dei pacchetti si è rotta tre volte. Si eseguono nel ramo, prima dell'unione. Il percorso «Home › Negozio» letto da Google resta con indirizzi a metà: sistemarlo chiede un cambio più grande.

Cosa cambia: la mappa del sito smette di mandare Google sul negozio di prova, sui negozi vuoti e sulla pagina di ricerca, e le pagine private restano chiuse.
Se va bene: Search Console mostra una mappa senza errori, e il lavoro sui prodotti preparati dal server parte su una base pulita.

Dettagli: patch `consegne/seo/2026-12-11-correzioni-seo-piccole.patch` (8 file, +154 −15, base mycity 4234c20, `git apply --check` OK alle 10:28), nota `consegne/seo/2026-12-11-correzioni-seo-piccole.md`. Test nuovo `tests/unit/a-google-solo-pagine-che-servono.test.ts`, atteso 3 rossi su 4 sul codice vecchio: da eseguire. Correzioni a-e fatte (elenco negozi di prova in `lib/negozi-di-prova.ts` con l'id ffb27af9-ad17-42a5-8215-a7ad3dfe0224, negozi senza prodotti fuori dalla mappa, `/search` fuori, robots su `/admin` `/seller` `/rider` `/favorites` `/shared-cart` `/accetta-condizioni`, schema prodotto con `itemCondition` e indirizzo del venditore). La f (Breadcrumb con indirizzi assoluti) non fatta: il componente gira nel browser e `env.appUrl()` lì non funziona. Da valutare nel ramo: `'@type': 'Store'` più preciso in `app/store/[id]/page.tsx:95` (resto della A22). La card 282 resta separata: archivia il negozio nel database.
