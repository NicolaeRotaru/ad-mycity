---
data: 2026-12-11 17:25
chi: AD
compito: "usa adesso tutti i senior che non sono mai stati usati e fagli cercare lavoro da solo" (Nicola, Ufficio, 11/12 17:09)
---

# La prima caccia dei 61 senior mai usati

**In due righe.** Alle 10:31 di oggi 61 senior su 203 non avevano mai chiuso un lavoro. Alle 17:10 li ho messi al lavoro tutti, 20 alla volta (il tetto di questo ambiente). Ognuno ha aperto la sua scrivania, guardato i dati veri del suo campo e cercato da solo un lavoro che nessuno gli aveva chiesto.

## In parole semplici

Il conto: 61 senior svegliati, 61 file consegnati fra le 17:16 e le 17:26. In tutto hanno trovato 97 lavori. Di questi, 16 sono «niente», cioè la prova col numero che oggi nel loro campo non c'è lavoro utile. Gli altri sono 36 verdi, 39 gialli e 6 rossi. 39 senior su 61 si sono presi un lavoro con una data.

Il fatto che torna più spesso: la strada B di stanotte (niente partita IVA, niente incassi) rende muti una decina di senior dei soldi. Credito, garanzia, rating, revisore, investitori, banca: tutti dicono «oggi niente, ecco quando riaprire», col numero.

Il secondo fatto: sei senior, ognuno dal suo campo, sono arrivati allo stesso punto sui fattorini. Il sito li paga a consegna, li segue col GPS e li fa votare: per un fattorino esterno è vietato o rischioso. È la card #342.

## Cosa cambia per te

Cinque card nuove in coda, dalla #339 alla #343. Le più urgenti: il bonifico di lunedì 14/12 al fornaio (#339) e il pane che risulta esaurito dopo il primo ordine (#341).

## Cosa devi fare

Leggere le cinque card nel Pannello. Il resto è materiale: ogni senior ha il suo file in `consegne/<nome>/2026-12-11-primo-lavoro-trovato.md`.

## Cosa non ho verificato

Nessun senior aveva il database: ogni numero «di oggi» viene dal vault (STATO del 16/11 e del 9/12) o dal codice del sito, e ogni SELECT nei file è un'ipotesi non eseguita. I file non sono stati collaudati uno per uno: ho letto le risposte, non ogni file intero. Diversi file non passano del tutto il controllo di leggibilità (lo dicono i senior stessi).

## Dettagli tecnici

- Elenco dei 61: `node cervello/utilizzo-senior.mjs --json` → `dormienti_mai_usati` (aggiornato 2026-12-11 10:31).
- Brief comune: scrivania (`node cervello/scrivania.mjs <nome>`), un lavoro, un file, niente git/coda/registri/database.
- Le righe TROVATO e PRESO di ognuno, così come le hanno scritte (accorciate dove lunghe):

### credito-impresa
TROVATO: @credito-impresa · verde · Correggere il mio obiettivo nel foglio degli obiettivi — oggi dice «fido operativo se serve», senza misura e fermo dal 1/9 (OKR-Squadra.md:170); riga nuova pronta: zero debiti finché non c'è la partita IVA e un incasso mensile, poi prestito solo se gli incassi coprono la rata 1,25 volte.
TROVATO: @credito-impresa · niente sul credito vero e proprio — un fido da 3.000 euro pagherebbe le spese fisse (circa 302 euro al mese, registro dei fatti) per circa 10 mesi senza incassi.
NOTA: registro-fatti finanza.soglia-costi-extra (riga 1012) parla ancora di partita IVA a 5.000 euro; fiscale.partita-iva dice strada B senza partita IVA. Contraddizione da sistemare (AD).
### cfo
TROVATO: @cfo · rosso · Decidere ditta o srl prima di aprire la partita IVA — il piano da 120.000-180.000 euro (Finanza & Unit Economics.md:36) conta su due prestiti per sole società, mentre LAVORO-APERTO.md:278 prevede una ditta individuale.
TROVATO: @cfo · verde · Correggere la riga su ON nella nota dei bandi — dal 1/7/2026 il fondo perduto non c'è più, la nota (Bandi & Finanziamenti.md:30) dice ancora «fino al 20%».
PRESO: @cfo · confronto completo delle tre strade (srl con ON, srl con Smart&Start, ditta senza prestiti) entro 2027-01-15 · parto appena arriva la risposta del commercialista.
SERVE: girare al commercialista «ditta o srl?» (testo pronto); dire se la ditta è già aperta; saldo conto e uscite fisse mensili.
### demand-forecasting
TROVATO: @demand-forecasting · giallo · Togliere il conteggio a pezzi dal pane di Pane Quotidiano — ogni prodotto nuovo nasce con 1 pezzo (components/seller/ProductForm.tsx:330, lib/products/draftFromVision.ts:205), a 0 il sito lo rifiuta (migrations/062:38-42) e mostra «esaurito» (ProductCard.tsx:142); nessuno lo rimette il giorno dopo. Esaurito oggi = ipotesi, SELECT pronta.
TROVATO: @demand-forecasting · niente sulle previsioni vere — 5 ordini in tutto; soglia proposta: 6 settimane di fila con almeno 1 ordine.
SERVE: sì per chiedere al fornaio «disponibilità illimitata» sul pane (via account-negozi); sì perché tech faccia nascere illimitati i prodotti freschi, in un ramo con collaudo.
### authentication-prodotti
TROVATO: @authentication-prodotti · giallo · Riparare la regola che accende il bollino DOP/IGP — si accende anche su «Coppa stagionata (non DOP)»: 3 bollini falsi su 4 frasi provate (lib/products/qualityMarks.ts:85-90, app/product/[id]/page.tsx:1100); 8 prove esistenti, nessuna sul caso.
PRESO: @authentication-prodotti · scheda di verifica alla fonte dei prodotti DOP/IGP entro 2027-01-15 · parte quando la SELECT è lanciata.
### account-security
TROVATO: @account-security · giallo · Chiedere la password prima del cambio email e del cambio IBAN dei negozi, con avviso al titolare e «esci da tutti i dispositivi» — cambio email senza password (app/profile/settings/page.tsx:383), cambio IBAN senza password (app/api/seller/apply/route.ts:529), 0 risultati per logout globale.
PRESO: @account-security · sorvegliare le toppe A-B-C fino al primo bonifico con carta, entro 2027-01-15 · le scrive backend-dev.
SERVE: controllare su Supabase se «Secure email change» è acceso (1 minuto, solo lettura); sì/no alla scheda per backend-dev.
### capacity-planning
TROVATO: @capacity-planning · rosso · Preparare la rete di consegna per Natale con un fattorino approvato e assicurato entro il 18/12 — 0 fattorini approvati su 1 iscritto (LAVORO-APERTO.md:166, dato del 26/11); 5 ordini fermi, il più vecchio da 28 giorni; un fattorino basta per 35 consegne al giorno (lib/quando-arriva.ts:157).
TROVATO: @capacity-planning · verde · Correggere il fatto consegna.capienza nel registro — dice «nessun limite» ma il limite di 5 ordini per fascia c'è dal 26/11 (lib/quando-arriva.ts:151-157); e il numero non si cambia dal pannello, è scritto nel codice.
SERVE: decidere chi consegna a Natale (Nicola fattorino con INAIL entro 18/12, oppure solo ritiro in negozio, già acceso: lib/ritiro-in-negozio.ts:26); carta #259 sui 5 ordini fermi.
### city-manager
TROVATO: @city-manager · verde · Riscrivere il criterio dei primi negozi da visitare: vicino a Pane Quotidiano e non panetterie — la lista di giugno ha 6 panetterie su 10 e 0 fruttivendoli (consegne/vendite/2026-06-30-primi-10-lead-food-centro.md).
PRESO: @city-manager · fila della prima isola attorno a Pane Quotidiano entro 2026-12-18 · serve una lettura del database.
### accessibility
TROVATO: @accessibility · giallo · Allargare il controllo automatico di accessibilità alla pagina di accesso, alla scheda prodotto e alla cassa — copre 2 tappe su 5 del percorso d'acquisto (tests/e2e/11-a11y-percorso-acquisto.spec.ts:57-62); la Dichiarazione lo ammette (app/accessibility/page.tsx:88-92).
PRESO: @accessibility · pezzo di prova con prodotto e carrello finti per scheda prodotto e cassa entro 2026-12-18 · così la copertura arriva a 5 tappe su 5.
### broker-assicurativo
TROVATO: @broker-assicurativo · giallo · Correggere la pagina di aiuto dei fattorini — promette «ti chiediamo una polizza RC» (app/rider/help/page.tsx:86, app/terms/page.tsx:364) ma il codice approva la bici senza polizza (lib/admin/regole-approvazione.ts:58).
TROVATO: @broker-assicurativo · giallo · Far chiedere a un broker iscritto al RUI le coperture da pretendere dal partner consegne — l'eccezione del 26/10 (preventivo RC prima della prima consegna) non ha card in coda.
PRESO: @broker-assicurativo · clausole assicurative del contratto col partner consegne entro 2027-01-15 · impegno del 26/10, 0 euro di premio.
### brand-protection
TROVATO: @brand-protection · giallo · Togliere i bollini DOP falsi dalle schede dei prodotti — 3 descrizioni su 4 provate accendono un DOP o un DOC non dichiarato (lib/products/qualityMarks.ts:82-88).
PRESO: @brand-protection · contare le schede vere col bollino solo dalla descrizione entro 2026-12-18 · dice se il ritocco è urgente.
### bi-lead
TROVATO: @bi-lead · giallo · Riconciliare la stella polare — 3 definizioni in 4 posti (registro-fatti.json:1415, Metriche & KPI.md:5, north-star-check.mjs:65 conta solo PAID); i 5 ordini in contanti valgono 0 per il guardiano.
PRESO: @bi-lead · voce della stella polare nel glossario e modifica del guardiano entro 2026-12-18 · dipende dalla scelta di Nicola.
### avvocato-lavoro
TROVATO: @avvocato-lavoro · giallo · Togliere dal sito tre comportamenti da «datore» del fattorino prima del primo fattorino esterno — bonifico diretto (lib/stripe/payout.ts:243), GPS ogni 30 secondi (app/rider/orders/[id]/page.tsx:316), voto a stelle (app/orders/[id]/review/page.tsx:181); oggi 0 fattorini approvati.
TROVATO: @avvocato-lavoro · giallo · Allineare due fatti del registro alla scelta partner — consegna.capienza (riga 629) e logistica.consegne-e-kit (riga 1334) parlano ancora di fattorino proprio a 3-5 euro.
PRESO: @avvocato-lavoro · mappa degli indici di subordinazione nel codice per il parere dell'avvocato entro 2027-01-15 · il decreto 208/2026 è in vigore dal 2/12.
### courier-acquisition
TROVATO: @courier-acquisition · niente — cercare fattorini nuovi oggi non serve: 5 ordini aperti in tutto (STATO.md:25), soglia per fattorini esterni circa 30 ordini al giorno; il mio obiettivo lo sbloccano le card #210 e #259 che esistono già.
TROVATO: @courier-acquisition · giallo · Allineare le pagine per i fattorini alla decisione «niente dipendenti» del 28/11 — app/fattorini/page.tsx:34-38 e app/lavora-con-noi/page.tsx:35-38 invitano ancora persone singole a consegnare.
### business-plan-bancabile
TROVATO: @business-plan-bancabile · verde · Rifare il conto del pareggio sul listino di oggi — la nota «Finanza & Unit Economics.md:36» chiede 120-180 mila euro su ipotesi vecchie (10% di commissione, costi fissi 4.000 euro al mese); oggi i costi fissi sono 302 euro al mese: bastano 4 abbonati da 100 euro. Conto fatto nel file.
TROVATO: @business-plan-bancabile · giallo · Segnare come superato il conto dei 120-180 mila euro nella nota sui soldi del vault — testo pronto nel file.
SERVE: i 100 euro dell'abbonamento sono IVA compresa o più IVA?
### category-manager
TROVATO: @category-manager · rosso · Firmare l'albero delle categorie allargato — promessa del 29/10 aperta da 43 giorni (LAVORO-APERTO.md:425); dei 8 reparti di spesa fresca firmati ne esistono 3 (migrations/078); mancano pane e forno, frutta e verdura, macelleria, salumi e gastronomia.
PRESO: @category-manager · rifinire l'albero con i dati veri delle 3 SELECT entro 2026-12-18 · senza l'albero vivo la migrazione rischia doppioni.
### avvocato-civile
TROVATO: @avvocato-civile · niente — 0 ordini pagati (STATO.md:1215) e commissione sospesa dall'11/12: nessun credito da recuperare.
TROVATO: @avvocato-civile · verde · Aggiungere ai Termini come si paga la fattura del mese del negozio (scadenza, compensazione, sospensione) — il sito crea già il debito (app/admin/payouts/page.tsx:24-25) ma gli articoli 9 e 14 dei Termini non lo regolano. Bozza nel cassetto per quando c'è la partita IVA.
### avvocato-ip
TROVATO: @avvocato-ip · rosso · Controllare il nome MyCity nei registri prima di depositarlo come «MyCity Piacenza» con logo, classi 35, 39, 42 — 0 depositi; esiste già un'app «MyCity» di un'altra azienda per i Comuni (classe 42).
TROVATO: @avvocato-ip · giallo · Correggere l'indirizzo di riserva del link di invito — app/profile/referral/page.tsx:82 usa mycity.it, dominio che non risulta nostro.
PRESO: @avvocato-ip · dossier di deposito completo entro 2026-12-18 · dopo l'ok di Nicola sulla ricerca completa.
SERVE: sì alla ricerca TMview/UIBM (gratuita); mycity.it è nostro?; il logo è definitivo?
### analytics-engineering
TROVATO: @analytics-engineering · giallo · Contare i contanti nel giorno in cui arrivano, non in quello dell'ordine — il Pannello mette l'incasso sulla data dell'ordine (pannello/src/lib/marketplace-db.ts:265-267, 637); un ordine in contanti incassato dopo 30 giorni non compare mai.
PRESO: @analytics-engineering · far girare i 4 controlli sul modello degli ordini entro 2026-12-18 · serve la lettura del database.
### consulente-bancario
TROVATO: @consulente-bancario · verde · Controllare a mano la cifra del bonifico del lunedì al fornaio — la pagina admin toglie ancora il 10% sui ritiri (app/admin/payouts/page.tsx:196-213) ma con la strada B la merce va intera al negozio; esempio ipotetico: 18 euro di merce, la pagina direbbe 16,20.
TROVATO: @consulente-bancario · giallo · Anticipare la correzione del 10% nel sito — oggi è legata all'accensione della carta (LAVORO-APERTO.md:33) ma il bonifico in contanti esiste già.
PRESO: @consulente-bancario · ripasso dei bonifici col primo ordine vero entro 2027-01-15 · cifra pagata = 100% della merce.
### consulente-lavoro
TROVATO: @consulente-lavoro · giallo · Fermare l'approvazione del primo fattorino esterno finché non si decide come pagarlo — il sito paga 3 euro a consegna (lib/constants.ts:110); per un rider autonomo senza contratto collettivo la legge lo vieta (art. 47-quater D.Lgs. 81/2015). Approvati oggi: 0 su 1.
PRESO: @consulente-lavoro · scheda di controllo del contratto con l'azienda partner (DURC, responsabilità in solido) entro 2026-12-18 · strada scelta il 28/11.
### developer-platform
TROVATO: @developer-platform · niente da costruire — nessun connettore passa le cinque domande: 0 richieste di collegamento dai clienti veri; dati di cassa solo in Fase 2 (CONTESTO_BUSINESS.md:134).
TROVATO: @developer-platform · verde · Correggere il mio obiettivo «1 connettore gestionale» (OKR-Squadra.md:172) in «0 connettori fino alla Fase 2, si guardano le richieste vere». Riga pronta nel file.
### enterprise-risk
TROVATO: @enterprise-risk · giallo · Scegliere chi consegna al posto di Nicola se si ferma, e aprirgli l'INAIL prima del lancio — fino a 35 consegne al giorno su una persona sola (consegna.capienza, logistica.fattorino-esterno), senza polizza infortuni (scelta del 1/11).
TROVATO: @enterprise-risk · verde · Aggiornare il registro dei rischi, fermo dal 22/8 (111 giorni) — la riga B1 dice ancora «oltre una soglia si assume» contro la regola zero dipendenti del 28/11; manca la riga sull'infortunio senza polizza. Modifica pronta, non applicata.
PRESO: @enterprise-risk · aggiornare il registro dei rischi dopo il via di Nicola entro 2026-12-18 · è il mio numero.
### fondo-garanzia-pmi
TROVATO: @fondo-garanzia-pmi · niente da attivare — 0 euro di incassi e nessuna partita IVA (registro-fatti.json:3549): nessuna impresa ammissibile. Verde: riscrivere la riga del mio obiettivo (OKR-Squadra.md:178), ferma dal 1/9, in «firme personali di Nicola evitate».
### kyc-aml
TROVATO: @kyc-aml · verde · Preparare i 4 controlli sul negozio prima del suo primo bonifico (partita IVA attiva, firmatario in visura, titolare effettivo, liste sanzioni UE) — il sito controlla solo le 11 cifre della partita IVA (lib/admin/regole-approvazione.ts:140-155) e non registra il titolare effettivo (righe 162-167). Fatto nel file.
PRESO: @kyc-aml · ricontrollare i 4 controlli sui dati veri del fornaio entro 2027-01-15 · serve la lettura del database.
### food-safety
TROVATO: @food-safety · giallo · Bloccare il ritiro degli ordini di cibo fresco rimasti «pronti» troppo a lungo — 2 ordini di Pane Quotidiano «pronti» e mai ritirati dal 13/11 e dal 23/11 (consegne/audit/2026-12-09-avviso-ordini-fermi.md:50,52); il giro che annulla guarda solo gli ordini nuovi (app/api/cron/expire-stale-orders/route.ts:207). Soglie proposte: frigo 2 ore, pane e verdura entro la chiusura, dispensa nessun limite.
SERVE: approvare la regola; decidere se annullare a mano i 2 ordini «pronti» (in contanti, nessun rimborso).
### infosec-soc
TROVATO: @infosec-soc · giallo · Provare il ripristino della copia del database su un progetto di prova separato — il piano di ripristino ha 3 righe su 3 «da verificare» (mycity/docs/backup-restore.md:22-24) e «mai provato» (riga 231); il vault dice altro (STATO.md:537).
TROVATO: @infosec-soc · verde · Misurare i tentativi di indovinare le password — nessuno dei controlli di allarme conta gli accessi falliti (app/api/cron/operational-alerts/route.ts). SELECT pronta, ipotesi.
PRESO: @infosec-soc · prova di ripristino su progetto separato entro 2026-12-23 · dopo i dati e il via di Nicola.
SERVE: aprire Supabase, Database e Backups, e scrivere piano, ripristino al minuto, numero di copie e data dell'ultima (5 minuti; richiesta già in STATO.md:1707).
### investor-relations
TROVATO: @investor-relations · niente — nessun socio finanziatore e nessun round nel vault: il mio obiettivo «0 aggiornamenti mancati» (OKR-Squadra.md:187) è verde senza lavoro, quindi finto.
TROVATO: @investor-relations · verde · Salvare il PDF per gli investitori rimasto in una chat di ricerca del 27/11 — il report del 27/11 (Report/2026-11-27-controllo-sessioni.md:42) avvisa che sta in una cartella che sparisce; sul disco nessun file per investitori.
### fraud-risk
TROVATO: @fraud-risk · verde · Misurare se lo sconto di benvenuto e il pagamento alla consegna vengono presi con più account — claim_coupon controlla solo l'account (migrations/361:84-109); il limite di 30 ordini in 10 minuti vale per account (app/api/orders/cod/route.ts:517-521). Due letture del database pronte, solo conteggi.
PRESO: @fraud-risk · leggere i risultati delle due letture e decidere se serve una regola entro 2026-12-18 · prima i numeri veri.
NOTA PRIVACY: LAVORO-APERTO.md:339 contiene in chiaro l'email di un account.
### fp-and-a
TROVATO: @fp-and-a · giallo · Rifare il piano dei ricavi a 12 mesi sui negozi abbonati — la vecchia proiezione dava 62 mila euro il primo anno da commissioni oggi sospese; il conto vero: 302 euro di costi fissi / 100 euro = 4 abbonati per coprirli.
TROVATO: @fp-and-a · verde · Cambiare il mio numero in «abbonati paganti contro piano».
PRESO: @fp-and-a · piano a 12 mesi sugli abbonati entro 2026-12-18 · oggi non ha una base valida.
SERVE: un abbonamento si può fatturare senza partita IVA?; l'obiettivo «100 negozi per 100 euro» vale ancora?
### localization
TROVATO: @localization · niente — il multilingua è spento di proposito (i18n.ts:37), 28 file su 464 usano le traduzioni, nessuna richiesta di altre lingue.
### grant-writer
TROVATO: @grant-writer · giallo · Far portare sei domande allo sportello tecnico del Comune giovedì 17/12 sul bando Hub urbano — il bando chiude l'11/1/2027, tra 31 giorni; nessuno ha letto il testo ufficiale (fatto bando.hub-urbano-2026); il 17/12 è l'unico giovedì utile.
TROVATO: @grant-writer · verde · Non fatturare lavori una tantum ai negozi che pensano al bando finché non sappiamo se serve il CUP — regola delle domande frequenti della Regione (fiducia 55%).
PRESO: @grant-writer · kit di domanda per i negozi (preventivo tipo, causale, documenti) entro 2026-12-21 · dopo le risposte dello sportello o l'apertura dei due siti.
SERVE: mandare qualcuno allo sportello il 17/12, oppure aprire a questa sessione i siti www.comune.piacenza.it e imprese.regione.emilia-romagna.it.
### fundraising-equity
TROVATO: @fundraising-equity · verde · Sostituire l'obiettivo «pitch deck v1» (OKR-Squadra.md:182) con il cancello equity: 0 condizioni vere su 3 — incassi 0 euro e 2 clienti veri (LAVORO-APERTO.md:33).
TROVATO: @fundraising-equity · rosso (si aggiunge alla scelta del cfo) · Aggiungere alla scelta ditta o srl che la ditta non può avere soci — e si perde lo sconto del 65% per chi investe (Bandi & Finanziamenti.md:33).
### fiscalista-iva-ecommerce
TROVATO: @fiscalista-iva-ecommerce · giallo · Preparare il controllo DAC7 sul 2026: 4 domande per il commercialista e 2 letture del database — scadenza probabile 31/1/2027 (cade di domenica), circa 7 settimane; la domanda è aperta da 12 giorni (consegne/ad/2026-11-29-domande-per-nicola.md:141).
TROVATO: @fiscalista-iva-ecommerce · verde · Correggere il mio obiettivo da «OSS attivo» a «zero invii fiscali saltati» — l'OSS serve solo per vendite in altri paesi UE.
PRESO: @fiscalista-iva-ecommerce · tabella DAC7 2026 per il professionista entro 2027-01-15 · scadenza fine gennaio.
SERVE: chiedere al commercialista le 4 domande DAC7 nella stessa telefonata sulla partita IVA (AZIONI-IN-ATTESA.md:161).
### office-manager
TROVATO: @office-manager · giallo · Controllare su Netsons quando scade il dominio e se il rinnovo è automatico — è la voce 9 della lista «da fare» (LAVORO-APERTO.md:433); se scade cadono sito, caselle ed email insieme; nel registro dei fatti nessuna riga sul dominio.
PRESO: @office-manager · registro fornitori d'ufficio con la scadenza del dominio entro 2026-12-18 · appena Nicola dà data, rinnovo e costo.
SERVE: tre dati su Netsons (scadenza, rinnovo automatico, costo annuo), 5 minuti.
### mediatore-creditizio
TROVATO: @mediatore-creditizio · niente — nessuna partita IVA e nessun incasso per scelta (registro-fatti.json:3549-3552): nessuna banca apre una pratica.
TROVATO: @mediatore-creditizio · verde · Controllato che il sito non offra credito a nessuno — solo carta (lib/stripe/client.ts:294), rate non attive (righe 169-172), zero offerte di prestito nel codice. Fatto.
### ml-engineer
TROVATO: @ml-engineer · niente da costruire — 5 ordini in tutto, nessun modello imparerebbe qualcosa (STATO.md:1211-1216, 23-25).
TROVATO: @ml-engineer · giallo · Cambiare il mio obiettivo da «1 modello in produzione» a «nessun modello finché i dati non bastano» (OKR-Squadra.md:198); soglie minime di dati per 3 casi scritte nel file.
PRESO: @ml-engineer · ricontrollo la soglia dei dati entro 2027-01-11 · primo controllo mensile.
### marketplace-payments
TROVATO: @marketplace-payments · verde · Preparare i controlli di pagamento per il giorno in cui si accende la carta — 0 tentativi oggi con la carta spenta (LAVORO-APERTO.md:82); la cassa promette Apple Pay e Google Pay (PaymentMethodSelector.tsx:130) ma il codice passa solo la carta (lib/stripe/client.ts:294).
TROVATO: @marketplace-payments · giallo, rimandato · Aggiungere Satispay alla cassa — serve aggiornare la versione di Stripe del 20/6/2024 (client.ts:46).
PRESO: @marketplace-payments · leggere la prima settimana di pagamenti con carta entro 2027-01-15 · solo se la carta è accesa entro quella data.
### notaio
TROVATO: @notaio · verde · Riscrivere il mio obiettivo «libro soci e statuto ok» (OKR-Squadra.md:201) — oggi 0 società, 0 soci; il libro soci delle srl non è obbligatorio dal 2009. Risponde anche alla domanda «società o ditta» delle card in coda (AZIONI-IN-ATTESA.md:249 e :368).
TROVATO: @notaio · verde, minore · Correggere un commento sbagliato in lib/legal/titolare.ts:41 — il numero REA lo riceve anche la ditta individuale.
### new-verticals
TROVATO: @new-verticals · verde (dossier) e giallo (scelte) · Preparare il fresco da frigo prima che vada online la prima macelleria — gli alimentari sono entrati il 7/12 (DECISIONI.md:1078); il sito riconosce i prodotti da frigo solo per i resi (lib/ordini/recesso-per-categoria.ts:18, 45-51), non per le consegne in bici con fasce fino a 3 ore.
TROVATO: @new-verticals · giallo · Decidere se le pescherie entrano adesso o dopo — CONTESTO_BUSINESS.md:119 e 171 dice «fase 2», il fatto del 7/12 le fa entrare adesso.
PRESO: @new-verticals · chiudere il piano del fresco da frigo con finanza, legale e food-safety entro 2026-12-23 · nessun negozio da frigo online senza regole per il freddo.
### loyalty-membership
TROVATO: @loyalty-membership · verde · Calcolare il costo dei punti dei clienti se si riaccendessero — il codice restituisce il 5% (lib/loyalty.ts:29-30) e con la commissione sospesa MyCity pagherebbe tutto; basta un interruttore per farlo partire (migrations/168:3-5).
TROVATO: @loyalty-membership · verde · Passare a chi ripara il sito la voce «Punti» visibile anche coi punti spenti (components/account/voci-account.ts:35).
PRESO: @loyalty-membership · regole per riaccendere i punti (2%, commissione attiva) entro 2026-12-23 · oggi basta un interruttore per il 5%.
### private-label
TROVATO: @private-label · verde · Controllare che il negozio venga pagato per intero quando un cliente spende la gift card MyCity, prima di proporla per Natale — il credito si spende solo sugli ordini in contanti (app/checkout/page.tsx:482) e la riga che paga il negozio non si trova in lib/stripe/payout.ts:808-834.
TROVATO: @private-label · giallo · Proporre la gift card MyCity come regalo di Natale spendibile da Pane Quotidiano, solo se il controllo sopra passa.
PRESO: @private-label · finire il conto della gift card con tech e finanza entro 2026-12-16 · c'è ancora tempo prima di Natale.
### marketplace-policy
TROVATO: @marketplace-policy · rosso · Pubblicare una lista unica di cosa si può vendere su MyCity — 0 liste pubbliche; i Termini parlano di «prodotti vietati» senza elencarli (app/terms/page.tsx:328, 534); nel codice due liste diverse (lib/ai/moderation.ts:70 e app/api/vision/extract-product/route.ts:121). Bozza nel file.
TROVATO: @marketplace-policy · giallo · Far controllare il caricamento da file (nessuna chiamata al filtro in app/api/seller/products/import/route.ts) e la verifica dei 18 anni per chi compra (esiste solo per i fattorini, lib/maggiore-eta.ts:47).
PRESO: @marketplace-policy · lista di cosa si può vendere rivista con legale-privacy entro 2026-12-18 · la stagione dei regali finisce il 25/12.
### personalization
TROVATO: @personalization · giallo · Aggiungere un segnale al tasto «Riordina» e mostrarlo solo sugli ordini consegnati — oggi 0 eventi e il riquadro invita a ricomprare anche ordini mai consegnati; si fa dopo la prima consegna vera.
TROVATO: @personalization · niente da costruire oggi — 0 consegnati su 5 aperti; il test dei titoli della home ha bisogno di circa 920 ordini.
### q-commerce-ops
TROVATO: @q-commerce-ops · verde · Misurare in tre tratti il tempo dei 5 ordini aperti di Pane Quotidiano (arrivo → sì del negozio → pronto → ritiro) — il sito salva già i tre orari (migrations/011_orders_delivery.sql:81-83) e nessuno li ha mai letti; il più vecchio è «pronto» dal 13/11.
TROVATO: @q-commerce-ops · niente su scaffale e magazzino — un forno con 5 prodotti.
### medico-competente
TROVATO: @medico-competente · giallo · Fermare l'approvazione del primo fattorino esterno finché mancano documento dei rischi, INAIL e formazione — la pagina d'aiuto promette «senza INAIL non si consegna» (app/rider/help/page.tsx:86) ma il controllo di approvazione non lo verifica (lib/admin/regole-approvazione.ts:37-70: 0 risultati per INAIL).
PRESO: @medico-competente · piano delle visite del fattorino, solo se il documento dei rischi le richiede, entro 2027-01-15 · dipende dall'RSPP.
### search-reco-scientist
TROVATO: @search-reco-scientist · giallo · Far vedere più negozi diversi in cima alle categorie, al massimo 2 prodotti dello stesso negozio nelle prime 12 caselle — «Pertinenza» senza parola cercata vuol dire «più nuovi prima» (lib/queries/griglia-prodotti.ts:433, 490).
PRESO: @search-reco-scientist · lettura dei primi 12 prodotti per categoria e decisione entro 2026-12-18 · senza quel numero è un'ipotesi.
### segreteria-ea
TROVATO: @segreteria-ea · verde · Preparare la scheda e il verbale vuoto per la visita dal commercialista — la card #330 è aperta dal 6/12 senza una data di visita. Fatto nel file.
PRESO: @segreteria-ea · verbale della visita dal commercialista entro 24 ore dalla visita, entro 2026-12-23 · vale se Nicola fissa il giorno.
### sales-ops
TROVATO: @sales-ops · verde · Scrivere quando un negozio passa da una casella all'altra nella fila visite e controllare i fermi — 6 caselle in migrations/999i_la_mappa_dei_clienti_da_visitare.sql:59, nessuna regola scritta.
PRESO: @sales-ops · regola delle 6 caselle e controllo dei fermi, validati con vendite, entro 2026-12-18 · primo passo per una pipeline pulita.
### registro-imprese
TROVATO: @registro-imprese · giallo · Non far respingere i negozi veri dal controllo europeo della partita IVA (VIES) — il codice ferma il venditore se VIES dice «non valida» (app/api/kyc/start-check/route.ts:126-137), ma un forno che vende solo in città di solito non è iscritto al VIES; oggi 0 pagine chiamano il controllo.
TROVATO: @registro-imprese · niente nel campo camerale — 0 scadenze aperte, MyCity non è iscritta.
### search-relevance
TROVATO: @search-relevance · giallo · Far entrare le parole chiave dei prodotti nella ricerca del sito — l'AI scrive 3-8 parole chiave per prodotto (app/api/ai/seo/route.ts:32) ma l'indice legge solo nome e descrizione (migrations/027:366-369).
TROVATO: @search-relevance · giallo (da misurare) · Correggere il ripiego sui refusi e gli accenti — confronta col nome intero (migrazione 709:250) e non usa unaccent.
PRESO: @search-relevance · misurare ricerche a zero e parole chiave, poi proposta con backend-dev, entro 2026-12-23 · prima serve la misura del danno.
### rating-centrale-rischi
TROVATO: @rating-centrale-rischi · verde · Riscrivere il mio obiettivo da «rating valutato» a «zero segnalazioni evitabili prima di chiedere credito» (OKR-Squadra.md:214, fermo dal 1/9); lista di 5 controlli per il giorno del credito nel file.
### revops
TROVATO: @revops · verde (proposta) / giallo (adottarla) · Fissare una sola definizione di «negozio live» a 6 gradini — il Pannello conta ogni iscritto venditore (pannello/src/lib/marketplace-db.ts:338), il glossario chiede approvato + pagamenti pronti + 1 prodotto (GLOSSARIO-KPI.md:28), il piano vendite usa «attivo» per 90 giorni.
PRESO: @revops · voce del glossario e mappa dei 6 gradini all'analista entro 2026-12-18 · chiude la divergenza D4.
### revisore-conti
TROVATO: @revisore-conti · niente — non esiste un bilancio da controllare: nessuna partita IVA, ricavi 0 per la strada B, nessuna società (art. 2477 c.c. riguarda le srl).
### public-policy
TROVATO: @public-policy · verde · Aggiornare la mappa delle leggi con i decreti 208/2026 (fattorini, presunzione di dipendenza dal 2/12) e 211/2026 (prodotti difettosi, dal 9/12) e controllare il codice — fatto nel file; il registro dei rischi dice ancora che l'app «non dà turni, ordini o voti» (Rischi & Compliance.md:24).
PRESO: @public-policy · leggere alla fonte i testi dei decreti 208 e 211 entro 2026-12-18 · quando i due siti saranno sbloccati.
### retail-media
TROVATO: @retail-media · giallo · Togliere la promessa «in evidenza in categoria e in home» dalle schede Business e Premium di SDG — il sito mostra le sponsorizzate solo nella ricerca (app/search/page.tsx:585); la frase è in lib/agenzia/preventivo.ts:167 e :180.
TROVATO: @retail-media · niente sul lato ricavi — vende 1 negozio solo.
### procurement
TROVATO: @procurement · verde · Mettere in calendario le date di rinnovo dei 5 fornitori pagati (Claude, Vercel, Supabase, Hetzner, dominio) — lo scadenzario ne contiene 0 su 5 (scadenzario.json); il 30/7 il sito era già andato giù per un rinnovo mancato.
TROVATO: @procurement · verde · Togliere il sacchetto da 1,20 euro dal conto del margine per ordine — lo pagano i negozi (registro-fatti.json:1334); l'ordine singolo passa da -0,07 a +1,13 euro.
PRESO: @procurement · inserire le 5 voci dei fornitori nella bozza del calendario entro 2026-12-18 · appena Nicola legge le date.
### seller-standards
TROVATO: @seller-standards · verde · Scrivere la pagella del negozio versione 0 sui tempi che il sito già salva (accettato, pronto, rifiutato) — il mio numero oggi è «—» (OKR-Squadra.md:228).
TROVATO: @seller-standards · giallo · Controllare dove si salva chi ha annullato l'ordine — se resta solo in Stripe, ogni annullo del cliente finirebbe sulla pagella del negozio (lib/ordini/annulla.ts:483).
PRESO: @seller-standards · pagella v0 su Pane Quotidiano appena c'è la lettura del database, entro 2027-01-15 · primo valore vero del mio numero.
### reverse-logistics
TROVATO: @reverse-logistics · giallo · Allineare la pagina dei resi alla regola del 31/10 — in app/returns/page.tsx:73-74 manca «fatti su ordinazione» e ci sono «riviste e biglietti» che i Termini non hanno; le righe 61 e 108 parlano di taglie ma l'abbigliamento non si vende.
TROVATO: @reverse-logistics · verde · Preparato il conteggio di tasso di reso e motivi per il giorno della prima consegna (2 letture nel file).
### sustainability-esg
TROVATO: @sustainability-esg · verde · Misurare quante consegne partono davvero in bici — la pagina Chi siamo lo scrive (app/about/page.tsx:227) senza un numero; il dato c'è (profiles.rider_vehicle_type).
PRESO: @sustainability-esg · misura e frase onesta sulle consegne in bici entro 2026-12-18 · serve la lettura del database.
### seller-financing
TROVATO: @seller-financing · niente — 1 negozio vero, 0 incassi con carta: prestare oggi vorrebbe dire prestare al buio; tre soglie per riaprire nel file.
### rspp
TROVATO: @rspp · giallo · Mettere una seconda persona nel giro di consegna serale di Nicola — l'SOS del sito avvisa solo gli amministratori (1 solo, STATO.md:1218, probabilmente Nicola stesso); nessun contatto di emergenza nel codice; in dicembre 3 fasce su 7 sono dopo il tramonto (lib/fasce-orarie.ts:27-33). Protocollo di 7 punti nel file, costo 0 euro.
TROVATO: @rspp · giallo · Preparare la lista dei controlli sul futuro partner delle consegne (art. 26 D.Lgs 81/08) quando avrà un nome.
PRESO: @rspp · lista dei controlli sul partner delle consegne entro 2027-01-15 · prima della firma del contratto.
