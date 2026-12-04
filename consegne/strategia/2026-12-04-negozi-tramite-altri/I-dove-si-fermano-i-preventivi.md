---
tipo: analisi dei dati
data: 2026-12-04 15:40
fonte: database del marketplace letto dal vivo (tabelle profiles e preventivi_con_codice), sola lettura
autore: AD
---

# Dove si fermano i negozi portati dagli agenti

**In breve:** gli agenti hanno fatto 11 preventivi a negozi veri e ne è stato accettato 1, al banco. I 10 aperti si recuperano ripassando con il titolare davanti.

## In parole semplici

Ho riletto il database per capire perché quasi nessuno degli undici negozi arrivati dagli agenti è andato avanti. La risposta cambia il modo di contarli. Quegli undici non si sono iscritti da soli: ogni profilo nasce nello stesso minuto del preventivo dell'agente. Sono undici preventivi a negozi veri, e uno solo è stato accettato.

Un esempio: il 3 dicembre alle 12:23 un agente fa il preventivo a un negozio. Alle 12:50 il titolare lo accetta, prima che l'agente esca. Gli altri dieci preventivi sono ancora aperti, e nessuno è stato accettato dopo che l'agente se n'era andato.

## Cosa cambia per te

- **Il numero vero è uno su undici, non undici.** Gli agenti hanno fatto 11 preventivi a negozi veri in otto giorni. Ne è stato accettato 1.
- **Il preventivo si chiude al banco o non si chiude.** L'unico accettato lo è stato 27 minuti dopo essere nato. Dei 6 aperti da più di due giorni, nessuno è stato accettato dopo.
- **Quattro preventivi su undici sono stati scritti di sera o di notte**, fra le 19:54 e le 2:24. Il titolare non era davanti all'agente, quindi non poteva accettare lì.
- **Dieci negozi hanno già visto un agente e un preventivo.** Sono il gruppo più vicino al sì che abbiamo. Farne accettare tre vale più di tre contatti nuovi.
- **Domani, sabato 5 dicembre alle 10:00, c'è la visita al negozio che ha accettato.** La sua richiesta di approvazione aspetta dal 3 dicembre alle 12:50.

## Cosa devi fare

- Approva il negozio che ha accettato il 3 dicembre, prima della visita di domani alle 10:00. Il nome è nella chat e nella pagina privata.
- Di' agli agenti due regole: il preventivo si fa e si accetta al banco, con il titolare davanti; e ognuno ripassa dai suoi preventivi aperti entro il 12 dicembre. Il messaggio pronto è più sotto.
- Decidi se vuoi che il sito mostri all'agente quali link il titolare ha aperto. Oggi non lo sappiamo.

## Cosa non ho verificato

- Non so se il link del preventivo è arrivato davvero ai dieci titolari, né se l'hanno aperto. Il sito non lo registra.
- Il conto è piccolo: undici preventivi in otto giorni. «Si chiude al banco o non si chiude» è una tendenza da controllare, non una legge.
- Cinque preventivi hanno un giorno solo: per loro è presto per dire che non si chiuderanno.
- Non ho parlato con nessun agente. Non so cosa hanno detto ai titolari quando sono usciti.

## I numeri (letti il 4/12/2026 verso le 15:35)

| Cosa | Numero | Nota |
|---|---|---|
| Preventivi fatti dagli agenti | 12 | 1 è una prova interna, quindi 11 a negozi veri |
| Preventivi accettati, negozi veri | 1 su 11 | Accettato il 3/12, 27 minuti dopo il preventivo |
| Preventivi aperti | 10 su 11 | 6 hanno più di due giorni, 4 hanno un giorno |
| Profili nati nello stesso minuto del preventivo | 11 su 11 | Sono segnaposti: il titolare entra solo quando accetta |
| Preventivi scritti dopo le 19:30 | 4 su 11 | Alle 19:54, 22:59, 23:54 e 2:24 |
| Preventivi con la fascia già scelta | 3 su 11 | Tutti e tre Business |
| Preventivi con i servizi già scelti | 2 su 11 | |
| Preventivi con una nota dell'agente | 0 su 11 | Nessuna nota, nessuna stima dei prodotti |
| Preventivi per agente | 6, 2, 2, 1 | Un agente fa più della metà del lavoro |
| Mestieri | 4 negozi, 3 ristoranti, 3 bar, 1 artigiano | |

## Cosa ne ricavo

**1. Contare giusto.** Da oggi il conto degli agenti si fa in tre gradini: preventivo fatto, preventivo accettato, negozio vivo. Undici, uno, zero. Il piano diceva «11 attività iscritte»: va letto «11 preventivi, 1 accettato».

**2. Il passo che perde tutto è l'uscita dal negozio.** Per accettare, il titolare fa cinque cose. Apre il link e scrive l'email. Inserisce il codice che riceve. Sceglie una password e il giorno della visita. Con l'agente accanto ci sono voluti 27 minuti. Da solo, la sera, nessuno l'ha fatto.

**3. I dieci aperti sono la miniera più vicina.** Sono negozi che hanno già ascoltato un agente. Il lavoro è un ripasso con il telefono in mano, non un contatto nuovo.

**4. Un agente fa più della metà.** Sei preventivi su undici vengono da una sola persona. Prima di cercarne sei nuovi, conviene capire cosa fa lui che gli altri non fanno.

## Il messaggio per gli agenti

Parte solo con la firma di Nicola: è un'istruzione a persone vere.

```text
Ciao, una cosa che abbiamo visto nei numeri di questa settimana.
L'unico preventivo accettato è stato accettato al banco, con te davanti.
Quelli lasciati da accettare dopo sono ancora tutti aperti.

Da oggi due regole:
1. Il preventivo si fa e si accetta lì, con il titolare e il suo telefono.
   Se non ha tempo, fissi il giorno in cui ripassi.
2. Entro sabato 12 dicembre ripassi dai tuoi preventivi aperti
   e li fai accettare al banco, oppure mi dici perché no.

Grazie, il lavoro di questi giorni conta.
```

## Dettagli tecnici

- Query in sola lettura via Supabase MCP, progetto Mycity, 4/12/2026 verso le 15:35.
- Il profilo segnaposto è previsto dal flusso «preventivo col link col codice» (`lib/agenzia/preventivo-col-codice.ts` nel repo del sito): il titolare entra solo quando accetta su `/preventivo/<codice>`.
- Il preventivo di prova ha `store_name` che comincia con «PROVA».
- Il negozio che ha accettato: `approval_status = pending` dal 3/12 12:50, `visita_il` 5/12 10:00.
- Nessun preventivo è in stato `chiuso`: chi ha detto no non viene segnato.
- Gli agenti sono numerati per email nell'ordine alfabetico; le email non sono qui perché il repository è pubblico.
