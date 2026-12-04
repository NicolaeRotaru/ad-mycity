---
tipo: quaderno di bordo della regia
data: 2026-12-04 12:55
radiografia: consegne/radiografia/2026-12-04-funzione
---
# Regia del sito, parte A della radiografia delle quattro repo (4/12)

## In parole semplici
Questo è il quaderno della regista del sito. Si guarda il codice del sito cambiato dopo la ricerca del 2-3 dicembre: 10 modifiche, 116 file. Si ricontrollano anche 32 difetti già aperti che quelle modifiche toccano. Un esempio: il 3/12 è entrata la modifica che manda le foto dei resi nel deposito privato. Nessuna ricerca l'ha ancora guardata: qui la guarda la sessione della sicurezza.

## Cosa cambia per te
Dodici sessioni lavorano in due onde. La regista ti scrive solo alle fermate.

## Cosa devi fare
Niente fino alla fine. Ti scrive solo se si passa il tetto o se serve un tuo clic.

## Cosa non ho verificato
Il sito vero: le sessioni guardano una copia del codice, non il sito acceso.

---

## Dettagli tecnici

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

## Stato
- 4/12 12:55: preparato dall'AD.
