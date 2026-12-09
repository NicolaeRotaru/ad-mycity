---
tipo: kit-mestiere
ruolo: anagrafe-attivita
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · consegne/automazioni/2026-12-01-cosa-diventa-flusso.md · consegne/vendite/
---

# 🧰 KIT MESTIERE — anagrafe-attivita (chi c'è davvero, via per via)

> Non si può vendere a chi non si sa che esiste, e non si deve mandare nessuno da chi ha chiuso. Questo kit contiene le
> fonti e quanto vale ognuna, i codici per riconoscere un alimentare, la scheda di un'attività, le regole contro i
> doppioni, il giro delle chiusure e la galleria degli elenchi buoni e cattivi. Una regola non si piega: **nessuna riga
> senza fonte e data**. Una riga senza data manda un agente davanti a una vetrina vuota, e dopo la seconda volta non si
> fida più di niente.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Le fonti, e quanto vale ognuna
| Fonte | Cosa dice bene | Dove sbaglia | Come si cita |
|---|---|---|---|
| Vista sul posto (agente, fornitore, Nicola) | aperto o chiuso oggi, insegna vera | copre poche vie | «visto da … il AAAA-MM-GG» |
| Dossier già fatti in `consegne/vendite/` | titolare, cosa vende, contatti, con la data | solo le attività già studiate | percorso del file |
| Registro Imprese (Camera di commercio dell'Emilia) | ragione sociale, codice ATECO, sedi e unità locali, cessazioni | l'insegna non c'è; la cessazione arriva in ritardo; visure ed elenchi si pagano | «Registro Imprese, letto il …» |
| OpenStreetMap | posizione, tipo di negozio, a volte orari | aggiornato da volontari, copertura a macchia | «© OpenStreetMap contributors», licenza ODbL, data dell'estrazione |
| Scheda Google | insegna, telefono, orari, «chiuso definitivamente» | lo stato «aperto» può essere vecchio di mesi | «scheda Google, letta il …» e il codice place_id |
| Dati ISTAT | quanta gente vive in una zona | non elenca i negozi | serve a @geomarketing, non alla tabella |

La Camera di commercio di Piacenza non esiste più da sola: dal 13/7/2023 è la Camera di commercio dell'Emilia, nata
dall'unione di Parma, Piacenza e Reggio Emilia, con sede secondaria a Piacenza (relazione sulla performance della
Camera, letta il 9/12/2026). Comprare visure o elenchi è una spesa: 🔴, si propone con l'importo.

## B. Riconoscere un alimentare (il filtro di oggi)
Oggi entrano su MyCity solo alimentari, panetterie, macellerie, frutta e verdura, gastronomie, pasticcerie, pescherie e
negozi bio (`negozi.ingresso`). Lo stesso negozio si riconosce in tre modi:
| Categoria | OpenStreetMap | Codice ATECO (gruppo) |
|---|---|---|
| panetteria | `shop=bakery` | 47.2 (alimentari in negozi specializzati) |
| macelleria | `shop=butcher` | 47.2 |
| frutta e verdura | `shop=greengrocer` | 47.2 |
| gastronomia | `shop=deli` | 47.2 |
| pasticceria | `shop=pastry` o `shop=confectionery` | 47.2 |
| pescheria | `shop=seafood` | 47.2 |
| alimentari e minimarket | `shop=convenience`, `shop=supermarket` | 47.11 |
| bio | `organic=only` su un negozio | dipende da cosa vende |

⚠️ Non verificato: ISTAT ha pubblicato la classificazione ATECO 2025 e i codici sono stati rivisti. I gruppi in tabella
sono quelli della versione 2007. Prima di filtrare sul Registro Imprese si controlla la tabella di corrispondenza sulla
pagina ATECO 2025 dell'ISTAT.

## C. La scheda di un'attività (i campi minimi)
Un numero che non cambia mai (l'identità della riga) · insegna · ragione sociale, se nota · indirizzo normalizzato (via,
civico, CAP) · coordinate · categoria · telefono del negozio · fonte di ogni campo · data dell'ultima verifica · stato
(aperta, chiusa, incerta, archiviata) · place_id se la riga viene da Google · distanza su strada da Pane Quotidiano
(`negozio.faro`), perché la fila parte dal fresco vicino a lui (`negozi.ingresso`) · note di chi l'ha vista.

## D. Le regole dei doppioni
1. Stesso place_id: è la stessa attività.
2. Stesso telefono del negozio: quasi sempre la stessa. Attenzione ai centralini di catena.
3. Stesso indirizzo normalizzato e nome simile: probabile, si controlla a vista o con una seconda fonte.
4. Stesso nome e indirizzo diverso: due punti vendita, **non** si fondono.
5. Stesso cognome nell'insegna e telefoni diversi: due attività, non si fondono.

Prima di confrontare si normalizza: «V. Roma 12» e «Via Roma, 12» sono lo stesso indirizzo; «C.so» è «Corso», «P.zza» è
«Piazza», «Str.» è «Stradone» o «Strada» a seconda della via. Quando fondi tieni l'identità più vecchia e scrivi nelle
note quali righe sono confluite e perché.

## E. Aperture e chiusure: i segnali, e quanto pesano
| Segnale | Peso | Cosa fai |
|---|---|---|
| vetrina vuota o cartello «affittasi» visto sul posto, con data | fortissimo | chiusa, archiviata |
| «chiuso definitivamente» sulla scheda Google | forte | incerta finché non c'è una seconda fonte |
| cessazione nel Registro Imprese | forte ma in ritardo | chiusa, con la data della cessazione |
| telefono che non risponde tre volte in tre giorni diversi | debole | incerta |
| scheda Google nuova, nodo nuovo su OpenStreetMap | medio | candidata, da vedere |
| un fornitore (torrefazione, bevande, tecnico della cassa) che la nomina | medio | candidata, da vedere |

I fornitori che passano ogni settimana sono le stesse persone che la strategia usa per arrivare ai negozi
(`strategia.negozi-tramite-altri`): sanno prima di tutti chi apre e chi chiude.

## F. Dati personali: il minimo che serve
Il nome di una ditta individuale è il nome di una persona, quindi è un dato personale. Si tiene il minimo: telefono ed
email **del negozio**. Il nome del titolare e il suo cellulare solo se servono alla visita, e con la base giuridica che
decide @dpo. Un'attività che non diventa cliente si archivia, e dopo 6 mesi di archivio i dati personali del titolare si
tolgono da soli (`clienti.archiviazione`). Se la fonte è Google: le condizioni di Google Maps Platform permettono di
conservare il place_id, mentre per altri contenuti fissano limiti. Lette il 9/12/2026 in una versione d'archivio: la
pagina in vigore va riletta prima di conservare altro.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — Il censimento di una via
1. Estrai da OpenStreetMap i negozi alimentari della zona (TOOL 2).
2. Aggiungi le righe della tabella del flusso «16 · Attività da visitare».
3. Aggiungi le attività già studiate nei dossier di `consegne/vendite/`.
4. Applica le regole dei doppioni (sezione D) e normalizza gli indirizzi.
5. Segna ogni riga con fonte, data e stato. Le righe con una fonte sola restano «incerte».
6. Salva in `consegne/anagrafe/AAAA-MM-GG-<via-o-zona>.md`, con in testa i quattro numeri: totale, verificate, chiuse, incerte.

## TOOL 2 — L'estrazione da OpenStreetMap (Overpass)
```
[out:json][timeout:60];
area["name"="Piacenza"]["admin_level"="8"]->.a;
nwr["shop"~"^(bakery|butcher|greengrocer|deli|pastry|confectionery|seafood|convenience|supermarket)$"](area.a);
out center tags;
```
Si scrive la data dell'estrazione nel file. Il risultato è una fonte, non la verità: entra come «una fonte sola».

## TOOL 3 — Il giro delle chiusure (ogni settimana)
1. Ordina le righe «da visitare» per data dell'ultima verifica.
2. Le 20 più vecchie si ricontrollano: scheda Google, Registro Imprese, note delle visite.
3. Chiuse: archiviate con la data. Incerte: segnate per la prossima visita.
4. Il numero «negozi chiusi ancora in fila» deve arrivare a zero.

## TOOL 4 — La proposta di modifica alla tabella del flusso 16 (🟡)
Cosa cambia (righe fuse, archiviate, colonne nuove), quante righe, perché, chi la applica (@builder-automazioni), chi va
avvisato (@vendite). La proposta sta in `consegne/anagrafe/` e si applica solo dopo l'accordo con chi gestisce il flusso.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD: una riga con «Panetteria, Corso Vittorio Emanuele II (esempio) · aperta · vista da un agente il 3/12 · scheda
  Google letta il 5/12 · telefono del negozio» → due fonti diverse e recenti dicono la stessa cosa: chi la visita si fida.
- ✅ GOLD: una riga archiviata «chiusa · vetrina vuota vista il 2/12 · prima era una macelleria» → nessuno ci torna, e
  @geomarketing sa che in quella via manca una macelleria.
- ✅ GOLD: due righe fuse con la nota «stesso telefono; l'insegna è cambiata dopo un passaggio di gestione» → il
  titolare non riceve due visite, e la storia dell'insegna resta.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: «Forno Rossi» e «Rossi Pane» fusi perché hanno lo stesso cognome, con telefoni e vie diverse → sparisce
  dalla lista un negozio vero, e nessuno lo visiterà mai.
- ❌ SPAZZATURA: una tabella con la colonna «stato» tutta «aperta» e nessuna data → non si può sapere quali righe sono
  vere, quindi non è vera nessuna.
- ❌ SPAZZATURA: il cellulare personale del titolare copiato da un post su Facebook → dato personale preso senza base
  giuridica, e un contatto che il titolare non ha dato a noi.

## 🏆 Pattern vincenti
- Due fonti diverse battono una fonte grande: la vista di un agente più la scheda Google vale più di mille righe scaricate.
- La data dell'ultima verifica in ogni riga è la colonna più importante della tabella.
- Archiviare una chiusura insegna più che cancellarla: le vie che perdono negozi sono un'informazione.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| aperto, chiuso, insegna vera visti sul posto | @vendite, agenti, Nicola | sezione E, colonna stato |
| la tabella e i registri del flusso 16 | @builder-automazioni | TOOL 1 e TOOL 4 |
| la base giuridica per i dati dei titolari | @dpo | sezione F |
| le zone in cui si divide la città | @sales-ops | ordine del censimento |
| le vie con più bacino | @geomarketing | quali vie verificare prima |

Senza viste sul posto recenti la tabella invecchia: si consegna lo stesso, con il numero delle righe «incerte» in testa.

---
*Manutenzione: ogni fonte che sbaglia scende di peso nella tabella A, con la data e l'esempio; ogni regola nuova dei
doppioni entra nella sezione D. Gli esiti vanno in `memoria-squadra/anagrafe-attivita.md`.*
