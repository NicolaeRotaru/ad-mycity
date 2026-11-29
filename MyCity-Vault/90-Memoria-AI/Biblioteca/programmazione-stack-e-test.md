---
tipo: biblioteca
scaffale: programmazione-stack-e-test
data: 2026-11-28 14:27
senior: sdet
---
# Scaffale: gli strumenti esatti del sito e come si provano

**In due righe:** le regole ufficiali di Next.js, React, TypeScript, Supabase e Playwright, lette sulle versioni vere del sito. In più, come si scrive una prova che diventa rossa quando il difetto c'è.

## Il punto adesso
- **Fatto:** studiate le documentazioni ufficiali dello stack del sito e due autori sulle prove (Fowler e Google), con dieci proposte per MyCity.
- **In corso:** niente.
- **Tocca a te:** leggi la sorpresa su React 19 contro React 18 e firma le proposte segnate 🟡. I limiti dello studio stanno in fondo, sotto «Cosa non ho verificato».

## In parole semplici
Ho studiato la documentazione ufficiale degli strumenti con cui è fatto il sito (Next.js, React, TypeScript,
Supabase, Playwright) e due autori che spiegano come si costruisce un sistema di prove: Martin Fowler e Google.
La scoperta più utile è una sorpresa. Il sito gira con React 19, ma le prove dei componenti usano React 18.
Succede perché Next.js porta con sé la sua copia di React 19 e ignora la 18 scritta nel `package.json`.
La seconda: una prova vale solo se l'abbiamo vista diventare rossa almeno una volta, con il difetto rimesso apposta.

## Gli esperti e perché proprio loro
| Chi | Di cosa è esperto | Perché è autorevole | Cosa ho letto | Costo |
|---|---|---|---|---|
| Squadra di Next.js (Vercel) | Il motore del sito: pagine, cache, azioni dal server | Scrive il codice di Next.js; la documentazione è quella del rilascio 15.5 | Guida al passaggio alla 15, cache, sicurezza dei dati, installazione, prove con Playwright e Vitest | Gratis |
| Squadra di React (Meta) | Come si disegnano le schermate e quando girano gli effetti | Scrive React; react.dev è il manuale ufficiale | Effetti e pulizia, «forse non ti serve un effetto», idratazione | Gratis |
| Squadra di TypeScript (Microsoft) | Il controllo dei tipi | Scrive il compilatore | L'opzione che controlla gli elenchi vuoti | Gratis |
| Supabase | Il database Postgres, le regole di sicurezza per riga (RLS), il login | Gestisce il database del sito | Le regole RLS e come si provano, il client lato server | Gratis |
| Squadra di Playwright (Microsoft) | Le prove nel browser, dall'inizio alla fine | Scrive lo strumento che il sito usa già | Buone pratiche, attese automatiche, login riusato, ripetizioni | Gratis |
| Ham Vocke e Martin Fowler | La piramide delle prove, le prove instabili | Fowler è il riferimento mondiale sul tema da vent'anni | «The Practical Test Pyramid», «Eradicating Non-Determinism in Tests» | Gratis |
| Google (Petrović, Ivanković, Micco) | Prove a mutazione, prove instabili su scala enorme | Dati misurati su migliaia di sviluppatori | Solo i risultati di ricerca, non i testi interi | Gratis |

## Le idee, riscritte con parole nostre

### Le versioni vere
- **La versione vera sta nel lockfile, non nel `package.json`.** Da chi: misurato da me sul sito, 28/11.
  `^2.39.0` vuol dire «qualunque 2.x dalla 2.39 in su». Il lockfile ha fissato supabase-js **2.106.1**, Next
  **15.5.29**, React **18.3.1**, TypeScript **5.9.3**, Playwright **1.60.0**, Vitest **4.1.12**, @supabase/ssr **0.5.2**.
  Per MyCity: chi cerca la documentazione della 2.39 sbaglia. `getClaims()`, per esempio, è arrivato dopo la 2.39.

### Next.js 15
- **L'App Router usa una sua copia di React 19.** Da chi: documentazione di Next, pagina di installazione (fatto
  documentato): «The App Router uses React canary releases built-in [...] The Pages Router uses the React version
  you install». Per MyCity: il sito ha solo l'App Router, nessuna cartella `pages/`. In produzione gira React 19.
  Le prove unitarie che montano un componente con `react-dom/client` usano invece la 18.3.1 installata.
- **Le funzioni che leggono la richiesta sono diventate asincrone.** Da chi: guida al passaggio alla 15 (fatto).
  Quattro funzioni ora vanno attese con `await`. Sono `cookies`, `headers`, `params` e `searchParams`. Il vecchio modo funziona
  ancora per un po', con un avviso solo in sviluppo. Per MyCity: `lib/supabase/server.ts` lo fa già giusto.
- **Ci sono quattro cache, e due sopravvivono a un nuovo rilascio.** Da chi: guida alla cache (fatto). La cache dei
  dati resta anche dopo un deploy; la cache della pagina intera si svuota al deploy. Nella 15 una `fetch` senza
  opzioni non va in cache. Ma una pagina che non legge cookie né intestazioni viene disegnata una volta sola,
  alla costruzione, e resta così. Per MyCity: `app/category/[slug]/layout.tsx` dichiara `revalidate = 600`.
  Un prodotto appena caricato può non comparire nella sua categoria per 10 minuti.
- **Un aggiornamento fatto da un Route Handler non pulisce subito la cache del browser.** Da chi: guida alla cache
  (fatto): il browser «will continue to serve the previous payload» fino a un ricaricamento o alla scadenza automatica.
  Per MyCity: il sito non usa Server Actions (zero file `use server`), cambia i dati tutto da `app/api`.
  Dopo un salvataggio, la schermata deve chiamare `router.refresh()`, altrimenti mostra il dato vecchio.
- **Ogni azione dal server è una porta pubblica.** Da chi: guida alla sicurezza dei dati (fatto): una Server Action
  esportata «creates a public HTTP endpoint», anche se nessuno la importa. Vale uguale per ogni file in `app/api`.
  Ogni porta valida l'input e controlla chi sta chiamando; i segreti li legge solo lo strato che parla col database.
- **Le prove si fanno sulla versione di produzione, non su quella di sviluppo.** Da chi: guida Playwright di Next
  (opinione del produttore): «We recommend running your tests against your production code». In sviluppo le
  opzioni di cache vengono ignorate e React monta tutto due volte. Per MyCity: la CI costruisce e avvia il sito
  di produzione, ed è giusto. In locale invece `playwright.config.ts` avvia `npm run dev`, che il cliente non vede mai.
- **Vitest non sa provare i componenti server asincroni.** Da chi: guida Vitest di Next (fatto): per quelli
  «we recommend using E2E tests». Per MyCity: una pagina che legge il database dal server si prova nel browser.

### React
- **In sviluppo React monta ogni componente due volte, apposta.** Da chi: react.dev (fatto). Serve a scovare gli
  effetti che non si puliscono. In produzione succede una volta sola. La domanda giusta non è «come lo faccio
  girare una volta», ma «come lo faccio funzionare dopo il rimontaggio». Bloccarlo con un `useRef` nasconde il bug.
- **Comprare non è un effetto.** Da chi: react.dev (opinione forte degli autori). La richiesta che compra va nel
  gestore del clic, non in un `useEffect`: chi torna indietro con il browser rifarebbe l'acquisto. Per MyCity:
  il pulsante che conferma l'ordine di un cliente di Pane Quotidiano deve partire solo dal clic.
- **Due risposte possono arrivare nell'ordine sbagliato.** Da chi: react.dev (fatto). Se il cliente scrive «pane»
  in fretta, partono cinque ricerche; nessuno garantisce che «pane» arrivi per ultima. Senza la pulizia che scarta
  le risposte vecchie, la pagina può mostrare i risultati di «pa».
- **Server e browser devono disegnare la stessa cosa.** Da chi: react.dev, pagina dell'idratazione (fatto): le
  differenze sono bug e nel caso peggiore i clic finiscono «attached to the wrong elements». Cause tipiche: date,
  ore, `typeof window`. Per MyCity: il server di Vercel ragiona in UTC, il cliente a Piacenza no. Alle 8:30 di
  Piacenza il server vede le 7:30: il negozio può risultare «chiuso» sul server e «aperto» nel browser.

### TypeScript
- **`strict` non controlla gli elenchi vuoti.** Da chi: documentazione TypeScript (fatto): serve un'opzione a parte,
  `noUncheckedIndexedAccess`, che aggiunge «undefined» a ogni elemento letto per posizione. Per MyCity: il
  `tsconfig.json` ha `strict: true` ma non quella. `data[0].price` passa il controllo anche se la query non ha
  trovato nessuna riga, e a runtime il sito si rompe.
- **I tipi spariscono quando il sito gira.** Da chi: guida alla sicurezza di Next (fatto): l'input del browser va
  sempre validato, perché si cambia facilmente. Per MyCity: `zod` è già installato; i tipi da soli non bastano.

### Supabase e Postgres
- **Le regole non tolgono i permessi.** Da chi: documentazione RLS di Supabase (fatto): «Adding policies doesn't
  take those grants back». Sui progetti esistenti una tabella nuova nasce aperta anche a chi non ha fatto login.
  La chiave `service_role` scavalca ogni regola e resta solo sul server.
- **Le viste scavalcano le regole.** Da chi: Supabase (fatto). Una vista creata come amministratore restituisce
  tutte le righe che la tabella nascondeva, se non è dichiarata in modo diverso.
- **Una regola per ogni operazione.** Da chi: Supabase (opinione dei produttori). Leggere, inserire, cambiare e
  cancellare hanno regole separate. Per cambiare una riga servono due controlli: quale riga puoi toccare e come
  deve essere dopo. Senza il secondo, un negozio potrebbe intestare un ordine a un altro negozio.
- **Una scrittura bloccata non dà errore: tocca zero righe.** Da chi: Supabase (fatto, la frase più utile dello
  scaffale): «Never prove an allowed write with `lives_ok`. It passes when the write matched zero rows».
  Per MyCity: una prova che controlla solo «nessun errore» resta verde anche se non ha cambiato niente.
- **Le regole lente si sistemano con due mosse.** Da chi: Supabase (fatto). Prima mossa: un indice
  su ogni colonna che la regola filtra. Seconda: scrivere `select auth.uid()` fra parentesi. Postgres lo calcola così una volta sola.
- **Sul server non ci si fida del cookie.** Da chi: Supabase, guida al client lato server (fatto): «_Never_ trust
  `supabase.auth.getSession()` inside server code», perché il cookie si può falsificare. Si usa `getClaims()`.
  Per MyCity: 64 file usano `getUser()`, che verifica. I 2 file con `getSession()` stanno nel browser.

### Playwright
- **Si prova quello che vede il cliente.** Da chi: buone pratiche Playwright (opinione dei produttori). Si cerca un
  pulsante per il suo nome («Paga»), non per la sua classe CSS: la classe cambia a ogni ritocco grafico.
- **Le verifiche devono aspettare.** Da chi: Playwright (fatto). Scritta con `toBeVisible`, la verifica riprova fino al
  limite di tempo. Scritta con `isVisible` dentro un `expect`, guarda una volta e basta. Per questo è instabile.
- **Prima di cliccare Playwright controlla quattro cose.** Da chi: Playwright (fatto): visibile, fermo, non coperto,
  attivo. L'opzione `force: true` salta i controlli e nasconde il bug di un banner che copre il pulsante.
- **Ogni prova ha i suoi dati.** Da chi: Playwright (opinione). Il login si fa una volta e si riusa; ma se due prove
  cambiano dati sul server in parallelo, servono due utenti diversi. Il file del login contiene cookie veri:
  non entra mai nel repository.
- **Le ripetizioni nascondono le prove instabili.** Da chi: Playwright (fatto): una prova che cade e poi passa
  viene segnata «flaky», ma il risultato finale è verde. Per MyCity: in CI `retries: 2`. Nessuno vede quante
  prove sono passate al secondo tentativo, se non lo legge apposta.

### Piramide delle prove e instabilità
- **Tante prove piccole, poche prove grandi.** Da chi: Vocke su martinfowler.com (opinione molto condivisa): «The
  more high-level you get the fewer tests you should have». Per un negozio online il percorso da provare nel
  browser è uno: «searching for a product, putting it in the shopping basket and doing a checkout. That's it.»
  Per MyCity, misurato il 28/11: 2.423 file di prove unitarie, 140 prove SQL, 3 di integrazione, 13 nel browser.
- **Una prova troppo vicina al codice è un allarme che suona a vuoto.** Da chi: Vocke (opinione). Si rompe a ogni
  riordino del codice e smette di proteggere. Il caso estremo è la prova che legge il codice sorgente e ci
  cerca una parola: diventa rossa se rinomini, resta verde se il comportamento si rompe.
- **Una prova instabile è inutile e contagia le altre.** Da chi: Fowler (opinione da esperienza). Quando la squadra
  si abitua a ignorare un rosso, ignora anche quello vero. Il rimedio è la quarantena. Fowler propone un tetto: «only allow 8 tests in quarantine».
  Oppure una scadenza: «no longer than a week». Mai attese cieche: «never use bare sleeps». Si aspetta una condizione.
  L'orologio va avvolto in una funzione che la prova può sostituire.
- **Anche Google ha prove instabili.** Da chi: Google Testing Blog, 2016 (misurato, letto solo nei risultati):
  circa l'1,5% delle esecuzioni dà un risultato instabile, e circa il 16% delle prove lo è almeno un po'.
- **Una prova a mutazione dice se le prove mordono.** Da chi: Google, Petrović e altri, 2021 (misurato, letto solo
  nei risultati). Un programma inserisce un piccolo difetto, per esempio `>` al posto di `>=`. Se le prove restano
  verdi, non proteggono quella riga. All'inizio gli sviluppatori trovavano inutile l'85% dei difetti segnalati.
  Con dei filtri, quelli utili sono saliti dal 15% all'89%. Il trucco: mutare solo le righe appena cambiate.

## Cosa cambia per MyCity
Le prove non portano soldi da sole: proteggono il primo incasso. Prima le proposte sui flussi dei soldi.
1. 🟢 **Prova «doppio clic su Paga = un ordine solo» e «avviso di Stripe arrivato due volte = un pagamento solo»,**
   su staging. Cinque domande: nessuna fatica per negozio o cliente, protegge l'incasso di Pane Quotidiano subito.
2. 🟢 **Prova del fuso orario:** browser a Roma contro un server in UTC, sugli orari «aperto adesso» e sulla
   consegna. Passa: evita che un cliente trovi chiuso un negozio aperto, nessun lavoro in più per nessuno.
3. 🟡 **Regola sulle prove di sicurezza del database:** ogni scrittura permessa conta le righe toccate, ogni
   scrittura negata rilegge la riga bersaglio. Passa: protegge i dati dei negozi, zero fatica per loro.
4. 🟡 **Allineare React:** portare `react`, `react-dom` e i tipi alla 19 in un branch, così prove e produzione usano
   la stessa versione. Il deploy resta 🔴. Passa: nessun cambiamento visibile, toglie una classe di bug nascosti.
5. 🟡 **Accendere `noUncheckedIndexedAccess` in un branch** e contare gli errori; prima i file del carrello e dei
   pagamenti. Passa: evita pagine rotte quando una query non trova righe.
6. 🟢 **Prova a mutazione solo sui file dei soldi:** carrello, pagamento, bonifici ai negozi. Solo sulle righe cambiate,
   di notte o a richiesta. Passa: rende misurabile se le prove di quei file mordono davvero.
7. 🟡 **Contare le prove «flaky» in CI** dal rapporto JSON che la CI produce già, con quarantena di massimo 8 prove
   o 7 giorni. La CI è di devops-sre: propongo, non tocco. Passa: un rosso torna a voler dire qualcosa.
8. 🟢 **Prova sulla cache della categoria:** prodotto nuovo su staging, quanto ci mette a comparire. Poi si decide con
   chi segue il prodotto se 10 minuti vanno bene. Passa: un negoziante non deve pensare che il caricamento sia fallito.
9. 🟡 **In locale, prove nel browser sulla versione di produzione** (`build` + `start`) invece di `npm run dev`.
   Passa: elimina i falsi allarmi del doppio montaggio di React e della cache spenta in sviluppo.
10. 🟡 **Un controllo nel cancello che segnala le nuove prove gravi fatte solo di «leggi il codice e cerca una
    parola».** È una modifica alla macchina: serve la firma di Nicola. Passa: rende automatica l'asticella.

## Gli errori tipici di queste versioni
1. **Due React diverse.** Il `package.json` dice 18.3.1, l'App Router di Next 15 usa la sua 19. I tipi di React 18
   non conoscono `useActionState`; una prova unitaria verde con la 18 non garantisce niente sulla 19.
2. **`await` dimenticato** sulle quattro funzioni che leggono la richiesta. Oggi funziona con un avviso. La documentazione dice che il vecchio modo vale solo «temporaneamente».
3. **Pagina diventata statica per sbaglio.** Legge il catalogo senza toccare cookie o intestazioni, viene disegnata
   alla costruzione e mostra prezzi vecchi fino al deploy successivo.
4. **`revalidate` in un layout** che vale per tutte le pagine sotto: dati fino a 10 minuti vecchi, in silenzio.
5. **Salvataggio da `app/api` senza `router.refresh()`:** il negoziante salva, la pagina mostra ancora il prezzo vecchio.
6. **`getSession()` usato sul server.** Chiunque può falsificare il cookie. Sul server serve `getClaims()`. Va bene anche `getUser()`.
7. **Errore che non salta fuori.** supabase-js restituisce `{ data, error }` invece di lanciare (280 punti nel sito
   lo leggono così). Se una regola RLS filtra la riga, `error` è vuoto e `data` è un elenco vuoto.
8. **`strict` senza `noUncheckedIndexedAccess`:** `righe[0]` sembra sempre esistere.
9. **Playwright, quattro trappole.** L'`isVisible` dentro un `expect`. Poi `force: true`. Poi `waitForTimeout`. Infine i `retries`, che fanno passare un'instabilità come verde.
10. **Prove in sviluppo:** React monta tutto due volte e la cache è spenta. Un bug di cache non si vede, e una
    chiamata doppia si vede anche quando in produzione non c'è.

## Il metodo per una prova che sa cadere
La regola della casa è l'asticella. Un difetto grave nasce con una prova che cade quando lui è presente. Il metodo ha otto passi.
1. **Parti dal difetto, scritto come lo vede una persona.** Per esempio: «il negozio B prova a cambiare il prezzo
   del pane del negozio A; il prezzo resta quello». Il nome del file lo dice già. Il sito lo fa bene.
2. **Scegli il piano più basso che può vedere il difetto.** Una regola RLS si prova in SQL o con il client Supabase.
   Un calcolo si prova con una prova unitaria. Una doppia richiesta, l'ora o la cache si provano nel browser.
3. **Controlla il valore vero, non la presenza.** Non «la pagina non è vuota» ma «il totale è € 12,50». Non
   «nessun errore» ma «una riga toccata», e poi rileggi la riga.
4. **Non cercare parole nel codice sorgente.** Una ricerca di parole non può fallire come fallisce la realtà.
   Esempio vero: un difetto su «non c'è un sensore per le contestazioni della carta» è stato chiuso scrivendo la
   parola in un documento; il sensore non c'era comunque. Stima grezza del 28/11: tra 256 e 406 dei 2.423 file di
   prove unitarie leggono il codice del sito e ci cercano una frase. Non li ho separati uno per uno.
5. **Falla diventare rossa di proposito.** Togli la correzione (o rimetti il difetto a mano), lancia la prova,
   guardala fallire per il motivo giusto. Poi rimetti la correzione e guardala tornare verde. Annota quando.
   Se non è mai stata rossa, non è una prova.
6. **Niente attese cieche.** Si aspetta una condizione, con un limite di tempo, mai «aspetta 2 secondi».
7. **Rendila uguale a ogni giro.** Orologio finto, fuso orario dichiarato, dati propri per ogni prova, nessun
   legame con l'ordine in cui girano le altre.
8. **Ripetila prima di fidarti.** Nel browser: `npx playwright test <file> --repeat-each=20`. Anche un solo rosso su
   venti la manda in quarantena, con la causa da trovare.

Esempio, prova della regola «un negozio non tocca i prodotti di un altro»:
```ts
const { data, error } = await clientNegozioB
  .from('products').update({ price: 1 }).eq('id', prodottoDiA).select();
expect(error).toBeNull();
expect(data).toHaveLength(0);                     // nessuna riga toccata
const { data: riga } = await clientAdmin
  .from('products').select('price').eq('id', prodottoDiA).single();
expect(riga?.price).toBe(prezzoDiPartenza);       // la riga di A è intatta
```
Per vederla rossa: su staging si toglie per un attimo la regola di aggiornamento, e la terza verifica deve cadere.

## Regole proposte per il quaderno del senior
Testo pronto per `07-Agenti/kit/sdet-KIT.md`. NON incollato: lo decide Nicola.
```
REGOLE DALLO SCAFFALE «STACK E TEST» (28/11/2026)
1. Le versioni si leggono nel package-lock.json. Next 15 App Router = React 19 integrato, qualunque cosa dica il package.json.
2. Nessuna prova è consegnata se non l'ho vista rossa con il difetto rimesso apposta. Scrivo quando e come.
3. Mai una prova che legge il codice sorgente e cerca una parola, per un difetto grave o bloccante.
4. Scrittura permessa nel database: conto le righe toccate. Scrittura negata: rileggo la riga bersaglio.
5. Nel browser: getByRole o getByLabel, verifiche con await expect, mai force:true, mai waitForTimeout.
6. Ogni prova ha i suoi dati e il suo utente se cambia qualcosa sul server. Il file del login non va nel repository.
7. Prima di fidarmi: --repeat-each=20. Un rosso su venti = quarantena (massimo 8 prove, massimo 7 giorni).
8. Ora, fuso e date: orologio finto e fuso dichiarato; almeno una prova con server UTC e browser Europe/Rome.
9. Cache: dopo un salvataggio verifico che la schermata mostri il valore nuovo senza ricaricare la pagina.
10. Le prove nel browser vere girano sulla versione di produzione (build + start), non su npm run dev.
11. Pochi percorsi nel browser, quelli dei soldi: cerca, carrello, paga, ordine confermato, bonifico al negozio.
```

## Cosa non fa per noi
- **Le prove di contratto fra squadre (Pact e simili).** Servono quando molte squadre si passano servizi. Noi
  abbiamo un sito solo e zero dipendenti. Teniamo solo l'idea: una prova sul formato degli avvisi di Stripe.
- **Tre browser su ogni prova,** come suggerisce Next. Il sito prova già un computer con Chromium e un
  iPhone con WebKit. Un terzo browser allunga la CI senza proteggere un cliente in più.
- **La copertura in percentuale come obiettivo.** Toccare il 100% delle righe senza verifiche sui casi limite è
  il verde bugiardo. Si misura il rischio coperto.
- **La prova a mutazione su tutto il codice.** Google stessa muta solo le righe cambiate; su tutto è lenta e cara.
- **La squadra di controllo qualità separata** di cui parla Vocke: non avremo dipendenti, la fanno i senior.
- **Le API sperimentali di React per marcare i dati segreti** (Taint): utili, ma sperimentali. Prima lo strato unico
  che legge il database e i segreti.
- **Il confronto di immagini su ogni pagina.** Richiede browser e sistema identici a ogni giro: falsi rossi continui.

## Da comprare
- **Vladimir Khorikov, «Unit Testing Principles, Practices, and Patterns» (Manning, 2020).** Spiega perché una
  prova legata al codice invece che al comportamento fa più danno che bene: è il nostro problema delle prove
  che cercano parole. Il libro più pratico sul tema.
- **Dan Vanderkam, «Effective TypeScript», seconda edizione (O'Reilly, 2024).** Regole brevi su come usare i tipi
  per impedire i bug invece di decorarli. Utile al senior tech quanto a me.
- Da leggere, gratis: «Software Engineering at Google», che gli autori hanno messo online. Non l'ho letto.

## Cosa non ho verificato
- **nextjs.org non si apriva con il primo strumento.** Ho letto le stesse pagine dal repository di Next, versione
  15.5.0. Il sito usa la 15.5.29: piccole differenze sono possibili.
- **La documentazione Supabase è quella di oggi,** non quella della versione del sito. `getClaims()` esiste nella
  2.106.1, ma non ho provato che funzioni insieme a @supabase/ssr 0.5.2.
- **react.dev descrive React 19.** Le regole su effetti e idratazione valgono anche per la 18.
- **Non ho guardato dentro il sito compilato** per vedere quale React c'è davvero nel pacchetto del browser. Mi
  fido della frase della documentazione di Next.
- **I numeri di Google** (1,5%, 16%, 85%, dal 15% all'89%) li ho visti solo nei risultati di ricerca, non nei testi.
- **La stima 256-406 prove che cercano parole** è un conteggio grezzo fatto con ricerche nei file. Alcune leggono
  l'uscita di un programma appena lanciato, e quello è un controllo di comportamento.
- **I 140 file SQL** usano un banco di prova nostro (script), non pgTAP. Non ho controllato se le scritture
  permesse contano le righe.
- **Le 218 righe con `setTimeout`** nelle prove: non ho guardato quali sono attese cieche e quali timer finti.
- **Non ho lanciato nessuna prova** e non ho controllato che lo strumento di mutazione StrykerJS giri con Vitest 4.
- **La documentazione di Stripe sugli avvisi doppi** non l'ho letta in questo studio.
- **TypeScript:** ho letto una sola pagina. Il resto del manuale resta da studiare.

## Fonti
Letta davvero = testo scaricato e letto. Solo nei risultati = vista nei risultati di ricerca, testo non aperto.
1. Next.js, guida al passaggio alla 15. Letta davvero. https://raw.githubusercontent.com/vercel/next.js/v15.5.0/docs/01-app/02-guides/upgrading/version-15.mdx
2. Next.js, la cache. Letta davvero. https://raw.githubusercontent.com/vercel/next.js/v15.5.0/docs/01-app/02-guides/caching.mdx
3. Next.js, sicurezza dei dati. Letta davvero. https://raw.githubusercontent.com/vercel/next.js/v15.5.0/docs/01-app/02-guides/data-security.mdx
4. Next.js, installazione (React integrato). Letta davvero. https://raw.githubusercontent.com/vercel/next.js/v15.5.0/docs/01-app/01-getting-started/01-installation.mdx
5. Next.js, guida alle prove nel browser con Playwright. Letta davvero. https://raw.githubusercontent.com/vercel/next.js/v15.5.0/docs/01-app/02-guides/testing/playwright.mdx
6. Next.js, prove con Vitest. Letta davvero. https://raw.githubusercontent.com/vercel/next.js/v15.5.0/docs/01-app/02-guides/testing/vitest.mdx
7. React, effetti e pulizia. Letta davvero. https://raw.githubusercontent.com/reactjs/react.dev/main/src/content/learn/synchronizing-with-effects.md
8. React, «You Might Not Need an Effect». Letta davvero. https://raw.githubusercontent.com/reactjs/react.dev/main/src/content/learn/you-might-not-need-an-effect.md
9. React, idratazione. Letta davvero. https://raw.githubusercontent.com/reactjs/react.dev/main/src/content/reference/react-dom/client/hydrateRoot.md
10. TypeScript, noUncheckedIndexedAccess. Letta davvero. https://raw.githubusercontent.com/microsoft/TypeScript-Website/v2/packages/tsconfig-reference/copy/en/options/noUncheckedIndexedAccess.md
11. Supabase, regole RLS e come si provano. Letta davvero. https://raw.githubusercontent.com/supabase/supabase/master/apps/docs/content/guides/database/postgres/row-level-security.mdx
12. Supabase, creare il client sul server. Letta davvero; solo le parti su sessione e cookie. https://raw.githubusercontent.com/supabase/supabase/master/apps/docs/content/guides/auth/server-side/creating-a-client.mdx
13. Playwright, buone pratiche. Letta davvero. https://raw.githubusercontent.com/microsoft/playwright/main/docs/src/best-practices-js.md
14. Playwright, controlli prima del clic. Letta davvero. https://raw.githubusercontent.com/microsoft/playwright/main/docs/src/actionability.md
15. Playwright, login riusato. Letta davvero. https://raw.githubusercontent.com/microsoft/playwright/main/docs/src/auth.md
16. Playwright, ripetizioni e prove instabili. Letta davvero. https://raw.githubusercontent.com/microsoft/playwright/main/docs/src/test-retries-js.md
17. Ham Vocke, «The Practical Test Pyramid». Letta davvero. https://martinfowler.com/articles/practical-test-pyramid.html
18. Martin Fowler, «Eradicating Non-Determinism in Tests». Letta davvero. https://martinfowler.com/articles/nonDeterminism.html
19. Google, «Practical Mutation Testing at Scale». Solo nei risultati. https://research.google/pubs/practical-mutation-testing-at-scale-a-view-from-google/
20. Google Testing Blog, «Flaky Tests at Google and How We Mitigate Them». Solo nei risultati. https://testing.googleblog.com/2016/05/flaky-tests-at-google-and-how-we.html

Dal sito (misurati da me il 28/11, sola lettura): `package.json`, `package-lock.json`, `playwright.config.ts`,
`vitest.config.ts`, `tsconfig.json`, `.github/workflows/ci.yml`, cartella `tests/`.
