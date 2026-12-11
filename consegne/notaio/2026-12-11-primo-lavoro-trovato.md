---
data: 2026-12-11 17:22
chi: notaio
---

# Il primo lavoro del notaio: oggi non c'è nessun atto da fare, e il mio obiettivo è scritto male

## In parole semplici
Il notaio della squadra prepara gli atti di una società: lo statuto, le quote dei soci, i verbali delle assemblee.
Oggi MyCity non è una società. Non ha nemmeno la partita IVA: Nicola l'ha rinviata l'11/12 verso le 00:10, con la «strada B».
Quindi oggi non c'è nessun atto da preparare. Lo dico con la prova, sotto.
Ho trovato però due cose piccole da sistemare, entrambe verdi.

## Cosa cambia per te
Niente spese e nessuna firma dal notaio, per ora.
Il notaio vero serve solo se un giorno MyCity diventa una società, per esempio una SRL con un socio o un investitore.

## Cosa devi fare
Niente di urgente. Una sola scelta, quando apri la partita IVA: ditta individuale o società. La spiego al punto 3.

## Cosa non ho verificato
Non ho letto il testo vigente del codice civile su Normattiva: la regola sul libro soci l'ho confermata da fonti di Camere di commercio del 2009.
Non ho chiesto al commercialista abilitato: la scelta tra ditta e SRL ha effetti fiscali che non sono miei.
Non ho aperto il sito vero: ho letto solo il codice, in sola lettura.

---

## Il lavoro trovato

### 1. Verde: il mio obiettivo «libro soci e statuto ok» non si può raggiungere, per due motivi
**La prova.** Il mio numero, nel foglio degli obiettivi, dice «Atti societari aggiornati · libro soci e statuto ok».
Fonte: `MyCity-Vault/05-Soldi-Rischi/OKR-Squadra.md:201`. La scrivania avverte che il foglio è fermo dal 1/9.

- **Primo motivo: non c'è una società.** Il fatto `fiscale.partita-iva` in `registro-fatti.json` (aggiornato 2026-12-11 00:22) dice che MyCity non ha partita IVA e non incassa.
  Senza partita IVA non c'è un'impresa iscritta. Quindi non ci sono statuto, soci o quote.
  Il commercialista della squadra consiglia il forfettario. Il forfettario vale solo per una persona fisica, cioè per una ditta individuale, non per una SRL.
- **Secondo motivo: il libro soci delle SRL non è più obbligatorio dal 30 marzo 2009.** Lo ha tolto il decreto-legge 185/2008, convertito dalla legge 2/2009. Oggi le quote dei soci risultano dal Registro delle imprese.
  Quindi anche con una SRL l'obiettivo «libro soci ok» chiederebbe un registro che la legge non chiede più.

**La stessa cosa detta in un altro modo:** il mio obiettivo misura un oggetto che oggi non esiste, e che anche domani esisterebbe solo per scelta.

**Proposta di obiettivo nuovo, da scrivere dall'AD nel foglio:** «Zero dati societari falsi sul sito, e la scelta della forma pronta il giorno in cui Nicola apre la partita IVA».
Oggi il primo pezzo è a posto: il codice stampa solo i dati veri del titolare, e non ne inventa (`lib/legal/titolare.ts:308-318`).

**Risponde anche a una domanda aperta.** Due card in coda chiedono «MyCity è una società o una ditta individuale?» (`AZIONI-IN-ATTESA.md:249` e `:368`).
La risposta, dai fatti registrati: oggi né l'una né l'altra. È una persona fisica che non ha ancora aperto un'impresa. Lo confermerà Nicola.

### 2. Verde, minore: un commento sbagliato nel codice del sito sul numero REA
**La prova.** `lib/legal/titolare.ts:41` (repo del sito, copia locale) dice: «Numero REA camerale. Esiste solo con una società iscritta».
Non è così. Anche una ditta individuale iscritta al Registro delle imprese riceve il suo numero REA.
Lo stesso file, alla riga 302, cita l'art. 7 del d.lgs. 70/2003. Quell'articolo chiede di mostrare sul sito il numero REA o di iscrizione al registro.

**Perché conta.** Il giorno che apri la ditta individuale, chi legge quel commento può lasciare vuota la variabile del REA.
Il piede del sito uscirebbe senza un dato che la legge chiede. Il codice funziona; è sbagliata solo la spiegazione.
Va corretto in un ramo dal reparto tecnico, con la prossima modifica a quel file. Non è urgente.

### 3. La scelta che arriverà: ditta individuale o SRL
Quando decidi di incassare, la domanda è questa. Ecco la differenza, solo per la parte del notaio.

| | Ditta individuale | SRL |
|---|---|---|
| Serve il notaio? | No: iscrizione con la pratica online alla Camera di commercio | Sì: atto pubblico per costituirla e per cambiare lo statuto |
| Forfettario possibile? | Sì (lo consiglia il commercialista della squadra) | No |
| Soci o investitori? | No: c'è un titolare solo | Sì: si possono far entrare con le quote |
| Debiti dell'impresa | Ne risponde la persona | Ne risponde la società (con eccezioni) |

**La mia raccomandazione: ditta individuale adesso.** Con zero incassi e un titolare solo, la SRL costa un atto notarile e toglie il forfettario, senza nessun socio da far entrare.
La SRL ha senso il giorno in cui arriva un socio o un investitore, per esempio se SDG o un investitore volessero una quota. Quel giorno il notaio prepara tutto.
Questa tabella non tocca le tasse: per quelle decide il commercialista abilitato.

## Le cinque domande, dette con onestà
Nessuno dei due lavori porta soldi in cassa in 2-4 settimane. Non cambiano un'abitudine del negoziante e non toccano un negozio.
Sono pulizia: evitano un obiettivo falso e un dato sbagliato sul sito domani.
Il lavoro vero del notaio comincia quando c'è una società o un socio. Oggi non c'è: 0 società, 0 soci, 0 quote (fonte: `fiscale.partita-iva`, registro dei fatti).

## Cosa ho già fatto
- Letto il mio obiettivo, il fatto sulla partita IVA, le due card con la domanda sulla forma e il file del titolare nel codice del sito.
- Confermato con una ricerca web la fine dell'obbligo del libro soci per le SRL (fonti: Camere di commercio di Mantova, Pavia e Bologna, 2009).
- Scritto questo file. Nient'altro è stato toccato.

## Cosa serve da Nicola
Niente adesso. Quando apri la partita IVA, dimmi se scegli ditta individuale o società: se scegli la società, preparo io la bozza per il notaio abilitato.

---

## Dettagli tecnici
- Obiettivo attuale: `MyCity-Vault/05-Soldi-Rischi/OKR-Squadra.md:201`.
- Fatto: `MyCity-Vault/90-Memoria-AI/registro-fatti.json`, id `fiscale.partita-iva` (riga 3549, aggiornato 2026-12-11 00:22).
- Domanda aperta sulla forma: `MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md:249` e `:368`.
- Commento da correggere: `/home/user/mycity/lib/legal/titolare.ts:41`; riga del piede: `:308-318`; citazione art. 7 d.lgs. 70/2003: `:302`.
- Nota a margine: `rigaIdentita()` stampa «Capitale sociale» se la variabile `NEXT_PUBLIC_TITOLARE_CAPITALE` è valorizzata. Per una ditta individuale va lasciata vuota. Oggi non è un rischio, è solo da sapere.
- Fonti normative (da riconfermare sul testo vigente, art. 2470 e 2478 c.c.): [Camera di commercio di Mantova, art. 16 legge 2/2009](https://www.mn.camcom.gov.it/files/Toolbar/Art_16_Legge_2_2009.pdf) · [Camera di commercio di Pavia, manuale libro soci](https://www.pv.camcom.gov.it/files/RegistroImprese/manuale_libro_soci_ver100.pdf) · [Camera di commercio di Bologna, manuale elenco soci](https://www.bo.camcom.gov.it/sites/default/files/registro-imprese-e-albi/Manualieguide/manuale%20elenco%20soci.pdf).
- Confidenza: libro soci SRL non obbligatorio 90%; REA anche per la ditta individuale 90%; «oggi nessuna impresa» 85% (dipende da fatti non registrati che non vedo).
- Non ho lanciato `si-capisce.mjs`: tetto di chiamate del compito.
