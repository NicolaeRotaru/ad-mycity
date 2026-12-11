---
data: 2026-12-11 17:23
chi: sustainability-esg
colore: verde (misura) · giallo (eventuale uso pubblico del numero)
---

# Primo lavoro trovato: misurare quante consegne partono davvero in bici

## In parole semplici
Il sito dice già ai clienti «le consegne in bici». Il video del lancio chiede a Nicola di confermare la stessa cosa.
Oggi però nessuno conta quante consegne sono fatte davvero in bici. È una frase senza un numero dietro.
Il lavoro: dare a quella frase un numero vero, con una sola domanda al database. Così la frase regge se qualcuno chiede «come lo sapete?».

## Il lavoro trovato (con la prova)
- La frase pubblica c'è già: `/home/user/mycity/app/about/page.tsx:227` scrive «Partiamo dal centro di Piacenza, con i primi negozi, le consegne in bici».
- Il video del lancio la riprende: in `MyCity-Vault/90-Memoria-AI/LAVORO-APERTO.md:92` tra le conferme da Nicola c'è «consegne in bici sue».
- Il fatto di partenza: il 27/10 Nicola ha scritto che consegna lui, in bici, fino a 10 km (`MyCity-Vault/90-Memoria-AI/STATO.md:445-447`).
- Il dato per misurarlo esiste già nel sito: il profilo del fattorino ha il mezzo, `rider_vehicle_type`, con quattro valori: BIKE, EBIKE, SCOOTER, CAR (`app/rider/profile/page.tsx:184` e `:229`). L'ordine porta il fattorino (`orders.rider_id`). Lo stato «consegnato» è `DELIVERED` (69 righe lo usano in `migrations/`).
- Il mio numero in OKR: «Emissioni CO2 per consegna / % cargo-bike», obiettivo «1 metrica ESG misurata» (`MyCity-Vault/05-Soldi-Rischi/OKR-Squadra.md:229`). Oggi è a zero metriche misurate.

## Cosa ho già fatto
Ho scritto la domanda al database che servirebbe. Non l'ho eseguita: da qui non ho il database. È un'ipotesi da far girare in sola lettura.

```sql
-- Ipotesi: % consegne fatte con mezzo senza motore (BIKE, EBIKE), ultimi 30 giorni
SELECT
  count(*)                                                        AS consegne_totali,
  count(*) FILTER (WHERE p.rider_vehicle_type IN ('BIKE','EBIKE')) AS in_bici,
  count(*) FILTER (WHERE p.rider_vehicle_type IN ('SCOOTER','CAR')) AS a_motore,
  count(*) FILTER (WHERE o.rider_id IS NULL OR p.rider_vehicle_type IS NULL) AS mezzo_sconosciuto
FROM orders o
LEFT JOIN profiles p ON p.id = o.rider_id
WHERE o.status = 'DELIVERED'
  AND o.created_at >= now() - interval '30 days';
```

Come si legge il risultato, con un esempio: se escono 12 consegne, 10 in bici, 0 a motore e 2 senza mezzo, la frase onesta è «10 consegne su 12 dell'ultimo mese in bici». Non «tutte», e mai «a zero emissioni» senza calcolo.

Una regola già decisa da me, per quando servirà la CO2: si conta solo il confronto con la stessa consegna fatta in auto, col fattore di emissione dichiarato (ISPRA o DEFRA) e i km veri. Senza i km, nessun numero di CO2 esce.

Le cinque domande: nessuna fatica in più per il negozio o il cliente (si legge un dato che c'è già). Nessun paletto rotto. Il guadagno in cassa nelle 2-4 settimane è indiretto: protegge una frase che già vende, non porta un ordine in più da sola. Per questo il lavoro è piccolo e verde.

## Cosa serve da Nicola
Niente per la misura: la può far girare l'AD in sola lettura.
Solo se il numero finirà nel video o sul sito, servirà una card gialla:
- **Titolo:** Conferma la frase sulle consegne in bici con il numero vero
- **Cosa cambia:** il video del lancio e la pagina «Chi siamo» dicono quante consegne su quante sono in bici, invece di una frase generica.
- **Se va bene:** il numero si ricalcola ogni mese con la stessa domanda, e diventa la prima metrica per un bando sulla mobilità sostenibile.

## Cosa non ho verificato
- Non ho eseguito la domanda: i numeri sono zero finché non gira. I nomi delle colonne li ho letti nel codice, non nel database vivo.
- Il mezzo è quello di oggi nel profilo, non quello del giorno della consegna: chi ha cambiato mezzo (migrazione 991) viene contato col mezzo nuovo.
- Se Nicola consegna senza essere segnato come fattorino sull'ordine, le sue consegne finiscono in «mezzo sconosciuto». Va chiesto a rider-fleet come sono registrate.
- Non so se `profiles.id` è la chiave giusta per `orders.rider_id`: è un'ipotesi da controllare prima di far girare la domanda.
- Non ho cercato bandi comunali o regionali sulla mobilità sostenibile: è il passo dopo, non fatto oggi.
