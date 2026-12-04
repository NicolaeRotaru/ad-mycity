---
tipo: quaderno di bordo della regia
data: 2026-12-04 12:55
radiografia: consegne/radiografia/2026-12-04-funzione
---
# Regia del sito, parte A della radiografia delle quattro repo (4/12)

**In breve.** L'onda 1 gira dalle 12:19 con sei sessioni, e la regista la sorveglia in silenzio. Il piano è un po' più piccolo di quello dell'AD: 24 voci da ricontrollare su 32, preventivo atteso 133 $ invece di 139.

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
- La sorveglianza muta dell'onda 1 è accesa: `node cervello/radiografia-sessioni.mjs sorveglia --cartella consegne/radiografia/2026-12-04-funzione --onda 1 --attendi`.
- A fine onda: i referti nella cartella, poi `doppioni`, commit e push. Si apre l'onda 2 da quel commit, se la soglia passa.
- Poi F2 della skill `radiografia-sessioni`. Alla chiusura, prima di `applica`, si dice alla regista B che il registro del sito è libero. Il suo quaderno è `consegne/radiografia/2026-12-04-quattro-repo/REGIA.md`.
- 4/12 12:24: S01 finita, referto verde, 2,02 $. La voce grave ricontrollata resta aperta ed è una falla. I dettagli stanno solo nella chat di S01 (`session_015BmpnWsdgQBuFV9XX6EHxe`): al CF e ad `applica` va fra le voci da rendere riservate.
- 4/12 12:26: S01b finita, referto verde, 5,97 $. Su 23 voci minori: 19 ancora vere, 1 cambiata, 3 non verificabili senza il database vero o Vercel, nessuna chiusa e nessuna falla.
- 4/12 12:32: S03 finita, referto verde, 4,96 $. Cinque minori nuovi, nessun grave. S03-003 rafforza una voce già aperta. Per il CF: S03-004 tocca i soldi (il debito del negozio non si scrive dopo un rimborso ripreso) ed è segnato minore, la gravità va riguardata.
- 4/12 12:34: S04 finita, referto verde, 12,86 $. Quattro minori, uno riservato (accessi) confermato da un verificatore. I dettagli della riservata stanno solo nella chat di S04 (`session_015BmpnXihh4h2gZMtjjsrfr`). Per il CF: la riservata potrebbe coincidere con una falla già aperta in sicurezza-auth.
- Onda 1 finora: 25,81 $ su quattro sessioni finite, contro 38,38 $ di preventivo per quelle quattro.
- 4/12 12:36: S02 finita, referto verde, 6,89 $. Due minori, con prova rossa. Onda 1 finora 32,70 $ su cinque sessioni. Manca S05.
- 4/12 12:40: S05 finita, referto verde, 7,07 $. Quattro minori, uno riservato (dettagli nella chat di `session_015BmpnVqXA2bjYtipPC7TE7`).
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
- 4/12 12:59: S08 finita, referto e ramo verdi per il programma. Dieci minori, nessun grave, nessuna falla. Costo misurato all'archiviazione: 10,45 $ (il referto dice 8,71 $). Archiviata.
- 4/12 13:01: S09 finita, referto e ramo verdi per il programma. Due gravi confermati da un verificatore e tre minori.
  - S09-001 è una falla riservata: i dettagli stanno solo nella chat di `session_015BmpnYURV5XSC5x715uCFP`.
  - **Per il CF, due coppie da decidere.**
  - Prima coppia: S08-007 e S09-002 dicono la stessa cosa. L'autore della recensione nascosta non riceve il motivo né il modo di contestare. S08 la segna minore, S09 grave.
  - Seconda coppia: S08-009 e S09-003 sono vicine. La decisione sulla segnalazione e lo stato vero della recensione possono non coincidere.
- 4/12 13:02: S09 archiviata. Costo misurato: 8,35 $.
- 4/12 13:02: S12 finita, referto e ramo verdi per il programma. Tredici minori, nessun grave, nessuna falla. Due rafforzano voci già aperte. La prova completa del sito è verde. Costo letto finora: 11,48 $; la archivio quando chiude il turno.
- Onda 2 finora: tre sessioni finite su sei, circa 30,28 $ contro 74,02 $ di preventivo per tutta l'onda.
- 4/12 13:04: S12 archiviata. Costo misurato: 14,62 $, non 11,48.
- 4/12 13:04: S06 finita, referto e ramo verdi per il programma. Un grave confermato da un verificatore e tre minori.
  - Il grave, S06-001: dalla chat, una sottocategoria scritta male manda il prodotto sulla sola radice «Alimentari». Così il pane perde l'esclusione dal diritto di recesso.
  - **Un buco di copertura.** Metà del lotto L01 di S06 non è fatta: il suo aiutante è stato fermato dai controlli di sicurezza del modello. Restano scoperti quattro file: `geocode/route.ts`, `geocodifica.ts`, `StoreLocationPicker.tsx`, `cancellazione.ts`. S12 ha guardato la geocodifica solo in parte; S09 e S12 hanno lasciato fuori parti di `cancellazione.ts`.
  - A fine onda decido con `copertura-dopo` se aprire una sessione piccola, «S06 secondo», solo su quei file.
