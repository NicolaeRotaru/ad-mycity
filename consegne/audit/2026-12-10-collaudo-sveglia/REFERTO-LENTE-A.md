---
tipo: referto di collaudo
data: 2026-12-10 19:05
chi: collaudatore Lente A (non ha costruito il pezzo)
pezzo: la sveglia dei senior — ad-mycity 397d72173 · N8N 55d9a6f
---

# Referto Lente A — la sveglia dei senior

**VERDETTO: BOCCIATO** — la sveglia si risveglia da sola con le righe «TROVATO» delle sue stesse risposte: dal primo risveglio il tetto del giorno diventa il consumo di ogni giorno, e un segnale vero della sentinella che arriva dopo resta fuori.

## In parole semplici
La sveglia dei senior è il guardiano che ogni 15 minuti decide se svegliare un senior per un lavoro, e quanto spendere. Il mio compito era provare a romperla. I freni, presi uno per uno, funzionano. Ho rotto 93 volte il codice, un pezzo alla volta, e 83 volte le prove sono diventate rosse. Le porte sono chiuse come promesso: senza il segreto giusto nessuno scrive nella coda. Il guaio sta nel giro intero. Ogni sveglia chiede al senior di chiudere con «TROVATO: …». L'AD ricopia quelle righe col nome del senior, e la caccia le legge come lavori nuovi da fare. Così il giro dopo, un quarto d'ora più tardi, sveglia di nuovo lo stesso senior per il lavoro che ha appena trovato lui. Detto in un altro modo: la sveglia si dà la carica da sola. Si ferma solo sui tetti (2 l'ora, 3 gialli al giorno).

## Cosa cambia per te
- Se si accende così, si spendono circa 525 mila token al giorno, ogni giorno. Cioè 3 risvegli da circa 175 mila token l'uno, anche quando nel marketplace non succede niente. Basta che un senior scriva un TROVATO rosso per arrivare a 7 risvegli, circa 1,2 milioni di token.
- Il segnale vero arriva dopo e trova il tetto già pieno. L'ho visto succedere: «2 ordini oltre lo slot promesso» è stato scartato con «tetto del giorno».
- La promessa «massimo 7 sveglie al giorno» vale per il giorno di calendario di Piacenza. Su 24 ore di fila, a cavallo della mezzanotte, ne ho contate 14 in 7 ore (circa 2,45 milioni di token).

## Cosa devi fare
Niente, per ora. Il rimedio è del costruttore: i lavori nati dalla risposta di una sveglia non devono svegliare nessuno, oppure solo dopo un'età minima e mai lo stesso senior che li ha scritti. Ci vuole anche una prova che faccia girare due giri, con la risposta finta in mezzo. Prima di accendere la modalità «vero» va rifatto questo collaudo.

## Cosa non ho verificato
Non ho chiamato n8n vero, il Pannello in produzione o Supabase. Il database e n8n erano finti, cioè le copie delle prove. Non ho misurato i 175 mila token a risveglio: è il numero dello SPEC. Ho scritto io la risposta dell'AD con le righe TROVATO, seguendo l'istruzione che l'AD riceve già oggi. Non l'ho vista scritta da un AD vero. Il resto è in fondo.

---

## Dettagli tecnici

### Come ho lavorato
- Copie: `ad-mycity` su 397d72173, `N8N` su 55d9a6f. Le prove di partenza erano tutte verdi: sveglia 21/21, rotta 29/29, generatore 5/5, serratura 11/11, N8N 548 su 550 (2 saltate). Anche i 33 file del Pannello passano tutti (38 s).
- Banco (fuori dalle copie, nella cartella di lavoro): `/tmp/claude-0/s/179154724192/scratchpad/collaudo-a/banco-a/`.
  - `muta-ad.sh` e `muta-n8n.sh`: applicano una mutazione, controllano che il file sia cambiato davvero, lanciano le prove e rimettono a posto con `git checkout`.
  - `mutazioni.sh`: le 93 mutazioni esatte, da rilanciare con `bash mutazioni.sh`, in circa 20 minuti.
  - `banco.mjs`: la rotta vera montata col database e n8n finti delle prove.
  - Gli scenari: `anello-trovato.mjs`, `anello-fame.mjs`, `concorrenza.mjs`, `orfani-promessa.mjs`, `permessi.mjs`, `21-corpo.mjs`, `21-morte.mjs`, `simula-*.mts`, `ora-legale.mts`, `peso.mts`, `dati.mts`, `orologio.mjs`.
- Prove lanciate a ogni mutazione del Pannello:
  - `pannello/src/lib/` (`ufficio-sveglia`, `ufficio-via-ad`, `ufficio-accesso`, `ufficio-turno`);
  - `cervello/test/` (`porte-n8n-dell-ufficio`, `sveglie-senior`, `pannello-serratura`, `c1-porta-aperta-per-default`, `serratura-ramo`, `porte-pannello`);
  - cioè tutti i file di prova che importano `ufficio/sveglia`, `serratura` o il registro (controllato con grep).
- Per N8N, a ogni mutazione: `node --test flussi/test/*.test.mjs`.

### Tabella delle mutazioni (93; comando esatto di ognuna in `banco-a/mutazioni.sh`, riga col nome uguale)
Uso: `bash banco-a/muta-ad.sh "<nome>" <file> '<espressione perl>'` (o `muta-n8n.sh`). Esito: ROSSO = almeno una prova rossa.

| # | Mutazione | file:riga | Rosse? | Prova che la ferma |
|---|---|---|---|---|
| 1 | Controllo 1 gruppo di prova spento | sveglia.ts:607 | sì | caso 7; rotta «niente» |
| 2 | Controllo 2 stessa chiave 24 h spento | sveglia.ts:609 | sì | casi 2, 13; rotta «vera…» |
| 3 | Controllo 3 stesso segnale 2 h spento | sveglia.ts:611 | sì | caso 3 |
| 4 | Controllo 3b notizia spento | sveglia.ts:613 | sì | caso 3b; rotta notizia |
| 5 | Controllo 4 notte spento | sveglia.ts:615 | sì | caso 4 |
| 6 | Controllo 5 tetto dell'ora spento | sveglia.ts:617 | sì | casi 6, 11 |
| 7 | Controllo 6 tetto del giorno spento | sveglia.ts:619 | sì | caso 5 |
| 8 | Controllo 7 tetto massimo spento | sveglia.ts:621 | sì | caso 5 |
| 9 | Controllo 8 posti nel compito spento | sveglia.ts:623 | sì | caso 11 |
| 10 | Solo «2 lavori per senior» spento | sveglia.ts:623 | sì | caso 11 |
| 11 | Solo «3 senior per compito» spento | sveglia.ts:623 | sì | caso 11 |
| 12 | Notte dalle 23 | sveglia.ts:42 | sì | caso 4 |
| 13 | Notte dalle 21 | sveglia.ts:42 | sì | caso 4 |
| 14 | Notte fino alle 6 | sveglia.ts:43 | sì | casi 4, 4 bis |
| 15 | Notte fino alle 8 | sveglia.ts:43 | sì | casi 4, 4 bis |
| 16 | `>` invece di `>=` (22:00) | sveglia.ts:510 | sì | caso 4 |
| 17 | `<=` invece di `<` (7:00) | sveglia.ts:510 | sì | casi 4, 4 bis |
| 18 | Ora di Piacenza +1 minuto | sveglia.ts:503 | sì | casi 4, 4 bis |
| 19 | Ora di Piacenza −1 minuto | sveglia.ts:503 | sì | casi 4, 4 bis |
| 20 | Ora in UTC invece che a Roma | sveglia.ts:503 | sì | casi 4, 4 bis |
| 21 | Conto del giorno in UTC | sveglia.ts:436 | sì | caso 4 bis |
| 22 | Finestra solo 24 h (giorno di 25 ore) | sveglia.ts:541 | sì | caso 4 bis |
| 23 | Righe annullate tolte dal conto | sveglia.ts:420 | sì | caso 13 |
| 24 | Tutte le righe in errore tolte | sveglia.ts:420 | sì | caso 13 |
| 25 | `nonPartita` senza la frase | sveglia.ts:407 | sì | caso 13 |
| **26** | **`nonPartita` senza lo stato** | **sveglia.ts:407** | **NO** | — buco B1 |
| 27 | Riga senza senior conta 1 invece di 3 | sveglia.ts:429 | sì | caso 6 |
| **28** | **Data illeggibile vale 0 invece di «adesso»** | **sveglia.ts:423** | **NO** | — buco B2 |
| 29 | `eSveglia` guarda tutto il testo | sveglia.ts:372 | sì | caso 14 |
| 30 | `prova` di serie falsa | sveglia.ts:165 | sì | caso 12; rotta prova |
| 31 | `prova: "false"` scritto sveglia | sveglia.ts:165 | sì | caso 12; rotta prova |
| 32 | 24 h → 12 h | sveglia.ts:34 | sì | caso 4 bis |
| 33 | 24 h → 48 h | sveglia.ts:34 | sì | casi 2, 4 bis |
| **34** | **2 h → 1 h (stesso segnale)** | **sveglia.ts:36** | **NO** | — buco B3 |
| 35 | 6 h → 3 h (notizia) | sveglia.ts:38 | sì | caso 3b |
| 36 | Tetto dell'ora 2 → 3 | sveglia.ts:45 | sì | casi 6, 11 |
| 37 | Tetto del giorno 3 → 4 | sveglia.ts:47 | sì | caso 5 |
| 38 | Rossi in più 4 → 5 | sveglia.ts:49 | sì | caso 5 |
| 39 | 3 senior → 4 per compito | sveglia.ts:52 | sì | casi 6, 11 |
| 40 | 2 lavori → 3 per senior | sveglia.ts:53 | sì | caso 11 |
| 41 | Gruppo di prova + finanza | sveglia.ts:32 | sì | caso 7, registro, rotta |
| 42 | Rossi di oggi non contati | sveglia.ts:444 | sì | casi 4 bis, 5 |
| 43 | Ultima ora = 2 h | sveglia.ts:446 | sì | caso 6 |
| 44 | Ultima ora = 30 min | sveglia.ts:446 | sì | caso 6 |
| 45 | Caccia senza compiti letti sveglia | sveglia.ts:313 | sì | caso 10 |
| 46 | «affidato» tolto dal salto | sveglia.ts:318 | no | equivalente: l'`else continue` lo salta comunque |
| 47 | Promessa in tempo sveglia | sveglia.ts:326 | sì | caso 9 |
| 48 | Sentinella ascolta anche le «scritte» | sveglia.ts:250 | no | equivalente: le scritte hanno `fonte:"scritta"` |
| **49** | **Caccia sveglia anche senza sveglia nel registro** | **sveglia.ts:244** | **NO** | — buco B4 |
| **50** | **Segnale verde sveglia** | **sveglia.ts:292** | **NO** | — buco B5 |
| 51 | Priorità invertita | sveglia.ts:546 | sì | casi 11, 14, compito |
| 52 | Porta: controllo del segreto tolto | route.ts:59 | sì | rotta 401 e 503 |
| 53 | Porta: segreto da un'altra intestazione | route.ts:57 | sì | rotta 401 |
| 54 | Porta: coda illeggibile = vuota | route.ts:76 | sì | rotta 503 |
| **55** | **Porta: niente 503 con 200 righe (coda letta a metà)** | **route.ts:78** | **NO** | — buco B6 |
| 56 | Porta: in prova scrive | route.ts:100 | sì | rotta prova, notizia |
| 57 | Porta: rifiuto certo non segna l'errore | route.ts:121 | sì | rotta «n8n che rifiuta» |
| 58 | Porta: incerto segnato «non partita» | route.ts:126 | sì | rotta «n8n muto» |
| 59 | Porta: «preso» non messo in corso | route.ts:115 | sì | rotta «vera…» |
| 60 | Porta: fonte «pannello» invece di «sveglia» | route.ts:113 | sì | rotta «vera…» |
| **61** | **Porta: coda letta dalla mezzanotte del server** | **route.ts:75** | **NO** | — buco B7 |
| 62 | Porta: coda letta senza `risultato` | route.ts:75 | sì | rotta «n8n che rifiuta» |
| 63 | Porta: giri della notizia non letti | route.ts:89 | sì | rotta notizia |
| 64 | Esenzione allargata a `/api/ufficio` | serratura.ts:154 | sì | serratura, ufficio-accesso, via-ad |
| 65 | Esenzione per prefisso senza «/» | serratura.ts:168 | no | equivalente oggi (nessuna rotta `/api/ufficio/sveglia…`), latente: buco B8 |
| 66 | Esenzione `/api/ufficio/svegli` + prefisso (apre `/sveglie`) | serratura.ts:154 | sì | serratura, ufficio-accesso |
| 67 | Esenzione con difesa che ammette tutti | serratura.ts:157 | sì | c1-porta-aperta, ufficio-accesso |
| 68 | 28c `MODALITA` di serie «vero» | 28c/costruisci.mjs:48 | sì | 28c corpo, flusso |
| 69 | 28c prova falsa se MODALITA vuota | 28c/prepara-sveglia.js:12 | sì | 28c corpo |
| 70 | 28c prova sempre falsa | 28c/prepara-sveglia.js:14 | sì | 28c corpo |
| 71 | 28c nasce acceso | 28c/costruisci.mjs:96 | sì | 28c flusso |
| 72 | 28c ritenta | 28c/costruisci.mjs:58 | sì | 28c chiamata |
| 73 | 28c ogni minuto | 28c/costruisci.mjs:28 | sì | 28c flusso |
| 74 | 28c guasto sempre «nuovo» (spam al 99) | 28c/esito-sveglia.js:43 | sì | 28c esito |
| 75 | 28c guasto mai detto | 28c/esito-sveglia.js:43 | sì | 28c esito |
| 76 | 28c un 503 vale «funziona» | 28c/esito-sveglia.js:32 | sì | 28c esito |
| 77 | 28c `ok:false` con 200 vale «funziona» | 28c/esito-sveglia.js:32 | sì | 28c esito |
| 78 | 21 `SVEGLIA` di serie «vera» | 21/costruisci.mjs:35 | sì | 21 sveglia |
| 79 | 21 `SVEGLIA` di serie «prova» | 21/costruisci.mjs:35 | sì | 21 sveglia, controlli |
| 80 | 21 Config `SVEGLIA` «vera» (costante intatta) | 21/costruisci.mjs:80 | sì | 21 sveglia, controlli |
| 81 | 21 manda anche da cieco | 21/sveglia-segnali.js:18 | sì | 21 giro cieco |
| 82 | 21 cieco solo se `=== true` | 21/sveglia-segnali.js:18 | sì | 21 giro cieco |
| 83 | 21 prova sempre falsa | 21/sveglia-segnali.js:56 | sì | 21 sveglia |
| 84 | 21 «spenta» non ferma | 21/sveglia-segnali.js:17 | sì | 21 misure |
| 85 | 21 esito lancia un errore | 21/sveglia-esito.js:8 | sì | 21 guasto non ferma |
| 86 | 21 la chiamata ferma il flusso | 21/costruisci.mjs:113 | sì | 21 controlli, guasto |
| 87 | 21 più di 20 segnali | 21/sveglia-segnali.js:52 | sì | 21 misure |
| 88 | 21 firma lunga non accorciata | 21/sveglia-segnali.js:39 | sì | 21 misure |
| 89 | 28 tetto conversazione 58.500 → 60.500 | 28/controlla-compito.js:42 | sì | 28 peso |
| 90 | 28 tetto conversazione 58.500 → 59.500 | 28/controlla-compito.js:42 | sì | 28 peso |
| 91 | 28 prima riga sveglia +1.000 byte | 28/controlla-compito.js:57 | sì | 28 peso (62.035 > 62.000) e riga esatta |
| 92 | 28 compito massimo 48.000 → 60.000 | 28/controlla-compito.js:20 | sì | 28 rifiuti |
| 93 | 28 fonte «sveglia» non riconosciuta | 28/controlla-compito.js:52 | sì | 28 sveglia, peso |

Conto: 83 su 93 diventano rosse. Restano verdi 10. Di queste, 3 sono equivalenti (righe 46, 48 e 65; la 65 è anche un buco latente, B8). Le altre 7 sono buchi veri nelle prove, da B1 a B7. Una mutazione in più, un errore lanciato dentro il `try` del 21, è equivalente e non sta in tabella.

**Le mutazioni verdi, col comando esatto** (dalla cartella `banco-a`):
- B1 `bash muta-ad.sh "nonPartita senza lo stato" pannello/src/lib/ufficio/sveglia.ts 's/\Qreturn r.stato === "errore" && String(r.risultato ?? "").startsWith(INIZIO_NON_PARTITA);\E/return String(r.risultato ?? "").startsWith(INIZIO_NON_PARTITA);/'`. Una risposta dell'AD in «fatto» che comincia con «La sveglia non è partita…» smetterebbe di contare. Il codice di oggi è giusto, ma nessuna prova lo tiene fermo. La frase è plausibile, perché l'istruzione 2 dice «se il motivo non è più vero, lo dice e si ferma».
- B2 `bash muta-ad.sh "Data illeggibile non conta" pannello/src/lib/ufficio/sveglia.ts 's/\Qms: Number.isFinite(t) ? t : Number.POSITIVE_INFINITY, chiavi\E/ms: Number.isFinite(t) ? t : 0, chiavi/'`. Impatto basso: PostgREST dà sempre `created_at`.
- B3 `bash muta-ad.sh "ORE_STESSO_SEGNALE 2->1" pannello/src/lib/ufficio/sveglia.ts 's/ORE_STESSO_SEGNALE = 2;/ORE_STESSO_SEGNALE = 1;/'`. Il caso 3 prova a 30 minuti e a 2 ore e 1 minuto: ogni valore da 0,51 a 2 ore passa. È il freno che regge il caso della firma che cambia.
- B4 `bash muta-ad.sh "Caccia senza voce nel registro" pannello/src/lib/ufficio/sveglia.ts 's/\Qreturn voce?.sveglie.find((s) => s.fonte === fonte && s.stato === "attiva") ?? null;\E/return voce?.sveglie.find((s) => s.fonte === fonte) ?? { id: "x", fonte, segnale: "", colore: "giallo", fa: "", da_solo: "", per_firma: "", stato: "attiva" };/'`. Il motivo «senza sveglia attiva» non è mai provato.
- B5 `bash muta-ad.sh "Verde dei segnali sveglia" pannello/src/lib/ufficio/sveglia.ts 's/\Qif (s.colore === "verde") {\E/if (false) {/'`. Nessuna prova manda un segnale verde. Con `senior:"tutti"` il verde di calo-ordini sveglierebbe analista.
- B6 `bash muta-ad.sh "Porta: niente 503 con coda letta a metà" pannello/src/app/api/ufficio/sveglia/route.ts 's/\Qif (righe.length >= LIMITE_RIGHE) {\E/if (false) {/'`. Con n8n spento ci si arriva davvero vicino: vedi M5.
- B7 `bash muta-ad.sh "Porta: finestra dalla mezzanotte del server" pannello/src/app/api/ufficio/sveglia/route.ts 's/\QinizioFinestraSveglia(adesso), LIMITE_RIGHE, true);\E/new Date(new Date().setHours(0,0,0,0)).toISOString(), LIMITE_RIGHE, true);/'`. La prova della rotta mette ogni riga «adesso», mai prima di mezzanotte. Se la rotta smettesse di passare la finestra giusta, la stessa chiave si risveglierebbe dopo la mezzanotte UTC, e nessuno se ne accorgerebbe.
- B8 (latente) `bash muta-ad.sh "Esenzione: prefisso senza barra" pannello/src/lib/serratura.ts 's/\Qpercorso.startsWith(e.path + "\/")\E/percorso.startsWith(e.path)/'`. La prova guarda solo `/api/ufficio/sveglie`, che non comincia con «sveglia». Una rotta futura `/api/ufficio/sveglia-stato` nascerebbe senza login.

### Difetti

**G1 · GRAVE — la sveglia si risveglia da sola, e il tetto del giorno lo consuma lei** (catalogo n. 18 «il pezzo rilancia se stesso», n. 20 «il caso peggiore»)
- Cosa succede, in quattro passi:
  - L'istruzione 6 della sveglia chiede di chiudere con «TROVATO: …».
  - `COME_LAVORA_AD` chiede all'AD di ricopiare quelle righe «col nome del senior dopo i due punti se manca»: viene «TROVATO: @operations · giallo · …».
  - La caccia (`trovatiNellaRisposta`) ne fa un lavoro «nuovo», giallo di serie, di quel senior, che è nel gruppo di prova. Non c'è nessuna età minima, e la sveglia «lavoro-trovato» è attiva per tutti.
  - Il giro dopo, 15 minuti più tardi, sveglia di nuovo lo stesso senior per il lavoro che ha appena scritto.
- Lo fermano solo il tetto dell'ora e quello del giorno. Ogni risposta porta in genere più di una riga TROVATO: la Carta la chiede in ogni chiusura, e la sveglia ne lavora al massimo 2 per senior. Così l'arretrato non si svuota mai, e ogni mattina dalle 7:07 i 3 posti gialli si riempiono da soli.
- A parità di colore passa il lavoro più vecchio. Il TROVATO di ieri batte il segnale della sentinella arrivato adesso.
- Comandi: `cd /tmp/claude-0/s/179154724192/scratchpad/collaudo-a/banco-a && TMPDIR=$PWD/tmp node anello-trovato.mjs && TMPDIR=$PWD/tmp node anello-fame.mjs`
- Output vero:
  ```
  giro 1: status 200 via=ad … scelti=[["operations","t:t-5ae9ab","lavoro trovato e mai preso"]] conti={"oggi":0,…}
  giro 2: status 200 via=ad … scelti=[["operations","t:t-5f7dfe","lavoro trovato e mai preso"]] conti={"oggi":1,"ultima_ora":1}
  giro 3: … niente=true scartati=["tetto dell'ora"]
  ---
  giro 1: SVEGLIA [["operations","t:t-5ae9ab"]]
  giro 2: SVEGLIA [["operations","t:t-54f036"]]
  giro 3: SVEGLIA [["operations","t:t-57f03b"]]
  segnale vero della sentinella: niente [["t:t-56f039","tetto del giorno"],["s:consegne-in-ritardo:","tetto del giorno"]] conti={"oggi":3,…}
  ```
  `t-5f7dfe`, `t-54f036`, `t-57f03b` e `t-56f039` sono lavori nati dalle risposte delle sveglie, non da un fatto del marketplace.
- Capita da solo: sì. Ci vogliono soltanto la Carta (riga TROVATO in ogni chiusura), `COME_LAVORA_AD` (il nome del senior aggiunto) e l'istruzione 6 della sveglia.
- Rimedio in una riga: un lavoro TROVATO scritto nella risposta di un compito-sveglia non sveglia nessuno, oppure sveglia solo dopo 24 ore e mai chi l'ha scritto. In più una prova a due giri con la risposta finta in mezzo.

**M1 · minore — due chiamate insieme: sveglia doppia e tetto dell'ora raddoppiato** (lo SPEC dice «di uno, nello stesso secondo»: è di più, e la finestra è più larga)
- La finestra è il tempo fra la lettura della coda e la scrittura: dentro c'è la lettura della caccia, fino a 8 s.
- Comando: `TMPDIR=$PWD/tmp node concorrenza.mjs`
- Output:
  ```
  stessa POST insieme: status 200/200, via ad/ad, righe nella coda 2, invii a n8n 2, chiavi [["s:ordini-fermi:2dc81396"],["s:ordini-fermi:2dc81396"]]
  21 e 28c insieme: … senior svegliati in tutto 4 (operations, crm-lifecycle, crm-lifecycle, customer-success) contro il tetto dell'ora di 2
  ```
- Capita da solo: raro. Il 21 e il 28c sono sfasati di 7 minuti, quindi serve un ritardo di n8n o un avvio a mano.
- Rimedio: rileggere la coda subito prima di scrivere (la finestra scende a millisecondi), oppure un vincolo unico sulla chiave nel database.

**M2 · minore — «massimo 7 al giorno» vale per il giorno di calendario, non per 24 ore**
- Comando: `cd …/ad-mycity && node --import ./cervello/test/hook-ts.mjs …/banco-a/simula-caccia.mts rossi-caccia 2026-12-10T19:00:00Z 30`
- Output: `10, 20:00 → operations=rosso, customer-success=rosso … 11, 03:00 → operations=rosso` · `massimo di risvegli in 24 ore mobili: 14`. Sono 14 risvegli in 8 compiti dalle 20:00 alle 03:00, 6 compiti di notte.
- Capita da solo: sì, se i rossi arrivano a cavallo della mezzanotte.
- Rimedio: un tetto anche sulle 24 ore mobili, oppure scrivere nel contratto «7 per giorno di calendario, 14 in 24 ore».

**M3 · minore (conforme allo SPEC, da far decidere a Nicola) — un rosso che cambia firma sveglia lo stesso senior 7 volte al giorno, 4 di notte, e blocca tutti i gialli**
- Le firme del 21 contengono conteggi o elenchi di ordini: payout `n`, consegne `n`, carrelli `n`, ordini-fermi con gli id. Ogni cambio è una chiave nuova, e il solo freno è quello delle 2 ore.
- Comando: `node --import ./cervello/test/hook-ts.mjs …/banco-a/simula-giorno.mts rosso-che-cambia` (e `… tutto`)
- Output: `11, 00:00 / 02:00 / 04:00 / 06:00 / 08:00 / 10:00 / 12:00 → operations=rosso` · `risvegli per giorno: 7`. Nello scenario «tutto» (5 segnali, `senior:"tutti"`) in 48 ore non si sveglia nessun giallo, perché dalle 04:00 `oggi` vale 3. Un giallo che cresce (carrelli 3, 4, 5…) dà 3 risvegli al giorno, alle 07:00, 09:00 e 11:00.
- Capita da solo: sì, appena un ordine si ferma e la lista cambia.
- Rimedio: per lo stesso segnale, dopo il primo risveglio del giorno si risveglia solo se il colore sale. Oppure la firma confronta gli elementi, non il conteggio.

**M4 · minore (correttezza della casella) — una promessa scaduta diventa «fatto» quando l'AD risponde senza la riga PRESO**
- Comando: `TMPDIR=$PWD/tmp node orfani-promessa.mjs`
- Output: `promessa scaduta: scelti=[["onboarding-negozi","p:t-944709:2026-12-08","promessa scaduta"]]` · `dopo la risposta senza PRESO: il lavoro t-944709 è «fatto», esito «Ho ricontrollato con onboarding-negozi: il kit non è ancora…»`
- Capita da solo: sì, se il modello dimentica la riga PRESO.
- Rimedio: per i candidati «promessa» non mettere il segno nel compito, oppure la caccia non chiude in «fatto» un lavoro già preso solo perché il compito è finito.

**M5 · minore — n8n spento: una riga d'errore nella coda a ogni chiamata**
- Comando: dentro `orfani-promessa.mjs`.
- Output: `n8n spento, 8 giri: righe nella coda 8, tutte «errore», prima riga: [ufficio] Compito di Nicola per «AD» · sveglia dei senior partita da sola …`
- Il conto: fino a 96 righe al giorno dal 28c, più 96 dal 21, intestate «Compito di Nicola». Sul giorno da 25 ore la finestra può arrivare a 200, e allora la sveglia si ferma (503). È il ramo B6, che nessuna prova copre.
- Capita da solo: sì, basta che il flusso 28 sia spento o in manutenzione.
- Rimedio: dopo un rifiuto certo non riscrivere una sveglia nuova finché n8n non torna. Basta ricordare l'ultimo rifiuto.

**M6 · minore (numero dalla parte comoda, catalogo n. 8 e n. 38) — 4 delle 12 sveglie attive non generali non possono mai suonare con i flussi di oggi**
- Le quattro:
  - calo-ordini va ad analista, ma il 21 lo manda sempre 🟢;
  - la sveglia «dati» di operations ha solo lavori verdi (scorte a zero);
  - payout-fermo (finanza) e marketplace-fermo (marketing) restano «fuori dal gruppo di prova», perché il 21 non manda mai `senior`.
- La prova 7 («payout-fermo con `senior:"tutti"` sveglia finanza») mette in scena un corpo che nessun flusso manda: i segnali li manda solo il 21, e il 21 non ha `SENIOR`.
- Comando: `node 21-corpo.mjs` (nella copia N8N) e `TMPDIR=$PWD/tmp node 21-morte.mjs`
- Output: `SVEGLIA="vera" cieco=false → {"prova":false,"senior":"(assente: gruppo di prova)",…}` · `[["analista","il verde non sveglia…"],["finanza","fuori dal gruppo di prova"],["marketing","fuori dal gruppo di prova"]]`
- Capita da solo: sì, sempre.
- Rimedio: contare «attive e raggiungibili», e dare al 21 un `SENIOR` nel Config, oppure scrivere che finanza e marketing sono spente.

**M7 · minore (sicuro, ma muto) — nel Config del 21 `MODALITA` vuole «vero» e `SVEGLIA` vuole «vera»**
- Se si scrive `SVEGLIA=vero`, la sveglia resta spenta senza dire niente.
- Output: `SVEGLIA="vero" cieco=false → nessuna chiamata`.
- Rimedio: accettare «vero» e «vera», oppure avvisare quando il valore non si conosce.

**M8 · minore (banco) — la prova della rotta lascia una cartella in `/tmp` a ogni giro**
- Ho contato 172 cartelle `/tmp/sveglia-*` e `/tmp/sveglie-senior-*` alle 18:40, parte di prima di me.
- Fuori dalla sveglia: uno dei test di `cervello/` che ho lanciato per la linea di base ha riscritto nella copia `MyCity-Vault/90-Memoria-AI/auto-coscienza/coerenza-fatti.json`. L'ho rimesso a posto. Non viene da un test della sveglia.

### Permessi (rotta vera, database e n8n finti — `TMPDIR=$PWD/tmp node permessi.mjs`)
| Caso | Risposta | Scritture coda | Invii n8n |
|---|---|---|---|
| senza intestazione | 401 | 0 | 0 |
| segreto sbagliato | 401 | 0 | 0 |
| segreto vuoto | 401 | 0 | 0 |
| segreto giusto meno l'ultima lettera | 401 | 0 | 0 |
| segreto mandato come `Bearer` | 401 | 0 | 0 |
| segreto giusto con spazi intorno | 200 (si toglie lo spazio: ammesso) | 2 | 1 |
| segreto non configurato / vuoto / 23 caratteri / solo spazi sul server | 503 in tutti i casi, anche col segreto «giusto» | 0 | 0 |
| GET `/api/ufficio/sveglie` senza login, col segreto di n8n, col token macchina, con un cookie inventato | 401, zero letture | — | — |

- Senza il segreto la porta non scrive mai nella coda: 0 scritture in tutti i casi, e il rifiuto arriva prima di qualunque lettura.
- Dove scrive quando scrive: solo `POST memoria/rest/v1/lavori`, `PATCH memoria/rest/v1/lavori` e `POST n8n/webhook/mycity-compito-ufficio`.
- Niente database del marketplace (`marketplace-db.ts` non ha metodi di scrittura), niente Telegram, niente messaggi.
- Il percorso `/api/ufficio/sveglie` resta dietro la serratura, e anche la rotta stessa chiama `senzaLogin`.

### Le varianti scomode, eseguite
- **Firma che cambia ogni 15 minuti**: il rosso dà 7 risvegli al giorno, ogni 2 ore, 4 dei quali di notte; il giallo che cresce ne dà 3. Vedi M3.
- **Orfani del 28b**: la sveglia chiusa dopo 61 minuti conta ancora.
  - Output: `orfani: … «errore» … «Chiuso dal giro degli orfani…»` · `dopo gli orfani: niente=true motivo=già svegliato per lo stesso problema conti={"oggi":1,…}`.
  - Regge.
- **n8n che ripete la POST dopo un timeout**: il 28c e il 21 non ritentano, e la mutazione 72 diventa rossa.
  - Se Vercel taglia a 30 s, la riga resta `in_attesa` e conta.
  - Se l'invio al 28 è incerto, la riga conta. Prova: «n8n muto» nella rotta.
  - Regge. La POST doppia contemporanea non regge: vedi M1.
- **Il 21 e il 28c a pochi secondi**: si sfora, 4 risvegli contro 2. Vedi M1.
- **Cambio dell'ora legale**:
  - Ho provato 150.172 istanti, ogni 7 minuti dal 2026 al 2027: notte, giorno, mezzanotte e finestra senza un errore (`ora-legale.mts`).
  - Le prove della rotta passano anche con l'orologio spostato alle 23:30, alle 06:58, alle 23:59:50, all'01:59:50 del 28/3/2027 e all'01:30 del 25/10/2026 (`orologio.mjs`, 29 su 29 ogni volta).
  - Regge.
- **Coda letta solo in parte**: il freno delle 200 righe c'è, ma nessuna prova lo copre (B6). Con n8n spento ci si avvicina davvero (M5).
- **L'id di un lavoro nel testo di un compito**: con il segno in chiaro il lavoro diventa «affidato» e non risveglia, anche nella rotta vera con la caccia vera.
  - Quando il compito finisce, il lavoro diventa «fatto» anche se non lo è (M4).
  - Le righe TROVATO della stessa risposta fanno nascere lavori nuovi che risvegliano (G1).
- **Peso del compito**: la sveglia più pesante possibile (3 senior × 2 lavori, i testi più lunghi del registro) pesa 14.355 byte, contro un limite del 28 di 48.000 (`peso.mts`).

### Numeri ricalcolati
- **201 senior**: confermato. Roster `squadra.json` 201, registro 201, tutti diversi.
- **615 sveglie attive**: confermato.
  - 603 universali: passaggio, lavoro-trovato e promessa-scaduta, 201 l'una.
  - 8 sulla sentinella e 4 sui dati.
  - Zero duplicati.
- **28 scritte, di 21 senior**: confermato ricontando a mano la tabella di `cervello/sentinelle.md`.
  - La tabella ha 39 righe; 7 sono coperte da un sensore (righe 74, 75, 76, 77, 78, 83, 87), ne restano 32.
  - Di quelle 32, 7 righe sono solo dell'AD, che non è un senior della squadra: non contano.
  - Le altre 25 danno 28 voci: contano due volte le righe 86 (cro / ux-designer), 111 (qa/legale-privacy) e 112 (legale-privacy/security); nelle righe «x/AD» conta solo x.
- **Precisazione**: delle 12 attive non generali, quelle che possono suonare con i flussi di oggi sono 8. Vedi M6.
- `--check` diventa rosso con una riga nuova in tabella, e dice il rimedio («Rigeneralo con: node cervello/sveglie-senior.mjs --scrivi»).

### Token del caso peggiore (tetti veri del codice: ora 2, giorno 3, massimo 7, 3 senior per compito, 2 lavori per senior)
- Per giorno di Piacenza: 7 risvegli × 175.000 = **1.225.000 token**. La frase «massimo 7 al giorno, circa 1,2 milioni» regge per il giorno di calendario.
- Su 24 ore di fila: **14 risvegli = 2.450.000 token**, misurati (M2).
- Con una corsa fra due chiamate: +2 risvegli oltre il tetto dell'ora per ogni corsa, misurato (M1).
- Con l'anello G1 il minimo di ogni giorno sale, dal primo risveglio in poi:
  - 3 risvegli = **525.000 token al giorno** anche senza fatti nel marketplace;
  - 7 risvegli = 1.225.000 token se un TROVATO è rosso.
- Il «risveglio» conta i senior, non i compiti. 7 risvegli possono essere 4 compiti, e il costo dell'AD per ogni compito non è misurato.

### Cosa NON ho potuto verificare
- I 175.000 token a risveglio, e il costo dell'AD per compito: è il numero dello SPEC.
- n8n vero, Vercel vero (middleware e `maxDuration`), PostgREST vero (il filtro `like` della coda), Supabase, GitHub per `readVaultFile`. Tutto finto, come nelle prove del costruttore.
- Che un AD vero scriva le righe «TROVATO: @senior · …». L'ho ricavato dall'istruzione di `COME_LAVORA_AD` e simulato: G1 lo do per certo sul codice, non sul comportamento del modello.
- Quanto è probabile nella realtà che due chiamate si sovrappongano (M1).
- Non ho rilanciato `node cervello/test-pannello.mjs` intero (33 file) a ogni mutazione: solo i 10 file che importano i pezzi toccati. La linea di base intera era verde.
- Non ho caricato i flussi su n8n: ho fatto girare il codice dei nodi con `flussi/test/esegui-codice.mjs`.

### Stato delle copie
`git status` è pulito in tutte e due, salvo `?? node_modules/node_modules` in ad-mycity, che c'era già prima di me. Ho rimesso a posto `coerenza-fatti.json` (M8). Niente commit, niente push, nessuna chiamata fuori.
