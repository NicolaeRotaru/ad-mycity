---
data: 2026-12-09 03:50
tipo: collaudo-indipendente
oggetto: le cure del capo del personale (potatura dei quaderni, turno coi motori fermi, pagella, impatto dichiarato)
collaudatore: qa (chi ha costruito non collauda)
versione_collaudata: commit 6da68736a più la cartella di lavoro delle 03:05; il turno ricontrollato anche su 01880b54f
---

**Verdetto del collaudo sulle cure del capo del personale: NON REGGE.** La potatura non perde righe, ma il turno nuovo non mette il motore fermo nel turno del lunedì. La consegna rende rossa una prova della suite.

## In parole semplici

Stanotte sono nati quattro pezzi: la potatura dei quaderni dei senior, il turno coi motori di soldi fermi, la pagella della squadra e l'avviso quando l'«atteso» non ha un numero. Li ho provati su copie del repo, mai sui file veri.

La potatura fa la cosa più importante: sui 9 quaderni veri non si è persa nessuna riga. Ho contato riga per riga quaderno, archivio e versione di prima: zero righe perse, zero doppie. Anche la data dell'ultimo esito è rimasta uguale per tutti e quattro i programmi che la leggono.

Il turno invece sbaglia proprio nel caso che si usa. Il turno del lunedì adesso chiama 4 senior (a volte 3). Con 4 o 3 senior il posto del «motore fermo» non scatta mai: l'ho provato su 60 giorni di fila, e in tutti e 60 il posto non c'era. Al suo posto entra city-manager, un motore mai usato. Il codice stesso indica quel caso come il difetto da curare.

Un esempio con i dati di oggi, 9/12: con 4 senior entrano tech, vendite, city-manager e revops. account-negozi, fermo da 99 giorni, resta fuori. Con 6 senior invece entra.

C'è anche una prova della suite che prima era verde e adesso è rossa. Il programma della pagella è chiamato dal mansionario del capo del personale. Però manca dall'elenco dei programmi permessi che Nicola applica.

## Cosa cambia per te

Se il turno del lunedì parte così com'è scritto, marketing resta fuori e così crm-lifecycle e growth-monetizzazione. Sono fermi da 142, 107 e 107 giorni: lo stesso difetto di prima, con un'altra faccia. L'unica eccezione è il 14/12, quando li convochi a mano.

La richiesta di unione oggi ha la suite rossa per colpa di questo lavoro. La CI (il controllo automatico che gira prima di unire) la fermerà.

## Cosa devi fare

Niente da firmare adesso. Il costruttore deve riparare il primo difetto bloccante e il primo grave, poi serve un nuovo collaudo solo con la lente che ha bocciato. La mia raccomandazione è una: niente turno del lunedì finché il posto del motore fermo non regge anche con 4 e con 3 senior.

## Cosa non ho verificato

Non ho fatto girare un giro vero né il turno del lunedì vero: il comportamento del turno l'ho misurato chiamando il programma su 60 giorni di date. La versione collaudata è quella delle 03:05; le modifiche fatte dopo alla pagella non le ho collaudate. L'elenco intero sta in fondo, in «Cosa non ho provato».

---

## Dettagli tecnici

Copie usate: `A` = commit 6da68736a più la cartella di lavoro delle 03:05; `B` = commit f3261f748, cioè prima di stanotte. Gli script stanno in `consegne/audit/2026-12-09-collaudo-capo-personale-prove/` (vedi il `LEGGIMI.md` lì dentro).

### Bloccante (per l'unione)

**1. Una prova della suite diventa rossa per colpa di stanotte: `l-elenco-dei-permessi-che-invecchia`.**
- Comando: `node --test cervello/test/l-elenco-dei-permessi-che-invecchia.test.mjs`.
- Su `B`: 26 su 26 verdi. Su `A`: 2 rosse, la 13 e la 26: «la consegna è indietro di 1 script: `pagella-squadra.mjs`», e «la card #42 è indietro di 1 script».
- Causa: `pagella-squadra.mjs` è chiamato da `.claude/agents/capo-del-personale.md`, dal kit e dal manuale, ma non sta nell'elenco dei programmi permessi.
- Cosa succede: la CI (`test-cervello.yml` lancia tutta la suite) è rossa. Se Nicola applica la card #42 così com'è, il capo del personale non può lanciare la pagella.
- Cosa dovrebbe succedere: verde come prima. Nessun commit successivo, fino a 01880b54f, ha toccato l'elenco.

### Grave

**2. Con 4 o 3 senior il posto del «motore fermo» non scatta mai, e il turno del lunedì usa proprio 4 e 3.**
- Comando: `node cervello/turno-senior.mjs --quanti 4` (lo chiede `consegne/personale/turno-del-lunedi.md`, riga 45). Dà tech, vendite, city-manager e revops, nessun `motore-fermo`. Con `--quanti 3` dà tech, vendite e city-manager. Con `--quanti 6`, account-negozi entra come `motore-fermo`.
- Su 60 giorni (`turno-motori.mjs`): con 3 o 4 senior, 60 giorni su 60 senza il posto del motore fermo. Con 5, 6 o 8 senior, 0 su 60.
- Causa: il tetto del ciclo dei fermi è `Math.max(1, quotaMotori - 1)`. Con 4 senior `quotaMotori` è 2, quindi il tetto è 1, e il capofila l'ha già preso.
- Cosa dovrebbe succedere: il primo motore fermo nell'ordine dell'organigramma entra con qualunque numero di senior che ha posto per almeno 2 motori.
- La prova `motori-fermi-e-panchina` gira solo con 6 senior, quindi è verde nel caso che non si usa.

**3. Con 6 senior il motore fermo si prende il posto della rotazione e lo tiene finché non scrive un esito. Ma il giro di ogni giorno non scrive esiti.**
- Su 28 giorni a dati fermi (`turno-motori.mjs`), i motori diversi entrati in turno passano da 27 (su `B`) a 9 (su `A`). Marketing, crm-lifecycle e growth-monetizzazione: 1 giorno a testa prima, 0 dopo. account-negozi entra 17 giorni su 28, city-manager 18.
- Causa: i motori fermi consumano lo stesso tetto della rotazione del giorno, quindi la rotazione non prende più nessuno. Il commento del codice promette ancora «uno che ruota col giorno, così in una settimana passano tutti».
- Il posto passa al prossimo fermo solo quando il motore fermo scrive un esito. `.claude/workflows/giro-operativo.js` fa restituire ai senior solo le mosse in JSON e non nomina mai un esito o un quaderno. `giro.sh` controlla solo chi ha scritto FATTO nella Sala.
- Cosa dovrebbe succedere: il motore fermo deve cambiare anche se il giro non scrive l'esito, oppure la rotazione deve restare.
- Fiducia media: non ho provato un giro vero, e un senior del giro con gli strumenti potrebbe scrivere l'esito da solo.

**4. La potatura e i lettori non riconoscono le stesse righe come esiti, e la data dell'ultimo esito può cambiare.**

La potatura riconosce tre forme di esito: `- data ·`, la riga senza trattino `data ora ·` e il titolo `# ESITO — … — data`. Il turno (`prompt-senior ultimoEsito`) e la pagella leggono solo `- data ·`. Lo stampo legge `- data` seguito da qualunque cosa. La sonda di `chiusura-loop` legge ogni riga che inizia con `- ` e contiene una data.

- **4a, caso vero: qa-designer.** Il suo quaderno ha 19 esiti scritti senza trattino e 1 solo con il trattino, del 2026-12-05. La potatura conta quei 19 fra i 20 che restano. Quando i suoi esiti senza trattino più nuovi di quello col trattino arrivano a 20, la potatura archivia l'unico esito che i lettori vedono. Il riquadro sotto mostra il comando e il risultato.

  ```
  node qa-designer-e2e.mjs <copia>   # 20 esiti senza trattino dal 12/12, poi potatura col giorno 2027-01-10
  prima:  turno 2026-12-05 · stampo fermo/2026-12-05
  dopo:   turno null · stampo vuoto/null
  ```

  Dal 3/12 al 7/12 qa-designer ne ha scritti 17 in 4 giorni, quindi ci arriva da solo in poche settimane. Il comando settimanale `--grandi` lo prende appena il quaderno supera 20 KB (oggi pesa 16 KB). Da lì il turno lo crede «mai usato». Se intanto qualcuno toglie `quaderno_vuoto` dalla baseline dello stampo, come il guardiano stesso consiglia, lo stampo esce rosso.
- **4b, forma vista nei quaderni veri.** Righe come `- **2026-07-02 08:17** — …` (devops-sre ne aveva almeno 14) o `- 2026-12-08 — …` contano per lo stampo e per la sonda. La potatura invece le attacca all'esito che le precede. Se quell'esito è vecchio, finiscono in archivio con lui.

  Con `attacchi.mjs <copia>` (caso `formatoDiverso`): stampo passa da 2026-12-08 a 2026-10-30, sonda da 2026-12-09 09:00 a 2026-10-30 10:00. Con la data che torna indietro, `classificaNuovi` dello stampo scrive «regressione: l'ultimo esito è tornato indietro (2026-12-08 → 2026-10-30)», quindi `stampo-check` esce 1.
- Cosa dovrebbe succedere: la potatura tiene come minimo i 20 esiti più recenti **secondo ogni lettore**, oppure tutti i programmi usano un riconoscitore solo.
- Oggi sui quaderni veri, coi valori di serie, la data non cambia per nessuno. Ho provato con il giorno 2026-12-09, 2027-01-15 e 2027-06-01 (`simula-futuro.mjs`): 0 casi con il minimo di 20.

**5. `--minimo` senza numero sposta tutti gli esiti, anche quelli di questa settimana, ed esce 0.**
- Comando su una copia: `node cervello/pota-quaderno.mjs tech --minimo --scrivi`. Risultato: «54 esiti spostati … restano 0 · 24 KB → 1 KB», uscita 0. Dopo, `ultimoEsito` di tech vale null.
- Causa: `Number("--scrivi")` dà NaN, e `Math.max(NaN, x)` dà NaN. Allora `slice(0, NaN)` non tiene nessun esito. Succede anche con `--minimo abc`. Con `--giorni abc` invece il programma si ferma prima di scrivere, quindi è sicuro.
- Cosa dovrebbe succedere: un valore che non è un numero ferma il programma senza scrivere niente.
- Serve un errore di battitura, ma la protezione del minimo salta in silenzio.

### Minore

**6. La pagella non vede gli esiti senza trattino.** `pagella-ricalcolo.mjs <copia>` lo misura su 3 senior.
- qa-designer: la pagella conta 1 esito nel mese, ce ne sono 18.
- legale-privacy: per la pagella l'ultimo è del 2026-11-25, il vero è del 2026-12-04.
- accessibility: la pagella scrive «mai un esito», ma ne ha 2 dell'agosto 2026.

**7. La pagella non legge «atteso:» con i due punti.** Su 367 esiti recenti, 58 hanno «atteso:» con i due punti e la pagella non lo legge. La misura ⑤ dice 96 su 367 (26%). Leggendo anche quella forma arriva fino a 111 (30%); dentro ci sono anche alcuni codici di lezione. finanza risulta «senza impatto» in 6 esiti su 10 per questo. Comando: `impatto4.mjs <copia>`.

**8. `impattoDichiarato` sbaglia in due direzioni.**
- I rapporti come «4/4 finding chiusi» o «5/5 pilastri» li prende per date, quindi risultano senza numero. Ho trovato 3 casi veri.
- L'avviso nuovo di `chiusura-loop registra` scatta a torto con «4/4 difetti chiusi», e tace con «PR #1234 unita».
- I numeri di PR, di card e i codici AR valgono come impatto: 6 casi su 96. Anche «entro il 9 dicembre» e «2026-12-09T10:00» valgono come impatto; «zero errori» no.

**9. A parità di data la potatura ignora l'ora.** Tiene la riga più in alto nel file. In un quaderno scritto in ordine di tempo archivia l'ultimo esito del giorno. Esempio: in qa.md, col minimo 5 e il giorno 2027-01-15, la sonda passa da 14:13 a 14:05. La data resta uguale.

**10. Due difetti dell'archivio.**
- Quando la potatura aggiunge esiti in fondo a un archivio che c'è già, l'intestazione `esiti: N` resta quella vecchia.
- Se il quaderno torna com'era (un crash a metà o un merge all'indietro) e si rilancia, le stesse righe finiscono due volte in archivio. Allora la pagella conta 100 esiti invece di 60 (`disco.mjs`, caso C).

**11. Note senza data e lezioni finiscono in archivio con l'esito vecchio sopra di loro.** Vale per le righe di testo semplice e per le sezioni `### Lezioni` con tre cancelletti. Il commento di testa del programma promette il contrario («lezioni, note senza data restano»). Oggi 4 righe con «regola permanente» di Nicola stanno solo negli archivi di devops-sre e dell'AD: niente è perso, ma il senior non le rilegge più.

**12. Tre difetti di `--convoca`.**
- Un nome sbagliato (`--convoca marketng`) sparisce senza avviso.
- Anche la forma `--convoca=marketing` sparisce senza avviso.
- `cervello/prepara-giro.mjs` chiama il turno senza convocati, quindi nel giro di ogni giorno non si può convocare nessuno.

**13. Le prove nuove hanno buchi.** Con `mutanti.mjs <copia>` ho fatto 21 mutazioni (modifiche apposta al codice); la prova se ne è accorta in 14. Restano verdi, cioè le prove non vedono, queste 7:
- i passaggi bloccati dalla panchina;
- la panchina che scade un giorno prima;
- `--convoca` tolto dal CLI;
- l'AD contato due volte nel conto (la quota resta all'1%, perché 3 contro 302 non si muove);
- gli archivi presi per prefisso, per cui qa prenderebbe anche quelli di qa-designer;
- a parità di data, la riga più bassa al posto della più alta;
- l'avviso di `chiusura-loop` tolto: non ha nessuna prova.

Le altre 14 mutazioni le prove le vedono, per esempio righe perse, minimo ignorato, archivio sovrascritto, sentinelle lette nella colonna sbagliata e date non tolte.

**14. Nel Pannello cambia il conto degli esiti.** Il Pannello e `utilizzo-senior` contano gli esiti dal solo quaderno, senza l'archivio. Dopo la potatura tech passa da 302 a 54, devops-sre da 170 a 20, l'AD da 191 a 37. Il numero che Nicola vede cambia significato senza dirlo.

**15. Tre note su cose già sistemate o di contorno.**
- Al commit 6da68736a era rossa anche `un-quaderno-una-casa`, a causa della potatura. L'ha sistemata b31785c51 contando anche gli archivi. Il costruttore non l'aveva messa fra le prove «già rosse».
- Il nome che esce dalla cartella (`../CLAUDE`) l'ho riprodotto anch'io. Il costruttore l'ha già trovato e chiuso come AR-1435: il controllo sta nella cartella di lavoro.
- Con quel controllo, `memoria-squadra/AD.md` (maiuscolo) farebbe uscire `--grandi` con 1 se superasse 20 KB. Oggi pesa 4,7 KB.

### Le tre prove già rosse: colpa di stanotte?

| Prova | Prima (`B`) | Dopo (`A`) | Colpa di stanotte? |
|---|---|---|---|
| `c1-atto-una-volta-sola` | rossa, 3 su 3 | rossa, 3 su 3 | No: manca il pacchetto `next` in `pannello/node_modules` (la causa è il computer, non il codice) |
| `il-banco-che-provava-una-difesa-su-sei` | verde, 3 su 3 | verde, 3 su 3 | No: qui non la vedo rossa né prima né dopo |
| `previsione-banale-dai-dati` | verde, 3 su 3 | verde, 3 su 3 | No |

Tutta la suite: su `B` 5 rosse su 3851, su `A` 6 rosse su 3871. Fra le rosse di `A`, solo le 2 della prova 1 sono colpa di stanotte. Le altre sono del computer: l'origine del clone (AR-328), la cartella temporanea (AR-923) e `prove-costose-in-fila`, che fallisce a volte sì e a volte no, una volta su `A` e una su `B`. Stanotte ha anche fatto tornare verde `mansionario-percorsi-e-canali`, che su `B` era rossa.

Il cancello di uscita (`cancello-lotto --veloce`) è rosso sia prima sia dopo. Dopo è rossa in più la radiografia del perimetro toccato: «3 file mai riguardati». Il costruttore l'ha poi fatta, come mostra AR-1435.

### Cosa regge (provato, non ragionato)
- I 9 quaderni potati: zero righe perse, zero doppie (`conserva.mjs <prima> <dopo>`). Ultima data uguale per turno, stampo, sonda e pagella (`date-lettori.mjs`).
- Cinque casi attaccati su quaderni finti (`attacchi.mjs`) non perdono e non duplicano righe:
  - fine riga CRLF;
  - righe identiche ripetute;
  - blocchi `# ESITO` con sotto-sezioni;
  - `## Lezioni` in mezzo;
  - una seconda potatura in un altro giorno, con due rimandi e due archivi.
- La panchina non fa mai entrare nessuno per rotazione, in 60 giorni con 3, 4, 5, 6 e 8 senior. La quota dei motori resta: almeno 3 motori con 6 senior, almeno 2 con 3 o 4.
- La pagella legge le sentinelle nella colonna giusta, la «Reparto».

## Cosa non ho provato

Leggi questa parte per capire di quanto fidarti del collaudo.

- Non ho fatto girare un giro vero né il turno del lunedì vero. Il difetto 3 dipende da chi scrive l'esito del motore fermo, e l'ho dedotto leggendo `giro-operativo.js` e `giro.sh`.
- Non ho provato la potatura con due sessioni che scrivono lo stesso quaderno nello stesso momento, né un merge vero fra un ramo con il quaderno intero e uno potato.
- La CI vera su GitHub non l'ho vista. Ho dedotto che la prova 1 la ferma dal file `test-cervello.yml`, che lancia tutta la suite.
- Ho collaudato la versione del commit 6da68736a. Dopo, il costruttore ha cambiato la pagella (righe di nascita, commit dea8c72c9) e aggiunto `--quanti` al turno (01880b54f): di questi ho riprovato solo il turno. La pagella col conto delle nascite non l'ho collaudata.
- Non ho controllato se le «regole permanenti» finite in archivio stanno anche in CLAUDE.md o nei mansionari.
