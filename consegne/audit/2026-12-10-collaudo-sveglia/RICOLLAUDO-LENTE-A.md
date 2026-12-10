---
data: 2026-12-10 20:05
tipo: ricollaudo
pezzo: sveglia dei senior (riparazione 9e99f86ee)
lente: A, «sa diventare rosso davvero?», con la parte spesa
verdetto: BOCCIATO
---

# Ricollaudo lente A: la sveglia dei senior dopo la riparazione

## In parole semplici
Di cosa parlo: la sveglia è il pezzo del Pannello che fa lavorare da soli cinque senior quando c'è un lavoro vero. Ogni risveglio costa circa 175 mila token, e i tetti esistono per tenerne basso il conto. Questo ricollaudo controlla se la riparazione di oggi tiene fermi quei tetti.
La riparazione ha chiuso la strada per cui, nel primo collaudo, la sveglia si ricaricava da sola. Un TROVATO scritto nella risposta di una sveglia non sveglia più nessuno. Ora i tetti contano davvero 24 ore. E con n8n spento si scrive una riga all'ora, non una a ogni giro.
Però la stessa ricarica passa ancora da un'altra porta, il registro dei lavori trovati. Durante una sveglia il senior lavora con il repository. Il suo mansionario gli dice di registrare il lavoro con `lavori-trovati.mjs trova`. Quando la PR della sveglia viene unita, quel lavoro sveglia di nuovo lo stesso senior, e i tre posti gialli delle 24 ore se li prende lui. L'ho misurato: il segnale giallo vero della sentinella resta fuori, con il motivo «tetto delle 24 ore».

## Cosa cambia per te
Il danno è lo stesso del G1 di prima: fino a 3 risvegli gialli su 3 permessi in 24 ore, fatti su lavoro che la sveglia ha generato da sé. Fanno circa 525 mila token al giorno.
Un esempio, ricostruito nel banco. Ieri operations, durante la sua sveglia, registra «Controlla gli altri ordini di Pane Quotidiano». Stamattina la PR è unita, e alle 7:07 la sveglia lo risveglia per quel lavoro. Alle 10:00 arriva il segnale vero «2 ordini oltre lo slot promesso», e non passa.
Arriva più lento: non ogni 15 minuti, ma a ogni PR unita. Dal 25/11 a oggi il ritmo è di circa 16 PR unite al giorno (274 in tutto).
Lo ferma solo una frase scritta nel compito per l'AD. La contraddice il mansionario dei cinque senior di prova.

## Cosa devi fare
Niente adesso. Chi costruisce ripara (rimedio in fondo, nel difetto G1-bis), poi un collaudatore nuovo ricollauda.

## Cosa non ho verificato
- Non so quanto spesso succede davvero. Il registro esiste da ieri sera (9/12 alle 21:26) e ha 0 righe. La Sala non riceve commit su main dal 25/11. Quindi oggi non c'è nessun caso osservato: il difetto è certo nel codice, non ancora nel comportamento.
- Non so se la routine «Compiti dell'Ufficio» può fare commit e push, né se l'AD passa al senior l'istruzione «non nel registro».
- n8n, Vercel e Supabase veri: tutto finto, come nelle prove del costruttore.
- La gara fra due istanze diverse del server: la fila vale solo dentro una istanza.

---

## Dettagli tecnici

Copia `ad-mycity` su 9e99f86ee, `N8N` su 8e79fbd (solo letto). Banco: `/tmp/claude-0/s/179154724192/scratchpad/collaudo-a/banco-a/`, file nuovi con prefisso `r-`. Comandi da `banco-a` con `TMPDIR=$PWD/tmp`.

### I gravi di prima, rilanciati

| Difetto | Comando | Prima | Adesso |
|---|---|---|---|
| G1 (la strada della risposta) | `node anello-trovato.mjs` | giro 2 risveglia `operations` per `t-5f7dfe`, nato dalla risposta | giro 1 sveglia; giri 2-6 `niente`, motivo «trovato nella risposta di una sveglia…»; 1 riga, 1 invio |
| G1, segnale vero affamato | `node anello-fame.mjs` | segnale vero: «tetto del giorno» | `segnale vero della sentinella: SVEGLIA`, conti `{"ultime_24_ore":1,…}` |
| M2 | `node --import ./cervello/test/hook-ts.mjs ../banco-a/r-simula-caccia.mts rossi-caccia 2026-12-10T19:00:00Z 30` | 14 in 24 ore mobili | `massimo di risvegli in 24 ore mobili: 7`; giorno 10/12 7, giorno 11/12 7 |
| M3 (firma che cambia, conforme allo SPEC) | `… r-simula-giorno.mts rosso-che-cambia` e `tutto` | 7 al giorno | 7 in 24 ore mobili; invariato nel merito |
| B7 | mutazione N13 | verde | rossa |
| M5/D2 | `node orfani-promessa.mjs`, `node r-502.mjs` | 8 righe in 8 giri | 8 giri: 1 riga. 6 ore spento, 24 giri: `righe nella coda 6, invii a n8n 6`, una sola firma `502\|la sveglia non è partita: # ha risposto #` ×24 |
| M1, nella stessa istanza | `node concorrenza.mjs` | 2 righe; 4 senior contro il tetto di 2 | `righe nella coda 1, invii a n8n 1`; 21 e 28c insieme: 2 senior |
| M4 (non nel mandato) | `node orfani-promessa.mjs` | — | invariato: il lavoro t-944709 è «fatto» senza riga PRESO |
| B1-B8 | `bash r-b1b8.sh` (i comandi esatti del referto di prima) | 8 verdi | 8 rosse |

### Mutazioni nuove (32; `bash r-mutazioni.sh` e `bash r-mutazioni-2.sh`, esiti in `r-mutazioni*.esito.txt`)
Su 32 mutazioni, 27 diventano rosse. Delle 5 verdi, 4 sono equivalenti e 1 è un buco.
- Rosse, origine: N1 filtro spento, N2 «origine ignota» che sveglia, N3 eSveglia(da) spento, N4 la caccia non mette l'origine, N5 origine dalla risposta, N6 ultima riga, N33 origine troncata a 40 lettere.
- Rosse, ordine: N7 il giallo del segnale torna dopo la caccia, N8 la promessa prima del segnale.
- Rosse, 24 ore: N9 di nuovo il giorno di calendario, N10 20 ore, N11 26 ore, N12 finestra 12 ore, N13 mezzanotte del server, N14 niente 503 a 200 righe, N32 confine incluso.
- Rosse, 2b: N15 spento, N16 solo la chiave, N17 30 minuti, N18 120 minuti, N19 la rotta non passa le rifiutate, N20 200 invece di 502, N21 il motivo del più vecchio, N22 le parole fisse davanti, N23 conta anche le partite.
- Rosse, testa e fila: N24 TESTA vecchia in compito.ts, N27 la rotta senza fila.
- Verdi equivalenti:
  - N25 `includes(SEGNO_SVEGLIA)`: la prima riga di un compito di Nicola è fissa, quindi non cambia niente.
  - N26 riconosce anche la testa vecchia: lo SPEC dice che non ce ne sono, perché la sveglia non è mai stata accesa in vero; da qui non l'ho potuto verificare.
  - N28 `fila.then(lavoro)`: la fila non rifiuta mai, perché `fila = turno.catch(…)`.
  - N31 confine dei 60 minuti `<` contro `<=`.
- **Verde, buco N30**: `if (ultimo) {` al posto di `if (ultimo && scelta.scartati.some(… nonPartitaDaPoco))` in `route.ts:132`. Nessuna prova lo vede. Con questa mutazione, dopo un solo rifiuto ogni giro vuoto risponderebbe 502 per 24 ore. Il 28c direbbe «non riesce» anche con n8n già sano. Prova che manca: una riga rifiutata 2 ore fa, nessun candidato, risposta 200 `niente`.

### Difetti nuovi

**G1-bis · GRAVE: la sveglia si ricarica ancora da sola, passando dal registro dei lavori trovati**
- Cosa succede:
  - La routine esegue la sveglia con Task. Task chiede i mansionari, quindi il repository c'è (schema del 28: «90b → routine «Compiti dell'Ufficio» → AD → senior (Task)»).
  - Il mansionario dei 5 senior di prova dice: «lo registri: `node cervello/lavori-trovati.mjs trova` … Senza il repository, lo scrivi nella riga TROVATO» (riga 181 di operations.md, 148 di customer-success.md, 160 di account-negozi.md, 160 di onboarding-negozi.md, 158 di crm-lifecycle.md).
  - La riga del registro ha lo stesso segno della riga TROVATO (`segnoDi(senior, titolo)`, `caccia.ts:369` e `:529`). Porta l'ora di quando il senior la scrive, cioè durante la sveglia. Quindi è più vecchia della risposta, e in `metti` (`caccia.ts:859`) vince lei: `fonte: "senior"`, nessuna `origine`, e il filtro non scatta.
  - La riga arriva su main con la PR unita (`readVaultFile` legge da main, `vault.ts:49`). Da lì sveglia di nuovo lo stesso senior, che ripete il giro.
- Comando: `TMPDIR=$PWD/tmp node r-scomode.mjs` (parte A) e `TMPDIR=$PWD/tmp node r-fame-registro.mjs`
- Uscita vera:
  ```
  A giro 2, PR non unita (Y solo nella risposta): niente status=200 [["operations","trovato nella risposta di una sveglia: …"]]
     sveglia creata 2026-12-10 18:40, risposta 2026-12-10 19:00, riga del registro 2026-12-10 18:45; stesso segno: true
  A giro 3, PR unita (Y anche nel registro, stesso segno t-4176fa): SVEGLIA [["operations","t:t-4176fa","lavoro trovato e mai preso"]]
  ---
  28c giro 1: SVEGLIA [["operations","lavoro trovato e mai preso"],["crm-lifecycle","lavoro trovato e mai preso"]]
  28c giro 2: SVEGLIA [["customer-success","lavoro trovato e mai preso"]]
  segnale giallo vero dopo: niente [["operations","tetto delle 24 ore"]] conti={"ultime_24_ore":3,"rossi_24_ore":0,"ultima_ora":0}
  ```
- Capita da solo? Sì, senza nessuna malafede. Basta che il senior segua il suo mansionario e che Nicola unisca la PR: dal 25/11 su main sono entrate 274 PR, circa 16 al giorno. L'istruzione 6 («non nel registro») è scritta per l'AD, e non è detto che arrivi al senior.
  - Contro: oggi il registro ha 0 righe e la Sala non riceve commit su main dal 25/11, quindi nessun caso osservato.
  - Confidenza: certa nel codice; che succeda nelle prime settimane lo stimo al 50-60%, a giudizio mio e senza un dato che lo misuri.
- Cosa costa: fino a 3 gialli in 24 ore, cioè 525 mila token al giorno, su lavoro generato dalla sveglia stessa; con un TROVATO rosso, fino a 7, cioè 1,2 milioni. E il segnale giallo vero resta fuori, misurato. La priorità nuova (segnale prima della caccia) aiuta solo dentro la stessa chiamata: non restituisce i posti già spesi nelle ore prima.
- Rimedio:
  - Un lavoro del registro scritto dal senior S mentre una sveglia di S era aperta, cioè con `quando` fra `created_at` e `updated_at` di quella riga, va trattato come `trovatoDaSveglia`. Per farlo la rotta deve leggere le teste delle sveglie fino all'età del lavoro candidato più vecchio (per esempio 7 giorni, solo `created_at`, `updated_at` e le righe senior).
  - La prova: lo scenario A3 qui sopra. In alternativa, «mai chi l'ha scritto prima di 24 ore».

**m1 · minore: la PASSO-A scritta nella Sala durante una sveglia fa catena**
- Il mansionario di ogni senior chiede «Handoff esplicito: PASSO-A @reparto». `passaggiNelVuoto` (`caccia.ts:719`) non ha né un'età minima né un filtro d'origine.
- Uscita (`node r-scomode.mjs`, parte B): `B giro 2, PASSO-A nella Sala unita: SVEGLIA [["customer-success","t:t-60b0bb","passaggio caduto nel vuoto"]]`
- Sveglia il collega, non lo stesso senior, e il lavoro passato è vero: è lo scopo della sveglia «passaggio». Ma consuma gli stessi posti gialli. Arriva sempre con la PR unita.
- Capita da solo: possibile. La Sala però non riceve commit su main dal 25/11.
- Rimedio: lo stesso intervallo del G1-bis, applicato alle righe della Sala, oppure deciderlo con Nicola.

**m2 · minore: un rosso ancora vero resta fermo 60 minuti dopo un solo intoppo di n8n, anche con n8n già sano**
- Comando: `node r-502.mjs` (parte 1)
- Uscita:
  ```
  1) min 0: status 502 «la sveglia non è partita: n8n ha risposto 500»
     min 15/30/45: status 502 «la sveglia non è partita: n8n ha risposto 500» riprovo_dopo=sì
     min 60: status 200 SVEGLIA via ad
  ```
- Prima della riparazione si riprovava dopo 15 minuti. Lo stesso vale per il messaggio «funziona di nuovo» del 28c, che arriva fino a 60 minuti dopo. Il 21 non avvisa nessuno, ricorda solo l'ultima risposta (`sveglia-esito.js`).
- Capita da solo: sì, basta un riavvio di n8n.
- Rimedio: per il rosso il 2b ferma un solo giro (15 minuti); oppure l'ora intera solo per 404/401/400, e un giro per i 5xx.

**m3 · minore (buco nelle prove): N30, vedi sopra.**

**Nota, per scelta di progetto: lo stesso lavoro riscritto con altre parole in un compito di Nicola sveglia.** Uscita: `C giro 2 … SVEGLIA [["operations","t:t-6f2dfc",…]]`. Il compito di Nicola è una fonte vera, quindi non lo boccio.

### Varianti scomode che reggono
- **Il senior riscrive nella sua sveglia, con parole diverse, il lavoro nato da un compito di Nicola**: non rinasce, perché il segno nuovo ha l'origine della sveglia.
- **La sveglia chiusa come orfana dal 28b** (`node r-orfano.mjs`): la prima riga resta intatta, e il TROVATO arrivato tardi resta fermo. Uscita: `niente [["t:t-4176fa","trovato nella risposta di una sveglia…"]]`.
- **Il cambio dell'ora legale** (`node --import ./cervello/test/hook-ts.mjs ../banco-a/r-ora-legale.mts`):
  - `istanti provati 150172, errori 0`, cioè la notte, la finestra a 24 ore esatte e i confini dei conti.
  - Il 25/10 alle 02:30: un rosso dell'ora legale conta ancora alle 02:30 dell'ora solare (`24h=1`) e non conta più 24 ore dopo (`24h=0`).
  - Le 24 ore sono tempo assoluto, quindi il cambio d'ora non le tocca.
- **Il turno del lunedì**: non ricopia la casella (istruzione 3 di `turno.ts`); i suoi TROVATO svegliano, ed è voluto.

### Token del caso peggiore, col codice riparato (tetti: 2 l'ora, 3 gialli e 7 in tutto nelle 24 ore, 3 senior per compito)
- In qualunque finestra di 24 ore: **7 risvegli × 175.000 = 1.225.000 token**. Misurato a cavallo della mezzanotte (7) e su 48 ore di firme che cambiano (7). Prima erano 14, cioè 2.450.000.
- Le sveglie rifiutate da n8n non costano, perché il 28 risponde «preso» prima di far partire l'AD (`costruisci.mjs:69,95`).
- Fra due istanze del server la gara resta aperta: +2 senior, cioè +350.000 token, per ogni gara. Non misurabile qui.
- Il pavimento col G1-bis attivo: 525.000 token al giorno senza nessun fatto nel marketplace (1.225.000 se il TROVATO registrato è rosso). Il tetto non si supera mai.
- Il costo dell'AD per ogni compito resta fuori dal conto, come nello SPEC.

### Cosa non ho potuto verificare (con i numeri veri)
- La frequenza reale del G1-bis: il registro ha 0 righe a HEAD, e la Sala ha 0 commit su main dal 25/11 a oggi.
- Se la routine fa commit e push, e se l'AD passa l'istruzione 6 al senior.
- Il caso in cui un proxy risponde 504 mentre n8n ha già preso il compito: la riga diventerebbe «rifiutata», fuori dai tetti, e ripartirebbe dopo un'ora. È raro, perché il 28 risponde subito dopo «Controlla il compito».
- N26: se in produzione ci sono righe con la testa vecchia (lo SPEC dice di no).
- I 175.000 token a risveglio sono il numero dello SPEC.

### Stato delle copie
`git status` è pulito in `ad-mycity` (9e99f86ee) e in `N8N` (8e79fbd). Ogni mutazione è stata rimessa a posto con `git checkout`. Niente commit, niente push, nessuna chiamata fuori.
