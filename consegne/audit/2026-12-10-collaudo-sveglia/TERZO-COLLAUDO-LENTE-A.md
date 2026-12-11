---
data: 2026-12-11 00:35
chi: collaudatore nuovo, lente A («sa diventare rosso?»), terzo giro
pezzo: la sveglia dei senior
verdetto: REGGE
---

# La sveglia dei senior, terzo collaudo: REGGE

**Verdetto: REGGE.** Non ho trovato nessun difetto grave che capiti da solo nel lavoro di tutti i giorni. Ho trovato cinque difetti minori. Due di questi chiedono una tua decisione.

## In parole semplici

La sveglia è il guardiano gratuito che ogni 15 minuti guarda se c'è un lavoro urgente. Se serve, accende da solo fino a tre senior. Ogni senior acceso costa circa 175 mila token su un tetto di 1,2 milioni al giorno. Il token è l'unità con cui paghiamo il lavoro dell'intelligenza artificiale.

Due collaudi prima di me l'avevano bocciata. Il difetto più grave era questo: un senior acceso dalla sveglia scriveva un lavoro nuovo, e quel lavoro lo riaccendeva da solo, un giro dopo l'altro.

Ho rifatto quelle prove sulle copie nuove. Il giro chiuso regge: il lavoro scritto durante una sveglia non riaccende più nessuno. Un esempio vero dalla prova. Alle 11:00 operations viene acceso per un ordine fermo. Durante il lavoro scrive un lavoro nuovo. Al giro dopo la sveglia risponde «niente». Poi arriva un avviso giallo vero, e quello passa.

Poi ho rotto apposta le regole nuove con 45 modifiche finte al codice, una alla volta. In 42 casi su 45 una prova è diventata rossa, cioè se n'è accorta. Dei 3 casi rimasti verdi, 2 non cambiano niente nei fatti. Il terzo è una prova che manca su un caso raro.

Il tetto regge. In qualunque finestra di 24 ore si accendono al massimo 7 senior. Fanno 1.225.000 token, lo stesso conto del giro prima.

I cinque difetti minori, detti in breve:

- **La promessa fatta durante una sveglia riaccende il senior.** Succede quando il senior scrive il lavoro anche nel registro. Esempio della prova: il 4/12 promette di finire entro il 5/12. Il 6/12 viene riacceso e sposta la data al 7/12. Oggi viene riacceso di nuovo. La regola scritta dice che non dovrebbe succedere. Una prova scritta da chi ha riparato dice invece che una promessa sul proprio lavoro sveglia sempre. Le due regole si contraddicono.
- **Un senior si sveglia per un lavoro trovato da lui, se il compito era dato all'AD.** Succede nel turno del lunedì e nei tuoi compiti all'AD. La regola nuova dice «mai per un lavoro suo», ma qui non vale. In più quei lavori possono spendere prima delle 8:30 tutti e tre i posti gialli del giorno. Nella prova un avviso giallo vero delle 10:00 è rimasto fuori.
- **Dopo quattro giorni di guasto la sveglia dimentica cosa ha già fatto.** Il caso è il flusso che fa partire l'AD rotto per giorni, con un avviso rosso acceso. Ogni 15 minuti si scrive una riga rifiutata, cioè 96 righe al giorno. Dopo quattro giorni e mezzo quelle righe riempiono la memoria in cui la caccia legge i compiti. Nella prova, un passaggio già gestito cinque giorni prima ha riacceso customer-success.
- **Un messaggio di «funziona di nuovo» può arrivare troppo presto.** Dopo un guasto, il flusso a volte non risponde entro 10 secondi. Anche allora ti arriva «La sveglia dei senior funziona di nuovo». In quel momento non si sa se il lavoro è partito davvero.
- **Manca una prova su un caso raro.** È la promessa su un lavoro di cui non si legge il compito d'origine.

## Cosa cambia per te

La sveglia può restare accesa in prova, cioè senza svegliare nessuno davvero, come oggi. I giri che la riaccendevano da sola sono chiusi. Ho visto che le prove se ne accorgerebbero se tornassero.

Quello che resta non sfora il tetto di 7 senior al giorno: decide solo chi usa quei 7 posti. Il rischio vero è un altro. Lavori di poco conto possono passare davanti a un avviso giallo vero della sentinella, per esempio «due consegne in ritardo».

## Cosa devi fare

Due decisioni, con la mia raccomandazione per prima.

- **Le promesse fatte durante una sveglia.** Raccomando che non sveglino, come dice la regola scritta. Così si ferma ogni catena che parte da una sveglia. In alternativa le lasci svegliare, e si cancella la frase della regola che dice il contrario.
- **I posti gialli.** Raccomando di tenere sempre libero uno dei tre posti gialli per gli avvisi veri della sentinella. In alternativa, i lavori trovati nel turno del lunedì restano nella casella e li scegli tu. È quello che promette già il testo del turno.

Il resto lo sistema chi ha riparato, senza bisogno della tua firma: tre ritocchi piccoli, ognuno con la sua prova.

## Cosa non ho verificato

- Non ho chiamato niente di vero: niente flusso vero, niente database vero, niente Telegram. Tutto gira su copie e su un database finto che imita i filtri di quello vero.
- Non so quanto spesso i senior scrivono nel registro durante una sveglia. Oggi il registro è vuoto. Questo vale per la prima catena di promesse.
- Non so se un guasto di quattro giorni con un rosso acceso è probabile. Dipende da quanto in fretta si ripara il flusso dopo il primo avviso.
- La gara fra due copie del server che rispondono insieme resta aperta, come nei giri prima. Da qui non si misura.
- Il costo di circa 175 mila token per ogni senior acceso è il numero della specifica. Non l'ho misurato.

## Dettagli tecnici

Copie: `ad-mycity` a b373e80ba, `N8N` a 38cf1a6, `git status` pulito in tutte e due alla fine (ogni mutazione rimessa a posto con `git checkout`). Banco: `/tmp/claude-0/s/179154724192/scratchpad/collaudo-3/banco-a/`, copiato da `riparazione2/banco-a` con i percorsi puntati sulle mie copie; file nuovi col prefisso `r3-`. I comandi girano da `banco-a` con `TMPDIR=$PWD/tmp ORA_FINTA=2026-12-10T10:00:00Z node --import ./orologio.mjs <file>`. Senza `ORA_FINTA` il container è alle 23 UTC (00 di Piacenza) e il silenzio notturno copre i gialli. Nessuna chiamata fuori, niente commit, niente push.

Prove ufficiali, prima di tutto: `ufficio-sveglia.test.mts` 32/32, `porte-n8n-dell-ufficio.test.mjs` 41/41, `28c-sveglia-senior` 11/11, `21-sentinella-sveglia` 7/7, `ricarico-tiene-modalita` 8/8.

### 1. I gravi dei giri prima, rilanciati

| Difetto | Comando | Uscita vera adesso | Regge? |
|---|---|---|---|
| G1, la riga TROVATO della risposta di una sveglia | `node r-scomode-2.mjs` (parte A) | `A giro 2, PR unita (Y nel registro): niente status=200 [["operations","trovato nella risposta di una sveglia: …"]]` | sì |
| G1, il segnale vero dopo | `node r-scomode-2.mjs` (parte A) | `A giro 3, segnale giallo vero: SVEGLIA [["operations","s:consegne-in-ritardo:2a7f1b83","segnale della sentinella"]]` | sì |
| G1-bis / A3, la riga del registro scritta durante la sveglia | `node r-scomode-2.mjs`, `node r-fame-registro.mjs`, `node anello-trovato.mjs` | `28c giro 1: niente ["non si sa chi l'ha trovato…" ×3]`; `segnale giallo vero dopo: SVEGLIA`; anello: 6 giri `niente`, `righe nella coda: 0; invii a n8n: 0` | sì |
| M2, 24 ore mobili | `node --import ./cervello/test/hook-ts.mjs ../banco-a/r-simula-caccia.mts tutto 2026-12-10T23:00:00Z 48` (da `ad-a`) | `risvegli per giorno di Piacenza: { '2026-12-11': 7, '2026-12-12': 7 }`, `massimo di risvegli in 24 ore mobili: 7`; uguale con `rosso-che-cambia` | sì |
| D1, il ricarico del 21 e del 28c | prove `ricarico-tiene-modalita` + 2 mutazioni su `flussi/comune.mjs` | 8/8 verdi; D1a (il vivo non conta) e D1b (vivo illeggibile = prova) **rosse** | sì |
| m1 di prima, la PASSO-A della Sala | `node r-scomode-2.mjs` (parte B) | `B giro 2: SVEGLIA [["customer-success","t:t-3a2ebe","passaggio caduto nel vuoto"]]`, `B giro 3: niente status=200 []` | sì, una volta in 24 ore come dichiarato |
| m2 di prima, il rosso dopo un solo 500 | `node r-502.mjs` (parte 1) | `min 0: status 502 «… n8n ha risposto 500»`, `min 15: status 200 SVEGLIA via ad` | sì |
| M1, due chiamate insieme | `node concorrenza.mjs` | `righe nella coda 1, invii a n8n 1`; `21 e 28c insieme: … 2 senior … contro il tetto dell'ora di 2` | sì |
| N30 | mutazione `if (ultimo) {` in `route.ts:133` | **rossa**: `m3 · una sveglia rifiutata 2 ore fa e nessuno da svegliare: 200 «niente»` | sì |

### 2. Le regole nuove rotte apposta (45 mutazioni)

Script: `bash r3-mutazioni.sh`, `bash r3-mutazioni-b.sh`, `bash r3-mutazioni-n8n.sh` (esiti in `r3-mutazioni.esito.txt`). Ognuna lancia 10 file di prove del Pannello o tutte le prove dei flussi, poi `git checkout`.

- **Trovatore, 14 su 14 rosse.** T1 la fonte da sveglia non ferma, T2 l'origine ignota non ferma, T3 conta anche lui stesso, T4 «trovato da lui» sveglia, T5 trovatore ignoto sveglia (G1-bis torna), T6 registro = AD, T7 provenienze ignorate, T8 la caccia non le accumula, T9 tiene solo l'ultima, T10 stanza = nome della stanza, T11 passaggio senza trovatore, T12 dati senza trovatore, T13 trovatore = nome dopo la @, T14 il trovatore diverso vince sulla sveglia.
- **Promesse, 3 su 4 rosse.** P1 promesse filtrate dal trovatore (rossa sulla prova 9), P2 promessa nata in sveglia sveglia (rossa), P4 nessun controllo d'origine (rossa). **P3 verde, buco:** `if (!da) no = MOTIVO.origineIgnota;` tolto dal ramo della promessa (`sveglia.ts:424`). Nessuna prova vede una promessa scaduta su un lavoro col compito d'origine illeggibile e senza altre fonti. Prova che manca: lavoro `fonte:"compito"`, `origine:{primaRiga:""}`, `stato:"preso"`, `ritardo:2` → motivo `origineIgnota`. (La prova esistente alla riga 689 copre solo il caso `daSveglia` per la promessa.)
- **Filtro della coda solo ASCII, 6 su 6 rosse.** A1 la testa intera con «» e ·, A2 solo «Sveglia dei senior», A3 e A4 le due rotte col segno non ASCII, A5 il riquadro col segno corto, A6 il `like` senza l'ancora `[ufficio]*` (`store.ts:589`).
- **Rosso dopo un 5xx, 8 su 9 rosse.** R1 14→15 minuti, R2 14→1, R3 anche il giallo, R4 anche dopo un 404, R5 i 4xx contati come 5xx, R6 `errore5xx` sempre falso, R7 il rifiuto meno prudente, R8 `riprovo_dopo` = l'ultimo. **R9 verde, equivalente nei fatti:** la regex senza ancora (`/5\d\d/`) differisce solo se il testo di un 4xx di n8n contiene un numero da 500 a 599.
- **N30, 1 su 2 rossa.** N30b (`s.fino || s.motivo === …`) è equivalente: ogni scartato `nonPartitaDaPoco` ha già `fino`.
- **Guarigione del 28c, 8 su 8 rosse.** G1 «tornata» senza prova, G2 un 200 «niente» chiude il guasto, G3 presa solo con id, G4 presa solo con `via:"ad"`, G5 la prova non dimostra, G6 `prova` assente vale prova, G7 `via:"incerto"` non dimostra, G8 `guasto_aperto` sempre falso.
- **D1, 2 su 2 rosse** (sopra).

Totale: 42 rosse, 3 verdi (P3 buco minore; R9 e N30b equivalenti).

### 3. Strade nuove per lo stesso male, e i dubbi di chi ha riparato

**m-A · minore, da decidere: la promessa su un lavoro nato in una sveglia sveglia lo stesso, se il lavoro è anche nel registro (dubbio 3: falso nella strada naturale).**
- Comandi: `node --import ./orologio.mjs r3-promessa.mjs` e `node --import ./orologio.mjs r3-promessa-catena.mjs`
- Uscita vera:
  ```
  A solo la risposta (TROVATO + PRESO): niente status=200 [["operations","p:t-4176fa:2026-12-08","trovato nella risposta di una sveglia: …"]]
  B registro trova + PRESO nella risposta: SVEGLIA [["operations","p:t-4176fa:2026-12-08","promessa scaduta"]]
  C registro trova + prendo (niente nella risposta): SVEGLIA [["operations","p:t-4176fa:2026-12-08","promessa scaduta"]]
  D registro trova + prendo, e TROVATO anche nella risposta: SVEGLIA [["operations","p:t-4176fa:2026-12-08","promessa scaduta"]]
  ---
  giro 1 (rosso vero, 6 giorni fa): SVEGLIA [["operations","s:ordini-fermi:fb2e3641","rosso","segnale della sentinella"]]
     durante la sveglia: riga del registro t-4176fa alle 2026-12-04 11:05, PRESO entro 2026-12-05 nella risposta
  giro 2 (4 giorni fa, promessa scaduta): SVEGLIA [["operations","p:t-4176fa:2026-12-05","giallo","promessa scaduta"]]
     nella risposta della sveglia: PRESO entro 2026-12-07
  giro 3 (oggi): SVEGLIA [["operations","p:t-4176fa:2026-12-07","giallo","promessa scaduta"]]
  ```
- Perché: nel ramo della promessa (`sveglia.ts:422-426`) il controllo guarda solo `l.fonte` e `l.origine`, cioè la fonte che vince in `metti` (`caccia.ts:870`). La riga del registro è più vecchia della risposta, quindi vince lei (`fonte:"senior"`) e il controllo salta. Le `provenienze`, aggiunte proprio per G1-bis, qui non si guardano: nella variante D il codice sa che il lavoro sta nella risposta di una sveglia, e sveglia lo stesso.
- Perché minore e non grave: la prova 9 (`ufficio-sveglia.test.mts:357-361`, «il dubbio 2 del secondo giro») vuole apposta che una promessa sul proprio lavoro del registro svegli. Lo SPEC al punto 4 dice anche «Per lei vale ancora la regola del punto 1 (nata in una sveglia: non sveglia)». Le due regole si scontrano proprio qui, e il codice non può distinguerle senza sapere quando è stata scritta la riga. Ogni risveglio è per una promessa vera, una volta per data; i tetti reggono.
- Capita da solo? Sì, se il senior segue il mansionario (riga 181 di `operations.md`: `trova` nel registro, poi «Quando prendi un lavoro prometti un giorno»), e la riga arriva su main con la PR. Una promessa fatta in una sveglia scade quasi sempre, perché il senior non lavora fra una sveglia e l'altra. Confidenza: certa nel codice; frequenza 20-40%, a giudizio mio, senza un dato.
- Costo: un giallo per ogni data promessa, fino a 3 al giorno (525.000 token), presi ai gialli veri.
- Rimedio, se Nicola sceglie «non sveglia»: nel ramo della promessa usare le `provenienze` come fa `perChiTrovato` (ferma B solo se c'è anche la riga della risposta; ferma D); per B e C serve sapere se la riga del registro è stata scritta mentre una sveglia dello stesso senior era aperta (fra `created_at` e `updated_at`). Prova: le varianti B, D e la catena qui sopra.

**m-B · minore, da decidere: compito dato all'AD = trovatore AD (dubbio 1). Il senior si sveglia per un lavoro suo, e i posti gialli finiscono presto.**
- Comandi: `node --import ./orologio.mjs r3-turno.mjs`; `ORA_FINTA=2026-12-10T06:07:00Z node --import ./orologio.mjs r3-fame-turno.mjs`
- Uscita vera:
  ```
  turno del lunedi (compito all'AD) …: prima riga «[ufficio] Compito di Nicola per «AD» · turno dei senior partito da sol» → SVEGLIA [["onboarding-negozi","t:t-3c79bd","lavoro trovato e mai preso"]]
  compito di Nicola all'AD, l'AD ricopia la riga del senior col suo nome: … → SVEGLIA [["onboarding-negozi","t:t-3c79bd","lavoro trovato e mai preso"]]
  compito di Nicola dato direttamente a onboarding-negozi: … → niente status=200 [["onboarding-negozi","t:t-3c79bd","trovato da lui stesso: …"]]
  ---
  07:07: SVEGLIA [["customer-success","giallo",…],["crm-lifecycle","giallo",…]]
  07:22: niente 200 [["account-negozi","tetto dell'ora"],…]
  08:07: SVEGLIA [["account-negozi","giallo","lavoro trovato e mai preso"]]
  08:22: niente 200 [["operations","tetto delle 24 ore"],…] conti={"ultime_24_ore":3,…}
  10:00: niente 200 [["operations","tetto delle 24 ore"],["operations","tetto delle 24 ore"],…]
  ```
  Alle 10:00 il secondo «tetto delle 24 ore» di operations è il segnale giallo vero `consegne-in-ritardo`.
- Perché: `trovatoreDi` legge il trovatore dalla testa del compito (`chiDellaTesta`), e per un compito all'AD è l'AD. Ma l'istruzione 5 del turno (`turno.ts:81`) e l'istruzione dei compiti (`compito.ts:68`) fanno scrivere all'AD «TROVATO: @nome» col nome del senior che l'ha trovato. Così il titolo del commit («un senior non si sveglia mai per un lavoro trovato da lui») e lo SPEC alla riga 159 («Il lavoro trovato da te … resta nella casella») non valgono per i compiti all'AD. L'istruzione 3 del turno dice anche «Li sceglie Nicola dalla casella»: la sveglia li fa partire senza la tua scelta.
- Perché minore: il codice fa quello che dice la definizione del punto 4 dello SPEC; sono lavori veri, non un giro che si ricarica; il turno convoca 4 senior a settimana su tutta la squadra (`QUANTI_DI_SERIE = 4`, al massimo 3 per nome), quindi un senior del gruppo di prova ci capita di rado. La mia simulazione ne mette 5 insieme: mostra il meccanismo, non la frequenza. La priorità «il segnale di adesso batte il lavoro di ieri» vale solo dentro la stessa chiamata. Era così anche prima della riparazione.
- Rimedio, a scelta di Nicola: un posto giallo delle 24 ore riservato ai segnali della sentinella; oppure, nei compiti all'AD, «TROVATO: @nome» vale come trovato da @nome. Prova: il turno con 3 lavori alle 07:07 e un giallo vero alle 10:00 → il giallo passa.

**m-C · minore: dopo quattro giorni e mezzo di 500 con un rosso acceso, la caccia dimentica i lavori già gestiti.**
- Comandi: `node --import ./orologio.mjs r3-502-lungo.mjs`; `node --import ./orologio.mjs r3-sfratto.mjs`; da `ad-a`: `node --import ./cervello/test/hook-ts.mjs ../banco-a/r3-like.mts`
- Uscita vera:
  ```
  24 ore, 96 giri: righe nella coda 96, invii a n8n 96, conti {"ultime_24_ore":0,…}, firme viste dal 28c [["502|la sveglia non è partita: # ha risposto #",96]]
  la richiesta di una sveglia per un rosso entra nella lettura «con righe»? true
  pezzo: "un senior che prende un lavoro promette il giorno con la riga «PRESO: @nome · t-"
  ---
  giro 1 (passaggio di 6 giorni fa): SVEGLIA [["customer-success","t:t-69f831","passaggio caduto nel vuoto"]]
  giro 2 (5 giorni dopo la sveglia, nessun guasto): niente status=200 []
     righe rifiutate scritte: 432; righe nella coda: 433
  giro 3 (n8n di nuovo sano): SVEGLIA [["customer-success","t:t-69f831","passaggio caduto nel vuoto"]]
  ```
- Perché: con la regola nuova dei 14 minuti un rosso dopo un 5xx riprova a ogni giro, quindi 4 righe rifiutate l'ora invece di 1. Il testo di ogni sveglia contiene «lavoro … TROVATO … t-», quindi anche le righe rifiutate entrano nella lettura lunga della caccia (`leggiRigheCompitiUfficioConRighe`, `richiesta.ilike.*lavoro*trovato*t-*`, 400 righe). Dopo 400 righe (circa 4 giorni e 4 ore, prima della riparazione 16 giorni e mezzo) i compiti più vecchi escono, e `unisciCompiti` dice lo stesso `letti:true`. Si perdono affidamenti, PRESO e CHIUSO: un passaggio già gestito torna «nuovo»; un lavoro dei dati chiuso si riapre; la casella del Pannello si svuota senza avviso.
- Capita da solo? Serve il flusso 28 attivo ma rotto (per esempio una credenziale scaduta dà «Error in workflow», 500) per più di 4 giorni, con un rosso acceso. Il rosso resta acceso proprio perché la sveglia non parte. Non è lavoro normale, è un guasto lungo. Confidenza: certa nel codice e nella prova; frequenza bassa.
- Rimedio: le righe rifiutate fuori dalla lettura «con righe» (non portano righe), e un avviso quando la lettura arriva a 400; oppure dopo due 5xx di fila si torna all'ora. Prova: lo scenario `r3-sfratto.mjs`.

**m-D · minore: «funziona di nuovo» anche quando l'invio è incerto.**
- Comando: `node r3-28c-incerto.mjs`
- Uscita vera:
  ```
  giro 1 (n8n 503): {"al_99":true,"manda":false,"esito":"guasto"} ricordato: 502|la sveglia non è partita: # ha risposto #
  giro 2 (n8n non risponde in tempo, «incerto»): {"manda":true,"esito":"svegliati","guasto_aperto":false} | messaggio: ✅ <b>La sveglia dei senior funziona di nuovo.</b> Svegliati: operations (rosso: segnale).
  ```
- `presa` in `esito-sveglia.js:47` conta qualunque `id`, anche con `via:"incerto"` (n8n non ha risposto in 10 secondi). La mutazione G7 dice che la prova lo vuole così. Se n8n non l'aveva preso, il giro degli orfani chiude la riga un'ora dopo in silenzio. Capita da solo: possibile, subito dopo un intoppo di n8n. Confidenza media. Rimedio: con `via:"incerto"` il guasto resta aperto fino a una sveglia presa.

**m-E · minore: P3, vedi sopra.**

**Gli altri due dubbi.**
- Dubbio 2, compito di una stanza intera = trovatore sconosciuto: regge, è prudente. Un «TROVATO: @collega» scritto in un compito di stanza non sveglia il collega e resta nella casella. Non lo boccio.
- Dubbio 4, le provenienze arrivano al browser: la rotta `GET /api/ufficio/lavori-trovati` passa da `senzaLogin`; `origine.primaRiga` arrivava già prima; le provenienze ripetono solo le prime righe dei compiti. Non lo boccio.

**Strade cercate che reggono.** Il lavoro scritto nella risposta di una sveglia e ripreso in un compito all'AD resta fermo finché la sveglia è nella lettura (le provenienze lo vedono). La catena di passaggi della Sala sveglia ognuno una volta in 24 ore, come lo SPEC dichiara al punto 5. Un rosso con firma che cambia resta a 7 in 24 ore.

### 4. Il caso peggiore in token, 24 ore

- **7 risvegli × 175.000 = 1.225.000 token** in qualunque finestra di 24 ore. Misurato su 48 ore con `tutto` e con `rosso-che-cambia`: 7 il primo giorno, 7 il secondo, massimo mobile 7.
- Le sveglie rifiutate costano 0: il 28 risponde «preso» prima di far partire l'AD (`28-compito-ufficio/costruisci.mjs`: Controlla → Valido? → Rispondi: preso → Per l'AD). Con un 500 di 24 ore: 96 righe, 96 invii, 0 risvegli.
- La gara fra due copie del server: +2 senior, cioè +350.000 token, per ogni gara. Non misurabile qui.
- I difetti minori non alzano il tetto: m-A e m-B spendono fino a 3 gialli al giorno (525.000 token) su lavori che un giallo vero avrebbe meritato prima; m-C spende risvegli su lavori già gestiti, dentro lo stesso tetto.
- Il costo dell'AD per compito resta fuori dal conto, come nello SPEC.
