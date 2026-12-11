---
data: 2026-12-11 17:18
chi: capacity-planning
---

# Per Natale la rete di consegna non ha fattorini: il problema non è quanti, è il primo

## In parole semplici

Il mio numero dice quanti fattorini servono nei momenti di punta, contro quanti ce ne sono.
Oggi la domanda è piccola: un solo negozio, pochi ordini.
Il guaio è che la rete ha **zero fattorini approvati**: l'ultimo dato è del 26/11.
Quindi non serve «più fattorini». Serve **accendere il primo**, prima di Natale, che è fra 14 giorni.
Detto in un altro modo: la rete può portare 35 consegne al giorno, ma oggi ne porta 0.

## Il lavoro trovato

**Preparare la rete per il picco di Natale (dal 12/12 al 6/1): un fattorino approvato e assicurato entro il 18/12.**

Le prove:

- **Ordini fermi.** Il 9/12 c'erano 5 ordini aperti, tutti di Pane Quotidiano, nessuno consegnato. Il più vecchio è «pronto» dal 13/11, cioè da 28 giorni. Fonte: `consegne/audit/2026-12-09-avviso-ordini-fermi.md`, tabella «I numeri veri».
- **Fattorini approvati: 0 su 1 iscritto.** Fonte: `MyCity-Vault/90-Memoria-AI/LAVORO-APERTO.md:166`, dato del 26/11. Lo stesso alla riga 222, dato del 16/11.
- **La capacità teorica.** Il sito accetta al massimo 5 giri per fascia (`lib/quando-arriva.ts:157`, `ORDINI_PER_FASCIA = 5`). Le fasce sono 7 al giorno (fatto `consegna.capienza` nel registro). Con un fattorino attivo fanno 35 giri al giorno.
- **La domanda vista.** 5 ordini fra il 13/11 e l'1/12: 5 in 19 giorni, circa uno ogni 4 giorni. Contro 35 posti al giorno, l'uso sarebbe sotto l'1%.
- **Il vincolo vero.** Per consegnare serve la copertura INAIL, cioè l'assicurazione pubblica contro gli infortuni sul lavoro. Va aperta prima della prima consegna. Fonte: fatto `logistica.fattorino-esterno` e la pagina del fattorino `app/rider/help/page.tsx:85`.
- **Il ritiro in negozio è acceso.** `lib/ritiro-in-negozio.ts:26`, `RITIRO_IN_NEGOZIO_ATTIVO = true`. È l'unica strada che oggi non ha bisogno di nessun fattorino.

Gli scenari per Natale. Gli ultimi due sono **ipotesi**: non ho lo storico per fascia né la lista dei negozi in arrivo.

| Scenario | Ordini al giorno | Fattorini che servono | Dove si rompe |
|---|---|---|---|
| Conservativo: come oggi | circa 0,3 | 1, per una fascia al giorno | sul primo fattorino, che non c'è |
| Base (ipotesi): Natale triplica Pane Quotidiano | circa 1 | 1 | sul primo fattorino |
| Aggressivo (ipotesi): entrano altri negozi | anche 10 su 35 posti | 1 basta sul volume | un fattorino solo è senza riserva: se manca un giorno, la rete è a zero |

La domanda di controllo: «Se il picco di Natale arrivasse fra 4 settimane, saremmo pronti?». No. Oggi la rete consegna zero.

**Un secondo lavoro, piccolo e verde, per chi tiene il registro dei fatti.** Il fatto `consegna.capienza` dice due cose vecchie.

- Dice «oggi il sito non ha nessun limite». È falso dal 26/11: il limite di 5 c'è, in `lib/quando-arriva.ts:151-157`, `app/api/stripe/checkout/route.ts:69` e `app/api/orders/cod/route.ts:1182`.
- Dice «Nicola può cambiare il numero dal pannello». Non ancora: è un numero scritto nel codice. Nessuna pagina dell'admin lo usa: l'ho cercato in tutte le cartelle `app/`, `lib/` e `components/`.

Il registro non l'ho toccato: il compito me lo vieta. Lo passo all'AD.

## Cosa ho già fatto

- Ho fatto il conto della capacità e i tre scenari qui sopra, sui file e le righe citate.
- Ho controllato nel codice il limite per fascia, il ritiro in negozio e la regola INAIL.
- Il database non ce l'ho. Queste sono le letture che servono per chiudere le ipotesi. Sono **ipotesi**: i nomi delle colonne degli ordini non li ho verificati.

```sql
-- 1. Quanti fattorini ci sono davvero (colonne viste nelle migrazioni del sito)
SELECT count(*) AS iscritti,
       count(*) FILTER (WHERE is_approved) AS approvati,
       count(*) FILTER (WHERE is_approved AND rider_is_online) AS online
FROM profiles WHERE role = 'rider';

-- 2. Ordini al giorno negli ultimi 60 giorni, e quanti consegnati (ipotesi sui nomi)
SELECT (created_at AT TIME ZONE 'Europe/Rome')::date AS giorno,
       count(*) AS ordini,
       count(*) FILTER (WHERE status = 'delivered') AS consegnati
FROM orders
WHERE created_at >= now() - interval '60 days'
GROUP BY 1 ORDER BY 1;
```

## Cosa serve da Nicola

**Titolo: Decidi chi consegna gli ordini di Natale.** È rosso: tocca la legge del lavoro e l'assicurazione.

La mia raccomandazione:

1. **Prima scelta: tu come fattorino, approvato e con l'INAIL entro il 18/12.** Il registro lo prevede già: tu copri tutte e 7 le fasce. Ti basta una fascia al giorno, quella con più ordini.
2. **Se non ce la fai entro il 18/12: per Natale si usa il ritiro in negozio.** È già acceso nel sito, senza nessun fattorino.
3. **L'azienda di consegne partner va dopo Natale.** Serve un contratto e il parere di un avvocato del lavoro (`LAVORO-APERTO.md:120`). Sono settimane, non giorni.

Cosa cambia: Pane Quotidiano potrebbe incassare gli ordini di Natale. Oggi ha 5 ordini fermi e il più vecchio aspetta da 28 giorni.

Se va bene: passo a @rider-fleet il turno minimo, una fascia al giorno. Passo a @courier-acquisition il piano per un secondo fattorino di riserva entro gennaio.

## Cosa non ho verificato

- **Il numero dei fattorini è vecchio.** «0 approvati» è del 26/11. Può darsi che dopo tu abbia approvato il tuo account. La lettura numero 1 lo dice in un secondo.
- **Non so se i 5 ordini sono prove tue o clienti veri.** La carta #259 lo chiedeva già il 16/11. Se sono prove, la domanda reale è ancora più piccola, ma il vincolo non cambia.
- **Quanti ordini arriveranno a Natale non lo so.** Non ho la lista dei negozi in arrivo né lo storico per fascia: gli scenari «base» e «aggressivo» sono stime.
- **La legge.** Il decreto 208/2026 sui lavoratori delle app l'ho letto solo nel vault (`LAVORO-APERTO.md:112`), non nella fonte vera.
- **I tempi dell'INAIL.** Non ho controllato quanto ci vuole ad aprire la posizione: il 18/12 è una data prudente, non misurata.

---

Dettagli tecnici: codice del sito al commit `4234c20` (11/12 08:57 UTC). Fatti citati dal registro: `consegna.capienza`, `logistica.fattorino-esterno`. Le righe dei fattorini approvati nelle migrazioni: `WHERE p.role = 'rider' AND p.is_approved = true`.
