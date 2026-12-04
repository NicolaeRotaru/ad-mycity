---
tipo: resoconto della radiografia
data: 2026-12-04 16:50
parte_b: consegne/radiografia/2026-12-04-quattro-repo
parte_a: consegne/radiografia/2026-12-04-funzione
autore: regista B quarta (session_015BmpnWWr2aG9MyNokif9mE)
chiuso_da: regista B quinta (session_015BmpnZKmrVqy22un4Grw9D)
stato: parte B chiusa col controllo finale verde, parte A in attesa
---
# La radiografia delle quattro repo del 4 dicembre

## In parole semplici
Questo foglio racconta la radiografia del 4 dicembre: serve a sapere cosa non va in tutto quello che MyCity ha scritto. Sono quattro cose: il sito mycity, le automazioni di N8N, il sito di SDG e la macchina dell'AD. Hanno lavorato 26 sessioni in tutto, a onde: 12 su 26 sul sito appena cambiato, le altre 14 su tutto il resto.

Hanno trovato 604 difetti in tutto: 506 difetti su N8N, SDG, macchina e codice del sito, più 98 difetti nelle modifiche recenti del sito. Sette sono bloccanti, cioè fermano qualcosa di importante. Un esempio vero: se un negozio scrive «1.234,50» nel rimborso di un reso, al cliente arriva 1,23 euro.

Nessuna sessione ha toccato il mondo vero. Hanno solo letto e provato su copie.

## Cosa cambia per te
Oggi non cambia niente: è una lista di lavoro, non una riparazione. I sette bloccanti stanno tutti fuori dal sito che vende. Tre sono sul sito di SDG, che oggi è online solo su un indirizzo di prova. Due sono nella memoria della macchina. Due sono falle riservate, di cui ti parla l'AD a voce.

Il conto della parte larga è di 656 dollari su 950 di tetto, il 69%, più l'ultima regia che chiude. Il sito è a circa 155 dollari su 200.

## Cosa devi fare
Quattro cose, quando vuoi. Primo, rispondere alle domande raccolte in sei carte, pronte per la coda delle azioni. Secondo, dire se i difetti nuovi entrano nei due registri. Terzo, dire se parte il controllo finale del sito, che è fermo ad aspettarti. Quarto, decidere se cancellare dalla storia dei rami otto dettagli di falle e un rimando a una falla riservata, scritti in chiaro: oggi nei file sono coperti, ma la storia li conserva. Te lo porta l'AD.

## Cosa non ho verificato
Il sito vero e il database vero: le sessioni hanno guardato copie. La parte del sito non ha ancora il suo controllo finale, quindi i suoi 98 difetti non sono ricontrollati.

---

## Dettagli tecnici

### 1. Chi ha guardato cosa
| Parte | Sessioni | Cosa | Difetti | Bloccanti | Gravi | Riservate | Costo |
|---|---|---|---|---|---|---|---|
| A, il sito | 12 in 2 onde | i 10 commit dopo il 2-3/12 (116 file) e 24 voci aperte | 98 | 0 | 3 | 4 | circa 155 $ su 200 |
| B, mycity (Q01-Q04, più G01) | 6 | qualità del codice, «da vero senior» | 179 | 0 | 11 | 12 | 247,62 $ |
| B, N8N (N01, più G01) | 1 | i flussi e il loro codice | 59 | 0 | 9 | 5 (con SDG) | 66,40 $ |
| B, SDG (G01) | 1 | il sito di SDG, i fatti e i segreti nelle quattro repo | 24 | 3 | 2 | (con N8N) | 30,91 $ |
| B, la macchina (M01-M05, più G01) | 6 | ricontrollo di 374 voci aperte, programmi, Pannello, senior, memoria | 244 | 4 | 41 | 17 | 252,36 $ |

Le colonne di B sommano 506 difetti: 7 bloccanti, 63 gravi, 141 medi, 295 minori. Le semplificazioni di B sono 555: 422 su mycity, 53 su N8N, 10 su SDG, 70 sulla macchina. Il piano da senior su mycity è in `consegne/audit/2026-12-04-qualita-codice-mycity.md`.

### 2. I sette bloccanti
- **SDG, G01-001:** il sito non dice chi è l'azienda: mancano partita IVA, nome legale e sede.
- **SDG, G01-002:** con i dati di oggi il sito non ha nessuna email per scrivere all'agenzia.
- **SDG, G01-003:** manca l'informativa privacy, e il modulo chiede nome, telefono ed email.
  I tre di SDG diventano veri quando si accende l'email del modulo (condizione della card #269). Oggi il sito è solo su un indirizzo di prova, col modulo spento.
- **Macchina, M03-001:** il comando che chiude i difetti riparati svuota tutto il registro se il file ha una riga rotta.
- **Macchina, M03-002:** il resoconto delle previsioni cancella tutte le previsioni se il loro file ha una riga rotta.
- **G01-042, riservata:** la porta l'AD a Nicola. Nessuna sessione l'ha toccata.
- **M04-004, riservata:** una voce chiusa del cantiere che è ancora vera. Va fra le riaperture e in `da-riservare`.

### 3. I gravi, per repo
**mycity (11).** Q01-098 il ritiro in negozio con la via vuota non si può ordinare · Q01-105 l'eco di Stripe di un rimborso pieno cancella il segno «bonifico stornato» · Q03b-001 il rimborso «1.234,50» diventa 1,23 euro · G01-029 «Contatta il negozio» apre la chat del sito e non WhatsApp · Q04-050, Q04-051, Q04-062, Q04-070, Q04-071 cinque prove che non possono diventare rosse (abbonamento regalato dal browser, venduti di un rivale, riquadro d'acquisto nascosto, contestazione sul carrello di due negozi, bonifici del lunedì) · Q04-015 e Q04-032 riservate.

**N8N (9).** N01-002 ricaricare un flusso toglie l'avviso degli errori · N01-003 e G01-025 la bozza degli abbonamenti dice «solo canone» e tace il 10% sul venduto · N01-004 l'avviso «il sito è giù» si perde se Telegram non risponde · N01-022 «Approva tutti» approva anche un contenuto cambiato dopo l'anteprima · N01-024 il caricatore su Drive sa mandare nel cestino i file dei clienti · N01-025 riaprire un cliente rimette approvati i post scaduti · N01-026 un messaggio rifiutato da Telegram si perde senza traccia · G01-026 i prompt dell'analisi danno all'IA la regola vecchia sulla percentuale.

**SDG (2).** G01-004 il 10% sulle vendite tramite MyCity non è scritto da nessuna parte · G01-012 il testo resta invisibile finché non parte JavaScript.

**Macchina (41).** I più pesanti: M02-005 un lavoro fallito si ritenta per sempre ogni due minuti · M03-044 e M05-044 i controlli che lanciava il server spento non li lancia più nessuno (45 guardiani) · M03-003, M03-017, M03-096, M03-097, M03-098 cinque freni che danno verde quando non riescono a leggere · M04-001 «svuota» cancella anche i lavori in corso · M04-002 sette schede dicono «zero ordini» quando il database non risponde · M05-017 e M05-047 senior e kit lavorano su un modello di ricavo che non esiste più · M05-045 il giro dice all'AD di unire da sola · M05-050 il senior che mette online i negozi può fare un ordine vero con soldi veri · M05-081 far girare le prove riscrive sette file della memoria vera · G01-032 e G01-033 il registro dei fatti si contraddice sugli abbonamenti già venduti e sul costo di stare su MyCity. Gli altri, con le prove, nei referti `M01`-`M05`.

### 4. Il ricontrollo delle voci aperte della macchina
M01 (gravi) e M01b (minori e medi) hanno ricontrollato 374 voci aperte del cantiere: 36 non sono più vere, 54 sono cambiate, 273 sono ancora vere, 11 non si possono verificare da qui. Sedici delle voci ancora aperte sono falle: vanno rese riservate nel registro. Le regressioni sono 9 nel cantiere (voci chiuse di nuovo vere) e 3 nel registro del sito. AR-351 ha la prova automatica verde ma il difetto c'è: auto-fix la chiuderebbe a torto. AR-335 e AR-747 sono peggiorati.

### 5. Le falle: solo contate
Parte B: 34 difetti riservati (17 della macchina, 12 di mycity, 5 di N8N e SDG) e 16 falle fra le voci ricontrollate. Parte A: 4. I dettagli stanno solo nelle chat delle sessioni che le hanno trovate; nei rami pubblici c'è solo la forma riservata. Il dato personale nella storia pubblica (G01-042) è dell'AD.

### 6. Il controllo finale della parte B
Verde, il 4/12 alle 16:33, sulla sessione nuova del ramo `claude/busy-cray-zr9sr5-quattro-cf`. Il file è `consegne/radiografia/2026-12-04-quattro-repo/controllo-finale.json`.
- **I referti:** 14 su 14 verdi con `valida.mjs --finale`; ogni ramo tocca solo il suo referto; `coerenza-fatti` esce 0.
- **Le prove a sorpresa:** 3 su 3 reggono, rifatte da capo. Q04-051: tolto il confine del negozio, le prove del sito restano verdi; una prova nuova con l'ordine di un rivale diventa rossa. M05-082: tolta la riga sorvegliata, le sei prove citate restano verdi. G01-033: il registro dei fatti ha ancora le cifre vecchie su quattro righe.
- **I lotti:** tutti «fatti» in tutti e 14 i referti, nessuno «non fatto», nessuno mancante.
- **La riservatezza:** due lettori nuovi hanno fatto 24 segnalazioni, 5 certe e 19 dubbie. Otto voci sono state sistemate: M02-007, M04-005, Q04-021, Q04-034, M02-018, Q02b-148 e N01-009 passano nella forma riservata, N01-098 ha il testo reso generico. Anche la dimensione di Q04-015, Q04-022 e Q04-032 è ora generica. Le altre dubbie restano pubbliche: sono regole di lavoro o difese interne, senza un attacco da fuori. Chiavi vere e dati personali veri: nessuno. I dettagli delle otto voci restano nella storia dei rami: lo decide Nicola.
- **I doppioni di B:** 31, di cui 6 uguali e 25 simili. Sono decisi uno per uno in `registri-a-vuoto.json`.
- **La gravità vuota:** 79 voci del cantiere hanno la gravità sotto un altro nome, e `lotti.py` le ha lette vuote. Fra queste, 11 voci gravi aperte sono finite in M01b senza il secondo controllo che un grave chiede.
- **Il ricontrollo:** la voce chiusa della riservata di M04 è da riaprire. Le 4 regressioni di M05 sono confermate (AR-349, AR-847, AR-115, AR-446), e M05-002 è un doppione di AR-895. AR-351 è confermato: la prova passa ma il difetto c'è. AR-335 e AR-747 sono peggiorati. I due bloccanti di M03 reggono, rifatti su una copia.
- **Q02b:** le «nove domande» della sua chat sono le nove domande della scheda date agli aiutanti, non domande per Nicola. La scelta vera è una sola, nella sezione 8.
- **Il costo:** 20,79 $.

### 7. I registri, a vuoto
Niente è scritto: il prospetto è in `consegne/radiografia/2026-12-04-quattro-repo/registri-a-vuoto.json`.
- **Cantiere della macchina:** 36 chiusure, 54 schede da aggiornare, 9 riaperture, 244 voci nuove (4 bloccanti, 41 gravi, 141 medi, 58 minori; 17 riservate) da AR-1198; 16 voci da rendere riservate. Poi `node cervello/cantiere-integrita.mjs`.
- **Registro del sito:** 179 voci nuove (11 gravi, 168 minori; 12 riservate) e 3 riaperture. 69 voci toccano lo stesso file di una voce aperta: vanno confrontate prima di scrivere. Si scrivono dopo `applica` della parte A, con `node cervello/radiografia-marketplace-digest.mjs` una volta sola.
- **N8N e SDG** non hanno un registro: 59 e 24 voci restano qui e in `LAVORO-APERTO.md`.
- **Dopo i doppioni** decisi dal controllore restano 239 voci nuove per il cantiere, 178 per il registro del sito, 58 di N8N e 24 di SDG. Anche la voce chiusa della riservata di M04 va fra le riaperture, in forma riservata.

### 8. Le domande per Nicola
Le 35 domande dei referti, più la scelta di Q02b, sono raccolte in sei carte, dalla #297 alla #302, in `consegne/radiografia/2026-12-04-quattro-repo/carte-da-accodare.md`. Sono entrate nella coda il 4/12 alle 17:35. Non sono ancora in `AZIONI-IN-ATTESA.md`: la coda è a 199.825 caratteri su 200.000 leggibili, e con le sei carte il cancello del lotto cadeva su due prove. Entrano dopo l'archivio delle 21 carte chiuse (M05-002, doppione di AR-895), che vuole la tua firma:
- **#297 SDG, chi fattura e cosa promette il sito** (G01: partita IVA e chi vende, IVA sul Base, le righe delle fasce; N01: il testo della vetrina nelle bozze degli abbonamenti).
- **#298 le regole vecchie dei soldi e del calendario** (M03: la linea di ricavo vecchia nel registro; M05: gli euro della consegna veloce, il server spento ancora pagato, la data del lancio, il paletto dell'app in CLAUDE.md, la regola della riaccensione; Q03: il canone vecchio nel codice, il 10% sui clienti già del negozio, il WhatsApp dei fattorini dalle 7 alle 23; G01: il tasto «Contatta il negozio»).
- **#299 la macchina** (M02, M03 e N01: la guardia su SendMessage; M05: le unioni della sola memoria; M01: il metro di «come sto?», i 3.032 commit nei rami del server, le regole del ramo main, la lettura del database per AR-801; M01b: i proprietari di AR-351; M03: l'inventario «chi girava dove»).
- **#300 i lavori del sito da firmare** (Q01: le migrazioni applicate, lo sconto del ritiro, due funzioni del database; Q04: la base unica delle prime 71 migrazioni, Storybook, i documenti e i mockup da archiviare, il listino dell'agenzia in una casa sola, i nomi delle migrazioni; Q03b: la lingua; Q02b: una scelta sola, cioè riaccendere la carta solo dopo aver sistemato il suo percorso, voce già aperta nel registro del sito).
- **#301 N8N** (quali flussi sono accesi; il foglio Clienti condiviso col link).
- **#302 i registri** (il sì per scrivere cantiere e registro del sito, e le voci da rendere riservate).

### 9. Il conto
| | Speso | Budget |
|---|---|---|
| Onda B1 (Q01, N01, G01, M01, M02) | 239,80 $ | 265 $ |
| Onda B2 (Q02, Q02b, Q03, M01b, M03) | 188,90 $ | 265 $ |
| Onda B3 (Q03b, Q04, M04, M05) | 168,59 $ | 195 $ |
| Cinque regie B e controllore finale | 58,72 $, più la regia quinta | 60 $ |
| **Parte B** | **656,01 $, più la regia quinta** | **950 $** |
| Parte A (in corso) | circa 155 $ | 200 $ |

Le sessioni di B costano 1,18 $ a difetto e 0,42 $ a voce, contando difetti, semplificazioni e ricontrolli. La riga «regia e controllore» vale 58,72 $: 37,93 $ per le prime quattro regie e 20,79 $ per il controllore. Con la regia quinta supera i suoi 60 $: le regie sono state cinque e non due, per la regola dei 250 mila token. Il costo della quinta non si legge ancora da qui: lo rilegge l'AD a sessione chiusa. Il resto è stato coperto dalla riserva di 165 $. I conti per sessione, per lotto e per difetto sono in `misura.json` della cartella.

### 10. Cosa resta aperto
- Il controllo finale della parte A, col tuo sì; poi `applica` della parte A e i registri.
- La richiesta di unione (#1204) è sul ramo dell'AD: l'AD ci porta la cartella e i resoconti copiando i file, non la storia dei commit. Mai unita da qui.
- I dettagli delle otto voci sistemate, e il rimando alla voce chiusa della riservata di M04, restano nella storia dei rami delle figlie e di questo ramo: riscrivere o cancellare un ramo lo decide Nicola.
- Le 14 figlie e il controllore non si archiviano: le falle stanno nelle loro chat, e l'AD decide dopo la scelta di Nicola sulla storia dei rami.
- Da sistemare prima della prossima radiografia: in `lotti.py` la gravità vuota (17 voci con «None»), e il guardiano dei fatti che legge i referti come pagine vive (M05-079).
