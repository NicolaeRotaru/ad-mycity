---
data: 2026-12-11 12:05
reparto: seo
tipo: consegna
notizia: n-25f0098093 (fatto seo.ambito)
base-codice: mycity main 4234c20 (sola lettura)
---

# La SEO di MyCity punta ai motori di ricerca, non a Maps

> **In due righe.** I sei lavori SEO dell'11/12 mattina restano validi per Google e Bing; si ferma solo la scheda su Maps (card 345).
> Il sito lascia già entrare tutti i motori e i lettori AI; manca solo l'avviso automatico a Bing, card nuova per gennaio.

## In parole semplici
Questa mattina, l'11/12, abbiamo messo molto peso sulla scheda di MyCity su Google Maps. Tu invece volevi i risultati di ricerca. Parli di Google, di Bing e dei motori che usano Bing, come DuckDuckGo, Ecosia e Yahoo. Contano anche i motori che rispondono con l'intelligenza artificiale.
La buona notizia: tutti e sei i lavori sulla ricerca fatti questa mattina servono proprio a questo. Va fermata solo la parte Maps.
Il sito oggi lascia entrare tutti i motori, Bing compreso, e anche i lettori dei motori con l'AI. Non c'è niente da sbloccare.
Manca una cosa sola, utile soprattutto a Bing: avvisarlo subito quando nasce una pagina nuova.

## Cosa cambia per te
La scheda Maps di MyCity resta ferma, non cancellata: non devi scegliere né il nome né l'indirizzo.
Alla visita da Pane Quotidiano non chiedi più al titolare della sua scheda Google. Restano i nomi dei prodotti e la descrizione del negozio.
Il collegamento a Search Console resta il primo passo, e porta Bing con sé in un'importazione sola.
Bing ha un riquadro che dice quando i suoi assistenti con l'AI citano le nostre pagine. Lo leggiamo insieme ai numeri di Google.

## Cosa devi fare
Una sola cosa nuova: dire «sì, la scheda Maps resta ferma» sulla card 345.
Il resto è già in coda e non cambia: collegare Search Console e Bing entro mercoledì 16/12.
Poi unire le correzioni piccole entro venerdì 18/12, e fare la visita da Pane Quotidiano entro sabato 19/12.
Più avanti, a gennaio, una card nuova: far avvisare Bing in automatico. Il testo è pronto qui sotto, la mette in coda l'AD.

## Cosa non ho verificato
Il sito vivo da qui non si apre: ho letto solo il codice, nella versione dell'11/12 mattina.
Non so se oggi Bing conosce già le nostre pagine. Lo dirà lo strumento di Bing dopo il collegamento.
L'elenco dei motori che ricevono gli avvisi automatici viene da un articolo di ottobre 2026, non da una pagina ufficiale.
Che Bing dia molto peso alla data di modifica delle pagine lo ricordo da una sua nota del 2023: non l'ho riletta oggi.
Quanto pesa Bing in Italia non l'ho misurato: nessun numero qui, lo dirà lo strumento di Bing.

---

**Dettagli tecnici**

## 1. Il lavoro dell'11/12 mattina: cosa resta e cosa era solo Maps

| Pezzo | Per i motori di ricerca | Perché |
|---|---|---|
| Card 340, Search Console + Bing Webmaster | **RESTA, è la prima** | È l'unico modo di avere numeri veri da Google e da Bing. Senza, lavoriamo alla cieca su tutti e due. |
| Card 341, descrizione di Pane Quotidiano | **RESTA** | I primi 160 caratteri diventano la meta description (`lib/queries/metadati-vetrina.ts:88`): è il testo sotto il titolo su Google *e* su Bing. |
| Card 342 / mycity#437, correzioni piccole | **RESTA** | Mappa del sito pulita (niente negozio di prova, niente `/search`, niente negozi vuoti) e regole robots: valgono per tutti i motori, la regola è `userAgent: '*'`. |
| Card 343, nomi dei 5 prodotti | **RESTA, togliere una frase** | I nomi sono il titolo della pagina su ogni motore. Va tolta solo la domanda «vuoi prendere in mano la tua scheda Google?», che è Maps. |
| Prodotti preparati dal server (frontend-dev) | **RESTA** | I motori diversi da Google eseguono il JavaScript peggio di Google: la pagina già pronta dal server conta ancora di più per Bing e per i lettori AI. |
| Link dai siti di Piacenza (pr-stampa) | **RESTA** | L'autorità del dominio conta per Google, per Bing e per le fonti che i motori AI citano. |
| Card 344, link social in fondo al sito | **RESTA** | Non è Maps: i motori leggono quei link per capire quali profili sono di MyCity. |
| Card 345, scheda Google di MyCity su Maps | **SOLO MAPS → ferma** | Vedi punto 5. |
| Parte 1 di `consegne/seo/2026-12-11-scheda-google-mycity-e-parole.md` | **SOLO MAPS → ferma** | Testo della scheda: si tiene, non si usa. |
| Parte 4 dello stesso file (messaggio a Pane Quotidiano sulla sua scheda) | **SOLO MAPS → ferma** | Non va nella visita del 19/12. |
| Parti 2 e 3 dello stesso file (parole→pagina, tipo negozio) | **RESTANO** | Titoli e schema.org servono alla ricerca, non a Maps. |
| Elenchi Apple Business Connect, Pagine Gialle, Bing Places (`consegne/elenchi-online/2026-12-11-scheda-dati-mycity-per-elenchi.md`) | **SOLO MAPS → fermi** | Sono elenchi di mappe. Attenzione al nome: **Bing Places** (mappe) è fermo, **Bing Webmaster** (ricerca) resta. File di elenchi-online: lo avvisa l'AD. |

## 2. Cosa ho controllato nel codice (mycity main 4234c20)

### a. `app/robots.ts` — vale per tutti i motori, nessun lettore AI bloccato
- `app/robots.ts:23-48`: c'è **una regola sola**, `userAgent: '*'` (riga 25), con `allow: '/'` (riga 26) e le aree private chiuse (righe 27-46). Vale per Googlebot, Bingbot, DuckDuckBot, e per ogni altro motore.
- **Nessun lettore AI è bloccato**: nel file non compaiono OAI-SearchBot, GPTBot, PerplexityBot, ClaudeBot, Google-Extended, Applebot. Tutti ricadono nella regola `*`, quindi entrano sulle stesse pagine pubbliche. Grep su `app/`, `lib/`, `middleware.ts`, `public/`: nessuna regola per nome.
- `app/robots.ts:18-21`: le anteprime Vercel chiudono tutto (`disallow: '/'`). Giusto, resta.
- `app/robots.ts:49`: `sitemap` assoluta, letta anche da Bing.
- `app/robots.ts:50`: `host: APP_URL`. È una direttiva nata per Yandex e ormai ignorata: innocua, non serve toccarla.
- Il commento in alto (`app/robots.ts:5-6`) parla solo di Googlebot, ma il codice vale per tutti. Si può correggere il commento nel ramo IndexNow, senza fretta.
- **Nessun blocco nascosto altrove.** `lib/user-agent.ts:18-19` riconosce `gptbot` e `claudebot` solo per contarli nel cruscotto admin, non li ferma. Nel `middleware.ts` lo user-agent si usa solo come seme degli esperimenti (righe 477-479); il matcher salta `sitemap` e `robots` (riga 854). `next.config.js:78-86` manda solo le intestazioni di sicurezza: nessun `X-Robots-Tag`.

**La mia raccomandazione sui lettori AI: non cambiare niente.** I lettori che portano le pagine nelle *risposte* (OAI-SearchBot per ChatGPT, PerplexityBot, Applebot, Googlebot per le risposte AI di Google) devono restare aperti: è proprio la visibilità che Nicola chiede. Chiudere i lettori che usano le pagine per *addestrare* i modelli (GPTBot, ClaudeBot, Google-Extended, CCBot) non toglie visibilità nella ricerca. Ma i testi dei prodotti sono dei negozi: se un giorno un negoziante lo chiede, la decisione passa da legale-privacy. Oggi nessuno l'ha chiesto, quindi nessuna card.

### b. `app/sitemap.ts` e `app/layout.tsx` — nessun segno di verifica
- `app/layout.tsx`: **nessun campo `verification`** (grep `verification` e `msvalidate`: zero). Non c'è il segno di Google né quello di Bing (`msvalidate.01`). Va bene così: la card 340 verifica con un record TXT sul dominio, e Bing si importa da Search Console senza segno suo.
- `app/sitemap.ts:55-56`: il commento dice già «Letta da Googlebot, Bingbot ecc.». La mappa è uguale per tutti i motori: nessuna parte specifica di un motore.
- **Il buco che pesa su Bing: niente data di modifica.** `app/sitemap.ts:44-51` spiega che `lastModified` non si scrive perché le tabelle non hanno una colonna di ultima modifica. Scelta onesta: meglio niente che una data finta. Bing però usa quella data per decidere quando ripassare (nota Bing del 2023, non riletta oggi). Senza data, l'avviso automatico del punto c diventa il modo di dire a Bing «questa pagina è nuova». Che la colonna manchi l'ho letto nel commento, non nel database.
- Altro specifico di un motore: niente. Il nome del sito è `app/layout.tsx:140` (titolo) e `:171` (siteName «MyCity»), uguali per tutti.

### c. IndexNow — conviene, ma dopo la 342 e con un disegno prudente
**Cos'è.** Un avviso che il sito manda quando una pagina nasce o cambia. Un solo invio arriva a tutti i motori che aderiscono: Bing, Yandex, Seznam, Naver e altri. Google no. Fonte dell'elenco: un articolo di ottobre 2026, non una pagina ufficiale.

**Conviene?** Sì, ma oggi poco. Con 5 prodotti e 2 negozi Bing passa comunque dalla mappa del sito, che riceve dalla card 340. Diventa utile quando i negozi caricano prodotti ogni settimana. E serve di più a noi che ad altri, perché la mappa non ha date di modifica.

**Oggi nel codice non c'è.** Grep `indexnow` su `app/`, `lib/`, `middleware.ts`, `public/`: zero risultati.

**Il disegno (solo carta, niente scritto nel codice):**
1. **La chiave.** Una stringa casuale in una variabile d'ambiente su Vercel, `INDEXNOW_KEY`. Non è un segreto: per regola deve stare anche in un file pubblico sul sito.
2. **Il file pubblico con la chiave.** Due strade. La normale: `public/<chiave>.txt`. L'alternativa: una route che restituisce la chiave letta dalla variabile, con il parametro `keyLocation` nell'invio. Il file deve stare nella radice del sito, altrimenti copre solo una sottocartella. Il matcher del middleware (`middleware.ts:854`) non salta i file `.txt`: nel ramo va provato che il file risponda 200, testo semplice, senza rimandi. Toccare `public/` o il middleware non è permesso in questa corsa: lo fa frontend-dev nel ramo.
3. **Quando avvisare.** Nel codice non c'è un punto unico dove un prodotto nasce: nessun `revalidatePath` su `/product` o `/store`, e le pagine prodotto e negozio hanno `revalidate = 0` (`app/product/[id]/layout.tsx:31`, `app/store/[id]/layout.tsx:23`). Quindi l'avviso non va agganciato al salvataggio. Va in un **lavoro a orario una volta al giorno**: `app/api/cron/indexnow/route.ts`, protetto da `CRON_SECRET` come gli altri in `app/api/cron/`, più una riga in `vercel.json` (la sezione `crons` esiste già).
4. **Cosa avvisa.** Le stesse pagine della mappa del sito, ma solo quelle nate nelle ultime 25 ore. La data di creazione c'è: `app/sitemap.ts:79-80` la legge già. Stesse esclusioni della mappa dopo la 342: niente negozio di prova (`lib/negozi-di-prova.ts`, che nasce con la 342), niente negozi vuoti. Mai pagine private.
5. **Dove.** Un solo invio a `https://api.indexnow.org/indexnow`, al massimo poche decine di indirizzi al giorno. Solo in produzione (`VERCEL_ENV === 'production'`).
6. **La prova che gira.** Un test che fallisce se l'elenco avvisato contiene il negozio di prova o una pagina chiusa da robots.

**Costo.** Circa 4 file: la libreria d'invio, la route del cron, la riga in `vercel.json`, il file o la route con la chiave. Più un test. Stima: mezza giornata di frontend-dev. Zero euro.

**Rompe qualcosa?** Rischio basso. L'invio è a parte: se fallisce non tocca né il sito né i negozi. Due rischi veri. Il primo: avvisare pagine sbagliate, come il negozio di prova. Si evita facendo prima la 342 e riusando lo stesso elenco. Il secondo: un cron in più su Vercel. Non so se il piano Vercel di MyCity ha un tetto al numero di cron: da controllare nel ramo.

### d. Bing Webmaster da Search Console — la card 340 è giusta, con due aggiunte
**Confermo:** Bing legge la stessa mappa del sito e le stesse regole robots. Bing Webmaster Tools ha l'importazione da Search Console: porta il sito già verificato e le mappe. Non serve il segno `msvalidate.01`.
**Due aggiunte per la card 340:**
1. Dopo l'importazione, in Bing Webmaster va aperto il riquadro **«AI Performance»**. È pubblico da febbraio 2026 e dice quando Copilot e i riassunti AI di Bing citano le nostre pagine. Da giugno 2026 mostra anche le domande e le pagine citate. È l'unico numero vero, oggi, sui motori con l'AI. Fonte: blog Bing, sotto.
2. Il titolo della card dice «manda a Google la mappa del sito». Meglio «a Google e a Bing», così si vede che Bing è dentro.
**Cosa non viene con l'importazione:** lo storico, perché Bing parte da zero. E, secondo una discussione Microsoft di febbraio 2026, non c'è un modo automatico di leggere i dati AI. Forse è cambiato: da verificare.

## 3. Le mosse, in ordine di ritorno

| # | Mossa | Entro | Colore | Chi | Card |
|---|---|---|---|---|---|
| 1 | Collegare Search Console, inviare la mappa, importare su Bing Webmaster, aprire «AI Performance» | mer 16/12/2026 | 🟡 | Nicola (10 minuti) | **340, già in coda**: aggiungere le due righe del punto 2.d |
| 2 | Unire le correzioni piccole: mappa pulita per tutti i motori | ven 18/12/2026 | 🟡 | Nicola unisce, una sessione esegue i test | **342, già in coda** |
| 3 | Visita da Pane Quotidiano: descrizione negozio e nomi dei 5 prodotti, **senza** la domanda sulla scheda Google | sab 19/12/2026 | 🔴 | Nicola col titolare | **341 e 343, già in coda**: togliere dalla 343 la domanda sulla scheda Google |
| 4 | Primo cruscotto con i numeri di Google **e** di Bing, AI Performance compresa | lun 28/12/2026 | 🟢 | seo (servono le schermate o l'esportazione dopo la 340) | nessuna card: è lavoro mio |
| 5 | Avviso automatico a Bing (IndexNow) nel ramo, dopo la 342 | ven 15/01/2027 | 🟡 | frontend-dev scrive, Nicola unisce | **nuova, testo sotto** |
| 6 | Rileggere i lettori AI nel cruscotto admin (`is_bot`): quali passano e su quali pagine | ven 29/01/2027 | 🟢 | seo, sola lettura | nessuna |

Grep fatto su `AZIONI-IN-ATTESA.md` per «IndexNow», «Bing Webmaster», «GPTBot», «robots»: Bing Webmaster compare solo nella 340, robots solo nella 342, IndexNow e i lettori AI in nessuna. Nessun doppione.

### Testo completo della card nuova (la mette in coda l'AD)

### 🟡 — Fai avvisare Bing in automatico quando nasce una pagina nuova del sito · @seo con @frontend-dev

**In parole semplici.** Bing, e i motori che usano i suoi risultati come DuckDuckGo, scoprono le pagine nuove solo quando ripassano dal sito. Esiste un avviso gratuito, IndexNow: il sito dice a Bing «questa pagina è nuova». Oggi il sito non lo manda.

**Cosa cambia per te.** Quando un negozio carica un prodotto, Bing lo sa il giorno dopo invece di aspettare il suo giro. Google non cambia: non usa questo avviso. Oggi, con 5 prodotti, il guadagno è piccolo. Cresce con ogni negozio che entra.

**Cosa devi fare tu.** Niente fino a gennaio. Dopo l'unione delle correzioni piccole (card 342), una sessione scrive l'avviso in un ramo del sito, con la sua prova. Tu lo unisci entro venerdì 15/01/2027.

**Cosa non ho verificato.** L'elenco dei motori che ricevono l'avviso viene da un articolo, non da una pagina ufficiale. Non so se il piano Vercel di MyCity ha un tetto al numero di lavori a orario. Il sito vivo da qui non si apre.

Cosa cambia: ogni prodotto nuovo di un negozio arriva a Bing in un giorno, senza aspettare.
Se va bene: Bing Webmaster mostra le pagine nuove indicizzate prima, e il riquadro AI Performance comincia a citarle.

Dettagli: disegno in `consegne/seo/2026-12-11-seo-motori-di-ricerca-non-maps.md` §2.c. Circa 4 file (libreria d'invio, `app/api/cron/indexnow/route.ts` con `CRON_SECRET`, riga `crons` in `vercel.json`, file chiave nella radice) più un test. Variabile `INDEXNOW_KEY` su Vercel. Solo produzione. Pagine avvisate: le stesse della mappa del sito, nate nelle ultime 25 ore, senza il negozio di prova (`lib/negozi-di-prova.ts` dopo la 342). Verificare nel ramo che il file chiave risponda 200 nonostante il matcher di `middleware.ts:854`. Dipende dalla 342. Base mycity main 4234c20.

## 4. Card 345: cosa propongo

**Tenerla ferma, non archiviarla e non cancellarla.** Il testo resta pronto: se un giorno vuoi la scheda Maps, si riparte da lì in cinque minuti.

Le parole per Nicola, da mettere sulla card al posto delle tre scelte:

> **Ferma dall'11/12.** Questa card riguarda la scheda di MyCity su Google Maps. Tu hai chiarito che volevi i risultati di ricerca di Google e degli altri motori, non Maps. Per questo la teniamo ferma: non devi scegliere né il nome né l'indirizzo. Il testo della scheda resta pronto. Se un giorno vorrai comparire anche su Maps, si riparte da qui. Fermi con lei anche Bing Places, Apple e Pagine Gialle, che sono elenchi di mappe.

Due cose collegate da sistemare nella stessa passata, le scrive l'AD:
- **Card 343:** togliere la frase «Chiedigli anche se vuole prendere in mano la sua scheda Google: il messaggio è pronto.» e il rimando alla parte 4.
- **Card 340:** le due aggiunte del punto 2.d, cioè AI Performance e «a Google e a Bing» nel titolo.

Il fatto del registro `social.profili-mycity` e il nome «MyCity» contro «MyCity Piacenza» restano aperti, ma non servono più alla 345: servono alla 344 e al sito.

## Fonti web (ricerca di questa sessione, indicativa)
- [Bing Webmaster Blog — Introducing AI Performance in Bing Webmaster Tools Public Preview (febbraio 2026)](https://blogs.bing.com/webmaster/February-2026/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview?utm_source)
- [Bing Search Blog — New AI Visibility Insights in Bing Webmaster Tools (giugno 2026)](https://blogs.bing.com/search/June-2026/New-AI-Visibility-Insights-in-Bing-Webmaster-Tools-Intents-Topics-Citation-Share-Compare)
- [eseospace — Bing Webmaster Tools and IndexNow for AI search: what's confirmed and what isn't](https://eseospace.com/blog/bing-webmaster-tools-indexnow-ai-search/) (elenco dei motori IndexNow, non ufficiale)
- [Wikipedia — IndexNow](https://en.wikipedia.org/wiki/IndexNow)
