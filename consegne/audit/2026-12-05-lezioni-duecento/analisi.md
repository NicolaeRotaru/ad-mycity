---
tipo: analisi
data: 2026-12-05 23:00
chi: AD, su richiesta di Nicola del 5/12 sera
argomento: tutte le sessioni aperte per riparare «200 difetti» del sito (27/11, 28/11, 4/12)
---

# Come riparare 200 difetti spendendo meno: cosa insegnano le tre campagne

**In due righe:** il 4/12 un difetto chiuso è costato circa 25 $, perché quasi metà delle voci erano già fallite prima.
Ho messo nella catena il filtro che le toglie e il pezzo che non perde i difetti visti dal collaudo; restano tre scelte tue.

## In parole semplici
Questo documento guarda tutte le sessioni aperte per riparare «200 difetti» del sito, e dice dove sono andati i soldi.
Le campagne sono tre: 27/11, 28/11 e 4/12. Il 28/11 ha chiuso un difetto ogni 6-8 $ circa, il 4/12 uno ogni 25 $ circa.
La differenza non viene da chi ripara: viene da **quali difetti** gli diamo.
Il 4/12, 75 voci su 183 (il 41%) erano già fallite in una campagna di prima: se n'è chiusa una sola.
Per esempio: una voce sulle migrazioni del rilascio era stata tentata dieci volte, e aspetta sempre un tuo gesto su GitHub.
Ho aggiunto alla catena il filtro che toglie queste voci prima di dividerle, e un secondo pezzo che non perde più i difetti visti dai collaudatori.

## Cosa cambia per te
La prossima campagna parte solo con voci che un riparatore può davvero chiudere.
Le voci già fallite arrivano a te in una lista, con il perché scritto, invece di tornare ai riparatori.
Con le misure del 4/12 vuol dire circa 290 $ risparmiati su circa 710, e il costo per difetto chiuso da circa 25 $ a circa 16 $.
Se firmi anche le tre scelte del capitolo 6, la stima scende verso 9-10 $ a difetto chiuso.

## Cosa devi fare
- Guardare la richiesta di unione della macchina con i due pezzi nuovi, e unirla se ti va bene.
- Scegliere sulle tre proposte del capitolo 6: le prove comuni, i nomi delle migrazioni, la prova della sessione unica.
- Quando vuoi, rispondere alla lista delle voci che aspettano te: oggi sono 75 voci già tentate, più 63 con una domanda.

## Cosa non ho verificato
- Il costo delle regie quarta e quinta del 4/12: il loro contatore non si leggeva. Il totale di circa 710 $ è quindi un minimo.
- Il costo esatto della campagna del 27/11: dal diario della regia sono circa 300 $, non riletti sessione per sessione.
- Che le voci chiuse il 28/11 reggano tutte: il registro ne mostra solo 7 riaperte su 255 chiuse nei due giorni, ma nessuno le ha ricollaudate.
- Le stime del capitolo 8 sono proiezioni dalle misure del 4/12, non prove: la prossima campagna le confermerà o le smentirà.

---

## 1. Le tre campagne in numeri

| Campagna | Come era fatta | Spesa | Voci date | Chiuse | Costo per chiusa |
|---|---|---|---|---|---|
| 26/11, «tutti senza Nicola» (la base dei 200) | 3 onde in sessioni separate, 7 regie | circa 1.000 $ (stima) | 341 lavorate | 97 + 15 già a posto | circa 10 $ |
| 27/11, «i 200» | 12 riparatori e 3 collaudatori in sessioni separate | circa 300 $ (dal diario) | 174 | 0 unite | — |
| 28/11, «Difetti riparati» | **una sessione sola**, con dentro 12 corsie poi 5, collaudo solo sulle voci delicate | 801 $ (letto) | 217 più 31 di cucitura | 105 + 31 già a posto | circa 6 $ (circa 8 $ contando il 27/11) |
| 4/12, «200 difetti esatti» | 21 riparatori, 6 collaudatori, 2 controllori, 7 regie, tutti in sessioni separate | almeno 710 $ | 183 | 27 + 4 già a posto | circa 23-26 $ |

Il 27/11 si è fermato dopo che i dodici riparatori avevano finito. Il controllo dei permessi non lasciava alla regia aprire sessioni sul sito, e il collaudatore K01 non poteva scaricarlo. È rimasto fermo più di 11 ore.
Il suo lavoro non è andato perso del tutto: 121 note con le correzioni scritte sono entrate nella campagna del 28/11.
Per questo il 28/11 va letto insieme al 27/11: circa 1.100 $ per 136 voci chiuse, circa 8 $ l'una.

Il registro del sito oggi ha 753 voci aperte: 4 bloccanti, 97 gravi, 652 minori.

## 2. Dove sono finiti i soldi del 4/12

### 2.1 Metà della spesa su voci che non si potevano chiudere
Ho diviso le 183 voci del 4/12 secondo quello che le campagne di prima avevano già scritto su ognuna.

| Gruppo | Voci | Chiuse | Cosa è successo |
|---|---|---|---|
| A · una campagna di prima l'aveva già scritta «scelta di Nicola» o «non è codice» | 72 | 1 | 28 sono tornate «scelta di Nicola», 9 «non è codice», 17 a metà, 13 col file di un altro |
| B · due tentativi falliti o più | 3 | 0 | |
| C · un tentativo fallito | 6 | 1 | restano dentro: un tentativo solo non basta a toglierle |
| D · mai tentata | 102 | 25 | una su quattro si chiude |

In pratica, i gruppi A e B sono 75 voci con una chiusura. A circa 3,9 $ per voce data, sono circa 290 $ spesi per un difetto.
Una voce del gruppo A era stata tentata dieci volte. Ogni volta un riparatore leggeva il codice, scopriva che serviva una tua scelta, e lo riscriveva.

**Perché è successo.** La regola «dopo due giri falliti la voce va a Nicola» esiste dal 15/11, ma era solo scritta.
Il programma che sceglie le voci guardava un campo solo, «domanda per Nicola». Quando un riparatore scrive «serve Nicola», quel campo resta vuoto.
Così la voce sembrava di nuovo lavorabile alla campagna dopo.

### 2.2 Le voci mai tentate: una su quattro si chiude, e il perché delle altre
Delle 102 voci mai tentate se ne sono chiuse 25. Delle altre, 48 si sono fermate per un motivo che si ripete:

| Perché si sono fermate | Voci |
|---|---|
| la correzione giusta fa cadere una **prova comune**, cioè una prova che usa file di più sessioni e che non è di nessuno | 18 |
| serviva una **migrazione** del database, vietata nelle onde 1 e 2 | 15 |
| serviva un file di un'altra sessione | 7 |
| altro (da leggere voce per voce) | 7 |
| serviva un segreto o un'impostazione | 1 |

Le prove comuni e le migrazioni da sole sono 33 voci: un terzo delle mai tentate.
Tutte e due hanno già una soluzione provata. Le prove comuni: con la tua firma del 24/11, l'onda dei 700 ha chiuso 7 voci su 11 a circa 3 $ l'una.
Le migrazioni: il 28/11 la sessione unica ne ha scritte 13, con i nomi 999za, 999zb e seguenti.

### 2.3 Il collaudo: dove si guadagna i soldi che costa
Il collaudo del 4/12 è costato circa 109 $ per circa 85 giudizi, circa 1,3 $ l'uno.
Sui gravi ha fermato molto: su 26 riparazioni ne reggevano 10, 10 erano a metà e **6 rompevano altro**.
Sui minori ha fermato meno: su 20 ne reggevano 17, una era a metà e **2 rompevano altro**.
Le 8 riparazioni che rompevano altro sarebbero arrivate sul sito. Il collaudo serve, e va tenuto anche sui minori.

### 2.4 Le spese di contorno
- **Le figlie oltre il tetto.** Nell'onda 1, 8 riparatori su 12 hanno passato il tetto di 25 $. R02, R05, R07 e R08 sono arrivati fra 36 e 42 $. Il costo arriva in ritardo nel contatore, e la figlia se ne accorge tardi.
- **Le regie.** Sette regie in 13 ore. Ognuna è passata la mano fra 225 e 392 mila token di storia. Il costo misurato è circa 46 $, più le due regie senza contatore.
- **I permessi.** Il 4/12 sono state negate la spinta sul sito, la spinta forzata del ramo di R18 e l'accesso al sito della regia quarta. Ogni rifiuto ha chiesto un giro dell'AD, che ha fatto le unioni a mano.
- **I difetti nuovi.** Lavorando sono nati 116 difetti nuovi nel registro, contro 27 chiusi. Quasi tutti c'erano già: li hanno visti i riparatori strada facendo.

### 2.5 Un buco della catena: i difetti visti dai collaudatori sparivano
I collaudatori K04, K05 e K06 hanno scritto 18 difetti nuovi in un campo che nessun programma leggeva. Cinque erano gravi.
Uno: in una contestazione carta parziale vinta, il fattorino non riprende la sua parte e perde 1,50 € per sempre.
Il formato del collaudo non aveva un posto per loro, e nessun programma li ha portati nel registro.

*Correzione del 2026-12-06 01:30.* Avevo scritto che non erano mai entrati nel registro: non è vero per 13 su 18.
La regia li aveva ricopiati a mano il 5/12, nella sua richiesta di unione. Ne erano rimasti fuori 5.
Due erano veri sul sito e sono entrati nel registro il 6/12; uno è grave: chi cancella l'account mentre paga con la carta viene addebitato e l'ordine non nasce.
Uno è la stessa voce di R13-001, ancora aperta. Due erano rotture di un tentativo bocciato, mai arrivato sul sito.
Il buco del formato resta vero: ricopiando a mano se n'è perso uno grave.

## 3. Perché il 28/11 ha reso tre volte di più
Il 28/11 una sessione sola ha lavorato 248 voci con corsie interne, come fa il cantiere della macchina. Sei differenze contano.
1. **Le migrazioni erano permesse**, con i nomi nuovi 999za, 999zb. Il 4/12 erano vietate, e 15 voci mai tentate si sono fermate lì.
2. **Le prove comuni avevano un padrone**: la sessione stessa. Nessuna voce si è fermata perché una prova «non era di nessuno».
3. **Un contenitore solo**: una installazione dei pacchetti, una copia del sito, nessun permesso fra sessioni da chiedere.
4. **Il collaudo dove serve**: tre giri di collaudo indipendente sulle voci di soldi, account e password; sugli altri la prova che torna rossa se si toglie la correzione.
5. **Le note del 27/11**: 121 voci avevano già la correzione scritta. Questo spiega una parte del vantaggio, non tutto.
6. **Nessuna regia da passare di mano**: la sessione è arrivata a 574 mila token su un milione, senza passaggi.

Il prezzo della sessione unica è la rilettura: 2,7 miliardi di token riletti dalla memoria per 801 $.
Il vantaggio pesa più del prezzo, ma è una misura sola, con voci in parte già preparate. Per questo la propongo come prova, non come regola.

## 4. Cosa ha funzionato e va tenuto
- **Un file, un padrone, deciso dal programma.** Il 4/12 l'unione di 12 rami ha dato zero conflitti, due volte.
- **Chi ripara non collauda, e il controllore dopo l'unione.** Il 4/12 ha fermato 8 riparazioni che rompevano altro prima del sito. C02 ha guardato 107 file su 107.
- **La prova che torna rossa togliendo la correzione** (la «rimessa»). Su tre chiusure scelte a caso rilanciate su main dopo l'unione, tre verdi.
- **La regia leggera che giudica dal ramo e dal referto**, senza rileggere le trascrizioni.
- **Le domande per te in un file solo**, senza fermare il lavoro.

## 5. I due anelli aggiunti alla catena (fatto, nella richiesta di unione)

**Anello 1 · il vaglio dei già tentati.** Prima di dividere le voci, il programma legge cosa hanno scritto le campagne di prima.
Una voce già scritta «scelta di Nicola», «serve Nicola», «non è codice» o «fuori dal codice» resta fuori. Resta fuori anche con due tentativi falliti.
«Fallito» vuol dire: a metà, oppure riparata e poi fatta cadere dal collaudo o dal controllore.
Non contano i giri in cui nessuno ci ha provato davvero, come «non fatto» o «senza referto». Non conta nemmeno «ferma sul file di un altro»: dipende da come si dividono i file, e la correzione spesso è già scritta.
Lo stesso tentativo copiato due volte nel registro conta una volta sola.
Le voci tolte vanno nella lista per te, ognuna col suo perché. Rientrano in due modi: quando rispondi, o quando una condizione cambia, per esempio se firmi le prove comuni.
Sul registro di oggi il vaglio toglie 75 voci da 538 lavorabili, fra cui i 3 bloccanti, che aspettano gesti tuoi su GitHub e Vercel.

**Anello 2 · i difetti visti dai collaudatori entrano nel registro.** Il collaudo ha adesso un campo per i difetti nuovi, con le stesse regole del riparatore.
Il programma che chiude la campagna li scrive nel registro. Se un collaudatore li scrive sotto un altro nome, il controllo diventa rosso invece di perderli.

Tutti e due hanno le prove (13 casi, presi da quello che è successo il 4/12) e 11 mutazioni che le fanno diventare rosse se qualcuno toglie il pezzo.
Le 83 prove di prima del programma restano verdi.

**Il collaudo dei due anelli.** Un collaudatore che non li aveva costruiti li ha provati a rompere, e ha trovato due difetti gravi.
Il primo: rilanciare la chiusura della campagna un altro giorno ricopiava ogni esito con la data nuova, e il vaglio contava la copia come secondo tentativo.
Con la copia, le voci tolte salivano da 77 a 130, e le gravi da riparare scendevano da 56 a 19. Era proprio il passo previsto per recuperare i 18 difetti persi del 4/12.
Il secondo: il controllo dei nomi dei campi era una lista di parole. Lasciava passare «scoperte» e faceva rosso «campionati»; adesso guarda la forma dell'elenco, sotto qualunque nome.
Sui 74 collaudi veri delle campagne passate il controllo nuovo ne colpisce 4: i tre del 4/12 e uno del 12/11 con 24 difetti rimasti dentro le voci.
Ho corretto anche quattro minori. «Ferma sul file di un altro» non conta più come fallimento, e le note scritte a parole si leggono.
Un difetto scritto come frase non fa più cadere il controllo. Il nome del collaudatore davanti al verdetto non lo nasconde più.
Due minori restano aperti, in due schede: la risposta di Nicola non resta sulla voce, e due collaudatori che vedono lo stesso difetto con parole diverse fanno due voci.
Il referto intero è `collaudo-anelli.md`, nella stessa cartella.

## 6. Le tre scelte che toccano a te

**Scelta 1 · le prove comuni, una volta per tutte.** Oggi ogni volta serve la tua firma, e senza firma la voce si ferma.
Propongo una regola fissa: il riparatore può adattare una prova comune, a due condizioni controllate dal collaudo.
La prova adattata non deve diventare più debole, e deve tornare rossa togliendo la correzione. È esattamente quello che K06 ha controllato su R16-004 il 5/12.
Cosa sblocca: 18 voci del 4/12, e le 9 voci già riparate su rami a parte che aspettano la tua firma. **La mia raccomandazione: sì.**

**Scelta 2 · i nomi delle migrazioni oltre 999zz.** Il sito accetta nomi come 999zr, con una lettera sola dopo 999z.
Ne restano nove liberi, da 999zr a 999zz: non bastano per 12 sessioni. Per questo le campagne vietano le migrazioni nelle onde.
Propongo di accettare due lettere (999zra, 999zrb…), che restano in ordine. È una modifica piccola in tre file del sito, più il programma che dà a ogni sessione la sua lettera.
Cosa sblocca: 15 voci del 4/12, e l'«onda delle migrazioni» promessa il 27/11 e il 4/12 e mai partita. **La mia raccomandazione: sì.**

**Scelta 3 · la prova della sessione unica.** Propongo la prossima campagna fino a circa 150 voci in **una sessione sola con corsie**, come il 28/11.
Dentro restano tutti i controlli: un padrone per file, collaudatori nuovi per ogni giro, e un controllore in una sessione separata dopo l'unione.
Il cancello, scritto prima: se chiude a 12 $ o meno per difetto, diventa la regola fino a 150 voci. Sopra i 15 $ si torna alle sessioni separate.
**La mia raccomandazione: sì, come prova.** Resta vero che le sessioni separate servono quando conta l'orologio più dei soldi.

Una cosa che **non** propongo: togliere il collaudo sui minori. Ha fermato 2 riparazioni su 20 che rompevano altro: il risparmio sta altrove.

## 7. La catena per la prossima campagna da 200, passo per passo

| Passo | Chi lo fa | Cosa controlla | Nuovo? |
|---|---|---|---|
| 1. Il perimetro | programma | toglie riservate, domande, **già tentate**, voci senza file | il vaglio è nuovo |
| 2. La lista per te | AD | le voci tolte, col perché, in un file solo, prima del via | |
| 3. Il preventivo | AD, dalle misure | una voce mai tentata si chiude una volta su quattro: il numero dei chiusi attesi viene da lì | il tasso per gruppo è nuovo |
| 4. La divisione | programma | un file un padrone, gravi prima, lotti da 16 al massimo | |
| 5. I riparatori | sessioni o corsie | una voce per commit, prova che torna rossa, niente file altrui | |
| 6. La guardia e il referto | programma | il ramo tocca solo i suoi file, la prova è vera, la testa è quella provata | |
| 7. Il collaudo | sessione nuova, chi non ha riparato | tutti i gravi con due lenti su soldi, dati e permessi; i minori senza campione fino a 40 | i difetti visti entrano nel registro |
| 8. L'unione e le prove sull'albero unito | AD o regia | zero conflitti attesi, prove di tutto il sito | |
| 9. Il controllore | sessione nuova | il ramo unito, le voci rosse, i difetti nati | |
| 10. Il registro | programma | chiude solo ciò che regge, dopo la tua unione | |
| 11. La misura | regia | la riga dei costi in misure.json prima del registro | |

## 8. Il conto: quanto costerebbe la prossima campagna
Sono stime dalle misure del 4/12, non prove.
- **Con il solo vaglio:** le stesse 102 voci mai tentate, circa 400 $, circa 25 chiusi. Circa 16 $ a chiusa invece di circa 25 $.
- **Con le scelte 1 e 2:** si sbloccano circa 33 voci ferme. Se ne regge circa la metà, sono circa 16 chiusi in più. Circa 42 chiusi per circa 420 $, circa 10 $ l'uno.
- **Con la scelta 3:** se la sessione unica ripete il 28/11, il costo può scendere verso 6-8 $. È la misura da fare.

Per arrivare davvero a 200 chiusi servono anche le tue risposte. Oggi aspettano te 75 voci già tentate e 63 domande: sono 138 voci che nessun riparatore può chiudere da solo.

---

## Dettagli tecnici
- Fonti: `consegne/riparazioni/2026-11-27-duecento/REGIA.md`, `2026-11-28-onda3/` (sessione `session_015BmpnZdtX63kL2oekrqMUs`, «Difetti riparati», `usage.cost_usd` 801,22, 2.668.975.344 token letti dalla cache), mycity#384 e #385, `2026-12-04-duecento/REGIA.md` e `decisioni.json`, `cervello/riparazione/misure.json`, AD del 4/12 `session_015BmpnWREw2a8k2ZGDnLCY7` (42,08 $).
- Le misure si rifanno con `node consegne/audit/2026-12-05-lezioni-duecento/misura.mjs` (scrive `fatti.json`). Le classi A-D usano le funzioni del programma (`tentativiDi`), saltando il campo `riparazione_05_12` della campagna stessa.
- Il 4/12 spesa: onda 1 465,66 $ (riparatori 337,62 · collaudatori 81,88 · C01 12,27 · regie 33,89), onda 2 202,77 $, AD 42,08 $. Le regie quarta e quinta non hanno contatore. Costo per voce data: circa 710/183 = 3,9 $.
- Il 26/11 e il 28/11 nel registro: `riparazione_26_11` 186 voci (125 riparate, 32 già a posto, 4 riaperte), `riparazione_27_11` 155 (103 riparate, 30 già a posto, 4 riaperte; è il campo scritto dalla sessione del 28/11).
- Anello 1: AR-1428, `classifica` in `cervello/riparazione-sessioni.mjs` (`tentativiDi`, `perchéGiaTentata`, `TETTO_TENTATIVI` = 2, `fuori.gia_tentate`, `perche_gia_tentate` in `perimetro.json`, opzione `--anche-ritentate`; `--risposte` rimette dentro le chiavi risposte).
- Anello 2: AR-1429, `regoleCollaudo` e `applica` nello stesso file, campo `nuovi_difetti_visti` in `cervello/riparazione/LEGGIMI-collaudo.md`. Rilanciare `applica` sulla cartella del 4/12 ora si ferma su K04, K05, K06 finché il campo non è rinominato e messo in forma: è voluto.
- Prove: `node --test cervello/test/riparazione-vaglio.test.mjs` (13), `node --test cervello/test/riparazione-sessioni.test.mjs` (83), `node cervello/non-vacuita.mjs --difetti AR-1428,AR-1429` (11 mutazioni). Collaudo: D1 e D3 gravi, corretti; D2, D4, D6, D7 minori, corretti; D5 e D8 minori, nelle schede nuove; D9 coperto dalle mutazioni nuove. Le prove della campagna del 12/11 (`officina-minima`, `collaudi-guardati-insieme`) restano verdi: i difetti scritti dentro le voci di un collaudo sono un avviso, non un rosso, per non fermare la chiusura delle campagne vecchie.
- Perimetro di oggi su main del sito (`--profilo tutto`): 753 aperti, 463 lavorabili (56 gravi, 407 minori); fuori 131 riservate, 63 domande, 75 già tentate, 21 senza percorso. Con `--anche-ritentate`: 538.
- Scelta 2: `NAME_RE` in `tests/unit/migrations-integrity.test.ts:22` e `scripts/check-migration-drift.mjs:51` del sito; nel programma `eMigrazione`, `numeroMigrazione`, `massimaMigrazione` e le fasce di `dividi` (AR-1194, aperto). Oggi `eMigrazione` non riconosce i nomi con lettere: una 999zr nuova passa la guardia come file nuovo qualsiasi.
- Recupero dei 18 nati dei collaudi del 4/12 (K04 3, K05 9, K06 6), fatto il 2026-12-06 01:24 con `recupera-nati.mjs` in questa cartella, riletti su mycity main c7737203. 13 erano già nel registro dalla PR #1216 (fonte «nato dal collaudo 2026-12-04-duecento · K0x»). Scritti come voci nuove K05.1 (grave) e K05.4 (minore). K06.1 è la voce di R13-001; K06.0 e K06.3 rompevano il tentativo di R13-001 e R13-002, che non è sul sito (in `lib/agenzia/rapporto.ts` non c'è `SEGNALE_DI_VOTO`, `nomi-di-persona.ts` è fermo al 28/11): sono finiti come avvertenza nella descrizione di quelle due voci aperte. I file dei collaudi restano com'erano: sono la storia della campagna, e riscriverli in `nuovi_difetti_visti` farebbe riscrivere a `applica` 13 voci con titoli diversi.
