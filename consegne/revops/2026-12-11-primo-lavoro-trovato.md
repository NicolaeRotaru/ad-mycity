---
data: 2026-12-11 17:25
chi: revops
colore: verde (la proposta) · giallo (adottarla nel glossario e nel Pannello)
---

# Primo lavoro trovato: una sola parola per «negozio pronto a vendere»

## In parole semplici
Di cosa parlo: la parola «negozio attivo», cioè quanti negozi possono davvero ricevere un ordine oggi.
A cosa serve: è il numero che dice se MyCity cresce dal lato dei negozi.
Il problema: oggi quella parola ha tre significati diversi in tre posti.
Il Pannello conta come «negozio» chiunque si sia iscritto come venditore.
Il glossario dice che «attivo» vuol dire vetrina, catalogo, pagamenti pronti e almeno un prodotto.
Il piano vendite usa «attivo» per un'altra cosa: un negozio che vende ancora dopo 90 giorni.
Detto in un altro modo: un negozio iscritto ma senza pagamenti attivati oggi conta quanto uno che vende.
E nessuno vede che è fermo a metà strada.

## Il lavoro trovato
**Proporre UNA scala unica a 6 gradini per il negozio**, costruita sui campi che il sito ha già.
Il mio numero in OKR è «1 definizione KPI condivisa» (fonte: `MyCity-Vault/05-Soldi-Rischi/OKR-Squadra.md:219`). Oggi è a zero: nel mio quaderno non c'è nessun lavoro chiuso.

Le prove, tutte lette oggi:
- Il Pannello conta tutti i venditori iscritti, senza filtri: `pannello/src/lib/marketplace-db.ts:338` (`role === "seller"`).
- Il glossario propone «Negozio attivo (live) = vetrina + catalogo + payout + 1 prodotto»: `MyCity-Vault/07-Agenti/GLOSSARIO-KPI.md:28`.
- Il glossario stesso segna la divergenza come aperta, «D4», da decidere: `GLOSSARIO-KPI.md:122`.
- Il piano vendite usa «attivo a 90gg» con un altro senso: `MyCity-Vault/03-Clienti/Vendite & Acquisizione Negozi.md:14`.
- L'allarme «negozi sotto 3» usa il conteggio degli iscritti, non dei pronti: `GLOSSARIO-KPI.md:76`.
- Il sito ha già i campi per distinguere i gradini: `is_approved`, `stripe_charges_enabled`, `stripe_payouts_enabled` sui negozi, e `status = 'available'` sui prodotti (`/home/user/mycity/lib/queries/vetrina-negozi.ts:6` e `:54`).
- Una migrazione recente si chiama «i negozi nuovi entrano in modalità demo» (`/home/user/mycity/migrations/709_i_negozi_nuovi_entrano_in_modalita_demo.sql`). Se è così, il distacco tra «iscritto» e «pronto» è ancora più grande. Il contenuto non l'ho letto: è un'ipotesi dal titolo.

Perché sposta la cassa, e le cinque domande:
1. Abitudine che cambia: la nostra. Chi segue l'onboarding guarda «chi è fermo al gradino 3» invece di «quanti iscritti».
2. Negozio che incassa: un negozio con i pagamenti non attivi non può incassare niente. Sbloccarlo vuol dire il primo ordine possibile.
3. Paletti: nessuno rotto. Non tocca il negoziante, non chiede app, non cambia percentuali.
4. Fatica in più: zero per il negoziante e per il cittadino. È lavoro nostro, di misura.
5. Cassa in 2-4 settimane: indiretto. Si vede se un negozio fermo al gradino 3 o 4 viene sbloccato e riceve il primo ordine.

## Cosa ho già fatto
Ho scritto la scala unica. È una proposta, non è ancora in vigore.

| Gradino | Nome | Quando un negozio ci sta | Da dove si legge |
|---|---|---|---|
| 1 | Iscritto | ha un profilo venditore | `profiles.role = 'seller'` |
| 2 | Approvato | MyCity l'ha accettato | `profiles.is_approved = true` |
| 3 | Pagamenti pronti | può incassare e ricevere i soldi | `stripe_charges_enabled` e `stripe_payouts_enabled` entrambi veri |
| 4 | **Live** | gradino 3 + almeno 1 prodotto ordinabile | `products.status = 'available'` per quel negozio |
| 5 | Primo ordine | gradino 4 + almeno 1 ordine non fallito | `orders.seller_id` |
| 6 | Attivo a 30 giorni | gradino 4 + almeno 1 ordine negli ultimi 30 giorni | `orders.created_at` |

Le scelte e il perché:
- «Live» è il gradino 4, ed è la sola parola per «pronto a vendere». La parola «attivo» resta per il gradino 6, cioè «vende davvero».
- Ho messo 30 giorni e non 90, perché il glossario usa già 30 giorni per la salute dei negozi (`GLOSSARIO-KPI.md:99`). I 90 giorni del piano vendite restano come misura di fedeltà, con un nome diverso: «attivo a 90 giorni».
- Scartato: contare come live un negozio con la vetrina ma senza pagamenti. Non può incassare, quindi per la cassa non esiste ancora.
- I gradini prima dell'iscrizione (contattato, ha ascoltato, «fammi vedere», firmato) oggi non vivono nel database. Vivono nei quaderni. Li lascio fuori finché non c'è un posto unico dove scriverli.

La domanda che servirebbe per misurarla. **È un'ipotesi: non l'ho eseguita, non ho accesso al database in questo compito.**

```sql
-- IPOTESI, non eseguita. Sola lettura.
with s as (
  select id, is_approved, stripe_charges_enabled, stripe_payouts_enabled
  from profiles where role = 'seller'
),
prod as (
  select seller_id, count(*) as n from products where status = 'available' group by seller_id
),
ord as (
  select seller_id,
         count(*) as n_tot,
         count(*) filter (where created_at >= now() - interval '30 days') as n_30g
  from orders where payment_status <> 'FAILED' group by seller_id
),
g as (
  select s.id,
         s.is_approved as g2,
         (s.is_approved and s.stripe_charges_enabled and s.stripe_payouts_enabled) as g3,
         (s.is_approved and s.stripe_charges_enabled and s.stripe_payouts_enabled
           and coalesce(prod.n, 0) > 0) as g4,
         coalesce(ord.n_tot, 0) as n_tot,
         coalesce(ord.n_30g, 0) as n_30g
  from s left join prod on prod.seller_id = s.id left join ord on ord.seller_id = s.id
)
select
  count(*)                                   as g1_iscritti,
  count(*) filter (where g2)                 as g2_approvati,
  count(*) filter (where g3)                 as g3_pagamenti_pronti,
  count(*) filter (where g4)                 as g4_live,
  count(*) filter (where g4 and n_tot > 0)   as g5_primo_ordine,
  count(*) filter (where g4 and n_30g > 0)   as g6_attivi_30g
from g;
```

Il risultato dice dove i negozi si fermano. Il gradino con il salto più grande è il primo lavoro dell'onboarding.

## Cosa serve da Nicola
**Scegli cosa vuol dire «negozio live» per tutta la squadra.**
La mia raccomandazione: la scala qui sopra, con «live» al gradino 4 (approvato, pagamenti pronti, almeno 1 prodotto ordinabile).

Cosa cambia: il glossario chiude la divergenza aperta D4. Il Pannello smette di contare gli iscritti come negozi e mostra i 6 gradini. L'allarme «negozi sotto 3» guarda i negozi live, non gli iscritti. Toccare il glossario e il Pannello è giallo: lo fanno l'analista e chi cura il Pannello, non io.

Se va bene: porto la voce all'analista per il glossario, poi si misura la scala con la domanda qui sopra. Il primo numero dice quanti negozi sono fermi prima del gradino 4, e chi li sblocca.

## Cosa non ho verificato
- Non ho letto il database. Non so quanti negozi ci sono a ogni gradino. Nessun numero qui viene dal database.
- Non ho letto la regola completa della vista dei negozi pubblici (`seller_public_profiles`, migrazione 709). Non so se il sito nasconde già i negozi non approvati o in prova.
- Non ho controllato che la tabella dei prodotti si chiami `products` e che gli ordini falliti abbiano `payment_status = 'FAILED'`. Li ho presi dal glossario e dal codice letto, non dallo schema.
- Non so cosa significhi in pratica la «modalità demo» dei negozi nuovi: ho letto solo il nome del file.
- Il piano vendite con i suoi tassi (60-70%, 35-45%...) sono stime di partenza, non misure. Non le ho usate come dati.
