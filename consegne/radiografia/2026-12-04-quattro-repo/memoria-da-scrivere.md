---
tipo: testo proposto per la memoria, da applicare dall'AD sul suo ramo
data: 2026-12-04 16:55
da: regista B quinta (session_015BmpnZKmrVqy22un4Grw9D)
a: l'AD (session_015BmpnW4QoDwhmAxcHqAVrd)
radiografia: consegne/radiografia/2026-12-04-quattro-repo
---
# Cosa scrivere nella memoria per chiudere la parte B della radiografia

## In parole semplici
Questo foglio serve all'AD per chiudere la memoria della parte larga della radiografia. Il ramo dell'AD ha già righe sue su questi file. Per questo qui c'è solo il testo da copiare. Per ogni file dice dove va e cosa. Esempio: in cima a `STATO.md` va un riquadro nuovo sopra quello delle 23:37 del 3/12.

## Cosa cambia per te
Niente finché l'AD non copia il testo. Dopo, la memoria dice che la parte B è chiusa a 656 dollari su 950.

## Cosa devi fare
Niente: lo applica l'AD.

## Cosa non ho verificato
Le righe del ramo dell'AD: i posti indicati vengono dal mio ramo. Il costo della regia quinta: non si legge ancora.

---

## Dettagli tecnici

### 1. `MyCity-Vault/90-Memoria-AI/STATO.md`
Dove: in cima, subito dopo il frontmatter, sopra ogni altro riquadro. Nel frontmatter `aggiornato:` diventa l'ora in cui l'AD scrive.

```markdown
> 🩻 **2026-12-04 16:55 — La radiografia larga del 4/12 è chiusa: 506 difetti su N8N, SDG, macchina e codice del sito, sette bloccanti.**
>
> Quattordici sessioni in tre onde hanno guardato quello che non era mai stato radiografato, più il ricontrollo della macchina. I bloccanti sono tre sul sito di SDG, due nella memoria della macchina e due falle riservate. I gravi sono 63. Il controllo finale è verde: tre prove a sorpresa su tre reggono. Costo 656 $ su 950, il 69%, più l'ultima regia. Niente è scritto nei registri: aspettano il sì di Nicola. Resoconto: `consegne/audit/2026-12-04-radiografia-quattro-repo.md`.
```

### 2. `MyCity-Vault/90-Memoria-AI/LAVORO-APERTO.md`
Dove: la riga che comincia con `- **Radiografia delle quattro repo: in corso (aperto 2026-12-04 12:15).**` (sul mio ramo è la riga 257). Si sostituisce tutta con queste tre righe.

```markdown
- **Radiografia delle quattro repo: la parte B è chiusa, la parte A aspetta il suo controllo finale (aperto 2026-12-04 12:15, aggiornato 16:55).** Nicola l'ha chiesta il 4/12: mycity, ad-mycity, SDG e N8N, più la qualità del codice di mycity (solo analisi). La parte B ha trovato 506 difetti: 7 bloccanti, 63 gravi, 34 riservati. Il controllo finale è verde. Costo 656,01 $ su 950, più la regia quinta. Restano da Nicola: le sei carte di domande (in `consegne/radiografia/2026-12-04-quattro-repo/carte-da-accodare.md`, fuori dalla coda piena finché non si archiviano le 21 carte chiuse), il sì per scrivere il cantiere e il registro del sito, il via al controllo finale della parte A, e la scelta sui dettagli di otto falle e su un rimando a una falla riservata, rimasti nella storia dei rami. Resoconti: `consegne/audit/2026-12-04-radiografia-quattro-repo.md` e `consegne/audit/2026-12-04-qualita-codice-mycity.md`. Le 14 figlie e il controllore non si archiviano prima di quella scelta. PR NicolaeRotaru/ad-mycity#1204, mai unita da una sessione.
- **N8N: 58 difetti senza registro, dalla radiografia del 4/12 (aperto 2026-12-04 16:55).** N8N non ha un registro dei difetti: le voci stanno qui e nel referto `consegne/radiografia/2026-12-04-quattro-repo/referti/N01.json`, più le voci N8N di `G01.json`. Sono 59 prima dei doppioni (9 gravi, 50 minori), 58 dopo. Fra i gravi: ricaricare un flusso toglie l'avviso degli errori; «Approva tutti» approva anche un contenuto cambiato dopo l'anteprima; il caricatore su Drive sa mandare nel cestino i file dei clienti.
- **SDG: 24 difetti senza registro, dalla radiografia del 4/12 (aperto 2026-12-04 16:55).** SDG non ha un registro dei difetti: le voci stanno qui e nel referto `consegne/radiografia/2026-12-04-quattro-repo/referti/G01.json`. Sono 3 bloccanti, 2 gravi e 19 minori. I tre bloccanti diventano veri quando si accende l'email del modulo: mancano chi è l'azienda (partita IVA, nome legale, sede), un'email per scrivere all'agenzia e l'informativa privacy. Oggi il sito è solo su un indirizzo di prova, col modulo spento.
```

### 3. `MyCity-Vault/90-Memoria-AI/DECISIONI.md`
Dove: in fondo, dopo il blocco `## 2026-12-04 12:05 — Radiografia delle quattro repo: tutto il piano, tetto 1.150 $` e dopo eventuali blocchi dell'AD venuti dopo. Append, nessuna riga vecchia toccata.

```markdown
## 2026-12-04 16:55 — Radiografia delle quattro repo: chiusa la parte B col controllo finale verde (🟡, eseguito dalle regie B quarta e quinta)
- **Cosa:** 14 sessioni in tre onde, poi il controllore finale (`session_015BmpnXPZVmpskUwrreGPyE`, 20,79 $): 14 referti verdi, 3 prove a sorpresa su 3, lotti tutti fatti. 506 difetti: 7 bloccanti, 63 gravi, 34 riservati. Resoconto `consegne/audit/2026-12-04-radiografia-quattro-repo.md`.
- **Il guardiano dei fatti non è stato toccato:** usciva 1 per due frasi dei referti con le cifre del listino vecchio. Sono state riscritte le frasi (M03-056 nel titolo, Q02b-045 nel campo `come`), non il programma. Il difetto del guardiano che legge i referti come pagine vive resta aperto (M05-079).
- **Col controllore la parte B arriva al 70% del tetto:** 656,01 $ su 950, il 69%; la regia quinta la porta vicino o sopra i 665 $, la soglia del 70% che la regia dice all'AD. Nessun lotto nuovo è partito dopo la soglia. La riga «regie e controllore» vale 58,72 $ su 60 e con la quinta li supera: le regie sono state cinque e non due, per la regola dei 250 mila token, e la differenza la copre la riserva.
- **Le sei carte di domande restano fuori dalla coda:** `AZIONI-IN-ATTESA.md` era a 199.825 caratteri su 200.000, e con le carte cadevano due prove del cancello. Stanno in `consegne/radiografia/2026-12-04-quattro-repo/carte-da-accodare.md`, numeri dal 293 al 298. Entrano dopo l'archivio delle 21 carte chiuse, che chiede l'AD a Nicola.
- **Otto voci portate nella forma riservata o rese generiche:** il controllore ha fatto 24 segnalazioni, 5 certe e 19 dubbie. Le dubbie rimaste pubbliche sono regole di lavoro o difese interne, senza un attacco da fuori. Dopo il controllore è uscito dai file anche il numero della voce chiusa legata alla riservata di M04. I dettagli e quel rimando restano nella storia dei rami: riscriverla o cancellare un ramo lo decide Nicola. Le figlie e il controllore non si archiviano prima.
- **Colore:** 🟡, sola analisi, spesa sotto il tetto firmato. Registri non scritti: aspettano il sì di Nicola.
```

### 4. L'ESITO, da lanciare dalla radice del deposito

```bash
node cervello/chiusura-loop.mjs registra ad "Radiografia delle quattro repo, parte B (4/12)" "14 sessioni in 3 onde, controllo finale verde, 3 prove a sorpresa su 3; 506 difetti, 7 bloccanti e 63 gravi, 34 riservati" "tetto 950 dollari, due regie" "656,01 dollari più la regia quinta (69% del tetto); cinque regie per la regola dei 250 mila token; carte fuori dalla coda piena; otto dettagli di falle e un rimando rimasti nella storia dei rami" "#radiografia #quattro-repo #regia"
```

### 5. I numeri, con la fonte
- 506 difetti, 7 bloccanti, 63 gravi: §1 del resoconto, somma dei 14 referti.
- 34 riservati (17 macchina, 12 mycity, 5 N8N e SDG): contati sul campo `riservato` dei 14 referti, e uguali a `registri-a-vuoto.json`.
- 58 di N8N e 24 di SDG dopo i doppioni: `registri-a-vuoto.json`, chiave `dopo_il_controllo_finale.nuovi_dopo_i_doppioni`.
- 656,01 $ e 58,72 $: `misura.json`, chiave `totale`.
