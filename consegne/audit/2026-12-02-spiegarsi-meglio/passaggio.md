---
tipo: passaggio dell'AD (sessione vecchia → sessione nuova)
data: 2026-12-02 23:45
da: session_01R8112LaYEemhPNxmP13Ga9 («Radiografia completa»)
---

# Passaggio: cambia la regola per spiegare, poi continua la radiografia

Sei l'AD. Leggi `cervello/MANUALE-AD.md`, poi questo file. Nicola da adesso parla con te, non con la sessione vecchia.

## Le parole di Nicola (2/12, fuso di Piacenza)
- 23:30 «ti stai spiegando in modo complesso, rendi più comprensibile quello che dici senza tralasciare i dettagli».
- 23:40, dopo aver letto `dopo.md`: «apri una nuova sessione, continuiamo in quella e modifica la regola che usi per spiegarmi».
  Vale come firma dell'auto-modifica 🟡 della regola. Mostragli comunque il testo nuovo prima di aprire la PR.

## Compito 1 — la regola (per primo)
Due file d'esempio in questa cartella: `prima.md` (difficile) e `dopo.md` (il modello). Stessi fatti, stessi numeri.
Il programma `node cervello/si-capisce.mjs` sbaglia in tutte e due le direzioni. Il messaggio 1 di `prima.md` era
verde, con voto di difficoltà 2,5: oggi il file è rosso solo perché unisce due messaggi. Invece `dopo.md`, il modello, è
rosso con 4 punti: «i numeri prima delle risposte», «troppo lungo senza due righe di riassunto», «cose ripetute» (il
difetto 23 usato come esempio e poi ridetto nell'elenco) e una frase da 31 parole. Va corretto anche questo: il modello
deve passare. Cosa cambia da prima a dopo:
1. **Nessuna parola di casa senza spiegazione.** Prima: «rilettura», «regista», «controllo finale», «falla», «registro»,
   «ramo», «storia del deposito», «soglia», «onda», «migrazioni». Dopo: parole di tutti i giorni («l'elenco dei difetti»,
   «difetti piccoli», «una sessione diversa li ha provati di nuovo», «aggiornamenti del database»), oppure la parola
   spiegata la prima volta («L'elenco è pubblico su GitHub: chiunque può leggerlo»; «GitHub conserva le versioni vecchie»).
2. **Una riga, un fatto.** Prima: paragrafi con tre o quattro fatti. Dopo: elenchi puntati, una frase corta per voce.
3. **Ogni decisione è una domanda numerata, in grassetto, che finisce con «?»** e porta sempre cinque pezzi, in
   quest'ordine: cos'è · un esempio vero · cosa consiglio e perché · cosa succede se no · la risposta esatta da scrivere
   («Rispondi "sì" oppure "no"»). Prima le decisioni erano dentro i paragrafi, senza esempio e senza risposta pronta.
4. **Il perché di ogni richiesta** («Mi serve perché la ricerca costa molto») e **una frase pronta da copiare**
   («sono al 30%, limite 120, ok la regola»).
5. **L'errore detto chiaro** («Ti avevo detto massimo 55 $. Ho sbagliato la stima perché…»).
6. **Tutto il pendente in un messaggio solo.** Prima c'erano due messaggi, con un'aggiunta che rimandava al primo.
7. **Niente tolto:** i numeri restano tutti. Gli elenchi lunghi vanno in fondo, con ogni voce detta con chi e cosa
   («anche uno da cui non ha comprato»). Sigle e path restano sotto «Dettagli tecnici».

Dove: `cervello/scrittura-umana.md` (una regola nuova, più un Prima → Dopo preso da questi due file). Attenzione alla
**Regola 1** (le parole del glossario si usano liberamente): il punto 1 qui sopra la contraddice nei messaggi a Nicola.
Proponigli la forma nuova, non decidere da sola. In `CLAUDE.md` al massimo un rimando: il file è al tetto di peso.
Regola ㉕: una regola che ha fallito diventa un programma. Il controllo nuovo in `cervello/si-capisce.mjs` deve dare
**rosso su `prima.md` e verde su `dopo.md`**. Servono anche una prova in `cervello/test/` e una mutazione in
`cervello/mutanti.json`. Apri prima la skill `collaudo`: chi costruisce non collauda. PR su un ramo tuo, base `main`.

## Compito 2 — la radiografia (aspetta le risposte di Nicola)
La rilettura è finita e scritta nel registro, PR NicolaeRotaru/ad-mycity#1172, ramo `ccr-318f2b74-kzl42w`, al commit
`98b653a`. Le domande aperte sono esattamente quelle di `dopo.md`: quattro domande più i tre numeri della ricerca.
Quando risponde:
- **Domanda 1** (nascondere voci): la forma è `TITOLO_RISERVATO` di `cervello/riparazione-sessioni.mjs`. Voci 1-10 da
  `consegne/radiografia/2026-12-02-ricontrollo/da-riservare.txt`, voci 11-29 dal `da_riservare` di
  `controllo-finale.json`, sul ramo `ccr-318f2b74-kzl42w`. La mia proposta: 4, 6, 7, 8, 10, 22, 23, 27, 29.
- **Domanda 2**: le quattro righe «vicina a una voce con falla: true» nel campo `riservatezza` di `controllo-finale.json`,
  e nel registro sotto `riverifica_2_12`.
- **Domanda 3**: la riscrittura della storia del ramo pubblico la fa solo Nicola, mai tu.
- **Domanda 4**: `archive_session` di regia prima `session_01R8112MBg5o1roa5xFCJhwg`, regia seconda
  `session_01R8112L7pP9CbEtyRwH7zDu` e controllo finale `session_01R8112Lh8MVXWWFCqdV6Gtm`.
- **La ricerca** (profilo `tutto`): skill `radiografia-sessioni`, da F0. Si rifà `prepara` sul sito di quel momento
  (ultimo visto `81ae0ca`; preventivo 583 · 729 · 1.457 $, onda 1 pilota circa 92 $). Prima del via servono la
  percentuale letta in app (㉗), il tetto (proposta 120 $ per la sola onda 1) e la soglia del pilota scritta in `REGIA.md`.
  La regista la apri tu (regola 5). Ultracode non si accende da `create_session`: mettilo nel preventivo come «senza».

## I conti della rilettura (per non rifarli)
Sessioni 56,07 $ (costi all'archiviazione), regie 14,96 $, controllo finale 10,3 $: circa 81 $ contro 34 · 43 · 55 $.
La riga in `cervello/radiografia/misure.json` dice 74,61 $ (costi scritti nei referti).

## Il primo messaggio a Nicola
Scrivilo già nella forma di `dopo.md`: cosa farai alla regola, in tre righe, poi le domande ancora aperte, in breve.
I file di questa cartella stanno sul ramo `ccr-318f2b74-kzl42w`: `git fetch origin ccr-318f2b74-kzl42w`, poi
`git show origin/ccr-318f2b74-kzl42w:consegne/audit/2026-12-02-spiegarsi-meglio/<file>`.
