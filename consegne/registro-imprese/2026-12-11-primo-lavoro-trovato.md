---
data: 2026-12-11 17:27
chi: registro-imprese
---

# Il primo lavoro trovato da registro-imprese

## In parole semplici

Il mio campo sono le pratiche della Camera di Commercio: visure, PEC, firma digitale, variazioni da comunicare entro 30 giorni.
Oggi MyCity in Camera di Commercio non c'è ancora. Non ha partita IVA: l'11/12 verso le 00:10 hai scelto la strada B, senza partita IVA per ora.
Quindi le mie scadenze sono zero, e nessuna può essere mancata. Il mio numero («0 scadenze mancate») oggi è rispettato per forza, non per merito.

Ho cercato allora nel lato dei negozi, cioè come il sito controlla la partita IVA di chi vende.
Ho trovato una trappola che oggi dorme. Il giorno che si accende la verifica dei venditori, un forno vero di Piacenza con la partita IVA giusta verrebbe respinto con «P.IVA non valida».

## Il lavoro trovato (con la prova)

**Di cosa parlo.** VIES è il servizio europeo che risponde se una partita IVA è «valida». Ma per una partita IVA italiana risponde «valida» solo se l'attività si è iscritta all'archivio di chi compra o vende con l'estero. L'iscrizione non è automatica: si chiede con una casella all'apertura della partita IVA, o dopo, dai servizi dell'Agenzia delle Entrate. Una panetteria che vende solo in città di solito non l'ha chiesta.

**Esempio concreto (ipotesi, non provato con un numero vero).** Un forno di via Felice Frasi ha una partita IVA di 11 cifre, giusta e attiva. Non vende all'estero, quindi non è nell'archivio VIES. VIES risponde «non valida». Il sito gli dice «P.IVA non valida o non attiva al VIES. Controlla i dati.» e lo ferma. Il negoziante controlla, i dati sono giusti, e non capisce cosa correggere.

**La prova nel codice del sito** (copia locale, ultimo aggiornamento 11/12 alle 08:57):
- `app/api/kyc/start-check/route.ts`, righe 126-137: se chi chiede è un venditore, il sito chiama VIES. Se VIES dice «non valida», risponde con errore 400 e si ferma.
- `lib/kyc/providers.ts`, righe 275-305: la funzione chiede a VIES e usa la sua risposta «isValid» come verdetto finale.
- `lib/admin/regole-approvazione.ts`, righe 140-157: esiste già il controllo giusto, quello delle 11 cifre con la cifra di controllo. Questa rotta però non lo usa: chiede solo a VIES.

**Perché dorme.** Nelle pagine del venditore nessuno chiama questa verifica: 0 file su `app/seller`, `app/sell` e `components/seller`. Oggi la chiama solo la pagina del fattorino, che non ha partita IVA. La trappola scatta il giorno che qualcuno collega la verifica dei venditori, o accende il fornitore esterno dei documenti.

**Le cinque domande, con onestà.** Non cambia un'abitudine e non porta soldi in 2-4 settimane: oggi non scatta. Evita una cosa: un negozio vero respinto per errore, proprio nel momento in cui si iscrive. Non rompe paletti e toglie fatica al negoziante. Per questo lo metto basso: da fare prima di accendere la verifica dei venditori, non adesso.

## Cosa ho già fatto

- Ho letto il codice, solo in lettura. Non ho toccato niente.
- Ho controllato le regole del VIES su fonti di settore (non sulla pagina ufficiale dell'Agenzia delle Entrate): l'iscrizione si chiede, non arriva da sola.
- Ho scritto qui sotto la correzione esatta, pronta per chi ripara il codice.

**La correzione proposta** (da fare in un ramo del sito, non da me):
1. Nella rotta, prima di VIES, usare `partitaIvaValida`. Se le 11 cifre non tornano, errore 400 come oggi: quello è un errore di battitura vero.
2. Se le 11 cifre tornano e VIES dice «non valida», non fermare il negoziante. Andare avanti e segnare per lo staff: «partita IVA corretta ma non iscritta al VIES: controllala a mano».
3. Il controllo a mano dello staff: la pagina «Verifica partita IVA» dell'Agenzia delle Entrate, oppure una visura camerale del negozio.
4. Una prova che diventa rossa se il difetto c'è: VIES finto che risponde «non valida» per una partita IVA con le 11 cifre giuste, e la rotta non deve rispondere 400.

## Cosa serve da Nicola

Niente adesso. È una riparazione del codice, quindi gialla: va in un ramo, con la tua firma quando si unisce.

**Titolo per la card (se l'AD la mette in coda):** Non far respingere i negozi veri dal controllo europeo della partita IVA
- **Cosa cambia:** quando si accende la verifica dei venditori, un forno con la partita IVA giusta ma che non vende all'estero non si vede rispondere «P.IVA non valida». Passa, e lo staff controlla a mano.
- **Se va bene:** il riparatore del codice fa la modifica in un ramo con la prova, un collaudatore diverso la controlla, tu la unisci.

## Cosa non ho verificato

- Non ho provato VIES con la partita IVA di un negozio vero. Per una ditta individuale è un dato personale, e non l'ho mandata fuori. Quanto mi fido che VIES dica «non valida» per una partita IVA italiana non iscritta: circa 85 su 100.
- Non ho letto la pagina ufficiale dell'Agenzia delle Entrate sull'archivio VIES: solo fonti di settore, alcune vecchie (2014-2020).
- Non ho visto il sito in un browser, né il database. Quanti negozi hanno oggi una partita IVA salvata è un'ipotesi. La domanda che servirebbe: `SELECT count(*) FROM profiles WHERE role = 'seller' AND business_vat_number IS NOT NULL;`
- Non so se qualcuno sta già collegando la verifica dei venditori in un altro ramo.

Dettagli tecnici: fonti consultate sul VIES — https://www.fiscozen.it/guide/iscrizione-vies-come-funziona-e-come-farlo-online/ · https://quifinanza.it/fisco-tasse/iscrizione-vies-partita-iva-operazioni-intracomunitarie/1022911/ · https://www.ipsoa.it/documents/quotidiano/2014/12/15/operazioni-intraue-via-libera-immediato-con-apertura-partita-iva . Fatto della strada B: `MyCity-Vault/90-Memoria-AI/LAVORO-APERTO.md` riga 33 e `registro-fatti.json` riga 1763.
