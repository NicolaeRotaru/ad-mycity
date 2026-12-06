---
data: 2026-12-05 23:30
collaudatore: qa (collaudo indipendente)
oggetto: AR-1428 vaglio dei già tentati · AR-1429 difetti nuovi visti dai collaudatori
codice collaudato: commit 9cb7185 (ramo ccr-e848be20-cdgzbh), cervello/riparazione-sessioni.mjs md5 5eb4779d
sito: /home/user/mycity origin/main a1276b1d
---

# Collaudo dei due anelli della riparazione (5/12)

Di cosa parlo: oggi sono state aggiunte due regole al programma che prepara le campagne di riparazione del sito.
La prima toglie dal lavoro le voci già tentate senza successo. La seconda raccoglie i difetti nuovi visti dai collaudatori.
Io le ho provate per cercare dove sbagliano.

## In parole semplici
Le due regole fanno quello che promettono, e le prove automatiche sono verdi.
La prima però ha un difetto grave che oggi non si vede.

Un esempio vero, la voce grave «Un ordine pagato con la carta, annullato e mai rimborsato, non fa suonare nessun allarme».
Oggi ha un solo tentativo fallito: R04 l'ha riparata e il collaudo l'ha giudicata parziale, scritto come `riparazione_05_12`.
Se domani 6/12 qualcuno rilancia il comando `applica` sulla stessa campagna, sulla voce compare una copia identica, `riparazione_06_12`.
Il programma conta due tentativi falliti e toglie la voce dal lavoro, anche se nessuno l'ha ritentata.

L'ho misurato su una copia del registro: le voci gravi da riparare scendono da 56 a 19.
In pratica 37 voci gravi finiscono nella lista per Nicola senza motivo.
E rilanciare quel comando è proprio il passo previsto per recuperare i 18 difetti persi dai collaudatori il 4/12.

Sul resto, la regola toglie dal lavoro 77 voci aperte su 753.
Ne ho controllate 12 a caso: tutte e 12 erano tolte a ragione.
Cercando fra le altre 65 ne ho trovate 4 che un riparatore potrebbe chiudere oggi, tutte minori.
Le 3 voci bloccanti e le 6 gravi tolte sono tolte a ragione.

## Cosa cambia per te
Oggi niente si rompe: il conto di stasera, 77 voci tolte su 753, è giusto.
Il rischio arriva se il comando `applica` viene rilanciato sulla campagna del 4/12 da domani in poi.

## Cosa devi fare
Prima di rilanciare `applica` sul 4/12 va corretto il conteggio delle copie doppie: è il difetto D1 in fondo, tre righe di codice.
Conviene anche non contare più «file di un altro» come tentativo fallito (D2): rientrano 2 voci minori con la modifica già scritta.
Le altre correzioni sono minori e possono aspettare.

## Cosa non ho verificato
- Non ho fatto girare `applica --scrivi` vero: chiede i rami git delle sessioni. L'ho simulato copiando
  il registro e aggiungendo a ogni voce la copia di `riparazione_05_12` con nome `riparazione_06_12`.
- Ho giudicato «riparabile oggi» leggendo il registro. Non ho provato a ripararle: confidenza alta su 7,
  48 e 69, media su 57, bassa su 16.
- Non ho trovato da nessuna parte una risposta di Nicola alle domande dell'onda 3. Se c'è altrove, i
  falsi fuori della classe B potrebbero essere di più.
- Ho letto la copia locale del sito al commit a1276b1, che potrebbe essere indietro rispetto a GitHub.

---

## Dettagli tecnici

### Domanda 1 — Falsi fuori. Verdetto: regge sul campione, da migliorare sulla classe
Comando (rilanciato anche dopo il commit 9cb7185: stesso `perche_gia_tentate`, confrontato con cmp):
```
MARKETPLACE_REPO=/home/user/mycity node cervello/riparazione-sessioni.mjs perimetro --casa sito --profilo tutto \
  --cartella <scratchpad>/coll-per --base a1276b1d50ca651b8f2b1d61468518dffff3412a
📋 sito · profilo tutto: 753 aperti, 753 nel filtro, 461 lavorabili (56 grave, 405 minore)
   fuori · riservate: 131 · domande: 63 · gia_tentate: 77 · senza_percorso: 21
```
Motivi dei 77: scelta_di_nicola 54, non_codice 14, serve_nicola 2, fuori_dal_codice 2, due tentativi falliti 5.
Gravità: 3 bloccanti, 6 gravi, 68 minori.

Campione: le 3 bloccanti più 9 voci estratte a caso (python random.seed(20261205), indici 1, 2, 9, 13, 24, 53, 55, 59, 74).

| # | voce (breve) | fuori a ragione? | perché |
|---|---|---|---|
| 19 B | il sito non dice chi c'è dietro | sì | servono sede, P.IVA e PEC vere su Vercel (05_12 parziale/non_regge) |
| 32 B | ogni unione su main pubblica senza CI | sì | segreti Vercel + variabile RILASCIO_DOPO_CI, solo Nicola |
| 37 B | il rilascio non applica le migrazioni | sì | stessa strada dei segreti (05_12 parziale/non_regge) |
| 1 | reclamo senza foto | sì (condizione) | serve una migrazione: campagna senza migrazioni |
| 2 | «venduto da» senza email | sì | scelta email o PEC, più una migrazione della vista |
| 9 | domande sotto i prodotti | sì | moderazione prima della pubblicazione: scelta |
| 13 | due ordini a due fattorini | sì | domanda aperta + migrazione da applicare |
| 24 G | ruleset «Main» spento | sì | impostazione GitHub |
| 53 | scheletro impedisce il 404 | sì | prove comuni: serve la firma |
| 55 | contestazione vinta e cache | sì | il collaudo ha visto rompe_altro: scelta |
| 59 | avvisi npm audit | sì | salti di versione maggiore: approvazione |
| 74 | migrazione 999b | sì | Nicola applica la 999b |

**Falsi fuori sul campione: 0 su 12.**

Fuori dal campione ho guardato tutte le 5 «due tentativi falliti» e le 30 voci con l'ultimo esito non di Nicola.
Ho trovato due classi:

- **Classe A, «file di un altro» contato come fallimento.** 48 e 69 escono solo così. Il commento del codice
  dice che non contano i tentativi falliti per colpa della sessione e non della voce, e qui è lo stesso caso.
  - 48 «faccine nei titoli delle notifiche»: restano 2 file (`lib/stripe/webhook/fascia-al-pagamento.ts`,
    `ordini.ts`). I «falliti» sono 17_11 parziale (file non miei) e 24_11 serve_file_altrui.
  - 69 «reso di un solo articolo»: `riparazione_onda3` scrive la modifica esatta di
    `app/orders/[id]/return/page.tsx`, righe 12, 100 e 471. I «falliti» sono 27_11 parziale (file non di R28)
    e 05_12 serve_file_altrui.
  - Prova: senza serve_file_altrui fra i falliti rientrano esattamente queste due voci
    (`scratchpad/whatif.mjs`, variante noSFA: «rientrano 2»).
- **Classe B, vecchio esito di Nicola superato dal lavoro dopo.** Basta un esito «di Nicola» in qualunque
  punto della storia per tenere la voce fuori per sempre.
  - 7 «notifica nuovo ordine fino a 5 minuti dopo»: la domanda del 20_11 era «giro ogni minuto o push
    subito?». Poi `lib/push/subito.ts` è stato costruito. `riparazione_onda3` scrive il «cambio esatto, in UN
    commit» in `app/api/orders/cod/route.ts` e `lib/stripe/webhook/ordini.ts`, e 05_12 dice serve_file_altrui.
    Confidenza alta.
  - 57 «“ho già un account” lascia i dati senza scadenza»: la domanda dell'onda 3 era «firmi le 2 ore?».
    05_12 dice «dal link ora valgono un'ora» e che restano solo modifiche di codice (tetto verso il futuro,
    testo a `page.tsx:1558`, pulizia in un file comune). Confidenza media.
  - 16 «finito per oggi»: 05_12 l'ha rifatto in parte e resta il «Salva» nel modulo di un altro. Una delle
    domande, la veloce in attesa, forse è ancora aperta. Confidenza bassa.

**Totale stimato: 3 sicuri (7, 48, 69) e 1 probabile (57) su 77, circa il 5%, tutti minori.**
Nessuna bloccante e nessuna grave tolta per errore. Ho verificato anche 5, 8, 27, 31 e 43.

Nota: «Nicola solo se è l'ultimo esito» NON è la cura. Farebbe rientrare 13 voci (`scratchpad/latest.mjs`),
fra cui la bloccante 37, il 26 (dato di produzione) e il 44 (lettura del database): peggio di oggi.

### Domanda 2 — Esiti letti male. Verdetto: regge sui dati di oggi, da migliorare
Tabella sulle voci APERTE (la sola che il vaglio legge). Script: `scratchpad/tab.mjs aperti`.
- Tipi di `riparazione_*`: oggetto 573 · stringa 7 · booleano 10.
  Su tutto il registro: oggetto 3508, booleano 105 (tutti `riparazione_parziale_N: true`), stringa 18.
- `esito`: scelta_di_nicola 197 · parziale 142 · non_codice 64 · senza_referto 48 · serve_file_altrui 43 ·
  riparato 27 · non_fatto 24 · rimandata_giro3 13 · fuori_dal_codice 6 · gia_riparato_prima 5 · serve_nicola 4.
  Nessun valore sconosciuto.
- `collaudo`: null 298 · assente 105 · parziale 119 · rompe_altro 28 · regge 11 · non_regge 9 ·
  «K18 non_regge» 1 · «K17 parziale» 1 · «K02» 1.

| combinazione | n | come la legge il vaglio | giusto? | prova che cambi qualcosa oggi |
|---|---|---|---|---|
| riparato + parziale/rompe_altro/non_regge | 27 | fallito | sì | — |
| gia_riparato_prima + parziale/non_regge | 3 | non conta | dovrebbe contare (smentito) | variante «gia»: 0 voci cambiano |
| senza_referto + parziale/rompe_altro | 9 | non conta | giusto | variante «senza»: 2 voci uscirebbero, ma sono copie doppie 16_11=17_11 dello stesso giro |
| «K18 non_regge», «K17 parziale» | 2 | regex con ^ non le vede | latente | l'esito è già parziale: 0 impatto |
| booleani riparazione_parziale_5_11 | 10 | ignorati | discutibile | variante «bool»: 0 voci cambiano |
| stringhe riparazione_02_12 | 7 | ignorate | **no per 4 voci** | vedi sotto |
| collaudo_N (66) | 66 | non letti | — | sono tutti su voci chiuse: 0 impatto |
| riverifica_*/nota_* dopo un riparato | — | non lette | latente | ogni «riparato» aperto ha già un collaudo che lo smentisce: 0 impatto |

**Le stringhe del 2-3/12 contengono tentativi falliti che il vaglio non legge.**
- «Un voto detto senza la parola “Google” passa il controllo comune», **grave**.
  - 02_12: «ondata 3: … NON unito: … scarta per errore gli alberghi».
  - 05_12: riparato/rompe_altro.
  - Sono due tentativi falliti per la regola 8, eppure resta lavorabile: è un falso dentro.
- «L'allarme sul fattorino che non ritira»: la stringa dice «Serve una migrazione con assigned_at».
- «Un messaggio segnalato non si può accogliere»: la stringa dice «seconda migrazione … Da proporre a Nicola».

Il danno è minore: un falso dentro costa un giro di riparatore, ma non perde la voce.

**Doppie copie dello stesso esito.** La campagna del 12/11 è stata applicata in 4 giorni diversi.
- Prova sulla voce 43: `riparazione_13_11`, `15_11`, `16_11` e `17_11` sono identiche
  (`{"esito":"riparato","sessione":"R07","collaudo":"parziale","perche":"collaudo: parziale"}`).
- Il vaglio le conta come 4 tentativi. Oggi questo non cambia nessuna voce (variante dedup: 0).
- È però il meccanismo del difetto D1.

**Campo `collaudo` con tre significati.**
- Per gia_riparato_prima, `applica` ci scrive il nome del collaudatore (riparazione-sessioni.mjs:1978).
- Per riparato ci scrive «K03 · come» (:1981).
- Per le voci che restano ci scrive il verdetto (:1980).
- La regex `VERDETTO_SMENTISCE` è ancorata a ^ e regge solo sul terzo caso.

### Domanda 3 — Voce già risposta da Nicola. Verdetto: è il comportamento voluto, ma è un buco: da migliorare
- **Sì, resta fuori per sempre.** Prova con `classifica`: una voce con `riparazione_onda3: scelta_di_nicola`
  e poi `riparazione_06_12: parziale` («Nicola ha scelto (a)…»). Senza --risposte esce FUORI con il
  motivo «riparazione_onda3: «scelta_di_nicola»». Con --risposte rientra.
  Anche dopo un nuovo tentativo, il vecchio esito la rimette fuori al giro dopo.
- **La risposta non lascia traccia sulla voce.**
  - `per-nicola.md` del 4/12, riga 22: «la risposta va in un file per `perimetro --risposte`».
  - È un file per campagna, e `perimetro` ne legge uno solo.
  - Ogni campagna futura deve ritrovare e unire tutti i file di risposte di prima. Se ne dimentica uno,
    le voci risposte tornano fuori in silenzio.
- **Le chiavi di --risposte vanno scritte esattamente in minuscolo e normalizzate.**
  - Prova: il file `qa-flussi|Aspetta Nicola` (con le maiuscole del registro) non aggancia la voce.
  - Esito: «fuori · gia_tentate: 1», e nessun avviso sulle chiavi che non agganciano niente.
- **Il messaggio stampato da perimetro non basta alla regia.**
  - Dice dove guardare (`perche_gia_tentate`), ma il motivo cita il PRIMO campo di Nicola, non l'ultimo, e
    non porta il testo della domanda. Per la 37 cita `riparazione_13_11` di tre settimane fa. La domanda
    vera sta in `riparazione_onda3.domanda` o nel `perche` del 05_12.
  - Per fare la lista per Nicola, la regia deve riaprire il registro voce per voce, 77 volte.
  - Il motivo mescola tre cose diverse: Nicola deve decidere, Nicola deve fare (chiavi Vercel, GitHub),
    oppure manca una condizione della campagna (migrazioni, prove comuni).
  - `--anche-ritentate` è tutto o niente: rimette dentro tutte le 77, comprese le 3 bloccanti che aspettano
    i segreti, anche se è cambiata una condizione sola, per esempio le migrazioni permesse.

### Domanda 4 — Il nome dei campi del collaudo. Verdetto: non colpisce campi veri, ma da migliorare
- **Sui 74 collaudi esistenti la regex non colpisce nessun campo legittimo.**
  - Script su `find consegne/riparazioni -path "*collaudi/*.json"`.
  - Le chiavi di primo livello sono 37 diverse: voci, collaudatore, riparatori, aggiornato, finita,
    campione, nota, parziale, nuovi_difetti_visti, note, base, difetti_nuovi_visti, …
  - Diventano rosse solo `difetti_nuovi_visti` in 2026-12-04-duecento K04, K05 e K06: il bersaglio voluto.
- **La regex è una lista nera, e sbaglia in due direzioni** (prova con `regoleCollaudo`):
  - verde in silenzio, cioè difetti persi di nuovo: `problemi_nuovi_visti`, `scoperte`,
    `regressioni_viste`, `bug_trovati`, `altri_problemi`, `rischi_fuori_titolo`. I collaudatori usano già
    queste parole: in K04-K06, `nato_come` vale «scoperta» o «regressione»;
  - rosso a torto: `campionati`, `esaminati`, `selezionati` (finiscono in «nati»), `nuova_testa` e
    `nuove_prove` (cominciano con «nuov»);
  - il controllo guarda solo il primo livello. Il collaudo K05 del 12/11 ha 24 elenchi `voci[i].difetti`
    con rischi «fuori dal titolo» che non entrano nel registro.
- **Crash con elementi stringa.**
  - Con `nuovi_difetti_visti: ["testo"]`, `regoleNuoviDifetti` lancia un TypeError:
    `Cannot use 'in' operator to search for 'riservato'`, alla riga 1314.
  - Il comando principale lo trasforma in «cieco» invece di un rosso spiegato.
  - Tre collaudi veri usano stringhe: 2026-11-12-sito-tutto/onda9/collaudi K01, K03 e K04.
  - Il difetto c'era già per referti e controlli: adesso è raggiungibile anche dai collaudi.
- **Chi lancia questi comandi da solo:**
  - `applica` non lo chiama nessun programma;
  - `valida-collaudo` lo chiama solo `cervello/riparazione/sorveglia.sh:96`, durante una campagna viva,
    sul file del collaudatore;
  - `cancello-stop.mjs` nomina solo `schede` (riga 95);
  - `radiografia-sessioni.mjs` importa solo funzioni di aiuto (riga 87).
- **Quindi lo stop su una campagna vecchia non fa danni da solo, e sul 4/12 è voluto.** Il danno vero è
  l'incrocio con D1: chi rinomina il campo e rilancia `applica --scrivi` da domani raddoppia gli esiti.
  - Per lo stesso recupero, rinominare il campo non basta.
  - I 18 difetti hanno la forma `{file, gravita_proposta, nato_come, nato_da, testo}`: senza titolo e
    severita, `regoleNuoviDifetti` è rosso. Vanno riscritti uno per uno.

### Domanda 5 — Nati doppi. Verdetto: regge solo sui titoli identici, da migliorare
`scriviNatiSito` (riparazione-sessioni.mjs:372) scarta un nato quando la sua chiave `dimensione|titolo` c'è già.
La chiave è in minuscolo e con gli spazi normalizzati. Prova diretta (`scratchpad/nati.mjs`):
- stesso titolo da R01 e K01: 1 voce scritta e 1 già nota. Regge.
- stesso titolo con maiuscole e spazi diversi: 1 voce. Regge.
- **stesso difetto con parole diverse: 2 voci.**
- **stesso titolo con un punto finale in più: 2 voci.**
- **stesso titolo ma area «pagamenti» invece di «pagamenti-stripe»: 2 voci.** L'area sconosciuta diventa
  in silenzio `qa-flussi`.

Casi veri del 4/12 che nascerebbero doppi:
- K04 «All'apertura della chat il filo resta in cima…» (`app/messages/[id]/page.tsx:231-233`) e
  R09 «Quando arriva o parte un messaggio la pagina della chat salta giù…» (`:232`);
- K06 «I voti detti senza Google passano ancora…» e R13 «I voti detti senza stelle né conteggio passano
  ancora…». In più c'è già aperta la voce grave «Un voto detto senza la parola “Google”…».

Il danno è minore: esiste una pulizia dei doppioni (`radiografia-marketplace-conti.mjs`, campo `doppione_di`).
L'ultimo test di `riparazione-vaglio.test.mjs` controlla solo il conteggio «1 difetti nati» senza `--scrivi`.
Non prova la scrittura nel registro.

### Domanda 6 — Le prove. Verdetto: regge, con 4 mutazioni che sopravvivono
- `node --test cervello/test/riparazione-vaglio.test.mjs`: 9 su 9 verdi.
- `node --test cervello/test/riparazione-sessioni.test.mjs`: 83 su 83 verdi.
- `node cervello/non-vacuita.mjs --difetti AR-1428,AR-1429`: «tutte e 5 le mutazioni rendono rosso il loro test».

Mutazioni mie, su una copia nello scratchpad (`scratchpad/muta.mjs`). Senza mutazione: 0 test rossi.

| mutazione | esito |
|---|---|
| `>= TETTO_TENTATIVI` diventa `>` | presa (3 rossi) |
| togliere `smentito` | presa (1 rosso) |
| togliere `serve_nicola` da ESITI_DI_NICOLA | presa (1 rosso) |
| togliere `rossa_al_controllo` dal verdetto | presa (1 rosso) |
| --risposte non vale per il vaglio | presa (1 rosso) |
| **regex del nome ristretta a `/^difetti_nuovi_visti$/`** | **sopravvive**: la promessa «un altro nome è rosso» è provata su un nome solo |
| **i nati dei collaudi perdono `sessione`** (la fonte diventa «· undefined») | **sopravvive** |
| **il vaglio guarda solo il primo esito per Nicola** | **sopravvive**: nessuna prova con più tentativi in cui l'esito di Nicola non è il primo |
| togliere `.trim()` sull'esito | sopravvive (innocuo) |

### Difetti trovati, con gravità e correzione

**D1 — grave: rilanciare `applica` in un altro giorno raddoppia gli esiti, e il vaglio conta le copie.**
Va corretto prima di recuperare i 18 nati del 4/12.
- Dove:
  - `applica` scrive `riparazione_${GG}_${MM}` con la data del lancio (riga 1944), non con la campagna;
  - non controlla se la campagna è già scritta sulla voce;
  - `tentativiDi` (riga 425) conta ogni campo.
- Prova:
  - registro copiato, a 127 voci aperte aggiunta la copia identica di `riparazione_05_12` come `riparazione_06_12`;
  - poi `perimetro … --registro <copia>`;
  - risultato: già tentate da 77 a 130, lavorabili da 461 a 408, gravi lavorabili da 56 a 19;
  - 53 voci lavorabili hanno oggi un solo fallimento, il 05_12, e 37 di queste sono gravi;
  - è già successo: la campagna del 12/11 ha lasciato 4 copie identiche (13, 15, 16 e 17/11).
- Correzione, prima parte, in `tentativiDi`: contare una volta sola lo stesso tentativo.
  ```js
  const visti = new Set();
  // dentro il ciclo, dopo `const esito = v.esito.trim();`
  const impronta = JSON.stringify([esito, v.sessione ?? null, v.collaudo ?? null, v.perche ?? v.cosa_resta ?? null]);
  if (visti.has(impronta)) continue;
  visti.add(impronta);
  ```
- Correzione, seconda parte, in `applica`: scrivere `campagna: nomeCampagna` dentro ogni oggetto
  `riparazione_*` (righe 1978-1981). Se la voce ha già un campo `riparazione_*` con la stessa campagna,
  riscrivere quel campo invece di crearne uno nuovo.
- Prova nuova: lo stesso esito parziale scritto sotto due date deve dare 1 fallimento, e la voce deve restare
  lavorabile.

**D2 — minore: «serve_file_altrui» contato come tentativo fallito.**
- È colpa della divisione dei file fra le sessioni, non della voce. Fa uscire 48 e 69, che hanno la modifica
  già scritta.
- Correzione:
  - `const ESITI_FALLITI = new Set(["parziale"]);`
  - nella prova «due giri», sostituire `serve_file_altrui` con un secondo `parziale`;
  - nella skill, riga 59, togliere «file di un altro».

**D3 — grave: la classe dei nomi diversi resta aperta. Il controllo è una lista nera.**
- È la stessa classe del difetto AR-1429: difetti persi in silenzio. Le parole dei collaudatori
  («scoperta», «regressione») passano verdi.
- Correzione: aggiungere in `regoleCollaudo` una regola sulla forma, che prende qualunque nome.
  ```js
  const AMMESSI_CON_FILE = new Set(["voci", "nuovi_difetti_visti", "prove_ritoccate"]);
  for (const [k, val] of Object.entries(c))
    if (!AMMESSI_CON_FILE.has(k) && Array.isArray(val) && val.some((o) => o && typeof o === "object" && ("file" in o || "titolo" in o || "testo" in o)))
      rossi.push(`«${k}»: un elenco di difetti va in «nuovi_difetti_visti» (titolo, dimensione, severita, file), se no non entra nel registro`);
  ```
- Verifica sui 74 collaudi veri: la regola colpisce solo `difetti_nuovi_visti` (3, il bersaglio) e
  `prove_ritoccate` (2 collaudi del 12/11, messo fra gli ammessi). Nessun falso rosso.
- La regex resta solo come aiuto.
- Prove nuove: un collaudo con `scoperte` e uno con `nati` devono essere rossi, uno con `campionati` verde.

**D4 — minore: crash con elementi stringa in `nuovi_difetti_visti`.**
- Il comando risponde «cieco» invece di un rosso. Vale anche per referti e controlli.
- Correzione in `regoleNuoviDifetti`, prima riga del ciclo:
  ```js
  if (!n || typeof n !== "object" || Array.isArray(n)) { rossi.push(`un difetto nuovo va scritto come oggetto { titolo, dimensione, severita, file }, non ${JSON.stringify(n).slice(0, 60)}`); continue; }
  ```

**D5 — minore: la risposta di Nicola non lascia traccia sulla voce, e la lista per Nicola non porta la domanda.**
- Correzione, prima parte:
  - quando Nicola risponde, la regia scrive sulla voce `risposta_nicola_GG_MM: { testo, il }`;
  - `tentativiDi` ignora gli esiti di Nicola scritti prima dell'ultima `risposta_nicola_*`;
  - in alternativa, un file fisso `MyCity-Vault/90-Memoria-AI/risposte-riparazione.tsv`, letto sempre da
    `perimetro`.
- Correzione, seconda parte, in `perchéGiaTentata`:
  - citare l'ULTIMO campo di Nicola (`t.findLast(...)`) con i primi 200 caratteri di `domanda`, `perche`
    o `cosa_resta`;
  - dire di che tipo è il blocco: decisione, azione esterna, migrazione, prove comuni.
- Correzione, terza parte: normalizzare le chiavi di `--risposte` come fa `chiaveProblema`, e stampare quante
  chiavi non agganciano nessuna voce.
- Per la prossima campagna: 7, 48 e 69 possono entrare con `--risposte`. Il 57 va confermato prima con Nicola.

**D6 — minore: le stringhe `riparazione_02_12` con tentativi falliti non vengono lette.**
- Effetto: un falso dentro grave, la voce «Un voto detto senza “Google”».
- Correzione:
  - in `tentativiDi`, contare una stringa `riparazione_*` come fallita se combacia con
    `/NON unito|non regge|rompe/i`;
  - oppure riscrivere quelle 7 righe come oggetti.

**D7 — minore: il campo `collaudo` ha tre significati.**
- Inoltre un gia_riparato_prima smentito dal collaudo non conta.
- Oggi l'impatto è zero.
- Correzione:
  - `applica` scrive `{ esito, sessione, collaudatore, verdetto, perche }`;
  - `tentativiDi` legge `v.verdetto ?? v.collaudo`, con la regex senza ancora:
    `/\b(parziale|non_regge|rompe_altro|rossa_al_controllo)\b/`;
  - e `smentito` vale anche per `gia_riparato_prima`.

**D8 — minore: nati doppi quando riparatore e collaudatore descrivono lo stesso difetto con parole o aree diverse.**
- Correzione in `scriviNatiSito`: se un nato della stessa corsa, di un'altra sessione, ha lo stesso percorso
  di file (senza la riga), lo scrive lo stesso ma con `doppione_probabile_di: <chiave>`. La pulizia dei
  doppioni lo trova.
- Avvisare quando l'area dichiarata non esiste: oggi diventa `qa-flussi` in silenzio.

**D9 — minore: buchi nelle prove (le 3 mutazioni sopravvissute sopra).**
- Prove da aggiungere:
  - nomi `nati` e `scoperte` rossi;
  - il nato di un collaudo con fonte «· K01», controllando `decisioni.json` o la scrittura su un registro
    temporaneo;
  - una voce `non_fatto` poi `scelta_di_nicola` che deve restare fuori;
  - le due date identiche di D1.
