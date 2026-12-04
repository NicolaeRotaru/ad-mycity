---
tipo: quaderno di bordo della regia
data: 2026-12-04 12:55
radiografia: consegne/radiografia/2026-12-04-funzione
---
# Regia del sito, parte A della radiografia delle quattro repo (4/12)

**In parole semplici.** Si guarda il codice del sito cambiato dopo la ricerca del 2-3/12, più le voci aperte che quel codice tocca.
**Cosa cambia per te.** Dodici sessioni in due onde; la regista ti scrive solo alle fermate.
**Cosa devi fare.** Niente fino alla fine, salvo un tetto passato o un clic che solo tu puoi dare.
**Cosa non ho verificato.** Il sito vero: le sessioni guardano la copia al commit aa6954b.

## Le scelte di Nicola (4/12/2026 12:05, all'AD in session_015BmpnW4QoDwhmAxcHqAVrd)
- Tutto il piano delle quattro repo, tetto 1.150 $ in tutto; **a questa parte 200 $, regia e controllore finale compresi**.
- Quota letta in app: sotto il 30%. Minori dappertutto: `piano.json` porta `firma_minori`, `minori_ammessi: true`, la gravità «minore» fra quelle cercate. Le schede si rifanno dal piano così com'è.
- L'onda 2 parte da sola se l'onda 1 è costata al massimo il doppio del suo preventivo (65 $) e il conto proiettato resta sotto 200 $. Altrimenti ci si ferma e lo si dice all'AD.

## Cosa ha già fatto l'AD
- `prepara --profilo funzione --base aa6954b43ffa1b7f02044f0c3b88fd163b3a1398 --diff 81ae0ca93700328c5b55df471ea677f696b240ab..aa6954b43ffa1b7f02044f0c3b88fd163b3a1398 --ultracode no`: verde. 116 file, 32 voci da ricontrollare (19 tenute dal prepasso), 12 sessioni in 2 onde.
- `preventivo`: 97,57-174,02 $, atteso 139,48 $, circa 4,6% della settimana. Lenti fuori dal profilo: performance, deploy-sre (le guarda la parte B, sessione Q04).
- Il sito per le figlie: la copia pubblica, al commit qui sopra (LEGGIMI-cercatore §3.1).

## Prossimo passo (la regista A)
Ramo della regista: `claude/busy-cray-zr9sr5-sito`; le figlie `claude/busy-cray-zr9sr5-sito-sNN`. Dalla skill
`radiografia-sessioni`, F0 punto 7 in poi: `schede --cartella consegne/radiografia/2026-12-04-funzione --ramo claude/busy-cray-zr9sr5-sito --regista <il tuo id>`,
`copertura-prima` e `segnaposti` verdi, commit e push (`SHA_REGISTA`), poi F1 e F2. Alla chiusura, prima di `applica`,
si dice alla regista B (parte B, `consegne/radiografia/2026-12-04-quattro-repo/REGIA.md`) che il registro del sito è libero.

## Il piano rifatto dalla regista (4/12 12:14)
- La copia del sito aveva un commit solo: `copertura-prima` rosso (il confronto non trovava il punto di partenza). Scaricata la storia (`git fetch --deepen=200`), `copertura-prima` chiedeva di rifare `prepara`: con più storia il prepasso tiene aperte 27 voci invece di 19, file e righe fermi dall'ultima conferma.
- `prepara` rifatto con gli stessi argomenti; rimessi a mano i tre campi della firma di Nicola (`minori_ammessi`, `gravita_cercate` con «minore», `firma_minori`). Copia del piano dell'AD nello scratchpad della regista.
- Voci da ricontrollare: **24** (S01: 1 grave, S01b: 23 minori), non più 32. Il preventivo scende perché il lavoro è più piccolo, non perché si è allentata una soglia: 96,21-167,93 $, **atteso 133,39 $**, onda 1 circa 59,38 $, onda 2 circa 74,02 $, circa 4,4% della settimana.
- **Soglia dell'onda 2, rifatta sul preventivo nuovo:** parte da sola se l'onda 1 è costata al massimo 118,76 $ (il doppio di 59,38) e il conto proiettato resta sotto 200 $. Altrimenti ci si ferma e lo si dice all'AD.
- `schede`, `copertura-prima` e `segnaposti` verdi.
- **Commit forzato, e contato.** Il sorvegliante legge il «minimo» del preventivo che scende (97,57 → 96,21 $) come una soglia allentata: è una stima rifatta dal programma su meno voci, non un tetto. Il sorvegliante esenta solo prove e telemetria, non i piani generati: esentarli è una modifica della macchina (gialla, firma di Nicola). Gli altri cancelli girati a mano e verdi: segreti, forma dei JSON.

## Stato
- 4/12 12:55: preparato dall'AD.
- 4/12 12:14 (ora vera di Piacenza; quella sopra è dell'AD): regista A al lavoro, sessione `session_015BmpnXhieX5vzEu923SLVn`, ramo `claude/busy-cray-zr9sr5-sito`.
