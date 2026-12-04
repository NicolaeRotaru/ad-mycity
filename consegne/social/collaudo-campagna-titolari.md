---
tipo: collaudo
data: 2026-12-04 02:04
da: 2026-12-07
a: 2027-01-31
marchi: [mycity]
esito: corretto
note: Ricontrollo 5 del 4/12 alle 02:04, stretto su U1 e U2, che reggono in dodici casi provati. Aperti 2 minori nati qui, uno urgente. Prima osservazione: l'ora dei file inganna il controllo, con l'orologio avanti o due rimontaggi insieme. Seconda: le voci delle riserve sono cercate fuori da voci-riserve, oggi senza effetto. Terza: uno spazio in più nel testo blocca, ed è prudente.
---

# Collaudo della campagna «Piacenza resta accesa», versione per i titolari

> **In due righe.** Le due correzioni reggono: un pezzo non disegnato davvero e una voce vecchia fermano il rimontaggio.
> Ho trovato due minori nuovi, nati da queste correzioni. Nessuno cambia un testo pubblico.

## In parole semplici
Questo giro guarda solo due reti di sicurezza del programma che rimonta i video. La prima controlla che ogni pezzo sia stato disegnato adesso, la seconda che le voci dicano i testi del calendario.
Ho provato a romperle in una copia della cartella, con un finto montatore che fa come quello vero: crea la cartella prima, e se un pezzo fallisce va avanti senza errore.
Su dodici casi, le reti fanno il loro lavoro in nove. Un pezzo fallito, saltato o rimasto da un giro vecchio ferma il programma. Lo stesso fa una voce mancante o vecchia.
Due casi le ingannano: un orologio sbagliato e due rimontaggi lanciati insieme. Sono rari, e li lascio come osservazioni. Il dodicesimo caso è il secondo minore qui sotto.

Le correzioni però hanno aperto due minori. Il primo tocca il montaggio di questi giorni.
Esempio: prima del 7 dicembre si monta tutto, e una storia qualsiasi del 20 gennaio non si disegna. Il programma si ferma, ma prima di aver messo da parte i sette pezzi col nome di Pane Quotidiano.
Così quei sette pezzi restano nel pacchetto, anche se lui non ha ancora detto sì. Ogni pezzo porta scritta la nota «dipende dalle vetrine», e questo limita il rischio.
Il secondo: se un reel avrà una scena senza voce, il controllo delle voci lo rifiuterà per sempre. Rifare la voce non serve, perché lo strumento risponde che è già fatta. Oggi nessun reel ha una scena muta.

## Cosa cambia per te
Le correzioni chieste funzionano. Il primo minore va chiuso presto.
Si chiude spostando due blocchi del programma: prima si mettono da parte i pezzi col nome, poi si controlla.

## Cosa devi fare
- Far chiudere il primo minore prima del montaggio di prima del 7 dicembre.
- Far chiudere il secondo quando c'è tempo: oggi non scatta.
- Restano tue le decisioni del giro prima: la regola del silenzio e il messaggio a Pane Quotidiano prima di mercoledì.

## Cosa non ho verificato
- **Il montatore vero.** Ho usato un finto che lo imita: filtri, cartella creata prima, errore senza uscita. Non ho disegnato video veri.
- **Lo strumento delle voci del metodo nuovo**, quello col motore di voce Qwen3. Non c'è in questo deposito, quindi non so come scrive le scene mute.
- **Un disco con orologio grossolano.** Ho provato su un disco che segna i nanosecondi. Su uno che segna i secondi interi i casi limite possono cambiare.

## Ricontrollo 5
**Cosa regge.**
- Un pezzo che fallisce, anche con la cartella vecchia già lì, ferma il programma con «non montati adesso». Lo stesso fa un pezzo saltato e una riserva che fallisce.
- Una voce che manca o che dice un testo vecchio ferma il programma prima di montare. Nel ramo del no, senza voci rifatte, si ferma sui reel del 7 e del 28 gennaio. Con le voci rifatte passa, e il 28 gennaio dice «La via aspetta la prima vetrina».
- La regola del silenzio, la card e la nota del 7 gennaio ora dicono di rifare intere le voci del 7 e del 28 gennaio. La nota non nomina più Pane Quotidiano.

**I due minori.**
- Nel montaggio intero, il controllo dei pezzi freschi viene prima dello spostamento dei pezzi col nome. Se un pezzo qualsiasi fallisce, il programma si ferma, e i sette pezzi restano nel pacchetto.
- Gli strumenti delle voci scrivono una scena muta come testo vuoto, il controllo la aspetta come «niente». Un reel con una scena muta verrebbe rifiutato anche dopo aver rifatto la voce.

**Tre osservazioni, non difetti.**
- Un file vecchio con l'ora nel futuro, o un altro rimontaggio lanciato insieme, fanno passare un pezzo fallito.
- Una riserva con la voce sua sarebbe confrontata con la voce sbagliata. Oggi però le riserve sono post senza voce.
- Una voce diversa per un solo spazio ferma il programma. È prudente: rifacendo la voce si sblocca.

---

## Dettagli tecnici

### R5. Ricontrollo 5 del 2026-12-04 02:04

Commit ricontrollato: `2bcc02738` («Campagna per i negozianti: il rimontaggio controlla anche le voci e i pezzi montati davvero»), sul ramo `claude/nice-franklin-51b1jr`, confrontato con `f0a6e8746`. Stretto su U1 e U2.

#### R5.1 Come ho ricontrollato
- **Scenari rifatti** coi generatori di adesso (è cambiata la nota del 7/1): n1 ridà i 4 file del deposito identici (`cmp`); n0 e n2 per i rami del no e delle due vetrine. Controllo automatico di gennaio sul deposito: uscita 0.
- **Copia dell'albero** con le `durate.json` vere dei reel `mc-*` e un `rendi.mjs` finto che fa come il vero: filtri `--id`, `--da`, `--a`, `--formati` (predefiniti `reel,storia,carosello,post`); cartella creata prima; `testi.md` scritto per ultimo; su un errore «✗ id» e uscita 0. `FALLISCI=<id,…>` fa fallire, `SALTA=<id>` salta. Il calendario SDG è `[]`.
- **Filtri del montatore vero:** tutti i pezzi dei 4 file hanno un formato fra i predefiniti e un giorno dentro `--da`/`--a` del loro montaggio. Il controllo `freschi` del giro completo non dà quindi falsi allarmi per un pezzo filtrato.
- **Strumenti delle voci:** `genera-voce-kokoro.py:39` e `genera-voce.mjs:44` scrivono `testi` con `s.voce || ''`. `vast-genera.mjs`, citato in CAMPAGNA.md:221, non è nel deposito.
- **Scene mute oggi:** nessun reel con voce ha una scena muta, né nel deposito né negli scenari n0, n1, n2, n7, n8. Le riserve sono 6 post senza scene, e `voci-riserve/` è vuota.

| Caso | Situazione | Risultato |
|---|---|---|
| 1 | oggi, non confermato, montaggio intero | uscita 0; 7 pezzi da parte |
| 2 | oggi, non confermato, fallisce `mc-2027-01-20-storia-2` | uscita 1 «non montati adesso: mc-2027-01-20-storia-2»; **0 pezzi da parte**, i 7 restano in `output/mycity` (V1) |
| 3 | `voci/mc-2027-01-15-feed` assente | uscita 1 «le voci non dicono i testi del calendario (mc-2027-01-15-feed)» |
| 4 | la voce della scena 1 del 15/1 con uno spazio in più nel calendario | uscita 1, come sopra (osservazione) |
| 5 | il 15/1 con la scena 6 a `voce: null` e `durate.json` scritto come dagli strumenti (`''`) | uscita 1, falso allarme; `genera-voce-kokoro.py` direbbe «voce già fatta con questi testi» (V2) |
| 6 | no: vetrine a 0, calendari rifatti, voci non rifatte, `--solo-via` | uscita 1 «(mc-2027-01-07-feed, mc-2027-01-28-feed)» prima di montare |
| 7 | no, voci rifatte, `--solo-via` | uscita 0; 7 rimontati; il 28/1 dice «La via aspetta la prima vetrina.» |
| 8 | due vetrine, voci rifatte, il 28/1 fallisce con la cartella vecchia presente | uscita 1 «non montati adesso: mc-2027-01-28-feed» |
| 9 | due vetrine, il montatore salta il 28/1 | uscita 1, come sopra |
| 10 | due vetrine, fallisce la riserva `mc-2027-01-20-feed` | uscita 1 «non montati adesso: mc-2027-01-20-feed» |
| 11 | come 8, ma il `testi.md` vecchio del 28/1 ha l'ora fra due ore | uscita 0 e «rimontati: 7» (osservazione) |
| 12 | due run insieme: il secondo fallisce sul 28/1, il primo lo scrive dopo l'inizio del secondo | il secondo esce con 0 (osservazione) |

#### R5.2 Lo stato di U1 e U2
| Voce | Stato | Prova |
|---|---|---|
| U1 il controllo «non montati» si fidava della cartella | chiuso | `INIZIO` e `freschi()` (righe 21-28), chiamata dopo il giro completo (riga 86), dopo `--solo-via` (riga 78) e dopo ogni file di riserve (riga 120). Casi 2, 8, 9, 10: uscita 1. Lo spostamento dei pezzi viene però dopo il controllo: V1. |
| U2 la regola del silenzio non rifaceva le voci | chiuso | Il confronto delle voci (righe 53-63) ferma prima di montare: casi 3 e 6. Il passo delle voci è in `se_non_risponde`, in `come_si_usa`, nella card #294 e nella nota del 7/1. Il confronto sbaglia sulle scene mute: V2. |

#### R5.3 Difetti (2, tutti minori)
| N | Voce | Gravità | Prova | Correzione proposta |
|---|---|---|---|---|
| V1 | `rimonta-tutto.sh`: `freschi` del giro completo (righe 85-86) prima dello spostamento dei pezzi che dipendono dalle vetrine (righe 87-99) | minore | Caso 2: con `confermato: false` un solo pezzo fallito fa uscire con 1 prima delle righe 87-99. I 7 pezzi col nome di Pane Quotidiano restano in `output/mycity`, nessuno in `in-attesa-vetrine`. Prima di U1 lo spostamento avveniva comunque. Se poi si rifà a mano solo il pezzo fallito (`node rendi.mjs --id …`), il pacchetto resta coi 7 pezzi non confermati. Limita il rischio la sezione «Da confermare prima di pubblicare» di `testi.md`, che apre con la nota DIPENDE. | Nel ramo `CONF != 1`: calcolare le mancanze, spostare comunque i 7 pezzi, poi uscire con 1 se mancava qualcosa. Il controllo deve cercare i 7 in `output/in-attesa-vetrine/mycity`. Riprova: il caso 2 deve uscire con 1 e lasciare 7 pezzi da parte. |
| V2 | `rimonta-tutto.sh:57`, `testi = [x.get('voce') for x in v.get('scene', [])]` | minore, oggi non scatta | Gli strumenti scrivono una scena muta come `''`, il controllo la legge `None`, e la lista non è mai uguale. Caso 5: uscita 1 anche con la voce appena rifatta. `genera-voce-kokoro.py:40`, coi testi uguali, risponde «voce già fatta con questi testi» e non la rifà, quindi il messaggio «rifai intere quelle voci» non si può soddisfare. Le scene mute sono un formato previsto: `controlla-calendario.mjs` chiede per ogni scena «voce o null». | `testi = [x.get('voce') or '' for x in v.get('scene', [])]`, come gli strumenti. Riprova: il caso 5 deve passare, e il caso 6 deve fermarsi ancora. |

#### R5.4 Osservazioni, non difetti
- `freschi` usa l'ora del file (`-nt`). Caso 11: un `testi.md` vecchio con l'ora nel futuro passa, per esempio se l'uscita è copiata conservando le date da una macchina con l'orologio avanti. Caso 12: con due rimontaggi insieme, il secondo prende per suo il pezzo scritto dal primo. Nel caso 12 il contenuto era giusto.
- Il confronto delle voci legge sempre `voci/<id>/durate.json`, anche per le riserve. Una riserva con voce sua starebbe in `voci-riserve/<id>`, che lo script scambia solo al montaggio (righe 112-116), e verrebbe confrontata con la voce del pezzo del calendario con lo stesso id. Oggi le riserve sono post senza voce.
- Caso 4: una voce diversa per un solo spazio ferma il rimontaggio. Il confronto è più severo di `controlla-premium.mjs:103`, che normalizza. Rifare la voce sblocca, perché `genera-voce-kokoro.py` vede il testo diverso e la rifà.

### 0000. Quarto ricontrollo del 2026-12-04 01:53

Commit ricontrollato: `f0a6e8746` («Campagna per i negozianti: il rimontaggio della via si ferma se qualcosa non torna»), confrontato con `a184b4ca2`.

#### 0000.0 In parole semplici, com'era alle 01:53
**Cosa è chiuso.**
- A zero vetrine il reel del 28 gennaio tiene l'elenco dei nomi, vuoto. I sette pezzi sono scritti anche a mano nei due programmi, e il rimontaggio li sceglie dalla nota.
- Il rimontaggio riprende anche i pezzi già messi da parte, e si ferma se un pezzo non c'è del tutto.
- Con le vetrine confermate, prima di montare controlla che ogni calendario dica le vetrine del file. Vale sia per la via sia per il montaggio intero.
- Quel controllo non dà falsi allarmi: tace in tutti e sei i casi, anche con sette e otto vetrine.
- Il «mercoledì della via» rimanda alla procedura scritta nel file delle vetrine.
- Le note dei pezzi e il piano della pubblicità parlano del file delle vetrine e della voce rifatta intera.
- La regola del silenzio è scritta come proposta in tre posti, con la stessa ora.
- La voce del 15 gennaio dice «accetti l'ordine dal sito». La nota «dipende dalle vetrine» non nomina più Pane Quotidiano.

**I tre minori.**
- Il controllo dei pezzi non montati guarda solo se la cartella c'è. Il montatore vero la crea prima di disegnare, e se il disegno fallisce va avanti senza errore. Nella copia un reel fallito ha lasciato la cartella vuota, e il programma ha scritto «rimontati: 7».
- È lo stesso minore quando la cartella c'era già da un montaggio di prima: il controllo passa. Il documento della campagna invece promette che il rimontaggio si ferma.
- La regola del silenzio dice: vetrine a zero, calendari rifatti, rimontaggio. Manca «rifai le voci del 7 e del 28 gennaio». Senza quel passo, il reel del 28 direbbe a voce «la prima vetrina è accesa» con la via buia.
- Con sette vetrine o più, tre reel di gennaio vanno in rosso al controllo automatico, che nelle scene accetta al massimo sei vetrine. Il disegno invece ne mostra sei e scrive quante sono in più sull'ultima tenda. Era così anche prima di questo giro.

**Due osservazioni, non difetti.**
- La nota del reel del 7 gennaio dice ancora «se Pane Quotidiano non dice sì», anche quando il primo negozio è un altro. È solo interna.
- Il controllo Premium si accorge delle voci vecchie, ma la campagna non lo usa dopo il rimontaggio. Oggi è rosso perché i video non sono ancora montati.

#### 0000.1 Come ho ricontrollato
- **Generatori rifatti girare** su copie con l'uscita in una cartella a parte e `VETRINE=<file di prova>`. Sei scenari: n1 (il deposito), n0 (`accese 0`), bp (`['Bottega Prova']`), n2, n7 (7 vetrine, 7 nomi), n8 (`accese 8` con 6 nomi). n1 ridà i 4 file del deposito identici (`cmp`).
- **Nota DIPENDE:** in ogni scenario sta sugli stessi 7 pezzi (`DIPENDE_ID` più i pezzi con `nomi`), mai due volte nello stesso pezzo. Nessun pezzo cambia rispetto a n1 senza la nota. Post della via e riserve: 3 e 3, tranne n0 (0 e 0).
- **Controllo delle vetrine** (`rimonta-tutto.sh:27-41`), rifatto con la stessa logica su ogni scenario col suo `vetrine.json`: nessun falso allarme nei 6 scenari, compresi n7 e n8. `VIA` usa `NOMI[:N]`, come `attesi` nello script. La scena «Il 7 dicembre questa via era buia» del 28/1 a `N` ≥ 2 ha `via: {'accese': 0}` senza `nomi`, quindi non viene confrontata.
- **Pane Quotidiano:** 0 volte nei testi pubblici di n0 e di bp. In tutto il file 1 volta, nella nota del 7/1.
- **Controllo automatico**, uscita letta direttamente: 0 sui 4 file del deposito e su n0, bp, n2. Con n7 e n8 gennaio esce con 1 (3 errori, U3); dicembre, post della via e riserve sono verdi.
- **`rimonta-tutto.sh` provato** in una copia dell'albero, con un `rendi.mjs` finto che fa come il vero: crea la cartella prima di disegnare, scrive `testi.md` per ultimo, e su un errore stampa «✗ id» ed esce con 0. Con `SALTA=<id>` salta un pezzo, con `FALLISCI=<id>` lo fa fallire. Il calendario SDG è sostituito da `[]`. Undici casi:

| Caso | Situazione | Risultato |
|---|---|---|
| A | oggi, non confermato, montaggio intero | uscita 0; 7 pezzi da parte; 141 in `output/mycity`; 0 riserve |
| B | `--solo-via` non confermato | uscita 1 |
| C | montaggio intero ripetuto | il montaggio vecchio diventa `mc-2026-12-10-storia-4-20261204-014700` |
| D | sì, albero pulito: confermato, `--solo-via` | uscita 0; «pezzi della via rimontati: 7»; 148 in `output/mycity`; 6 riserve |
| D2 | poi montaggio intero confermato | uscita 0; 148 |
| E | no: vetrine a 0, calendari rifatti, `--solo-via` | uscita 0; 7 rimontati; il 28/1 dice «La via aspetta la prima vetrina.»; 0 riserve («nessuna riserva in …») |
| F | vetrine a 0 confermate, calendari **non** rifatti, `--solo-via` | uscita 1 prima di montare: «i calendari non dicono le vetrine di vetrine.json (13 pezzi): rilancia i due generatori» |
| F2 | stesso caso, montaggio intero | uscita 1 prima di montare |
| G | due vetrine, calendari rifatti, `--solo-via` | uscita 0; 7 rimontati; il 28/1 dice «Il 7 dicembre questa via era buia.»; 6 riserve |
| H1 | montatore che salta il 28/1, dopo E e G | uscita 0, «rimontati: 7»: la cartella del 28/1 c'era già (U1) |
| H2 | ramo del no su albero pulito, montatore che fallisce sul 28/1 | uscita 0, «✗ mc-2027-01-28-feed» e poi «rimontati: 7»; la cartella del 28/1 è vuota (U1) |

- **Testi pubblici:** 753 righe come al terzo ricontrollo, ne cambia 1, la voce della scena 4 del 15/1.
- **Storie e voci:** nessuna storia oltre 15 parole, nessuna doppia. Nei 10 reel con voce `durate.json` torna coi testi, e nessuna voce supera la sua scena. Del 15/1 sono cambiati solo `3.mp3` e `durate.json`: Kokoro, voce `if_sara` come le altre cinque frasi, 3,34 s su una scena di 3,5 s.
- **Controllo Premium** (`controlla-premium.mjs`) su gennaio: con n0 dà 2 righe «rifai la voce» (7/1 scena 3, 28/1 scena 1), con n1 nessuna. È rosso in tutti e due i casi perché i pezzi non sono montati: 169 righe con n1, come «manca storia.mp4».
- **Documenti:** letti i diff di CAMPAGNA.md, PIANO-PUBBLICITA.md, della card #294 e di `vetrine.json`. `si-capisce` è verde su CAMPAGNA.md. Nei file della campagna non resta nessun «nel generatore».

#### 0000.2 Lo stato dei difetti e delle osservazioni del terzo ricontrollo
| Voce | Stato | Prova |
|---|---|---|
| T1 il 28/1 perso a zero vetrine | chiuso | `DIPENDE_ID` (1 id a dicembre, 6 a gennaio) con `assert`. Il 28/1 a `N = 0` ha `via=dict(VIA)`, cioè `{'accese': 0, 'nomi': []}`. La scelta viene dalla nota (`rimonta-tutto.sh:38`). Caso E: 7 rimontati. La rete finale «non montati» è più debole di come è descritta: U1. |
| T2 calendari non rifatti | chiuso | `rimonta-tutto.sh:27-41`. Casi F e F2: uscita 1 prima di montare. Nessun falso allarme nei 6 scenari. |
| T3 mercoledì della via | chiuso | CAMPAGNA.md rimanda a `vetrine.json` e a `--solo-via`. La frase «si ferma con errore … se un pezzo non si monta» promette più di quanto fa: U1. |
| T4 note vecchie | chiuso | Le note di `mc-2026-12-10-storia-4` e `mc-2027-01-07-feed` puntano a `vetrine.json` e alla voce intera. PIANO-PUBBLICITA.md:75 dice «`accese` ≥ 2 in `vetrine.json`». |
| T5 nessuna regola per il silenzio | chiuso come proposta | `se_non_risponde` in `vetrine.json`, CAMPAGNA.md:35, card #294: stessa ora, 9/12 alle 20:00. La decide Nicola. L'elenco dei passi in `vetrine.json` non ha le voci: U2. |
| Osservazione voce del 15/1 | chiusa | Voce della scena 4 rifatta, `durate.json` torna. |
| Osservazione nota DIPENDE | chiusa | Dice «dopo la risposta del negozio della prima vetrina». Resta la nota del 7/1, in 0000.4. |

#### 0000.3 Difetti (3, tutti minori)
| N | Voce | Gravità | Prova | Correzione proposta |
|---|---|---|---|---|
| U1 | `rimonta-tutto.sh:56-60`, il controllo «non montati»; CAMPAGNA.md, «Il mercoledì della via» | minore | `rendi.mjs` crea la cartella prima di disegnare (riga 151). Su un errore scrive «✗ id» e passa al pezzo dopo (riga 203), ed esce con 0. `testi.md` si scrive per ultimo (riga 192). Caso H2: uscita 0 e «rimontati: 7», con la cartella del 28/1 vuota. Caso H1: la cartella c'era da un montaggio di prima, uscita 0 anche se il 28/1 non è stato rimontato. Il controllo l'avevo proposto io al terzo ricontrollo, ed era troppo debole. | All'inizio di `--solo-via` un segnaposto (`INIZIO=$(mktemp)`). Poi il controllo chiede `output/mycity/$giorno/$id/testi.md` più nuovo del segnaposto (`-nt`). In alternativa, `rendi.mjs` mette `process.exitCode = 1` nel `catch` della riga 203: è uno strumento condiviso, e lo decide chi lo tiene. Riprova: H1 e H2 devono uscire con 1. |
| U2 | `vetrine.json`, campo `se_non_risponde`; la riga del silenzio nella card #294; `mc-2027-01-07-feed`, `mc-2027-01-28-feed` | minore | `se_non_risponde` dice: «Si mette accese 0 e confermato true, si rilanciano i generatori e si lancia rimonta-tutto.sh --solo-via». Le voci non ci sono. A `N = 0` cambiano la voce della scena 3 del 7/1 («è» diventa «sarà») e le scene 1-2 del 28/1. `rimonta-tutto.sh` non confronta voci e testi, e `rendi.mjs` monta l'audio di `voci/<id>` com'è. `controlla-premium.mjs:103` se ne accorge (su n0, 2 righe «rifai la voce»), ma non è nella procedura della campagna. | In `se_non_risponde` e nella card, il passo «rifai intere le voci dei reel cambiati (7/1 e 28/1), con lo stesso strumento del resto». In più, in `rimonta-tutto.sh`, prima di montare: per ogni reel da montare, `testi` di `voci/<id>/durate.json` uguale alle `voce` delle scene, come `controlla-premium.mjs:103`, altrimenti uscita 1. Riprova: il caso E senza voci rifatte deve fermarsi. |
| U3 | `controlla-calendario.mjs:65`; i reel `mc-2027-01-06-feed`, `mc-2027-01-07-feed`, `mc-2027-01-28-feed` con `accese` ≥ 7 | minore | Con n7 e n8 gennaio esce con 1: «ERRORE · mc-2027-01-06-feed: scena 3: via.accese deve essere un intero da 0 a 6», e lo stesso per il 7/1 (scena 3) e il 28/1 (scena 2). Il disegno regge più di sei: `illustrazioni-mycity.js:404-405` scrive quante sono in più sull'ultima tenda (collaudo del 3/12, N7), e la nota `CONTA` lo dice. I post della via, che hanno la via nelle slide, sono verdi con sette. Il generatore di `a184b4ca2` dà gli stessi 3 errori: c'era già, l'ho trovato ora provando sette vetrine. | In `controlla-calendario.mjs:65` accettare un intero ≥ 0 anche nelle scene, come fa il disegno. È uno strumento condiviso: lo decide chi lo tiene. Riprova: n7 deve essere verde. |

#### 0000.4 Osservazioni, non difetti
- La nota `da_confermare` di `mc-2027-01-07-feed` dice «se Pane Quotidiano non dice sì». Nello scenario bp è l'unica volta che il suo nome compare nel file. Non è pubblica.
- CAMPAGNA.md:35 e la card #294 chiedono di scrivere a Pane Quotidiano «entro mercoledì 9 dicembre», e la regola del silenzio scade lo stesso giorno alle 20:00. Se il messaggio parte mercoledì, ha poche ore per rispondere. Meglio mandarlo lunedì 7.
- La voce del 15/1 è rifatta solo nella frase cambiata, con lo stesso motore e la stessa voce. Torna con CAMPAGNA.md:206, che vieta le frasi sparse solo nei reel fatti con Qwen3. La nota del 7/1 invece dice «mai solo le frasi cambiate», senza eccezioni.
- `controlla-premium.mjs` controlla già che le voci dicano i testi delle scene. Dopo il rimontaggio sarebbe la rete naturale per U2, ma CAMPAGNA.md non lo chiama.

### 000. Terzo ricontrollo del 2026-12-04 01:40

Commit ricontrollato: `a184b4ca2` («Campagna per i negozianti: il piano B copre anche i video»), confrontato con `f14a54d6c`. In mezzo c'è `e8d8024ee`, che aggiunge a CAMPAGNA.md il metodo nuovo delle voci.

#### 000.0 In parole semplici, com'era alle 01:40
**Cosa è chiuso.**
- Il numero e i nomi delle vetrine stanno in un file solo, letto da tutti e due i programmi. Nei programmi non resta nessuna copia.
- I sette pezzi col nome portano in testa la nota «dipende dalle vetrine». Senza conferma, il rimontaggio li sposta da parte e salta i post della via.
- Il rimontaggio dei soli pezzi della via si rifiuta di partire senza conferma.
- Un montaggio vecchio messo da parte prende data e ora nel nome: non si perde niente.
- Il documento della campagna e la card dicono di rifare intere le voci dei reel cambiati, con lo stesso strumento del resto.
- «Accetti l'ordine» è scritto nella storia del 27 dicembre, il 9 gennaio, il 24 gennaio e nel punto 3 del 15 gennaio.

**Il grave: a zero vetrine il rimontaggio perde il reel del 28 gennaio.**
- Il rimontaggio sceglie i pezzi da rifare guardando i calendari nuovi: prende quelli che hanno ancora un nome sulla via.
- A zero vetrine il reel del 28 gennaio cambia due frasi della voce, le durate e i testi. Però la sua via non porta più nomi, e il rimontaggio lo salta.
- L'ho provato nella copia: sei pezzi rimontati su sette, nessun errore, nessun avviso. Quel giorno in uscita ci sono solo le tre storie.
- Il reel resta solo fra i pezzi messi da parte, con la frase «Nella via di MyCity la prima vetrina è accesa: Pane Quotidiano».

**I quattro minori.**
- Il rimontaggio non controlla che i calendari siano stati rifatti dopo il cambio delle vetrine. Se quel passo si salta, monta il nome di Pane Quotidiano anche a zero vetrine: sette pezzi e sei post.
- Il documento della campagna, al «mercoledì della via», rimonta solo i post della via. Con due vetrine cambiano anche i pezzi del 6 e del 28 gennaio, che resterebbero vecchi. Il file delle vetrine invece dà la procedura giusta.
- Due pezzi, la storia del 10 dicembre e il reel del 7 gennaio, hanno note che dicono ancora «cambia il numero nel generatore». Quella del 7 gennaio dice di rifare la voce col vecchio strumento, che ora il documento vieta.
- Se Pane Quotidiano non risponde, nessun documento dice cosa fare. La storia del 10 dicembre alle 20:30 resta da parte, e quella che sostituiva è archiviata: quella sera le storie sarebbero due invece di tre.

**Due osservazioni, non difetti.**
- Nella voce del 15 gennaio resta «lo accetti dal sito». L'ordine è nominato tre frasi prima, e la scritta sullo schermo dice «Arriva l'ordine». Si capisce, anche se il nome più vicino è «il cliente».
- La nota «dipende dalle vetrine» nomina sempre Pane Quotidiano, anche quando il primo negozio è un altro. È interna, ma può confondere chi pubblica.

#### 000.1 Come ho ricontrollato
- **Generatori rifatti girare** su copie con l'uscita in una cartella a parte e `VETRINE=<file di prova>`. Col `vetrine.json` del deposito ridanno i 4 file identici (`cmp`). Nessun letterale `N =` o `NOMI =`: ora c'è `N = VETRINE['accese']`, `NOMI = VETRINE['nomi']` (`pezzi-dicembre-mycity.py:40-42`, `pezzi-gennaio-titolari.py:41-43`).
- **Quattro scenari:** n1 (il deposito), n0 (`accese 0`, `nomi []`), bp (`['Bottega Prova']`), n2 (Pane Quotidiano e Bottega Prova). Fra n1 e gli altri tre cambiano sempre gli stessi pezzi: `mc-2026-12-10-storia-4` e i 6 di gennaio (`06-feed`, `06-storia-3`, `07-feed`, `07-storia-3`, `28-storia-2`, `28-feed`). Nessun altro pezzo cambia, nessun id compare o sparisce.
- **La selezione di `rimonta-tutto.sh`** (righe 19-25, `(x.get('via') or {}).get('nomi') is not None`), rifatta sulle stesse uscite: n1, bp e n2 danno i 7 pezzi. n0 ne dà 6: manca `mc-2027-01-28-feed`, perché la sua prima scena (`scene[0]`) diventa `via: {'accese': 0}`, senza `nomi`. Il reel del 7/12 e la storia 4 del 9/12 non sono nella lista e non cambiano negli scenari: giusto.
- **La nota DIPENDE** sta sugli stessi pezzi della selezione, in ogni scenario, più i 3 post della via di dicembre e le 3 riserve quando escono.
- **Pane Quotidiano nei testi pubblici** (campi pubblici estratti uno per uno): 0 volte in n0 e in bp. Nelle note interne: 7 in n0 e 14 in bp, tutte nella nota DIPENDE e nella nota del 7/1.
- **Controllo automatico**, uscita letta direttamente: 0 sui 4 file del deposito. Dicembre e via con `--aggiunta`, gennaio con `--da 2027-01-02 --a 2027-01-31` (anche con `--campagna mycity-2027-01`), riserve con `--riserve`. Uscita 0 anche su tutte le uscite di n0, bp e n2. Con `--da 2027-01-01` gennaio è rosso («2027-01-01: giorno senza contenuti»), ma il comando di CAMPAGNA.md:199 parte dal 2: non è un difetto.
- **`rimonta-tutto.sh` provato** in una copia dell'albero, con un `rendi.mjs` finto che crea `<out>/<marchio>/<giorno>/<id>/` coi filtri veri (`--id`, `--da`, `--a`). Il calendario SDG è sostituito da `[]` e non è collaudato. Sei casi:

| Caso | Situazione | Risultato |
|---|---|---|
| A | `confermato: false`, montaggio intero | uscita 0; 7 cartelle in `output/in-attesa-vetrine/mycity/`; 141 pezzi in `output/mycity`; 0 riserve |
| B | `--solo-via` con `confermato: false` | «vetrine.json non è confermato…», uscita 1 |
| C | montaggio intero ripetuto | il montaggio vecchio diventa `mc-2026-12-10-storia-4-20261204-012946`, con l'ora di Piacenza (riga 46) |
| D | `confermato: true`, `--solo-via` | 7 pezzi rimontati, più 3 post della via e 3 riserve in `output/riserve` |
| E | ramo del no secondo la procedura scritta: calendari n0, `accese 0`, `confermato: true`, `--solo-via` | 6 pezzi; `output/mycity/2027-01-28/` contiene solo le storie 1, 2 e 3; uscita 0. È T1 |
| F | `accese 0`, `confermato: true`, generatori **non** rilanciati, `--solo-via` | 7 pezzi e 6 post montati con `nomi: ['Pane Quotidiano']`, uscita 0, nessun avviso. È T2 |

- **Testi pubblici:** il dump ha 753 righe come al secondo ricontrollo, e cambiano 5 righe, tutte di S2. Restano tre «lo accetti», tutte al 15/1: voce della scena 4, TikTok, storia 3.
- **Storie:** nessuna oltre 15 parole, nemmeno separando gli apostrofi. Nessuna è uguale a un'altra. La storia 4 del 27/12 ora ha 13 parole, 14 con l'apostrofo.
- **Voci:** nessun file sotto `creativi/` è cambiato fra i due commit. Nei 10 reel con voce `durate.json` torna coi testi delle scene, e gli audio ci sono tutti. Negli scenari le voci cambiano solo dove i documenti lo dicono: n0 il 7/1 (una frase) e il 28/1 (due frasi); n2 il 28/1 intero; bp nessuna.
- **`rendi.mjs` non si ferma** se la voce non torna col testo: scrive solo l'impronta (righe 159-171), che `controlla-premium.mjs` confronta dopo.
- **Documenti:** letto il diff di CAMPAGNA.md e della card #294. `si-capisce` è verde su CAMPAGNA.md. Nessun programma legge `in-attesa-vetrine` (grep: solo `rimonta-tutto.sh` e CAMPAGNA.md).

#### 000.2 Lo stato dei 2 difetti del secondo ricontrollo
| Difetto | Stato | Prova |
|---|---|---|
| S1 vetrine copiate e pezzi senza passo per rimontarli | chiuso a metà | Casa unica: `vetrine.json`, letto da tutti e due i generatori, uscite identiche. Pezzi da parte: casi A-D. Il passo per rimontare c'è, ma nel ramo del no perde il 28/1 (T1). Lo strumento delle voci è giusto in CAMPAGNA.md e nella card, ma la nota del 7/1 dice ancora il contrario (T4). |
| S2 «lo accetti» | chiuso | «accetti l'ordine» nella storia 4 del 27/12, nella didascalia del 9/1, nella scena 4 e nella didascalia del 24/1, e al punto 3 della didascalia del 15/1. Il 24/1 non ha voce. |

#### 000.3 Difetti (5: 1 grave, 4 minori)
| N | Voce | Gravità | Prova | Correzione proposta |
|---|---|---|---|---|
| T1 | `mc-2027-01-28-feed`; `rimonta-tutto.sh` righe 19-30 (selezione e ramo `--solo-via`); la procedura in `vetrine.json` («come_si_usa»), in CAMPAGNA.md:206 e nella card #294 | grave | Caso E. A `N = 0` la prima scena del 28/1 (`scene[0]`) diventa `via: {'accese': 0}`, senza `nomi`: il pezzo esce dalla selezione e perde la nota DIPENDE. Però cambia: voce della scena 1 da «Nella via di MyCity la prima vetrina è accesa.» a «La via di MyCity aspetta la prima vetrina.»; scena 2 da «La seconda può essere la tua.» a «Può essere la tua.»; durate 3,5→3, 6→5,5, 4,5→4; scena 5 da «Accendi la seconda vetrina.» a «Accendi la prima vetrina.»; didascalia e TikTok. Seguendo la procedura scritta, `--solo-via` rimonta 6 pezzi ed esce con 0. In `output/mycity/2027-01-28/` il reel non c'è. L'unica copia è `output/in-attesa-vetrine/mycity/2027-01-28/mc-2027-01-28-feed`, montata col testo che nomina Pane Quotidiano. | ① Nel generatore di gennaio, il 28/1 scrive `nomi: []` anche a `N = 0`, come già fa la storia del 10/12 (`{'accese': 0, 'nomi': [], 'natale': true}`): la chiave resta e la nota DIPENDE pure. ② In più, `--solo-via` prende anche gli id già messi da parte in `output/in-attesa-vetrine/mycity/*/*`, e alla fine esce con errore se uno di loro non ha la sua cartella in `output/mycity`. Riprova: il caso E deve rimontare 7 pezzi e mettere il 28/1 in `output/mycity`. |
| T2 | `rimonta-tutto.sh`, ramo `--solo-via` (righe 18-30) | minore | Caso F. Il ramo legge solo `confermato` e non confronta i calendari con `vetrine.json`. Con `accese 0` e i calendari non rilanciati, monta 7 pezzi e 6 post con `nomi: ['Pane Quotidiano']`, uscita 0. Il freno sul nome dei generatori non scatta, perché i generatori non girano. | Prima di montare, ogni `via.nomi` dei calendari deve stare dentro `nomi[:accese]` di `vetrine.json`, altrimenti uscita ≠0 con «rilancia i generatori». Oppure il ramo rilancia da sé i due generatori. Riprova: il caso F deve fermarsi. |
| T3 | CAMPAGNA.md:218 «Il mercoledì della via»; i 6 pezzi di gennaio della selezione; PIANO-PUBBLICITA.md:75 | minore | CAMPAGNA.md:218 dice: aggiorna `vetrine.json`, rilancia i generatori, «rimonta i post della via con `node rendi.mjs … --id <id>`». In n2 cambiano anche i 6 pezzi di gennaio: il 28/1 passa da 5 a 6 scene, con la voce tutta nuova («Il sette dicembre questa via era buia.»…). Seguendo la riga 218, quei pezzi restano col montaggio a una vetrina, e il 28/1 direbbe «La seconda può essere la tua» con due vetrine accese. PIANO-PUBBLICITA.md:75 sponsorizza il 28/1 solo con `N` ≥ 2: proprio il caso in cui resta vecchio. `vetrine.json` («come_si_usa») dà invece la procedura completa. | CAMPAGNA.md:218 rimanda alla stessa procedura di `vetrine.json`: rifai intere le voci cambiate, poi `bash rimonta-tutto.sh --solo-via`, che monta anche i post della via. Via il `node rendi.mjs --id` a mano. |
| T4 | `mc-2026-12-10-storia-4` e `mc-2027-01-07-feed`, campo `da_confermare` (da `pezzi-dicembre-mycity.py:270` e `pezzi-gennaio-titolari.py:302`); PIANO-PUBBLICITA.md:75 | minore | La storia del 10/12: «se il primo negozio non dice sì: N = 0 nel generatore…». Il 7/1: «se Pane Quotidiano non dice sì: N = 0 nel generatore… si rifà la voce (genera-voce-kokoro.py la rifà da sola, perché il testo cambia)». PIANO-PUBBLICITA.md:75: «solo con `N` ≥ 2 nel generatore». CAMPAGNA.md:204 dice che N e NOMI «non si scrivono più nel codice», e CAMPAGNA.md:206 «Non usare `genera-voce-kokoro.py` da solo se il reel è stato fatto con Qwen3». La nota dice il contrario sul pezzo sponsorizzato. | Il 10/12: «se il primo negozio non dice sì: `accese` 0 in `vetrine.json`…». Il 7/1: «si rifà intera la voce, con lo stesso strumento del resto del reel». PIANO-PUBBLICITA.md:75: «con `accese` ≥ 2 in `vetrine.json`». |
| T5 | `mc-2026-12-10-storia-4` (20:30, `sostituisce: mc-2026-12-10-storia-3`); CAMPAGNA.md:35 e :167; card #294; `vetrine.json` | minore | Nessuna regola per il silenzio: grep di «non risponde» e «silenzio» in CAMPAGNA.md, `vetrine.json` e card #294, nessun risultato. Con `confermato: false` al 10/12 la storia 4 resta in `in-attesa-vetrine` (caso A). La sua nota dice che la storia 3 del base «resta archiviata»: alle 20:30 del 10/12 non esce nessuna storia, contro «il ritmo resta 3 storie al giorno». | Una riga in CAMPAGNA.md, nella card #294 e in `vetrine.json`: «se entro mercoledì 9 alle [ora] non risponde, vale come no: `accese` 0, `confermato` true, procedura del no». La scelta della regola è di Nicola. |

#### 000.4 Osservazioni, non difetti
- `mc-2027-01-15-feed`, voce della scena 4: «Tre: lo accetti dal sito, e prepari quello che ha chiesto.» L'ordine è nella scena 1 («Un ordine su MyCity, passo per passo.»), e la scritta della scena 2 dice «1. Arriva l'ordine.». Il «lo» non può essere l'email, che è femminile, ma il nome maschile più vicino è «il cliente» (scena 2). Cambiarlo vuol dire rifare la voce. Il TikTok e la storia 3 del 15/1 sono chiari.
- La nota DIPENDE nomina sempre «la risposta di Pane Quotidiano (card #294)», anche con un altro negozio in `nomi` (13 volte in bp). Non è pubblica.
- Dopo `--solo-via` la copia vecchia resta in `in-attesa-vetrine`: archiviata, non cancellata, come vuole la regola. Chi pubblica deve prendere solo da `output/mycity`.

### 00. Secondo ricontrollo del 2026-12-04 01:24

Commit ricontrollato: `f14a54d6c` («Campagna per i negozianti: corretti gli errori del ricontrollo»), confrontato con `f0219f65b`.

#### 00.0 In parole semplici, com'era alle 01:24
**Cosa è chiuso.**
- Il nome della prima vetrina viene sempre dalla lista, anche nella nota sul consenso. Con un'altra bottega al posto di Pane Quotidiano, il suo nome non compare più in nessun testo pubblico.
- Il post della via del 23 dicembre prende il posto del pezzo vero di quel giorno.
- Il bonifico dice «delle consegne della settimana prima».
- Nessun pezzo promette più l'avviso sul telefono: dicono che l'email si legge anche dal telefono.
- I pezzi dicono che l'ordine va accettato dal sito.
- I «clienti nuovi» non sono più dentro il 10%, e la voce del 15 gennaio dice «il cliente può ordinare».
- Con la via a 0, i post della via di dicembre non si scrivono.
- La storia del 10 dicembre non manda più al benvenuto del calendario base.
- Le storie ripetute sono riscritte, e il 27 gennaio dice «i prezzi li decidi tu».

**Il grave: il piano B si ferma ai testi.**
- Il numero e i nomi delle vetrine sono scritti in tutti e due i programmi. Il documento della campagna dice di cambiarli «in cima al generatore del mese», la card «un numero nel programma».
- Se si cambia solo dicembre, gennaio resta con Pane Quotidiano. Il controllo del nome non può accorgersene, perché per gennaio Pane Quotidiano è ancora nella lista.
- Sette pezzi disegnano la via col suo nome sulla tenda: la storia del 10 dicembre, il reel e una storia del 6 gennaio, il reel e una storia del 7 gennaio, il reel e una storia del 28 gennaio. Il reel del 7 è sponsorizzato.
- I video si montano prima del 7 dicembre, e la risposta arriva il 9: per quei sette pezzi manca il passo «rimontali».
- Il piano B rifà le voci del 7 e del 28 gennaio con lo strumento vecchio. Le altre voci di quei reel le rifà la sessione nuova, con uno strumento diverso. Nello stesso reel ci sarebbero due voci.

**Il minore.** Tre pezzi dicono «lo accetti» senza nominare l'ordine: la storia del 27 dicembre, la didascalia del 9 gennaio, la scena 4 e la didascalia del 24 gennaio. Il 27 dicembre si legge «un cliente può ordinare: tu lo accetti», cioè accetti il cliente.

**Due osservazioni, non difetti.**
- La storia del 22 gennaio dice «Il cliente paga in contanti alla consegna». È vero al lancio. Se prima del 22 si accende la carta, va cambiata.
- Nel caso dell'altra bottega, le note interne per chi pubblica nominano ancora Pane Quotidiano. Non si vedono, ma confondono chi pubblica.

#### 00.1 Come ho ricontrollato
- **Generatori rifatti girare** su copie con l'uscita in una cartella a parte. Con `N = 1` e Pane Quotidiano ridanno i 4 file del deposito identici (`cmp`).
- **Quattro scenari:**
  - `N = 1`, Pane Quotidiano: 753 righe di testo pubblico;
  - `N = 0`: 729 righe, 0 post della via di dicembre, 0 riserve;
  - `N = 1`, `NOMI = ['Bottega Prova']`: «Pane Quotidiano» compare 0 volte nei testi pubblici, «Bottega Prova» 14;
  - `N = 2`: torna «Il 7 dicembre questa via era buia… La via che abbiamo acceso insieme».
- **Prova del freno sul nome:** in una copia ho scritto a mano «Pane Quotidiano» in `UNA` con `NOMI = ['Bottega Prova']`. Tutti e due i generatori si fermano con `AssertionError: nome di un negozio che non è fra le vetrine accese: Pane Quotidiano` (righe 315 e 859).
- **Controllo automatico:** uscita 0 sui 4 file del deposito (28, 3, 120 e 3 voci). Uscita 0 anche sulle uscite di `N = 0`, `Bottega Prova` e `N = 2`.
- **Sostituzioni:**
  - `dicembre-via-se-cresce.json` sostituisce `mc-2026-12-16-feed`, `mc-2026-12-23-virale` e `mc-2026-12-30-feed`, che esistono nel base;
  - le 28 voci di dicembre hanno tutte un `sostituisce` esistente;
  - le 3 riserve di gennaio sostituiscono id esistenti.
- **Voci:** nei 10 reel con voce tornano `durate.json`, i testi del calendario, il numero di mp3 e la durata vera (`ffprobe`). Nessuna voce supera la sua scena. Il 15/1 dura circa 20,2 s, il 19/1 circa 20,1 s.
- **Storie:** nessuna supera 15 parole, nemmeno separando gli apostrofi. Due sono a 15: `mc-2026-12-07-storia-4` e `mc-2027-01-27-storia-3`. Nessuna storia è uguale a un'altra.
- **Fatti nuovi:** `F_ACCETTA` è vero sul codice. L'email dice «Accettalo o rifiutalo appena puoi» (`lib/email/templates.ts`, `newOrderSellerTemplate`). L'ordine non accettato si annulla a fascia passata (`lib/ordini/scadenza-accettazione.ts`). `MINUTI_PER_CONFERMARE_LA_VELOCE = 10`. Che l'email si legga anche dal telefono è vero per chi ha la posta sul telefono, e non promette altro.
- **Documenti:** `si-capisce` è verde su CAMPAGNA.md. Le card #292 e #294 sono coerenti coi calendari.

#### 00.2 Lo stato degli 11 difetti del primo ricontrollo
| Difetto | Stato | Prova |
|---|---|---|
| R1 nome fisso | chiuso | `UNA`, `corpo`, la storia del 10/12, la didascalia del 28/1 e `CONSENSO_PQ` usano `NOMI[0]`. C'è il freno su `NOMI_NOTI - NOMI[:N]`, provato. |
| R2 sostituzione del 23/12 | chiuso | `mc-2026-12-23-virale`, letto dal base. |
| R3 bonifico | chiuso | «col bonifico delle consegne della settimana prima» nella storia del 23/12 e nel TikTok del 22/1. Il 22/1 la storia 1 dice «Il lunedì dopo ti facciamo il bonifico». |
| R4 avviso su iPhone | chiuso | Niente più «avviso sul telefono»; la frase è fra le parole vietate. La prova su iPhone è nella card #292. |
| R5 l'ordine va accettato | chiuso | 15/1 scene 3-4, didascalia, TikTok, storia 3; 24/1; 27/12; 9/1; 17/1. Resta un difetto di forma: S2. |
| R6 clienti nuovi | chiuso | Tolti da didascalia e TikTok del 14/1. |
| R7 «il cliente ordina» | chiuso | La voce del 15/1 dice «può ordinare»; la frase è fra le parole vietate. |
| R8 via di dicembre con `N = 0` | chiuso | Con `N = 0` non si scrive: il file contiene `[]`. |
| R9 calendario base | chiuso per la campagna | La storia del 10/12 ha l'adesivo «Vuoi accendere la tua?». Il benvenuto e «3 € per tutto il carrello» restano in `calendario-30-giorni.json`, che è dell'altra sessione. |
| R10 ripetizioni | chiuso | Le storie 1 del 21/1 e del 22/1 sono riscritte; il 6/1 la storia 1 ha l'adesivo «La tua domanda su MyCity». |
| R11 «li metti tu» | chiuso | «li decidi tu» su slide, didascalia e storia del 27/1. |

#### 00.3 Difetti (2: 1 grave, 1 minore)
| N | Voce | Gravità | Prova | Correzione proposta |
|---|---|---|---|---|
| S1 | I pezzi che disegnano la via col nome: `mc-2026-12-10-storia-4`, `mc-2027-01-06-feed`, `mc-2027-01-06-storia-3`, `mc-2027-01-07-feed` (sponsorizzato), `mc-2027-01-07-storia-3`, `mc-2027-01-28-feed`, `mc-2027-01-28-storia-2`. La procedura in CAMPAGNA.md (righe 204 e 216) e la card #294. | grave | `N` e `NOMI` stanno in due copie, `pezzi-dicembre-mycity.py:38-39` e `pezzi-gennaio-titolari.py:39-40`. CAMPAGNA.md:216 dice «cambia `N` e `NOMI` in cima al generatore del mese»; la card #294 dice «cambio un numero nel programma». Con dicembre a 0 e gennaio a 1, i pezzi di gennaio portano ancora `via.nomi = ['Pane Quotidiano']`. Il freno di R1 non scatta, perché nel generatore di gennaio Pane Quotidiano sta ancora in `NOMI[:N]`. I video si montano prima del 7/12 (card #292) e la risposta arriva entro il 9/12 (card #294). La procedura con `N = 0` (CAMPAGNA.md:204) rifà le voci, ma non dice di rimontare i 7 pezzi. In più rilancia `genera-voce-kokoro.py`, mentre CAMPAGNA.md:219 dice che la sessione nuova rifà tutte le voci con `vast-genera.mjs --voce-motore qwen3`: nello stesso reel ci sarebbero due voci. Questo difetto c'era già al primo ricontrollo e mi era sfuggito. | ① `N` e `NOMI` in un file solo, per esempio `via-vetrine.json`, letto da tutti e due i generatori, oppure un `assert` che le due copie siano uguali. ② In CAMPAGNA.md e nella card #294, l'elenco dei 7 pezzi da rimontare con `node rendi.mjs --id …` quando cambia `N`, e lo stesso motore di voce del resto del reel. ③ In alternativa, `rimonta-tutto.sh` lascia fuori quei 7 pezzi finché Pane Quotidiano non ha risposto. Riprova: cambiare `N` solo in un generatore deve fermare l'altro. |
| S2 | `mc-2026-12-27-storia-4`; `mc-2027-01-09-feed` didascalia; `mc-2027-01-24-feed` scena 4 e didascalia | minore | «Un cliente può ordinare la sera: tu lo accetti» si legge «accetti il cliente». Il 9/1 il «lo» segue «una email». Il 24/1 la scena 3 dice «I clienti possono ordinare.» e la 4 «Lo accetti e prepari quando apri.»: l'ordine non è mai nominato. | «…tu accetti l'ordine e prepari quando apri.» Il 9/1: «Tu accetti l'ordine e prepari». Il 24/1, scena 4: «L'ordine lo accetti e prepari quando apri.» Stessa frase nella didascalia. Il 24/1 non ha voce: niente da rifare. |

#### 00.4 Osservazioni, non difetti
- `mc-2027-01-22-storia-1`: «Il cliente paga in contanti alla consegna.» È vero al lancio (`CARTA_ACCESA = false`, `lib/funzioni-al-lancio.ts:103`). Se la carta si accende prima del 22/1, va cambiata.
- Scenario `Bottega Prova`: le note `da_confermare` nominano ancora Pane Quotidiano. Succede in `CONTA` («la prova con la sola Pane Quotidiano») e nella nota del 7/1 («se Pane Quotidiano non dice sì»). Non sono pubbliche.
- Il 12/1 le storie 1 e 3 hanno lo stesso adesivo «Altre domande?». È il richiamo di sempre, non una domanda ripetuta.

### 0. Primo ricontrollo del 2026-12-04 01:10

Commit ricontrollato: `f0219f65b` («Campagna per i negozianti: corretti gli errori del collaudo»), confrontato col commit prima delle correzioni `965c3aeeb`.
Primo giro: 2026-12-04 00:37, esito «da correggere», 7 gravi e 18 minori (sezioni 1-6 qui sotto, lasciate com'erano).

#### 0.0 Il primo ricontrollo, in parole semplici
**Cosa era chiuso.**
- I pezzi non dicono più che c'è un'app che suona, né che i contatti si scaricano.
- Dicono «possono ordinare» e «la tua pagina su MyCity».
- La via del mercoledì esce solo se le vetrine crescono, e il finale del 28 gennaio cambia con le vetrine accese.
- Con la via a 0, i testi di gennaio cambiano da soli. L'ho provato rifacendo girare i programmi su un file a parte.
- Il reel del lancio si apre parlando al titolare e dice cosa ci guadagna.
- Il paragone col 15-30% è tolto da tutti i testi pubblici.
- Le storie di dicembre prendono il posto della terza storia del giorno.
- Gli orari dei giorni di festa sono giusti, e il reel del lancio dura 26,6 secondi, sotto i 30 scritti.

**Cosa è vero sul codice del sito.**
- Quando arriva un ordine, al negozio parte una email.
- L'avviso sul telefono parte ogni 5 minuti, a chi l'ha attivato.
- La pagina clienti mostra nome, spesa, numero di ordini e ultimo ordine.
- I prezzi il negozio li cambia dalla sua pagina prodotti.
- Il ritiro in negozio è acceso e per il cliente non costa niente.

**I difetti che aveva trovato (tutti chiusi al secondo ricontrollo).**
1. **Grave: il nome di Pane Quotidiano è scritto fisso.** Vale anche se la prima vetrina accesa è di un altro negozio.
2. **Il post della via del 23 dicembre** prende il posto di un pezzo che nel calendario base non esiste. Il pezzo vero di quel giorno è un reel delle 18:30: se la via esce, quel giorno i post nel feed sono due.
3. **Il bonifico è detto a metà in tre punti.** «Col bonifico della settimana prima» sembra dire che i soldi arrivano una settimana in ritardo. Va detto «delle consegne della settimana prima».
4. **L'avviso sul telefono non è sicuro su iPhone.** Il sito chiede di aggiungere l'icona in Home, mentre i pezzi dicono «niente da installare».
5. **Nessun pezzo dice che l'ordine va accettato.** Il reel «un ordine passo per passo» salta questo passaggio. Il sito annulla da solo l'ordine che nessuno accetta entro la fascia, e la consegna veloce ha 10 minuti.
6. **Il 14 gennaio i «clienti nuovi» sono dentro il 10%.** È una promessa di risultato, e nel documento della campagna era già stata tolta.
7. **Il 15 gennaio la voce dice «il cliente ordina».** La regola dei programmi vieta solo «ordinano».
8. **Con la via a 0, i tre post della via di dicembre si scrivono lo stesso.** Usano il testo di quando le vetrine sono tante. Non escono, ma gennaio in quel caso non li scrive proprio.
9. **Il calendario base dello stesso profilo** dà ancora il benvenuto a Pane Quotidiano il 10 dicembre. La storia della campagna di quel giorno manda a guardare proprio quel reel.
10. **Due storie di gennaio sono uguali a due di dicembre.** Il 6 gennaio, poi, due storie di fila fanno la stessa domanda.
11. **Il 27 gennaio dice «i prezzi li metti tu».** Il 16 gennaio aveva detto «tu non devi scrivere niente».

#### 0.1 Come ho ricontrollato
- **Generatori rifatti girare** su copie con l'uscita in una cartella a parte: `pezzi-dicembre-mycity.py` e `pezzi-gennaio-titolari.py` con `N = 1` ridanno i 4 file del deposito identici (`cmp`: uguali).
- **Quattro scenari della via:**
  - `N = 1`, Pane Quotidiano: lo stato di oggi;
  - `N = 0`: Pane Quotidiano dice no;
  - `N = 1`, `NOMI = ['Bottega Prova']`: Pane Quotidiano dice no ed entra un altro negozio;
  - `N = 2`.
- **Controllo automatico**, uscita 0 su tutti e quattro i file (il codice d'uscita è letto da solo, senza `tail`):
  - `calendario-campagna-dicembre-2026.json --aggiunta`: 28 voci, 26 giorni, 1 reel con voce;
  - `dicembre-via-se-cresce.json --aggiunta --riserve`: 3 voci;
  - `calendario-gennaio-2027.json --da 2027-01-02 --a 2027-01-31 --campagna mycity-2027-01`: 120 voci, 30 giorni, 9 reel con voce;
  - `gennaio-riserve.json` con `--riserve`: 3 voci.
  - Verdi anche le uscite con `N = 0`.
- **Testi pubblici estratti campo per campo:** scene, slide, storie, didascalie, TikTok, commenti. Sono 752 righe, confrontate con le 750 di prima.
- **Voci:** per i 10 reel con voce, `durate.json`, i testi del calendario, il numero di mp3 e la durata vera di ogni mp3 (con `ffprobe`) tornano tutti. Nessuna voce supera la sua scena. Il reel del 7/12 dura circa 26,6 s.
- **Storie:** nessuna supera 15 parole, nemmeno separando gli apostrofi. Al limite ce ne sono 2: `mc-2026-12-07-storia-4` e `mc-2027-01-27-storia-3`.
- **Documenti:** `si-capisce` è verde su CAMPAGNA.md e PIANO-PUBBLICITA.md. Card #292, #293, #294, #296: i numeri tornano (28 pezzi; 102 foto e 41 clip = 9+93 e 5+36; i pezzi che cambiano con `N = 0`).

#### 0.2 I fatti nuovi, verificati sul codice del sito (copia `aa6954b`, 2026-12-03 22:22)
| Fatto | Esito | Prova |
|---|---|---|
| `F_AVVISO`: niente app da installare, email a ogni ordine, avviso sul telefono se attivato, entro 5 minuti | vero, con un limite su iPhone | `lib/funzioni-al-lancio.ts:125` `APP_INSTALLABILE_ACCESA = false`. Email al negozio: `app/api/orders/cod/route.ts:2137-2157` (`newOrderSellerTemplate`, poi `sendEmail`). Push: `vercel.json:26` `send-push` ogni 5 minuti; attivazione in `app/seller/profile/page.tsx:207`. Su iPhone `components/PushNotificationOptIn.tsx:200-203` dice «Su iPhone le notifiche funzionano dall'app in schermata Home… Aggiungi a Home»: con il manifest spento (`app/layout.tsx:136`) non è provato che funzioni. |
| `F_CLIENTI`: vedi chi ti compra, quanto spende, l'ultimo ordine | vero | `app/seller/customers/page.tsx:157-168` mostra nome, numero di ordini, speso, ultimo ordine; voce «Clienti» in `components/seller/SellerShell.tsx:58`. Niente email, telefono o scarico. |
| `F_PREZZI`: i prezzi li mette il negozio e li cambia quando vuole | vero | `app/seller/products/page.tsx:190-206` (modifica in blocco di prezzo e scorte), `app/seller/products/[id]/edit/page.tsx`. Nessuna riapprovazione sul cambio prezzo. |
| `F_RITIRO`: ritiro in negozio acceso, gratis per il cliente | vero | `lib/ritiro-in-negozio.ts` `RITIRO_IN_NEGOZIO_ATTIVO = true`; `lib/shipping.ts:72` ritiro → 0 €; `app/api/orders/cod/route.ts:542`. |
| `F_POSSONO`: ordini consegnati finora 0 | non verificato | È un dato del database: non l'ho interrogato. |

#### 0.3 Lo stato dei 25 difetti del primo giro
| Difetto | Stato | Nota |
|---|---|---|
| G1 app che suona | chiuso | Resta da provare l'avviso su iPhone: R4. |
| G2 contatti da scaricare | chiuso | |
| G3 risultati raccontati come fatti | in parte | «possono ordinare» c'è ovunque, tranne due punti: `mc-2027-01-14-feed` («i clienti nuovi» dentro il 10%, R6) e `mc-2027-01-15-feed` («il cliente ordina», R7). |
| G4 sito gratis e a pagamento | chiuso | «Sito» resta solo negli abbonamenti e nelle domande del 16 e del 26/1. |
| G5 la via con una vetrina sola | chiuso | Il reel del 7/1 resta sponsorizzato (15 €) con una vetrina accesa: la voce è neutra e vera («Ogni vetrina accesa è un'attività entrata»). Lo lascio, ma va guardato il costo per messaggio dopo due giorni. |
| G6 piano se Pane Quotidiano dice no | chiuso | Con `N = 0` gennaio cambia da solo. Nuovi: R1 e R8. |
| G7 reel del lancio | chiuso | Voce rifatta, durate allineate. |
| M1 ritmo | chiuso | 26 storie con `sostituisce` alla storia-3 delle 20:30. Nuovo: R2 sul 23/12. |
| M2 «3 € per tutto il carrello» nel calendario base | aperto | Non è un file della campagna: R9. |
| M3 il 10% anche sui clienti di prima, a dicembre | chiuso | |
| M4 bonifico del lunedì | in parte | Giusto in `mc-2027-01-22-feed` (didascalia) e `mc-2027-01-25-feed`, ambiguo in tre punti: R3. |
| M5-M11, M13-M18 | chiusi | Sono 13. |
| M12 foto ripetute | chiuso | Le varianti ci sono; la descrizione più usata torna 9 volte su 93, e la stessa descrizione con un seme diverso dà un'altra foto. |

#### 0.4 Difetti nuovi (11: 1 grave, 10 minori)
| N | Voce | Gravità | Prova | Correzione proposta |
|---|---|---|---|---|
| R1 | `mc-2026-12-10-storia-4`; `mc-2026-12-16-campagna`, `-23-`, `-30-` (slide 1 e didascalia, in `dicembre-via-se-cresce.json`); `mc-2027-01-13-feed`, `-20-`, `-27-` (slide 1 e didascalia, in `gennaio-riserve.json`); `mc-2027-01-28-feed` didascalia. In più la nota del consenso di tutti questi pezzi. | grave | Il nome è scritto a mano, non preso da `NOMI`: `pezzi-dicembre-mycity.py:177` (`UNA`), `:185`, `:213`; `pezzi-gennaio-titolari.py:139` (`UNA`), `:351`, `:595`. Rigenerato con `N = 1`, `NOMI = ['Bottega Prova']`: 14 testi pubblici in 8 pezzi dicono ancora «La prima vetrina accesa è Pane Quotidiano» o «Per ora la vetrina accesa è una: Pane Quotidiano». La nota del consenso parla ancora del titolare di Pane Quotidiano. Il controllo resta verde. Lo scenario è quello della card #294 (Pane Quotidiano dice no, poi entra un altro), e la procedura di CAMPAGNA.md («cambia `N` e `NOMI`… rilancialo») porta dritta qui. Risultato: il nome di un negozio che ha detto no, pubblicato e falso. | Costruire `UNA`, le didascalie e la storia del 10/12 da `NOMI[0]`; nota del consenso col nome vero. Nei due generatori, un `assert`: ogni nome di negozio nei testi pubblici sta in `NOMI`. Riprova: rigenerare con un nome finto e cercare «Pane Quotidiano» nei testi pubblici, che deve dare 0. |
| R2 | `mc-2026-12-23-campagna` (`dicembre-via-se-cresce.json`) | minore | `sostituisce: mc-2026-12-23-feed`, ma nel calendario base quel giorno non c'è un `-feed`: il pezzo del feed è `mc-2026-12-23-virale`, reel delle 18:30. Se la via esce, quel giorno i post nel feed sono due, e `social.ritmo` salta. Il 16 e il 30 sono giusti. | `sostituisce: mc-2026-12-23-virale`. Nel generatore, un controllo che ogni `sostituisce` esista nel calendario base. |
| R3 | `mc-2026-12-23-storia-4`; `mc-2027-01-22-storia-1`; `mc-2027-01-22-feed` `testo_tiktok` | minore | «Ogni lunedì, col bonifico della settimana prima»: si legge come «i soldi arrivano con una settimana di ritardo». Il fatto `pagamenti.bonifico-contanti-al-negozio` dice «per le consegne della settimana prima»; la didascalia del 22/1 e il 25/1 lo dicono giusto. | «Quando arrivano i soldi? Ogni lunedì, col bonifico delle consegne della settimana prima.» (13 parole). Uguale nel TikTok. |
| R4 | `mc-2026-12-08-campagna` slide 7; `mc-2026-12-15-storia-4`; `mc-2027-01-09-feed` didascalia; `mc-2027-01-15-feed` scena 3 e didascalia; `mc-2027-01-19-feed` scena 3 e didascalia | minore | «Un avviso sul telefono se lo attivi»: su Android è vero. Su iPhone il sito chiede di aggiungere l'icona in Home (`PushNotificationOptIn.tsx:200-203`), e i pezzi dicono «niente da installare». Con il manifest spento, che l'avviso arrivi su iPhone non è provato. | Prima del 7/12, provare su un iPhone vero: aggiungi a Home, attiva, fai un ordine di prova. Se arriva, nessun cambio. Se no: «Ti arriva una email, e su Android anche un avviso sul telefono», e si rifanno le voci del 15 e del 19/1. |
| R5 | `mc-2027-01-15-feed` scene 2-5, didascalia, `testo_tiktok`; `mc-2027-01-15-storia-3`; «tu prepari quando apri» in `mc-2026-12-27-storia-4` e `mc-2027-01-24-feed` (didascalia, TikTok), `mc-2027-01-24-storia-3` | minore | Il passo per passo è «arriva, avviso, prepari, consegniamo». Nel sito il negozio deve accettare l'ordine: l'email dice «Accettalo o rifiutalo appena puoi» (`lib/email/templates.ts`, `newOrderSellerTemplate`). L'ordine non accettato si annulla quando la fascia è passata (`lib/ordini/scadenza-accettazione.ts`, cron `expire-stale-orders` ogni 30 minuti). La consegna veloce ha 10 minuti (`MINUTI_PER_CONFERMARE_LA_VELOCE = 10`). Un passaggio di lavoro taciuto, mentre i pezzi dicono che l'avviso può arrivare anche solo per email. | Scena 4, voce: «Tre: lo accetti dal sito, e prepari quello che ha chiesto.» Testo «3. Accetti e prepari.» Didascalia: «3. Lo accetti dal sito, e prepari.» Le altre frasi: «tu lo accetti e prepari quando apri». Va rifatta la voce del 15/1. |
| R6 | `mc-2027-01-14-feed` didascalia e `testo_tiktok` | minore | «Cosa c'è dentro il 10%? … la consegna in bici fino a 5 km e i clienti nuovi.» Con 0 ordini consegnati è una promessa di risultato. Nella risposta pronta di CAMPAGNA.md i «clienti nuovi» erano già stati tolti; qui sono rimasti. | «…sono la tua pagina su MyCity, la cassa e la consegna in bici fino a 5 km.» TikTok: «Cosa c'è nel 10% di MyCity: pagina, cassa e consegna.» |
| R7 | `mc-2027-01-15-feed` scena 2 (voce) e didascalia | minore | «Uno: il cliente ordina dal telefono, anche a negozio chiuso.» La regola `F_POSSONO` dice «mai ordinano», e il filtro dei generatori cerca solo «ordinano»: il singolare passa. Rischio basso, perché descrive un passaggio, ma la regola è dei programmi stessi. | «Uno: il cliente può ordinare dal telefono, anche a negozio chiuso.» Va nella stessa voce rifatta di R5. Aggiungere «cliente ordina» alle parole vietate. |
| R8 | `dicembre-via-se-cresce.json` con `N = 0` | minore | Con `N = 0` i 3 post si scrivono lo stesso. Il testo è quello di «più di una vetrina» («Ogni vetrina accesa è un'attività… I nomi sono sulle tende»), su una via a 0 (`pezzi-dicembre-mycity.py:185`: `if N == 1 … else`). A gennaio, con `N = 0`, le riserve sono 0. Per la regola non escono, ma i due generatori si comportano in modo diverso. | Con `N = 0` non scrivere i post della via di dicembre, come a gennaio. |
| R9 | Calendario base `calendario-30-giorni.json`: `mc-2026-12-10-virale`, `mc-2026-12-10-storia-1` e le righe «3 € per tutto il carrello». Dalla campagna: `mc-2026-12-10-storia-4` con adesivo «Guarda il feed». | minore | Il 10/12 il calendario base dice «Benvenuto su MyCity, Pane Quotidiano» (reel 18:30) e «Oggi diamo il benvenuto a Pane Quotidiano» (storia 8:00). La campagna ha tolto il benvenuto, perché è su MyCity da agosto, e la sua storia di quel giorno manda proprio a quel reel. Restano anche righe senza il +1 €, come «Consegna: 3 € per tutto il carrello.». È il M2 del primo giro, ancora aperto. | Chi tiene il calendario base: 10/12 «La prima vetrina accesa: Pane Quotidiano»; consegna «da 3 €». In alternativa, nella storia della campagna l'adesivo diventa «Altre domande?». |
| R10 | `mc-2027-01-21-storia-1` = `mc-2026-12-22-storia-4`; `mc-2027-01-22-storia-1` = `mc-2026-12-23-storia-4`; `mc-2027-01-06-storia-1` e `-2` | minore | Due storie di gennaio sono identiche, parola per parola, a due di dicembre. Il 6/1 la storia 1 ha l'adesivo «Oggi sei aperto?» e la storia 2 il sondaggio «Oggi il negozio è aperto?»: la stessa domanda due volte di fila. | Riscrivere le due storie di gennaio, per esempio «Bar, ristoranti, artigiani: chi vende qualcosa può entrare. Le catene no.» Il 6/1 la storia 1 prende l'adesivo «Altre domande?». |
| R11 | `mc-2027-01-27-feed` slide 1 e didascalia; `mc-2027-01-27-storia-3` | minore | «I prezzi li metti tu.» Il 16/1 aveva detto «Tu non devi scrivere niente» e «scriviamo noi le schede». Il fatto (`F_PREZZI`) è vero, ma «metti» fa pensare che il negoziante scriva lui. La storia 1 del 27 dice già «chi li decide? Tu.». | «I prezzi li decidi tu, e li cambi quando vuoi.» |

#### 0.5 Cosa regge al ricontrollo
- **Parole vietate:** nessuna, comprese quelle aggiunte dopo il collaudo.
- **Il paragone col 15-30%:** fuori da tutti i testi. Resta solo la domanda neutra «Lavori già con una piattaforma di consegna?».
- **Consegna:** sempre «da 3 €». Dove si parla di distanza, «fino a 5 km».
- **Abbonamenti del 23 e del 26/1:** prezzi giusti, scelta a parte.
- **La via:** a 0 il 7 e il 9/12; ogni vetrina accesa ha la nota CONTA e la nota sul consenso.
- **Gli scenari della via:**
  - con `N = 0` cambiano da soli la storia del 10/12, il 6/1 scena 3, la voce del 7/1, il 28/1 e la sua storia 2, e le riserve di gennaio vanno a 0;
  - con `N = 2` torna «Il 7 dicembre questa via era buia… La via che abbiamo acceso insieme», coerente con dicembre.
- **PIANO-PUBBLICITA.md:** il 28/1 si sponsorizza solo con più di una vetrina, e i 4 € tornano nella riserva. Il totale resta 100 €.
- **L'esempio del bonifico** (`mc-2027-01-22-feed`): consegnato giovedì 14/1, pagato lunedì 18/1. Giusto.

### 1. Primo giro: difetti gravi (7)

| N | Voce | Gravità | Prova | Correzione proposta |
|---|---|---|---|---|
| G1 | `mc-2026-12-08-campagna` slide 7 e `testo_tiktok`; `mc-2026-12-15-storia-4`; `mc-2027-01-09-feed` slide 1, didascalia, tiktok; `mc-2027-01-09-storia-3`; `mc-2027-01-15-feed` scena 3 (voce, testo), didascalia, tiktok; `mc-2027-01-15-storia-3`; `mc-2027-01-19-feed` scene 1-3, didascalia, tiktok; `mc-2027-01-19-storia-1`, `-2`, `-3`. In più CAMPAGNA.md. | grave | Testo: «Un'altra app da imparare? No: una sola, che suona quando arriva un ordine.» Codice: `APP_INSTALLABILE_ACCESA = false` (`lib/funzioni-al-lancio.ts:125`), quindi niente manifest (`app/layout.tsx:136`). La notifica del nuovo ordine parte solo dal cron `app/api/cron/send-push/route.ts`, fino a 5 minuti dopo; `mandaSubitoLaPushDelNuovoOrdine` esiste ma nessuna route la chiama. La notifica va attivata a mano in `app/seller/profile` (`PushNotificationOptIn`). C'è poi l'email «Nuovo ordine» (`lib/email/templates.ts`). Il registro (`lancio.criterio`) elenca «app installabile» fra le funzioni spente. Il 9 gennaio una nota `da_confermare` chiede di «verificare che l'app sia quella pronta prima di dirlo»: la verifica dice di no, ma il testo resta. | Testo: «Niente app da installare. Quando arriva un ordine, ti arriva un avviso sul telefono e una email.» Il reel del 19 va ripensato su un altro angolo, per esempio «Ti avvisiamo noi: sul telefono e per email». Rifare le voci del 15 e del 19 gennaio. In alternativa Nicola fa accendere l'app e la notifica immediata prima del 7 dicembre. |
| G2 | `mc-2026-12-08-campagna` slide 6; `mc-2026-12-14-storia-4`; `mc-2027-01-03-feed` slide 5; `mc-2027-01-18-feed` slide 3, didascalia, tiktok; `mc-2027-01-18-storia-3`; `mc-2027-01-25-feed` slide 5. | grave | Testi: «Tuoi. Vedi chi ti compra, e i contatti li scarichi quando vuoi.», «Li scarichi quando vuoi.», «I contatti dei clienti li scarichi quando vuoi.» Codice: `app/seller/customers/clienti.ts`, `CustomerRow = { userId, fullName, totalSpent, ordersCount, lastOrderAt, lastOrderId, firstOrderAt }`. Niente email, niente telefono. In `app/seller` l'unico CSV è l'import dei prodotti. CAMPAGNA.md stessa chiede a Nicola di verificarlo. Il paletto 2 di `prodotto.paletti` dice «visibili ed esportabili»: è una promessa del prodotto, non ancora una funzione. | Testo: «I clienti restano tuoi: vedi chi ti compra, quanto spende e l'ultimo ordine.» Il 18 gennaio la slide 3 diventa «Ogni ordine porta il nome di chi l'ha fatto. Lo vedi tu, non lo vendiamo a nessuno.» Oppure si costruisce lo scarico prima della pubblicazione. |
| G3 | `mc-2026-12-07-campagna` didascalia; `mc-2027-01-24-feed` scena 3, didascalia, tiktok; `mc-2027-01-24-storia-3`; `mc-2027-01-14-feed` slide 5; `mc-2027-01-18-feed` slide 5. Da ammorbidire anche `mc-2027-01-09-feed` slide 1 e `mc-2027-01-03-feed` slide 4. | grave | «I tuoi clienti ordinano dal telefono, anche la sera», «I clienti ordinano lo stesso.», «Dopo la chiusura i clienti ordinano», «Chi cerca a Piacenza dove ordinare trova anche il tuo negozio.» Gli ordini consegnati finora sono 0: sono frasi su cosa succede, non su cosa si può fare. «Trova anche il tuo negozio» promette un traffico che oggi non c'è. Il 3 gennaio «Ordina dal telefono, a qualunque ora» parla al cliente dentro un pezzo per il titolare. | Passare dal fatto alla possibilità: «I tuoi clienti possono ordinare dal telefono, anche la sera.» · «A negozio chiuso, i clienti possono ordinare lo stesso.» · «Il tuo negozio compare sul sito dove i piacentini possono ordinare.» Il 3 gennaio: «I tuoi clienti possono ordinare dal telefono, a qualunque ora.» |
| G4 | `mc-2027-01-14-feed` slide 2; `mc-2027-01-12-feed` scena 4; `mc-2026-12-19-storia-4`. Contro `mc-2027-01-23-feed` slide 2 e didascalia. | grave | Il 14: «Il sito del negozio, preparato da noi coi tuoi prodotti.», dentro il 10%. Il 23: «Foto e video, social, sito e scheda Google» negli abbonamenti da 100-300 € al mese. Lo stesso titolare legge «sito incluso» e nove giorni dopo «sito a pagamento». Il 12 «Dentro c'è tutto» e il 19 dicembre «con tutto dentro» allargano la promessa. | Il 14: «La tua pagina su MyCity, preparata da noi coi tuoi prodotti.» «Sito» resta solo negli abbonamenti. Il 12 e il 19: «Dentro: la pagina, la cassa, la consegna, i clienti nuovi.» |
| G5 | Il contatore: `mc-2026-12-16-campagna`, `-12-23-`, `-12-30-`; `mc-2027-01-13-feed`, `-20-feed`, `-27-feed`. Il reel `mc-2027-01-07-feed` (sponsorizzato, 15 €). Il finale `mc-2027-01-28-feed` (sponsorizzato, 4 €). | grave | Il generatore ha `N = 1` e `NOMI = ['Pane Quotidiano']`. Se nessun altro entra, sei pezzi di fila mostrano la stessa vetrina, e per un titolare diffidente una via vuota è la prova che non conviene. Il 28 gennaio «La via che abbiamo acceso insieme»: con N = 1 «insieme» vuol dire solo Pane Quotidiano, già su MyCity da agosto. PIANO-PUBBLICITA.md lo sponsorizza perché «mostra i colleghi che sono già entrati». | Il post del mercoledì esce solo se N è cresciuto. Se no, al suo posto una domanda frequente. Il 28 gennaio con N ≤ 1: testo «La prima vetrina è accesa. La seconda può essere la tua.», senza sponsorizzazione. Il 7 gennaio scena 3 con N ≤ 1: voce «Questa è la via di MyCity. La prima vetrina è accesa: la prossima può essere la tua.» |
| G6 | `mc-2027-01-06-feed` scena 3; `mc-2027-01-07-storia-2`; `mc-2027-01-28-storia-2`. | grave | Se Pane Quotidiano non dà il consenso, N scende a 0. Il generatore cambia i reel e i post, ma lascia questi testi: «Restano accese le vetrine di MyCity.», «la via di MyCity, ancora accesa», «Il 7 dicembre la via era buia. Oggi non più.» A via buia direbbero il falso. La card #294 non li elenca. | Una seconda versione per N = 0, scritta in `da_confermare`. Per esempio: «La via di MyCity è ancora buia: la prima vetrina può essere la tua.» Il 28: «Il 7 dicembre la via era buia. La prima vetrina può accenderla un negozio come il tuo.» Aggiungere i tre pezzi alla card #294. |
| G7 | `mc-2026-12-07-campagna`, il reel del lancio (sponsorizzato, 21 €). | grave | Scena 1, testo e voce: «Piacenza ha acceso le luci di Natale.» Nei primi 1,5 secondi non c'è il titolare e non c'è tensione: un negoziante di 55 anni scorre oltre. Le scene 5-7 dicono quanto costa, chi fa il lavoro e di chi sono i clienti. Il guadagno, cioè «i clienti possono ordinare anche a negozio chiuso», c'è solo nella didascalia. | Scena 1: testo «Il 6 gennaio queste luci si spengono.», sotto «Per chi ha un negozio a Piacenza». Scena 4: voce «Questa è la via di MyCity: qui si ordina dal telefono, anche a negozio chiuso.»; testo «Questa è la via di MyCity.»; sotto «Qui si ordina anche a negozio chiuso.» Rifare la voce. |

### 2. Primo giro: difetti minori (18)

| N | Voce | Gravità | Prova | Correzione proposta |
|---|---|---|---|---|
| M1 | Tutte le `mc-2026-12-*-storia-4` (26), più `mc-2026-12-16/23/30-campagna`. | minore | `social.ritmo` dice «2-3 storie e un contenuto nel feed». Il calendario base di dicembre ne ha già 3 al giorno più un feed. La campagna aggiunge una quarta storia alle 21:00, mezz'ora dopo la terza del base, e un secondo post il mercoledì. | Far prendere alla storia 4 il posto della storia 3 del base, e al post del mercoledì il posto del feed del giorno. Oppure chiedere l'ok di Nicola per 4 storie. |
| M2 | Calendario base `calendario-30-giorni.json`, stesso profilo, stessi giorni. | minore | Contiene «3 € per tutto il carrello» in più pezzi. La campagna dice giusto «da 3 €» (`consegna.promessa`: +1 € per ogni negozio in più, +1 € sotto i 10 €). Sullo stesso profilo le due cose si contraddicono. | Correggere il base in «da 3 €», o togliere quei pezzi nei giorni della campagna. |
| M3 | `mc-2026-12-08-campagna` slide 2. | minore | A dicembre non si dice mai che il 10% vale «anche sui clienti che avevi già» (`pricing.commissione`). Gennaio lo dice il 12, il 14 e il 18. Chi entra a dicembre lo scopre dopo. | Slide 2, sotto: «Su tutto quello che passa da MyCity, anche dai clienti che avevi già.» |
| M4 | `mc-2027-01-22-storia-1`; `mc-2027-01-25-feed` didascalia. | minore | «Quando arrivano i soldi? Ogni lunedì, con un bonifico.» Manca «per le consegne della settimana prima», come nel fatto `pagamenti.bonifico-contanti-al-negozio`. | «Ogni lunedì, con un bonifico, per le consegne della settimana prima.» Aggiungere «per ora»: la regola cambia quando si accendono i pagamenti con carta. |
| M5 | `mc-2027-01-22-feed` slide 4. | minore | «Il 10% su quello che vendi tramite MyCity. Nient'altro.» In `pricing.commissione` la formula sull'IVA è sospesa finché non risponde il commercialista. | Togliere «Nient'altro», o tenerlo con una nota `da_confermare` sull'IVA. |
| M6 | `mc-2026-12-08-campagna`; `mc-2026-12-19-storia-4`; `mc-2027-01-12-feed` e le sue tre storie; `mc-2027-01-14-feed` e le sue tre storie. | minore | L'unica fonte del 15-30% è il riassunto della ricerca (CONTESTO_BUSINESS.md riga 38). «Le grandi piattaforme» è pubblicità comparativa. | Nota `da_confermare`: serve l'ok di Nicola, e una fonte pubblica citabile. |
| M7 | `mc-2026-12-08-campagna` (13:00); `mc-2027-01-06-storia-1`, `-2`; `mc-2027-01-03-feed` slide 1; `mc-2027-01-02-feed` scena 1. | minore | L'8 dicembre è l'Immacolata: alle 13:00 il titolare è al banco, col negozio pieno. Il 6 gennaio, Epifania: «Il tuo negozio resta aperto». Il 3 gennaio «Dopo le feste in negozio si respira» cade nel primo weekend dei saldi. Il 2 gennaio «Gennaio arriva.» è già gennaio. | Carosello dell'8 alle 20:30 o il 9 alle 13:00. Il 6: «Domani si riparte.» Il 3: «Dopo le feste arriva gennaio.» Il 2: «Gennaio è arrivato.» |
| M8 | `mc-2026-12-13-storia-4`; `mc-2027-01-09-storia-2`; `mc-2026-12-20-storia-4` e `mc-2027-01-02-storia-2`. | minore | Il 13 dicembre, «Un cliente ti ha mai chiesto di portargli la spesa a casa?», ha solo «Sì, spesso» e «Ogni tanto»: manca il no. Il 9 gennaio, «Il sabato lavori più di tutti?», ha «Sì» e «Più la domenica», che vale per pochi negozi. Il 20 dicembre e il 2 gennaio fanno la stessa domanda su gennaio, con le stesse due risposte. | Aggiungere «Mai». Il 9: «Sì» e «No, un altro giorno». Il 2 gennaio, una domanda nuova; quella del 29 gennaio, «Com'è andato il tuo gennaio?», va bene come chiusura. |
| M9 | `mc-2027-01-02-feed` scena 4 (4,36 s di voce contro 4,0 scritti); `mc-2027-01-07-feed` scena 3 (4,52 contro 4,5); `mc-2027-01-15-feed` scena 1 (2,72 contro 2,5); `mc-2027-01-21-feed` scena 1 (2,14 contro 2,0). Il reel del 7 dicembre. | minore | Il motore allunga la scena a voce + 0,3 s (`motore.js`, circa riga 381), quindi niente viene tagliato, ma le durate scritte sono sbagliate. Il reel del 7 dicembre dura circa 26,7 s (voci 24,3 + 8 × 0,3), non i «28 secondi» scritti in CAMPAGNA.md, PIANO-PUBBLICITA.md e nelle card. | Allineare le durate scritte alle voci. Scrivere «27 secondi» nei tre documenti. |
| M10 | `mc-2026-12-11-storia-4`; `mc-2027-01-17-storia-3`. | minore | 15 parole contando gli spazi, cioè al limite. Diventano 16 se si separano gli apostrofi. | Togliere una parola a ciascuna. |
| M11 | CAMPAGNA.md; card #293 e #294. | minore | CAMPAGNA dice che il rilancio del 7 gennaio esce «la mattina dopo»; il calendario ha `mc-2027-01-07-feed` alle 13:00. La lista dei pezzi da rifare in CAMPAGNA ha solo dicembre: mancano `01-06-feed`, `01-06-storia-3`, `01-07-feed`, `01-07-storia-3`, i feed e le storie 2 del 13, 20 e 27, `01-28-feed`, `01-28-storia-2`. La card #294 non nomina il reel del 6 gennaio. La card #293 conta solo dicembre (9 foto, 5 clip). Gennaio ne chiede altre 90 e 36. | Mettere CAMPAGNA alle 13:00 o spostare il reel alle 7:30. Completare la lista. Aggiungere il 6/1 alla #294 e il conto di gennaio alla #293. |
| M12 | `foto_ai` e `video_ai` di gennaio. | minore | 90 foto da 24 descrizioni diverse: quella della porta a vetri torna 12 volte. 36 clip da 14 descrizioni. | Variare le descrizioni: almeno una ogni tre pezzi. |
| M13 | `mc-2026-12-16-storia-4`, `-23-`, `-30-`. | minore | Mostrano il nome di Pane Quotidiano con la sola nota generica «via.nomi = i loro nomi, solo col consenso scritto». I post dello stesso giorno hanno anche la nota che lega il nome al sì del titolare di Pane Quotidiano. | Copiare nelle tre storie la nota sul consenso di Pane Quotidiano dei post. |
| M14 | `gennaio-riserve.json`, i 3 `testo_tiktok`. | minore | «I negozi… entrati finora. Il prossimo sei tu?» stona con una via buia: non ci sono negozi entrati. | «La via è ancora buia. La prima vetrina può essere la tua.» |
| M15 | `mc-2027-01-06-feed` scena 3. | minore | «Restano accese le vetrine» al plurale con N = 1. | Far cambiare il testo al generatore: «Resta accesa la vetrina di MyCity.» |
| M16 | `mc-2026-12-10-storia-4`. | minore | «La prima vetrina accesa è Pane Quotidiano. Benvenuto su MyCity!» Pane Quotidiano è su MyCity da agosto: il benvenuto suona falso a chi lo sa. | «La prima vetrina accesa è Pane Quotidiano.» |
| M17 | `mc-2026-12-31-storia-4` (21:00). | minore | La sera di Capodanno si chiede di scrivere ENTRO. Il titolare è a cena, e il tono sembra da agenzia. | Un augurio senza richiesta: «Buon anno da MyCity. Ci sentiamo a gennaio.» |
| M18 | CAMPAGNA.md, la tabella delle cinque domande. | minore | Alla domanda «si vede in cassa entro 2-4 settimane?» la risposta gira intorno alla domanda. | Rispondere chiaro: «Non lo promettiamo. Il primo ordine dipende dai clienti del negozio.» |

### 3. Primo giro: cosa reggeva
- **Parole vietate:** non c'è mai «zero commissioni», «tecnologia», «AI», «concorso» o «nomina».
- **Consegna:** sempre «da 3 €». Dove si parla di distanza, sempre «fino a 5 km».
- **Nomi di negozi:** solo Pane Quotidiano.
- **La via:** a 0 il 7 e il 9 dicembre. Ogni vetrina accesa ha la nota CONTA.
- **Abbonamenti del 23 e del 26 gennaio:** prezzi giusti (Base 100, Business 200, Premium 300 € al mese; primo mese 50, 100, 150 €; nessun vincolo; disdetta con 30 giorni). Sono presentati come scelta a parte: «Stare su MyCity non li richiede», «Stare su MyCity è gratis».
- **Coerenza con dicembre:** il 28 gennaio («Il 7 dicembre la via era buia») torna col reel del 7 dicembre, finché N ≥ 1.
- **Il 10% su tutto:** a gennaio, il 12, il 14 e il 18 dicono chiaro «anche sui clienti che avevi già».
- **Le date d'esempio del bonifico** (`mc-2027-01-22-feed` slide 3) sono giuste.
- **Gli orari:** 13:00 è la pausa pranzo, 20:30 e 21:00 sono dopo la chiusura. Vanno bene per chi sta 10-12 ore al banco, tranne i casi di M7 e M17.
- **Le voci:** tutti i testi in `durate.json` coincidono con le righe `voce` del calendario.
- **Il budget:** 21 + 15 + 10 + 15 + 20 + 4 + 15 = 100 €, e i giorni della settimana sono giusti.
- **Le card:** la #292 conta giusto (31 pezzi, 26 storie, 9 reel di gennaio). La #293 conta giusto dicembre (9 foto, 5 clip).
- **Le descrizioni delle foto** sono pulite: nessuna chiede nomi o insegne di negozi veri.

### 4. Primo giro: il programma di controllo
Tre giri, tutti verdi (uscita 0), dalla cartella `creativi/studio-social`:

```
node controlla-calendario.mjs ../../consegne/social/mycity/calendario-campagna-dicembre-2026.json --aggiunta
  -> VERDE · 31 voci · 26 giorni · 1 reel con voce
node controlla-calendario.mjs ../../consegne/social/mycity/calendario-gennaio-2027.json --da 2027-01-02 --a 2027-01-31 --campagna mycity-2027-01
  -> VERDE · 120 voci · 30 giorni · 9 reel con voce
node controlla-calendario.mjs ../../consegne/social/mycity/gennaio-riserve.json --da 2027-01-02 --a 2027-01-31 --campagna mycity-2027-01 --riserve
  -> VERDE · 3 voci
```

Il programma non vede nessuno dei 7 gravi: controlla la forma (parole, orari, note, numero di pezzi), non se una frase è vera sul sito.

### 5. Primo giro: le prove nel codice
Copia in sola lettura del marketplace, commit `aa6954b` del 2026-12-03 22:22.
- `lib/funzioni-al-lancio.ts:125`, cioè `export const APP_INSTALLABILE_ACCESA: boolean = false;`
- `app/layout.tsx:136`, cioè `const MANIFEST = APP_INSTALLABILE_ACCESA ? { manifest: '/manifest.json' } : null;`
- `app/api/cron/send-push/route.ts`: la notifica del nuovo ordine parte solo dal cron, fino a 5 minuti dopo.
- `components/PushNotificationOptIn.tsx`: usato in `app/seller/profile/page.tsx`. La notifica va attivata a mano.
- `app/seller/customers/clienti.ts`: `CustomerRow` senza email e senza telefono. In `app/seller` non c'è nessuno scarico CSV dei clienti.
- `creativi/studio-social/motore.js`, circa riga 381: `const d = dv ? Math.max(1.4, dv + 0.3) : Math.max(1.6, Number(sc.durata) || 2.5);`

### 6. Primo giro: cosa non ho potuto verificare
- Se il sito pubblicato è più avanti della copia `aa6954b`.
- Se la notifica del browser si registra anche senza il manifest.
- I nomi dei gruppi di titolari su Meta e quanto costa un messaggio.
- Il giorno in cui si spengono le luci di Natale e l'inizio dei saldi 2027: vanno confermati col Comune e con la Regione.
- Il regime dell'IVA sul 10%.
- Le foto e le clip generate, e i reel montati.
- Il parere legale sulla pubblicità comparativa.

File collaudati: `consegne/social/mycity/calendario-campagna-dicembre-2026.json`, `consegne/social/mycity/calendario-gennaio-2027.json`, `consegne/social/mycity/gennaio-riserve.json`, `consegne/social/campagne/2027-01-piacenza-accesa/CAMPAGNA.md`, `consegne/social/campagne/2027-01-piacenza-accesa/PIANO-PUBBLICITA.md`, le voci in `creativi/studio-social/voci/mc-2026-12-07-campagna/` e `mc-2027-01-{02,04,07,12,15,19,21,28,31}-feed/`, le card #292, #293, #294 e #296 in `MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md`. Non ho corretto niente.
