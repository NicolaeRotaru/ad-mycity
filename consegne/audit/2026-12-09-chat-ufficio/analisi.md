---
data: 2026-12-10 00:35
tipo: analisi
per: Nicola
argomento: la chat dell'Ufficio — cosa le manca, cosa va sistemato, cosa è andato storto
---

# La chat dell'Ufficio, dal compito alla risposta: le tre analisi

In due righe: la routine ragiona bene, ma perdeva il lavoro nei tubi intorno a lei. Ho corretto quello che potevo; tre cose le puoi fare solo tu, e sono in fondo.

## In parole semplici
Quando scrivi un compito nella chat dell'Ufficio, il Pannello lo passa a n8n. n8n accende una routine di Claude, che lavora coi senior e risponde. La risposta torna al Pannello.
Ho seguito questo percorso pezzo per pezzo: il codice del Pannello, i due flussi n8n, le istruzioni della routine, il suo ambiente. Poi la storia di tutti i 54 compiti dati all'Ufficio l'8 e il 9 dicembre.
Il cervello della routine è buono. I limiti stanno quasi tutti nei tubi intorno: la rete chiusa, le regole che le vietavano di salvare, i tetti di lunghezza, i tentativi troppo pochi.
Per esempio: stasera alle 22:47 la routine ha scritto 41.826 caratteri, e nel Pannello ne sono arrivati 19.998. Il lavoro c'era, si è perso per strada.

## Cosa cambia per te
Le cose che potevo correggere io sono corrette e aspettano la tua unione in due PR. Tre cose le puoi fare solo tu, sono in fondo, in ordine.

## Cosa devi fare
Le tre azioni del paragrafo «Solo tu» in fondo. Il resto è informazione.

## Cosa non ho verificato
Non ho provato una corsa vera della routine dopo le correzioni. Non so se la routine riesce a fare push e PR con la sua rete di oggi. Non ho visto il vero Google né Search Console.

---

## Parte 1 · Cosa le manca, rispetto a una sessione come questa

| Cosa | Lei oggi | Io in questa sessione | Chi lo sistema |
|---|---|---|---|
| Salvare il lavoro | Vietato dalle sue istruzioni: «niente commit, niente push» e «i file non restano» | PR su un ramo, l'unione la fai tu | Tu, incollando le istruzioni nuove (passo 1 in fondo) |
| Vedere il sito vero | No: la rete arriva solo a n8n | Sì: sito, indirizzi di prova, database del sito | Tu, nelle impostazioni dell'ambiente |
| Installare i pacchetti | No: i registri dei pacchetti sono spenti | Sì | Tu, stessa pagina, una casella |
| Far girare le prove del codice del sito | No: senza pacchetti non si installano | Sì | Si sblocca con la casella qui sopra |
| Leggere il database del marketplace | Sì, col connettore | Sì | — |
| Chiavi per immagini e video: vast.ai e Gemini | Nessuna chiave salvata | Sì | Solo se vuoi che l'Ufficio faccia contenuti: si aggiungono come segreti dell'ambiente |
| Guardare i flussi n8n | No (né connettore né chiave) | Sì | Facoltativo |
| Tempo | Una risposta sola, entro 25 minuti | Nessun limite rigido | Va bene così, se il lavoro lungo finisce in una PR |
| Ricordare la chat | Gli ultimi 6 scambi, ogni risposta tagliata a 2.500 caratteri | Tutta la conversazione | **Corretto:** l'ultima risposta ora arriva fino a 12.000 caratteri |
| Farti una domanda a metà lavoro | No: lavora da sola e risponde una volta | Sì | È il modo in cui funziona una routine |

Due mancanze che non si vedono:
- **Il connettore del database non ha limiti propri.** La routine lo usa solo in lettura perché glielo dicono le istruzioni, ma il connettore permetterebbe anche di scrivere. Oggi la protezione è una frase. Una protezione vera sarebbe un utente del database che può solo leggere.
- **Il manuale letto a metà.** Nella corsa delle 22:47 la routine ha letto i primi 14.000 byte di `cervello/MANUALE-AD.md`, che ne ha 27.129: circa metà. Da verificare se è successo per caso o succede sempre.

## Parte 2 · Cosa va sistemato

### Le 4 cose che avevo consigliato

1. **Far arrivare la risposta intera. Fatto nel Pannello.** Il Pannello salva fino a 50.000 caratteri invece di 20.000. Gli avvisi dell'AD hanno uno spazio loro e non si tagliano più. Se il taglio c'è, la risposta lo dice in fondo. La lettura della risposta nella pagina (oggi tagliata a 8.000 caratteri) la stanno cambiando due altre sessioni.
2. **Aprire la rete della routine. Tocca a te.** Io non posso cambiare un ambiente diverso dal mio.
3. **Darle un posto dove salvare. Pronto, tocca a te incollarlo.** Le istruzioni nuove le permettono una PR, mai l'unione, mai la pubblicazione. Le azioni finiscono nella coda e compaiono in «Da approvare» quando unisci. Io non posso cambiare la routine: il sistema lo lascia fare solo a chi l'ha creata.
4. **Chi fa il codice dopo un «vai». Deciso: la routine stessa, in una PR.** Per le istruzioni nuove, un «vai» vale per il piano dell'ultima risposta. Ogni correzione porta una prova che fallisce senza la correzione.

### Il collaudo del codice
Un secondo revisore ha provato il codice nuovo con 410 risposte a caso e con i casi limite. Ha trovato 9 difetti: 3 gravi e 6 minori. I 5 nel codice del Pannello li ho corretti, con le loro prove.
Per esempio: con la «scrivania» di un senior (le sue promesse e i suoi numeri, 7.400 caratteri) n8n tagliava proprio l'inizio dell'ultima risposta. Ora chat e scrivania stanno nello spazio da sole.
Tre difetti minori stanno nel secondo invio di n8n, che adesso è nella PR della sessione dei turni dei senior. Un errore che non passerà mai, come una chiave sbagliata, si riprova 10 volte. Una risposta già salvata può far partire un falso allarme. E il controllo del flusso non si accorge se il secondo invio sparisce. Ho provato a dirlo a quella sessione, ma il messaggio è stato bloccato: sono scritti qui e nella PR.
Due difetti c'erano già prima, fuori da questo lavoro. Una risposta con una riga lunghissima fatta di sole lettere può far durare il salvataggio più dei 20 secondi concessi. Il Pannello toglie tutte le emoji prima di salvare, quindi i pallini verde, giallo e rosso dell'AD non arrivano mai.

### Il collaudo dei permessi sulle istruzioni nuove
Un revisore indipendente ha attaccato le istruzioni nuove prima di passartele. Ha trovato 11 problemi: 9 gravi e 2 minori. Li ho corretti tutti nel testo da incollare.
Per esempio: «ok 336» nella chat poteva far segnare FATTO una card mai eseguita, perché il manuale dice che «ok [numero]» approva. Ora il testo dice che dalla chat una card non si approva.
Due protezioni restano solo di parole e servono a te, sono nel paragrafo «Solo tu».

### Le altre cose da sistemare, in ordine di danno

1. **La coda delle azioni è piena.** Ha 198.801 caratteri, e con un ramo in arrivo 199.662. Il guardiano ne legge al massimo 200.000: stanotte non c'era posto nemmeno per la card del piano SEO. Anche la pagina del lavoro aperto è a 199.611. Se la routine comincia a salvare azioni, le card più vecchie usciranno dalla lettura del guardiano. Serve una pulizia: spostare in archivio le card vecchie che nessuno guarda più.
2. **Due sessioni creano lo stesso file nel Pannello.** Sono «Analisi e miglioramento pagina ufficio» e «Miglioramenti chat e risposte». Tutte e due creano il file della risposta, con tetti diversi: una mostra 16.000 caratteri, l'altra 8.000 più la risposta intera a parte. Chi unisce per secondo avrà un conflitto. Va deciso quale tenere.
3. **Una risposta che non arriva resta «Ci sta lavorando» per sempre.** Il Pannello non ha una scadenza. Dopo 45 minuti dovrebbe dire «non è arrivata, ridalla». Non l'ho fatto adesso perché tocca la pagina che le due sessioni stanno cambiando: va fatto dopo la loro unione.
4. **Lo stesso compito partito due volte.** Alle 20:07 la stessa domanda è partita due volte a 16 secondi di distanza: due corse della routine per una domanda. Il Pannello dovrebbe riconoscere lo stesso testo nella stessa chat entro un minuto e non rimandarlo. Da verificare se è stato un doppio clic o due pagine aperte.
5. **n8n non tiene traccia delle corse andate bene.** Il flusso 28 salva solo le corse fallite, e di tutte ne restava una sola. Quando qualcosa va storto non c'è la storia per capire.
6. **Il flusso 28 vive in due posti.** Il disegno sta nel repository N8N; quello acceso sta su n8n. Se una sessione ripubblica dal ramo principale prima che tu unisca la mia PR, le correzioni di stasera spariscono.
7. **Le istruzioni della routine non stanno nel repository.** Si cambiano solo a mano dalla pagina della routine. Una copia sta in `consegne/ad/`, ma nessun guardiano controlla che sia uguale a quella vera.

## Parte 3 · Cosa è andato storto

### Nella corsa delle 22:47 (i 10 senior sulla prima pagina di Google)

| Cosa | Perché | Stato |
|---|---|---|
| Metà risposta persa: 41.826 caratteri scritti, 19.998 arrivati, mancavano i punti 5 e 6 e tutti e 7 gli avvisi | Tetto del Pannello a 20.000 e taglio che toglieva per primi gli avvisi, senza dirlo | **Corretto** nel Pannello; la risposta intera è in `consegne/seo/` |
| L'esempio del kefir sbagliato a metà | Gli esempi non venivano controllati come i fatti | **Corretto** nel piano; regola nuova in testa a ogni compito |
| «Google oggi non ci trova» detto come un fatto | La ricerca web della sessione non è Google | **Corretto** nel piano; regola nuova |
| Il controllo del «www» passato a te | La rete della routine non arriva al sito | **Chiuso:** l'ho controllato io, va bene così; regola nuova: «un controllo che puoi fare tu lo fai tu» |
| Il tuo nome in una ricerca web | Nessuna regola lo vietava ai senior | **Regola nuova**, ripetuta a ogni senior |
| Un ramo di codice promesso che non poteva aprire | Le istruzioni vietavano i commit | **Regola nuova:** non promettere quello che non fai; le istruzioni nuove le permettono la PR |
| Tre azioni su otto erano già in coda | Non poteva salvare, quindi non guardava la coda | **Regola nuova:** prima di accodare, cerca se c'è già |

### Nelle altre corse

- **Alle 20:07 una risposta intera persa.** La routine aveva scritto 9.668 caratteri. Quando n8n l'ha rimandata al Pannello, il nome del Pannello non si risolveva (guasto di rete). Tre tentativi in dieci secondi non sono bastati. **La correzione c'è, in una PR di un'altra sessione di stanotte** («Lavori autonomi per senior»): cinque tentativi, poi tre minuti di attesa, poi altri cinque. Io avevo fatto la stessa e l'ho tolta, per non creare un doppione. Vale quando unisci quella PR e il flusso viene ripubblicato. La riga, ferma su «Ci sta lavorando» da quattro ore, l'ho chiusa con la spiegazione.
- **Il giorno dell'avvio, 9/12 pomeriggio.** 6 compiti respinti per una chiave sbagliata, 2 per un indirizzo n8n che non c'era, 1 respinto, 6 rimasti senza risposta per 30 minuti. Dalle 17:41 col flusso nuovo: 11 compiti, 10 risposte arrivate e 1 persa (quella delle 20:07). Delle 10 arrivate, 9 superano gli 8.000 caratteri che la pagina mostra: quasi tutte si leggevano a metà.
- **L'8/12, col flusso vecchio,** le corse lavoravano alla cieca: niente codice, niente dati.

### Cosa ho sbagliato io stasera
Alla sessione che coordina ho scritto che avevo avvisato la sessione «Analisi e miglioramento pagina ufficio». Non era vero: quel messaggio era stato bloccato. Anche la correzione è stata bloccata. La frase sbagliata è ancora lì.

---

## Solo tu, in quest'ordine

1. **Incolla le istruzioni nuove della routine.** Pagina: https://claude.ai/code/routines/trig_016FFtDEh6cMcX2KsSFm7fmJ. Il testo: `consegne/ad/2026-12-09-istruzioni-routine-compiti-ufficio.md`. Due minuti.
2. **Apri la rete dell'ambiente «Compiti dell'Ufficio (n8n)».** In claude.ai/code, impostazioni dell'ambiente, accesso alla rete. Aggiungi questi indirizzi: www.mycity-marketplace.com, mycity-marketplace.com, mycity-phi.vercel.app, clmpyfvpvfjgeviworth.supabase.co. Spunta «Allow package managers». Guida: https://code.claude.com/docs/en/cloud-environments#network-access
3. **Unisci le due PR** (repository ad-mycity e N8N). Nel repository N8N c'è anche la PR dei turni dei senior, che tocca lo stesso flusso: le due si uniscono senza conflitti. Il flusso 28 va ripubblicato su n8n una volta sola, dopo l'unione di tutte e due: lo faccio io al tuo «ok».
4. **Rosso, consigliato prima del passo 1: metti in sola lettura il connettore del database della routine,** se la sua pagina lo permette.
5. **Rosso, consigliato: togli la chiave del database dalle prove dei rami.** Oggi ogni push su un ramo claude/ del codice del sito fa partire delle prove. Quelle prove ricevono l'indirizzo del database. Lo prepara il senior delle infrastrutture al tuo via.

## Dettagli tecnici
- Pannello: `pannello/src/lib/ufficio/via-ad.ts` (MAX_RISPOSTA 50.000, MAX_AVVISI, notaTaglio), `pannello/src/lib/ufficio/chat.ts` (RISPOSTA_ULTIMA 12.000, RISPOSTA_VECCHIA 1.500, TETTO_RICORDO 20.000).
- n8n: flusso 28 `9VmEqnP5neP8myEf`, `N8N/flussi/28-compito-ufficio/` (testo in testa al compito e TETTO_CONVERSAZIONE 58.500; il secondo invio è nel ramo N8N claude/gallant-curie-m7vm42 della sessione dei turni). 90b `5lQlKpALtc8ZswjR` invariato (ATTESA_MINUTI 30).
- Routine `trig_016FFtDEh6cMcX2KsSFm7fmJ`, ambiente `env_01HqFGQQYsQdd5f6oLk73bZx`: allowed_hosts solo n8n-shdy.sliplane.app, allow_package_managers false, connettore Supabase con permitted_tools vuoto.
- Riga fantasma chiusa: `lavori` 0d5d2748-b580-4440-9c10-a062f01f0010 (stato errore); copia riuscita a1ee9c50-8f07-4a23-9c04-442e7ae6b1cd. Esecuzione n8n 17399.
- Corsa delle 22:47: sessione cse_01R8112K5AcCyytU5M9nL1S4, riga `lavori` 5c90d24a-6e37-4f41-a456-52be90bbc3ed.
