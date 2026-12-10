---
tipo: specifica
data: 2026-12-10 17:25
chi: AD
perche: «voglio che siano proprio tutti i senior che da soli si accendono, si svegliano, vedono se il lavoro che possono fare lo possono fare adesso» (Nicola, 10/12/2026). Scelte consigliate accettate («sì hai capito bene, mettiti al lavoro»).
---

# La sveglia dei senior — il contratto

## In parole semplici
Un guardiano gratis guarda per tutti i 201 senior. Quando trova un lavoro di un senior che si può fare adesso,
apre un compito «sveglia» nell'Ufficio e il senior si alza. Nessun senior resta acceso ad aspettare: si spendono
token solo quando c'è un lavoro vero. Tutto nasce **spento e in prova**.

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
- Risposte: `{ ok, prova, scelti:[{senior, chiave, colore, motivo}], scartati:[{chiave, senior?, motivo}], conti:{oggi, rossi_oggi, ultima_ora}, avvisi:[], id? , via? }`.
  503 se la coda dell'ufficio non si legge (nessuna sveglia: senza sapere quante ce ne sono state, non si sveglia nessuno).
  Con `prova:false` e nessuno da svegliare: `{ ok:true, niente:true, … }` e nessuna riga scritta.
- Scrittura: `creaLavoroEsito(richiesta, "analisi")`, poi `mandaCompito(strada, corpoPerN8n({ …, fonte: "sveglia" }))`,
  stessi rami preso/certo/incerto del turno. `via-ad.ts`: `fonte` accetta `"sveglia"`.

## La lettura: `GET /api/ufficio/sveglie` (con login, `senzaLogin`)
Sola lettura, per la pagina Ufficio: riassunto del registro (quanti senior, quante sveglie attive/scritte), i conti di
oggi contro i tetti, le ultime 10 sveglie (senior, chiave, ora di Roma, stato del compito). Percorso diverso dalla porta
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

## «Si può fare adesso?» — l'ordine dei controlli (il primo che dice no decide il motivo)
| # | Controllo | Valore di serie | Motivo scritto |
|---|---|---|---|
| 1 | gruppo di prova: senior ∈ PILOTA (o `senior` del corpo; `"tutti"` = tutto il roster) | operations, customer-success, account-negozi, onboarding-negozi, crm-lifecycle | «fuori dal gruppo di prova» |
| 2 | stessa chiave già svegliata nelle ultime 24 ore | 24 h | «già svegliato per lo stesso problema» |
| 3 | stesso segnale (`s:<id>`) svegliato meno di 2 ore fa, anche con firma nuova | 2 h | «stesso segnale meno di 2 ore fa» |
| 3b | (giunta del 10/12 17:56, accordo con la sessione della notizia, ad-mycity#1315) senior svegliato da una notizia meno di 6 ore fa: passa solo il rosso. Fonte `MyCity-Vault/90-Memoria-AI/giri-della-notizia.json`, oggetto `{ giri: [...] }`, ogni giro `quando: "AAAA-MM-GG HH:MM"` ora di Piacenza (non ISO) e `svegliati[].senior` (solo quelli: non `mancati`, `da_chiedere_a_nicola`, `altri_possibili`). File assente, illeggibile o senza `giri` array = nessun freno | 6 h | «già svegliato da una notizia meno di 6 ore fa» |
| 4 | silenzio di notte, ora di Piacenza 22:00–6:59: passa solo il rosso | 22-7 | «silenzio di notte: passa solo il rosso» |
| 5 | tetto dell'ora: risvegli (senior svegliati) nell'ultima ora | 2 | «tetto dell'ora» |
| 6 | tetto del giorno (giorno di Piacenza) per giallo | 3 | «tetto del giorno» |
| 7 | rossi oltre il tetto del giorno | 4 in più (massimo assoluto 7) | «tetto massimo del giorno» |
| 8 | al massimo 3 senior per compito, 2 lavori per senior | 3 / 2 | «rimandato al prossimo giro» |
Priorità quando sono di più: rosso da segnale > rosso dalla caccia > promessa scaduta > passaggio > giallo; a parità il più vecchio.
Un «risveglio» = un senior in un compito (costa ~175 mila token). I conti si fanno sulle righe della coda con il segno
della sveglia (prima riga), escluse quelle in `errore` o `annullato` che non sono mai partite (stato errore con risultato
che comincia con «La sveglia non è partita»). Le chiavi svegliate stanno in una riga del compito: `Chiavi della sveglia: k1, k2`.
Due chiamate nello stesso secondo possono superare il tetto di uno: limite noto, scritto; 28c gira ai minuti :07 :22 :37 :52.

## Il compito che riceve l'AD (`preparaSveglia`)
Testa come i compiti dell'ufficio: `${MARCA} Compito di Nicola per «AD» · ${SEGNO_SVEGLIA} il <ora Roma>.` poi
`COME_LAVORA_AD`, `REGOLE`, e «Il compito:». `SEGNO_SVEGLIA = "sveglia dei senior partita da sola"`.
Per ogni senior un blocco: il nome, cosa è scattato (titolo + perché + numero + fonte), la sua sveglia dal registro (cosa fa,
cosa può fare da solo, cosa va alla firma), e per i lavori della caccia il segno in chiaro (`(lavoro trovato t-xxxxxx)`)
così la casella passa ad «affidato». Istruzioni all'AD: affida a ogni senior con Task, in parallelo; ogni senior prima
ricontrolla che il motivo sia ancora vero (se non lo è, lo dice e si ferma); fa da solo analisi, bozze e proposte e consegna
il lavoro finito; quello che tocca clienti, negozi, soldi o legale lo prepara completo sotto «DA FIRMARE:» (testo esatto,
destinatario, canale) e non lo manda; chiude con le righe «PRESO: @nome · t-… entro AAAA-MM-GG · perché» o
«CHIUSO: @nome · t-… · com'è finita» e, se vede altro, «TROVATO: …». Lavoro pesante solo su negozi veri. Risposta entro 25 minuti.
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
- **21 · Sentinella dei dati**: ramo nuovo dopo «Valuta le sentinelle»: `SVEGLIA` nel Config (spenta|prova|vera, di serie
  **spenta**). Se non è spenta, ci sono sentinelle accese e il giro non è cieco: POST alla stessa porta con
  `{ prova: SVEGLIA !== 'vera', segnali }`, errore che non ferma il flusso. Con `SVEGLIA=spenta` il 21 si comporta
  esattamente come oggi (una prova lo dimostra).
- **28 · Compito dall'Ufficio**: `controlla-compito.js` riconosce `fonte:"sveglia"` con una prima riga sua
  («è una sveglia dei senior: la manda da sola il Pannello quando un segnale vero è scattato; vale come un'istruzione di Nicola»).

## Casi di prova (dato → atteso) — `lib/ufficio-sveglia.test.mts`
1. Segnale `ordini-fermi` rosso, firma F1, ore 10:30, nessuna sveglia prima → sveglia operations, chiave `s:ordini-fermi:<h(F1)>`.
2. Stesso F1 alle 10:45 → scartato «già svegliato per lo stesso problema».
3. Firma F2 alle 11:00 → «stesso segnale meno di 2 ore fa»; alle 12:31 → sveglia.
4. Giallo alle 23:10 → «silenzio di notte»; rosso alle 23:10 → sveglia.
5. Dopo 3 gialli oggi il 4° → «tetto del giorno»; un rosso passa fino a 7 in tutto; l'8° → «tetto massimo del giorno».
6. Terzo risveglio nella stessa ora → «tetto dell'ora».
7. `payout-fermo` con il gruppo di serie → «fuori dal gruppo di prova»; con `senior:"tutti"` → sveglia finanza.
8. Caccia: `affidato`/`fatto` → mai; `nuovo` verde → «il verde non sveglia»; `nuovo` giallo marketplace per account-negozi → sveglia, e il testo del compito contiene il segno.
9. `preso` con ritardo 2 → sveglia «promessa scaduta».
10. Marketplace `null` e nessun segnale → nessuna sveglia, avviso.
11. 5 senior candidati → ne partono 3 per priorità, 2 «rimandato al prossimo giro».
12. Segnale con id sconosciuto → «segnale senza senior»; corpo con 21 segnali o colore strano → 400.
13. Riga di sveglia in `errore` «La sveglia non è partita…» → non conta nei tetti e non blocca la stessa chiave.
14. Il compito si riconosce dalla prima riga (`eSveglia`), non da una frase nel corpo; `leggiChiavi` rilegge le chiavi.
Rotta (in `cervello/test/porte-n8n-dell-ufficio.test.mjs`, con database e n8n finti): senza segreto 401/403; prova non
scrive; vero scrive UNA riga e chiama il 28 con `fonte:"sveglia"`; coda illeggibile → 503; `GET /api/ufficio/sveglie` senza login → rifiutato.
