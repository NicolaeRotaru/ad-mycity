---
data: 2026-12-11 01:40
chi: collaudatore nuovo, lente A («sa diventare rosso?»), quarto giro
pezzo: la sveglia dei senior
verdetto: BOCCIATO
---

# La sveglia dei senior, quarto collaudo: BOCCIATO

**In breve: BOCCIATO.** Parlo della sveglia dei senior, che serve a svegliare da sola un senior quando c'è un lavoro vero per lui. Le riparazioni del terzo giro reggono. Ho però trovato due difetti gravi nuovi: tutti e due fanno tacere la sveglia senza che nessuno te lo dica.

## In parole semplici

Di cosa parlo: la sveglia dei senior serve a svegliare da sola un senior quando c'è un lavoro vero per lui. Ogni 15 minuti un guardiano su n8n decide se farlo. Quando la sveglia non parte, il guardiano deve scriverlo al canale degli avvisi errori, quello che su n8n porta il numero 99.

I difetti gravi dei giri prima non tornano. Li ho rifatti girare tutti.

- Il rifiuto dei segnali rossi della sentinella arriva al canale degli avvisi una volta sola, di giorno e di notte.
- La prova ora lascia un segno: in 24 ore di prova ho contato 6 tracce, e nessun senior svegliato.
- In 24 ore i risvegli restano al massimo 7.

Ho rotto apposta 65 regole nuove, una alla volta. In 60 casi su 65 una prova è diventata rossa, cioè se n'è accorta. Delle 5 rimaste verdi, 3 non cambiano niente nei fatti. Le altre 2 sono piccoli vuoti nelle prove, non errori nel codice.

**Primo difetto grave: il secondo guasto uguale non arriva al canale degli avvisi.**
- Un esempio. Lunedì il flusso che riceve le sveglie si spegne. Il canale degli avvisi te lo dice, e qualcuno lo riaccende.
- Giovedì si spegne di nuovo, con lo stesso errore. Questa volta il canale tace.
- I segnali rossi della sentinella non arrivano più ai senior, e tu non lo sai.
- Il motivo: il guardiano si ricorda il guasto di lunedì. Lo dimentica solo quando sveglia lui stesso un senior, e nei giorni tranquilli non succede.
- Questo difetto l'ha creato la riparazione di ieri. Prima il guardiano non vedeva proprio i guasti della sentinella.

**Secondo difetto grave: a 400 compiti in 90 giorni il guardiano si ferma, in silenzio.**
- La sveglia legge i compiti dell'Ufficio degli ultimi 90 giorni, ma al massimo 400.
- Chi ha riparato pensava che quel tetto si riempisse solo con le sveglie. Invece lo riempie ogni compito dell'Ufficio, anche i tuoi.
- Basta una media di 4 compiti e mezzo al giorno, sveglie comprese.
- Arrivata lì, la sveglia smette di guardare i lavori trovati, i passaggi fra colleghi e le promesse scadute.
- Il guardiano dei 15 minuti vive solo di quella lista: si spegne del tutto.
- Chi ha riparato ha scritto «con l'avviso». L'avviso c'è, ma resta dentro una risposta che nessuno legge: niente canale degli avvisi, niente messaggio, niente sulla pagina.

## Cosa cambia per te

Per ora la sveglia è spenta e in prova, quindi oggi non succede niente di male.

Con questi due difetti, però, il giorno che la accendi davvero potresti credere che lavori mentre è ferma. Sono proprio i guasti muti che questi quattro collaudi cercano di togliere.

Tutti e due i rimedi sono piccoli.

Il conto in token non cambia. Nel caso peggiore restano 7 risvegli in 24 ore, da circa 175 mila token l'uno: poco più di 1,2 milioni di token al giorno.

## Cosa devi fare

- **Non accendere la sveglia in vero** finché questi due difetti non sono riparati. La settimana di prova può partire: questi difetti non la toccano.
- **Rimanda il pezzo a chi l'ha costruito** con due rimedi.
  - Primo: la porta dice al guardiano quando una sveglia vera è partita dopo il guasto. Così il guardiano dimentica il guasto vecchio e ti scrive «funziona di nuovo».
  - Secondo: la lettura dei compiti non conta più i compiti normali, e il limite raggiunto arriva al canale degli avvisi una volta.
- Poi serve un quinto collaudo, solo su questi due punti. Le mie prove sono già pronte per ripeterlo.

## Cosa non ho verificato

- Non so quanti compiti passano davvero dall'Ufficio. Non ho letto il database vero, come da mandato. Per questo non so dirti se il secondo difetto arriva fra 40 giorni o fra 90.
- Non ho toccato n8n vero, Telegram vero né il Pannello vero. Ho fatto girare il codice vero su un database finto.
- Il primo difetto chiede due guasti uguali, separati da una riparazione. Non so quanto spesso il flusso dei compiti si spegne: lo stimo raro ma possibile, un paio di volte in un mese.
- Non ho letto il riquadro della pagina col login: l'ho guardato solo nel codice.

---

## Dettagli tecnici

Copie: `ad-mycity` a `76d62f8a6`, `N8N` a `b27f333`, `git status` pulito in tutte e due alla fine (ogni mutazione rimessa a posto con `git checkout`; `node_modules/node_modules` c'era già). Banco: `/tmp/claude-0/s/179154724192/scratchpad/collaudo-4/banco-a/`, copiato da `riparazione3/banco-a` coi percorsi puntati sulle mie copie. File nuovi col prefisso `r4-`. Si lancia da `banco-a` con `TMPDIR=$PWD/tmp NODE_NO_WARNINGS=1 ORA_FINTA=<iso> node --import ./orologio.mjs <file>`. Nessuna chiamata fuori, niente commit, niente push.

Prove ufficiali verdi sulle copie: `ufficio-sveglia` 37/37, `ufficio-via-ad` 12/12, `ufficio-accesso` 11/11, `ufficio-turno` 13/13, `porte-n8n-dell-ufficio` 47/47, `28c-sveglia-senior` 13/13, `21-sentinella-sveglia` 7/7, `ricarico-tiene-modalita` 9/9.

### 1. I gravi dei giri prima, rilanciati

| Difetto | Comando | Uscita vera | Regge? |
|---|---|---|---|
| G1 del primo giro (TROVATO in una sveglia) | `r-scomode-2.mjs` | `A giro 2, PR unita: niente status=200 [["operations","trovato nella risposta di una sveglia: …"]]`; `A giro 3, segnale giallo vero: SVEGLIA` | sì |
| G1-bis / A3 (registro scritto in sveglia) | `r-fame-registro.mjs`, `anello-trovato.mjs` | `28c giro 1: niente ["non si sa chi l'ha trovato…"×3]`; anello `righe nella coda: 0; invii a n8n: 0` | sì |
| M2, 24 ore mobili | da `ad-a`: `node --import ./cervello/test/hook-ts.mjs ../banco-a/r-simula-caccia.mts tutto 2026-12-10T23:00:00Z 48` (e `rosso-che-cambia`) | `{ '2026-12-11': 7, '2026-12-12': 7 }`, `massimo di risvegli in 24 ore mobili: 7` | sì |
| D1, ricarico del 21 | `bash r4-mut-n8n.sh` (D1a) e la D1b riscritta | `ROSSO \| D1a il vivo non conta`; `ROSSO \| D1b vivo illeggibile = prova` | sì |
| G1 terzo B, la prova senza traccia | `ORA_FINTA=2026-12-10T09:00:00Z … r4-e2e.mjs C` | `tracce scritte 6, righe di traccia 6, altre righe 0, invii a n8n 0`; `stati delle tracce ["annullato"]`; 28c `{"200 prova al_99=false manda=false":96}`; `subito in vero: 200 via=ad scelti=["operations","customer-success"] conti={"ultime_24_ore":0,…}` | sì |
| G2 terzo B, rossi del 21 rifiutati | `r4-e2e.mjs A` alle 10:00 e alle 23:00 | 404: `{"righe":24,"inErrore":24,"invii":24} \| 21: {"502":96} \| 28c: {"200 niente +guasto_aperto":96}`, `al 99: 1 ["giro 0: … n8n ha risposto 404. L'ultima sveglia vera non è partita (dalle 10/12, 10:00)…"]`; 500: `inErrore 96`, `al 99: 1`; di notte uguale (`dalle 10/12, 23:00`) | sì |
| m2 di prima (rosso dopo un 500) e M1 (concorrenza) | `r-502.mjs`, `concorrenza.mjs` | `min 15: status 200 SVEGLIA via ad`; `righe nella coda 1, invii a n8n 1` | sì |

Le 6 tracce della prova: la prima `operations=rosso, customer-success=giallo`, poi 5 `operations=rosso`. Sono 7 senior in 24 ore, il massimo che ammettono i tetti (3 gialli, i rossi fino a 7).

### 2. Le regole nuove rotte apposta (65 mutazioni applicate)

Script: `bash r4-mut-ad.sh` e `bash r4-mut-ad-2.sh` (10 file di prove del Pannello per ognuna), `bash r4-mut-n8n.sh` più tre riscritte a mano (tutte le prove dei flussi). Esiti in `r4-mut-ad.esito.txt`, `r4-mut-n8n.esito.txt`.

- **Traccia della prova, 13 su 14 rosse.** TP1 nessuna traccia, TP2 le tracce non contano in prova, TP3 contano anche in vero, TP4 nasce `in_attesa`, TP5 marca `[ufficio]`, TP6 `eTracciaProva` falso, TP7 e TP12 entrano nelle ultime mosse, TP8 contano negli annullati, TP9 scritta a tracce non lette, TP10 senza chiavi, TP11 il riquadro non le legge, TP14 traccia anche senza decisione. **TP13 verde (vuoto nelle prove):** `leggiRigheConMarca(MARCA_PROVA, …, 1)` al posto di `LIMITE_RIGHE` (`route.ts:121`). Con una traccia sola letta la prova non rispetta più i tetti delle 24 ore, e nessuna prova lo vede. Prova che manca: 3 tracce gialle nelle ultime 24 ore, la quarta decisione gialla in prova → scartata «tetto delle 24 ore».
- **Guasto aperto, 13 su 15 rosse.** GA1-GA13 (null, incerto/orfana/annullata che chiudono, `da` sbagliato, motivo senza parole, campo che resta sulla presa, rifiuto senza campo, 200 senza campo, ordine, pagina, riga fatta). **GA14 verde, innocuo:** il campo tolto dal 503 della coda piena; il 28c tratta il 503 come guasto lo stesso. **GA15 verde, equivalente:** le tracce non stanno mai nella lettura `SEGNO_CODA_SVEGLIA`.
- **28c, 7 su 9 rosse.** E1, E2, E4, E6, E7, E8, E9. **E3 verde (vuoto nelle prove):** tolto il `.replace(/^\s*la sveglia non è partita\s*:\s*/i, '')` (`esito-sveglia.js:55`). La prova usa `MOTIVO_404 = 'n8n ha risposto 404: flusso spento'`, senza il prefisso che la porta vera manda (`paroleNonPartita`). Il codice vero è giusto: `r4-e2e.mjs B` dà una firma sola (`[["502+ga|la sveglia non è partita: # ha risposto #",96]]`, `al 99: 1`). Prova che manca: `guasto_aperto.motivo = "la sveglia non è partita: n8n ha risposto 404"` dopo un 502 con lo stesso errore → `al_99:false`. **E5 verde, equivalente:** col guasto il ramo `if (guasto)` esce prima.
- **Promessa, 7 su 7 rosse** (PR1-PR7). **Trovatore AD, 2 su 2** (AD1, AD2). **compiti_al_limite, 7 su 7** (CL1-CL7). **--sveglia e rifiuto del 21, 9 su 9** (S1-S9). **D1, 2 su 2.**

Totale: 65 applicate, 60 rosse, 5 verdi (TP13 ed E3 vuoti nelle prove; GA14, GA15, E5 senza effetto nei fatti).

### 3. I difetti

**G-A · GRAVE · Il secondo guasto uguale non arriva al 99.**
- Comando: `ORA_FINTA=2026-12-10T09:00:00Z node --import ./orologio.mjs r4-e2e.mjs G`
- Uscita vera:
  ```
  1) 21: 502 | 28c: 200 ga=true al_99=true
  2) 28 sano: 21 200 via=ad | 28c: 200 ga=false manda=false ricordato=502|la sveglia non è partita: # ha risposto #
  3) tre giorni dopo, 288 giri del 28c senza niente: ricordato=502|la sveglia non è partita: # ha risposto # | Telegram: 0
  4) guasto 2: 21 502 «la sveglia non è partita: n8n ha risposto 404» | 28c: 200 ga={"da":"2026-12-10T09:00:01.034Z","motivo":"la sveglia non è partita: n8n ha risposto 404"} al_99=false esito=guasto già detto
     24 ore di guasto 2: al 99 in tutto 1 ["guasto 1, giro 1"]
  ```
- Perché: `esito-sveglia.js:64` azzera `sveglia_guasto` solo con `dimostra` = `corpo.via === 'ad'` sulla chiamata del 28c, o una prova. Il guasto aperto nasce dalle sveglie del 21, e il 28c non ha un suo candidato che ritenti. Al passo 2 la porta sa che il guasto è chiuso: il campo sparisce perché la sveglia del 21 è partita (`guastoAperto`, `sveglia.ts:939-952`). Il 28c però non distingue «sparito perché è partita una sveglia» da «sparito perché le righe sono uscite dalle 24 ore». Tiene la firma. Il secondo guasto ha la stessa firma, e `nuovo = firma !== prima` è falso.
- È nato con questa riparazione. Prima il 28c ricordava solo i rifiuti delle sue sveglie, e la sua sveglia ferma ritentava e chiudeva da sola il guasto con `via:"ad"`.
- Capita da solo? Sì, con tre fatti normali: il flusso 28 rifiuta (spento: 404, sempre le stesse parole), qualcuno lo ripara dopo l'avviso, nei giorni dopo il 28c non sveglia nessuno da sé. Con G-B il terzo fatto diventa certo. Il riquadro della pagina mostra «Guasto aperto dal …», ma solo a chi apre la pagina. Confidenza: certa sul meccanismo; frequenza media, non misurata.
- Rimedio: la porta aggiunge a ogni risposta l'ora dell'ultima sveglia vera partita (per esempio `ultima_partita`). Il 28c chiude il guasto ricordato, e scrive «funziona di nuovo», se quell'ora è dopo il guasto ricordato. Prova: lo scenario G, con il passo 4 che deve dare `al_99=true`.

**G-B · GRAVE · A 400 compiti in 90 giorni il 28c tace per sempre, e nessuno lo sa.**
- Comandi: da `ad-a`, `NODE_NO_WARNINGS=1 node --import ./cervello/test/hook-ts.mjs ../banco-a/r4-regole.mts`; da `banco-a`, `ORA_FINTA=2026-12-10T09:00:00Z node --import ./orologio.mjs r4-e2e.mjs D`
- Uscita vera:
  ```
  REGOLE da sole: true
  COME_LAVORA_AD + REGOLE: true
  [D 399 compiti normali in 85 giorni] porta: 200 SVEGLIA ["customer-success"] | avvisi: ["dati del marketplace non letti"]
     28c: al_99=false manda=false esito=svegliati | al 99 0, Telegram 0
  [D 400 compiti normali in 85 giorni] porta: 200 niente | avvisi: ["la lettura dei compiti dell'ufficio è arrivata al limite: … i lavori trovati non svegliano","dati del marketplace non letti"]
     28c: al_99=false manda=false esito=niente | al 99 0, Telegram 0
  ```
- Perché, in tre pezzi:
  - Il filtro della lettura lunga (`store.ts`, `leggiRigheCompitiUfficioConRighe`) ha `richiesta.ilike.*lavoro*trovato*t-*`. Il testo `REGOLE` (`compito.ts:63-70`) sta nella richiesta di ogni compito (`compito.ts:159,164,174`) e passa quel filtro da solo. Quindi entrano tutti i compiti `[ufficio]` degli ultimi 90 giorni (`GIORNI_PROMESSA_MAX + 30`), non solo quelli con righe. Lo SPEC (righe 226-228) conta 57 giorni con le sole sveglie al tetto: il conto vero è 400 compiti di ogni tipo in 90 giorni, cioè 4,4 al giorno.
  - Arrivati lì, `candidatiSveglia` (`sveglia.ts:416`) salta tutto il ramo della caccia: lavori trovati, passaggi della Sala, promesse, lavori dei dati. Il 28c chiama senza segnali, quindi da quel giro risponde sempre «niente».
  - L'avviso resta in `avvisi`: il 28c lo copia nel suo esito (`esito-sveglia.js:107`) e non lo manda a nessuno. Le esecuzioni riuscite non si salvano (`comune.mjs:62`). Il riquadro non lo mostra (`grep compiti_al_limite` trova solo `route.ts`, `caccia-server.ts`, `sveglia.ts`).
- Prima della riparazione, a 400 cadevano solo i compiti più vecchi. Ora si spegne tutta la caccia: un limite stretto è diventato un fermo completo e muto.
- Capita da solo? Sì, coi giorni che passano: le sveglie partite contano (fino a 7 compiti al giorno, 57 giorni da sole), e così i tuoi compiti e il turno. Confidenza: certa sul meccanismo (girato, e filtro provato sul testo vero); sui tempi media, perché il numero vero dei compiti non l'ho letto.
- Rimedio: nel filtro, la clausola su `richiesta` non deve passare per il solo testo delle regole. Per esempio va cercato un segno vero `t-` seguito da cifre esadecimali con l'operatore `match`; le regole hanno `t-xxxxxx`. Poi `compiti_al_limite` va al 99 una volta, come un guasto, e si vede nel riquadro. Prova: lo scenario D, a 400 compiti normali il passaggio sveglia customer-success, oppure il 99 lo sente una volta.

**Minori.**
- **m1 · Rete giù fra il Pannello e n8n: nessun guasto aperto, e il rosso si perde per 24 ore.** `r4-e2e.mjs E`: `righe {"in_attesa":1} | invii 1 | al 99 0 | Telegram 0`; `un rosso nuovo, rete ancora giù: 200 via=incerto conti={"ultime_24_ore":1,"rossi_24_ore":1,…} guasto_aperto=null`. L'invio «incerto» conta nei tetti e nel freno della stessa firma, come dice il contratto. Lo dice solo il giro degli orfani, un'ora dopo, col messaggio generico «compito rimasto senza risposta» (`esito-orfani.js`). Capita da solo: raro (certificato o rete del server n8n). Confidenza alta.
- **m2 · Il controllo del 21 guarda solo la MODALITA del 28c, al caricamento.** Non guarda se il 28c è acceso, e non ricontrolla dopo. Se più avanti si spegne il 28c su n8n, il 21 continua a svegliare e nessuno dice i rifiuti. Il LEGGIMI (passi 3 e 4) li accende tutti e due, quindi nel percorso scritto non capita. Confidenza alta.
- **m3 · Vuoti nelle prove:** TP13 ed E3, sopra.
- **Limiti dichiarati, giudicati.** (1) È G-B, più grave di come è scritto. (2) La promessa solo nel registro: `r3-promessa.mjs` dà `C registro trova + prendo: SVEGLIA`, mentre A, B e D ora tacciono (`trovato nella risposta di una sveglia`). Capita solo se un compito pubblica la memoria, contro la riga «Qui la memoria non si pubblica» delle regole: minore, lo accetto. (3) Le tracce si vedono nell'archivio dei Lavori, e anche nel flusso delle novità (`feed/route.ts`, `getLavori(30)`, «Lavoro (annullato): analisi»): solo in prova, estetico. (4) `guasto_aperto` sul 503: innocuo. `r4-e2e.mjs H`, 48 ore di 500 con un rosso del 21 e un TROVATO rosso nella caccia: `risposte {"502":384} | primo 503 al giro null | righe di sveglia 192`, `al 99: 1`.

**Strade cercate che reggono.** La stessa causa per strade diverse (502 del 28c, 200 col campo, notte) dà una firma sola: `r4-e2e.mjs B` a 10:00 e 23:00, `al 99: 1`. Il compito all'AD e il turno non svegliano più (`r3-turno.mjs`: `non si sa chi l'ha trovato`). La promessa nata nella risposta di una sveglia non sveglia più (`r3-promessa-catena.mjs`: `righe di sveglia nella coda: 1`). In vero le tracce non contano (TP3 rossa; scenario C: `conti` a 0 subito dopo la prova).

### 4. Il caso peggiore in token, 24 ore

- **7 risvegli × 175.000 = 1.225.000 token** in qualunque finestra di 24 ore. Misurato: M2 su 48 ore (7 e 7, massimo mobile 7); la prova, 7 senior in 6 tracce.
- La prova costa 0: 0 invii a n8n in 96 giri. Le sveglie rifiutate costano 0: il 28 risponde prima di far partire l'AD.
- Una gara fra due copie del server aggiunge fino a 2 senior, cioè 350.000 token. Qui non è misurabile.
- G-A e G-B non alzano il conto: tolgono risvegli dovuti, non ne aggiungono.
- Il costo dell'AD per compito resta fuori, come nello SPEC.
