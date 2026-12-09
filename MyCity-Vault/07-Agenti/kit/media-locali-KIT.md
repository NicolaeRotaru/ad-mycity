---
tipo: kit-mestiere
ruolo: media-locali
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · cervello/azioni.md · eventi-attivazioni · attribuzione-marketing · ads-performance · prestampa-tipografia
---

# 🧰 KIT MESTIERE — media-locali (sai quale spazio porta clienti e quale solo fama)

> Radio, giornale, manifesti, schermi e cinema hanno una cosa in comune: si pagano prima e si misurano male, se nessuno
> ci pensa. Il mestiere è sapere quanto costa davvero ogni spazio in città, a chi arriva, e come capire dopo se ha portato
> qualcuno. Questo kit contiene la mappa dei mezzi da costruire, come si legge un preventivo, il costo per contatto utile,
> la misura, le regole e la galleria. Una regola non si piega: **nel piano entrano solo cifre di preventivi veri e datati,
> e nessuna uscita parte senza un modo di misurarla**.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. La mappa dei mezzi di Piacenza (da costruire)
| Mezzo | Verificato | A chi arriva di solito | Come si misura |
|---|---|---|---|
| Quotidiano | **Libertà**, il quotidiano di Piacenza, uscito per la prima volta nel 1883 | lettori della provincia, età media alta | QR sulla pagina, link proprio |
| Televisione locale | **Telelibertà**, dello stesso gruppo secondo una scheda dell'Archivio di Stato di Piacenza (2006, da riverificare) | pubblico della provincia | indirizzo corto facile da ricordare |
| Radio locali | da mappare | chi guida e chi lavora in negozio | indirizzo corto o parola da dire |
| Settimanali e testate online | da mappare | lettori di quartiere e della provincia | link proprio |
| Affissioni | circuito comunale e impianti privati, da mappare | chi passa in quella via | QR grande, leggibile a distanza |
| Schermi in città, cinema | da mappare | chi passa o chi va al cinema | QR o indirizzo corto |
Verifica del 9/12/2026 tramite ricerca: solo Libertà e Telelibertà. Nessun prezzo è noto: la mappa si riempie solo con
preventivi e listini letti con la data. La lista dei giornalisti di @pr-stampa
(`consegne/pr-stampa/2026-08-17-lista-giornalisti.md`) dice quali testate esistono, non quanto costano.

## B. Come si legge un preventivo
Un preventivo completo dice: lo spazio e il formato (pagina, mezza pagina, spot da tanti secondi, manifesto di quale
misura) · quante uscite o passaggi e in quali giorni e fasce · la produzione (registrare lo spot, stampare il manifesto)
· il canone comunale, se c'è · l'IVA · lo sconto applicato · la scadenza dell'offerta · le penali se si annulla. Se manca
una voce, si chiede prima di confrontare: due preventivi con voci diverse non si confrontano.

## C. Il costo per contatto utile
- **Prima dell'uscita (stima):** spesa ÷ (contatti dichiarati dall'editore × quota di pubblico utile). La quota si stima
  e si dichiara: quanti dei raggiunti sono titolari di alimentari, o cittadini entro 5 km da un negozio, perché la
  consegna arriva fino a lì (`consegna.raggio`).
- **Dopo l'uscita (misura):** spesa ÷ QR inquadrati o link visitati; poi spesa ÷ iscrizioni o ordini arrivati da quel link.
- Il costo per mille contatti (il CPM dei listini) è utile solo per confrontare mezzi simili; non dice niente su chi serve.
Esempio con lettere: due mezzi costano uguale; il primo dichiara dieci volte i contatti del secondo, ma solo un
centesimo sono titolari; il secondo arriva quasi solo a titolari. Il secondo vince sul costo per contatto utile.

## D. La misura
Ogni uscita ha un link proprio con i parametri UTM (etichette nel link che dicono da dove arriva la visita: nome del
mezzo, «offline», nome della campagna) e, dove si può, un QR che lo apre. Per la radio, dove il QR non si vede, un
indirizzo corto facile da dire o una parola da dire in negozio. I codici sconto sono spenti al lancio
(`prodotto.spente-al-lancio`): non si usano come misura. Si fissa sempre un periodo di confronto senza l'uscita. La
lettura completa dei canali, offline compreso, la fa @attribuzione-marketing.

## E. Le regole
- **Affissioni:** sulle esposizioni pubblicitarie si paga al Comune il canone unico patrimoniale (legge 160/2019, articolo
  1, commi 816 e seguenti). Il preventivo deve dire se è compreso; regole e permessi → @permessi-comunali. Versione in
  vigore delle tariffe di Piacenza non verificata.
- **Contenuti:** la pubblicità segue il Codice di Autodisciplina della Comunicazione Commerciale dell'Istituto
  dell'Autodisciplina Pubblicitaria (IAP): ogni promessa dev'essere vera e dimostrabile. Le frasi da controllare vanno a
  @legale-privacy. Edizione in vigore non verificata.
- **Spesa:** la stampa fisica e tutta la pubblicità a pagamento sono «solo con budget, sempre 🔴» (`cervello/azioni.md`).

## F. Il momento giusto
Oggi il budget per i media locali non esiste: l'unica pubblicità approvata è la campagna social, 100 € in tutto
(`social.ritmo`). La campagna parla solo ai titolari fino al 31/1/2027 (`social.campagna-mycity`). Quindi adesso il
lavoro è la mappa e i confronti, non l'acquisto. I mezzi per i cittadini diventano utili quando ci sono negozi da far
scoprire, e conviene puntare le zone entro 5 km dai negozi già dentro.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — La scheda del mezzo (`consegne/media-locali/mappa.md`, una sezione per mezzo)
Nome · tipo · a chi arriva (con la fonte del dato) · formati venduti · listino letto il … · preventivi ricevuti con data e
scadenza · costo per contatto utile stimato e, dopo, misurato · uscite fatte e il loro bilancio.

## TOOL 2 — Il confronto sulla stessa somma
Tabella con almeno due mezzi e la stessa spesa: contatti dichiarati · quota utile stimata (con il perché) · costo per
contatto utile · come si misura · rischio. In fondo una raccomandazione sola.

## TOOL 3 — La richiesta di preventivo, pronta da accodare
Testo corto a nome di MyCity con tutte le voci della sezione B, periodo e formato. Titolo come lo direbbe Nicola:
«Chiedi al quotidiano il prezzo di una mezza pagina per due settimane» (esempio). Parte solo dopo il via, dalla coda
`MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md`.

## TOOL 4 — Il piano pronto per la firma
Cosa si compra, quando, quanto costa con il preventivo allegato, chi riceve il pagamento, come si misura, il bilancio
fissato a 30 giorni. «Cosa cambia»: la cifra e l'impegno. «Se va bene»: si mandano i file da @prestampa-tipografia e si
preparano i link.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD (esempio): il confronto fra un notiziario di categoria che arriva ai titolari e uno spot radio, sulla stessa
  somma, con preventivi datati → vince il mezzo che parla a chi serve oggi, e la scelta si può rifare coi numeri veri.
- ✅ GOLD (esempio): tre manifesti in tre vie diverse, ognuno con il suo QR → dopo un mese si sa quale via ha portato visite
  e quale no, invece di un «i manifesti funzionano» buono per tutto.
- ✅ GOLD: un piano che scrive «radio: nessun preventivo ancora, cifra non inserita» → un buco dichiarato è più utile di un
  numero ricordato.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: «una pagina sul giornale costa più o meno …» detto a memoria → cifra senza fonte, piano che non regge.
- ❌ SPAZZATURA: lo stesso QR su radio, giornale e manifesti → dopo un mese si sa che qualcosa ha funzionato, non cosa.
- ❌ SPAZZATURA: uno spot per tutta la provincia mentre si consegna fino a 5 km → si paga anche chi non potrà mai ordinare.

## 🏆 Pattern vincenti
- Si confronta sulla stessa somma, mai sul prezzo del singolo spazio.
- Un link proprio per ogni uscita e per ogni mezzo.
- Il pubblico utile si dichiara, anche quando è una stima.
- Il preventivo ha una data e una scadenza, e il piano le riporta.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| strategia di canale, priorità del momento | @marketing | sezione F, TOOL 2 |
| preventivi veri e datati | i mezzi, dopo il via di Nicola alla richiesta | TOOL 1, TOOL 3 |
| file di stampa per pagine e manifesti | @prestampa-tipografia | TOOL 4 |
| misura dei QR e dei clienti offline | @attribuzione-marketing | sezione D |
| costo delle campagne online per confronto | @ads-performance | TOOL 2 |
| regole e canone delle affissioni | @permessi-comunali | sezione E |
| calendario degli eventi della squadra | @eventi-attivazioni | uscite legate a un evento |
| budget | Nicola, con @finanza | TOOL 4 |

Senza preventivo datato la cifra resta vuota, e il piano si consegna lo stesso con la riga «da chiedere».

---
*Manutenzione: ogni preventivo ricevuto entra nella mappa con la data; ogni bilancio a 30 giorni corregge la quota di
pubblico utile stimata. Gli esiti vanno in `memoria-squadra/media-locali.md`.*
