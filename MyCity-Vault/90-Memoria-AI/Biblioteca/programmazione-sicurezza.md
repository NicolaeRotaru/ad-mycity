---
tipo: biblioteca
scaffale: programmazione-sicurezza
data: 2026-11-28 14:27
senior: security
---
# Scaffale: la sicurezza di un'app web come la nostra

## In parole semplici
Ho studiato le regole di sicurezza di quattro maestri: OWASP, la comunità mondiale della sicurezza web, e i costruttori dei nostri tre strumenti, cioè Supabase, Next.js e Stripe.
La lezione più utile: la difesa vera sta nel database e all'ingresso dei soldi, non nelle pagine. Ogni tabella decide da sola chi vede quali righe. Ogni avviso di pagamento si crede solo se la firma torna.
**Cosa cambia per te:** per ora niente. Il sito lo scrive una macchina e nessuno legge il codice, quindi le regole devono diventare controlli che si accendono di rosso. Qui ce ne sono 10, più 22 domande da farsi prima di consegnare.
**Cosa devi fare:** scegliere quali delle 10 proposte far partire e se incollare le regole nel quaderno del senior. La nona tocca le chiavi vere e vuole la tua firma.
**Cosa non ho verificato:** non ho cercato difetti nel sito, come chiesto. Ho letto davvero 19 fonti; 2 pagine le ho viste solo nei risultati di ricerca e 1 non si è aperta.

## Gli esperti e perché proprio loro
| Chi | Di cosa è esperto | Perché è autorevole | Cosa ho letto | Gratis? |
|---|---|---|---|---|
| OWASP, progetto Cheat Sheet Series | Sicurezza delle applicazioni web | Fondazione senza scopo di lucro; le sue schede sono il riferimento usato da chi scrive standard e fa revisioni di sicurezza nel mondo | 9 schede: autorizzazione, IDOR, assegnazione di massa, segreti, registri, SSRF, npm, gateway di pagamento, CSRF ([indice](https://github.com/OWASP/CheatSheetSeries/tree/master/cheatsheets)) | Gratis |
| Supabase, documentazione ufficiale | Row Level Security, chiavi, login lato server | È chi costruisce il database che usiamo: descrive come si comporta davvero | 5 pagine: RLS, chiavi API, login con Next.js, lista di sicurezza per la produzione, lista generale | Gratis |
| Next.js (Vercel), documentazione e avvisi | Confine tra server e browser, Server Actions, aggiornamenti di sicurezza | È chi costruisce il framework del sito; l'avviso porta la firma di Sebastian Markbåge, del gruppo che sviluppa React | La guida sulla sicurezza dei dati e l'avviso React2Shell del 3/12/2025 | Gratis |
| Stripe, documentazione ufficiale | Webhook firmati, chiavi segrete, regole delle carte (PCI) | È il fornitore che incassa per noi; Stripe stessa è certificata ogni anno al livello più alto delle regole sulle carte | 3 pagine: webhook, guida di sicurezza dell'integrazione, buone pratiche sulle chiavi | Gratis |

## Le idee, riscritte con parole nostre
Come leggo la solidità. **Fatto tecnico**: come si comporta lo strumento, scritto da chi lo costruisce e verificabile con un test. **Incidente reale**: è successo, con una data. **Opinione**: pratica raccomandata da esperti, non misurata con un esperimento. In sicurezza nessuna di queste fonti porta esperimenti su persone: le prove sono gli incidenti.

### 1. Chi può vedere cosa
**1.1 Tutto è chiuso finché non c'è un motivo per aprirlo.** Da OWASP (scheda sull'autorizzazione). Opinione, condivisa da tutte le fonti. Vuol dire: per ogni permesso dato devi saper dire perché. Esempio: una tabella nuova dei buoni regalo nasce chiusa a tutti; poi si apre al negozio proprietario, e solo per leggere.

**1.2 Il permesso si controlla a ogni richiesta, e da un posto solo.** Da OWASP: «all'attaccante basta trovare una strada». Opinione. Nel sito il modello giusto c'è già: le rotte passano da `withAuth`, `withSellerAuth`, `withAdminAuth` in `lib/api/middleware.ts`. Una rotta nuova senza uno di questi involucri è un campanello d'allarme.

**1.3 Avere accesso agli ordini non vuol dire avere accesso a tutti gli ordini.** Da OWASP (scheda IDOR, cioè l'oggetto preso cambiando il suo numero). Opinione. Si cerca sempre «tra le cose di questo utente», mai «in tutta la tabella». Esempio: un negozio loggato cambia il numero d'ordine nell'indirizzo; deve ricevere «non trovato», non l'ordine di un altro negozio. I codici lunghi e casuali (uuid) aiutano, ma da soli non bastano.

**1.4 La prova è il test «A contro B».** Da OWASP (scheda IDOR). Opinione, ma è una prova che gira. Si creano due utenti, ognuno con le sue cose. Da A si prova a leggere, creare, modificare, cancellare ed esportare le cose di B. Nel sito esiste già: la cartella `tests/sql/rls/` contiene per esempio «un cliente non legge gli ordini di un altro».

**1.5 Un controllo nel browser non protegge niente.** Da OWASP e Next.js. Fatto tecnico. Nascondere il bottone «Rimborsa» a chi non è amministratore è solo estetica: la porta si chiude sul server.

**1.6 Quando il permesso manca, si esce puliti e senza raccontare.** Da OWASP. Opinione. Il messaggio d'errore non mostra dettagli interni (nomi di tabelle, tracce del codice), che a chi attacca servono come mappa.

### 2. La difesa nel database (Row Level Security)
**2.1 Una regola RLS è un filtro aggiunto a ogni lettura.** Da Supabase. Fatto tecnico. Vale anche quando qualcuno arriva ai dati con uno strumento diverso dal sito. Per questo è la barriera vera: Pane Quotidiano non vede gli ordini di un altro negozio nemmeno se un giorno una pagina sbaglia.

**2.2 Le serrature sono due: i permessi sulla tabella e le regole sulle righe.** Da Supabase. Fatto tecnico, ed è la sorpresa più pericolosa. Sui progetti esistenti una tabella nuova nasce con tutti i permessi dati anche ai visitatori anonimi. Le regole sulle righe non tolgono quei permessi. Quindi ogni tabella nuova deve anche togliere quello che non serve, prima di tutto la scrittura agli anonimi.

**2.3 Una regola per ogni operazione, e la modifica controlla anche il risultato.** Da Supabase. Fatto tecnico. Nella regola di modifica, `using` dice quali righe puoi toccare e `with check` dice come può diventare la riga. Senza il secondo, un negozio potrebbe spostare un suo prodotto sotto il nome di un altro negozio. In più, la modifica funziona solo se esiste anche la regola di lettura.

**2.4 Le viste saltano la RLS, se non glielo vieti.** Da Supabase. Fatto tecnico. Una vista (una tabella «calcolata») creata normalmente gira con i poteri di chi l'ha creata. Esempio: una vista «classifica dei negozi» costruita sugli ordini mostrerebbe a tutti le righe che le regole dovevano nascondere.

**2.5 Le funzioni con i poteri del creatore vanno usate apposta.** Da Supabase. Fatto tecnico. Una funzione `security definer` salta la RLS. Si usa per i controlli che servono dentro le regole, in uno schema non esposto al sito e con `search_path` vuoto, così nessuno le infila un oggetto falso.

**2.6 Il ruolo non si legge mai da dove l'utente può scrivere.** Da Supabase. Fatto tecnico. Nel token di login, `user_metadata` lo cambia l'utente stesso; `app_metadata` no. Il token poi può essere vecchio: se togli un ruolo, vale solo quando il token si rinnova.

**2.7 La chiave segreta salta ogni regola, con un'eccezione.** Da Supabase. Fatto tecnico. La chiave di servizio vede tutto; ma se la richiesta porta il login di un utente, gira come quell'utente. Quindi il client «con tutti i poteri» si usa solo dopo aver controllato chi chiama, e mai per comodità.

**2.8 Gli avvisi in tempo reale delle cancellazioni non sono filtrati.** Da Supabase (lista di sicurezza per la produzione). Fatto tecnico. Se un giorno un negozio ascolta gli ordini in diretta, l'avviso di una cancellazione non passa dalla RLS. Per i dati delicati si usa il canale con l'autorizzazione dedicata.

**2.9 Una regola non provata è una regola che non conosci.** Da Supabase: finché i test non passano, «non sai se le regole fanno quello che volevi». Opinione del costruttore. Per ogni tabella: un file di test che prova permesso e divieto, per anonimo e per utente loggato, su leggere, creare, modificare, cancellare.

**2.10 Sul server il login si verifica, non si legge.** Da Supabase (login lato server con Next.js). Fatto tecnico. Il cookie di sessione si può falsificare. `getSession()` legge il cookie senza ricontrollarlo, quindi sul server non decide mai chi sei. `getClaims()` verifica la firma del token. `getUser()` chiede conferma al server di Supabase. Il lockfile del sito ha supabase-js 2.106.1, che le ha tutte e due, anche se `package.json` scrive ancora 2.39.

### 3. Il sito: il confine tra server e browser
**3.1 Ogni rotta del server è una porta pubblica.** Da Next.js. Fatto tecnico. Una Server Action o un file `route.ts` si raggiunge con una richiesta diretta, anche se nessuna pagina lo usa. Il nostro sito usa le rotte in `app/api/` e non usa Server Actions. Per ogni rotta tre domande: chi sei, cosa puoi fare, su quale oggetto.

**3.2 Il controllo della pagina non protegge le azioni dentro la pagina.** Da Next.js. Fatto tecnico. Una pagina admin protetta non rende protetta la rotta che la pagina chiama: va ricontrollato dentro la rotta.

**3.3 Un solo strato parla col database e restituisce il minimo.** Da Next.js (lo chiama Data Access Layer). Opinione del costruttore. Gira solo sul server, controlla i permessi e restituisce oggetti ridotti. Esempio: per mostrare il nome del negozio si manda al browser il nome, non la riga intera con email e telefono del titolare.

**3.4 Il codice del server non deve poter finire nel browser.** Da Next.js. Fatto tecnico. `import 'server-only'` blocca la build se un modulo segreto viene importato da una pagina del browser. Ogni variabile che comincia con `NEXT_PUBLIC_` invece finisce nel browser, sempre.

**3.5 Tutto quello che arriva dal browser si controlla.** Da Next.js. Fatto tecnico. Moduli, parametri dell'indirizzo, intestazioni, e le cartelle tra parentesi quadre come `[id]`: sono tutti dati scritti dall'utente. Esempio da non fare: `?isAdmin=true` nell'indirizzo che apre il pannello.

**3.6 Mai cambiare dati mentre si mostra una pagina.** Da Next.js e OWASP. Fatto tecnico. Una lettura (GET) non deve mai modificare niente, perché un link in una email può farla partire a tua insaputa.

**3.7 Le rotte che cambiano dati controllano da dove arriva la richiesta.** Da Next.js e OWASP (scheda CSRF, cioè la richiesta fatta partire da un altro sito). Fatto tecnico. Le Server Actions confrontano da sole il sito di provenienza; le rotte `route.ts` no, lì va scritto. OWASP indica l'intestazione `Sec-Fetch-Site` con l'`Origin` come riserva; il cookie `SameSite` è solo un rinforzo. Nel sito il pezzo esiste già (`arrivaDaUnAltroSito`): la regola è usarlo da un posto solo.

**3.8 Quando esce un avviso critico si aggiorna subito.** Da Next.js. Incidente reale. Il 3/12/2025 l'avviso React2Shell: voto 10 su 10, esecuzione di codice da remoto sui siti Next 15 e 16 con App Router. Non c'era rimedio se non aggiornare. Chi era online senza correzione dal 4/12 doveva anche cambiare tutti i segreti. L'avviso guarda la versione di Next, non il React scritto in `package.json`: oggi il sito ha next 15.5.29, dopo la 15.5.7 che lo correggeva.

**3.9 Il corpo della richiesta non entra intero nel database.** Da OWASP (scheda sull'assegnazione di massa). Opinione. Si copiano solo i campi che l'utente può cambiare, scelti con una lista di quelli ammessi, mai con una lista di quelli vietati. Esempio: un negozio che salva il suo profilo manda anche `is_approved: true`; se il corpo finisce intero nella modifica, il negozio si è approvato da solo.

### 4. Pagamenti e webhook
**4.1 I numeri delle carte non passano mai dai nostri server.** Da Stripe. Fatto tecnico. Con le pagine e i campi di Stripe le carte le raccoglie Stripe, e i nostri obblighi restano i più leggeri (SAQ-A). Chi tocca i numeri delle carte deve rispettare più di 300 controlli. Possiamo salvare tipo di carta, ultime quattro cifre e scadenza.

**4.2 Il prezzo si ricalcola sul server.** Da OWASP (scheda sui gateway di pagamento). Opinione. Esempio: il carrello dice due pagnotte a 1 €; il server rilegge il prezzo dal database prima di creare il pagamento, perché il carrello lo scrive il browser.

**4.3 Ci si fida solo dell'avviso firmato tra server.** Da OWASP. Opinione. Il ritorno del cliente sulla pagina «grazie» si può falsificare. L'ordine diventa «pagato» solo con l'avviso di Stripe verificato, e ricontrollando importo, valuta e numero d'ordine.

**4.4 La firma si verifica con la libreria ufficiale e col testo grezzo.** Da Stripe. Fatto tecnico. Se il testo dell'avviso viene trasformato prima del controllo, la firma non torna. La tolleranza sull'orario è di 5 minuti: mai metterla a zero, perché spegne la difesa contro chi rimanda un vecchio avviso. Esempio nel sito: `lib/stripe/webhook/firma.ts` prova due segreti, quello di MyCity e quello dei conti dei negozi.

**4.5 Ogni avviso può arrivare due volte e fuori ordine.** Da Stripe. Fatto tecnico. Stripe riprova per un massimo di 3 giorni e non garantisce l'ordine. Si conservano gli identificativi degli avvisi già lavorati; l'orario dell'avviso non serve a capire l'ordine. Esempio: lo stesso «pagamento completato» arriva due volte e deve nascere un ordine solo.

**4.6 Si risponde «ricevuto» subito, poi si lavora.** Da Stripe. Fatto tecnico. Se il sito risponde tardi, Stripe considera l'avviso fallito e lo rimanda.

**4.7 Un segreto per ogni indirizzo, ascoltando solo gli eventi che servono.** Da Stripe. Fatto tecnico. Prova e produzione hanno segreti diversi. Il segreto si cambia di tanto in tanto: Stripe tiene vivo il vecchio fino a 7 giorni, così il cambio non rompe niente.

**4.8 Si dà l'allarme quando i conti non tornano.** Da OWASP. Opinione. Due casi: un ordine «pagato» senza conferma di Stripe, oppure troppi avvisi sullo stesso ordine.

### 5. I segreti
**5.1 Una chiave segreta vale come nome utente più password.** Da Stripe e Supabase. Fatto tecnico. Non si scrive mai nel codice, nemmeno del server. Non viaggia in chat, email o indirizzi web, e non si registra nei log, neanche se sembra sbagliata. Al massimo se ne tengono 6 caratteri o un'impronta (hash).

**5.2 Una chiave per ogni pezzo, col minimo dei poteri.** Da Stripe (chiavi «ristrette») e Supabase. Opinione dei fornitori. Se perde la chiave il lavoro notturno, si cambia solo quella. Esempio: chi legge soltanto le contestazioni non ha bisogno di poter fare rimborsi.

**5.3 Uno scanner di segreti prima di ogni salvataggio del codice.** Da Stripe e OWASP. Opinione, nata da incidenti: Stripe scrive che i malintenzionati scandagliano di continuo i repository pubblici. Da noi la macchina salva codice da sola, quindi lo scanner deve stare nel cancello.

**5.4 Una chiave vista dove non doveva va cambiata subito.** Da Stripe. Opinione. Anche se non sai se qualcuno l'ha usata. La procedura di cambio si prova prima del giorno in cui serve.

### 6. Le librerie degli altri
**6.1 Si installa esattamente quello che c'è nel lockfile.** Da OWASP (scheda npm). Fatto tecnico. `npm ci` si ferma se il lockfile (la lista bloccata delle versioni) e `package.json` non coincidono.

**6.2 Le librerie possono eseguire codice al momento dell'installazione.** Da OWASP. Fatto tecnico, con incidenti reali citati (eslint-scope, event-stream). Consiglio: non aggiornare il giorno stesso in cui esce una versione nuova.

**6.3 I nomi inventati dall'AI.** Da OWASP: si chiama slopsquatting. Opinione nata da attacchi osservati. Un'AI suggerisce un nome plausibile che non esiste, qualcuno lo pubblica con dentro codice cattivo. Prima di installare: il pacchetto esiste, ha una storia, ha scaricamenti veri e un repository vero?

**6.4 Gli esempi della documentazione non sono codice da produzione.** Da OWASP. Opinione con casi reali. Esempio: un controllo sull'origine scritto come `/mycity\.it/`, senza i segni di inizio e fine, accetta anche `mycity.it.sito-truffa.com`.

### 7. Registri e indirizzi scaricati dal server
**7.1 Cosa si registra.** Da OWASP (scheda sui log). Opinione. Login riusciti e falliti, accessi negati, input rifiutati, azioni degli amministratori, consensi, esportazioni di dati.

**7.2 Cosa non si registra mai.** Da OWASP. Opinione. Token, password, chiavi, dati di carta e conti, dati personali delicati. Nomi, email e telefoni si mascherano quando l'identità non serve. Per noi è anche una regola del GDPR.

**7.3 Quando il server scarica un indirizzo scelto da un utente.** Da OWASP (scheda SSRF). Opinione. Accetta solo http e https, verifica che l'indirizzo sia pubblico e non interno, e non segue i rimandi. Esempio: il ri-caricamento delle foto dei prodotti da un link esterno è il tipo di punto dove vale.

## Cosa cambia per MyCity
Nessuna di queste proposte porta incassi nuovi: proteggono quelli che già entrano. Un avviso di pagamento falso vuol dire merce consegnata senza soldi. Una fuga di dati tra negozi vuol dire perdere la fiducia del negoziante, cioè l'unico patrimonio vero.

1. 🟡 **Test «A contro B» obbligatorio per ogni tabella nuova.** Il cancello diventa rosso se una migrazione crea una tabella senza il suo test in `tests/sql/rls/`. *Cinque domande:* nessuna fatica per negozi e clienti, nessun paletto toccato; protegge la cassa da subito.
2. 🟡 **Controllo automatico sulle migrazioni.** Una tabella nuova senza la RLS accesa nello stesso file, o con la scrittura lasciata agli anonimi, accende il rosso. *Cinque domande:* invisibile a negozi e clienti; chiude la classe di difetto più grave.
3. 🟡 **Scanner di segreti nel cancello**, con le regole per le chiavi Stripe e Supabase. *Cinque domande:* zero fatica; evita il giorno in cui una chiave pubblicata svuota il conto.
4. 🟡 **Verifica di ogni libreria nuova** prima che entri, con le quattro domande dell'idea 6.3. E l'installazione segue il lockfile. *Cinque domande:* zero fatica; è il rischio tipico di un codice scritto da un'AI.
5. 🟡 **Controllo del confine server-browser.** Rosso se una pagina del browser importa un modulo con chiavi, o se una variabile `NEXT_PUBLIC_` porta nel nome SECRET o SERVICE. *Cinque domande:* zero fatica; impedisce che una chiave finisca nel telefono di tutti.
6. 🟢 **Sentinella settimanale sugli avvisi di sicurezza** di Next, React, Supabase e Stripe, più `npm audit` sulla copia del sito; un avviso critico arriva a Nicola lo stesso giorno. *Cinque domande:* sola lettura; React2Shell insegna che i giorni contano.
7. 🟡 **Le regole dei webhook diventano test che girano**: lo stesso avviso due volte fa un ordine solo; un importo diverso dall'ordine non segna «pagato». *Cinque domande:* zero fatica; protegge ogni euro incassato con la carta.
8. 🟡 **Controllo di provenienza applicato da un posto solo** a tutte le rotte che cambiano dati. Lo prova un test: manda una richiesta da un altro sito e si aspetta il rifiuto. *Cinque domande:* invisibile a chi usa il sito normalmente.
9. 🔴 **Chiavi separate per ogni pezzo, e una procedura di cambio provata.** Tocca le chiavi di produzione, quindi serve la firma di Nicola. *Cinque domande:* nessuna fatica per i negozi; riduce il danno di una fuga a un pezzo solo.
10. 🟡 **Lista dei campi che non si registrano mai**, con un test che diventa rosso se il registro riceve token, password o dati di carta. *Cinque domande:* zero fatica; tiene il sito in regola col GDPR.

## Le domande di sicurezza prima di consegnare un pezzo di codice
La risposta giusta è sempre **sì**. Un solo «no» ferma la consegna finché non è sistemato o spiegato per iscritto.

**Chi vede e chi fa cosa**
1. Ogni rotta nuova passa da un involucro di accesso (`withAuth`, `withSellerAuth`, `withAdminAuth` o simili)?
2. La rotta controlla che l'oggetto chiesto appartenga a chi chiama, e non solo che sia loggato?
3. Il ruolo e il proprietario si leggono dal server o dal database, mai da quello che manda il browser?
4. Se il permesso manca, l'errore è generico e non mostra dettagli interni?

**Database**
5. Ogni tabella nuova ha la RLS accesa nella stessa migrazione?
6. Ai visitatori anonimi sono stati tolti i permessi che non servono, prima di tutto la scrittura?
7. Ogni regola di modifica ha anche il controllo sul risultato (`with check`)?
8. Ogni vista nuova rispetta la RLS di chi la legge?
9. Ogni funzione con i poteri del creatore è in uno schema non esposto e con `search_path` vuoto?
10. C'è un test «A contro B» che gira e diventa rosso se un negozio vede le cose di un altro?

**Segreti e confine server-browser**
11. Le chiavi si leggono solo dalle variabili d'ambiente, senza nessun valore scritto nel codice?
12. I moduli che usano chiavi o la chiave di servizio hanno `import 'server-only'`?
13. Al browser arrivano solo i campi che servono alla pagina, senza righe intere del database?
14. I log del pezzo nuovo sono puliti da token, chiavi, password e dati di carta?

**Input e pagamenti**
15. Ogni input (corpo, parametri, intestazioni, `[id]`) è controllato con una lista di campi ammessi?
16. Il corpo della richiesta non finisce mai intero dentro un inserimento o una modifica del database?
17. Il prezzo e il totale si ricalcolano sul server dal database?
18. L'ordine diventa «pagato» solo dopo l'avviso firmato di Stripe, con importo, valuta e ordine ricontrollati?
19. Lo stesso avviso ricevuto due volte produce un effetto solo?
20. Le rotte che cambiano dati rifiutano le richieste partite da un altro sito, e nessuna lettura cambia dati?

**Librerie**
21. Ogni libreria nuova esiste davvero su npm, con storia, scaricamenti e repository?
22. La build installa con `npm ci` e le versioni restano quelle del lockfile?

## Regole proposte per il quaderno del senior
Testo pronto per `07-Agenti/kit/security-KIT.md`. Non l'ho incollato: lo decide Nicola.

```
## Regole dalla biblioteca (programmazione-sicurezza, 28/11/2026)
1. Deny by default: ogni tabella e ogni rotta nascono chiuse; ogni apertura ha un motivo scritto.
2. Due serrature in Supabase: RLS accesa E grant ridotti. Le policy non revocano i grant di anon.
3. UPDATE = using + with check. Viste = security_invoker. Security definer = schema privato + search_path ''.
4. Mai autorizzare con user_metadata; il ruolo vive in tabella o in app_metadata.
5. Ogni route.ts è una porta pubblica: chi sei, cosa puoi, su quale oggetto. Il controllo della pagina non vale per la rotta.
6. Moduli con chiavi: import 'server-only'. Nessuna NEXT_PUBLIC_ con SECRET/SERVICE nel nome.
7. Webhook Stripe: firma con libreria ufficiale e corpo grezzo, tolleranza mai 0, event.id salvato, importo/valuta/ordine ricontrollati, 2xx subito.
8. Prezzi e totali solo dal server. Il ritorno del browser dopo il pagamento non conta.
9. Segreti: mai nel codice, nei log, in chat o negli URL. Esposta = compromessa = ruotare subito.
10. Libreria suggerita dall'AI: prima verifica che esista e abbia storia (slopsquatting).
11. Avviso critico Next/React/Supabase/Stripe: si aggiorna in giornata; se il sito era scoperto, si ruotano i segreti.
12. Ogni regola controllabile da un programma va nel cancello come controllo rosso, non resta frase.
```

## Cosa non fa per noi
- **Casseforti di segreti da gestire in proprio** (HashiCorp Vault, moduli hardware HSM): servono persone che le curino, e noi non avremo mai dipendenti. Bastano le variabili d'ambiente della piattaforma, segnate come «sensibili».
- **Limitare le chiavi Stripe a pochi indirizzi IP**: il sito gira su server che cambiano indirizzo, e un IP fisso si paga a parte. La firma degli avvisi resta la difesa principale.
- **Una coda separata per lavorare gli avvisi di Stripe**: Stripe la consiglia per i picchi di migliaia di avvisi, noi ne abbiamo pochi. Resta valida la regola di rispondere subito.
- **Motori di permessi a parte** (i sistemi ABAC e ReBAC di cui parla OWASP): l'idea serve, il motore no. Le regole RLS «il negozio vede le sue righe» sono già permessi basati sulla relazione.
- **Le API «taint» di React per marcare i dati segreti**: sono sperimentali. Le teniamo d'occhio, ma oggi il filtro si fa nello strato che parla col database.
- **La chiave di cifratura delle Server Actions** (`NEXT_SERVER_ACTIONS_ENCRYPTION_KEY`): serve solo a chi ospita il sito su più server propri.
- **Il token anti-CSRF salvato in sessione sul server**: il sito non tiene sessioni sul server. Per noi bastano il controllo di provenienza e il cookie `SameSite`.

## Da comprare
Niente di obbligatorio: le regole che contano sono gratis (OWASP, Supabase, Next.js, Stripe). Se Nicola vuole alzare il livello, due libri. Non li ho letti: li indico per la reputazione degli autori.
- **«Web Application Security», Andrew Hoffman (O'Reilly, seconda edizione).** Insegna ad attaccare e difendere le app web moderne, con esempi vicini al nostro stack. Serve a ragionare da attaccante, la cosa che le schede insegnano meno.
- **«Threat Modeling: Designing for Security», Adam Shostack (Wiley).** Il metodo per chiedersi «cosa può andare storto?» prima di scrivere codice. Serve al senior per i lavori grossi (pagamenti, conti dei negozi).

## Cosa non ho letto o verificato
- **Non ho cercato difetti nel sito**, come chiesto. I numeri sul sito sono conteggi di file fatti con grep, non misure di copertura. Esempio: 188 file nei test parlano di RLS, ma non so quante tabelle coprono.
- **Il resoconto di Next.js sul difetto del middleware** (marzo 2025): la pagina rimanda a vercel.com, che da qui è chiuso. Ne conosco solo il senso: il middleware da solo non basta mai a proteggere una rotta.
- **Le altre schede OWASP utili**: XSS, Content Security Policy, webhook, sessioni, e lo standard di verifica ASVS. Vanno nella prossima ondata.
- **Le parti di Supabase sulle foto (Storage), sulle viste sicure e sulle regole del tempo reale** le ho viste solo nei titoli o in parte. Il nome dell'opzione per le viste (`security_invoker`) lo scrivo da conoscenza mia: la pagina rimandava a una sezione che non ho aperto.
- **Le regole di sicurezza dei conti collegati di Stripe (Connect)**, che usiamo per pagare i negozi: non lette.
- **La lista delle versioni corrette di React2Shell** l'ho letta nell'avviso ufficiale. Le pagine di terzi le ho viste solo nei risultati di ricerca.
- **Che il sito su Vercel giri davvero con next 15.5.29**: l'ho letto nel lockfile, non nel sito pubblicato.

## Fonti
Letta davvero = scaricata e letta (tutta o nelle parti indicate). Vista nei risultati = solo titolo e riassunto di una ricerca.
1. OWASP, Authorization Cheat Sheet. Letta tutta. https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Authorization_Cheat_Sheet.md
2. OWASP, Insecure Direct Object Reference Prevention. Letta in parte: verifica e rimedi. https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.md
3. OWASP, Mass Assignment. Letta in parte: soluzioni generali. https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Mass_Assignment_Cheat_Sheet.md
4. OWASP, Secrets Management. Letta in parte: ciclo di vita, rilevamento. https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Secrets_Management_Cheat_Sheet.md
5. OWASP, Logging. Letta in parte: cosa registrare, cosa escludere. https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Logging_Cheat_Sheet.md
6. OWASP, Server Side Request Forgery Prevention. Letta in parte: caso 2. https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.md
7. OWASP, NPM Security. Letta in parte: lockfile, script, slopsquatting, esempi. https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/NPM_Security_Cheat_Sheet.md
8. OWASP, Third Party Payment Gateway Integration. Letta tutta. https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Third_Party_Payment_Gateway_Integration_Cheat_Sheet.md
9. OWASP, Cross-Site Request Forgery Prevention. Letta in parte: principi, Fetch Metadata, SameSite. https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.md
10. Supabase, Row Level Security. Letta in parte: fondamenti, regole per operazione, funzioni, chiave segreta. https://supabase.com/docs/guides/database/postgres/row-level-security
11. Supabase, API keys. Letta in parte: chiavi segrete, gestione sicura. https://supabase.com/docs/guides/api/api-keys
12. Supabase, Server-side Auth per Next.js. Letta in parte: getClaims, getUser, getSession. https://supabase.com/docs/guides/auth/server-side/nextjs
13. Supabase, Production security checklist. Letta in parte: parte database. https://supabase.com/docs/guides/security/production-checklist
14. Supabase, Production checklist. Letta tutta, rimanda alla 13. https://supabase.com/docs/guides/deployment/going-into-prod
15. Next.js, How to think about data security. Letta in parte: DAL, input, Server Actions, origine, revisione. https://nextjs.org/docs/app/guides/data-security
16. Next.js, Security Advisory CVE-2025-66478. Letta tutta. https://nextjs.org/blog/CVE-2025-66478
17. Stripe, Receive Stripe events in your webhook endpoint. Letta in parte: consegna, buone pratiche, firma, replay. https://docs.stripe.com/webhooks
18. Stripe, Integration security guide. Letta in parte: PCI, TLS, CSP. https://docs.stripe.com/security/guide
19. Stripe, Best practices for managing secret API keys. Letta tutta. https://docs.stripe.com/keys-best-practices
20. Avviso GitLab e scheda Checkmarx su CVE-2025-66478. Viste solo nei risultati di ricerca. https://advisories.gitlab.com/npm/next/CVE-2025-66478/ · https://devhub.checkmarx.com/cve-details/cve-2025-66478/
21. Next.js, Postmortem CVE-2025-29927. Non aperta: rimanda a vercel.com, che da qui è chiuso. https://nextjs.org/blog/cve-2025-29927
