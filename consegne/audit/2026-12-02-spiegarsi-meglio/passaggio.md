---
tipo: passaggio dell'AD (sessione vecchia → sessione nuova)
data: 2026-12-02 23:45
da: session_01R8112LaYEemhPNxmP13Ga9 («Radiografia completa»)
---

# Passaggio: cambia la regola per spiegare, poi continua la radiografia

**In parole semplici.** Nicola ha trovato difficili i messaggi della rilettura. Ha preso come modello la riscrittura.
Questo foglio passa il lavoro a una sessione nuova: prima cambia la regola per spiegare, poi continua la radiografia.

**Cosa cambia per te.** Niente subito. La regola nuova te la mostra la sessione nuova prima di aprire la richiesta.

**Cosa devi fare.** Rispondere alle quattro domande di `archivio/dopo.md`, quando vuoi.

**Cosa non ho verificato.** Che il controllo nuovo dia davvero rosso su `prima.md` e verde su `dopo.md`: è da costruire.

*Aggiornamento del 3/12 alle 00:45 (AD).* I due esempi sono stati spostati intatti in `archivio/`. Sono copie di
messaggi già mandati, e il controllo di leggibilità non riscrive la storia. Il contenuto è identico, cambia solo il percorso.

## Il compito, per la sessione nuova
Sei l'AD. Leggi `cervello/MANUALE-AD.md`, poi questo file. Nicola da adesso parla con te, non con la sessione vecchia.

## Le parole di Nicola (2/12, fuso di Piacenza)
- 23:30 «ti stai spiegando in modo complesso, rendi più comprensibile quello che dici senza tralasciare i dettagli».
- 23:40, dopo aver letto `dopo.md`: «apri una nuova sessione, continuiamo in quella e modifica la regola che usi per spiegarmi».
  Vale come firma dell'auto-modifica 🟡 della regola. Mostragli comunque il testo nuovo prima di aprire la PR.

## Compito 1: la regola, per primo
I due file d'esempio sono in `archivio/`. Il primo è `archivio/prima.md`, il testo difficile.
Il secondo è `archivio/dopo.md`, il modello. Hanno gli stessi fatti e gli stessi numeri.

Il programma `node cervello/si-capisce.mjs` sbaglia in tutte e due le direzioni.
- Il messaggio 1 di `prima.md` era verde, con voto di difficoltà 2,5. Oggi il file è rosso solo perché unisce due messaggi.
- Invece `dopo.md`, il modello, è rosso con 4 punti. Il primo è «i numeri prima delle risposte».
- Il secondo è «troppo lungo senza due righe di riassunto». Il terzo è «cose ripetute»: il difetto 23 è usato come esempio e poi ridetto nell'elenco.
- Il quarto è una frase da 31 parole.
- Va corretto anche questo: il modello deve passare.

Cosa cambia da prima a dopo:
1. **Nessuna parola di casa senza spiegazione.**
   - Prima: «rilettura», «regista», «controllo finale», «falla», «registro», «ramo», «storia del deposito», «soglia», «onda», «migrazioni».
   - Dopo, parole di tutti i giorni. Per esempio «l'elenco dei difetti» e «difetti piccoli».
   - Altri esempi: «una sessione diversa li ha provati di nuovo» e «aggiornamenti del database».
   - Oppure la parola spiegata la prima volta. Esempio: «L'elenco è pubblico su GitHub: chiunque può leggerlo».
   - Un altro esempio: «GitHub conserva le versioni vecchie».
2. **Una riga, un fatto.** Prima: paragrafi con tre o quattro fatti. Dopo: elenchi puntati, una frase corta per voce.
3. **Ogni decisione è una domanda numerata, in grassetto, che finisce con «?».** Porta sempre cinque pezzi, in quest'ordine:
   - Cos'è.
   - Un esempio vero.
   - Cosa consiglio e perché.
   - Cosa succede se no.
   - La risposta esatta da scrivere. Per esempio: «Rispondi "sì" oppure "no"».
   Prima le decisioni erano dentro i paragrafi, senza esempio e senza risposta pronta.
4. **Il perché di ogni richiesta.** Esempio: «Mi serve perché la ricerca costa molto».
   E **una frase pronta da copiare**, per esempio «sono al 30%, limite 120, ok la regola».
5. **L'errore detto chiaro.** Esempio: «Ti avevo detto massimo 55 $. Ho sbagliato la stima perché…».
6. **Tutto il pendente in un messaggio solo.** Prima c'erano due messaggi, con un'aggiunta che rimandava al primo.
7. **Niente tolto:** i numeri restano tutti. Gli elenchi lunghi vanno in fondo.
   Ogni voce dell'elenco dice chi e cosa, per esempio «anche uno da cui non ha comprato».
   Sigle e path restano sotto «Dettagli tecnici».

Dove: `cervello/scrittura-umana.md`, con una regola nuova e un Prima → Dopo preso da questi due file.
Attenzione alla **Regola 1**: dice che le parole del glossario si usano liberamente. Il punto 1 qui sopra la contraddice nei messaggi a Nicola.
Proponigli la forma nuova, non decidere da sola. In `CLAUDE.md` al massimo un rimando: il file è al tetto di peso.

Regola ㉕: una regola che ha fallito diventa un programma.
- Il controllo nuovo in `cervello/si-capisce.mjs` deve dare **rosso su `prima.md` e verde su `dopo.md`**.
- Servono anche una prova in `cervello/test/` e una mutazione in `cervello/mutanti.json`.
- Apri prima la skill `collaudo`: chi costruisce non collauda.
- PR su un ramo tuo, base `main`.

## Compito 2: la radiografia, dopo le risposte di Nicola
La rilettura è finita e scritta nel registro. È la PR NicolaeRotaru/ad-mycity#1172, sul ramo `ccr-318f2b74-kzl42w`.
Al momento del passaggio era al commit `98b653a`.
Le domande aperte sono esattamente quelle di `dopo.md`: quattro domande più i tre numeri della ricerca.
Quando risponde:
- **Domanda 1**, nascondere voci. La forma è `TITOLO_RISERVATO` di `cervello/riparazione-sessioni.mjs`.
  - Le voci 1-10 vengono da `consegne/radiografia/2026-12-02-ricontrollo/da-riservare.txt`.
  - Le voci 11-29 vengono dal `da_riservare` di `controllo-finale.json`, sul ramo `ccr-318f2b74-kzl42w`.
  - La mia proposta: 4, 6, 7, 8, 10, 22, 23, 27, 29.
- **Domanda 2**: le quattro righe «vicina a una voce con falla: true».
  Stanno nel campo `riservatezza` di `controllo-finale.json`, e nel registro sotto `riverifica_2_12`.
- **Domanda 3**: la riscrittura della storia del ramo pubblico la fa solo Nicola, mai tu.
- **Domanda 4**: `archive_session` di tre sessioni.
  Sono la regia prima `session_01R8112MBg5o1roa5xFCJhwg`, la regia seconda `session_01R8112L7pP9CbEtyRwH7zDu`
  e il controllo finale `session_01R8112Lh8MVXWWFCqdV6Gtm`.
- **La ricerca**, profilo `tutto`: skill `radiografia-sessioni`, da F0.
  - Si rifà `prepara` sul sito di quel momento. L'ultimo visto è `81ae0ca`.
  - Il preventivo era 583 · 729 · 1.457 $. L'onda 1 pilota costa circa 92 $.
  - Prima del via servono tre cose. La prima è la percentuale letta in app (㉗).
  - La seconda è il tetto: la proposta è 120 $ per la sola onda 1.
  - La terza è la soglia del pilota, scritta in `REGIA.md`.
  - La regista la apri tu (regola 5).
  - Ultracode non si accende da `create_session`: mettilo nel preventivo come «senza».

## I conti della rilettura (per non rifarli)
Sessioni 56,07 $ (costi all'archiviazione), regie 14,96 $, controllo finale 10,3 $: circa 81 $ contro 34 · 43 · 55 $.
La riga in `cervello/radiografia/misure.json` dice 74,61 $ (costi scritti nei referti).

## Il primo messaggio a Nicola
Scrivilo già nella forma di `dopo.md`: cosa farai alla regola, in tre righe, poi le domande ancora aperte, in breve.
I file di questa cartella sono in `consegne/audit/2026-12-02-spiegarsi-meglio/`, e i due esempi in `archivio/`.
Prima dell'unione di #1172 si leggono con `git fetch origin ccr-318f2b74-kzl42w`.
Poi con `git show origin/ccr-318f2b74-kzl42w:consegne/audit/2026-12-02-spiegarsi-meglio/archivio/<file>`.
Dopo l'unione stanno su `main`.
