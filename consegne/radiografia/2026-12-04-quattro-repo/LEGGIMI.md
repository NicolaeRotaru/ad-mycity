---
tipo: regole per le sessioni della radiografia delle quattro repo
data: 2026-12-04 12:40
per: le sessioni Q01-Q04 (qualità del codice di mycity), N01 (N8N), G01 (SDG, coerenza, segreti), M01-M05 (la macchina)
---

# Le regole della sessione che guarda una delle quattro repo

**In due righe.** Lo legge ogni sessione di questa radiografia prima di partire, insieme alla sua scheda
(`schede/<ID>.md`). È scritto per le sessioni, con i nomi dei file e dei comandi.

## In parole semplici
Nicola ha chiesto il 4/12 di guardare tutte e quattro le repo, ogni codice e ogni parola. Il sito ha già la sua
radiografia, in un'altra cartella. Queste sessioni guardano il resto. Sono quattro cose: com'è scritto il codice di
mycity, N8N, SDG e la macchina. Un esempio: la sessione Q01 dà ogni lotto di file dei pagamenti a un aiutante nuovo, che torna
con poche righe: cosa si può togliere, cosa è scritto due volte, cosa è lento o insicuro.

## Cosa cambia per te
Niente da fare: il file serve alle sessioni.

## Cosa devi fare
Niente su questo file.

## Cosa non ho verificato
È la prima volta che queste regole girano: il controllo dei referti (`valida.mjs`) l'ho provato su un referto finto,
non su uno vero.

---

## Dettagli tecnici

`<Q>` = `consegne/radiografia/2026-12-04-quattro-repo`. Il tuo id è nella scheda (per esempio `Q01`).

### 1. Le regole di sempre

Valgono, parola per parola, i paragrafi §1 (chi sei e il divieto, per te e per ogni subagente), §2 (il mondo vero si
legge da visitatore), §3 (tu capo squadra, un lotto un subagente nuovo, Agent e mai Workflow, tutti insieme in primo
piano, la storia corta, il tetto), §4 (solo il nuovo, chi verifica, il minore visto una volta) e §6 (salvare,
spingere, finire) di `cervello/radiografia/LEGGIMI-cercatore.md`. Le differenze sono qui sotto, e vincono loro.

- **I minori si scrivono.** Nicola il 4/12 alle 12:05: «Dappertutto, anche sito e macchina». La regola ⑳ è sospesa
  solo per questa radiografia. Un minore entra visto una volta, con `verificato: false`.
- **Sola lettura su tutte le repo.** Niente commit, rami o push su mycity, N8N e SDG. Su ad-mycity spingi solo il tuo
  ramo e un solo file: `<Q>/referti/<ID>.json`. Mai una chiamata a n8n vero, Telegram, Google Drive, Sliplane,
  Supabase, Stripe, Vercel, Resend: neanche in lettura. Le prove girano su copie, nello scratchpad.
- **Il tuo ramo** è `claude/busy-cray-zr9sr5-quattro-<id in minuscolo>` (per esempio `claude/busy-cray-zr9sr5-quattro-q01`).
- **Il controllo del referto** non è `radiografia-sessioni.mjs` (quello conosce solo il registro del sito): è
  `node <Q>/valida.mjs <Q>/referti/<ID>.json` (con `--finale` prima dell'ultimo push). Verde prima di ogni push.
- **Il budget in dollari** è nella scheda. Tu non vedi il tuo costo: prima di lanciare i lotti dopo il primo giro
  chiedi alla regista con `send_message` quanto hai speso. Oltre il 70% del budget non parte un lotto nuovo senza il
  suo sì; i lotti rimasti vanno `non_fatto` con il perché.
- **Il tetto dei subagenti** è nella scheda. Oltre, chiedi alla regista e scrivi il suo sì in `conto.permesso_regista`.

### 2. Il codice delle altre repo

- **mycity** (pubblica): `node cervello/collega-marketplace.mjs`, poi la copia sul commit della scheda come in §3.1 del
  LEGGIMI-cercatore. Il registro dei difetti già noti del sito: `consegne/radiografia/2026-12-04-funzione/registro-compatto.txt`
  (si legge con grep, mai con Read).
- **N8N e SDG**: prima `add_repo` (owner `NicolaeRotaru`, repo `N8N` o `SDG`, accesso `read`), poi il comando di
  clonazione che lo strumento ti dà, dentro lo scratchpad; poi `git checkout --detach <commit della scheda>` e controlla
  che `git rev-parse HEAD` sia quel commit. Se l'accesso è negato, fermati e dillo alla regista.
- **ad-mycity** è la tua copia: guardala al commit da cui sei partita.
- **I fatti vivi** (prezzi, abbonamenti, commissioni, promesse, date) stanno in
  `MyCity-Vault/90-Memoria-AI/registro-fatti.json`. Se un testo non torna con il registro, vince il registro.

### 3. Il referto

Lo stesso del §5 del LEGGIMI-cercatore, con queste differenze:

- ogni difetto ha in più `repo` (`mycity`, `N8N`, `SDG`, `ad-mycity`); `severita` è una delle
  gravità del §5 del LEGGIMI-cercatore (le stesse che accetta `valida.mjs`), più `medio` solo sulla macchina. Per «già noto»: sul sito il registro-compatto qui sopra, sulla macchina
  `<Q>/fatti/cantiere-compatto.tsv`; in N8N e SDG non c'è un registro, quindi ogni difetto è nuovo;
- **le semplificazioni** (sessioni Q, M03, M04, N01, G01): quello che non è un guasto ma rende il codice più pesante,
  più difficile da leggere, più lento o meno sicuro di come lo scriverebbe un senior. Vanno in `semplificazioni`, con lo
  stesso contatore degli id dei difetti:

```json
{ "id": "Q01-007", "trovato_da": "L03", "repo": "mycity", "lente": "duplicati",
  "titolo": "La cassa e il pagamento con carta calcolano due volte le spese di consegna",
  "file": "app/api/orders/cod/route.ts:410-470 · app/api/stripe/checkout/route.ts:380-440",
  "righe_oggi": 120, "righe_dopo_stima": 45,
  "come": "una funzione sola in lib/ordini/spese-consegna.ts, chiamata dai due percorsi; i due blocchi diventano una riga",
  "guadagno": ["peso", "affidabilità"], "rischio": "medio",
  "prova_che_regge": "i test che oggi coprono i due percorsi, più uno nuovo che confronta le due cifre sullo stesso carrello",
  "ordine": "dopo Q01-003, perché tocca lo stesso file" }
```

  `guadagno` si sceglie fra `leggibilità`, `peso`, `sicurezza`, `prestazioni`, `affidabilità`, `tipi`, `prove`;
  `rischio` fra `basso`, `medio`, `alto`. Una semplificazione non si verifica con un secondo agente: è una proposta.
  Se dentro c'è un guasto vero (soldi sbagliati, dati esposti), quello è un difetto e va in `difetti`.
- `ricontrolli` (solo M01 e M01b): una voce per difetto del cantiere, con `id` (l'AR-…), `gravita`, `esito` fra
  `ancora_vero`, `non_piu_vero`, `cambiato`, `non_verificabile`, `prova`, `esito_prova`, `verificato`, `verificato_da`,
  `nota`, e `falla` (vero o falso) se resta aperta.
- `numeri` (facoltativo): le misure fatte coi programmi (righe, file, tempi, conteggi), con il comando che le ha date.

### 4. Le falle e i dati personali

ad-mycity è pubblica: ogni ramo spinto è già una pubblicazione. Una falla (qualcuno può vedere, cambiare o pagare
quello che non dovrebbe), una chiave scritta nel codice o nella storia, un dato personale di una persona vera
(telefono, email, indirizzo, IBAN di un cliente o di un negozio) si scrivono **solo** nella forma riservata del §5 del
LEGGIMI-cercatore, con `repo` in più fra i campi ammessi. I dettagli vanno solo nella tua chat, mai in un file, in un
commit o in un `send_message`. Se trovi una chiave vera, non provarla mai: dove sta e di che tipo è basta.

### 4-bis. Il freno che ferma le prove (lezione dell'onda B1, 4/12 13:20)

In ad-mycity un freno del progetto («difesa-cancellata», hook PreToolUse) ferma ogni comando Bash che cancella
(`rm`, `rm -rf`, `git rm`, anche dentro uno script scritto con un heredoc) e nella stessa riga nomina un file di
`cervello/` su cui poggia una difesa. La sessione resta in «serve un'azione» finché qualcuno non dà il clic: in B1
è successo più volte, a M01 e M02. Quindi, per te e per ogni subagente:
- nelle prove niente cancellazioni: una cartella nuova con `mktemp -d` nello scratchpad per ogni prova, la copia del
  repo con `git worktree add` o `cp -r` in una cartella nuova, mai pulendo quella vecchia;
- se il freno ferma lo stesso una prova, non lo aggiri: fermi quell'aiutante con TaskStop, e la voce va al
  controllore finale con `verificato: false` e la nota «verifica fermata sul freno difesa-cancellata».

Il costo da scrivere in `conto.usd` è quello di `get_session` letto **dopo** l'ultimo push: in B1 i referti letti
prima della chiusura erano più bassi del vero, Q01 di 11,34 $ (52,59 contro 63,93).

### 5. Alla fine

`node <Q>/valida.mjs <Q>/referti/<ID>.json --finale` verde, push, poi l'ultimo messaggio come in §6 del
LEGGIMI-cercatore: difetti per gravità, semplificazioni per guadagno (e le righe che si toglierebbero in tutto),
scartati, cosa non hai coperto e perché, il commit finale, e i dettagli delle falle (solo in chat). Lo stesso
riassunto senza i dettagli riservati va alla regista con `send_message`.
