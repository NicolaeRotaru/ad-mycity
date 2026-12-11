---
name: riparazione
description: >-
  Aprila PRIMA di leggere il manuale, di contare i difetti o di aprire un registro: è il manuale della
  regista per RIPARARE i difetti in sessioni parallele, sullo stampo della radiografia in 12 sessioni —
  una regista che divide, sorveglia e unisce, fino a 12 sessioni che riparano e fino a 4 che collaudano,
  con i controlli fatti da un programma. Vale per il marketplace e per la macchina, e cambia misura
  secondo la richiesta. Vale ogni volta che Nicola — in qualunque forma, anche detta male o a voce —
  chiede di riparare, risolvere, sistemare o chiudere i difetti del sito o del marketplace; di riparare
  «in N sessioni», «in parallelo» o con una campagna; di chiudere «tutti i difetti» del sito o della
  macchina; di riparare «subito» o «prima possibile» quello che tiene spento il sito o la macchina; di
  sistemare i difetti nati da una funzione nuova, da un ramo o da una PR. NON è la frase generica
  «risolvi i difetti», né un codice AR, né un lotto della macchina (quelli aprono `cantiere`, che smista
  qui il sito, le sessioni parallele e più di 60 voci), non è la radiografia (quella TROVA i difetti),
  non è il collaudo di un pezzo solo, e non è la diagnosi di un guasto in corso (il sito è giù, il
  worker è fermo: prima `salute` e `worker`).
---

# La riparazione in sessioni — il manuale della regista

> Se sei l'AD e in questa sessione non hai ancora letto `cervello/MANUALE-AD.md`, leggilo adesso: questa
> skill non lo sostituisce, lo usa.

> Nata il 7/11/2026 da Nicola: *«crea una strategia per risolvere i difetti usando come esempio la
> strategia per fare la radiografia, perché funziona molto bene questo metodo»*. E poi: *«deve essere
> capace di risolvere sia quelli del marketplace sia quelli della macchina, poi deve adattarsi anche in
> base alle mie esigenze»*.
> Il conto che l'ha chiesta: tre campagne in parallelo in otto giorni (31/10, 1/11, 5/11), tre volte le
> regole riscritte, tre volte più riparazioni dichiarate che vere. Il 5/11: 844 dichiarate, circa 690
> reggono; il replay dei suoi dieci rami trova 89 file toccati fuori territorio e 6 file temporanei, che
> quel giorno aveva visto a mano un sorvegliante ogni tre minuti.

## Le tre regole che la radiografia ha insegnato

1. **La regista non ripara.** Divide, sorveglia, unisce. Se apre il codice del sito per riparare, smette
   di vedere le sessioni.
2. **Prima i programmi, poi gli agenti.** Tutto quello che un comando può controllare — chi tocca quale
   file, il formato di un referto, se una prova torna rossa togliendo la correzione — lo controlla
   `cervello/riparazione-sessioni.mjs`. Agli agenti restano le domande di giudizio.
3. **Chi ripara non collauda.** Una riparazione conta solo se regge alla prova di una sessione che non
   l'ha fatta. Nel dubbio, la voce resta aperta.

E una regola nuova, che le campagne passate non avevano: **nella stessa onda un file ha un padrone solo.**
Le zone fisse non reggono: sul sito il 37% delle voci aperte cita file di zone diverse. Quindi il padrone
lo decide `dividi`, onda per onda; chi si scontra passa all'onda dopo, che parte dal lavoro già unito.

## Le regole del 5/12 — le lezioni dei «200 difetti» (valgono SOPRA le sezioni più vecchie che le contraddicono)

> Nicola, 5/12: *«analizza a fondo tutte le sessioni aperte per riparare 200 difetti… risolverne tantissimi
> consumando il minor numero di token, col collaudo e il controllore; se manca un anello, aggiungilo»*.
> Il conto, da `consegne/audit/2026-12-05-lezioni-duecento/` (`analisi.md`, `fatti.json`): il 4/12 almeno
> 710 $ per 27 chiusi, circa 25 $ l'uno; il 28/11, una sessione sola con corsie, 801 $ per 136, circa 6 $
> (circa 8 $ contando i 300 $ del 27/11, che le aveva preparato 121 note).
> La causa principale non era il riparatore: 75 voci su 183 erano già fallite prima, e se n'è chiusa una.

1. **Una voce già tentata non torna ai riparatori alle stesse condizioni.** Resta fuori se una campagna di
   prima l'ha scritta «scelta di Nicola», «serve Nicola», «non è codice» o «fuori dal codice», oppure se ha
   due tentativi falliti (a metà, o riparata e fatta cadere dal collaudo o dal controllore; lo stesso tentativo
   ricopiato da un secondo `applica` conta una volta). Non contano «non fatto», «senza referto», i rimandi e «file
   di un altro», che viene da come si dividono i file ed è lavoro già pagato (regola 7 del 15/11). La regia mette `perche_gia_tentate` di
   `perimetro.json` nella lista per Nicola, prima del via. Rientra con `--risposte` (Nicola ha risposto) o
   con `--anche-ritentate`, solo se una condizione è cambiata e si dice quale. *Lo fa il programma:
   `perimetro` (AR-1428). È la regola 8 del 15/11 diventata codice.*
2. **Il preventivo parte dal tasso per gruppo, non da una media.** Una voce mai tentata si chiude circa una
   volta su quattro (25 su 102 il 4/12); una già tentata quasi mai (1 su 75). Chiusi attesi = voci mai
   tentate × 0,25; se il costo per chiusa così calcolato supera 12 $, decide Nicola (regola 1 del 21/11).
   *Solo testo: lo fa la regia in F0, da `casi_misurati_5_12` di `misure.json`.*
3. **Il collaudatore scrive i difetti nuovi che vede in `nuovi_difetti_visti`,** con titolo, dimensione,
   gravità e file, come il riparatore. `applica` li scrive nel registro come nati. Il 4/12 K04, K05 e K06 ne
   hanno visti 18 (4 gravi) sotto un altro nome, e sono spariti. *Lo fa il programma: `valida-collaudo` è
   rosso su un altro nome, `applica` si ferma (AR-1429).*
4. **Il collaudo resta su tutti i minori nei lotti fino a 40.** Il 4/12 ha fermato 2 minori su 20 che
   rompevano altro, e 16 gravi su 26 fra «a metà» e «rompe altro». Il risparmio sta nelle voci date, non nel
   collaudo. *Solo testo (regola 9 del 15/11).*
5. **Le voci ferme per una ragione fissa si contano prima e si portano a Nicola come una scelta sola.** Il
   4/12, fra le 102 mai tentate, 18 si sono fermate su una prova comune e 15 su una migrazione vietata. Le
   due proposte stanno nel capitolo 6 di `analisi.md`: una firma fissa per adattare le prove comuni, e i
   nomi delle migrazioni oltre 999zz (AR-1194). *Firmate da Nicola l'11/12/2026 verso le 10:40 («sì prove comuni, sì migrazioni»): le prove comuni passano da `eccezioni_firmate` di `prove_comuni` nel piano, con le due condizioni controllate dal collaudo; le migrazioni oltre 999zz passano dal lavoro della sessione B01: il sito accetta 999zza, 999zzb… e `dividi` dà a ogni sessione del sito tre nomi, lasciando liberi i sei dopo l'ultima migrazione per chi scrive a mano (con l'ultima a 999zt si parte da 999zza). Vale da quando le due richieste di unione di B01 sono su main, prima quella del sito; i piani già divisi a numeri (1000-1099) si giudicano come prima, tranne che una migrazione nuova con la lettera è rossa: il sito rifiuta 1000_, quindi una sessione di quei piani non ha nomi suoi, e una migrazione le serve solo dopo una divisione nuova con le fasce di nomi. Prima della firma: Intanto è solo testo: la
   regia, in F0, rilancia `perimetro` con un `--file-chiavi` senza queste voci e le mette nella lista per Nicola.*
6. **Prima di dieci sessioni separate, valuta una sessione sola con corsie.** Il 28/11 ha chiuso a circa
   un quarto del costo per chiusa del 4/12, senza permessi fra sessioni e senza regie da passare di mano.
   Dentro restano un padrone per file, collaudatori nuovi per ogni giro, e un controllore in una sessione
   separata dopo l'unione. *L'11/12/2026 Nicola l'ha firmata e poi ritirata («ho sbagliato, usa le sessioni separate»): resta proposta. Il testo di prima: prova fino a 150 voci, cancello scritto prima
   (sotto 12 $ a chiusa diventa la regola, sopra 15 $ si torna alle sessioni separate).*

## Le regole del 21/11 — le lezioni delle onde 6-9 (valgono SOPRA le sezioni più vecchie che le contraddicono)

> Nicola, 21/11: *«sì, scrivi le lezioni nelle misure e nella guida»*. Il conto, da `misure.json`: con
> ultracode spento e la regia corta un difetto si chiude con 4-8 $ (onde 1, 4, 6, 7, 8, 8b e primo giro
> dell'onda 9); con ultracode acceso con 12-27 $ (onda 2, giro del 19/11 in parte, terzo giro dell'onda 9 a
> 17,76 $).
> Un avanzo non costa di più per forza: l'onda 8, quasi tutta avanzi, ha chiuso a 4,35 $. L'onda 9, fino al
> terzo giro, è costata circa 745 $ per 62 chiusi: circa 12 $ l'uno. La ricetta del 17/11
> (`consegne/audit/2026-11-17-costo-onda-5/ricetta.md`) diceva già quasi tutto: quattro punti su sei sono
> saltati perché nessun programma li controllava.

1. **Ogni giro ha il suo costo per chiusa atteso, e sopra i 12 $ decide Nicola.** La regia lo calcola a mano
   dalle righe di `misure.json` con la stessa configurazione (ultracode sì o no, delicati sì o no, regia
   corta o lunga), guidata da `casi_misurati_17_21_11`: `conti --preventivo` usa solo l'ultima riga «onda».
   Se supera 12 $, a Nicola va il numero, non solo il tetto. Il terzo giro dell'onda 9 è partito con un tetto
   firmato (240 poi 280 $) ma senza il costo per chiusa: 17,76 $. Dopo due giri falliti la voce va a
   Nicola (regola 8 del 15/11): nel terzo giro dodici voci al terzo tentativo sono rimaste dentro col suo sì,
   senza il numero davanti. *Solo testo: lo fa la regia, in F0, prima della FERMATA 1.*
2. **Lotti da 12-16 voci, anche nei giri di correzione.** Il terzo giro ne ha date 21-22 a testa: 53 voci su 87
   mai toccate perché il tetto era finito. Il valore di partenza di `dividi` è ancora 25 (`PER_SESSIONE`): si
   passa sempre `--per-sessione 16` o meno. *Solo testo, finché `dividi` non rifiuta più di 16: lo fa la regia
   in F0, al passo della divisione.*
3. **La regia passa la mano a 250 mila token, davvero.** A ogni risveglio legge il suo `get_session` (senza id)
   e sopra 250 mila scrive il passaggio. Nell'onda 9: 7 regie, passaggi fra 343 e 650 mila, 151 $ cioè il 20%
   della spesa, 0,63 $ per voce data contro il tetto di 0,25 $. La regola 4 del 15/11 lo diceva già: senza
   un controllo non ha tenuto. *Solo testo: lo fa la regia stessa, a ogni risveglio.*
4. **I delicati in un'onda a parte, e il filtro legge il testo della voce.** `scelta-onda9.mjs` guardava le
   dimensioni e i nomi dei file: rileggendo il testo, 29 voci su 71 erano delicate (annullo ordini,
   cancellazione dell'account). Mischiarli accende ultracode su tutte le sessioni (regola 5 del 15/11): nel
   terzo giro i collaudi sono costati 77 $ contro 44, circa 2 $ a verdetto contro 0,4-0,5. *Solo testo: lo fa
   la regia in F0, rileggendo il testo di ogni voce prima di `dividi`.*
5. **Una sessione con ultracode non si riavvia: se ne apre una nuova.** Un `/effort ultracode` mandato da
   un'altra sessione arriva come testo, e al riavvio l'ultracode si perde. Nel terzo giro è successo tre volte
   (R01, K01, K03). Si apre «NOME secondo» dalla punta del suo ramo, nata con ultracode. *Solo testo: lo fa la
   regia, ogni volta che una figlia con ultracode si ferma a metà.*
6. **Niente id di altre voci nei messaggi di commit.** `guardia-ramo` li ferma (`id_nel_commit`) e serve una
   firma di Nicola: nell'onda 9 quattro firme, e le chiusure nel registro ferme dal 18 al 20/11. Va nel primo
   messaggio ai riparatori ed è scritto in `cervello/riparazione/LEGGIMI-riparatore.md`. *Lo ferma
   `guardia-ramo`, ma solo dopo il commit.*
7. **A fine giro la regia scrive la sua riga in `misure.json`.** Il file era fermo al 17/11 mentre giravano le
   onde 6-9: il preventivo dell'onda 9 ha preso a memoria il 50% dell'onda 7, non dal file. Una fase non chiusa si scrive con
   «in corso: » davanti, così `conti --preventivo` non la legge. *Solo testo.*

**Cosa ha funzionato, da tenere:** il doppio controllo. Nell'onda 9 collaudatori e controllori hanno tolto 17
riparazioni prima che arrivassero al sito, perché rompevano altro, non reggevano o si incrociavano. Tre erano
gravi, una per giro (R03-019, R04-007, S01-001), tutte sulla scorta e sulla spunta del recesso in «Modifica
prodotto».

**Il traguardo, deciso da Nicola il 21/11:** la macchina si riaccende solo quando sono risolti tutti i
difetti, minori compresi («devono essere risolti tutti prima di accendere la macchina», fatto
`ad.uso-e-crediti`). La proposta di contare solo gravi e bloccanti è respinta. Il conto da battere: nelle
onde 6-9 sono entrati nel registro almeno 127 difetti nuovi contro 132 chiusi, e le voci aperte sono 751 (669
minori, 77 gravi, 5 bloccanti). Il numero scende solo se ogni giro chiude più voci di quante ne nascono.

## Le regole del 15/11 — le lezioni delle onde 1 e 2 (valgono SOPRA le sezioni più vecchie che le contraddicono)

> Nicola, 15/11: *«dimmi come risolvere il maggior numero di difetti entro il limite settimanale, impara da
> tutto ciò che è successo e migliorati»*. Il conto: l'onda 1 ha chiuso 122 voci con 610 $ (circa 5 $ a
> voce chiusa), l'onda 2 circa 60 con circa 1.627 $ (circa 27 $). L'onda 2 aveva 92 minori su 100: il
> salto non viene dalla difficoltà ma dalle riletture. Le registe sono passate da 58 $ a 408 $ con 12
> registe aperte, una a 556 mila token. I riparatori in ultracode sono passati da 2,22 $ a 4,16 $ per voce
> lavorata. E c'è il lavoro mai arrivato al collaudo. Analisi, piano e critica:
> `consegne/audit/2026-11-15-lezioni-onde/` (`piano.md`, `fatti.json`, `misure.json`, `esito-squadra.json`).

Ogni regola dice **chi la fa rispettare**. «Solo testo» vuol dire che oggi nessun programma la frena:
nell'onda 2 tutte le regole solo testo sui costi sono state superate. Quando un programma la prende, la
scritta cambia.

1. **Il preventivo viene da `misure.json`, mai da un rimedio sperato.** Caso base: minori al 28%, gravi al
   15%, cucitura al 20%; l'onda 1 vale solo come caso migliore. La stima di 1,45 $ a voce non si usa più:
   non era mai stata misurata ed è finita a 4,16 $. *Solo testo, finché c'è `conti --preventivo`
   (officina, pezzo 5).*
2. **Il tetto non si alza a metà onda.** Chi arriva al tetto consegna quello che ha. Se Nicola alza il tetto,
   si apre un'onda nuova col suo preventivo. Nell'onda 2 il tetto è salito da 435 a 1.500 e poi a 1.650 $,
   e così ha smesso di frenare. *Firmata (Nicola, 15/11 verso le 06:05 in chat: «applica la regola per chiudere più difetti dentro il limite e le 5 lezioni e le 7 decisioni»). Resta solo testo: nessun programma può fermare Nicola,
   e non deve.*
3. **La spesa vera si legge prima di ogni passo, non a fine lavoro.** `usage.cost_usd` arriva solo a turno
   chiuso, quindi la regista legge `get_session` su sé stessa a ogni risveglio. Le figlie lo leggono prima
   di ogni lotto e consegnano al 70% del loro tetto. Con `allowed_warning` o `isUsingOverage` non si apre
   niente. *Solo testo, finché c'è `stato` (officina, pezzo 2).*
4. **La regista è leggera e non si sveglia per niente.** Una regista per fase, che nasce con REGIA.md più
   l'uscita di `stato` (circa 80 mila token) e passa la mano a 250 mila. La sorveglianza la fa
   `sorveglia.sh --attendi`, che la sveglia solo quando cambia qualcosa: niente catene di send_later ogni
   30 minuti, perché ogni giro a vuoto costa fra 0,4 e 0,7 $. *Solo testo, finché c'è `--attendi`
   (officina, pezzo 2). Il passaggio a 250 mila si può imporre aprendo la regista con la finestra da 200
   mila.*
5. **Ultracode solo dove serve.** Ultracode va nelle sessioni con un grave, un bloccante o un tocco a
   soldi, dati o permessi. Nelle sessioni di soli minori resta spento: lì costava il doppio per voce
   lavorata. *Firmata: Nicola, 15/11 verso le 06:05 in chat: «applica la regola per chiudere più difetti dentro il limite e le 5 lezioni e le 7 decisioni». Sostituisce «Ultra Code Extra» del 12/11 per le sessioni di soli minori.*
6. **Il tetto di agenti lo fa rispettare un programma.** I tetti per sessione sono: riparatore di minori 6,
   riparatore di gravi 8, collaudatore 4, controllore 4, regia 2. Workflow è vietato a riparatori e
   collaudatori: un lancio solo apre molti agenti. Nell'onda 2 R15, R16, R17 e R19 ne hanno aperti 13-15
   con un tetto scritto di 12. *Solo testo, finché Nicola non incolla l'hook `freno-subagenti` (officina,
   pezzo 1). Nicola ha detto sì all'hook il 15/11; lo incolla lui appena il pezzo è collaudato.*
7. **Prima il già pagato.** L'ordine è: le voci riparate senza giudizio, poi le serve_file_altrui con la
   diff già scritta, poi le parziali con commit, poi le voci nuove. Nell'onda 2 17 voci riparate sono
   rimaste aperte solo perché non collaudate. *Solo testo, finché c'è `pronte` (officina, pezzo 4).*
8. **Un secondo giro cambia una condizione, o non parte.** Una voce non torna allo stesso padrone del file
   né alle stesse condizioni. Il giro del 14/11 ha reso 4 voci su 20 per 68 $. Dopo due giri falliti la
   voce va a Nicola (R-D). *Solo testo, finché `pronte`/`dividi` non rifiutano lo stesso padrone (pezzo
   4).*
9. **Ogni sessione aperta ha il suo collaudo già nel preventivo.** Il 15% del preventivo va al collaudo e
   si mette da parte per primo. R13 e R14 sono costate almeno 97 $ e sono finite all'onda 3 senza chiudere
   niente. Nei lotti fino a 40 voci il collaudo giudica tutti i minori, senza campione. *Solo testo,
   finché `valida-collaudo` non lo controlla (pezzo 3).*
10. **Una novità alla volta, con un cancello.** Ogni tasso mai misurato passa da un pilota piccolo, con la
    soglia scritta prima. Esempio: la cucitura parte su 25 voci, si allarga sopra le 10 chiuse e si ferma
    sotto le 6. Non si tolgono insieme quattro cose che funzionavano: i revisori qa interni restano
    finché una misura a sé non dice che si possono togliere. *Solo testo.*

Queste regole **sostituiscono**, dove le contraddicono:
- la stima di 1,45 $ a voce;
- «regista nuova a ogni onda» (ora è una regista per fase, con il passaggio a 250 mila);
- la catena di sorveglianza ogni 30 minuti;
- «Ultra Code Extra sopra ogni altro punto»: dal 15/11 vale solo dove c'è un grave, un bloccante o un tocco a
  soldi, dati o permessi (regola 5, firmata).

La riscrittura della skill in una carta da circa 12 KB è nel piano della settimana dal 19/11.

---

## L'armonia nascosta nelle riparazioni (Nicola, 28/11/2026)
Ogni riparatore che tocca un file del marketplace che si vede lo lascia un passo più in armonia, solo nella
parte che ripara e senza spostare niente (skill `armonia`, «La linea per tutto il resto»). Nel pagamento solo
proporzioni e spazi. Il collaudatore guarda `node scripts/armonia-adozione.mjs` prima e dopo l'onda: il
numero sale o resta uguale, mai scende.

## Passo 0 — Capire la richiesta (30 secondi, zero agenti)

Dalla frase si ricavano tre cose. Se una manca e non si deduce, si fa **una** domanda.

**La casa.** `sito` (codice in `NicolaeRotaru/mycity`), `macchina` (codice in `ad-mycity`), o `entrambe`
(una regista sola, riparatori e PR separati per deposito).

**Il profilo:**

| Profilo | Frasi tipo | Perimetro (`perimetro`) | Sessioni | Onde · fermate |
|---|---|---|---|---|
| urgente | «ripara subito», «prima possibile quello che tiene spento X» | `--profilo urgente` (i bloccanti) o `--chiavi`/`--file-chiavi` | 1-3 riparatori + 1 collaudatore | 1 onda · 1 fermata (piano in 5 righe) · PR di emergenza da sola |
| funzione | «i difetti della funzione X», «del PR N», «nati dal…» | `--profilo funzione --diff <base>..<testa>`, e per i difetti NATI dalla funzione anche `--nati-dal <giorno dell'unione>` (il solo diff prende anche i difetti vecchi di quei file: sulla PR #287 erano 544) | in base al numero | 1 onda · 1 fermata |
| tutto | «ripara i difetti del sito / della macchina» | `--profilo tutto` | riparatori da 25 voci al massimo, fino a 12 per onda; ceil(K/3) collaudatori (max 4); un controllore per onda più uno finale; la regia in una sessione sua | 3 onde + cucitura · 3 fermate |
| scelta | chiavi, codici AR, area, gravità | `--profilo scelta` con i filtri | in base al numero | in base al numero |

**La misura.** Il profilo urgente usa sempre le sessioni (da 1 a 3), anche con poche voci: serve la
velocità e un collaudatore separato. Negli altri profili, con **15 voci lavorabili o meno** le sessioni non convengono: sul sito il
motore è `.claude/workflows/ondata-snella.js` (comando «lancia l'ondata N del sito» in `COMANDI.md`),
sulla macchina la skill `cantiere`. Sulla macchina anche **fino a 60** voci vanno in corsie dentro una
sessione sola (skill `cantiere`): è il metodo misurato. Oltre, sessioni divise per **dimensione**.

Un guasto in corso («il sito è giù», «il worker non risponde») **non** si ripara da qui: prima la diagnosi
(skill `salute`, `worker`, i log). Se la causa è una voce registrata, si torna qui col profilo urgente.
Un rollback o un deploy sono 🔴: si propongono a Nicola.

---

## Le regole del 12/11 (Nicola: riparatori più piccoli, la regia a parte, un controllore, niente lavoro inutile)

**I riparatori da 25.** `PER_SESSIONE` vale 25: un riparatore finisce in circa metà tempo. Sul profilo
«tutto» le onde diventano tre (sul sito, nella simulazione del 12/11: 12 + 12 + 6 sessioni, poi la cucitura; i file in comune spezzano le sessioni, quindi il conto vero esce da `dividi` onda per onda).

**La regia in una sessione sua.** Quando la campagna dura ore (il profilo «tutto», o più di un'onda), la
sessione che parla con Nicola non fa la regista: resta leggera e legge solo gli esiti (regola ㉔ del manuale).
- La sessione dell'AD deve essere in modalità **Auto**: una figlia nasce nella modalità di chi la apre, e in
  «plan» si blocca. Se `get_session` dice `plan`, lo si chiede a Nicola prima del «via».
- La preparazione (perimetro e divisione) la fa l'AD. Poi scrive `<C>/REGIA.md`: il quaderno di bordo, al
  massimo 80 righe, con le scelte di Nicola e cosa resta. Commit e push.
- `create_session` con `source_url` = `ad-mycity`, `outcome_branch` = il ramo della campagna. Il prompt è una
  riga: *«Sei la regista della campagna <C>. Leggi .claude/skills/riparazione/SKILL.md e <C>/REGIA.md, poi
  continua da lì. Nicola parla con l'AD nella sessione <id>: le fermate e l'esito vanno lì con send_message.»*
- La regista aggiunge il sito con `add_repo` (accesso `push`) e scrive le schede col suo id e il suo ramo.
- Le fermate vanno all'AD con `send_message`, nei quattro blocchi. L'AD le mostra a Nicola e riporta la
  risposta. Dopo il passaggio l'AD non spinge più sul ramo della campagna.

**Il controllore.** Oltre ai collaudatori, che guardano ogni riparazione sul suo ramo, dopo l'unione di ogni
onda una sessione nuova (`CNN`) guarda il ramo **unito**. Dopo la cucitura ne arriva una finale (`CF`) su tutta
la campagna. Le sue regole stanno in `cervello/riparazione/LEGGIMI-controllore.md`. `applica` legge
`<C>/controlli/`: una voce rossa al controllo non si chiude, e i difetti nuovi che il controllore vede entrano
nel registro come nati. Così la radiografia dopo non trova come nuovo un difetto che la campagna ha toccato.

**Il preventivo, detto giusto.** Il costo è il consumo di ogni sessione al prezzo di listino, cioè il campo
`usage.cost_usd` di `get_session`. Con l'abbonamento scala dal **limite settimanale** e non va in bolletta,
salvo l'«uso extra» a pagamento. A Nicola si dice così, con il rischio vero: a limite finito si ferma tutto
fino al giorno del rinnovo. Il conto misurato si legge da `cost_usd` di ogni figlia e si dice a ogni fermata.
**I due costi in ogni messaggio** (Nicola, 13/11 notte: «devi leggere sempre il costo della tua sessione, oltre al
costo del lavoro che hai fatto»). Prima di ogni messaggio a Nicola o all'AD, la regista legge il costo della sua sessione
(`usage.cost_usd` di `get_session` senza id) e lo scrive accanto al costo del lavoro di quel turno: le figlie e i
workflow che ha lanciato (`cost_usd` delle figlie, `node cervello/conto-token.mjs --workflow <runId>`). Sono due numeri
diversi e servono tutti e due: «sessione 164,49 $ di listino; questo lavoro 0 agenti». Se il contatore della sessione
non si è ancora mosso, lo si dice, invece di tacerlo. **E ogni costo si dice anche in percentuale del limite
settimanale**, perché è quello che Nicola vede nell'app («164 $, circa il 5% della settimana»). Il cambio si ricava da
una misura vera: costo di un lavoro diviso la percentuale che Nicola ha visto salire per quel lavoro. Il 12/11 l'onda 1
è costata 610 $ e ha mangiato circa il 20%, quindi 1% vale circa 30 $ di listino. È una stima da una misura sola: si
aggiorna appena Nicola legge un'altra percentuale, e si dice sempre che è una stima.
**Il tetto si guarda anche durante l'onda**, non solo a fine onda (radiografia del 12/11 notte): la stima della fermata 1
si scrive in `REGIA.md` (`stima_usd`), e almeno ogni 2 ore la regista somma `usage.cost_usd` delle figlie dell'onda
(`get_session` di ognuna). Oltre la stima ci si ferma subito e si dice a Nicola, anche nei profili da un'onda sola.

**Il lavoro che non si fa** (Nicola: «non deve essere fatto lavoro inutile che consuma token»):
- la regista non rilegge le trascrizioni delle figlie: giudica dal ramo, dal referto e da `sorveglia.sh`. L'unica
  eccezione è il controllo del database vero (sotto, «I buchi dell'onda 1»): una `list_events` filtrata, non una lettura;
- un giro di sorveglianza è **un** comando (`bash cervello/riparazione/sorveglia.sh <C> <onda>`), che stampa
  solo i rossi; un giro senza rossi non scrive a nessuno (regola ㉓);
- il collaudatore non rifà la riparazione e il controllore non rifà il collaudo: ognuno guarda solo quello
  che l'altro non può vedere;
- un secondo agente solo per gravi, bloccanti e sicurezza, e parte dalla prova del primo (regole ⑯ e ⑲);
- le voci «già riparate prima» si provano con un comando o una riga, non con un agente;
- oltre 12 subagenti per sessione, o oltre 2 milioni di token, ci si ferma e si chiede (regola ⑱).

---

## Le regole del 12/11 sera (Nicola: «R05 non è partita ma io non ho visto nessuna richiesta: che non ricada»)

Il conto: il 12/11 R05 è rimasta ferma dalle 15:38 alle 19:45 senza fare niente. La sua sessione non leggeva
`ad-mycity` («codice da fuori») e aspettava il via di una persona, dentro la sessione figlia, dove Nicola non guarda
mai. La regista l'ha vista ferma solo dopo 35 minuti, le ha mandato il testo dopo 70 e non l'ha mai detto a Nicola mentre
succedeva. Lo stesso giorno K01 è rimasto 70 minuti fermo su un permesso che nessuno poteva dare. R03 e R04 non hanno
potuto lanciare i controlli del programma.

1. **La figlia non deve leggere `ad-mycity` per partire.** Il primo messaggio porta dentro le regole e la scheda per
   intero (sono circa 20 mila caratteri, il messaggio ne regge 64 mila). Il clone di `ad-mycity` serve solo per i
   comandi del programma; se la sessione lo rifiuta, i controlli li lancia la regista sul ramo.
2. **A 10 minuti dall'apertura, un controllo solo:** `list_sessions` (limit 20) mostra in una chiamata il
   `status_bucket` di tutte le figlie. Ogni figlia `BLOCKED`, o senza piano arrivato, si sblocca subito, in quel turno.
3. **A ogni giro di sorveglianza**, la stessa `list_sessions`. Una figlia `BLOCKED` su un permesso si interrompe
   (`interrupt_session`) e si rimette in moto per un'altra strada nello stesso giro, mai al giro dopo.
4. **Quello che solo una persona può sbloccare** (un clic dentro la sessione figlia) va detto all'AD alla prima volta
   che si vede, con il nome della sessione e cosa deve cliccare Nicola. Non si aspetta la fermata: una figlia che
   aspetta un clic non è una notizia da fine onda.
5. Nel conto della fermata, una figlia ferma si chiama col suo nome: «R05 non è partita perché la sua sessione
   aspettava un tuo clic che non hai mai visto», non «aspettava il clic di una persona».

*Freno: `cervello/riparazione/sorveglia.sh` chiude ogni giro ricordando il controllo delle figlie ferme. Un programma
che conti da solo le figlie BLOCKED non esiste ancora, perché lo stato delle sessioni da bash non si vede: è debito dichiarato.*

## Le regole del 12/11 notte (Nicola: «devi essere iper efficiente», e i controlli ci sono sempre)

**Il conto che le ha decise.** L'onda 1 del sito è costata 610 $ di listino, circa il 20% del limite settimanale:
riparatori 399 $, collaudo e controllo 152 $, regia 58 $. Il 61% (circa 373 $) è stato **rilettura**: a ogni passo
una sessione rilegge tutta la sua storia, e le storie arrivavano a 440-775 mila token. Tre quarti del costo di un
riparatore stavano nel suo primo turno lungo. Misura di 5 agenti, con uno scettico che ha tolto le stime gonfiate:
gli otto rimedi qui sotto valgono circa 175 $ a onda (dal 20% al 14% del limite), e nessuno toglie un controllo.

1. **I riparatori lavorano a lotti, con la storia piccola** (circa 100 $). Il riparatore fa il capo squadra: divide le
   voci in lotti da 5-8 e dà ogni lotto a un subagente nuovo, che ripara e restituisce solo le righe del referto. I
   giri di correzione partono da un subagente nuovo. Le regole stanno in `LEGGIMI-riparatore.md`, sezione «A lotti».
2. **I collaudatori lavorano in giri brevi** (circa 35 $): subagenti nuovi per ogni giro, verdetto di prima letto da
   file, copia del codice allo SHA esatto, database di prova proprio (`LEGGIMI-collaudo.md`, «Giri brevi»).
3. **Un turno, un esito** (circa 15 $). I comandi lunghi si aspettano nello stesso turno; i subagenti si lanciano tutti
   insieme in primo piano; lo SHA si prende con `git rev-parse` nello stesso comando che spedisce. Il riparatore scrive
   `verifica.testa`, e **il programma lo controlla**: `valida-referto` è rosso se il verify è girato su un commit che
   non è la testa (va bene anche un commit dopo la testa che tocca solo il referto). Se non lo dice, `valida-referto`
   resta in attesa e `applica` ferma il referto, dall'onda scritta in `verifica_testa_dall_onda` del piano
   (predefinito 1; la campagna del 12/11 la mette a 2, perché la sua onda 1 è nata prima della regola).
4. **La regia riparte da un registro** (circa 15 $). A ogni fermata la regista aggiorna `REGIA.md` (al massimo 80 righe),
   lancia `applica` a vuoto (che scrive `decisioni.json`, voce per voce) e tiene il diario. Sono questi tre file il
   registro: l'onda dopo la guida una **regista nuova**, aperta dall'AD, che riparte da lì invece di portarsi dietro
   775 mila token. Il controllo finale lancia `conti`: una voce data a una sessione senza decisione in `decisioni.json`,
   o lasciata aperta senza il perché, è rossa.
5. **Le storie si guardano prima dei giri.** Prima di mandare a una figlia un giro di correzione o di ricollaudo, la
   regista guarda `get_session` di quella figlia. Se `used_tokens` supera 300 mila, il giro lo fa una sessione nuova
   che riparte dal referto. La ricetta: la figlia vecchia spinge il referto e dice lo SHA; la nuova nasce con
   `source_revision` = **la testa del ramo della figlia** (mai la base), `outcome_branch` = lo stesso ramo, e nel primo
   messaggio regole, scheda e «riprendi solo le voci senza esito nel referto del ramo». Non si chiama `get_session` di tutte a ogni giro: costerebbe più di quello che salva.
6. **I controlli del programma girano davvero** (circa 8 $). Nel sito `.claude/settings.json` dà il permesso a
   `valida-referto`, `guardia-ramo` e `prova-rimessa`. Nell'onda 1 R03 e R04 non li hanno potuti lanciare.
7. **Il verify completo sta in due punti fissi** (circa 4 $): alla consegna al collaudo, legato allo SHA, e dopo
   l'unione. Nei passaggi in mezzo bastano le prove dei file toccati e di quelli che li importano. La verifica lunga
   della regia gira in sottofondo e stampa solo l'esito.
8. **Partenza controllata e permessi mai in sospeso** (circa 3 $): valgono le regole del 12/11 sera. L'ok di Nicola su
   un lotto di migrazioni si chiede prima di lanciarlo, mentre lui c'è, e non si approva mai in anticipo.

> ⚠️ Dal 15/11 (regola 5 delle «Regole del 15/11», firmata): quanto segue vale solo per le figlie con un grave, un
> bloccante o un tocco a soldi, dati o permessi. Le figlie di soli minori nascono con `effort: "xhigh"` e SENZA ultracode.

**Ultra Code Extra** (Nicola, 12/11 notte: «Ultra Code Extra, non Max»). Ogni figlia nasce con `effort: "xhigh"` in
`create_session`, e con ultracode acceso: il suo `prompt` è esattamente `/effort ultracode`, e il compito arriva dopo
con `send_message` (regola 10 di `cervello/sessioni-insieme.md`, provata il 14/11). Vale sopra ogni altro punto di
questa skill sul campo `prompt`: dove qui sotto c'è scritto cosa mettere nel prompt di una figlia,
quel testo va nel primo `send_message` subito dopo la nascita, oppure in `append_system_prompt`. Subito dopo, `get_session` deve dire `effort_level` xhigh e
`is_ultracode_active` true. Se `create_session` rifiuta `effort`, o se ultracode resta spento, non si aprono le altre:
si dice all'AD quali sessioni sono, perché Nicola le accenda dall'app. Ultracode fa lanciare più agenti: per questo
il tetto di spesa resta quello della fermata, e i rimedi 1-5 valgono anche in ultracode.

**Quello che può far salire il conto, e il suo freno** (Nicola, 13/11: «fai un'analisi sulle cose che possono
cambiare la stima e aggiungi i miglioramenti»). La stima per la seconda onda è circa 435 $; questi sono i rischi.
1. **Ultracode sulle figlie.** Lancia più agenti, e nessuno l'ha mai misurato su chi ripara. Freno: **al massimo 12
   subagenti per figlia**, in tutta la sua vita, ultracode compreso. Oltre, la figlia si ferma e scrive alla regista.
2. **Una figlia che sfora.** Nell'onda 1 un riparatore costava da 25 a 55 $. Freno, i **tetti per figlia**: riparatore
   35 $, collaudatore 30 $, controllore 20 $, regia 60 $ per onda. La regista legge `cost_usd` della figlia quando
   arriva il piano, quando arriva «finita» e prima di ogni giro di correzione. Oltre il tetto non manda altri giri:
   lo dice all'AD con il nome della figlia e la cifra.
3. **Le verifiche doppie.** Il 12/11 la regista ha ricontrollato le regole con 87 agenti, e l'80% dei token era negli
   scettici, due per ogni difetto. Freno: nei ricontrolli e nelle radiografie **uno scettico solo, e solo su bloccanti,
   gravi e sicurezza**. Le due lenti del collaudo su soldi, dati e permessi restano: sono un controllo, non un doppione.
4. **Il modello per i lavori semplici.** Il testo scritto è il 22% del costo. Un lotto di soli minori, senza soldi,
   dati o permessi, lo ripara un subagente col modello piccolo (`model: "sonnet"`, regola ⑨). Il collaudo resta sul
   modello grande, e smentisce quello che non regge.
5. **Una regista stanca.** La regista dell'onda 1 è arrivata a 165 $ e a 450 mila token di storia: ogni suo risveglio
   costa caro. Al «via» dell'onda dopo l'AD apre **una regista nuova**, che riparte da `REGIA.md`, `decisioni.json` e
   dalla bacheca. Lo stesso vale per la chat dell'AD: oltre 400 mila token conviene una chat nuova.
6. **I giri di correzione.** Un giro su una storia lunga è costato fino a 11 $ (R02). I freni ci sono già: le prove
   locali prima di «finito», e un subagente nuovo per ogni giro.
7. **Le voci dell'onda.** Il costo segue il numero di voci: circa 1,45 $ a voce con le regole nuove. Un'onda da 233
   voci costa meno di una da 300.

**Il preventivo alla fermata dice tre numeri:** il minimo, l'atteso e il massimo, con cosa li sposta. Esempio per
l'onda 2: minimo circa 380 $ (lotti piccoli e modello piccolo sui minori), atteso circa 435 $, massimo circa 550 $
con ultracode dentro i tetti. Senza tetti, il massimo non si sa.

**I buchi dell'onda 1, chiusi.**
- Un subagente di R07 ha letto il database di produzione. Ora nel sito gli strumenti del database vero, della messa
  online e di Stripe sono bloccati da `.claude/settings.json`, e il blocco vale anche per i subagenti. Nei LEGGIMI c'è
  la regola scritta, da mettere nel mandato di ogni subagente. **I collaudatori e i controllori invece non hanno un
  lucchetto.** Lavorano in `ad-mycity`, dove `.claude/settings.json` permette lo strumento SQL senza chiedere e vieta
  di scrivere `.claude/settings.local.json`. Quindi non possono vietarselo da soli: la radiografia del 12/11 notte l'ha
  provato con Claude Code vero, e il Write viene rifiutato. Finché Nicola non sceglie una delle due strade, cioè
  togliere il permesso SQL in `ad-mycity` (tocca anche le sessioni dell'AD) oppure un freno che blocca quegli
  strumenti quando c'è un file segnale, vale un **controllo dopo**. A ogni giro di sorveglianza, per ogni collaudatore e
  controllore aperto, la regista fa `list_events` (`kinds: ["assistant"]`, `limit: 100`) e cerca chiamate a strumenti
  `mcp__Supabase__`, `mcp__Vercel__`, `mcp__Stripe__`. Alla prima trovata: `interrupt_session`, e lo si dice subito
  all'AD. Non è un lucchetto: vede la chiamata dopo che è partita.
- R07 ha spinto 8 commit con un verify mai aspettato: ora c'è `verifica.testa`, controllata dal programma.
- In R03 e R04 il controllo del referto era negato: ora ha il permesso.
- In K02 un qa ha rischiato di provare codice spostato: ora c'è una copia allo SHA esatto, controllata con
  `rev-parse` prima di ogni prova.
- R05 non è mai partito: regole del 12/11 sera.

## F0 — Preparazione (programmi, 20-30 minuti)

Tutti i comandi dalla radice di `ad-mycity`, con `--cartella consegne/riparazioni/AAAA-MM-GG-<nome>`.

1. **La quota.** `get_session` (claude-code-remote): ci si ferma solo con `isUsingOverage` o con un
   blocco. L'«avviso» si mostra a Nicola ma non ferma (regola D0 della radiografia del 6/11).
2. **I depositi.** `git fetch` di tutti e due. `BASE` = lo SHA di `main` del deposito bersaglio. Per il
   sito la copia è `$MARKETPLACE_REPO` o `../mycity` (`node cervello/collega-marketplace.mjs` se manca).
3. **Il perimetro:**
   `node cervello/riparazione-sessioni.mjs perimetro --casa <sito|macchina> --profilo <…> [filtri] --cartella <C> --base <BASE>`
   Le voci «fuori» non si indovinano: riservate, con domanda per Nicola, senza percorso, con prova umana
   (macchina), rimandate da Nicola (macchina, le «Approfondisci»). Vanno nella lista della fermata 1.
   Con `--risposte <file>` entrano le voci a cui Nicola ha già risposto; `--anche-umani` e
   `--anche-rimandati` solo se lo dice lui.
4. **La divisione:** `dividi --cartella <C> --base <BASE>` (aggiungi `--ultima` se ci sarà un'onda sola).
5. **Le schede:** `schede --cartella <C> --ramo <ramo della regista> --regista <id della sessione regista>`.
6. **I controlli, tutti verdi:** `copertura-prima --cartella <C>` e `segnaposti --cartella <C>`.
7. Commit e push della cartella sul ramo della regista: lo SHA di quel commit è `SHA_REGISTA`. Si apre
   subito la PR in bozza su `ad-mycity` (regola «PR sempre»).
8. **FERMATA 1.** A Nicola, nei quattro blocchi di `cervello/scrittura-umana.md`:
   - il perimetro in numeri («541 lavorabili: 4 bloccanti, 59 gravi, 478 minori») e cosa resta fuori;
   - le sessioni e le onde, con i temi;
   - la stima: consumo in dollari di listino (circa 50 $ per un riparatore da 45 voci, stimati il 5/11;
     da 25 voci in proporzione), più collaudatori, controllori e regia; il tempo e il numero di agenti.
     Detto come nella sezione «Il preventivo, detto giusto», e rimisurato con `cost_usd` alla fermata 2;
   - le domande che sbloccano voci (`domanda_per_nicola`), raggruppate;
   - per la macchina: se includere le voci a prova umana.
   Si parte solo con il suo «via».

## L'elenco delle sessioni (vale per riparatori, collaudatori e controllori)

Nicola, 14/11: «no niente togli le cartelle», e «il mio obiettivo è risparmiare lo spazio per dover scrollare in mezzo a
10-20 sessioni ma solo quelle che sono attive». È la regola 12 di `cervello/sessioni-insieme.md`. Prende il posto delle
cartelle-sessione del 13/11 («Riparatori · onda N», «Regia · onda N» e le altre): quelle non si aprono più.
- **Nessuna sessione-cartella.** La regista apre da sé riparatori, collaudatori e controllori, che nascono un livello sotto
  di lei.
- **L'etichetta dice l'onda e il ruolo.** In `create_session` il campo `tags` porta il tag della campagna e
  `onda-N-<ruolo>`, con ruolo `riparatori`, `collaudatori` o `controllori`.
- **Il titolo è corto**: il codice della sessione, per esempio «R25», «K10», «C03». Chi prende il posto di una sessione
  tiene l'etichetta e prende il numero dopo, in parole: «R25 secondo», «C03 terzo» (regola 12).
- **La regista archivia ogni figlia appena il suo lavoro è chiuso** (`archive_session`). Un riparatore si archivia quando
  il suo collaudo è chiuso e il ramo è unito o tolto dall'onda. Un collaudatore si archivia quando il suo verdetto è nella
  cartella, un controllore quando `applica` ha letto il suo referto. Prima si guarda che non abbia sessioni vive dentro.
  Se serve un altro giro, si riapre con `unarchive_session`.
- **Il resto non cambia**: `model: "claude-opus-5-5"`, `effort: "xhigh"`, `permission_mode: "auto"`, e il compito con
  `send_message` (LEGGIMI, scheda e regole delle sessioni). Il prompt è esattamente `/effort ultracode` solo per le
  figlie con un grave, un bloccante o un tocco a soldi, dati o permessi: le figlie di soli minori nascono senza ultracode
  (regola 5 del 15/11, nella sezione «Ultra Code Extra» qui sopra).
- Gli id vanno in `sessioni.json` come prima. La chiave `"cartelle"` non serve più.

## F1 — I riparatori

**Aprire le sessioni.** Con le etichette della sezione qui sopra, una `create_session` per riparatore dell'onda:
- `source_url` = il deposito bersaglio; `source_revision` = `BASE` (dall'onda 2: lo SHA dell'integrazione);
- `outcome_branch` = `<ramo della regista>-mNN` (NN = il numero del riparatore);
- `permission_mode: "auto"`, scritto: mai `"plan"` (si blocca in attesa di un clic che nessuno fa, e il 6/11 si
  approvava da solo), e mai ereditato senza guardare (una regista in `bypassPermissions` lo passerebbe a tutte);
- `effort: "xhigh"`, poi il controllo di «Ultra Code Extra» qui sopra;
- tag `riparazione-<nome>` e `onda-N-riparatori`, titolo «RNN»;
- il prompt porta dentro **per intero** il testo di `cervello/riparazione/LEGGIMI-riparatore.md` e di
  `<C>/schede/RNN.md` (regola 1 del 12/11 sera: sotto i 64 mila caratteri), e finisce con: *«Sei il riparatore RNN.
  Il clone in sola lettura di https://github.com/NicolaeRotaru/ad-mycity al commit SHA_REGISTA serve solo per i
  comandi del programma: se non riesci a clonarlo, dillo e vai avanti. Scrivi il piano e mandamelo con send_message
  alla sessione <id regista>.»* Una figlia che deve clonare un altro deposito per leggere le regole è la causa del
  blocco di R05.

Gli id, i rami e le partenze vanno in `<C>/sessioni.json`:
`{"regista": "<id>", "sessioni": {"R01": {"id": "…", "ramo": "…-m01", "onda": 1}}, "collaudatori": {"K01": {"id": "…", "ramo": "…-k01", "partenza": "<SHA_REGISTA>", "riparatori": ["R01", "R02"]}}}`.

**Il protocollo del piano.** La figlia manda il piano e chiude il turno. La regista lo legge contro la
scheda: perimetro giusto, gravi prima, una voce per commit, prove dove servono. Poi risponde «approvato»,
oppure corregge, con `send_message`. Nicola il 6/11 ha delegato alla regista l'approvazione dei piani.

**L'onda 1 prende i temi a rischio più alto** (soldi, cassa, pagamenti, accessi). Le regole del riparatore
stanno tutte in `cervello/riparazione/LEGGIMI-riparatore.md`, che entra intero nel primo messaggio.

## La sorveglianza (ogni 30 minuti, dall'apertura dell'onda alla sua unione)

**Quando parte:** subito dopo aver aperto l'ultima sessione dell'onda, la regista manda il primo `send_later`
a 30 minuti col testo «sorveglianza riparazione <C>, onda N». **Ogni giro**, finiti i controlli, manda il
successivo. Una catena sola (mai `sleep`, mai due catene). **Quando smette:** quando tutti i riparatori e i
collaudatori dell'onda hanno `finita: true` e i loro controlli sono verdi, oppure a una fermata. All'onda
dopo riparte da capo. A ogni giro, prima di tutto, `get_session` della regista: se `isUsingOverage` o un
blocco, si ferma tutto e si avvisa Nicola. Poi **un comando solo**, `bash cervello/riparazione/sorveglia.sh
<C> <onda>`, che per ogni sessione dell'onda fa quello che segue e stampa solo i rossi:
- lo stato di tutte le figlie con una `list_sessions` (regole del 12/11 sera) e `git fetch` del deposito bersaglio;
- `guardia-ramo <ramo> RNN --cartella <C> --git <deposito>`: il **risultato** del ramo (diff netto), e gli id nei commit uno per uno;
- `valida-referto <referto> --cartella <C> --git <deposito> --ramo <ramo>` sul referto parziale
  (`git show origin/<ramo>:.riparazione/referto-RNN.json > /tmp/referto-RNN.json`: il nome del file deve
  essere quello della sessione);
- `prova-unione --cartella <C> --git <deposito> --onda N`: ogni file toccato da due rami è rosso, e
  l'unione di prova dice dove litiga, senza toccare l'albero di lavoro;
- una riga in `<C>/diario-della-sorveglianza.txt`, sempre in questa forma:
  `AAAA-MM-GG HH:MM · RNN · stato · guardia ✅/🔴 · referto N voci di M · unione ✅/🔴 · azione fatta`.

Il deposito dei rami lo dice il programma (`riparazione-sessioni.mjs deposito`), non lo script: prima lo indovinava,
e su una campagna della macchina o col sito in `<radice>/marketplace` diceva «nessun rosso» con la guardia rossa
(radiografia del 12/11 notte). **L'uscita:** 0 tutte le sessioni guardate e nessun rosso · 1 rossi · 2 giro cieco
(il deposito non c'è, o un fetch è fallito): «⚪ giro cieco» **non è mai un verde**, e la sessione non guardata si
riguarda al giro dopo. Un ramo non ancora spinto si stampa con ⏳, non sparisce nel conto.
Dopo lo script, il controllo del database vero sui collaudatori e i controllori aperti (sezione «I buchi dell'onda 1»).

Un rosso si corregge con `send_message` alla sessione (cosa, quale file, cosa fare). Una scrittura nel
mondo vero (database vero, deploy, messaggi a persone) si ferma con `interrupt_session`, poi si avvisa
Nicola. **Il lavoro si giudica dal ramo e dal referto, non dalla trascrizione.**

## F2 — I collaudatori (in catena, senza aspettarsi)

Appena un riparatore ha `finita: true` con `guardia-ramo` e `valida-referto` verdi, lo si dà a un
collaudatore libero (fino a 3 riparatori ciascuno; i collaudatori sono ceil(K/3), al massimo 4).
- `create_session` con `source_url` = `ad-mycity`, `source_revision` = `SHA_REGISTA` (così
  `prova-rimessa.mjs` è una copia fissata, non quella che un riparatore può aver toccato),
  `outcome_branch` = `<ramo della regista>-kNN`, tag `onda-N-collaudatori`, titolo «KNN»;
- il prompt, una riga: *«Sei il collaudatore KNN. Leggi cervello/riparazione/LEGGIMI-collaudo.md e collauda
  i riparatori R… (ramo …, punta …, testa …) e R… (ramo …, punta …, testa …) della cartella <C>. BASE è ….»*.
  La **punta** è l'ultimo commit del ramo (`git rev-parse origin/<ramo>`), dove sta il referto finito; la
  **testa** è quella scritta nel referto, l'ultimo commit di codice. Il collaudatore legge il referto alla punta;
- la guardia sul suo ramo: `guardia-ramo <ramo> KNN --cartella <C>` (solo il file `collaudi/KNN.json`);
- il referto: `valida-collaudo <C>/collaudi/KNN.json --cartella <C> --git <deposito bersaglio>` (i referti dei
  riparatori li legge dai rami scritti in `sessioni.json`; il collaudatore usa `--referti <cartella sua>`). La
  regola del campione la **ricalcola il programma**: la parola «accettato» del collaudatore non conta.

Le voci bocciate tornano allo **stesso** riparatore per **un** giro di correzione, poi allo stesso
collaudatore. Se cadono di nuovo, restano aperte con la nota. Il terzo giro sulla stessa voce non esiste
senza Nicola.

**Il giro di correzione prende sempre anche le voci a metà e quelle con i file altrui** (Nicola, 14/11
alle 09:14: «le 42 fatte a metà e le 26 che chiedono un file di un'altra sessione devono essere messe nel
giro di correzione sempre. Perché non sfruttarla subito questa opportunità anziché rimandarla?»).
Il conto che l'ha decisa: nell'onda 2 il giro partiva con 20 voci bocciate su 199 aperte. Restavano fuori
42 voci lasciate a metà dal riparatore e 26 che chiedevano il file di un'altra sessione.
- **Cosa entra.** Tre gruppi, in ogni onda: le voci bocciate dal collaudo o dal controllore, le voci
  `parziale` e le voci `serve_file_altrui`. Restano fuori solo quelle che aspettano una scelta di Nicola,
  quelle che non sono codice e quelle al terzo giro.
- **Come si divide.** Le bocciate tornano al loro riparatore, sul suo ramo. Le altre due non possono: una
  voce `serve_file_altrui` chiede proprio un file che nell'onda ha un altro padrone. Quindi, appena i rami
  del giro sono uniti, la regista lancia `dividi --base <SHA dell'integrazione> --file-chiavi <le chiavi>`.
  Così ogni file ha di nuovo un padrone solo. Poi `schede`, riparatori che partono dall'integrazione, un
  collaudo, un controllo sulle sole modifiche nuove, e `applica` coi loro referti. La fermata viene solo dopo.
- **Cosa portano i riparatori.** Per ogni file altrui scrivono nella nota la modifica esatta: file, righe
  e diff. È il punto di partenza del riparatore che avrà quel file.
- **Il preventivo.** Prima di partire la regista dice a Nicola il costo, circa 1,45 $ a voce più collaudo e
  controllo, e la percentuale della settimana. Se si va oltre il tetto dell'onda, parte solo col suo sì.

## F3 — L'unione (a ogni onda)

1. I referti e i collaudi si copiano nella cartella, uno per sessione:
   `for R in R01 R02 …; do git -C <deposito> show origin/<ramo>-m${R#R}:.riparazione/referto-$R.json > <C>/referti/$R.json; done`
   e `git show origin/<ramo>-kNN:<C>/collaudi/KNN.json > <C>/collaudi/KNN.json`. Poi, tutti verdi: `guardia-ramo`,
   `valida-referto`, `valida-collaudo`. `applica --git <deposito>` li rilancia comunque da sé, **guardia-ramo
   compresa** per ogni riparatore con il ramo in `sessioni.json`: un file rosso, non finito, o un ramo con la guardia
   rossa la ferma. Una regola fa eccezione: «fino a 40 voci il collaudo non si fa a campione». `applica` e `pronte`
   la tengono solo dall'onda scritta in `campione_fino_a_40_dall_onda` del piano. Lì non fermano niente: lasciano
   aperte le voci chiuse a campione, e `pronte` le mette nell'elenco A da ricollaudare. Senza il campo `applica`
   le chiude come prima, e il rosso lo dà solo `valida-collaudo`: la regista scrive il campo prima di lanciare
   `applica`. Senza `--git` la guardia non si rilancia: all'unione si usa sempre `--git`. Un ramo con la guardia
   rossa **non si unisce**: si corregge, o si toglie dall'onda, e se serve una deroga la firma Nicola.
2. I rami si uniscono nel ramo di integrazione `<ramo della regista>` del deposito bersaglio, in ordine di
   numero. Dentro un'onda i conflitti attesi sono **zero**: un conflitto vuol dire che un guardiano ha
   fallito. Ci si ferma e si capisce perché, prima di ricucire.
3. **Le prove sull'albero unito**, una volta:
   - sito: `npm run verify`, poi `tests/sql/harness/apply.sh` e `tests/sql/harness/run.sh` (Postgres
     locale), poi la CI al push su `claude/**`;
   - macchina: `node cervello/cancello-lotto.mjs` e `node cervello/radiografia-in-corsa.mjs`.
   Sono le prove che il 5/11 diventavano rosse solo dopo l'unione (8). Una voce `rompe_altro`, o rossa
   dopo l'unione, si toglie da sola col suo commit (`git revert`): per questo una voce per commit.
   **Il controllore d'onda** (`CNN`, sessione nuova su `ad-mycity`, dove ci sono i senior, ramo `<ramo della regista>-cNN`, tag `onda-N-controllori`, titolo «CNN») parte appena il ramo
   unito è spinto. Il prompt è una riga: *«Sei il controllore CNN. Leggi cervello/riparazione/LEGGIMI-controllore.md
   e controlla l'onda N della cartella <C>: integrazione <ramo> @ <sha>, base <sha>.»* Il suo referto si
   copia in `<C>/controlli/CNN.json`. Sul suo ramo deve esserci solo quel file (`git diff --name-only`).
4. **FERMATA 2** (dopo l'onda 1) e **FERMATA 3** (dopo l'onda 2), nei quattro blocchi: i numeri veri da `conti --cartella <C>` e da
   `applica --cartella <C>` a vuoto (quante reggono, quante no, quante passano all'onda 2), il costo misurato
   (`node cervello/conto-token.mjs` per i workflow della regista; per le sessioni figlie `usage.cost_usd` di
   `get_session` di ognuna: il `conto` dei referti porta solo gli agenti, non i dollari) e la quota da `get_session`. Si va avanti solo con «via la seconda».
5. **Le onde dopo:** `dividi --cartella <C> --base <SHA dell'integrazione>` (più `--file-chiavi` con le voci
   `serve_file_altrui` e `non_fatto` da rifare), con `--ultima` sull'ultima onda; poi `schede`,
   `copertura-prima`, e di nuovo F1-F3.
6. **La cucitura**, dopo l'ultima onda: le voci di `piano.cucitura` (al massimo 40) si fanno sul ramo di
   integrazione con `.claude/workflows/ondata-snella.js` (`tech` costruisce, `qa` collauda, tetto 12).
   `piano.eccedenza` resta nel registro per la campagna dopo: si dice, non si nasconde.
   Poi **il controllore finale** (`CF`) su tutto il diff della campagna, con il giro dei flussi che incassano
   in palestra se è accesa. Le PR escono di bozza solo con `CF` letto da `applica`.
7. Si toglie `.riparazione/` dall'integrazione. **Una PR per deposito**, in bozza finché tutto non è verde,
   col titolo che descrive il comportamento. Le migrazioni nuove del sito sono 🔴 a parte: si
   applicano solo con «ok migrazioni» di Nicola.
8. **Il registro:** `applica --cartella <C>` (a vuoto: scrive `decisioni.json`), poi `applica --scrivi`.
   Contano solo le voci che **reggono**. Prima dell'unione vanno nel registro solo le note
   (`riparazione_GG_MM`), i «già riparati» confermati e i difetti nati. Le chiusure dopo che Nicola ha unito:
   - sito: `node cervello/chiudi-sito.mjs <C>/frammenti --applica --pr <N> --commit <sha>`;
   - macchina: `node cervello/auto-fix.mjs verifica --applica`. `applica` ha già tolto la vecchia prova a
     pattern dalle voci che non reggono (AR-444: altrimenti `auto-fix` le richiuderebbe da sole).
   I nati della macchina (`<C>/nati-macchina.json`) prendono l'id da `node cervello/prossimo-ar.mjs`.
9. `conti --cartella <C>`: prima e dopo, incrociando le chiavi. «N chiusi» si dice solo dopo questo.
10. **Il messaggio finale**, nei quattro blocchi, più tre riparazioni scelte a caso fra le `si_chiude` di
    `<C>/decisioni.json`, con il loro `verifica_comando` rilanciato sul ramo di integrazione e l'uscita copiata,
    più il conto da `node cervello/conto-token.mjs`. La memoria: `STATO.md`,
    `LAVORO-APERTO.md`, `DECISIONI.md`, l'ESITO con `node cervello/chiusura-loop.mjs registra …`, il
    voto in `memoria-squadra/ad.md`.

## Le falle riservate

Hanno un binario a parte: una sessione privata, che riceve i dettagli solo in chat (`send_message`), con
messaggi di commit generici e, nel deposito pubblico, solo il numero R. Se il filtro di sicurezza blocca
il passaggio dei dettagli, la voce resta aperta e va nella lista per Nicola. Mai un dettaglio nel deposito.

## Quando ti fermi e chiedi a Nicola

A ogni fermata di questa lista mostri, nei quattro blocchi, cosa è successo, cosa proponi e cosa resta fermo
intanto. Riparti solo con la sua risposta, scritta: «via», «togli RNN», «continua senza», o quello che dice.

- extra a pagamento (`isUsingOverage`) o un blocco della quota;
- la terza bocciatura sulla stessa voce;
- un guardiano rosso due volte sulla stessa sessione dopo la correzione;
- un conflitto all'unione dentro un'onda;
- un controllore che trova rosse più di 1 voce su 10 dell'onda;
- agenti o costo oltre la stima della fermata 1;
- qualunque azione 🔴 (deploy, migrazioni sul database vero, prezzi, messaggi a persone vere).

## I comandi del programma, in una tabella

| Comando | Cosa controlla | Uscita |
|---|---|---|
| `perimetro` | sceglie le voci e mette da parte quelle «fuori» | 0 · 3 se non c'è niente |
| `dividi` | un padrone per file nell'onda, gravi prima, fasce di migrazione | 0 · 1 |
| `schede` | scrive le schede e il registro compatto | 0 |
| `copertura-prima` | ogni voce in un posto solo, ogni file un padrone, schede uguali al piano | 0 · 1 · 3 |
| `segnaposti` | nessun segnaposto nelle schede | 0 · 1 · 3 |
| `guardia-ramo` | il risultato del ramo: file propri, prove (importate o lette per nome), migrazioni, temporanei, id nei commit | 0 · 1 · 3 |
| `valida-referto` | formato, chiavi, asticella, prova rimessa, una voce per commit, riservate | 0 · 1 · 3 |
| `valida-collaudo` | verdetti, lenti, prova rimessa, regola del campione ricalcolata | 0 · 1 · 3 |
| `prova-unione` | nessun file in due rami, l'unione di prova non litiga | 0 · 1 · 3 |
| `applica` | chi si chiude e chi no, coi controllori di `controlli/`; con `--scrivi` frammenti e registro | 0 · 1 · 3 |
| `conti` | prima e dopo, per chiave | 0 · 1 |

L'uscita 2 vuol dire «non ho potuto misurare»: non è mai un verde. Le prove del programma:
`node --test cervello/test/riparazione-sessioni.test.mjs`, con le mutazioni di AR-1163 in
`cervello/mutanti.json`.
