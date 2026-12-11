---
data: 2026-12-11 17:21
chi: broker-assicurativo
---

# Il sito promette una polizza ai fattorini in bici che nessuno chiede

## In parole semplici

Di cosa parlo: la polizza RC, cioè l'assicurazione che paga i danni che un fattorino fa ad altri. Serve perché un incidente in consegna non diventi un debito di MyCity.
La pagina di aiuto dei fattorini dice a tutti: «ti chiediamo una polizza RC valida».
Il codice però approva chi va in bici senza nessuna polizza.
Quindi oggi un fattorino in bici legge che è tutto in regola, e non ha nessuna copertura.
Detto in un altro modo: la promessa sul sito e la realtà del codice non coincidono.
Il giorno di un incidente, chi paga il danno al pedone? Lui di tasca sua, oppure qualcuno chiama in causa MyCity.

C'è una seconda cosa, collegata.
Il 26/10 Nicola ha firmato un'eccezione: chiedere un preventivo per l'RC delle consegne prima della prima consegna vera.
Nella coda delle azioni quel preventivo non c'è.

## Il lavoro trovato (con la prova)

**1. Tre testi dicono una cosa, il codice ne fa un'altra (verde da preparare, giallo da applicare).**

- La pagina di aiuto, a tutti i fattorini: «Per attivare l'account ti chiediamo una polizza RC valida». Fonte: `/home/user/mycity/app/rider/help/page.tsx:86`.
- I Termini, punto 10: i Rider «devono essere in possesso di assicurazione RC». Fonte: `/home/user/mycity/app/terms/page.tsx:364`.
- Il codice: `RC_OBBLIGATORIA_PER_LA_BICI = false`. Chi va in bici o e-bike passa l'approvazione senza polizza. Fonte: `/home/user/mycity/lib/admin/regole-approvazione.ts:58` e `:68-70`.
- Il profilo del fattorino in bici mostra «Non obbligatoria in bici per ora», in verde. Fonte: `/home/user/mycity/app/rider/profile/page.tsx:238-239`.
- La scelta è di Nicola e resta valida: la RC della bici arriva dopo il lancio. Fonte: `registro-fatti.json`, fatto `rischi.scelti-al-lancio`.

Il difetto non è la scelta. Il difetto è che il sito dice il contrario della scelta.
Una promessa di copertura che non esiste è la trappola peggiore del mio mestiere: si scopre solo il giorno del sinistro.

**2. Il preventivo RC consegne promesso il 26/10 non è in coda (giallo).**

- L'eccezione è scritta nel fatto `finanza.soglia-costi-extra`: «per l'RC delle consegne si chiede un preventivo al broker prima della prima consegna vera». Fonte: `registro-fatti.json` riga 1012.
- Ho cercato in `AZIONI-IN-ATTESA.md` le parole preventivo RC, broker, polizza: nessuna card su questo.
- Dal 28/11 le consegne le fa un'azienda di consegne partner, coi suoi rider (fatto `strategia.zero-dipendenti`, `Rischi & Compliance.md:24`).
- Questo cambia il lavoro. Non serve comprare una polizza per i fattorini di MyCity. Serve scrivere nel contratto col partner quali coperture deve avere lui. Costo di premio per MyCity: 0 euro. Rispetta la soglia dei 5.000 euro di utile.

**Le cinque domande, onestamente.** Non rompe nessun paletto e non aggiunge fatica a negozi o clienti. Non porta soldi in cassa in 2-4 settimane: è protezione, non vendita. Lo propongo lo stesso perché il fatto `rischi.scelti-al-lancio` chiede di riproporre questi rischi «quando arrivano gli ordini», e perché costa zero.

## Cosa ho già fatto

**Il testo corretto per la pagina di aiuto**, pronto da incollare al posto della risposta di riga 86.
Dice la verità sulla scelta di Nicola, senza promettere niente:

> «Se consegni in scooter o in auto, nell'iscrizione carichi la polizza RC del mezzo, con la sua scadenza. Se consegni in bici, oggi non te la chiediamo: sappi però che un danno a un pedone o a un'auto resta a tuo carico. Prima della prima consegna serve la copertura INAIL contro gli infortuni: senza, non si consegna. In caso di infortunio chiama subito il 112, poi avvisa il supporto MyCity.»

Ho scartato di consigliare una «RC del capofamiglia»: spesso esclude i danni fatti mentre si lavora a pagamento. Sarebbe un'altra promessa falsa.

**Le clausole assicurative da mettere nel contratto con l'azienda di consegne partner** (bozza per il broker RUI e per l'avvocato):

1. Il partner ha una polizza di responsabilità civile verso terzi (RCT) e verso i suoi lavoratori (RCO), valida per tutta la durata del contratto.
2. La polizza copre anche le consegne di cibo, cioè il danno da alimento consegnato male (es. catena del freddo rotta).
3. MyCity è scritta in polizza come «assicurato addizionale», cioè coperta anche lei se il danneggiato la chiama in causa.
4. I rider del partner hanno la copertura INAIL, cioè l'assicurazione pubblica contro gli infortuni sul lavoro.
5. Prima della prima consegna il partner manda il certificato di polizza, con massimale e scadenza. A ogni rinnovo lo rimanda.
6. Se la polizza scade o viene disdetta, il partner avvisa subito e le consegne si fermano.
7. Il massimale minimo lo fissa il broker RUI. Ipotesi da fargli valutare: due livelli, 1 milione e 2 milioni di euro per sinistro. Non è un benchmark verificato.

**Il messaggio pronto per un broker iscritto al RUI** (non inviato; lo manda Nicola o l'AD):

> «Buongiorno, chiedo un parere e, se serve, un preventivo. Siamo un marketplace di negozi locali a Piacenza, in fase di avvio. Le consegne le farà un'azienda di consegne partner, coi suoi rider. Vi chiedo: 1) quali coperture e quale massimale pretendere dal partner nel contratto, e se MyCity può essere assicurato addizionale sulla sua RCT; 2) quanto costerebbe a MyCity una RC propria come intermediario, nel caso il partner non basti. Dati di esposizione: consegne al mese [da riempire], negozi alimentari attivi [da riempire], fatturato annuo previsto [da riempire]. Nessun sinistro finora.»

## Cosa serve da Nicola

**Titolo: Correggi la frase sulla polizza nella pagina di aiuto dei fattorini**
Cosa cambia: chi consegna in bici smette di leggere che è coperto quando non lo è. La scelta di rinviare la RC della bici resta tua, ma detta in chiaro.
Se va bene: il senior tecnico sostituisce la risposta sulla polizza in un branch, col collaudo. Poi il legale guarda lo stesso tema nei Termini.

**Titolo: Fai chiedere il parere a un broker iscritto al RUI prima della prima consegna vera**
Cosa cambia: mantieni l'impegno del 26/10, ma a costo zero di premio. Il broker dice cosa pretendere dall'azienda di consegne, invece di farti comprare una polizza tua.
Se va bene: le clausole 1-7 entrano nel contratto col partner, insieme alla verifica dell'avvocato del lavoro già prevista.

## Cosa non ho verificato

- **Quanti fattorini in bici sono già approvati senza polizza.** Non ho il database. La SELECT che servirebbe (ipotesi sui nomi di tabella e colonne): `SELECT rider_vehicle_type, count(*) AS approvati, count(*) FILTER (WHERE rider_insurance_url IS NULL) AS senza_polizza FROM profiles WHERE role = 'rider' AND is_approved GROUP BY 1;`. Lo stato vault cita 1 profilo rider in tutto (`STATO.md:1085`): se è così, oggi il rischio è piccolo, ma cresce col primo reclutamento.
- **Se c'è già stata una consegna vera.** Ipotesi da controllare: `SELECT count(*) FROM orders WHERE status = 'delivered' AND created_at > '2026-10-26';` (nomi ipotetici). Se il numero è sopra zero, l'impegno del 26/10 è già scaduto.
- **Se la RC caricata da chi va in scooter è adatta.** Di solito è la RC auto del mezzo, spesso per uso privato. Con consegne a pagamento la compagnia può rivalersi sul fattorino. Confidenza 60%: va chiesto al broker RUI.
- **I Termini e il decreto 208/2026.** Il punto 10 dice «lavoratori autonomi o parasubordinati». Dal 2/12/2026 chi lavora tramite app si presume dipendente (`LAVORO-APERTO.md:112`). È materia del legale, non mia: lo segnalo e basta.
- **Se il contratto col partner esiste già in bozza.** Non l'ho trovato in `consegne/`, ma ho cercato solo per parole.
- Confidenza sul contrasto tra testo e codice: 90%. L'ho letto riga per riga.
- Confidenza su quanto pesi oggi in soldi: 50%. Mi mancano i numeri del database.
