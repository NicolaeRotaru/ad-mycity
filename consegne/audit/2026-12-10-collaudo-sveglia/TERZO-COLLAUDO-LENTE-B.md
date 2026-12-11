# Collaudo lente B, terzo giro: la sveglia dei senior dopo le regole nuove

**Verdetto: BOCCIATO.** Le riparazioni dichiarate reggono quasi tutte. Ma camminando il pezzo come lo userà la macchina ho trovato due difetti gravi che c'erano dalla nascita. Nessun collaudo prima li aveva visti.

## In parole semplici

La sveglia dei senior sveglia da sola fino a 5 senior di prova quando c'è un loro lavoro da fare adesso. Si accende in due tempi: prima una settimana di prova, poi davvero.

- **Primo grave: la settimana di prova non lascia niente da guardare.** In prova il Pannello risponde chi sveglierebbe. Quella risposta però si butta: nessun messaggio, nessuna riga, nessuna traccia su n8n.
  Per esempio: in 8 giri di prova il Pannello ha risposto «operations» 8 volte. Dopo, la pagina Ufficio diceva «Nessuna sveglia nell'ultimo mese».
- **In più, la prova non tocca il caso che ti interessa.** L'esempio della card è un ordine di Pane Quotidiano fermo da due ore. Quel caso arriva solo dalla sentinella dei dati, che in prova resta spenta.
- **Secondo grave: se il flusso dei compiti rifiuta, gli allarmi rossi della sentinella si perdono e nessuno te lo dice.** Ad avvisarti è un solo flusso, il controllo ogni quarto d'ora. Lui però non vede i segnali della sentinella.
  Per esempio: il flusso dei compiti si spegne alle 22:30 e un ordine resta fermo tutta la notte. Operations non viene svegliato. Il primo avviso ti arriva alle 07:07, dopo 10 sveglie fallite in 8 ore e mezza.
- Di giorno va uguale quando non c'è nessun altro lavoro da svegliare. In 24 ore di prova finta: zero avvisi e 24 sveglie fallite, una all'ora. L'allarme rosso non è arrivato mai.

## Cosa cambia per te

- **La card della sveglia non va firmata «in vero».** E nemmeno la prova, finché la prova non registra cosa avrebbe fatto.
- Le riparazioni dell'ultimo giro funzionano. Il falso «la sveglia funziona di nuovo» delle 22:07 non arriva più. Il filtro delle ultime sveglie non prende più quasi nessun tuo compito.
- **Una regola nuova non vale sempre.** Dice che un senior non si sveglia mai per un lavoro trovato da lui.
  Per esempio: dai un compito all'AD, e l'AD lo passa a operations, il senior delle consegne. Operations può essere svegliato per un lavoro che ha trovato lui.
- Il numero della pagina, «615 sveglie attive» su 201 senior, gonfia di un terzo. Dentro ci sono 201 sveglie su 615 descritte come «un lavoro che hai trovato tu». È proprio il caso che il codice adesso rifiuta.

## Cosa devi fare

- Niente subito. Lascia la card ferma.
- Chiedi a chi ha costruito la sveglia **due riparazioni prima della prova**:
  - la prova deve lasciare una traccia leggibile. Basta un riassunto al giorno: chi avrebbe svegliato e perché.
  - un rifiuto del flusso dei compiti deve arrivarti anche quando nasce da un segnale della sentinella. Anche di notte.
- Decidi tu se la sentinella entra nella prova. Se no, l'esempio della card si vede solo dopo il passaggio in vero.

## Cosa non ho verificato

- **Niente n8n vero, Supabase vero, Telegram vero né browser.** Ho fatto girare le rotte vere del Pannello con un database finto, e il flusso n8n vero su risposte finte.
- **Che n8n non conservi le esecuzioni riuscite** l'ho letto nelle impostazioni dei flussi. Non l'ho visto sull'istanza vera.
- **Quanto spesso la caccia non ha niente da svegliare di giorno** non lo so: i compiti veri stanno su Supabase, che non ho letto. Di notte invece il buco c'è sempre, per costruzione.
- Non so quanti dei tuoi compiti vanno all'AD: da quel numero dipende quante volte un senior si sveglia per un lavoro suo.
- La regola sulle promesse scadute l'ho letta nel codice, non l'ho provata.

---

## Dettagli tecnici

Collaudati: ad-mycity `b373e80ba` (copia `collaudo-3/ad-b`) e N8N `38cf1a6` (copia `collaudo-3/n8n-b`). Delta guardato: ad-mycity `3cdb079c4..b373e80ba`, N8N `8b66d35..38cf1a6`. Collaudatore: QA nuovo, non ha costruito né riparato. Finito il 2026-12-11 alle 00:24, ora di Piacenza.

Banco: `/tmp/claude-0/s/179154724192/scratchpad/collaudo-3/banco-b/`. La testa del banco è quella del ricollaudo (`porte-ricollaudo.test.mjs`, righe 1-189 e 420-447), puntata su `ad-b`. Rotte vere `POST /api/ufficio/sveglia` e `GET /api/ufficio/sveglie`, vero `store.ts`, database finto con `like`, n8n finto. Il 28c vero cammina con `test/percorri-flusso.mjs` (`cammina-28c.mjs`). Le suite ufficiali sono verdi sulle copie: N8N 26 su 26 (28c, 21-sveglia, ricarico), `porte-n8n-dell-ufficio` 41 su 41.

Comandi (dalla cartella `ad-b`, poi da `banco-b`):
```
node --test ../banco-b/c3.test.mjs     # A-404, A2-500, D-sano, P-prova
node --test ../banco-b/c3b.test.mjs    # T (chi trova), N (notte)
node --test ../banco-b/c3c.test.mjs    # P2 (prova con qualcuno da svegliare)
node --test ../banco-b/c3d.test.mjs    # B-404-caccia
node cammina-28c.mjs out/seq-<scenario>.json vero|prova
```

### G1 · GRAVE · La prova non registra niente, e non prova i segnali della sentinella

**Cosa succede.**
- In prova la rotta risponde `{ok:true, prova:true, scelti, scartati, richiesta}` e non scrive niente.
- Il 28c la legge in «Com'è andata»: `manda` è vero solo se il flusso torna da un guasto. Il giro finisce senza messaggi.
- Le esecuzioni riuscite non si salvano: `flussi/comune.mjs:62`, `saveDataSuccessExecution: 'none'`, usato dal 28c (`costruisci.mjs:99`, `impostazioni(errorWorkflow)`).
- La memoria del 28c tiene solo `sveglia_guasto`. Il 21 in prova tiene solo i conteggi dell'ultima risposta (`sveglia_ultima.scelti` è un numero), e li sovrascrive ogni 15 minuti.
- Il riquadro legge la coda, dove in prova non c'è niente.
- La card #338 dice invece: «Per qualche giorno il Pannello dice solo chi sveglierebbe» e «dopo una settimana di prova guardiamo chi avrebbe svegliato e perché». Lo dicono anche SPEC riga 17 e la nota del 28c.
- **Secondo lato.** Nella card la SVEGLIA del 21 resta spenta durante la prova. Dopo diventa «se vuoi SVEGLIA=accesa nel 21», e i comandi della card sono solo due, «ok 338 prova» e «ok 338 vero».
- Il «Cosa cambia» della card è un ordine di Pane Quotidiano fermo che sveglia operations. Gli ordini fermi arrivano solo dal 21: la caccia di operations ha «scorta zero», non «ordini fermi».

**Uscita vera.**
```
[P-prova] righe-sveglia: 0 (in errore 0) | invii a n8n: 0 | 21: {} | 28c: {"200":96}
[P-prova] riquadro dopo 24 ore di prova: conti {"ultime_24_ore":0,"rossi_24_ore":0,"ultima_ora":0} | ultime [] | registro {"senior":201,"attive":615,"scritte":28,...}
TOTALE in 96 giri (prova): al 99 0, su Telegram 0 | memoria finale: {"sveglia_guasto":null}
[P2] 8 giri in prova: scelti per giro operations,operations,operations,operations,operations,operations,operations,operations | righe nuove nella coda 0 | invii a n8n 0
TOTALE in 8 giri (prova): al 99 0, su Telegram 0 | memoria finale: {"sveglia_guasto":null}
```

**Capita da solo?** Sì, sempre: è il comportamento di serie della prova. **Confidenza** 95% sul fatto, il codice l'ho fatto girare. Non ho visto l'istanza n8n vera: un'impostazione globale non cambierebbe niente, perché quella del flusso vince.

**Rimedio.** Il 28c in prova tiene nella memoria le ultime decisioni e manda un riassunto al giorno. In alternativa il Pannello scrive le decisioni di prova in un file del vault. Salvare le esecuzioni riuscite del solo 28c costa 96 esecuzioni al giorno, ma lascia la lettura a n8n. Nella card, decidere se il 21 va in `SVEGLIA=prova` durante la settimana.

### G2 · GRAVE · Col 28 che rifiuta, i rossi del 21 si perdono e il 99 non lo sa

**Cosa succede.**
- Il 21 manda i segnali (`{prova, segnali}`). Se il 28 rifiuta, la rotta scrive la riga in errore e gli risponde 502.
- Il 21 non avvisa nessuno. `sveglia-esito.js` lo dice: «I guasti della porta li dice al 99 il 28c». Lo ripete il LEGGIMI, §21.
- Il 28c però chiama senza segnali. I suoi candidati sono solo quelli della caccia.
- Con la caccia senza candidati per i 5 (`scelti` vuoto, nessuno scartato `nonPartitaDaPoco`), la rotta gli risponde `200 {ok:true, niente:true}`. Questo succede anche se nella coda ci sono sveglie rifiutate da pochi minuti.
- Di notte succede sempre. I gialli della caccia sono scartati «notte», mentre il rosso, l'unico che passa di notte, viene solo dal 21.
- Le regole nuove allargano il buco: il registro dei lavori trovati e i TROVATO di un compito dato al senior stesso non svegliano più. Nel ricollaudo era proprio una riga di registro a far vedere il guasto al 28c.

**Uscita vera.**
```
[A-404]  righe-sveglia: 24 (in errore 24) | invii a n8n: 24 | 21: {"502":96} | 28c: {"200 niente":96}
         TOTALE in 96 giri (vero): al 99 0, su Telegram 0
[A2-500] righe-sveglia: 96 (in errore 96) | invii a n8n: 96 | 21: {"502":96} | 28c: {"200 niente":96}
         TOTALE in 96 giri (vero): al 99 0, su Telegram 0
[N] 28c: 200 ×34, poi 502 | primo guasto visto dal 28c al giro 34 (2026-12-11 07:07)
[N] righe-sveglia in errore prima del primo avviso possibile: 10
```
- A e A2 sono lo scenario del ricollaudo: il 21 manda ogni 15 minuti un rosso «ordini-fermi», e nella caccia c'è solo una riga di registro di customer-success.
- Lo stesso A sul codice di prima (`3cdb079c4`, `banco-b/ad-vecchio`) dava `08:07 al 99: «La sveglia dei senior non riesce: … 404 …»`. Il registro vero del vault ha 0 righe, quindi in produzione il buco c'era anche prima.
- N parte alle 22:30. Nella caccia c'è un giallo vero che sveglierebbe operations: un compito di account-negozi con «TROVATO: @operations».
- Con 5xx fisso il 21 riscrive la riga a ogni giro (rosso dopo un 5xx: 14 minuti). Sono 96 righe «non partita» al giorno, ognuna un compito dell'AD in errore nella pagina Ufficio.

**Capita da solo?** Sì, con la SVEGLIA del 21 accesa (passo previsto dopo la prova) e il 28 che rifiuta: spento, segreto cambiato, guasto. Di notte capita sempre. Di giorno capita quando la caccia non ha niente per i 5. **Confidenza** 95% sul meccanismo. Sulla frequenza di giorno, media: non ho letto i compiti veri.

**Rimedio, uno dei due.**
- Nella rotta, senza scelti, rispondere 502 se c'è una sveglia non partita nell'ultima ora, qualunque sia il candidato. Il 28c la ricorda per parole e codice e la dice una volta sola.
- Oppure il 21 manda al 99 il primo 502, con la stessa memoria «una volta sola».

### Le riparazioni dichiarate

| Dichiarazione | Esito | Prova |
|---|---|---|
| «Funziona di nuovo» solo dopo una sveglia presa o una prova | Regge, tranne «incerto» (m6) | B-404-caccia: `08:07 al 99`, poi niente in 96 giri. Nessun falso alle 22:07 |
| Mai sveglio per un lavoro trovato da me | Non regge nei compiti all'AD (m1) | C3-T, sotto |
| Promessa scaduta sveglia chi ha promesso | Letta, non provata | `sveglia.ts` 404-428 |
| Rosso dopo un 5xx aspetta un giro | Regge | A2-500: il 21 riprova ogni 15 minuti. Il costo è in G2 |
| Filtro della coda `like.[ufficio]*Sveglia*dei*senior*per*AD*partita*da*sola*` | Regge per le sveglie vere; residuo m4 | `like.mts`: `sveglia vera: true | eSveglia: true` |

### C3-T · chi trova e chi si sveglia (rotta in prova, un compito fatto con TROVATO)

```
dato a operations, TROVATO senza nome        → nessuno | operations: trovato da lui stesso
dato a operations, TROVATO @operations       → nessuno | operations: trovato da lui stesso
dato ad account-negozi, TROVATO @operations  → sveglierebbe: operations
dato all'AD, che lo affida: TROVATO @operations → sveglierebbe: operations
dato alla stanza, TROVATO @operations        → nessuno | operations: non si sa chi l'ha trovato
```

### Difetti minori

- **m1 · Un compito dato all'AD sveglia il senior per un lavoro suo.**
  - Il trovatore letto è «AD», dalla testa del compito. Le REGOLE dicono all'AD di ricopiare il TROVATO col nome del senior che l'ha scritto, quindi `@operations`, cioè chi l'ha trovato.
  - **Capita da solo?** Sì, a ogni compito all'AD girato a uno dei 5 con un TROVATO giallo o rosso. Non fa un giro chiuso: il TROVATO di una sveglia resta fuori. Costa una sveglia in più, circa 175 mila token, per un lavoro vero.
  - È il dubbio (1) dichiarato. **Confidenza** 90%.
- **m2 · «201 senior, 615 sveglie attive» non dice il vero.**
  - Dentro ci sono 201 sveglie «lavoro-trovato» col testo «un lavoro giallo o rosso che hai trovato tu e che nessuno ha preso» (`cervello/sveglie-senior.mjs:61`). Il codice ora rifiuta esattamente quel caso (`trovatoDaLui`).
  - Quelle sveglie scattano solo con un `@collega` in un compito dato a un altro senior o all'AD.
  - Sulle altre 414 non ho trovato niente da dire. Per i 5 di prova le attive sono 24, di cui 5 «lavoro-trovato».
  - **Capita da solo?** È sempre così, in pagina. Non sveglia a vuoto. **Confidenza** 95%.
- **m3 · Le stanze e il registro non svegliano mai.** Un TROVATO `@collega` in un compito di stanza ha trovatore ignoto, ed è il dubbio (2). Il registro (`lavori-trovati.mjs trova <tuo-nome>`) non sveglia nessuno. È coerente con la regola, ma un lavoro vero passato fra colleghi dentro una stanza resta nella casella. **Confidenza** 90%.
- **m4 · Filtro della coda, residuo piccolo.** Entra nella lettura un tuo compito che ricopia la testa di una sveglia, oppure che dice «Sveglia dei senior: per l'AD è partita da sola». Su 5 frasi provate, ne entrano 2. Ruba solo posti fra le 10 del riquadro; i tetti restano giusti (`eSveglia: false`). **Confidenza** 90%.
- **m5 · Il LEGGIMI lascia accendere i segnali del 21 durante la prova.** Al passo 4 dice: «Lo stesso vale per la SVEGLIA accesa nel 21: prima i passi 1 e 2». Non chiede la fine della prova. Il 21 decide da sé (`accesa` = vero), quindi chi lo legge alla lettera sveglia davvero mentre la card dice «in prova». La card invece dice «Dopo la prova». **Confidenza** 80%.
- **m6 · «Funziona di nuovo» anche quando n8n non ha confermato.**
  - Con `via: "incerto"`, cioè n8n zitto per 10 secondi, la rotta risponde `ok:true` e un `id`. Il 28c lo prende per «presa».
  - Uscita vera: `Telegram: «✅ La sveglia dei senior funziona di nuovo. Svegliati: operations (rosso: m).»` (`out/incerto.json`).
  - **Capita da solo?** Raro: serve un n8n lento subito dopo un guasto. **Confidenza** 90%.

### Le giornate, contate

| Giornata (5 di prova) | Telegram | Al 99 | Righe in errore |
|---|---|---|---|
| Prova, 24 ore | 0 | 0 | 0 |
| Vero, 28 sano, rosso del 21 | 0 | 0 | 0 (una sveglia alle 08:00, poi ferma dalla regola delle 24 ore) |
| Vero, 28 a 404, caccia senza candidati | 0 | 0 (un guasto taciuto) | 24 |
| Vero, 28 a 500, caccia senza candidati | 0 | 0 (un guasto taciuto) | 96 |
| Vero, 28 a 404, un giallo vero nella caccia | 0 | 1, vero, alle 08:07 | 24 |
| Notte dalle 22:30, 28 a 404 | 0 | 1, vero, alle 07:07 | 10 prima dell'avviso |

Falsi messaggi a Nicola trovati: nessuno nel lavoro normale. L'unico è m6, raro. Un guasto breve del Pannello in prova darebbe 1 avviso al 99 e 1 «funziona di nuovo», tutti e due veri: l'ho letto nel codice, non l'ho fatto girare.

### Accensione e ricarichi

- Il codice del ricarico non è cambiato dopo l'ultimo ricollaudo. Nel delta N8N cambiano solo `esito-sveglia.js`, una riga di testo nella nota del 28c, il LEGGIMI e le prove. D1 non l'ho rilanciato.
- L'ordine della card è 28, Pannello, 28c spento e in prova, 21 con `--manda`. Nessun passo cambia la modalità da solo.
- I buchi sono G1 (la prova non lascia niente) e m5 (il passo 4 del LEGGIMI è ambiguo).
- Il campo `provenienze` arriva al browser da `GET /api/ufficio/lavori-trovati`, dietro il login: dentro ci sono solo le prime righe dei compiti. Il dubbio (4) non è un difetto.

### Tracce

- Banco e uscite: `/tmp/claude-0/s/179154724192/scratchpad/collaudo-3/banco-b/`. Ci sono `testa.mjs`, `scenari*.part.mjs`, `c3*.test.mjs`, `cammina-28c.mjs`, `like.mts`, `out/seq-*.json`, e `ad-vecchio` estratto con `git archive 3cdb079c4`.
- Nessuna modifica alle copie, nessun commit.
- Nessuna chiamata a n8n, Supabase, Telegram o Pannello veri.
