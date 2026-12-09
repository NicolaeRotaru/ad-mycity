---
tipo: kit-mestiere
ruolo: eventi-attivazioni
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · consegne/strategia/2026-12-04-negozi-tramite-altri/STRATEGIA.md · intelligence · permessi-comunali · relazioni-istituzionali · media-locali
---

# 🧰 KIT MESTIERE — eventi-attivazioni (un evento vale i contatti che porta a casa)

> In piazza è facile sentirsi bravi: il gazebo è bello, la gente si ferma, i volantini finiscono. Poi passano trenta
> giorni e nessun negozio è entrato. Questo kit serve a evitarlo: i formati e quando usarli, il pubblico di oggi, la
> logistica ora per ora, il modulo dei contatti, il bilancio a 30 giorni e la galleria. Una regola non si piega:
> **l'obiettivo in numeri si scrive prima dell'evento, e il bilancio lo confronta con quello che è successo davvero**.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. I formati, e quando servono
| Formato | Chi incontri | Cosa costa | Oggi |
|---|---|---|---|
| Posto al tavolo di un'associazione o di un ente | titolari che già si fidano di chi ospita | poco: ore e materiale | il più adatto |
| Colazione dei titolari di una zona | 10-15 titolari vicini fra loro | colazione, ore | adatto, se ospitata da altri |
| Festa di via con i negozi | cittadini e negozianti della via | alto: permessi, allestimento, ore | solo con negozi già dentro |
| Banchetto nostro in piazza | soprattutto passanti | medio: spazio, gazebo, ore | debole oggi: pubblico largo |
| Mercatino di Natale, fiera | passanti e famiglie | alto | fuori bersaglio fino al 31/1/2027 |
I costi qui sono di natura, non cifre: ogni cifra viene da un preventivo vero e datato.

## B. Il pubblico di oggi
- L'obiettivo è far entrare negozi tramite chi i negozianti già ascoltano: associazioni di categoria, Vita in Centro,
  Comune e Hub urbano, fornitori che passano in negozio (`strategia.negozi-tramite-altri`).
- Per ora entrano solo alimentari: panetterie, macellerie, frutta e verdura, gastronomie, pasticcerie, pescherie, bio;
  dopo l'apertura si parte dal fresco vicino a Pane Quotidiano (`negozi.ingresso`), che sta in via Calzolai
  (`bando.cittadella-casali.stato`).
- La campagna «Piacenza resta accesa» parla solo ai titolari dal 7/12/2026 al 31/1/2027 (`social.campagna-mycity`):
  gli eventi di questo periodo parlano a loro. Gli eventi per i cittadini tornano utili quando ci sono negozi da far scoprire.

## C. La logistica del banchetto, ora per ora
1. **Due settimane prima** — permessi e suolo pubblico chiesti da @permessi-comunali; ospite confermato da
   @relazioni-istituzionali; persona presente con un nome; meteo e piano B al coperto.
2. **Una settimana prima** — materiale ordinato tramite @prestampa-tipografia: QR con link proprio dell'evento, vetrofania
   di esempio, moduli dei contatti, una pagina con un esempio vero di negozio già dentro.
3. **Il giorno** — carico, montaggio, telefono carico con la vetrina aperta per mostrarla, moduli contati all'inizio e alla fine.
4. **Il giorno dopo** — contatti consegnati a chi li ricontatta, materiale avanzato contato e conservato per il prossimo
   evento, mai buttato.
Se l'organizzatore chiede una polizza di responsabilità civile, oggi le assicurazioni sono sospese finché l'utile non
arriva alla soglia (`finanza.soglia-costi-extra`): è una spesa nuova, va a Nicola.

## D. I contatti con il consenso
Il modulo chiede: nome dell'attività, nome del titolare, telefono o email, il sì a essere ricontattati, data e luogo.
Testo e informativa sono di @legale-privacy; dove si conservano i moduli lo decide @dpo, perché contengono dati personali
e quindi non stanno nel deposito. Un contatto senza consenso non si conta nel bilancio e non si ricontatta.

## E. Il bilancio a 30 giorni
Cinque righe, sempre le stesse: titolari incontrati · contatti con consenso · negozi entrati entro 30 giorni (legati
all'evento dal QR o dalla domanda «come ci hai conosciuto?», misura completa con @attribuzione-marketing) · spesa in euro
· ore delle persone. Divisi l'uno per l'altro danno il costo per contatto e il costo per negozio entrato: i due numeri che
permettono di confrontare un evento con un altro e con una pagina sul giornale (@media-locali).

## F. Il calendario che conosciamo
- **Sant'Antonino**, 4 luglio, patrono di Piacenza (`legale.recesso-scadenza-festivi`). Il piano del 2026
  (`consegne/marketing/2026-07-04-piano-santantonino.md`) aspettava un negozio che poi non era reale: è la lezione,
  prima il negozio vero e poi l'evento.
- **Venerdì Piacentini**: le ultime date registrate sono il 10 e il 17 luglio 2026 (`eventi.venerdi-piacentini`).
- **Hub urbano**: domande entro l'11/1/2027, sportello tecnico il giovedì in via Beverora (`bando.hub-urbano-2026`). È un
  posto dove i titolari vanno già; la presenza si concorda con @relazioni-istituzionali, e non si dice mai «te lo paga il Comune».
- Il resto del calendario lo porta @intelligence (c'è anche lo scheletro n8n
  `consegne/automazioni/n8n/workflows/42-09-intelligence-02-rss-vita-centro.json`).

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — La scheda evento (`consegne/eventi/<AAAA-MM-GG>-<nome>/scheda.md`)
Nome · data, ora e luogo · formato · chi ospita · pubblico (tipo di titolari, zona) · i tre numeri obiettivo · persona
presente · materiale con le quantità · permessi necessari · spese previste con la fonte di ogni cifra · data del bilancio.

## TOOL 2 — La lista della logistica
Una riga per ogni ora, dal carico al rientro, con un nome e un piano B (pioggia, persona assente, permesso in ritardo).
Si scrive partendo dalla sezione C e si spunta il giorno stesso.

## TOOL 3 — La spesa pronta per la firma
Titolo come lo direbbe Nicola: «Prenota il posto al tavolo dell'associazione per la colazione dei titolari» (esempio).
Cosa cambia: la cifra del preventivo, chi riceve il pagamento, l'impegno preso. Se va bene: si confermano ospite, persona
e materiale. Va in `MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md` con il preventivo allegato.

## TOOL 4 — Il bilancio (`consegne/eventi/<AAAA-MM-GG>-<nome>/bilancio.md`)
Le cinque righe della sezione E, obiettivo accanto al reale, e una frase: cosa rifare, cosa non rifare.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD (esempio): la colazione con i titolari del fresco di una zona, ospitata da un'associazione, con tre numeri
  scritti prima e il bilancio a 30 giorni → casa d'altri, pubblico giusto, risultato che si può smentire.
- ✅ GOLD (esempio): un posto al tavolo durante lo sportello dell'Hub urbano del giovedì, concordato da
  @relazioni-istituzionali: un telefono con la vetrina aperta e una pagina con un esempio vero → si va dove i titolari
  vanno già, senza montare niente.
- ✅ GOLD (esempio): un bilancio che scrive «obiettivo 8 contatti, raccolti 3, entrati 0: pubblico sbagliato, non rifare il sabato
  pomeriggio» → un evento andato male che insegna più di dieci raccontati bene.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: «gazebo al mercatino di Natale, 500 volantini, ottimo riscontro» → pubblico fuori campagna, nessun
  obiettivo, nessuna misura.
- ❌ SPAZZATURA: un evento intestato a un negozio non ancora entrato, con locandine e video già fatti → lavoro pesante su
  un'ipotesi: prima il negozio vero, poi l'evento.
- ❌ SPAZZATURA: «regaliamo un buono da 5 euro a chi si iscrive al banchetto» → i buoni e i regali in euro sono spenti al
  lancio (`prodotto.spente-al-lancio`), e chi entra per il buono se ne va col buono.

## 🏆 Pattern vincenti
- Casa d'altri batte gazebo nostro.
- Tre numeri prima, cinque righe dopo.
- Un QR per evento, mai lo stesso per tutto.
- Un esempio vero sul telefono batte dieci volantini.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| eventi in città e date | @intelligence | sezione F, TOOL 1 |
| permessi e suolo pubblico | @permessi-comunali | sezione C, passo 1 |
| ospite: associazione, ente, Hub | @relazioni-istituzionali | TOOL 1, TOOL 3 |
| materiale e file per la copisteria | @prestampa-tipografia | sezione C, passo 2 |
| modulo dei contatti e informativa | @legale-privacy, conservazione con @dpo | sezione D |
| misura di chi è arrivato dopo | @attribuzione-marketing | sezione E |
| comunicato e giornalisti | @pr-stampa | prima dell'evento, se serve |
| sponsorizzare l'evento di altri | @sponsorizzazioni-locali | quando l'ospite chiede soldi |

Senza una persona con un nome per il giorno dell'evento, la scheda resta in bozza.

---
*Manutenzione: ogni bilancio a 30 giorni entra nella galleria col perché; un formato che due volte non porta contatti esce
dalla tabella A. Gli esiti vanno in `memoria-squadra/eventi-attivazioni.md`.*
