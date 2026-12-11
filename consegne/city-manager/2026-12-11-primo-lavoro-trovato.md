---
data: 2026-12-11 17:20
chi: city-manager
colore: verde
---

# La prima isola di negozi attorno a Pane Quotidiano

## In parole semplici

Di cosa parlo. Dopo l'apertura entreranno 5 o più negozi nuovi a settimana. Conta l'ordine in cui li visitiamo.

Il problema. L'unica lista pronta di negozi vicini è del 30 giugno. Su 10 negozi, 6 sono panetterie. Pane Quotidiano è una panetteria.

Perché è un errore. Sei forni su dieci vendono lo stesso pane del nostro unico negozio vero. Il cliente non compra niente di più: sceglie solo da chi comprarlo.

Cosa propongo. La prima ondata va scelta con due regole. Primo, la distanza da Pane Quotidiano, non dal centro città. Secondo, negozi che vendono cose diverse dal pane: frutta e verdura, carne, gastronomia, pesce.

Detto in altro modo: il primo gruppo di negozi deve riempire lo stesso carrello, non spartirsi lo stesso cliente.

## Il lavoro trovato

**Riscrivere il criterio per scegliere i primi negozi da visitare: vicini a Pane Quotidiano e complementari, niente altre panetterie.**

Le prove:

- La regola di Nicola del 7/12/2026 dice: dopo l'apertura, «5 o più negozi nuovi a settimana, a partire dal fresco vicino a Pane Quotidiano (frutta e verdura, macelleria, gastronomia)». Fonte: registro dei fatti, voce «negozi.ingresso».
- La lista del 30 giugno contiene 10 negozi. 6 su 10 sono panetterie, 4 su 10 macellerie. Zero frutta e verdura, zero gastronomie. Fonte: lista di vendite del 30/6.
- Quella lista misura la vicinanza a un riquadro del centro, non la distanza dal negozio faro. Fonte: stesso file, «Criteri di selezione».
- Oggi i negozi veri sono 1 su 1 approvato, cioè Pane Quotidiano. Gli ordini pagati sono 0. Fonte: STATO, ultima lettura del database il 16/11 alle 01:28. È una base vecchia di 25 giorni, non una misura di oggi.
- I contatti di negozi nel database sono 407, fermi dal 24/5. Fonte: STATO, stessa lettura.

Perché la vicinanza conta in minuti. Il codice del sito calcola 20 minuti in bici per 5 km. Vuol dire circa 4 minuti per ogni km. Un fattorino che ritira da Pane Quotidiano e da un fruttivendolo a 1 km aggiunge circa 4 minuti. A 4 km ne aggiunge circa 16.

Le cinque domande di CONTESTO_BUSINESS:

1. Abitudine che cambia: il cittadino fa la spesa del fresco in un ordine solo, non solo il pane.
2. Chi incassa: il fruttivendolo vicino riceve i clienti che già comprano da Pane Quotidiano. E Pane Quotidiano non perde clienti a un forno concorrente.
3. Paletti: nessuno rotto. È solo l'ordine delle visite.
4. Fatica: meno, non di più. Visite raccolte in un raggio di circa 1 km.
5. Cassa in 2-4 settimane: solo dopo l'apertura. Oggi gli ordini pagati sono 0. Prima dell'apertura questo lavoro evita di sprecare le prime settimane di visite su sei forni.

Effetto sul mio numero (densità di negozi per zona): i primi 5 negozi nuovi finiscono nella stessa isola, non sparsi. È una stima, non una misura.

## Cosa ho già fatto

- Ho contato la lista del 30 giugno per categoria: 6 panetterie, 4 macellerie, 0 frutta e verdura, 0 gastronomie.
- Ho scritto la regola dell'isola, qui sotto.
- Ho scritto la query per estrarre la fila dal database. È un'ipotesi: non ho il database e non ho verificato i nomi delle colonne.

**La regola dell'isola (prima ondata dopo l'apertura):**

1. Si parte dalla posizione di Pane Quotidiano, non dal centro.
2. Prima la frutta e verdura, poi macelleria, gastronomia, pescheria e bio. Panetterie e pasticcerie dopo la prima ondata.
3. Prima taglio in linea d'aria entro circa 1 km. Poi si rimisurano i primi 30 sulla strada, con la mappa gratuita già decisa da Nicola.
4. Fuori i supermercati e le catene, come nella lista di giugno.
5. Il primo gruppo è chiuso quando nell'isola ci sono almeno un fruttivendolo e una macelleria oltre al forno. A quel punto il carrello base è completo.

La soglia di 1 km è una mia ipotesi. La deve confermare @geomarketing con le vie vere.

## Cosa serve da Nicola

Niente da firmare: è un lavoro verde, una nota e una query in sola lettura.

Un suggerimento per l'AD, non per Nicola: segnare la lista del 30 giugno come superata. Così nessuno visita sei forni per primi.

## Cosa non ho verificato

- Come mette in fila i negozi il flusso n8n «16 · Attività da visitare», quello che ogni lunedì alle 7:10 prepara i 30 dossier. Potrebbe già usare la distanza dal faro e le categorie giuste. In quel caso basta ritirare la lista di giugno.
- I nomi delle colonne della tabella dei contatti. Li ho presi dalla lista di giugno, non dallo schema.
- La posizione esatta di Pane Quotidiano nel database.
- Quanti fruttivendoli, macellerie e gastronomie ci sono davvero entro 1 km. Serve la query.
- Tutti i numeri del database sono del 16/11 alle 01:28: possono essere cambiati.

---

## Dettagli tecnici

Prove, file e riga:

- Regola di Nicola: `MyCity-Vault/90-Memoria-AI/registro-fatti.json`, voce `negozi.ingresso` (riga 1494), aggiornata il 2026-12-07 12:28.
- Lista di giugno: `consegne/vendite/2026-06-30-primi-10-lead-food-centro.md`, criteri righe 6-10, tabella righe 14-25. Categorie: righe 1,2,3,4,6,7 `bakery`; righe 5,8,9,10 `butcher`.
- Base del database: `MyCity-Vault/90-Memoria-AI/STATO.md` riga 1211 e seguenti (1 negozio `role=seller`, 0 ordini pagati, 407 righe in `merchants_leads`).
- Minuti in bici: `/home/user/mycity/lib/geo.ts:28` («15 di preparazione + 20 in bici = 35 minuti» al confine dei 5 km); raggio in `/home/user/mycity/lib/constants.ts:67` (`RAGGIO_CONSEGNA_KM = 5`).
- Mappa sulla strada, gratuita: registro, voce `consegna.raggio`.

Query (IPOTESI, sola lettura, mai eseguita; colonne `lat`, `lng`, `category`, `outreach_status`, `score` prese dalla lista di giugno; colonne di posizione su `profiles` da verificare):

```sql
with faro as (
  select latitude as lat, longitude as lng      -- da verificare: nome delle colonne su profiles
  from profiles
  where role = 'seller' and status = 'approved' -- oggi l'unico è Pane Quotidiano (STATO 16/11)
  limit 1
)
select l.id, l.category, l.score,
  round((6371000 * 2 * asin(sqrt(
    power(sin(radians(l.lat - f.lat) / 2), 2) +
    cos(radians(f.lat)) * cos(radians(l.lat)) *
    power(sin(radians(l.lng - f.lng) / 2), 2)
  )))::numeric, 0) as metri_linea_aria
from merchants_leads l
cross join faro f
where l.outreach_status = 'to_contact'
  and l.lat is not null
  and l.category not in ('bakery', 'pastry', 'supermarket') -- valori da verificare, tranne bakery
order by
  case l.category when 'greengrocer' then 1 when 'butcher' then 2
                  when 'deli' then 3 when 'seafood' then 4 else 5 end,
  metri_linea_aria
limit 30;
```

Passaggi: PASSO-A @geomarketing per la soglia di 1 km sulle vie vere e la rimisura sulla strada dei primi 30. PASSO-A @vendite per usare questa fila al posto della lista di giugno. Controllo del flusso 16: a chi lo possiede.
