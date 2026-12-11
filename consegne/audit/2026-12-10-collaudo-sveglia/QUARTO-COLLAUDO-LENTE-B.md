---
data: 2026-12-11 01:40
chi: collaudatore nuovo, lente B («nasce rotto?»), quarto giro
pezzo: la sveglia dei senior
verdetto: BOCCIATO
---

# Collaudo lente B, quarto giro: la sveglia dei senior, che serve a chiamare da solo il senior giusto

**Verdetto: BOCCIATO.** In due righe: la prova adesso si può fare senza rischi, se prima si riscrive la card. Il vero no: dopo il primo guasto i guasti successivi tacciono, e fra qualche settimana la sveglia smette di guardare i lavori trovati.

## In parole semplici

Parlo della sveglia dei senior. Serve a chiamare da sola un senior quando c'è un suo lavoro da fare adesso. Un controllo gratis bussa al Pannello ogni quarto d'ora, e il Pannello decide chi svegliare.

Le due riparazioni del giro prima funzionano il primo giorno. I due difetti gravi arrivano da soli, col passare dei giorni.

Cosa regge:
- La settimana di prova adesso lascia una traccia. In 7 giorni simulati sono nate 13 righe «avrei svegliato…».
- L'esempio della card adesso c'è: un ordine di Pane Quotidiano fermo «sveglierebbe» operations.
- Se il flusso dei compiti rifiuta, il primo guasto ti arriva. Arriva una volta sola, anche di notte.

**Primo grave: dopo il primo guasto, i guasti dopo non ti arrivano più.**
- Il primo avviso dice «ti scrivo quando torna a funzionare». Quel messaggio però non arriva quasi mai.
- Il controllo del quarto d'ora ricorda il guasto finché non sveglia qualcuno lui stesso. Questo succede di rado.
- Intanto il guasto resta in memoria. Al guasto dopo ha le stesse parole, e il controllo lo prende per «già detto».
- Per esempio, provato: martedì alle 3:00 n8n si riavvia. Alle 3:07 ti arriva l'avviso, e alle 3:15 il rosso è già passato.
- Poi, dalle 10 alle 12, il flusso dei compiti è spento. Un ordine fermo non arriva al senior delle consegne per due ore. A te non arriva niente.

**Secondo grave: col tempo la sveglia smette di guardare i lavori trovati.** Succede fra uno e tre mesi. Non lo dice a nessuno.
- Il Pannello rilegge al massimo 400 compiti, su tutti quelli degli ultimi 90 giorni. Quando ce ne sono di più, spegne tutta la sua parte.
- Si spengono i lavori trovati dai colleghi, i passaggi della Sala, le promesse scadute e i dati del sito. Restano solo i segnali della sentinella.
- L'avviso esiste, ma finisce in un posto che nessuno legge.
- Fra i compiti che conta ci sono anche i tuoi, non solo le sveglie. L'8 e il 9 dicembre ne hai dati 54. Allo stesso ritmo, il tetto dei 400 si tocca in circa tre settimane.

**Terzo grave, solo di testo: la card da firmare è rimasta indietro.**
- La card dice che la sentinella resta spenta durante la prova. Le istruzioni nuove invece la mettono in prova.
- Se si segue la card, l'ordine fermo, che è proprio il tuo esempio, non entra mai nella prova.
- La card dice anche che il «vero» non si può ancora dare. Quel motivo è stato riparato.

## Cosa cambia per te

- Oggi l'avviso di guasto ti arriva la prima volta. Dalla seconda in poi, per giorni, può tacere.
- Fra qualche settimana la sveglia guarderà solo la sentinella. La pagina però non te lo dirà.
- Una settimana di prova è sicura: non parte nessun compito e non si spende niente. Firmare la prova, con la card riscritta, non costa nulla.
- Il «vero» invece non lo darei finché i due gravi non sono riparati.

## Cosa devi fare

- Niente adesso. Ripassa il pezzo a chi l'ha costruito, con questo referto.
- Prima di firmare la prova, fai riscrivere la card come le istruzioni nuove: sentinella in prova, poi il vero.
- Una decisione tua, quando tornano le riparazioni. Vuoi un messaggio «funziona di nuovo» quando la porta lo vede da sola? La mia raccomandazione è sì.

## Cosa non ho verificato

- Non ho letto il database vero. Il ritmo dei tuoi compiti lo prendo da un documento del 9 dicembre: 54 compiti in due giorni, di lancio. Se il ritmo vero è più basso, il secondo grave arriva più tardi, verso i tre mesi.
- Non ho visto n8n vero. Non so se un ricarico del controllo ne cancella la memoria: se la cancella, il primo grave si spegne a ogni ricarico.
- Non ho aperto la pagina dal vivo. Il riquadro l'ho letto dai dati che riceve.
- Non so se chi ha riparato sta già riscrivendo la card.

---

## Dettagli tecnici

Collaudati: ad-mycity `76d62f8a6` (copia `collaudo-4/ad-b`), N8N `b27f333` (copia `collaudo-4/n8n-b`). Delta guardato: `b373e80ba..76d62f8a6` e `38cf1a6..b27f333`. Collaudatore: QA nuovo, non ha costruito né riparato. Finito il 2026-12-11 alle 01:40, ora di Piacenza.

Suite ufficiali verdi sulle copie: `porte-n8n-dell-ufficio` 47 su 47; N8N `28c` + `21-sentinella-sveglia` + `ricarico-tiene-modalita` 29 su 29.

Banco: `/tmp/claude-0/s/179154724192/scratchpad/collaudo-4/banco-b/`.
- La testa `testa.part.mjs` è presa dalle righe 1-222, 453-483 e 977-989 della suite ufficiale, puntata su `ad-b`. Ha le rotte vere, il vero `store.ts`, un database finto con `like`, `not.and` e `not.like`, e un n8n finto.
- `scenari.part.mjs` e `scenari2.part.mjs` camminano il tempo a passi di 15 minuti: il 21 al minuto :00, il 28c al :07.
- `cammina.mjs` fa passare le risposte vere della rotta nel 28c vero (`test/percorri-flusso.mjs` della copia n8n-b).

```
cd collaudo-4/banco-b && cat testa.part.mjs scenari.part.mjs scenari2.part.mjs > c4.test.mjs
cd ../ad-b && node --test ../banco-b/c4.test.mjs
cd ../banco-b && node cammina.mjs out/<scenario>-28c.json vero|prova
```

### G-A · GRAVE · Il guasto resta ricordato per sempre, e il guasto dopo non arriva al 99

**Cosa succede.**
- `esito-sveglia.js`: la memoria `sveglia_guasto` si azzera solo con `dimostra`, cioè `corpo.via === 'ad'` (una sveglia partita da QUESTA chiamata del 28c) o `corpo.prova === true`.
- Il guasto aperto però lo vede quasi sempre il 21. Il 21 riprova il rosso ogni ora (404) o ogni giro (5xx), e così è lui a chiudere il guasto. Il 28c riceve allora `200 niente` senza `guasto_aperto`, e non lo prende per una prova.
- La firma collassa tutto. Il motivo «n8n ha risposto 404» (o 500, 503) diventa `502|la sveglia non è partita: # ha risposto #`, perché anche «n8n» contiene una cifra. `leggiRispostaInvio` aggiunge il dettaglio solo se n8n manda `errore`; le pagine d'errore di n8n mandano `message`.
- Il risultato: dopo il primo guasto ogni 404 o 5xx del 28 ha la stessa firma, e va in «guasto già detto». Dura finché il 28c non sveglia qualcuno da sé. Nei miei scenari, con la caccia vuota per i 5, non è successo mai (`28c via ad: 0`).
- Il messaggio promette «ti scrivo quando torna a funzionare». In vero quella riga non parte.
- Nasce in questo giro: prima il 28c vedeva solo i suoi 502, e li chiudeva solo le sue sveglie. Ora i guasti li apre il 21 e non li chiude nessuno. Con un guasto del Pannello stesso (503, rete), la regola «un niente non dimostra» del ricollaudo dava già lo stesso effetto.

**Uscita vera.**
```
[N6] sveglie: 15/12, 03:00 errore | 15/12, 03:15 in_corso | 15/12, 10:00 errore | 15/12, 11:00 errore | 15/12, 12:00 in_corso
15/12, 03:07 al 99: «La sveglia dei senior non riesce: la sveglia non è partita: n8n ha risposto 503. L'ultima sveglia vera non è partita (dalle 15/12, 03:00) …»
TOTALE in 48 giri (vero): al 99 1, su Telegram 0 | memoria finale: {"sveglia_guasto":"502|la sveglia non è partita: # ha risposto #"}

[R2] sveglie: 15/12, 09:00 errore | 15/12, 10:00 errore | 15/12, 11:00 in_corso | 16/12, 14:30 errore | 16/12, 15:30 errore | 16/12, 16:30 errore | 16/12, 17:30 in_corso
     28c con guasto_aperto: 20 (15/12, 09:07 … 16/12, 17:22) | 28c via ad: 0
15/12, 09:07 al 99: «La sveglia dei senior non riesce: la sveglia non è partita: n8n ha risposto 404. …»
TOTALE in 144 giri (vero): al 99 1, su Telegram 0 | memoria finale: {"sveglia_guasto":"502|la sveglia non è partita: # ha risposto #"}
```
- N6: n8n riavviato alle 3:00 (un 503). L'avviso arriva alle 3:07, e il guasto è chiuso alle 3:15 dal 21. Poi il 28 resta spento dalle 9:45 alle 12:00: l'ordine fermo resta fuori per due ore, e al 99 non arriva niente.
- R2: martedì il 28 rifiuta dalle 8:45 alle 10:30, mercoledì dalle 14:00 alle 17:00. Il secondo guasto dura tre ore, con 3 rossi persi, e al 99 arrivano 0 messaggi.
- D5 (500 per 24 ore, memoria pulita): `al 99 1`, memoria finale con la stessa firma. Anche la prima volta, poi, il guasto resta lì.

**Capita da solo?** Sì. Basta un primo guasto chiuso dal 21, che è la strada normale perché il 21 riprova il rosso, e poi un altro rifiuto del 28: spento, ricaricato, n8n riavviato. Il 9/12 il 28 ha già rifiutato per un indirizzo e una chiave sbagliati. **Confidenza** 95% sul meccanismo, fatto girare. Media su quanto dura il silenzio: dipende da quanto spesso la caccia del 28c ha un lavoro per i 5.

**Rimedio, uno dei due.** La porta dica in modo esplicito che il guasto è chiuso, per esempio `ultima_partita: <ora>` dopo l'ultima rifiutata. Il 28c lo prende come prova e scrive «funziona di nuovo». Oppure la firma tenga il codice HTTP vero e il giorno, così un guasto nuovo non si confonde col vecchio.

### G-B · GRAVE · A 400 compiti la caccia si spegne tutta, e l'avviso non lo legge nessuno (limite dichiarato 1)

**Cosa succede.**
- `caccia-server.ts`: `compiti_al_limite` è vero quando la lettura lunga (`leggiRigheCompitiUfficioConRighe`, 90 giorni, 400 righe) arriva a 400.
- In `candidatiSveglia` il ramo `else if (input.compitiAlLimite)` salta TUTTO il giro sui lavori della caccia. Si fermano i lavori trovati, i passaggi della Sala, le promesse scadute e i dati del marketplace, non solo i lavori trovati. Al 28c, che porta solo la caccia, non resta niente.
- Dove va l'avviso:
  - c'è solo in `avvisi` della risposta;
  - il 28c lo mette nel suo riassunto (`esito-sveglia.js` riga 107), ma le esecuzioni riuscite non si salvano (`comune.mjs:62`, `saveDataSuccessExecution: 'none'`);
  - il riquadro (`GET /api/ufficio/sveglie`) non chiama la caccia;
  - nessun componente legge `compiti_al_limite`;
  - in prova la traccia nasce solo se c'è uno scelto, quindi l'avviso non lascia traccia neanche lì.
- Il filtro `or` della lettura lunga è largo. `risultato.ilike.*preso*`, `*presa*`, `*chiuso*`, `*chiusa*`, `*trovato*` prendono anche «compreso», «impresa», «ho trovato», «rete chiusa». Ogni sveglia e ogni turno entrano comunque, perché le REGOLE nella richiesta contengono «lavoro … TROVATO … t-».
- Quante righe ci sono già oggi senza la sveglia:
  - 54 compiti dell'Ufficio l'8 e il 9/12 (`consegne/audit/2026-12-09-chat-ufficio/analisi.md`, riga 14);
  - come stima di quanti risultati entrano, 175 testi lunghi su 251 delle consegne di dicembre (il 70%) contengono una di quelle parole;
  - la finestra di 90 giorni conta da l'8/12;
  - il conto del costruttore (57 giorni a 7 sveglie al giorno) non mette i compiti di Nicola.

**Uscita vera.**
```
[L4] 399 compiti in 58 giorni: status 200 scelti=[["customer-success","passaggio caduto nel vuoto"]] niente=false
[L4] 400 compiti in 58 giorni: status 200 scelti=[] niente=true avvisi=["la lettura dei compiti dell'ufficio è arrivata al limite: …","dati del marketplace non letti"]
[L4] riquadro: chiavi ora,registro,pilota,tetti,conti,ultime,prove | parla del limite? false
TOTALE in 1 giri (vero): al 99 0, su Telegram 0 | memoria finale: {}
proxy: 175 su 251 contengono preso|presa|chiuso|chiusa|trovato
```

**Capita da solo?** Sì, col tempo, e poi resta così finché il ritmo non scende sotto 4,4 righe al giorno. Le stime:

| Ritmo dei compiti | Righe al giorno (70% dei compiti, più 1-2 sveglie) | 400 raggiunte in |
|---|---|---|
| Come l'8-9/12, 27 al giorno | circa 20 | circa 3 settimane |
| 10 al giorno | circa 9 | circa 45 giorni |
| 5 al giorno | circa 5 | circa 80 giorni, poi per sempre |

**Confidenza** 95% sul meccanismo e sul fatto che l'avviso non si vede. 60% sui tempi: non ho letto il database.

**Rimedio.**
- La lettura lunga legga tutta la finestra, a pagine, invece di fermarsi a 400.
- Il filtro cerchi le righe vere («TROVATO:», «PRESO:», «CHIUSO:» a inizio riga), non le parole dentro le frasi.
- Al limite, l'avviso vada nel riquadro e una volta al 99.

### G-C · GRAVE di testo · La card 338 lascia la sentinella spenta durante la prova

- La card dice: «Quarto, il 21 ricaricato con `--manda`: … la SVEGLIA resta spenta. Dopo la prova: `MODALITA=vero` nel 28c, e se vuoi `SVEGLIA=accesa` nel 21.» Dice anche: «"ok 338 vero" non ancora … Prima va riparato.»
- Il LEGGIMI §28c, passo 3, dice invece: `21 … --manda --sveglia prova`. Passo 4: `28c --vero`, poi `21 --sveglia vera`.
- Chi segue la card fa la prova senza il 21. Il «Cosa cambia» della card (l'ordine fermo che sveglia operations) passa solo dal 21, quindi nella prova non compare mai. Inoltre «`SVEGLIA=accesa` nel 21» scritto a mano salta il controllo nuovo del costruttore, come avverte il LEGGIMI stesso.
- **Capita da solo?** Sì, se la card resta com'è e si esegue «ok 338 prova». **Confidenza** 90%. Si ripara riscrivendo tre righe della card.

### Le riparazioni dichiarate

| Dichiarazione | Esito | Prova |
|---|---|---|
| La prova lascia una traccia | Regge | P7: 13 tracce in 7 giorni, 0 invii a n8n, 432 chiamate del 21 tutte `200 prova` |
| Guasto muto (`guasto_aperto`, al 99 una volta, anche di notte) | Regge la prima volta, poi G-A | R2, N6, D5: `al 99 1` |
| Compito dato all'AD non sveglia | Regge | `trovatoreDi`: `testa.chi !== "AD"`; suite ufficiale verde |
| Promessa nata in una sveglia | Regge (letto) | `promessaDaSveglia` |
| Guasto lungo nella caccia (`compiti_al_limite`) | Non regge come detto: G-B | L4 |
| Testo del registro | Regge | `sveglie-senior.mjs`: «che un collega ha trovato per te» |
| «Funziona di nuovo» su un invio incerto | Regge | `presa = !guasto && corpo.via === 'ad'` |
| 21: `--sveglia` e rifiuto della sveglia vera col 28c non in vero | Regge, con un buco (m3) | sotto |

### I limiti dichiarati, giudicati

1. **400 righe:** grave, vedi G-B.
2. **Promessa scaduta solo nel registro:** minore, accettabile. Dentro un compito dell'Ufficio la memoria non si pubblica: il senior scrive PRESO nella risposta, non nel registro. La riga di registro nasce solo da una sessione col repository. E una promessa scaduta è un promemoria vero.
3. **Tracce nell'archivio della pagina Lavori:** minore. Al massimo 7 al giorno per i tetti, 1-3 nei miei giorni, e solo durante la prova. Gonfiano il numero dell'archivio (`getConteggiLavori` conta `annullato`).
4. **`guasto_aperto` sul 503 della coda piena:** innocuo. Il 28c manda al 99 il testo del 503 (`funziona` è falso), una volta.

### Difetti minori

- **m1 · Il riquadro mostra solo le ultime 10 tracce.** Dopo la settimana P7 si vedono 10 su 13; la più vecchia è di mercoledì 16/12 alle 14:00. Lunedì e martedì non ci sono, e così il primo ordine fermo. La card promette «dopo una settimana guardiamo chi avrebbe svegliato». Le altre righe stanno nell'archivio della pagina Lavori. Capita da solo: sì. Confidenza 95%.
  `[P7] riquadro lunedì dopo alle 9: prove 10 (la più vecchia 16/12/2026 alle 14:00)`
- **m2 · La prova ripete ogni giorno un lavoro della caccia che il vero sveglierebbe una volta.** La traccia non comincia con `[ufficio]`, quindi la caccia non vede il lavoro come affidato. Il passaggio della Sala di giovedì ha 4 tracce (17, 18, 19 e 20/12 alle 10:07); in vero sarebbe una sveglia sola. La prova sovrastima quanto costerebbe il vero. Capita da solo: sì. Confidenza 90%.
- **m3 · Il costruttore del 21 accetta un 28c in vero ma spento.** Controlla la MODALITA, non `active`. Uscita: `28c in vero ma SPENTO (active:false) → problemi del 21 con --sveglia vera: []`. Succede se nel passo 3 ci si scorda di accendere il 28c, o se lo si spegne dopo: i rifiuti dei rossi tornano muti. Capita da solo: solo con una dimenticanza. Confidenza 95%.
- **m4 · Un 5xx di un giro sveglia Nicola di notte.** In N6 l'avviso arriva alle 3:07, e il rosso passa alle 3:15 (regola dei 14 minuti). Per un 5xx si potrebbe aspettare il secondo rifiuto. È anche quello che accende G-A. Confidenza 90%.
- **m5 · Il lavoro trovato da un collega sveglia solo in un caso stretto.** Non svegliano i compiti dati all'AD, le stanze, il registro e il turno del 28b. Sveglia solo il compito dato a un senior preciso con «TROVATO: @collega». È una scelta prudente scritta nel contratto. Il lavoro resta nella casella, non si perde. Nota, non difetto.
- **m6 · Con il 28 a 5xx tutto il giorno nascono 96 sveglie in errore** (D5: `sveglie 96, in errore 96`). Riempiono la lettura breve dei 120 compiti dell'Ufficio, che non le filtra. Non è cambiato da prima.

### Le giornate, contate (i 5 di prova, caccia vuota salvo dove detto)

| Giornata | Telegram | Al 99 | Righe nuove | Riquadro |
|---|---|---|---|---|
| Prova (LEGGIMI: 28c e 21 in prova) | 0 | 0 | 1-3 tracce al giorno | le ultime 10 tracce |
| Passaggio al vero, lunedì alle 9:00 | 0 | 0 | 1 sveglia subito (le tracce non contano in vero) | la sveglia, sopra le tracce vecchie |
| Vero, 28 sano | 0 | 0 | una sveglia per problema, poi ferma 24 ore | le sveglie |
| Vero, 28 a 500 per 24 ore | 0 | 1, vero, alle 8:07 | 96 sveglie in errore | «Guasto aperto dal…» |
| Vero, n8n riavviato alle 3:00, poi 28 spento dalle 10 alle 12 | 0 | 1 alle 3:07, poi 0 | 5 sveglie, 3 in errore | guasto aperto dalle 10 alle 12 |
| Vero, secondo guasto dopo uno chiuso dal 21 | 0 | **0** | 3 sveglie in errore | «Guasto aperto…» solo lì |

Messaggi falsi trovati: nessuno nel testo dei messaggi. Il falso è un silenzio (G-A), più la promessa «ti scrivo quando torna» che non si mantiene.

### Accensione, passo per passo (LEGGIMI §28c)

1. Il 28 da main: non cambia modalità.
2. Il Pannello con la porta nuova: serve questo commit (tracce e `guasto_aperto`).
3. Il 28c `--manda --prova`, poi acceso a mano. Il 21 `--manda --sveglia prova`: tiene MODALITA=vero e scrive SVEGLIA=prova. Se il 28c resta spento, si vede solo il 21 (m3).
4. Il 28c `--manda --vero`, poi il 21 `--sveglia vera`, che rifiuta se il 28c non è in vero. Il controllo non guarda se il 28c è acceso (m3).
- Le tracce non cambiano niente nel passaggio al vero: la porta in vero non le legge (`tracce = r.prova ? … : []`). Il riquadro le mostra ancora per 30 giorni sotto la frase «In prova la sveglia non fa partire niente…». Le sveglie vere stanno sopra, quindi non inganna.

### Tracce

- Banco e uscite: `/tmp/claude-0/s/179154724192/scratchpad/collaudo-4/banco-b/` (`c4.test.mjs`, `cammina.mjs`, `out/*-28c.json`).
- Nessuna modifica alle copie. Il `node_modules/node_modules` non tracciato in `ad-b` c'era già alle 01:16 di Piacenza, prima di me. Nessun commit.
- Nessuna chiamata a n8n, Supabase, Telegram o Pannello veri.
