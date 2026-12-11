---
data: 2026-12-11 17:25
chi: seller-standards
---

# Primo lavoro trovato: la pagella del negozio sui dati che il sito già salva

## In parole semplici
Il mio numero è «quanti negozi stanno sopra la soglia della pagella» (OKR-Squadra.md, riga 228).
Oggi quel numero non si può misurare: la pagella non è mai stata scritta, e nemmeno le soglie.
Ho controllato il codice: il sito salva già quasi tutto quello che serve per calcolarla.
Ho scritto la bozza della formula e la domanda al database (la SELECT), da far girare a chi ha accesso.
Non sospende nessuno: serve solo a misurare. Con un negozio vero solo (Pane Quotidiano), le soglie restano da tarare.

## Il lavoro trovato (con la prova)
- **Il numero è vuoto.** `MyCity-Vault/05-Soldi-Rischi/OKR-Squadra.md:228`: «% negozi sopra soglia health score», colonna valore «—».
  Il mio quaderno `memoria-squadra/seller-standards.md` non ha nessun esito.
- **La scheda di prodotto chiede la puntualità ma non la definisce.** `MyCity-Vault/04-Prodotto-Ops/Funzionalità/Reputazione Venditore.md`: «Metriche base: ordini completati, % consegne on-time». Nessuna formula, nessuna soglia.
- **I tempi ci sono.** La tabella `orders` ha `created_at`, `accepted_at`, `ready_at`, `picked_up_at`, `delivered_at`, `canceled_at`, `delivery_slot` (`/home/user/mycity/app/admin/orders/[id]/page.tsx:40-41` e `:71-72`; `components/OrderTimeline.tsx:24`).
- **Chi annulla viene distinto, ma forse non nella tabella ordini.** Ogni annullo porta un'etichetta: `seller_reject` (negozio, `app/api/seller/orders/[id]/reject/route.ts:74`), `buyer_cancel` (cliente, `app/api/orders/[id]/cancel/route.ts:61`), `admin_cancel` (`app/api/admin/orders/[id]/cancel/route.ts:116`), cliente assente (`app/api/rider/orders/[id]/cliente-assente/route.ts:76`).
  L'etichetta passa a `refundOrder` (`lib/ordini/annulla.ts:483`). Non ho visto se finisce in una colonna del database o solo nel rimborso Stripe. **Ipotesi da verificare.**
  Conta perché: senza questa etichetta un ordine annullato dal cliente, o per cliente assente, finirebbe sulla pagella del negozio. Sarebbe una penalità ingiusta.

Passa le cinque domande? Solo in parte, e lo dico. Non fa incassare nulla al negozio il primo mese. Serve a due cose: proteggere la fiducia di chi ordina da un negozio qualsiasi, e non penalizzare il fornaio per colpe del corriere o del cliente. Non rompe nessun paletto e non aggiunge fatica a nessuno: si calcola dai dati che già esistono.

## Cosa ho già fatto (verde)
Bozza della pagella, versione 0. Sono tre misure, con la stessa formula per tutti i negozi:
1. **Accettazione in tempo**: ordini con `accepted_at` entro X minuti da `created_at`, diviso ordini ricevuti. Il valore di X resta da decidere.
2. **Pronto per la fascia**: ordini con `ready_at` prima della fine della `delivery_slot`, diviso ordini accettati. Il ritardo del fattorino (`picked_up_at` → `delivered_at`) **non** conta: non è colpa del negozio.
3. **Rifiuti del negozio**: ordini annullati con etichetta `seller_reject`, diviso ordini ricevuti. Gli annulli del cliente, dell'amministrazione e del cliente assente sono esclusi.

Le soglie restano **non fissate**. Con un negozio solo e pochi ordini, una percentuale salta per un ordine solo. Propongo di contare almeno 20 ordini prima di dare un giudizio (ipotesi, da tarare sui dati veri).

SELECT da far girare (ipotesi, sola lettura; i nomi `seller_id` e `status` sono da verificare sullo schema):
```sql
select seller_id,
  count(*) as ordini,
  count(*) filter (where accepted_at is not null) as accettati,
  percentile_cont(0.5) within group (order by extract(epoch from accepted_at - created_at)/60) as minuti_mediani_accettazione,
  count(*) filter (where canceled_at is not null) as annullati_tutti
from orders
where created_at >= now() - interval '60 days'
group by seller_id;
```

## Cosa serve da Nicola
Niente adesso. La pagella è solo una misura: non manda avvisi e non tocca nessun negozio.
Prima di mostrarla a un negozio o di usarla per un avviso servirà la sua firma sulle soglie (rosso).

## Cosa non ho verificato
- Non ho il database: non so quanti ordini ci sono, né i tempi veri. Ogni numero sopra è la formula, non il risultato.
- Non so dove finisce l'etichetta di chi ha annullato (colonna o solo Stripe). È il punto più importante da controllare.
- Non ho controllato i nomi esatti delle colonne `seller_id` e `status` nelle migrazioni.
