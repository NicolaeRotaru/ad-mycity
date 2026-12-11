---
data: 2026-12-11 17:26
chi: q-commerce-ops
colore: verde
---

# Il primo lavoro di q-commerce-ops: prima misurare dove si ferma l'ordine, poi parlare di scaffali

## In parole semplici

Il mio campo va dal momento in cui il negozio riceve l'ordine a quando l'ordine è pronto.
Oggi in quel tratto non c'è un lavoro di scaffale o di magazzino da fare.
Il negozio vero è uno solo, Pane Quotidiano, con 5 prodotti in vetrina.
Gli ordini aperti sono 5, e il più vecchio è segnato «pronto» dal 13/11.
Quindi l'ordine non si ferma mentre il negozio lo prepara: si ferma dopo, quando nessuno passa a prenderlo.

Il lavoro utile che ho trovato è piccolo: una domanda al database che misura i tre tempi di ogni ordine.
Il primo tempo va dall'arrivo dell'ordine al «sì» del negozio. Il secondo, dal «sì» a «pronto». Il terzo, da «pronto» al ritiro.
Così il numero dice dove si perde il tempo. Senza quel numero, ognuno può solo dare la sua opinione.

## Il lavoro trovato

**Misurare in tre tratti il tempo dei 5 ordini aperti di Pane Quotidiano.** Colore verde: è una sola lettura dei dati e non cambia niente.

Le prove:
- Gli ordini aperti sono 5, tutti in contanti, e nessuno è stato consegnato. Il più vecchio è «pronto» dal 13/11. Fonte: `MyCity-Vault/90-Memoria-AI/STATO.md`, nota del 2026-12-09 03:15.
- Al 16/11 i fattorini approvati nel sito erano 0 su 1. Fonte: `MyCity-Vault/90-Memoria-AI/LAVORO-APERTO.md:222`. Non so se il numero è cambiato da allora.
- Il sito registra già gli orari che servono: `accepted_at` (il «sì» del negozio), `ready_at` («pronto») e `picked_up_at` (il ritiro). Le colonne nascono in `mycity/migrations/011_orders_delivery.sql:81-83`.
- Gli orari li scrive il pulsante del negoziante, nel momento in cui lo preme. Il codice sceglie la colonna in base allo stato d'arrivo. Fonte: `mycity/app/seller/orders/[id]/page.tsx:343-347`.
- Il mio obiettivo nel foglio degli obiettivi dice «tempo di preparazione sotto i 10 minuti». Il foglio è fermo dal 1/9. Fonte: `MyCity-Vault/05-Soldi-Rischi/OKR-Squadra.md:213`. Nessuno lo ha mai misurato: il mio quaderno non ha nessun esito.

Perché passa le cinque domande:
1. L'abitudine che cambia è la nostra: si decide con un numero, non a sensazione.
2. Serve a Pane Quotidiano. I 5 ordini in contanti sono soldi suoi, e oggi sono fermi.
3. Nessuno degli otto paletti si rompe. È una sola lettura: il negozio non vede niente e non paga niente.
4. Nessuno fa fatica in più. Gli orari esistono già, nessuno deve scrivere niente di nuovo.
5. Si vede in cassa solo se il numero conferma il tratto lento e qualcuno lo sblocca. Da solo questo lavoro non incassa niente. Lo dico chiaro.

Il verdetto che mi aspetto, ed è un'ipotesi finché la domanda non gira: il tratto lento è il terzo, quello dopo «pronto». Quel tratto non è mio. Il fattorino assegnato è di dispatch, lo stato dell'ordine in consegna è di operations.
Se l'ipotesi è vera, ridisegnare lo scaffale di un forno con 5 prodotti oggi non serve a niente.

## Cosa ho già fatto

- Ho controllato nel codice che i tre orari esistono e che li scrive il pulsante del negozio.
- Ho scritto la domanda per il database, pronta da far girare in sola lettura (sotto, nei dettagli tecnici). Non l'ho fatta girare, perché da questa sessione non ho il database.
- Ho trovato un secondo punto da sistemare nel foglio degli obiettivi. Il mio obiettivo, sotto i 10 minuti, è pensato per un magazzino di consegna rapida. Pane Quotidiano è un forno vero, con un solo negozio e il ritiro in bottega. Propongo di misurare per prima cosa il tempo dal «sì» a «pronto», e di fissare la soglia solo dopo i primi 10 ordini veri. Il foglio non l'ho toccato: decide l'AD.

## Cosa serve da Nicola

Niente. Il lavoro è verde e non tocca il mondo reale.
All'AD serve una cosa sola: far girare la domanda qui sotto, in sola lettura, al prossimo giro.
Se il tratto lento è il terzo, il lavoro passa a dispatch e operations.
Il flusso 21 di n8n, che avvisa degli ordini fermi da più di 2 ore, li riguarda già.

## Cosa non ho verificato

- Non ho fatto girare la domanda. Tutti i tempi sono ancora da misurare, e il verdetto sul terzo tratto è un'ipotesi.
- Non so se i 5 ordini sono prove di Nicola o clienti veri. La carta #259 lo chiede dal 16/11.
- Non ho letto la tabella che lega ogni stato d'arrivo alla sua colonna, cioè `COLONNA_ORARIO_DEL_PASSAGGIO`. Assumo che porti ACCEPTED su `accepted_at` e READY su `ready_at`, come nella pagina del cliente (`app/orders/[id]/page.tsx:186-187`).
- Non so se nel frattempo un fattorino è stato approvato. Il dato 0 su 1 è del 16/11.
- Non ho controllato le scorte di Pane Quotidiano. So solo che il sito scala le scorte in modo sicuro a ogni ordine (`migrations/062_atomic_stock_reservation.sql`). Non so quanto valgono oggi le scorte dei suoi 5 prodotti.

---

## Dettagli tecnici

Domanda in sola lettura, da far girare via REST o MCP. È un'ipotesi di lavoro e non l'ho eseguita.
Le colonne `seller_id` e `profiles.store_name` le ricavo da `app/api/cron/operational-alerts/route.ts:412` (relazione `orders_seller_id_fkey`).

```sql
-- Tre tratti di ogni ordine non annullato, in minuti
select o.id,
       p.store_name,
       o.delivery_status,
       o.pickup_in_store,
       o.created_at,
       round(extract(epoch from (o.accepted_at - o.created_at)) / 60) as min_reazione_negozio,
       round(extract(epoch from (o.ready_at   - o.accepted_at)) / 60) as min_preparazione,
       round(extract(epoch from (coalesce(o.picked_up_at, now()) - o.ready_at)) / 60) as min_attesa_dopo_pronto
from public.orders o
left join public.profiles p on p.id = o.seller_id
where o.canceled_at is null
order by o.created_at;

-- Il mio numero: mediana del tempo dal «sì» a «pronto», sugli ordini che hanno entrambi gli orari
select count(*) as ordini_misurabili,
       percentile_cont(0.5) within group (
         order by extract(epoch from (ready_at - accepted_at)) / 60
       ) as mediana_min_preparazione
from public.orders
where canceled_at is null
  and accepted_at is not null
  and ready_at is not null;
```

Come leggere il risultato:
- Se `min_attesa_dopo_pronto` è di giorni e `min_preparazione` è di minuti, il collo di bottiglia è a valle del negozio. Il lavoro va a dispatch e operations.
- Se `accepted_at` o `ready_at` sono vuoti su ordini già «pronti», il negoziante salta i pulsanti. Allora il mio numero non si può misurare. La mossa diventa spiegare al negozio a cosa serve premerli: è giallo, perché tocca un negozio vero.
