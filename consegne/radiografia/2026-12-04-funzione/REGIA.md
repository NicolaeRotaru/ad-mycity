---
tipo: quaderno di bordo della regia
data: 2026-12-04 12:55
radiografia: consegne/radiografia/2026-12-04-funzione
---
# Regia del sito, parte A della radiografia delle quattro repo (4/12)

**In breve.** Le due onde sono chiuse: 98 difetti tenuti, 3 gravi, nessun bloccante. L'onda 2 è costata 95,15 $ contro 74,02 $ previsti. Il controllore finale aspetta il via di Nicola, poi lo lancia la regista nuova da `PASSAGGIO-2.md`.

**In parole semplici.** Si guarda il codice del sito cambiato dopo la ricerca del 2-3/12, più le voci aperte che quel codice tocca. Per esempio la voce grave «il codice sconto di MyCity lo paga il negozio» non va più al ricontrollo: le sue righe sono ferme dall'ultima conferma, quindi il programma la tiene aperta da solo.
**Cosa cambia per te.** Dodici sessioni in due onde; la regista ti scrive solo alle fermate.
**Cosa devi fare.** Niente fino alla fine, salvo un tetto passato o un clic che solo tu puoi dare.
**Cosa non ho verificato.** Il sito vero: le sessioni guardano la copia al commit aa6954b.

## Le scelte di Nicola
Le ha date il 4/12/2026 alle 12:05, all'AD nella sessione `session_015BmpnW4QoDwhmAxcHqAVrd`.
- Tutto il piano delle quattro repo, tetto 1.150 $ in tutto; **a questa parte 200 $, regia e controllore finale compresi**.
- Quota letta in app: sotto il 30%. Minori dappertutto: `piano.json` porta `firma_minori`, `minori_ammessi: true`, la gravità «minore» fra quelle cercate. Le schede si rifanno dal piano così com'è.
- L'onda 2 parte da sola a due condizioni. L'onda 1 costa al massimo il doppio del suo preventivo. Il conto proiettato della parte A resta sotto i 200 $ del tetto. Altrimenti ci si ferma e lo si dice all'AD.

## Cosa ha già fatto l'AD
- `prepara --profilo funzione --base aa6954b43ffa1b7f02044f0c3b88fd163b3a1398 --diff 81ae0ca93700328c5b55df471ea677f696b240ab..aa6954b43ffa1b7f02044f0c3b88fd163b3a1398 --ultracode no`: verde. 116 file, 32 voci da ricontrollare su 51 guardate, 12 sessioni in 2 onde.
- `preventivo`: 97,57-174,02 $, atteso 139,48 $, circa 4,6% della settimana. Lenti fuori dal profilo: performance, deploy-sre (le guarda la parte B, sessione Q04).
- Il sito per le figlie: la copia pubblica, al commit qui sopra (LEGGIMI-cercatore §3.1).

## Il piano rifatto dalla regista (4/12 12:14)
- La copia del sito aveva un commit solo. Per questo `copertura-prima` era rosso: il confronto non trovava il punto di partenza.
- Ho scaricato la storia del sito (`git fetch --deepen=200`). Allora `copertura-prima` chiedeva di rifare `prepara`.
- Con più storia il prepasso tiene aperte da solo 27 voci su 51, invece di 19. Sono voci con file e righe fermi dall'ultima conferma.
- `prepara` è rifatto con gli stessi argomenti. Ho rimesso a mano i tre campi della firma di Nicola: `minori_ammessi`, `gravita_cercate` con «minore», `firma_minori`.
- La copia del piano dell'AD è nello scratchpad della regista.
- Voci da ricontrollare: **24**, non più 32. S01 ne ha 1 grave, S01b 23 minori.
- Il preventivo scende perché il lavoro è più piccolo, non perché si è allentata una soglia. Forchetta 96,21-167,93 $, **atteso 133,39 $**, circa 4,4% della settimana.
- Per onda: l'onda 1 circa 59,38 $, l'onda 2 circa 74,02 $.
- **La soglia dell'onda 2, in cifre.** L'onda 1 deve costare al massimo 118,76 $, il doppio di 59,38. Il conto proiettato deve restare sotto i 200 $.
- `schede`, `copertura-prima` e `segnaposti` verdi.
- **Commit forzato, e contato.** Il sorvegliante legge il «minimo» del preventivo che scende come una soglia allentata. Passa da 97,57 a 96,21 $.
- È una stima rifatta dal programma su meno voci, non un tetto.
- Il sorvegliante esenta solo prove e telemetria, non i piani generati. Esentarli è una modifica della macchina: gialla, con la firma di Nicola.
- Gli altri cancelli li ho girati a mano, verdi: segreti e forma dei JSON.

## Stato
- 4/12 12:55: preparato dall'AD.
- 4/12 12:14, ora vera di Piacenza: la regista A è al lavoro. Sessione `session_015BmpnXhieX5vzEu923SLVn`, ramo `claude/busy-cray-zr9sr5-sito`.
- 4/12 12:19: aperte le sei sessioni dell'onda 1 dal commit `e450b0b`. Id e rami in `sessioni.json`. Tutti e sei i rami spinti entro 5 minuti.

## Prossimo passo
- Col via di Nicola, la regista nuova segue `PASSAGGIO-2.md`: `grezzo`, il controllore finale, poi F2 della skill fino in fondo.
- Prima di `applica` si dice alla regista B che il registro del sito è libero. Il suo quaderno è `consegne/radiografia/2026-12-04-quattro-repo/REGIA.md`.
- 4/12 12:24-12:40: le sei sessioni dell'onda 1 finite, tutte coi referti verdi. Il dettaglio per sessione, i costi, le tre falle e le note per il CF sono in `PASSAGGIO-1.md`.
- 4/12 12:44: **onda 1 chiusa.** Figlie 47,88 $ misurati all'archiviazione (39,77 nei referti) su 59,38 di preventivo; `doppioni` verde, 15 difetti tenuti. Soglia dell'onda 2 passata. La regista prima è a 268 mila token: passaggio in `PASSAGGIO-1.md`, la regista nuova apre l'onda 2.
- 4/12 12:46: le sei figlie dell'onda 1 archiviate; sorveglianza dell'onda 1 spenta.
- 4/12 12:43: la regista A seconda è al lavoro, sessione `session_015BmpnUsK2kbCA1fgiF8YMc`. Parte dal `PASSAGGIO-1.md`. La quota è «allowed», senza extra.
- Ho riscaricato la storia del sito. Ho rifatto le schede col nuovo id: cambia solo la riga `regista`. I controlli delle schede sono verdi.
- 4/12 12:45: aperte le sei cercatrici dell'onda 2, dal commit `cb88f73` e senza ultracode. Sono S06, S07, S08, S09, S10 e S12. Tutti e sei i rami spinti in pochi minuti, la guardia dei rami è pulita. La sorveglianza muta dell'onda 2 è accesa.
- 4/12 12:53: **per il CF, risposta dell'AD alla domanda di S05.** L'AD ha guardato il database vero in sola lettura poco prima di scrivermi alle 12:53.
  - Nel registro delle migrazioni la versione 999zl non c'è, con nessun nome. L'ultima applicata è la 999zk.
  - La tabella dei debiti dei negozi non esiste ancora.
  - Quindi oggi non c'è un conflitto di numero: la 999zl non è ancora stata lanciata. È nel lavoro aperto di Nicola, con 999zm, 999zn e 999zo.
  - Il rischio di S05 resta un difetto di progetto dello script delle migrazioni, non un guasto in atto. La gravità la decide il CF con le regole della scheda. La prova gira su una copia, mai sul database vero.
- 4/12 12:59-13:27: le sei sessioni dell'onda 2 finite, tutte coi referti verdi. Il dettaglio per sessione, i costi, le coppie simili e le note per il CF sono in `PASSAGGIO-2.md`.
- 4/12 13:28: **onda 2 chiusa.** Costo misurato: 95,15 $ contro 74,02 $ di preventivo, il 29% in più. Quasi tutto lo sforamento viene da S10, costata 35,98 $. Tutte e dodici le figlie sono archiviate.
  - Su tutta la radiografia `doppioni` è verde: 98 difetti tenuti, 3 gravi e 95 minori, due coppie simili. `copertura-dopo` è verde: 66 file su 66.
  - La regista seconda è a 265 mila token: passaggio in `PASSAGGIO-2.md`. **Fermata 2 all'AD: il controllore finale parte solo col via di Nicola.**
- 4/12 21:10: **Nicola ha dato il via al controllo finale.** La carta è la #303. Ha detto anche sì per scrivere i difetti nei registri, nella carta #302. L'AD apre la regista A terza, che riparte da `PASSAGGIO-2.md`.
  - La regista A terza fa il CF e `applica --scrivi` di questa cartella.
  - Poi avvisa con `send_message` la regista B sesta che il registro del sito è libero. L'id della B sesta è nel prompt.
  - La B sesta scrive le voci del sito delle sessioni Q, senza doppioni con quelle di questa cartella.
  - Il riassunto del registro, `radiografia-marketplace-digest.mjs`, lo lancia la B sesta una volta sola. **La regista A terza non lo lancia.**
  - La quota della settimana è in avviso (`allowed_warning`): pochi aiutanti, nessun giro a vuoto. Oltre 25 $ per il CF, ci si ferma e si avvisa l'AD.
- 4/12 21:16: la regista A terza è al lavoro, sessione `session_015BmpnXRkTqgBGT25Lnp2gP`, ramo `claude/registri-radiografia-17964153298535-a`. Quota in avviso, senza extra.
- 4/12 21:17: `grezzo` verde, 98 difetti (3 gravi, 95 minori), commit `9f99a2c`. Aperto il CF: sessione `session_015BmpnZGf5zp4PhwgJG5x5L`, ramo `…-a-cf`, tetto 25 $.
- 4/12 21:25: CF finito, 5,85 $. Conti verdi, tre gravi rossi come scritto, tolti S10-028 e S10-001: 96 difetti. Segni di riservatezza nei campi di copertura di S01, S09 e S04, già in main da #1204: la scelta è di Nicola, mandata all'AD.
- 4/12 21:35: `misura --scrivi` (regia 14,42 $, CF 5,85 $) e `applica --scrivi`: 24 ricontrolli, 2 riaperte, 1 da riservare. Grezzo in `consegne/audit/2026-12-04-radiografia-marketplace-raw.json`. Avvisata la B sesta. CF archiviato.
- **Chiusa.** Il riassunto del registro lo lancia la B sesta. La PR la apre l'AD: a me il permesso è stato negato.
