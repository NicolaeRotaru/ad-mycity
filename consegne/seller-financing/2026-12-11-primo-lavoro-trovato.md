---
data: 2026-12-11 17:22
chi: seller-financing
---

# Il credito ai negozi: oggi non c'è niente da prestare, e lo dico coi numeri

> **In due righe.** Questa nota valuta se MyCity può prestare soldi ai negozi o far pagare a rate i clienti.
> La risposta è no, per adesso: c'è un solo negozio vero e nessun incasso con carta da cui partire.

## In parole semplici
Il mio campo è il credito dentro il marketplace. Sono due cose: l'anticipo sul venduto al negozio e il pagamento a rate per il cliente.
Per prestare soldi a un negozio serve la sua storia di vendite sul sito. Dice quanto vende e quanto regolarmente.
Oggi quella storia non c'è: un solo negozio vero e una manciata di ordini, tutti in contanti.
Quindi il lavoro utile non è costruire un prodotto di credito. È dire «non ora», con la soglia che lo riapre.
Il mio obiettivo nel foglio era «prodotto credito valutato». Con questa nota è valutato: la risposta è no, per adesso.

## Il lavoro trovato
**TROVATO: niente da costruire.** La prova, in quattro numeri.

1. **Un solo negozio vero.** È Pane Quotidiano. Fonte: STATO.md:223 e il cancello di allocazione in CLAUDE.md.
2. **Pochi ordini, nessuno consegnato.** Il 13/11 è arrivato il secondo ordine della storia del sito, 11,95 € (STATO.md:223). Il 9/12 gli ordini aperti erano 5 su 5, tutti in contanti, nessuno consegnato (STATO.md:23-25).
3. **Zero incassi passati dal sito.** Ordini in contanti e mai consegnati vogliono dire nessun pagamento con carta e nessun versamento al negozio. Senza versamenti non c'è niente da cui trattenere una rata. Questa è una mia deduzione dai due punti sopra, non una lettura del database.
4. **La cassa accetta solo la carta.** Nel codice il pagamento ha un solo metodo, `payment_method_types: ['card']` (mycity/lib/stripe/client.ts:294). Klarna, cioè il pagamento a rate, non c'è: la nota alle righe 169-172 dice che andrebbe aggiunto apposta. Il webhook protegge già dai metodi che pagano dopo (mycity/lib/stripe/webhook/ordini.ts:79-82).

**Perché non conviene nemmeno disegnarlo adesso.**
- **Prestare senza storia vuol dire prestare al buio.** Il rischio si calcola così: probabilità che il negozio non restituisca, per quanto si perde, per quanto si è prestato. Con 0 mesi di vendite pagate la prima cifra non si può stimare.
- **Rompe un paletto.** Il modo giusto di prestare a un negozio è trattenere una percentuale di ogni incasso finché il prestito non torna. Ma il primo paletto dice «zero commissioni sullo scontrino esistente» (CONTESTO_BUSINESS.md:80). Una trattenuta su ogni vendita il negoziante la sente come una commissione, anche se non lo è.
- **MyCity non può prestare soldi da sola.** Serve un partner autorizzato da Banca d'Italia: una banca, o una fintech, cioè una società di pagamenti e prestiti online. Oggi non c'è.
- **Non si vede in cassa in 2-4 settimane.** Le cinque domande di CONTESTO_BUSINESS cadono alla quinta.

## Cosa ho già fatto
- Ho chiuso la valutazione che il foglio obiettivi mi chiedeva (OKR-Squadra.md:227): **prodotto di credito valutato, risposta «non ora»**.
- Ho scritto le **soglie che lo riaprono**. Nessuna delle tre si avvera oggi, per i numeri sopra.
  1. Almeno **10 negozi** con almeno **6 mesi** di ordini pagati con carta e consegnati. Con meno, un negozio che va male pesa troppo sul totale.
  2. Almeno un negozio che **chiede capitale** per una ragione che porta vendite nuove: scorte prima di Natale, un forno, una vetrina. Non per tappare un buco di cassa.
  3. Un **partner autorizzato** che presta lui; MyCity porta solo i dati di vendita del negozio.
- Ho preparato la domanda al database che misura la soglia 1. È un'**ipotesi**: i nomi di tabelle e colonne vanno controllati sullo schema prima di lanciarla. Sola lettura.

```sql
-- IPOTESI: nomi di tabella e colonne da verificare su supabase/migrations
SELECT o.store_id,
       count(*)                                   AS ordini_pagati_consegnati,
       sum(o.total_cents)/100.0                   AS incassato_euro,
       min(o.created_at)                          AS primo_ordine,
       count(DISTINCT date_trunc('month', o.created_at)) AS mesi_con_vendite
FROM   orders o
WHERE  o.payment_method = 'card'
  AND  o.status = 'delivered'
GROUP  BY o.store_id
HAVING count(DISTINCT date_trunc('month', o.created_at)) >= 6
ORDER  BY incassato_euro DESC;
```
Se restituisce meno di 10 righe, il credito resta fermo. Oggi, per i numeri di STATO, restituirebbe 0 righe.

## Cosa serve da Nicola
Niente. Non c'è nessuna azione gialla o rossa da preparare. Non propongo prestiti, rate o partner.

## Cosa non ho verificato
- **Non ho letto il database.** I numeri degli ordini vengono da STATO.md (9/12 e 13/11), non da una lettura dal vivo. Se dal 9/12 sono arrivati ordini con carta, il punto 3 va riletto. Ma restano lontani da 10 negozi con 6 mesi di storia.
- **La domanda SQL non l'ho provata.** I nomi `orders`, `store_id`, `total_cents`, `payment_method`, `status` sono supposti.
- **Il foglio obiettivi è fermo dal 1/9**, come avvisa la scrivania. Non ho controllato se il mio obiettivo vale ancora.
- **Non ho cercato fonti esterne** su partner, tassi o soglie antiusura: oggi non servono.
