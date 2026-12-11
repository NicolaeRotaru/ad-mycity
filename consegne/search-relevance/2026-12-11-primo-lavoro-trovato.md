---
data: 2026-12-11 17:24
chi: search-relevance
---

# Primo lavoro trovato: le parole chiave dei prodotti non entrano nella ricerca

## In parole semplici
Quando un negozio carica un prodotto, l'assistente AI gli scrive anche 3-8 "parole chiave" (i tag).
Sono proprio i sinonimi: i nomi diversi con cui un cliente cercherebbe quella cosa.
Ho controllato nel codice: la ricerca del sito non le legge. Guarda solo il nome e la descrizione.
Quindi i sinonimi esistono già e sono pagati, ma il cliente che li scrive non trova il prodotto.

## Il lavoro trovato (con la prova)
1. **L'AI produce i sinonimi.** `mycity/app/api/ai/seo/route.ts:32` chiede "5-8 parole chiave con cui un cliente cercherebbe il prodotto (tipo oggetto, sinonimi...)". Anche `mycity/app/api/ai/improve-product/route.ts:60` chiede "3-8 parole chiave... (sinonimi, occasioni d'uso)".
2. **La ricerca non li usa.** L'indice di ricerca è `search_tsv`, costruito in `mycity/migrations/027_growth_engagement_foundations.sql:366-369` con solo `name` (peso A) e `description` (peso B). Nessun `tags`. Non ho trovato altre migrazioni che lo ridefiniscono (cercato `search_tsv` in tutte: solo 027, 029, 129).
3. **La funzione di ricerca** `search_products_smart` (ultima versione: `mycity/migrations/709_i_negozi_nuovi_entrano_in_modalita_demo.sql:202-253`) cerca su `search_tsv` più un ripiego sui refusi che guarda solo `p.name`.

Esempio del danno (ipotesi, non verificata sul catalogo vero): un negozio mette "Grana Padano 1 kg", l'AI aggiunge il tag "parmigiano". Il cliente cerca "parmigiano": zero risultati, perché né il nome né la descrizione lo contengono.

Due difetti vicini, trovati nella stessa lettura (da verificare, sono ipotesi):
- **Refusi sui nomi lunghi.** Il ripiego `p.name % q_trim` (riga 250) misura la somiglianza fra la parola cercata e il nome INTERO. Con un nome lungo ("Focaccia genovese con olive del forno") un refuso come "focacia" probabilmente resta sotto la soglia di base 0,3 e dà zero. Esiste la misura fatta apposta per "una parola dentro un nome lungo" (`word_similarity`, operatore `<%`).
- **Accenti.** La configurazione `italian` non toglie gli accenti: chi scrive "caffe" dal telefono potrebbe non trovare "Caffè" per la via principale. Non ho trovato `unaccent` nelle migrazioni della ricerca.

Perché passa le cinque domande: (1) il cliente scrive la parola che usa lui, e trova; (2) il negozio vende prodotti che oggi restano invisibili a chi li cerca con un altro nome; (3) nessun paletto rotto; (4) zero fatica in più: i tag li scrive già l'AI; (5) si vede in un mese, se la ricerca porta ordini.

## Cosa ho già fatto
- Letto il codice della ricerca (griglia, suggerimenti, funzione nel database) e trovato i tre punti sopra.
- Preparato le domande al database che servono per misurare il danno prima di toccare qualcosa (sotto). Non le ho eseguite: non ho il database.

```sql
-- A. Quanti prodotti in vendita hanno tag che NON compaiono già nel nome o nella descrizione
SELECT count(*) AS prodotti_con_tag_utili
FROM products p, LATERAL unnest(p.tags) t
WHERE p.status = 'available'
  AND p.name NOT ILIKE '%'||t||'%' AND coalesce(p.description,'') NOT ILIKE '%'||t||'%';

-- B. Il ripiego sui refusi: nome intero contro parola dentro il nome (esempio "focacia")
SELECT name, similarity(name,'focacia') AS intero, word_similarity('focacia', name) AS parola
FROM products WHERE status='available' AND name ILIKE '%focacc%';

-- C. Le ricerche a zero risultati: vanno lette in PostHog, evento search_performed con result_count = 0
--    (l'evento esiste: mycity/lib/analytics/events.ts:145).
```
(Nota: la colonna `tags` la deduco dai prompt e dall'elenco dei campi ammessi in 709:452-453. Il tipo, se array o testo, non l'ho controllato.)

## Cosa serve da Nicola
**Titolo: Fai entrare le parole chiave dei prodotti nella ricerca del sito**
- Cosa fa: una modifica al database (nuova migrazione) che aggiunge i tag all'indice di ricerca, con peso più basso del nome. Insieme, il ripiego sui refusi passa a "parola dentro il nome". La scrive @backend-dev in un branch del sito, la collauda @qa. Non va online senza il tuo via.
- Cosa cambia: chi cerca un prodotto con un nome diverso da quello del negozio (sinonimo, nome locale) lo trova. Il negozio non deve fare niente: i tag ci sono già.
- Se va bene: in 2 settimane si confronta in PostHog la quota di ricerche a zero risultati prima e dopo, e si decide se aggiungere un piccolo dizionario di sinonimi piacentini preso dalle ricerche vere.
- Prima ancora: serve far girare le domande A e B (lettura, nessun rischio) e la C in PostHog, per sapere se il danno è grande o piccolo.

## Cosa non ho verificato
- Non ho il database: non so quanti prodotti hanno tag, né quanti tag sono davvero sinonimi nuovi. Se sono pochi, il lavoro vale poco.
- Non so quante ricerche finiscono oggi a zero risultati: il dato sta in PostHog, che non ho aperto.
- I difetti su refusi e accenti sono ipotesi lette nel codice, non provate su query vere.
- Non ho controllato se la funzione online è proprio quella della migrazione 709 (potrebbe esserci una versione più nuova applicata a mano).
- Rischio da controllare prima di partire: tag generici ("regalo", "casa") potrebbero far uscire prodotti che non c'entrano. Per questo vanno col peso più basso.
