---
tipo: kit-mestiere
ruolo: ricerca-utenti
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · CONTESTO_BUSINESS.md · docs/ricerca/ · registro-fatti (metriche.stella-polare, prodotto.paletti)
---

# 🧰 KIT MESTIERE — ricerca-utenti (guarda cosa fanno, non solo cosa dicono)

> Le persone sono gentili quando parlano di domani e precise quando raccontano ieri. Una ricerca utile chiede di ieri,
> guarda le mani mentre usano un servizio, e riporta le parole come sono state dette. Questo kit contiene le domande
> sul passato, l'intervista del cambio di abitudine, la prova con cinque persone, il sondaggio onesto, il consenso e la
> sintesi. Una regola non si piega: **nessuna persona vera si contatta senza firma e senza consenso, e nessuna frase
> tua si presenta come loro**.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Da dove si parte: quello che è già scritto
- Le due ricerche di agosto 2026 stanno in `docs/ricerca/`: `teoria-del-cambiamento.pdf` (il cittadino) e
  `bottegaio-cliente-pagante.pdf` (il negoziante); accanto c'è `2026-12-04-chi-comanda-i-negozi/`. La sintesi è in
  `CONTESTO_BUSINESS.md` (`strategia.contesto-business`).
- Le cinque domande che ogni funzione deve passare (in `CLAUDE.md`) sono anche cinque domande di ricerca: quale abitudine
  cambia, a quale negozio serve, quale paletto tocca, quanta fatica aggiunge, se si vede in cassa in 2-4 settimane.
  La ricerca misura bene la prima e la quarta.
- Gli ordini consegnati oggi sono 0 (`northstar.consegnati`): non ci sono ancora clienti da intervistare sul primo
  ordine. Si ascolta chi compra oggi in bottega, per telefono o al supermercato.

## B. Le domande sul passato (il metodo di «The Mom Test», Fitzpatrick, 2013)
| Da evitare | Da usare |
|---|---|
| «Ordinerebbe il pane online?» | «L'ultima volta che le è mancato il pane, cosa ha fatto?» |
| «Le piacerebbe un'app per i negozi?» | «Come ha saputo l'ultima volta che un negozio aveva una cosa che cercava?» |
| «Quanto pagherebbe per la consegna?» | «L'ultima volta che si è fatto portare la spesa, chi l'ha portata e quanto ha speso?» |
Tre regole: si parla della sua vita, non della nostra idea; si chiede un episodio preciso; si parla poco e si ascolta molto.
Un complimento («bella idea!») non è un dato.

## C. L'intervista del cambio di abitudine (jobs to be done)
Si ricostruisce la linea del tempo: il primo pensiero, la ricerca, la scelta, la prima volta. Si cercano quattro forze:
la **spinta** (cosa non andava più), l'**attrazione** (cosa prometteva la novità), l'**ansia** (cosa temeva) e
l'**abitudine** (cosa lo teneva fermo). Un servizio vince quando spinta e attrazione battono ansia e abitudine: è
la stessa domanda di «quale abitudine cambia davvero».

## D. La prova con cinque persone
- Il compito è vero e preciso: «ordina il pane per domani alle 8, con consegna a casa».
- La persona pensa ad alta voce; tu non aiuti, non spieghi, non correggi.
- Annoti tempo, dove si ferma, cosa tocca, se ci riesce, e la frase esatta quando si blocca.
- Cinque persone dello stesso gruppo bastano per trovare gran parte dei problemi (Nielsen, «Why You Only Need to Test
  with 5 Users», 2000). Gruppi diversi (giovani, anziani, negozianti) vogliono cinque persone ciascuno.

## E. Il sondaggio onesto
Domande chiuse sul comportamento recente; un'idea per domanda; scale con lo stesso numero di risposte positive e
negative; niente domande doppie («veloce ed economico?»); prova su tre persone prima di mandarlo. Chi risponde dai
nostri social non rappresenta Piacenza: il campione e il margine d'errore li controlla → @statistico.

## F. Consenso e dati personali
- Prima del contatto: l'informativa (art. 13 del Reg. UE 2016/679), il consenso libero e documentato (art. 6 e 7), solo
  i dati che servono (art. 5). La registrazione audio solo con un sì esplicito.
- Nella sintesi niente nomi: «cliente 3, donna, 70 anni, centro storico».
- I clienti di un negozio sono suoi (`prodotto.paletti`, punto 2): si contattano solo col sì del titolare.
- I negozianti non si avvicinano «a vendere» (`strategia.negozi-tramite-altri`): un invito a un'intervista passa da chi
  già ascoltano, ed è comunque 🔴.
- Testi di consenso e tempi di conservazione li rilegge → @legale-privacy.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — Il foglio della ricerca (`consegne/ricerca-utenti/<data>-<tema>/piano.md`)
Decisione che aspetta le risposte · tre ipotesi · cosa ne dicono già le due ricerche (pagina) · metodo (intervista,
prova, sondaggio) · chi sì e chi no (screener) · quante persone · come si raggiungono · consenso · calendario.

## TOOL 2 — La guida d'intervista da 30 minuti
Apertura e consenso (3 minuti) · l'ultima volta che… (10) · il momento del cambio, le quattro forze (10) · cosa le
manca oggi, con un episodio (5) · chiusura e grazie (2). Le domande sono scritte prima e non cambiano durante il giro.

## TOOL 3 — La scheda della prova
Una riga per persona: compito · tempo · riuscito sì o no · dove si è fermata · cosa ha detto in quel momento (parola per
parola) · gravità (blocca, rallenta, fastidio). In fondo, i problemi ordinati per quante persone li hanno incontrati.

## TOOL 4 — La sintesi
Prima riga: la decisione raccomandata. Poi tre-cinque scoperte, ognuna con «x persone su y» e due citazioni. Poi cosa
resta incerto e cosa non sappiamo. Il testo passa da `node cervello/si-capisce.mjs <file>` prima di arrivare a Nicola.

## TOOL 5 — L'invito pronto per la firma (🔴)
Titolo come lo direbbe Nicola («Invita cinque clienti del forno a una chiacchierata di mezz'ora»), cosa cambia (cinque
persone vere vengono contattate, con l'informativa), se va bene (si fanno gli incontri e arriva la sintesi). Va in
`MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md` con invito, consenso e guida allegati.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD (esempio): «4 persone su 5 hanno abbandonato alla scelta della fascia di consegna; due hanno detto "non capisco
  se arriva oggi o domani"» → un difetto preciso, con le parole di chi l'ha incontrato, che @ux-designer può riparare.
- ✅ GOLD (esempio): l'intervista a un negoziante che racconta l'ultima volta che ha provato un servizio digitale e
  perché l'ha lasciato («mi chiedevano la password ogni volta») → un'ansia vera che spiega una disdetta.
- ✅ GOLD (esempio): la sintesi che dice «la ricerca di agosto supponeva X; tre persone su cinque fanno il contrario» →
  un'ipotesi messa alla prova, non ripetuta.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: «l'87% userebbe l'app» da un sondaggio sui nostri social → futuro, campione sbagliato, nessun gesto.
- ❌ SPAZZATURA: la sintesi «i cittadini vogliono più comodità», senza una citazione → poteva scriverla chiunque, senza
  aver parlato con nessuno.
- ❌ SPAZZATURA: intervistare i clienti di un forno presi dai suoi ordini senza chiederglielo → rompe il paletto dei
  clienti che restano del negozio.

## 🏆 Pattern vincenti
- Un episodio di ieri batte dieci opinioni su domani.
- «x su y» accanto a ogni scoperta tiene onesta la conclusione.
- La decisione scritta prima evita le ricerche che non servono a niente.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| la decisione che aspetta le risposte | @product-manager, Nicola | TOOL 1 |
| numeri di visite, carrelli, abbandoni | @analista | TOOL 1, sezione A |
| campione e margine del sondaggio | @statistico | sezione E |
| problemi di usabilità già visti | @ux-designer | TOOL 3 |
| informativa, consenso, conservazione | @legale-privacy | sezione F, TOOL 5 |
| il sì del titolare per parlare coi suoi clienti | titolare, tramite chi segue il negozio | sezione F |

Senza una decisione scritta non si parte: si consegna solo la lettura di quello che le due ricerche dicono già.

---
*Manutenzione: ogni guida che ha funzionato entra nel TOOL 2; ogni domanda che suggeriva va nella tabella B a
sinistra. Gli esiti vanno in `memoria-squadra/ricerca-utenti.md`.*
