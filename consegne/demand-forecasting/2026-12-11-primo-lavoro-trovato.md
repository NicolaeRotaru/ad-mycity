---
data: 2026-12-11 17:19
chi: demand-forecasting
---

# Il pane del sito rischia di risultare «esaurito» dopo il primo pezzo venduto

## In parole semplici

Il mio mestiere è prevedere quanto si venderà, per non restare senza merce e non buttarla.
Oggi una previsione vera non si può fare: gli ordini sono troppo pochi.
Il secondo ordine della storia del sito è del 13/11, e al 9/12 risultano 5 ordini aperti, tutti di Pane Quotidiano.
Con cinque ordini in un mese l'errore di una previsione non si può misurare. Qualunque numero sarebbe inventato.

Ho però trovato un rischio di «scaffale vuoto» che non dipende dalle previsioni: sta nel modo in cui il sito conta la merce.
Ogni prodotto nuovo nasce con **1 pezzo disponibile**, salvo che il negoziante spunti «Disponibilità illimitata».
Ogni ordine toglie un pezzo. Arrivato a zero, il sito mostra il prodotto come esaurito e rifiuta l'ordine.
Per un fornaio che sforna ogni mattina, è sbagliato. Il pane di oggi non è quello di ieri, e il sito non rimette la quantità da solo il giorno dopo.

Detto in un altro modo: un cliente compra una pagnotta lunedì. Martedì il forno è pieno di pane, ma il sito dice ancora «esaurito».
Quella è una vendita persa, e nessuno se ne accorge.

## Il lavoro trovato (con la prova)

**Lavoro:** controllare quanti pezzi risultano disponibili oggi sui prodotti di Pane Quotidiano, e togliere il conteggio a pezzi dal pane fresco.

Cosa ho controllato nel codice del sito (cartella `/home/user/mycity`, sola lettura):

1. **Un prodotto nuovo parte da 1 pezzo.** Il modulo del negoziante mette 1 quando la quantità non è indicata: `components/seller/ProductForm.tsx:330`.
   Lo stesso vale per il prodotto creato da foto (`lib/products/draftFromVision.ts:205`) e per quello importato (`app/seller/products/new/page.tsx:210`).
   La spunta «Disponibilità illimitata» esiste, ma bisogna sceglierla: `components/seller/ProductForm.tsx:1404`.
2. **Ogni ordine toglie i pezzi, e a zero l'ordine viene rifiutato.** `migrations/062_atomic_stock_reservation.sql:38-42`: scala la quantità e, se non basta, dà l'errore «OUT_OF_STOCK».
3. **A zero la scheda mostra «esaurito».** `components/ProductCard.tsx:142`.
4. **Niente rimette la quantità il giorno dopo.** Ho cercato un ripristino giornaliero nelle migrazioni e non c'è.
   Esiste solo la ripubblicazione automatica, ma scatta quando qualcuno alza la quantità a mano: `migrations/071_product_creation_enhancements.sql:52-75`.
5. **I pezzi tornano solo se l'ordine viene annullato o rifiutato.** `migrations/062_atomic_stock_reservation.sql:87-101` e riga 114.
   I 5 ordini di Pane Quotidiano sono fermi da 8 a 26 giorni, nessuno consegnato e nessuno annullato (fonte: `MyCity-Vault/90-Memoria-AI/STATO.md:23-25`).
   **Ipotesi:** se quei prodotti partivano da 1 pezzo, oggi risultano esauriti.

Perché passa le cinque domande di `CONTESTO_BUSINESS.md`:
- **Abitudine:** il fornaio non deve ricontare il pane sul sito ogni mattina. Oggi dovrebbe farlo per non perdere ordini.
- **Negozio che incassa:** è Pane Quotidiano, l'unico negozio reale. Ogni prodotto falsamente esaurito è un ordine che non arriva.
- **Paletti:** non ne rompe nessuno. Non c'è un'app nuova e non c'è una percentuale nuova.
- **Fatica:** la toglie invece di aggiungerla.
- **Cassa in 2-4 settimane:** sì, dal primo ordine che oggi verrebbe rifiutato.

## Cosa ho già fatto

- Ho controllato il codice (cinque punti sopra, ognuno con file e riga).
- Ho preparato la lettura che serve per sapere se il rischio è già successo.
  Io non ho il database. Questa è la domanda da fare in **sola lettura**:

```sql
-- Quanti pezzi risultano oggi sui prodotti del negozio faro (ipotesi: alcuni a 0 o 1)
SELECT p.id, p.name, p.stock, p.status, p.updated_at
FROM products p
WHERE p.seller_id = '<id di Pane Quotidiano>'
ORDER BY p.stock NULLS LAST, p.name;

-- Quali prodotti sono bloccati dentro i 5 ordini fermi
SELECT oi.product_id, SUM(oi.quantity) AS pezzi_bloccati, COUNT(DISTINCT o.id) AS ordini
FROM orders o JOIN order_items oi ON oi.order_id = o.id
WHERE o.seller_id = '<id di Pane Quotidiano>'
  AND o.status NOT IN ('delivered','cancelled','refunded')
GROUP BY oi.product_id;
```

Come leggere il risultato: `stock` vuoto vuol dire illimitato, ed è il caso giusto per il pane.
Un `stock` a 0 vuol dire che il prodotto oggi è esaurito sul sito, anche se in bottega c'è.
I nomi delle colonne `seller_id` e `status` su `orders` vanno controllati: non li ho riletti nello schema.

- **Nessuna previsione della domanda:** con 5 ordini aperti e 2 ordini storici documentati a metà novembre non c'è una base per misurare l'errore.
  La soglia che propongo per la prima previsione vera è di **6 settimane di fila con almeno un ordine a settimana**.
  Sotto quella soglia, l'unico riferimento onesto è «stessa settimana scorsa», e va detto che è quasi rumore.

## Cosa serve da Nicola

Il lavoro si divide in due passi, e consiglio di fare prima il primo.

**1. Mettere «Disponibilità illimitata» sul pane di Pane Quotidiano** (giallo: tocca i dati di un negozio vero, con il suo consenso).
- Chi: il senior che segue i negozi (`account-negozi`), dal pannello del negozio, dopo il sì del fornaio. Io non scrivo nel database.
- Cosa cambia: i prodotti di Pane Quotidiano non risultano più esauriti dopo il primo pezzo venduto. Il fornaio non deve aggiornare il sito ogni mattina.
- Se va bene: si lancia la seconda lettura sopra una volta a settimana. Se un prodotto torna a 0, lo sappiamo subito.

**2. Far nascere il pane fresco «illimitato» per tutti i negozi nuovi** (giallo: modifica al codice del sito, in un branch, con collaudo).
- Chi: il senior tecnico.
- Cosa cambia: chi apre un forno, una gastronomia o un fruttivendolo non si trova i prodotti esauriti dopo un solo ordine.
- Se va bene: al primo forno nuovo la scheda nasce giusta, senza che nessuno glielo spieghi.

## Cosa non ho verificato

- **Non so quanti pezzi hanno oggi i prodotti di Pane Quotidiano.** Senza database non l'ho letto. Il danno è un'ipotesi finché la prima SELECT non risponde.
- Non ho verificato che la cassa **in contanti** scali i pezzi come la cassa con carta. Ho visto la funzione che li scala, non ogni punto che la chiama.
- Non ho visto la pagina del sito dal vivo: «esaurito» l'ho letto nel codice (`ProductCard.tsx:142`), non sullo schermo.
- Non ho riletto lo schema per i nomi esatti delle colonne degli ordini usati nella seconda SELECT.
- Il numero «5 ordini aperti» viene dalla memoria del 9/12 (`STATO.md:25`), non da una lettura di oggi.
- Il mio numero, la precisione delle previsioni, oggi **non si può misurare**. L'obiettivo «previsione settimanale attiva» è fermo al foglio del 1/9: con questi ordini non è raggiungibile prima di 6 settimane di vendite vere.
