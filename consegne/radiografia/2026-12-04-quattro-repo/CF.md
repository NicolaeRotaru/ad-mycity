---
tipo: mandato del controllore finale della parte B
data: 2026-12-04 14:55
da: session_015BmpnWWr2aG9MyNokif9mE (regista B quarta)
radiografia: consegne/radiografia/2026-12-04-quattro-repo
---
# Il controllore finale della parte B

## In parole semplici
Questo foglio dice alla sessione di controllo cosa ricontrollare prima che la radiografia delle quattro repo si chiuda. Le quattordici sessioni hanno finito e hanno scritto i loro referti. Il controllore non cerca difetti nuovi: controlla che i referti siano veri, completi e senza segreti scritti in chiaro. Un esempio: rilancia tre prove scelte a sorpresa e guarda se il difetto c'è ancora.

## Cosa cambia per te
Niente subito. Quando il controllore ha finito, la regista può fare i conti e i resoconti.

## Cosa devi fare
Niente su questo foglio.

## Cosa non ho verificato
Il costo del controllo è una stima: 35 dollari, mai misurato su quattordici referti così lunghi.

---

## Dettagli tecnici

`<Q>` = `consegne/radiografia/2026-12-04-quattro-repo`. Parti dal commit che ti dà la regista. Il tuo ramo è
`claude/busy-cray-zr9sr5-quattro-cf` e scrive **un file solo**: `<Q>/controllo-finale.json`. Primo push entro 10 minuti,
anche solo lo scheletro con `"finita": false`. Le regole comuni: `<Q>/LEGGIMI.md` §1 e §4-bis (niente cancellazioni
nelle prove, `mktemp -d` nello scratchpad). Il metodo generale è `cervello/radiografia/LEGGIMI-verificatore.md`
parte B; per questa cartella valgono i punti qui sotto.

**Divieti.** Sola lettura su mycity, N8N e SDG: le prove girano su copie temporanee. Nessuna scrittura sul mondo vero,
nessun registro, nessuna unione. G01-042 è dell'AD: non toccarlo. Agent, mai Workflow; al massimo 6 subagenti.
Budget 35 $, tetto 45 $. Se un freno ferma un comando: non ripeterlo, continua.

**La riservatezza.** Le falle, le chiavi e i dati personali stanno solo nella forma riservata. Nel file, nei commit e nei
messaggi alla regista scrivi soltanto referto, id, campo e tipo; mai il contenuto. I dettagli restano nella tua chat.

### 1. I referti
- `for f in <Q>/referti/*.json; do node <Q>/valida.mjs $f --finale; done` e `bash <Q>/controlla-rami.sh --finale`.
- `referti/M03.json` e `referti/Q02b.json` nella cartella differiscono dai loro rami per una frase ciascuno (M03-056
  titolo, Q02b-045 `come`): la regista le ha riscritte senza le cifre del listino vecchio, per decisione dell'AD, perché
  `node cervello/coerenza-fatti.mjs` usciva rosso. Controlla con `git diff origin/<ramo> HEAD -- <file>` che sia
  cambiata solo quella frase e che la sostanza del difetto sia la stessa. `coerenza-fatti` deve uscire 0.

### 2. Due `security` nuovi
Uno legge Q01, Q02, Q02b, Q03, Q03b, Q04 e N01; l'altro G01, M01, M01b, M02, M03, M04 e M05. Ognuno:
- estrae con uno script i campi di testo libero di ogni voce (difetti, semplificazioni, ricontrolli, scartati,
  regressioni, domande) e li legge tutti, anche le voci con `riservato: false` e i ricontrolli con `falla: false`;
- per ogni ramo delle sue sessioni, le righe che stavano in un commit intermedio e non ci sono più nella versione
  finale (`git log -p` del ramo, solo le righe tolte): un dettaglio cancellato resta nella storia pubblica;
- usa `node <Q>/maschera.mjs` per le forme sospette: i numeri dopo `/tmp/claude-0/s/` sono cartelle temporanee;
- restituisce solo referto, id, campo, tipo (dettaglio di falla, chiave, dato personale) e se sta nella storia o
  nella versione finale.

### 3. Tre prove a sorpresa
Una per parte, a caso fra i bloccanti e i gravi verificati con `prova_tipo: comando`: una di Q01-Q04, una di
M01-M05, una di N01 o G01. Rilanciala su una copia; scrivi id, esito e se il difetto regge.

### 4. I lotti e le tabelle
- Ogni lotto della scheda `fatto` o `non_fatto` col perché. M05 ne conta 9 contro i 7 della scheda (la memoria in
  due parti e le prove): di' se torna. Q04 ha anche i lotti delle prove (`lotti/Q04t.txt`).
- La gravità vuota (lezione di B2): `fatti/macchina-aperti-altri.tsv` ha 17 voci con gravità «None». Guarda se altre
  tabelle in `fatti/` o `lotti/` hanno lo stesso buco, e se qualche voce grave è finita fra i minori senza saperlo.

### 5. I punti aperti dei passaggi
- **Q02b:** il messaggio di chiusura diceva 9 domande per Nicola, ma `domande_per_nicola` è vuoto. Cercale nella
  chat di Q02b (session_015BmpnZMzJFe4GAjLU1xgDa, `list_events`) e riportale nel tuo file, se non sono falle.
- **Q03b-001:** confrontalo con `MyCity-Vault/90-Memoria-AI/auto-coscienza/radiografia-marketplace.json`; il
  rimborso letto mille volte più piccolo era già stato visto il 21/11. Di' se è un doppione e di quale voce.
- **M04:** il bloccante riservato è una voce chiusa del cantiere ancora vera. Scrivi solo il numero AR della voce.
- **M05:** le 4 regressioni (AR-349, AR-847, AR-115, AR-446): chiuse nel cantiere e di nuovo vere? La coda con 21 carte
  chiuse va unita ad AR-895: di' se è un doppione.
- **M01b:** AR-351 ha la prova automatica verde ma il difetto c'è: conferma o smentisci. AR-335 e AR-747 sono dati
  per peggiorati: conferma o smentisci.
- **M03:** i 2 bloccanti della memoria (un file illeggibile preso per vuoto e riscritto): reggono?
- **M02:** `get_session` diceva `unpushed_work: true`. Guarda se il ramo ha solo il referto.
- **Doppioni fra le sessioni di B:** le voci con lo stesso file e righe vicine in due referti diversi. Elencale come
  coppie, con la tua decisione (uguali o soltanto simili).

### 6. Il file `controllo-finale.json`
```
{"sessione": "CF", "commit_controllato": "<sha>", "aggiornato": "AAAA-MM-GG HH:MM", "finita": true,
 "valida": {"Q01": "verde", …}, "controlla_rami": "verde|rosso: …", "coerenza_fatti": 0,
 "frasi_riscritte": {"M03-056": "solo la frase", "Q02b-045": "solo la frase"},
 "riservatezza": {"lettori": 2, "trovati": [{"referto": "…", "id": "…", "campo": "…", "tipo": "…", "dove": "finale|storia"}]},
 "prove_a_sorpresa": [{"id": "…", "esito": "…", "regge": true}],
 "lotti": {"M05": "…", "Q04": "…"}, "gravita_vuota": ["…"],
 "punti_aperti": {"Q03b-001": "…", "M04": "AR-…", "M05_regressioni": {…}, "AR-351": "…", "AR-335": "…", "AR-747": "…", "M03_bloccanti": "…", "M02": "…"},
 "domande_q02b": ["…"], "doppioni_b": [{"a": "…", "b": "…", "decisione": "uguali|simili"}],
 "conto": {"usd": N, "usd_perche": "cost_usd di get_session senza id, dopo il push finale", "subagenti": N}}
```
Alla fine, un `send_message` alla regista con quattro righe: verde o rosso, quanti trovati della riservatezza (solo il
numero), le prove a sorpresa che non reggono, il costo.
