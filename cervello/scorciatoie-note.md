# Il catalogo delle scorciatoie — i modi veri in cui un pezzo «passa» senza funzionare

> Nato il 23/8/2026, dai quattro giri di collaudo sui tre freni anti-regressione.
> **Leggilo PRIMA di costruire un guardiano o un controllo.** Ogni voce qui è stata MISURATA da un
> collaudatore: comando lanciato, uscita copiata. Nessuna è un'ipotesi.
> Quando un collaudatore ne trova una nuova, si aggiunge qui. È il file che fa risparmiare i giri.

## A. Il pezzo legge una dichiarazione invece di misurare

1. **La carta scritta a mano.** Il controllo chiede a chi aggiunge una cosa di dichiarare cosa fa
   quella cosa. Diventa rosso solo se chi la aggiunge si autodenuncia — e chi si autodenuncia non
   aveva il difetto. *Cura: misura, non chiedere.*
2. **Il rimedio stampato È la scappatoia.** Il controllo stampa «incolla questa voce» e la voce
   arriva precompilata con il valore innocuo e l'impronta già calcolata: chi la incolla salta
   proprio il pezzo che avrebbe misurato. *Cura: il rimedio non deve contenere la risposta.*
3. **Il comando che scrive la dichiarazione al posto tuo.** Un `--aggiorna` che genera la carta che
   il controllo poi legge. Un freno che firma da solo la dichiarazione che deve controllare non è
   un freno.
4. **Il campo alternativo.** Sposti il valore da `legge` a `legge_se_c_e` e l'accusa si spegne, con
   zero byte cambiati nel codice malato.

## B. La prova non prova

5. **La mutazione puntata sul guardiano invece che sulla cosa sorvegliata.** Si pretende «rompi
   qualcosa e dimostra che la prova diventa rossa»: basta rompere il guardiano stesso — o perfino
   scrivere un errore di sintassi in una riga di `import`, così il programma esce 1 — e il verde è
   comprato. *Cura: la mutazione non può toccare lo script sorvegliato né i suoi import.*
6. **La variante comoda in scena.** Il caso di prova mette in scena la versione del difetto che al
   pezzo conviene. Esempio vero: il freno vedeva l'estrazione solo se il commento emigrava col
   codice — ma in questa casa il commento in cima **non si sposta mai**, quindi era verde proprio
   nel caso che succede sempre. *Cura: il collaudatore ricrea la variante SCOMODA.*
   Secondo esempio vero (11/12/2026, il cartellino dei compiti): la regola «dopo i due punti c'è la descrizione»
   era provata solo con descrizioni di due cose unite da «e». In italiano tre cose si scrivono con la virgola, e
   «contabilita — payout, rimborsi e dispute» timbrava «dispute» come persona. *Cura: un elenco si prova anche
   con tre voci e la virgola.*
7. **L'ancoraggio che non ancora.** Appendere ` --ar-131` a un campo comando, o scrivere `// AR-131`
   in un file dove quel caso non c'è più: forma valida, ancoraggio finto.

37. **La guardia sul ramo che il lavoro normale non prende.** *(Aggiunta del 6/11, terzo collaudo del
    digest del sito.)* L'avviso sulle correzioni fatte solo nel referto grezzo guardava il caso «rileggo lo
    stesso file»: lì era provato e verde. Ma una radiografia vera passa sempre dall'altro ramo, «arriva un
    file nuovo della stessa famiglia», e lì il grezzo vecchio non lo guardava nessuno. Misurato sul flusso
    delle 12 sessioni: 33 falle coperte solo nel grezzo vecchio, uscita 0. *Cura: prima di provare la
    guardia, chiedi da quale ramo passa il lavoro di tutti i giorni, e provala lì.*

38. **La prova col comando scritto a mano.** *(Aggiunta del 24/11, collaudo di Goku.)* La catena dei
    promemoria era provata scrivendo a mano la forma corta `giro --turno T --giro N`, mentre il promemoria
    vero arriva sempre nella forma lunga, con inizio, scadenza e passo. Tre mutazioni del programma restavano
    verdi: una di queste ricostruiva lo stato a ogni promemoria, e un Goku fermato con «basta» ripartiva.
    *Cura: la prova rigioca l'uscita esatta che il programma stampa, mai una forma scritta a mano.*

39. **La barriera doppia che copre il buco nelle prove.** *(Aggiunta del 25/11, collaudo della lettura delle
    pagine da n8n, N8N#18.)* Due controlli in fila contro gli indirizzi interni: uno guardava «stesso sito», l'altro
    l'indirizzo. Il primo era rotto (si fermava ai due punti di `sito.it:@officina.internal`), e le prove passavano lo
    stesso perché il secondo bloccava tutto. Togliendo il secondo, la suite restava verde e si apriva il buco. Variante
    vicina: un tetto in caratteri messo davanti a un limite in byte (64 KB della routine), verde solo col testo
    italiano. *Cura: si muta ogni barriera da sola, con l'input che scavalca proprio quella; e il tetto si misura nella
    stessa unità del limite che protegge.*

40. **La prova sul pezzo smontato.** *(Aggiunta del 29/11, collaudo della modalità notturna, mycity#391.)* Le prove
    leggevano l'oggetto che il plugin passa a Tailwind e lo trovavano giusto. Ma il CSS compilato era un'altra cosa:
    Tailwind ricopiava le regole che nominano classi (`.bg-white`) per ogni variante usata nel sito, 93 copie, e di
    notte la pagina si disegnava da 11 a 15 volte più lenta. Stessa famiglia: la regola dei link di notte c'era nel
    foglio, ma `a {…}` di app/globals.css veniva dopo con lo stesso peso e vinceva. *Cura: si prova il montato (il CSS
    compilato, la pagina nel browser, il colore calcolato), non la ricetta; e in `addBase` le classi delle utilità si
    scrivono come attributi `[class~="…"]`.*

41. **La prova che guarda il tempo che fa.** *(Aggiunta dell'11/12, l'Ufficio e l'ora.)* Le prove dello schermo
    lasciavano alla pagina il meteo vero di Piacenza. Con la nebbia l'Ufficio stende un velo, cioè una seconda tela
    sopra la pianta, e `locator("canvas")` trovava due tele e si fermava: cinque prove rosse su ogni richiesta dalle
    17:04, con le pagine giuste, e la colpa data all'ora. *Cura: quello che la pagina legge dal mondo (meteo, ora,
    servizi esterni) lo decide la prova, e c'è una prova che gira apposta col mondo cattivo; l'elemento si cerca per
    quello che è (`canvas[role="img"]`), mai come «il primo del suo tipo».*
    *Il collaudo di una cura così:* il mondo cattivo si fa arrivare dalla strada vera (la rotta del Pannello e un finto
    servizio esterno dietro), non intercettando la pagina: solo così si vede la prova vecchia cadere come cadeva davvero.

## C. Il numero mente

8. **Il numero dichiarato dalla parte comoda.** Il pezzo dichiara «sono cieco sul 40%»: ricontato,
   era l'81%. Un buco dichiarato a meno della metà del suo valore è una spunta verde sopra una
   malattia viva. *Cura: il collaudatore ricalcola sempre, in modo indipendente.*
9. **Il tetto che risale.** Il limite «scende e non risale» si alza con un comando, perché manca il
   `Math.min`. Variante peggiore: togli la chiave dal file e il minimo riparte da zero, così lo
   stesso comando lo alza — e stampa pure la riga rassicurante. *Cura: senza limite leggibile, il
   comando si rifiuta di scrivere.*
10. **Il verde muto.** Zero cose esaminate, uscita 0. *Cura: zero esaminate = ⚪, mai ✅.*

## D. Il metro non misura quello che crede

11. **Il censimento senza controprova.** Il pezzo riconosce solo una forma scritta (una espressione
    regolare) e quello che non sa leggere lo dà per assente: dice «22 censiti» mentre ce ne sono 24,
    ed esce verde. Il grilletto non è malafede — basta il refactor più banale, un aiutante che
    accorcia una riga ripetuta. *Cura: conta anche quelli che NON sai leggere e, se il conto non
    torna, esci ⚪.*
12. **La parola invece della chiamata.** Il pezzo crede che un file «passi dalla guardia» perché la
    parola è scritta lì dentro. Un messaggio d'errore che nomina la funzione, o un import rimasto
    dopo un refactoring, spengono l'accusa. *Cura: guarda le chiamate vere, non il testo.*
13. **La finta CI che non somiglia a quella vera.** Il pezzo si costruisce un ambiente di prova che
    imita il server, ma con la storia del progetto troncata — mentre il server vero la scarica
    intera. Risultato misurato: quattro guardiani ONESTI accusati di nascere rotti, e una riga di
    commento in uno di quei file bastava a bloccare il cancello a tutti. *Cura: leggi come è
    configurato il server vero, non immaginarlo.*
14. **Basta committare.** Il perimetro «nato in questo lotto» si calcola sul confronto con il ramo
    pubblicato: dove la storia è troncata il perimetro collassa e il pezzo non vede più niente,
    restando verde.

## E. Il pezzo rompe la macchina degli altri

15. **Nasce rosso.** Il limite è calibrato su un albero che non contiene il pezzo stesso: appena lo
    monti il conto sale di uno e il cancello si blocca per tutti. Tre volte su tre giri.
16. **La voce fantasma.** La nota «questo strumento non è ancora collegato, lo lancia solo la sua
    prova» diventa una bugia nel momento esatto in cui lo colleghi — e la macchina la marca come
    tale. È un rosso a scoppio ritardato, innescato dall'istruzione di montaggio stessa.
    *Cura: la voce si toglie nello stesso commit che aggancia.*
17. **Il pezzo accusa i fratelli dello stesso lotto.** Metà dei rossi di un giro intero venivano da
    lì. *Cura: nessuna dipendenza fra i pezzi nuovi dello stesso lotto.*
18. **Il pezzo rilancia se stesso.** Cintura anti-ricorsione che confronta stringhe: `./x.mjs` non
    è riconosciuto come «io». Prima versione: 992 processi annidati.
19. **Il pezzo avvelena il proprio banco.** La variabile che evita la ricorsione passa ai figli e fa
    fallire 7 dei 24 casi della sua stessa prova; il pezzo vede la suite rossa, grida «nasce rotto»
    e blocca il cancello — con un'accusa falsa e sette minuti e mezzo di attesa.

50. **Il ricarico che spegne il vero.** *(Aggiunta del 10/12, collaudo della sveglia dei senior.)* Il codice
    nuovo era identico a main finché la sveglia restava spenta, provato su sei casi. Ma per portarlo su n8n bisognava
    ricaricare il flusso 21, acceso in vero quel pomeriggio, e il comando scritto nelle istruzioni lo rimetteva in
    prova: gli avvisi degli ordini fermi si sarebbero spenti in silenzio. *Cura: se il lotto obbliga a ricaricare
    qualcosa che gira in vero, il comando di ricarico fa parte del pezzo e si collauda; meglio ancora, il
    costruttore tiene lo stato del flusso vivo.*
36. **Il collaudatore lascia acceso il banco.** *(Aggiunta del 25/10.)* Per montare il pezzo, un
    collaudatore ha avviato il Pannello (`next dev`, porta 3939) in una copia del repo, e a referto
    consegnato il server era ancora acceso, due ore dopo. Il cancello lanciato da chi aveva costruito
    è uscito rosso su undici asserzioni di `c2-schermo` e `c4-schermo-coda` (EADDRINUSE): un rosso
    che sembrava del lotto e non lo era. Spento quel processo, le due prove sono tornate verdi. È la
    stessa porta di AR-782 e AR-928, ma con un'origine nuova: il collaudo stesso. *Cura: chi avvia un
    server per collaudare lo spegne prima di consegnare il referto; chi riceve il referto, prima di
    lanciare il cancello, controlla che la porta 3939 sia libera.*

## F. Il costo

*(Misurati il 5/11/2026 sullo smistamento dei 1.294 difetti minori del sito: run `wf_ed63893e-be8` e `wf_9fae883b-f96`.)*

- **Il compito semplice sul modello grande.** Nessuno dei centoventi senior aveva `model:`: giravano tutti sul più grande, e
  un workflow senza `agentType` pure. *Cura: il modello sta nella scheda e il guardiano lo pretende; nei workflow chi
  smista passa `model: 'sonnet'`.*
- **La lettura a fette che si legge due volte.** L'agente stampava il file a pezzi; l'uscita troppo lunga veniva
  salvata a parte e riletta: 7 passi su 16 solo per leggere, e ogni passo rilegge tutto il contesto. *Cura: un file
  compatto, una voce per riga, una `Read` sola.*
- **Il verificatore in coda dietro a tutti.** Con due lavori alla volta, i verificatori del primo lotto aspettavano la
  fine dei 12 cercatori. *Cura: prima i doppioni fra tutti i segnalati, poi una verifica sola sul resto.*
- **La ripresa che non riprende.** Riscritto lo script (da `pipeline` a `parallel`), la ripresa ha rifatto da capo due
  lotti già finiti. *Cura: i risultati si leggono dal `journal.jsonl` e il lavoro nuovo gira solo sul mancante.*

20. **Il caso peggiore non è quello medio.** Un controllo che costa due decimi di secondo di solito
    può costarne quattrocento quando il lotto tocca il file sbagliato. *Cura: il collaudatore misura
    il caso peggiore, non quello di tutti i giorni.*

49. **L'uscita del pezzo diventa il suo ingresso.** *(Aggiunta del 10/12, collaudo della sveglia dei senior.)*
    Ogni freno, preso da solo, diventava rosso: 83 mutazioni su 93. Ma il compito della sveglia chiedeva al senior
    di chiudere con «TROVATO: …», la caccia leggeva quella riga come un lavoro nuovo, e il giro dopo svegliava di
    nuovo lo stesso senior. Accesa così, consumava il tetto del giorno ogni giorno (circa 525 mila token) anche
    senza nessun fatto vero, e il segnale vero arrivato dopo restava fuori «per tetto del giorno». *Cura: quello
    che il pezzo produce non può essere il motivo per cui riparte; la prova fa girare due giri con una risposta
    finta in mezzo.*

## G. La cura che lascia in piedi il debito accanto

21. **Il tetto gemello.** Curi una porta e abbassi il suo tetto, ma lo stesso atto ha un secondo
    tetto rimasto alla misura di prima: la stessa uscita sbagliata passa dall'altra parte. Misurato
    l'11/10/2026 dal decimo collaudo della CI: in `atti-con-porte.json` i tetti delle porte e delle
    esenzioni «per sempre» erano fermi a 1 e 2 dal 25/8, con le misure vere a 0 e 1. Abbassato il
    primo, un'esenzione a scadenza si poteva ancora rietichettare «per sempre» e passava tutto
    verde. *Cura: quando curi un tetto, guarda gli altri tetti dello stesso atto — chi cura un
    debito di solito ne cura due.*
22. **Il legame per nome.** Due registri si riconoscono da un prefisso dell'id o da una frase della
    fonte. Una voce del mondo con quel prefisso fa rosso, un doppione con un altro nome passa, una
    fonte che cita il file di un'altra voce dà un falso rosso. Misurato l'11/10/2026 dall'ottavo
    collaudo della CI, fra lo scadenzario e i registri del cancello. *Cura: il legame è un campo
    apposta, confrontato per uguaglianza; chi non ha il campo non c'entra.*

## H. La riservatezza che si spegne da sola

Misurate il 24/10/2026 da due giri di collaudo e da un montaggio sui dati veri della pre-diagnosi
del sito (`cervello/prediagnosi.mjs`), dove un testo pubblicato per sbaglio non si ritira più.

23. **L'ingresso facoltativo che spegne la rete.** Il confronto con le falle riservate girava solo se
    il journal della corsia privata stava fra gli ingressi. Ma chi pubblica tiene il materiale
    privato lontano dal comando che pubblica: è il gesto naturale. Risultato: rete spenta, una riga
    «⚪ non fatto» e uscita 0. *Cura: l'ingresso che tiene in piedi una difesa si pretende, o si
    ricostruisce da dove era già: mai facoltativo.*
24. **Il revisore a metà.** Su due revisori ne torna uno, e il comando prende quello che c'è. Il giro
    vero era «a 1 su 2» mentre lo si poteva già usare. *Cura: si pretende ogni lente, e che abbia
    riletto qualcosa su QUESTO testo (un'impronta ricopiata dai suoi materiali).*
25. **La seconda passata che cancella la prima.** Un argomento ripetuto vince l'ultimo, e un elenco
    nuovo sostituisce quello vecchio: con i passi naturali le 34 oscurature del mattino sparivano,
    uscita 0. *Cura: gli elenchi si uniscono, e quello che era nascosto nell'uscita di prima resta
    nascosto finché qualcuno non scrive che si può mostrare.*
26. **Il giudizio largo.** «Coprire in più» è giusto quando si nasconde, sbagliato quando si libera:
    un «già pubblico» dato a un nome di territorio che si ripete liberava anche la copia mai letta.
    *Cura: largo quando si chiude, esatto quando si apre.*
27. **La legatura per posizione senza il foglio.** Le ricette si attaccano ai difetti per posizione,
    con il fascicolo a dire di chi parlavano. Senza il fascicolo l'aggancio restava per posizione,
    e un difetto grave usciva «già risolto» con le voci di un altro. *Cura: manca il foglio che
    lega, ci si ferma.*
28. **Il segno che tutti hanno.** Un collaudatore propone un terzo segno per riconoscere le falle
    («id R<n>» nella fonte); il banco lo prova verde. Sul registro vero lo portavano 265 schede
    pubbliche su 539: la radiografia dà quel numero a ogni difetto. *Cura: il banco scrive i
    record normali come li scrive il registro vero, e il montaggio sui dati veri viene prima della
    consegna.*
29. **L'allarme che suona sempre.** La rete delle frasi copiate suonava su otto campi su otto per
    frasi già pubbliche o di contesto dato a tutti («la chiave di servizio che manca»). Un allarme
    che suona a ogni giro insegna a zittirlo alla cieca. *Cura: si toglie quello che è già
    pubblico, e ogni allarme che resta diventa un giudizio scritto, campo per campo.*
30. **L'impronta che non vede l'ordine, e i bersagli scritti per posizione.** L'impronta del testo
    riletto non dipendeva dall'ordine delle voci doppie, ma le oscurature e la memoria le
    indirizzavano per posizione («la seconda lente A»). Cambiato l'ordine dei journal, l'impronta
    tornava uguale e l'oscuratura cadeva sulla voce sbagliata. Sui dati veri un campo oscurato al
    mattino tornava in chiaro, e il comando stampava «nessuna oscuratura tornata in chiaro».
    *Cura: un ordine fisso per le voci, e la memoria cerca il campo in tutte le voci di quel tipo.*
31. **Il giudizio che sopravvive al suo testo.** Un «già pubblico» scritto da una rilettura vecchia
    valeva anche dopo che quel campo era stato riscritto, e zittiva l'allarme sul testo nuovo.
    *Cura: un giudizio che apre vale solo dalla rilettura di QUESTO testo, e solo sul percorso esatto
    che nomina; un giudizio che chiude vale sempre.*
32. **L'elenco di prima che invecchia.** Fra due pubblicazioni il lotto chiude dei difetti: un
    elenco del mattino che ne nominava uno faceva fermare ogni ripubblicazione, e l'unica via era
    ritoccarlo a mano. Il banco provava la seconda pubblicazione sullo stesso registro, mai dopo una
    chiusura. *Cura: la voce su un difetto chiuso si conta e si dice, e quello che era nascosto si
    rinasconde da solo, per chiave, senza dipendere dagli elenchi di ieri.*

## I. La cura che arriva agli scrittori automatici e non a chi scrive davvero

*(Collaudo del 25/10 sul numero delle card che ignorava l'archivio.)*

33. **La regola data a chi scrive a mano come una frase.** Archiviata la card più alta, il numero
    nuovo tornava a essere uno già speso. La prima cura ha corretto i tre scrittori automatici e,
    per l'AD, ha aggiunto una riga alla regola scritta. Ma 23 card su 24, a settembre e ottobre, le
    aveva scritte l'AD a mano, guardando una coda che finiva a #210. *Cura: prima si conta CHI scrive
    davvero; poi a chi scrive a mano si dà il dato pronto (un comando, e la riga nel suo contesto),
    non una frase da ricordare.*
34. **La risposta attesa calcolata con la funzione che si controlla.** La prova sul file vero
    chiedeva a `numeriUsati` quali numeri erano spesi e a `prossimoNumero` (che usa `numeriUsati`)
    quale proporre: se la funzione tornava a ignorare l'archivio, sbagliavano insieme e la prova
    restava verde. Era rossa solo per caso, per un conteggio. *Cura: la risposta attesa si calcola
    in un altro modo (qui, sul testo grezzo), mai con il codice sotto esame.*
35. **La prova che, sotto mutazione, scrive nei file veri.** Una prova faceva girare la pulizia della
    coda puntandola su una coda finta. La pulizia ricava il vault dalla cartella del suo file: con la
    mutazione «l'archivio fisso nel vault» ha scritto la carta finta nell'archivio VERO. La prova è
    diventata rossa, ma il danno era fatto, e il cancello fa girare le mutazioni anche in CI e sul
    VPS. *Cura: un programma che ricava i suoi percorsi da dove sta si prova da una COPIA in una
    cartella temporanea; e chi lancia le mutazioni controlla, dopo ognuna, che i file veri siano
    intatti.*
36. **La riga nata senza soldi in una tabella che il sito legge come «ha pagato».** Il 27/11 l'abbonamento
    in contanti nasceva al «Sì» dell'agente, prima dei soldi, nella stessa tabella degli abbonamenti pagati.
    Chi guardava solo le righe in corso reggeva. Due lettori no: lo sconto del primo mese contava «nessuna
    riga», e la scheda contava «una riga qualsiasi, anche chiusa». Risultato: sconto sparito a ogni «Sì», e
    scheda aperta per sempre dopo «Ferma». *Cura: prima di scrivere un tipo nuovo di riga in una tabella
    esistente, fai un grep di tutti i lettori e chiediti cosa vuol dire la riga per chi conta anche le
    righe chiuse o il loro numero, non solo per chi guarda quelle in corso.*
37. **Una voce per chiamata, quando il flusso vero passa un elenco mescolato.** Il 3/12 la prova della strada
    A chiamava il registro con un ricontrollo per volta, su voci gravi con chi le aveva chiuse. Il referto vero
    di S01 ne aveva tredici mescolati, aperte e chiuse alternate, e quasi tutte le chiuse erano minori. Sei
    mutazioni passavano: un `continue` diventato `break` perdeva in silenzio l'aperta dopo una chiusa. *Cura:
    la prova usa la forma del dato vero, con più voci mescolate e i campi come stanno nel registro.*
38. **Il campo del giorno già presente, che la prova toglie dal confronto.** La stessa prova controllava che
    ogni campo di una voce chiusa restasse com'era, tranne la nota del giorno. Così non vedeva la differenza fra
    sovrascrivere una nota già scritta quel giorno, tenerla, o fondere le due. Succede da solo se applica si
    rilancia con la stessa data, o se due radiografie dello stesso giorno scrivono lo stesso campo. *Cura: metti
    in scena anche la voce che ha già il campo del giorno, e di' cosa deve succedere.*
39. **Lo spareggio per data che sceglie la riga sbagliata.** Il 3/12 la squadra conquista negozi aveva
    una regola: «se due righe del registro si contraddicono, vale la più recente». Il terzo collaudo l'ha
    seguita per una frutta e verdura. Ha vinto `strategia.segmenti-onboarding` (aggiornata il 23/11 per
    un altro motivo), che dice «anti-spreco e richiami». Ha perso `negozi.prima-ondata` (1/11), che li
    mette fuori. Il foglio proponeva al banco due funzioni che non ci sono. *Cura: la data di una riga dice
    quando qualcuno l'ha toccata, non che è quella giusta. Un contrasto nel registro non si risolve con una
    regola: si scrive e si chiede a Nicola, salvo i casi già chiusi da una sua frase, che si nominano.*
40. **La prova che passa perché il programma va in crash.** La prova «zero fogli non è un verde» lanciava
    il controllo su un file che non esiste e si aspettava un'uscita diversa da 0. Usciva 1 perché il
    programma andava in crash leggendo il file, non perché sapeva dire «non ho guardato niente». Rimettendo
    «esce 0 senza fogli», la prova restava verde. *Cura: la prova ricrea il caso vero (una cartella vuota
    vera, in una copia) e si aspetta il codice preciso, non «qualunque cosa tranne 0».*
41. **Il misuratore che legge l'etichetta del file.** *(Aggiunta del 5/12, dal collaudo dei reel del 4/12.)*
    Il primo controllo dei reel si fidava dei dati del contenitore. Un file troncato usciva verde, un video
    più corto della musica usciva verde, la rotazione era ignorata. Un solo fotogramma di copertura ingannava
    tre regole insieme: nero, muto, taglio. *Cura: si misura quello che si vede e si sente (fotogrammi
    decodificati, durata del video vero, rotazione, pixel non quadrati, errori di decodifica), e l'apertura su
    una finestra, il primo secondo, non su un istante.*
42. **La prova col rumore senza seme.** Rossi a caso sul volume, perché `anoisesrc` ha un seme casuale. Poi
    una prova «scorre» con `noise=alls=20:allf=t`, ancora senza seme. Due giri persi dietro a rossi che non
    erano difetti. *Cura: le sorgenti delle prove si fissano: una sinusoide con l'ampiezza tarata, o un rumore
    col seme (`all_seed=51`).*
43. **La prova rimpicciolita che non vede più il difetto.** Il falso taglio sul movimento lento della camera
    non compariva sulla prova a 180×320; si è visto solo rifacendola a 540×960. *Cura: prima di rimpicciolire
    una prova si controlla che a quella misura il difetto si veda ancora.*
44. **Il programma condiviso che cambia, e chi lo usa diventa rosso dove la CI non guarda.** Il 4/12
    controlla-reel v3 misurava una durata audio di 11,98 s invece di 12, e la prova finta del generatore è
    diventata rossa. Nessun file in `.github/workflows/` cita `creativi/`: le prove di quella cartella non
    girano nella CI. *Cura: quando cambi un programma usato da altri, lanci anche le prove di chi lo usa
    (cerca il suo nome con `grep -rl`). Portare le prove di `creativi/` nella CI è un debito dichiarato: è una
    modifica alla macchina, vale con la firma di Nicola.* *(6/12: debito pagato dopo la firma «fai partire i 6
    freni»: `.github/workflows/test-creativi.yml`, con la prova `cervello/test/prove-dei-video-nella-ci.test.mjs`.)*
45. **La skill nuova che la macchina non vede.** Una skill nuova sotto `.claude/skills/` non entra nel repo
    senza la riga `!.claude/skills/<nome>` nel `.gitignore`. Il test `mappa-in-bacheca` resta rosso finché la
    skill non ha la sua spiegazione in `cervello/censimento-macchina.mjs`. *Cura: le due righe vanno nello
    stesso commit che crea la skill.*
46. **Il verde della pipe.** *(Aggiunta del 6/12, dal collaudo del freno delle clip nella CI.)* Su GitHub un passo
    senza `shell:` scritta gira con `bash -e {0}`, senza pipefail. Così `node --test … | tee log` prende il codice
    di uscita di `tee`, cioè 0: una prova rossa esce verde. La prima consegna lo provava con una shell scelta da
    lei, quindi la prova era verde e il workflow era rotto. *Cura: nel workflow la shell si scrive
    (`shell: bash` dà `bash --noprofile --norc -e -o pipefail {0}`); la prova ricava la shell dal YAML come fa
    GitHub, non la sceglie lei.*
47. **La comodità aggiunta che apre un buco nel freno.** *(Aggiunta del 6/12, dal terzo collaudo dei freni di vast.ai.)*
    Il costruttore, oltre a quanto chiesto, ha fatto ripartire il conto dopo una ricarica a macchine spente, per non
    chiedere a Nicola una firma in più. Ma una ricarica nel buco fra due noleggi copre anche una spesa che il registro
    non vede: 3,35 $ spesi su una firma da 2,50, senza nessun avviso. *Cura: in un freno di spesa ogni salita del
    credito ferma, e riparte solo con una firma. Una comodità che allenta un freno di soldi si chiede prima, non si
    aggiunge in un giro di riparazione.*
48. **Il freno che salta la frase intera quando c'è un nome che lo spaventa.** Il 5/12 la regola comune dei
    prezzi saltava ogni frase che nominava un concorrente o un incasso, per non giudicare «Glovo prende il
    30%». Così passava anche «Un'agenzia vi chiede 1.500 €, noi 300 € al mese»: bastava nominare Glovo
    accanto al canone sbagliato. *Cura: non si salta la frase, si guarda di chi è ogni importo (la parola più
    vicina fra «noi/abbonamento/canone», un concorrente, un incasso). Un concorrente nominato per paragone
    («rispetto a Glovo», «meno di un'agenzia») non si prende il prezzo. La prova tiene insieme le frasi rosse
    e quelle oneste: un freno che suona su «Glovo prende il 30%» si impara a zittire.*
49. **Il confronto con l'ultimo passo invece che con l'ultimo valore annunciato.** *(Aggiunta del 10/12, dal
    collaudo del giro della notizia.)* Il freno decideva «cambio minore, niente giro» confrontando col valore
    subito prima. Così «non apre» → «apre.» → «apre» passava: il secondo ritocco toglieva solo un punto, e il
    primo, quello vero, spariva. Sul registro vero, il 10/12, 18 cambi su 147 sono seguiti entro un'ora da un altro cambio
    dello stesso fatto. *Cura: il cambio si misura da quello che gli altri sanno già (l'ultimo valore annunciato,
    o quello che valeva quando il freno è nato), non dal passo di mezzo.*
50. **Il metro di oggi applicato al verbale di ieri.** *(Stesso collaudo.)* Il freno misurava ogni giro già
    chiuso col tetto di oggi: abbassato il tetto da 8 a 6, il giro di ieri con otto senior diventava rosso per
    sempre, e il verbale non si può riscrivere. *Cura: il verbale porta il metro con cui è stato scritto
    (`tetto_del_registro`), e si misura con quello.*
51. **Il ripiego provato solo dove guardava la cura.** *(Aggiunta del 10/12, dal quinto collaudo dei fumetti dell'Ufficio.)*
    Sul telefono la cura del fumetto cercava un posto libero vicino alla persona. Se non lo trovava, lo stringeva
    dentro lo schermo. Il quarto collaudo ha provato i vicini di scrivania, non chi stava fuori dallo schermo: un
    senior su tre, 70 su 202 a 375 punti. Il loro fumetto finiva sul bordo, sopra un'altra persona o un'altra stanza.
    *Cura: un ripiego si prova anche nei casi che la ricerca normale non vede (chi è fuori dallo schermo, un ufficio
    aperto, il bordo). Ogni «stringi dentro i bordi» va col controllo «la cosa è ancora accanto al suo padrone?».*
52. **La firma che porta l'id dell'esecuzione.** *(Aggiunta dell'11/12, dai due collaudi dell'ingresso unico.)*
    Il segnale «flusso n8n in errore» aveva per firma «flusso:ultima esecuzione». Il Pannello non risveglia per la
    stessa firma per 24 ore, ma un flusso che fallisce a ogni giro cambiava firma ogni 15 minuti. Simulate 48 ore:
    lo stesso guasto si prendeva 3 sveglie gialle su 3 al giorno, e un lavoro vero di mezzogiorno restava fermo
    due giorni. La prova fissava proprio quel comportamento, perché metteva in scena un errore isolato.
    *Cura: la firma dice QUALE problema (l'elenco dei flussi rotti), mai QUALE ripetizione. La deduplica si prova
    col guasto che si ripete, non con quello che capita una volta.*
53. **Il registro tenuto per nome di file.** *(Stesso collaudo.)* Il passo 9 della sveglia diceva «copia
    /tmp/piano-N.json nella cartella dei giri in sospeso», e N ripartiva da 1 a ogni sveglia. La sveglia B
    sovrascriveva il giro della sveglia A. Il controllo sul ramo confrontava per percorso e diceva «c'era già
    sulla base»; chiuso B, il freno usciva verde e A spariva senza essere mai chiuso. *Cura: il file prende il
    nome della cosa che contiene (`n-<impronta>`), lo scrive un comando che non sovrascrive, e il confronto con la
    base si fa per contenuto: una cosa della base che sul ramo sparisce senza chiudersi è rossa.*
