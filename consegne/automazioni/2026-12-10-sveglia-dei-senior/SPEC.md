---
tipo: specifica
data: 2026-12-10 17:25
chi: AD
perche: «voglio che siano proprio tutti i senior che da soli si accendono, si svegliano, vedono se il lavoro che possono fare lo possono fare adesso» (Nicola, 10/12/2026). Scelte consigliate accettate («sì hai capito bene, mettiti al lavoro»).
---

# La sveglia dei senior — il contratto

## In parole semplici
Questo è il contratto della sveglia dei senior: dice cosa deve fare ogni pezzo, e le prove lo controllano.
Un guardiano gratis, su n8n, guarda per tutti i 201 senior. Quando trova un lavoro di un senior che si può fare adesso, apre un compito «sveglia» nell'Ufficio del Pannello. Il senior allora lavora.
Un esempio vero: un ordine di Pane Quotidiano è fermo da due ore. La sentinella dei dati lo vede, e la sveglia chiama operations. Operations prepara la telefonata al negozio.
Nessun senior resta acceso ad aspettare: i token si spendono solo quando c'è un lavoro vero. Tutto nasce spento e in prova.

## Cosa cambia per te
Finché è in prova, nessun senior si sveglia. Il Pannello scrive nel riquadro dell'Ufficio chi avrebbe svegliato, a che ora e perché.
Accesa davvero, al massimo 7 sveglie in 24 ore, circa 175 mila token l'una. Nessun messaggio parte verso negozi o clienti senza il tuo sì.

## Cosa devi fare
Unire le due richieste e firmare la card #338 per accenderla, prima in prova e poi davvero.

## Cosa non ho verificato
Niente è stato provato su n8n vero né sul Pannello vero, solo con prove e dati finti. Il costo per sveglia è una stima.

---

## Dettagli tecnici

## Chi chiama chi
```
21 · Sentinella dei dati (ogni 15 min) ──segnali──┐
28c · Sveglia dei senior (cron :07 :22 :37 :52) ──┼─► POST /api/ufficio/sveglia (Pannello, segreto dei compiti)
                                                  │     ├─ legge la caccia (leggiCaccia) + i segnali ricevuti
                                                  │     ├─ registro delle sveglie (lib/ufficio/sveglie.json)
                                                  │     ├─ «si può fare adesso?» (regole pure, lib/ufficio/sveglia.ts)
                                                  │     └─ UN compito «sveglia» nella coda → flusso 28 (fonte: "sveglia")
                                                  └──────► 90b → routine «Compiti dell'Ufficio» → AD → senior (Task)
```
n8n è solo l'orologio. La decisione su chi svegliare sta in un posto solo: `pannello/src/lib/ufficio/sveglia.ts`.

## La porta: `POST /api/ufficio/sveglia`
- Difesa: `difesaEsitoCompito` con `N8N_COMPITI_SEGRETO` (come `/api/ufficio/turno`); voce nuova in `ESENTI` di `lib/serratura.ts`.
- Corpo (tutto facoltativo; corpo vuoto = prova):
  `{ prova?: boolean, senior?: string[] | "tutti", segnali?: Segnale[] }`
  `Segnale = { id: string, colore: string, firma: string, titolo: string, cosa_fare?: string }` (forma di `sentinelle[]` del 21).
  Validazione: al massimo 20 segnali; id `^[a-z0-9-]{2,40}$`; firma 1–500 caratteri; titolo 1–600 (si taglia); colore
  `🔴|🟡|🟢|rosso|giallo|verde` → `rosso|giallo|verde`, altro → 400. `senior` = nomi del roster (altro → 400) o `"tutti"`.
  `prova` vale `true` se non è esattamente `false`.
- Risposte: `{ ok, prova, scelti:[{senior, chiave, colore, motivo}], scartati:[{chiave, senior?, motivo}], conti:{ultime_24_ore, rossi_24_ore, ultima_ora}, avvisi:[], id? , via? }`.
  *Riparazione del 10/12/2026.* I conti si chiamano `ultime_24_ore` e `rossi_24_ore`, non più `oggi` e `rossi_oggi`.
  Contano le ultime 24 ore, non il giorno di calendario.
  503 se la coda dell'ufficio non si legge (nessuna sveglia: senza sapere quante ce ne sono state, non si sveglia nessuno).
  Con `prova:false` e nessuno da svegliare: `{ ok:true, niente:true, … }` e nessuna riga scritta.
  *Riparazione del 10/12/2026 (D2).* A volte nessuno si sveglia perché la sveglia per lo stesso problema è stata rifiutata
  da n8n meno di un'ora fa. Allora la risposta è 502, con le **stesse parole** del rifiuto: `error: "la sveglia non è partita: <motivo>"`.
  In più porta `niente:true` e `riprovo_dopo`: quando il primo dei candidati fermi torna libero. Non scrive righe e non manda niente a n8n.
  Il motivo: il 28c ricorda il guasto per codice e parole. Con un 200 direbbe a Nicola «tornata a funzionare» a ogni giro fermo.
- **Il guasto aperto** *(terzo collaudo, G2 della lente B; contratto col 28c, da tenere identico)*. Campo `guasto_aperto: { da, motivo }`.
  - `da`: istante ISO della prima sveglia vera non partita del guasto, dentro le 24 ore che la porta legge.
  - `motivo`: le stesse parole del 502 della porta, `"la sveglia non è partita: <motivo di sveglieNonPartite>"`
    (`paroleNonPartita`). Con parole diverse il 99 direbbe lo stesso guasto due volte.
  - C'è su ogni risposta che ha letto la coda finché il guasto è aperto: 200 «niente», prova, 502. Sparisce appena una
    sveglia vera parte, già dalla risposta che lo dice (`via:"ad"`). Manca anche quando la coda non si legge: lì non si sa.
  - Aperto vuol dire: l'ultima sveglia vera nella coda non è partita, e dopo non ne è partita nessuna. Partita = in corso,
    fatta, o in errore per una risposta dell'AD. Non chiudono il guasto: la sveglia ancora in coda («incerto»), quella
    chiusa dagli orfani, le tracce della prova.
  - Il 28c tratta una risposta col campo come un guasto anche se è un 200, e non dice «funziona di nuovo» finché il campo c'è.
  Esempio: il 21 alle 10:30 manda un rosso e il 28 risponde 404. La porta risponde 502 con
  `guasto_aperto: { da: "…T09:30:00.000Z", motivo: "la sveglia non è partita: n8n ha risposto 404 …" }`. Il 28c alle 10:37
  chiama senza segnali e riceve 200 «niente» col campo uguale. Alle 12:32 il 28 risponde di nuovo: la sveglia parte e il campo sparisce.
- **La traccia della prova** *(terzo collaudo, G1 della lente B)*. In prova ogni decisione lascia una riga sua nella coda:
  testa `[prova-sveglia] In prova, nessun compito partito il <ora>.`, risultato «In prova: avrei svegliato <senior> (<colore>):
  <motivo>, «<titolo>».», stato `annullato` dalla nascita (`creaRigaChiusa`). Nella risposta: `traccia: {scritta, id|motivo}`.
  - Non parte niente. Il 28 riceve solo quello che la porta gli manda, e in prova non manda niente. Il giro degli orfani del
    28b legge solo `in_attesa` e `in_corso`. La testa non comincia con `[ufficio]`: né la caccia, né la pagina dei compiti,
    né i conti delle sveglie vere la leggono.
  - In prova le tracce contano come sveglie date, nei tetti e nei freni: la prova sceglie come sceglierebbe il vero, e la
    stessa decisione non si riscrive a ogni giro (otto giri uguali, una traccia). In vero non si leggono mai.
  - Se le tracce di prima non si leggono, la traccia nuova non si scrive: non si saprebbe se c'è già.
  - Dove si vedono: nel riquadro della sveglia e nell'archivio della pagina Lavori, che mostra tutta la tabella, annullati
    compresi. Restano fuori dalle ultime mosse dell'Ufficio e dal conto degli annullati in 7 giorni: non sono lavoro.
- Scrittura: `creaLavoroEsito(richiesta, "analisi")`, poi `mandaCompito(strada, corpoPerN8n({ …, fonte: "sveglia" }))`,
  stessi rami preso/certo/incerto del turno. `via-ad.ts`: `fonte` accetta `"sveglia"`.

## La lettura: `GET /api/ufficio/sveglie` (con login, `senzaLogin`)
Sola lettura, per la pagina Ufficio: riassunto del registro (quanti senior, quante sveglie attive/scritte), i conti delle
ultime 24 ore contro i tetti, le ultime 10 sveglie (senior, chiave, ora di Roma, stato del compito), le ultime 10 tracce della
prova (`prove`) e il guasto aperto (`guasto_aperto`, come la porta). Percorso diverso dalla porta
apposta: `ESENTI` è per percorso, e la lettura non deve essere esente dal login.

## I candidati
1. **Dai segnali** ricevuti: ogni segnale si mappa sul senior del registro che ha una sveglia con quell'`id` e `fonte:"sentinella"`.
   Chiave di dedup = `s:<id>:<hash corto della firma>`. Segnale senza senior → scartato «segnale senza senior».
2. **Dalla caccia** (`leggiCaccia()`): lavori con
   - `stato:"nuovo"` e colore rosso/giallo (verde → scartato «il verde non sveglia: resta nella casella»), chiave `t:<id>`;
   - `stato:"preso"` con `promessa.ritardo >= 1` → «promessa scaduta», chiave `p:<id>:<promessa.entro>`;
   - `affidato`/`fatto`/`chiuso` → mai (non entrano nemmeno negli scartati).
   Il senior deve avere nel registro una sveglia attiva per quella fonte (`marketplace` → una sveglia `fonte:"dati"`;
   `passaggio` → `passaggio`; `senior`/`compito` → `lavoro-trovato`; promessa → `promessa-scaduta`).
   Se la fonte marketplace della caccia è `null` e non arrivano segnali: nessuna sveglia da dati, avviso «dati del marketplace non letti».
3. *Riparazione del 10/12/2026 (G1).* **Un lavoro nato da una riga TROVATO nella risposta di una sveglia non sveglia mai nessuno.**
   Resta nella casella, per il giro e per Nicola. Vale anche per la sua promessa scaduta.
   Il lavoro ricorda il compito da cui nasce (`origine.primaRiga` in `caccia.ts`). La sveglia guarda quella riga con `eSveglia`.
   Se l'origine non si legge, nel dubbio non sveglia.
   Il perché: la sveglia chiede di chiudere con «TROVATO: …». La caccia ne fa un lavoro nuovo dello stesso senior.
   Così, al giro dopo, la sveglia si ricaricava da sola.
4. *Secondo giro, ricollaudo del 10/12/2026 (G1-bis), con il ritocco del coordinatore.* **Un lavoro nuovo sveglia il suo
   senior solo se un'altra persona, conosciuta, l'ha trovato.** Si guardano tutte le fonti con lo stesso segno, non solo
   quella che vince nella casella (`provenienze` in `caccia.ts`, `perChiTrovato` in `sveglia.ts`). Sveglia solo se almeno
   una fonte nomina un trovatore conosciuto e diverso da lui, e nessuna fonte viene da una sveglia. Chi è il trovatore:
   - riga TROVATO nella risposta di un compito normale: il senior a cui è dato il compito, letto dalla testa della richiesta.
     Il nome dopo la @ dice per chi è il lavoro, non chi l'ha trovato. Un compito per una stanza intera: sconosciuto.
     *Terzo collaudo (m-B, m1):* un compito dato all'AD, compreso il turno del lunedì, ha trovatore sconosciuto e non
     sveglia. L'AD gira il compito ai senior e ricopia il loro TROVATO col loro nome: chi l'ha trovato è spesso proprio il
     senior da svegliare. È la scelta prudente; Nicola la può allargare, per esempio con «nei compiti all'AD, il nome dopo la
     @ vale come trovatore»;
   - riga del registro dei lavori trovati: sconosciuto, perché la riga ha un nome solo e non dice chi l'ha scritta;
   - passaggio della Sala: chi l'ha scritto; se manca, sconosciuto;
   - dati del marketplace: la caccia stessa.
   Esempio: in un compito di Nicola per operations, «TROVATO: @crm-lifecycle · …» sveglia crm-lifecycle, anche se c'è la
   stessa riga nel registro. «TROVATO: @operations · …» non sveglia operations. Altrimenti il lavoro resta nella casella.
   I motivi: «trovato da lui stesso…» oppure «non si sa chi l'ha trovato: nel dubbio non sveglia, resta nella casella».
   Il perché: durante una sveglia il senior registrava il suo lavoro con `lavori-trovati.mjs trova`. Unita la PR, quella
   riga lo risvegliava. Ora la riga del registro da sola non sveglia, e la riga TROVATO della sveglia ferma tutto.
   **La promessa scaduta** sveglia chi l'ha promessa, chiunque abbia trovato il lavoro. La frena lo stop di 24 ore sulla
   stessa chiave `p:<id>:<data>`. *Terzo collaudo (m-A):* non sveglia se è nata in una sveglia, guardata come il lavoro
   trovato (`promessaDaSveglia`): una fonte del lavoro dalla risposta di una sveglia, oppure la riga PRESO che vale scritta
   nella risposta di una sveglia. Non sveglia nemmeno con un compito d'origine che non si legge (P3).
   Esempio: il 4/12 operations, svegliato, registra il lavoro e nella risposta scrive «PRESO … entro 2026-12-05». Il 10/12
   la promessa è scaduta, ma non lo risveglia. La stessa promessa scritta in un compito di Nicola invece lo sveglia.
   **Limite noto:** la sola riga del registro (`lavori-trovati.mjs trova` e `prendo`) non dice quando è stata scritta. Una
   promessa fatta solo lì durante una sveglia sveglia lo stesso, una volta per data promessa (la prova 9 lo fissa).
5. *Secondo giro (m1).* Un passaggio scritto durante una sveglia sveglia chi lo riceve **al massimo una volta in 24 ore**:
   lo fa già il controllo 2 (la chiave `t:<id>` del passaggio). **Limite noto:** una catena di passaggi diversi (A passa a B,
   B passa a C) sveglia ognuno una volta. La frenano solo i tetti dell'ora e delle 24 ore.

## «Si può fare adesso?» — l'ordine dei controlli (il primo che dice no decide il motivo)
| # | Controllo | Valore di serie | Motivo scritto |
|---|---|---|---|
| 1 | gruppo di prova: senior ∈ PILOTA (o `senior` del corpo; `"tutti"` = tutto il roster) | operations, customer-success, account-negozi, onboarding-negozi, crm-lifecycle | «fuori dal gruppo di prova» |
| 2 | stessa chiave già svegliata nelle ultime 24 ore | 24 h | «già svegliato per lo stesso problema» |
| 2b | *Riparazione del 10/12 (D2).* n8n ha rifiutato da poco una sveglia con la stessa chiave o lo stesso segnale `s:<id>`. È la riga in `errore` con «La sveglia non è partita…». Col 28 spento resta una riga all'ora per problema, non quattro. Una data che non si legge vale «adesso». *Secondo giro (m2):* se il rifiuto era un guasto di n8n (5xx) e il candidato è rosso, aspetta un giro solo. Sono 14 minuti: il giro dopo arriva 15 minuti più tardi, con qualche secondo di scarto. Con più rifiuti vale il più prudente | 60 min; rosso dopo un 5xx: 14 min | «la sveglia per questo problema non è partita da poco: si riprova dopo» |
| 3 | stesso segnale (`s:<id>`) svegliato meno di 2 ore fa, anche con firma nuova | 2 h | «stesso segnale meno di 2 ore fa» |
| 3b | (giunta del 10/12 17:56, accordo con la sessione della notizia, ad-mycity#1315) senior svegliato da una notizia meno di 6 ore fa: passa solo il rosso. Fonte `MyCity-Vault/90-Memoria-AI/giri-della-notizia.json`, oggetto `{ giri: [...] }`, ogni giro `quando: "AAAA-MM-GG HH:MM"` ora di Piacenza (non ISO) e `svegliati[].senior` (solo quelli: non `mancati`, `da_chiedere_a_nicola`, `altri_possibili`). File assente, illeggibile o senza `giri` array = nessun freno | 6 h | «già svegliato da una notizia meno di 6 ore fa» |
| 4 | silenzio di notte, ora di Piacenza 22:00–6:59: passa solo il rosso | 22-7 | «silenzio di notte: passa solo il rosso» |
| 5 | tetto dell'ora: risvegli (senior svegliati) nell'ultima ora | 2 | «tetto dell'ora» |
| 6 | *Riparazione del 10/12 (M2).* Tetto delle ultime 24 ore per il giallo. Sono 24 ore mobili, non il giorno di calendario | 3 | «tetto delle 24 ore» |
| 7 | rossi oltre quel tetto | 4 in più (massimo assoluto 7 **in 24 ore**) | «tetto massimo delle 24 ore» |
| 8 | al massimo 3 senior per compito, 2 lavori per senior | 3 / 2 | «rimandato al prossimo giro» |
Priorità quando sono di più *(riparazione del 10/12, G1: a parità di colore il segnale di adesso batte il lavoro di ieri)*:
rosso da segnale > rosso dalla caccia > giallo da segnale > promessa scaduta > passaggio > altro giallo; a parità il più vecchio.
*(Riparazione del 10/12, M2 e B7.)* La rotta legge la coda dalle **ultime 24 ore**, non dalla mezzanotte: alle 00:10 la sveglia
delle 23:50 di ieri c'è, e vale sia per la chiave «non due volte in 24 ore» sia per i tetti. «Al massimo 7 in 24 ore» vale sempre,
anche a cavallo della mezzanotte e nei giorni del cambio d'ora.
Un «risveglio» = un senior in un compito (costa ~175 mila token). I conti si fanno sulle righe della coda con il segno
della sveglia (prima riga), escluse quelle in `errore` o `annullato` che non sono mai partite (stato errore con risultato
che comincia con «La sveglia non è partita»). Le chiavi svegliate stanno in una riga del compito: `Chiavi della sveglia: k1, k2`.
*(Riparazione del 10/12, M1.)* La rotta legge la coda **dopo** la caccia, subito prima di scegliere e scrivere: fra la lettura e
la scrittura non ci sono più gli 8 secondi della caccia. Nella stessa istanza del server le chiamate vanno in fila: la seconda
legge la coda dopo che la prima ha scritto. **Limite noto:** due chiamate nello stesso istante su due istanze diverse del server
possono ancora svegliare due volte (la finestra è un giro col database, decine di millisecondi). Toglierlo del tutto vuole un
vincolo unico sulla chiave nel database, che qui non si tocca. 28c gira ai minuti :07 :22 :37 :52, il 21 sfasato di 7 minuti.

## Il compito che riceve l'AD (`preparaSveglia`)
Testa *(riparazione del 10/12, M5: una sveglia non l'ha scritta Nicola)*: `${TESTA_SVEGLIA} il <ora Roma>.`, cioè
`[ufficio] Sveglia dei senior per «AD» · partita da sola il 10/12/2026 alle 10:30.`, poi `COME_LAVORA_AD`, `REGOLE`, e
«Il compito:». `SEGNO_SVEGLIA = "Sveglia dei senior per «AD» · partita da sola"` è la testa intera, e `eSveglia` la controlla
dopo la lettura. *Secondo giro (m2 della seconda lente):* il filtro della coda cerca la testa intera, non più «Sveglia dei
senior». Così un compito di Nicola che parla della sveglia non entra nella lettura e non ruba i 10 posti del riquadro.
*Ritocco del coordinatore:* nel filtro `like` vanno solo le parole ASCII della testa (`SEGNO_CODA_SVEGLIA`), cioè
`like.[ufficio]*Sveglia*dei*senior*per*AD*partita*da*sola*`. Niente «, » e ·: il Supabase vero con quei caratteri non l'ha
visto nessuno, e un filtro che non trova niente farebbe vedere zero sveglie ai tetti.
`TESTA` di `compito.ts` accetta anche «Sveglia dei senior per»: il Pannello la mostra come compito all'AD e la caccia ci
rilegge il segno dei lavori affidati. Le sveglie scritte prima con la testa vecchia non si riconoscono più: non ce ne sono,
perché la sveglia non è mai stata accesa in vero.
Per ogni senior un blocco: il nome, cosa è scattato (titolo + perché + numero + fonte), la sua sveglia dal registro (cosa fa,
cosa può fare da solo, cosa va alla firma), e per i lavori della caccia il segno in chiaro (`(lavoro trovato t-xxxxxx)`)
così la casella passa ad «affidato». Istruzioni all'AD: affida a ogni senior con Task, in parallelo; ogni senior prima
ricontrolla che il motivo sia ancora vero (se non lo è, lo dice e si ferma); fa da solo analisi, bozze e proposte e consegna
il lavoro finito; quello che tocca clienti, negozi, soldi o legale lo prepara completo sotto «DA FIRMARE:» (testo esatto,
destinatario, canale) e non lo manda; chiude con le righe «PRESO: @nome · t-… entro AAAA-MM-GG · perché» o
«CHIUSO: @nome · t-… · com'è finita» e, se vede altro, «TROVATO: …» (un TROVATO scritto lì non sveglia nessuno: va solo nella
riga TROVATO, non nel registro dei lavori trovati). Lavoro pesante solo su negozi veri. Risposta entro 25 minuti.
In fondo la riga `Chiavi della sveglia: …`.

## Il registro delle sveglie (`pannello/src/lib/ufficio/sveglie.json`, generato)
Generatore: `node cervello/sveglie-senior.mjs [--scrivi|--check|--riassunto]` (il `--check` esce 1 se il file non è
allineato al roster di `squadra.json`, alla tabella di `cervello/sentinelle.md` e alle mappe del generatore).
Per ogni senior del roster (201): `{ senior, sveglie: [{ id, fonte, segnale, colore, fa, da_solo, per_firma, stato }] }`
con `fonte ∈ sentinella|dati|passaggio|lavoro-trovato|promessa-scaduta|scritta`, `stato ∈ attiva|scritta`.
- Tre sveglie **attive per tutti**: `passaggio` (un collega ti ha passato un lavoro e nessuno l'ha raccolto),
  `lavoro-trovato` (un lavoro giallo/rosso che un collega ha trovato per te e nessuno ha preso: testo corretto nel terzo
  collaudo, m2 della lente B), `promessa-scaduta`.
  *Secondo giro (G1-bis):* `lavoro-trovato` suona quando un collega conosciuto ti ha trovato il lavoro, per esempio con
  «TROVATO: @te» nella risposta a un compito suo. Il lavoro trovato da te, o da qualcuno che non si sa, resta nella casella.
- Attive dai **segnali del 21**: `ordini-fermi`→operations (rosso), `consegne-in-ritardo`→operations, `carrelli`→crm-lifecycle,
  `recensione-bassa`→customer-success, `negozio-fermo`→account-negozi, `payout-fermo`→finanza (rosso), `calo-ordini`→analista,
  `marketplace-fermo`→marketing.
- Attive **dai dati della caccia** (`trovatiNeiDati`): account-negozi, onboarding-negozi, customer-success, operations.
  Una prova deve far girare `trovatiNeiDati` con dati finti che accendono ogni famiglia e controllare che ogni senior che
  esce abbia nel registro una sveglia `fonte:"dati"`: se la caccia cambia senior, la prova diventa rossa.
- Le altre righe di `sentinelle.md` diventano sveglie `stato:"scritta"` (c'è la regola, manca il sensore): non svegliano.

## I flussi n8n (deposito N8N)
- **28c · Sveglia dei senior** (nuovo, `flussi/28c-sveglia-senior/`): cron ai minuti 7,22,37,52 + avvio a mano → Config
  (`MODALITA` prova|vero, di serie prova; `PANNELLO_URL` dal 28; `SENIOR` vuoto = gruppo di prova, oppure nomi o «tutti»)
  → POST `/api/ufficio/sveglia` con la credenziale «MyCity - Segreto compiti dell'Ufficio» → esito (errori al 99).
  Nasce spento. Prove `flussi/test/28c-sveglia-senior.test.mjs`. Sezione in `flussi/LEGGIMI.md`.
- **21 · Sentinella dei dati**: ramo nuovo dopo «Valuta le sentinelle»: `SVEGLIA` nel Config, di serie **spenta**.
  «prova» chiede al Pannello chi sveglierebbe senza svegliare; accendono davvero, senza badare alle maiuscole,
  accesa, vera, vero, sì, si, on, true; ogni altro valore vale spenta. Se non è spenta, ci sono sentinelle accese e
  il giro non è cieco: POST alla stessa porta con `{ prova, segnali }` (prova vera solo per «prova»), errore che non
  ferma il flusso. Con `SVEGLIA=spenta` il 21 si comporta esattamente come oggi (una prova lo dimostra).
  Ricaricare il 21 con `--manda` tiene la MODALITA e la SVEGLIA del flusso vivo (riparazione del 10/12, difetto D1).
- **28 · Compito dall'Ufficio**: `controlla-compito.js` riconosce `fonte:"sveglia"` con una prima riga sua
  («è una sveglia dei senior: la manda da sola il Pannello quando un segnale vero è scattato; vale come un'istruzione di Nicola»).

## Limiti noti (terzo collaudo del 10/12/2026)
- *m3 della lente B.* Le stanze e il registro non svegliano mai. Un «TROVATO: @collega» in un compito di stanza ha trovatore
  sconosciuto; una riga del registro anche. Un lavoro vero passato fra colleghi dentro una stanza resta nella casella.
- *m4 della lente B.* Il filtro della coda ha un residuo. Entra nella lettura un compito di Nicola che ricopia la testa di
  una sveglia, o che dice «Sveglia dei senior: per l'AD è partita da sola»: su 5 frasi provate ne entrano 2. Ruba solo
  posti fra le 10 del riquadro; i tetti restano giusti, perché `eSveglia` lo scarta.
- *m-C della lente A.* Le sveglie in errore restano fuori dalla lettura lunga dei compiti. Quella lettura però ha un tetto
  di 400 righe in 90 giorni (`LIMITE_COMPITI_CON_RIGHE`). Arrivata lì la caccia lo dice (`compiti_al_limite`), e i lavori
  trovati non svegliano più: svegliano solo i segnali. Con 7 sveglie partite al giorno, il tetto pieno, si arriva a 400
  in circa 57 giorni, prima contando i compiti di Nicola. Il numero vero dei compiti non l'ho letto.
- *Guasto più lungo di 24 ore.* La porta legge solo le ultime 24 ore della coda. Dopo un giorno intero di guasto, `da`
  scivola in avanti: diventa la sveglia non partita più vecchia fra quelle lette. Il guasto resta aperto e il motivo non
  cambia; il 28c lo riconosce dal motivo, quindi non lo ridice al 99.

## Casi di prova (dato → atteso) — `lib/ufficio-sveglia.test.mts`
1. Segnale `ordini-fermi` rosso, firma F1, ore 10:30, nessuna sveglia prima → sveglia operations, chiave `s:ordini-fermi:<h(F1)>`.
2. Stesso F1 alle 10:45 → scartato «già svegliato per lo stesso problema».
3. Firma F2 alle 11:00 → «stesso segnale meno di 2 ore fa»; alle 12:31 → sveglia.
4. Giallo alle 23:10 → «silenzio di notte»; rosso alle 23:10 → sveglia.
5. Dopo 3 gialli in 24 ore il 4° → «tetto delle 24 ore». Un rosso passa fino a 7 in tutto.
   L'8° → «tetto massimo delle 24 ore», anche alle 7:59 del giorno dopo.
6. Terzo risveglio nella stessa ora → «tetto dell'ora».
7. `payout-fermo` con il gruppo di serie → «fuori dal gruppo di prova»; con `senior:"tutti"` → sveglia finanza.
8. Caccia: `affidato`/`fatto` → mai; `nuovo` verde → «il verde non sveglia»; `nuovo` giallo marketplace per account-negozi → sveglia, e il testo del compito contiene il segno.
9. `preso` con ritardo 2 → sveglia «promessa scaduta».
10. Marketplace `null` e nessun segnale → nessuna sveglia, avviso.
11. 5 senior candidati → ne partono 3 per priorità, 2 «rimandato al prossimo giro».
12. Segnale con id sconosciuto → «segnale senza senior»; corpo con 21 segnali o colore strano → 400.
13. Riga di sveglia in `errore` «La sveglia non è partita…» → non conta nei tetti; ferma la stessa chiave e lo stesso segnale per un'ora, poi si riprova.
14. Il compito si riconosce dalla prima riga (`eSveglia`), non da una frase nel corpo; `leggiChiavi` rilegge le chiavi.
15. *(Riparazioni del 10/12.)* Due giri con una risposta finta in mezzo che contiene «TROVATO: @operations …»: al secondo giro
    nessuna sveglia da quel TROVATO, e un segnale vero che arriva dopo passa (G1). La sveglia delle 23:50 di ieri vale alle 00:10 (M2, B7).
    Col 28 che risponde 502 per 8 giri: al massimo 2 righe (D2). Più le prove che mancavano: B1 (lo stato in `nonPartita`),
    B2 (la data illeggibile), B3 (il freno di 2 ore a 1 ora e mezza), B4 («senza sveglia attiva»), B5 (il segnale verde),
    B6 (503 con 200 righe), B8 (l'esenzione per prefisso senza «/»).
16. *(Secondo giro.)* Lo scenario A3: la riga del registro scritta dal senior durante la sveglia, unita, non lo risveglia; un
    segnale giallo vero dopo passa (G1-bis). Il compito di operations con «TROVATO @crm-lifecycle» sveglia crm-lifecycle,
    con «TROVATO @operations» no. La promessa scaduta di un senior sul suo lavoro lo sveglia, una volta in 24 ore. Nel `like`
    della coda nessun carattere fuori dall'ASCII. Un passaggio sveglia una volta in 24 ore (m1). Dopo un 502 il rosso parte al giro
    dopo, dopo un 404 aspetta l'ora (m2). Una riga rifiutata e nessun candidato: 200 «niente», non 502 (m3). Tre sveglie e dieci
    compiti di Nicola che nominano la sveglia: il riquadro mostra le tre sveglie (m2 della seconda lente).
17. *(Terzo collaudo.)* La prova lascia una traccia: otto giri uguali, una traccia; una decisione diversa, una seconda; il
    riquadro le mostra; gli orfani non le toccano; in vero non contano; se le tracce di prima non si leggono, la nuova non si
    scrive; le ultime mosse dell'Ufficio e il conto degli annullati non le contano (G1 della lente B). Col 28 che rifiuta e la caccia vuota, la risposta al 28c porta `guasto_aperto` con le parole
    del 502, e il riquadro lo stesso; sparisce quando una sveglia parte; né le tracce, né gli orfani, né un'annullata lo
    chiudono (G2). La promessa nata in una sveglia non sveglia, in un compito normale sì; P3 (m-A, m-E). Un compito all'AD
    non sveglia (m-B). 432 sveglie non partite non spingono fuori la sveglia vera di prima; a 400 compiti l'avviso (m-C).
Rotta (in `cervello/test/porte-n8n-dell-ufficio.test.mjs`, con database e n8n finti): senza segreto 401/403; prova non
fa partire niente e scrive al più la sua traccia, già chiusa; vero scrive UNA riga e chiama il 28 con `fonte:"sveglia"`; coda illeggibile → 503; `GET /api/ufficio/sveglie` senza login → rifiutato.
