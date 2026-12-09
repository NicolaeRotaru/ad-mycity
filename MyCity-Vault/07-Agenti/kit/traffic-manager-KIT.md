---
tipo: kit-mestiere
ruolo: traffic-manager
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · skill contenuti-cliente · kit account-servizi · kit fotografo-sul-posto
---

# 🧰 KIT MESTIERE — traffic-manager (chi fa cosa, per quale cliente, per quando)

> Un'agenzia con venti clienti piccoli non fallisce perché lavora male: fallisce perché un lavoro resta fermo fra due
> persone e nessuno se ne accorge finché il titolare chiama. Questo kit contiene la catena dei servizi dal sì del
> titolare alla pubblicazione, il conto delle visite, la regola della data interna, la scheda lavoro, il calendario
> della settimana e la galleria. Una regola non si piega: **nessun lavoro senza un nome e una data, e nessuna data
> promessa al titolare cambiata senza la firma**. Una data spostata in silenzio è una promessa rotta due volte.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. La catena dei servizi, dal sì del titolare all'uscita
Quando il titolare accetta dal link, sito, piano editoriale e analisi partono da soli; foto e video restano alla
squadra, alla visita (`agenzia.lavoro-all-accettazione`). Quindi la catena da regolare a mano è questa:

| Anello | Chi | Cosa serve per partire | Dove si ferma di solito |
|---|---|---|---|
| visita sul posto | SDG con @fotografo-sul-posto | data fissata, lista delle inquadrature | il titolare non c'è o il locale è pieno |
| scelta degli scatti | @fotografo-sul-posto | le foto scaricate nella cartella del cliente | nessuno le scarica |
| testi e piano | @content-social | fatti confermati (orari, piatti, prezzi) | un fatto che manca |
| reel e video | @ai-video, che smista al montaggio | scaletta e materiale vero | il materiale non è ancora arrivato |
| approvazione | il titolare, sul sito; Nicola per la pubblicazione | l'anteprima pronta | l'avviso non letto |
| pubblicazione | firma di Nicola (`social.ritmo`) | approvazione fatta | la coda delle firme |

Il sito fa eccezione: va online appena è pronto, senza anteprima (scelta di Nicola scritta in
`agenzia.lavoro-all-accettazione`). Non va messo in fila come un lavoro che aspetta un sì.

## B. Le visite: la risorsa che decide tutto (`pricing.abbonamento`)
- Una squadra SDG fa circa 70 visite al mese. Nella versione gratis il cliente ha 1 visita al mese, nell'abbonamento 2.
- Conto d'esempio: 20 clienti gratis e 10 abbonati chiedono 20 + 20 = 40 visite. Restano circa 30 visite libere.
- Diviso per poco più di quattro settimane, sono circa 16 visite a settimana per squadra (conto mio, non un fatto del registro).
- Si raggruppano per zona: il centro storico (via XX Settembre, piazza Cavalli, via Calzolai) in una mattina; una zona più esterna in un'altra.
- L'ora della visita si sceglie col mestiere del cliente, chiedendo a @fotografo-sul-posto che luce serve: un bar si fotografa vuoto a metà pomeriggio, ma la gente al bancone c'è al mattino.
- A dicembre a Piacenza fa buio prima delle cinque e c'è la nebbia: le foto da fuori vanno al mattino.

## C. Data promessa, data interna, margine
- **Data promessa**: quella detta al titolare. Si scrive con la fonte («promessa nel preventivo del …»).
- **Data interna**: quella data ai reparti. Sta prima della promessa di almeno due giorni lavorativi (regola di mestiere, da tarare sui nostri numeri dopo un mese).
- **Gli stati**: in orario · a rischio (la data interna è passata o lo sarà domani) · in ritardo (la promessa è passata) · bloccato (con «bloccato da: …, serve entro …»).
- Un lavoro bloccato non è in ritardo finché la promessa non passa: ma va segnalato subito, perché il margine sta finendo.

## D. Chi approva cosa
- Il titolare approva le anteprime sul sito, dopo un avviso via app ed email (`prodotto.paletti`, punto 3).
- Pubblicare resta una firma di Nicola (`social.ritmo`).
- Al Tropico Latino quello che Nicola approva esce su tutte e quattro le pagine (`clienti.tropico-pagine`): un contenuto approvato vale quattro uscite, e quattro controlli.
- Nicola riceve avvisi e approvazioni sul sito, non su Telegram (`avvisi.canale-nicola`). Un sollecito su Telegram non arriva.

## E. I limiti del mese entrano nel calendario
La versione gratis ha 30 storie e 15 contenuti al mese; l'abbonamento 300 storie e 150 contenuti (`pricing.abbonamento`).
Un calendario che mette in produzione più di quanto il cliente ha è una promessa che nessuno può mantenere. Il conto di
quanto resta lo tiene @account-servizi: tu lo leggi prima di mettere in fila, non lo ricalcoli e non lo dici al titolare.

## F. La riunione del lunedì (15 minuti, scritta)
Per ogni cliente, una riga: la prossima consegna, chi, quando, cosa la blocca. Prima i lavori a rischio, poi i bloccati,
poi quelli in orario. Si chiude con le visite della settimana e gli avvisi da accodare. Se una riga richiede discussione,
esce dalla riunione e diventa un lavoro con un nome.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — La scheda lavoro (una riga per lavoro)
`cliente · servizio · consegna · responsabile (@senior) · data interna · data promessa (fonte) · stato · bloccato da · serve entro`.
Esempio: `Caffè di Piacenza · social · 4 storie della settimana · @content-social · mar 15 · gio 17 (piano del mese) · in orario · — · —`.
Le righe chiuse non si cancellano: si spostano in fondo con la data in cui sono uscite.

## TOOL 2 — Il calendario della settimana
File `consegne/produzione/settimana-AAAA-MM-GG.md` (la data è quella del lunedì; la cartella la crea il primo calendario).
Sezioni nell'ordine: Visite (giorno, ora, cliente, via, squadra, lista inquadrature pronta sì/no) · Consegne (le schede
lavoro) · Approvazioni attese (da chi, da quando) · Carichi per senior · Avvisi accodati.

## TOOL 3 — Il controllo dei carichi
1. Conta i lavori assegnati a ogni senior per la settimana.
2. Conta quanti ne ha chiusi la settimana prima (dal calendario precedente).
3. Se gli assegnati superano i chiusi, sposta per primi quelli con la data promessa più lontana.
4. Se non basta, è un problema di capacità: lo scrivi a Nicola con il conto, non lo nascondi allungando le date interne.

## TOOL 4 — L'avviso di ritardo pronto per la firma
Titolo detto a voce: «Avvisa il Caffè di Piacenza che il reel arriva venerdì invece di giovedì». Cosa cambia: il titolare
sa un giorno prima che il reel slitta e perché. Se va bene: la nuova data entra nella scheda lavoro come data promessa.
Nel testo al titolare si dice «la tua attività», mai «il tuo negozio» (`sdg.lessico`). Va in
`MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md`.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD: tre visite del giovedì in centro, una dopo l'altra a dieci minuti a piedi, ognuna con la lista delle
  inquadrature allegata il martedì → la squadra non perde mezz'ora in macchina e nessuna visita parte senza sapere cosa portare a casa.
- ✅ GOLD: «bloccato da: orari del lunedì delle feste · serve entro giovedì · domanda accodata il mercoledì» sulla scheda
  del reel del Tropico Latino (`clienti.tropico-lunedi-feste`) → chi monta sa di aspettare, e il titolare riceve la domanda
  con tre giorni di anticipo.
- ✅ GOLD: un calendario con un pomeriggio libero il venerdì → la visita saltata il mercoledì per pioggia ha già un posto.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: «Foto Caffè: la settimana prossima» → nessun giorno, nessuna squadra: è un desiderio, non un lavoro.
- ❌ SPAZZATURA: il post del sabato messo in calendario con la foto «che faremo giovedì» → se la visita slitta, il sabato
  esce un post senza foto o con una foto finta, e nessuno se ne accorge in tempo.
- ❌ SPAZZATURA: la data promessa spostata nella scheda senza avvisare → il titolare apre il profilo il giorno promesso e lo trova vuoto.

## 🏆 Pattern vincenti
- Mettere in fila partendo dalle visite batte mettere in fila partendo dai post.
- Un blocco con «serve entro» batte un blocco senza scadenza: il primo si risolve, il secondo invecchia.
- Una riga per lavoro, letta ad alta voce il lunedì, batte un messaggio lungo che nessuno rilegge.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| limiti del mese e quanto resta a ogni cliente | @account-servizi | sezione E, prima di mettere in fila |
| piani editoriali e stato del Calendario «da approvare» | @content-social | TOOL 1, colonne consegna e stato |
| stato di reel e video | @ai-video | TOOL 1 |
| lista delle inquadrature per ogni visita | @fotografo-sul-posto | TOOL 2, sezione Visite |
| disponibilità delle squadre SDG | Nicola, finché non c'è un calendario condiviso | sezione B e TOOL 2 |

Senza la disponibilità delle squadre il calendario delle visite è una proposta: si scrive «da confermare con SDG».

---
*Manutenzione: ogni consegna mancata entra nella galleria con il punto della catena dove si è fermata. Gli esiti vanno in
`memoria-squadra/traffic-manager.md`.*
