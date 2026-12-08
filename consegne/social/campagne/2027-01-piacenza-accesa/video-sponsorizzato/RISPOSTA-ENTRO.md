---
data: 2026-12-05 22:37
tipo: messaggio-titolari
marchio: mycity
campagna: piacenza-resta-accesa
stato: da_approvare
colore: rosso (scrive a titolari veri)
---

# La risposta automatica a chi scrive ENTRO

Parlo dei messaggi che arrivano su Instagram dopo il video del lancio, da lunedì 7 dicembre alle 20:30. Servono a non lasciare senza risposta nessun titolare che scrive ENTRO.

## In parole semplici
Hai scelto la risposta automatica di Instagram (5/12 sera). Chi scrive ENTRO riceve subito il primo messaggio qui sotto. Non chiede soldi e dice tutto quello che il video promette, nelle stesse parole. Poi chiede tre cose: il nome dell'attività, la via, cosa vende.

## Cosa cambia per te
- Nessun titolare resta senza risposta, anche se scrive di notte.
- Quando il titolare risponde con le tre cose, mi giri la sua risposta: anche una foto dello schermo va bene.
- Io preparo il secondo messaggio e i dati per il link «Solo MyCity». Tu lo mandi e, quando la pagina è pronta, approvi il negozio come sempre.
- Un esempio: la parrucchiera scrive ENTRO lunedì alle 21. Martedì mattina, dopo la risposta automatica, scrive «Salone Anna, via Roma, tagli e prodotti per capelli». Tu me lo giri e in pochi minuti hai il messaggio col suo link, pronto da mandare.

## Cosa devi fare
- **Approva il testo:** rispondi «ok risposta ENTRO», oppure correggi la frase che non ti torna.
- **Poi attiva la risposta automatica** in Meta Business Suite, sulla pagina Instagram di MyCity. Le parole chiave sono **ENTRO** ed **ENTRA**: la seconda perché anche tu l'hai scritta così, e la scriveranno altri.

## Cosa non ho verificato
- Non ho visto Meta Business Suite: il percorso dei menu qui sotto viene dalle guide e può essere cambiato.
- Non so se Instagram riconosce la parola chiave anche in minuscolo o dentro una frase («entro anch'io»). Va provato con un messaggio da un altro profilo, prima di lunedì sera.
- La macchina non legge i messaggi di Instagram: il secondo passo passa da te.

---

## Il primo messaggio (risposta automatica)

> Ciao, grazie di averci scritto! Siamo MyCity, il negozio online delle attività di Piacenza.
> Entrare è gratis: la pagina della tua attività la prepariamo noi, tu ci mandi le foto.
> Paghi solo il 10% su quello che vendi tramite MyCity, anche ai clienti che avevi già. Se non vendi, non paghi niente.
> Per cominciare rispondi con tre cose: il nome della tua attività, la via e cosa vendi.
> Scrivere non ti impegna: se poi non ti convince, finisce qui.

## Il secondo messaggio (lo prepara l'AD, lo manda Nicola)

> Grazie, [nome]! Ecco il link della tua pagina su MyCity: [link].
> Aprilo: trovi già segnato «Solo MyCity». Conferma e carica le foto dei prodotti.
> Quando è pronta la controlliamo e la mettiamo online. Per qualsiasi cosa scrivici qui.

## Perché queste parole
- **Ogni promessa del video torna nel messaggio, con le stesse parole:** gratis, la pagina la prepariamo noi, 10% anche sui clienti di sempre, se non vendi non paghi, scrivere non ti impegna. Una frase del video che la chat non mantiene diventa una bugia.
- **Niente abbonamenti** nel primo messaggio e nel secondo: chi è entrato per il «gratis» e si sente proporre 100 euro al mese si sente preso in giro.
- **Il link «Solo MyCity», mai «iscriviti dal sito».** Chi si iscrive da solo senza abbonamento resta in modalità demo e la sua vetrina non si vede. Col segno «Solo MyCity» e la tua approvazione si vede e vende col 10%.
- **Niente «AI», niente tempi promessi** («entro un'ora»): nessuno li ha decisi.

---

## Dettagli tecnici
- Fatti usati: `pricing.mycity_gratuita`, `pricing.commissione` (10% su tutti gli ordini, anche dei clienti di prima), `negozi.modalita-demo` (con l'eccezione «Solo MyCity» dall'1/12).
- Il link «Solo MyCity» nasce dal flusso dell'agente: `app/api/agente/aggiungi` nel repo mycity, regola in `lib/agenzia/solo-mycity.ts`. Il titolare conferma da `app/api/preventivo/[codice]/accetta`; la vetrina la apre `public.negozio_in_vetrina` (migrazione 709) col segno `profiles.visibile_senza_abbonamento`.
- Dove si attiva, secondo le guide (non verificato): Meta Business Suite → Posta in arrivo → Automazioni → risposta a parole chiave, canale Instagram.
- Scelte di Nicola: risposta automatica (5/12 sera, opzione A); un negozio senza abbonamento si vede e vende col 10% (5/12 sera, opzione A, confermata dal codice del sito).
