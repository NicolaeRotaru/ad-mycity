---
tipo: kit-mestiere
ruolo: dba-postgres
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · skill supabase:supabase-postgres-best-practices · consegne/tech/
---

# 🧰 KIT MESTIERE — dba-postgres (il database che regge il sabato a mezzogiorno)

> Il database del sito è la cassa, il registro e la memoria di tutti i negozi insieme. Quando rallenta, il fornaio non
> vede l'ordine; quando si perde, si perdono ordini e soldi. Questo kit contiene le copie che abbiamo davvero, i
> lucchetti delle migrazioni, il modo di leggere una query lenta, il registro, la prova di ripristino e la galleria.
> Una regola non si piega: **sul database di produzione non si scrive mai**. Si legge, si prova su una copia, si accoda.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Cosa abbiamo davvero (`infrastruttura.supabase`, `finanza.costi_infrastruttura`)
| | Dove sta | Quanto la tiene | Provata con un ripristino? |
|---|---|---|---|
| Copie giornaliere di Supabase | Database → Backups, piano Pro | ultimi 7 giorni | non risulta nei fatti |
| Copia notturna di GitHub | cifrata: database, utenti, elenco foto | 30 giorni | non risulta nei fatti |
| Ripristino al minuto (PITR) | aggiunta a pagamento | non attivo | — |

I progetti sono due: il database del sito e la memoria della macchina. Le migrazioni del repository sono entrate tutte
con il pulsante «Migrazioni a mano», al via di Nicola. Senza il ripristino al minuto, nel caso peggiore si torna alla
copia del giorno prima: fino a un giorno di ordini da ricostruire. Questo va scritto in chiaro, non nascosto.

## B. I lucchetti delle migrazioni (documentazione PostgreSQL, «Explicit Locking» e «CREATE INDEX», letta il 9/12/2026)
| Operazione | Cosa blocca | La strada sicura |
|---|---|---|
| `CREATE INDEX` | le scritture fino alla fine | `CREATE INDEX CONCURRENTLY`: non va dentro una transazione; se fallisce lascia un indice `INVALID` da togliere e rifare |
| `ADD COLUMN` con valore fisso | un attimo (da PostgreSQL 11) | va bene, con `lock_timeout` corto |
| `ADD COLUMN` con valore calcolato riga per riga | riscrive la tabella | colonna vuota, riempimento a blocchi, poi il valore |
| nuovo vincolo (chiave esterna, `CHECK`) | controlla tutte le righe col lucchetto | `NOT VALID`, poi `VALIDATE CONSTRAINT` a parte |
| `SET NOT NULL` | legge tutta la tabella col lucchetto | prima un `CHECK ... NOT VALID` validato, poi `SET NOT NULL` |
| cambio di tipo di colonna | di solito riscrive | colonna nuova, copia, scambio |
| `VACUUM FULL` | tutta la tabella, letture comprese | mai in orario; il `VACUUM` normale non blocca |

In ogni migrazione: `SET lock_timeout = '3s'`. Se il lucchetto non arriva, la migrazione fallisce invece di mettere in
fila dietro di sé tutte le richieste della cassa. La versione di PostgreSQL del progetto non è stata verificata da qui:
si legge con `select version();` prima di fidarsi della tabella.

## C. Leggere una query lenta
- `pg_stat_statements` dà per ogni query: chiamate, tempo medio, tempo totale, righe. Si ordina per tempo totale.
- `EXPLAIN (ANALYZE, BUFFERS)` esegue davvero la query: sul database vero solo per le letture, mai su `INSERT`, `UPDATE` o `DELETE`.
- Segnali tipici: «Seq Scan» su una tabella grande con un filtro che tiene poche righe (manca l'indice); righe stimate lontanissime dalle righe vere (statistiche vecchie); «Sort» su disco (memoria di lavoro piccola o indice nell'ordine sbagliato).
- I consigli di prestazione di Supabase (chiavi esterne senza indice, indici mai usati) sono un punto di partenza, non una sentenza. Quelli che parlano di regole di accesso lente si passano a @security.

## D. Gli indici giusti
- Indice composto: prima le colonne cercate per uguaglianza (il negozio), poi quelle per intervallo o ordine (la data).
- Indice parziale quando si cerca quasi sempre un sottoinsieme: per esempio solo gli ordini non ancora consegnati.
- Una chiave esterna senza indice rende lenti i collegamenti e le modifiche della tabella madre.
- Un indice con zero letture in `pg_stat_user_indexes` è sospetto solo se le statistiche non sono state azzerate da poco: si guarda la data dell'azzeramento prima di proporre di toglierlo.

## E. Le connessioni
Il sito e il Pannello stanno su Vercel (`marketplace.hosting`): ogni funzione può aprire la sua connessione. Per le
funzioni brevi si usa il pooler in modalità transazione; per migrazioni e lavori lunghi la modalità sessione (la copia
notturna usa la riga del Session pooler, `infrastruttura.supabase`). In `pg_stat_activity` si cercano le connessioni
«idle in transaction» da più di un minuto: trattengono lucchetti e sono quasi sempre un difetto del codice (→ @backend-dev).

## F. La prova di ripristino, e perché si fa ogni trimestre
Una copia si dice buona solo dopo che è stata aperta altrove e contata. La prova: si prende l'ultima copia, si ripristina
su un database usa-e-getta, si contano le righe delle tabelle chiave e si confrontano con i conteggi letti in sola lettura
sul database vero, si lanciano tre query di prova, si misurano i minuti. Se servono un progetto a pagamento o la chiave di
cifratura della copia, la prova si prepara e si accoda: la spesa e il segreto li tocca Nicola.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — Il registro delle query lente (`consegne/tech/db-registro-query-lente.md`, si crea al primo giro)
Una riga per query: data e ora della lettura · query normalizzata · chiamate al giorno · tempo medio in ms · tempo
totale · ipotesi · stato (aperta, rimedio accodato, chiusa con il dopo). La lettura, solo in lettura:
```sql
select query, calls, round(mean_exec_time) as media_ms, round(total_exec_time) as totale_ms
from pg_stat_statements order by total_exec_time desc limit 10;
```

## TOOL 2 — La scheda della migrazione sicura (`consegne/tech/db-migrazione-<nome>.md`)
Cosa cambia e perché · tabella e numero di righe · lucchetto preso (dalla tabella B) · `lock_timeout` · durata misurata
su una copia · finestra oraria · ritorno indietro · chi la applica. La finestra si sceglie sui fatti: l'ultima fascia di
consegna finisce alle 21:00 (`consegna.fasce-orarie`) e alle 21:30 gira il conto della sera (`soldi.conto-della-sera`);
la finestra proposta parte dopo le 22:00 e chiude prima della fascia delle 7:30. Si applica col pulsante «Migrazioni a
mano» solo al via di Nicola: è un'azione 🔴 in coda.

## TOOL 3 — La prova di ripristino trimestrale (`consegne/tech/AAAA-MM-GG-prova-ripristino.md`)
1. Quale copia (giornaliera o notturna), di quando, quanto pesa.
2. Dove è stata ripristinata (database locale o progetto usa-e-getta) e chi l'ha autorizzato.
3. Conteggi tabella per tabella: copia contro produzione letta in sola lettura alla stessa ora.
4. Tre query di prova: ordini di un giorno, prodotti di un negozio, utenti.
5. Minuti dall'inizio alla prima query riuscita: è l'RTO misurato.
6. Cosa è andato storto, anche se poi ha funzionato.

## TOOL 4 — Il controllo di salute del mese
```sql
select relname, pg_size_pretty(pg_total_relation_size(relid)) as peso
from pg_statio_user_tables order by pg_total_relation_size(relid) desc limit 15;
select state, count(*) from pg_stat_activity group by state;
```
Si aggiungono gli indici con zero letture e il confronto col mese prima. Il controllo va in una riga del registro.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD: una scheda di migrazione che aggiunge una colonna obbligatoria agli ordini in tre passi (colonna vuota,
  riempimento a blocchi di mille righe, vincolo `NOT VALID` poi validato), con i secondi misurati su una copia →
  la cassa non si ferma mai e chi la applica sa esattamente cosa aspettarsi.
- ✅ GOLD: il rapporto «prova di ripristino del trimestre: copia notturna del giorno prima, 9 minuti, conteggi uguali
  su tutte le tabelle tranne una, che aveva 3 righe in meno perché scritte dopo la copia» → dice la verità sul punto a
  cui si torna, con un numero.
- ✅ GOLD: «nessuna query sopra il secondo questo mese; la tabella degli ordini è cresciuta del 4%; un indice mai usato
  da 60 giorni, proposto da togliere con la prova» → un mese tranquillo raccontato con i numeri, non con «tutto ok».

## ❌ SPAZZATURA
- ❌ SPAZZATURA: «la migrazione è piccola, la lancio io in produzione» → scrivere sul database vero è vietato, e
  «piccola» non dice niente del lucchetto che prende.
- ❌ SPAZZATURA: un piano d'esecuzione misurato sul database di sviluppo con 20 righe → coi volumi veri l'indice
  scelto può non essere usato affatto: il numero è vero solo per un database che nessuno usa.
- ❌ SPAZZATURA: «i backup sono a posto» scritto in un rapporto senza data di prova → è la frase che fa più danni nel
  mestiere, perché toglie la voglia di controllare proprio a chi doveva farlo.

## 🏆 Pattern vincenti
- Il tempo totale batte il tempo medio: si sistema prima quello che il sito fa più spesso.
- Una migrazione in tre passi piccoli batte un passo grande col lucchetto lungo.
- Un ripristino provato e un po' lento batte una copia veloce mai aperta.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| lettura delle statistiche del database del sito | strumenti MCP di Supabase, sola lettura | TOOL 1 e TOOL 4 |
| una copia usa-e-getta con volumi simili | platform-infra o devops-sre | loop, passo 2; TOOL 3 |
| le migrazioni in arrivo | backend-dev | TOOL 2 |
| la data d'uscita | release-manager | finestra del TOOL 2 |
| quanti dati si può perdere | enterprise-risk e Nicola | sezione A, scelta sul ripristino al minuto |

Senza una copia usa-e-getta non si misura niente: si consegna la migrazione con la riga «durata non misurata».

---
*Manutenzione: ogni query sistemata entra nella galleria col perché; ogni lucchetto che ha sorpreso qualcuno entra nella
tabella B. Gli esiti vanno in `memoria-squadra/dba-postgres.md`.*
