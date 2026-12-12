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
Finché è in prova, niente: il Pannello dice solo chi sveglierebbe.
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
  In più porta `niente:true` e `riprovo_dopo`. Non scrive righe e non manda niente a n8n.
  Il motivo: il 28c ricorda il guasto per codice e parole. Con un 200 direbbe a Nicola «tornata a funzionare» a ogni giro fermo.
- Scrittura: `creaLavoroEsito(richiesta, "analisi")`, poi `mandaCompito(strada, corpoPerN8n({ …, fonte: "sveglia" }))`,
  stessi rami preso/certo/incerto del turno. `via-ad.ts`: `fonte` accetta `"sveglia"`.

## La lettura: `GET /api/ufficio/sveglie` (con login, `senzaLogin`)
Sola lettura, per la pagina Ufficio: riassunto del registro (quanti senior, quante sveglie attive/scritte), i conti delle
ultime 24 ore contro i tetti, le ultime 10 sveglie (senior, chiave, ora di Roma, stato del compito). Percorso diverso dalla porta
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
   Così, al giro dopo, la sveglia si ricaricava da sola. I TROVATO dei compiti scritti da Nicola invece svegliano come prima.

## «Si può fare adesso?» — l'ordine dei controlli (il primo che dice no decide il motivo)
| # | Controllo | Valore di serie | Motivo scritto |
|---|---|---|---|
| 1 | gruppo di prova: senior ∈ PILOTA (o `senior` del corpo; `"tutti"` = tutto il roster) | operations, customer-success, account-negozi, onboarding-negozi, crm-lifecycle | «fuori dal gruppo di prova» |
| 2 | stessa chiave già svegliata nelle ultime 24 ore | 24 h | «già svegliato per lo stesso problema» |
| 2b | *Riparazione del 10/12 (D2).* n8n ha rifiutato meno di un'ora fa una sveglia con la stessa chiave o lo stesso segnale `s:<id>`. È la riga in `errore` con «La sveglia non è partita…». Col 28 spento resta una riga all'ora per problema, non quattro. Una data che non si legge vale «adesso» | 60 min | «la sveglia per questo problema non è partita meno di un'ora fa: si riprova dopo» |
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
«Il compito:». `SEGNO_SVEGLIA = "Sveglia dei senior"` (le parole del filtro della coda, che distingue le maiuscole).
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
  `lavoro-trovato` (un lavoro giallo/rosso che hai trovato tu e nessuno ha preso), `promessa-scaduta`.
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
Rotta (in `cervello/test/porte-n8n-dell-ufficio.test.mjs`, con database e n8n finti): senza segreto 401/403; prova non
scrive; vero scrive UNA riga e chiama il 28 con `fonte:"sveglia"`; coda illeggibile → 503; `GET /api/ufficio/sveglie` senza login → rifiutato.

## Aggiunta dell'11/12/2026 — l'ingresso unico (Nicola: «così è sicuro che ogni cosa che cambia viene subito notata»)
- **Ogni sveglia è anche una notizia.** Il compito porta, per ogni lavoro, la riga «Il cambiamento per il giro della
  notizia: {chiave, titolo, da, responsabili, perche}». L'AD la scrive con Write in un file e lancia
  `node cervello/notizia.mjs piano --evento <file> --parole "a|b" --salva <file>`: oltre al padrone si svegliano i
  senior col legame vero (card o lavoro aperto sull'argomento, senza limite) e fino a 8 facoltativi. Il padrone non è
  frenato due volte dalla regola 3b. I passi stanno in `ISTRUZIONI_SVEGLIA`.
- **Niente catene.** Una riga del registro dei lavori trovati o una PASSO-A scritte mentre un compito «sveglia» era
  in corso portano il campo `durante` (caccia.ts, `finestraDelCompito`: da `creato` meno un minuto alla fine del
  compito, al massimo 90 minuti, più 5 di margine) e non svegliano nessuno (`MOTIVO.scrittoInSveglia`). Ripara
  AR-1443 e AR-1444. Limite: la caccia guarda gli ultimi 120 compiti.
- **Due segnali nuovi.** `flusso-in-errore` (giallo, operatore-automazioni): il 28c legge con la chiave «n8n - API
  (lettura)» le esecuzioni n8n in errore delle ultime 24 ore, senza prove a mano, senza sé stesso e senza il 28; la
  firma è l'ultima esecuzione fallita di ogni flusso. `sito-cambiato` (giallo, release-manager, priorità 6): la porta
  legge con il token GitHub del Pannello i commit su main del sito dall'ultima sveglia del sito o dalle ultime 48 ore;
  la firma è il giorno di Roma, quindi al massimo una sveglia al giorno. Senza chiave o senza token nessun segnale.
- **Pilota:** il gruppo di prova passa da 5 a 7 (più operatore-automazioni e release-manager).
- **Costo:** il conto di 7 sveglie al giorno contava solo i padroni. Col giro della notizia ogni sveglia può svegliare
  da 2 a 10 senior per lavoro (prova a secco dell'11/12, con la parola comune esclusa). Il ricollaudo dell'11/12 ha
  misurato 9-10 senior con un lavoro, 19 con due lavori nella stessa sveglia, 36 con quattro: il giorno peggiore sta
  fra 5,7 milioni (misurato) e circa 10 milioni di token (stima, non misurata). Il conto vero si rifà prima del «vero».
- **Prove:** `pannello/src/lib/ufficio-sveglia.test.mts` (AR-1443, AR-1444, finestra, riga dell'evento letta da
  `leggiEvento`, padrone non frenato due volte, sito cambiato, flusso in errore); N8N `flussi/test/28c-sveglia-senior.test.mjs`.
