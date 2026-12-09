---
tipo: kit-mestiere
ruolo: punti-ritiro
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · registro-fatti.json (ritiro.in-negozio, pricing.commissione, consegna.fasce-orarie) · CONTESTO_BUSINESS.md (Fase 1, ritiro unico)
---

# 🧰 KIT MESTIERE — punti-ritiro (ogni ritiro è un cliente che entra in bottega)

> Il ritiro in negozio è la parte di MyCity che il negoziante vede con i suoi occhi: una persona entra, dice un codice,
> prende il sacchetto. Se va bene, compra anche altro. Se va male, aspetta davanti a una porta chiusa o non passa mai, e
> il pane resta sullo scaffale. Questo kit contiene cosa fa davvero il sito oggi, i soldi del ritiro, il modello
> dell'avviso «è pronto», il ritiro per conto d'altri, la scala per il cliente che non passa e la scheda per valutare un
> punto di ritiro di quartiere. Una regola non si piega: **si promette solo il ritiro che il codice del sito fa già, letto
> con la data**. Tutto il resto è una proposta, e si chiama così.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Cosa fa oggi il sito (letto il 9/12/2026 nella copia del repository, ultimo commit dell'8/12/2026)
| Pezzo | C'è? | Dove si vede |
|---|---|---|
| ritiro in negozio scelto dal cliente | sì, campo `pickup_in_store` sull'ordine | `app/seller/orders/page.tsx`, `app/admin/orders/[id]/page.tsx` |
| codice di ritiro di 6 cifre, anche come QR | sì | `app/seller/orders/[id]/page.tsx` |
| chi chiude il ritiro | il negoziante scrive il codice e preme «Consegnato al cliente» | stessa pagina |
| contanti al banco | «i contanti restano in cassa da te» | stessa pagina |
| email «ordine pronto» al cliente | sì | `migrations/150_l_ordine_pronto_e_consegnato_arrivano_per_email.sql` |
| avviso a MyCity se nessuno passa | sì, dopo 2 ore di «pronto» | `app/api/cron/operational-alerts/route.ts` |
| cosa succede all'ordine mai ritirato | nessuna regola trovata | cercata il 9/12/2026 |
| punti di ritiro di quartiere (edicola, bar) | no | cercati il 9/12/2026 |

Il codice cambia ogni giorno. Prima di ogni promessa la tabella si rilegge (TOOL 1), e la data si aggiorna.

## B. I soldi del ritiro
- Per il cliente il ritiro è **gratis**, senza costo di consegna (`ritiro.in-negozio`).
- MyCity prende **il 10% anche sul ritiro** (`pricing.commissione`).
- Il cliente paga con la carta online oppure in contanti al banco.
- Sui contanti al banco il 10% si toglie dal bonifico del lunedì al negozio; se in una settimana non basta, va nella fattura del mese (`ritiro.in-negozio`).
- Il conto della sera mette in fila queste compensazioni ogni giorno alle 21:30 (`soldi.conto-della-sera`).
Con la carta, ricordati che resta spenta finché Nicola non accende l'interruttore (`pagamenti.al-lancio`).

## C. L'orario vero
Le fasce (`consegna.fasce-orarie`) sono della consegna a casa. Per chi ritira conta l'orario del negozio. L'esempio del
registro: un ordine delle 12:00 da Pane Quotidiano si ritira entro le 13, perché il forno riapre alle 16:30. Nel
registro non c'è ancora una regola scritta su «entro quando» il cliente deve passare: l'avviso usa l'orario del negozio
di oggi, e una regola generale la firma Nicola.

## D. L'avviso «è pronto»: quattro cose, sempre
1. **Cosa** — l'ordine e il negozio («il tuo ordine da Pane Quotidiano»).
2. **Dove** — la via, non solo il nome.
3. **Fino a quando** — l'ora vera di oggi, con la pausa se c'è.
4. **Il codice** — le 6 cifre da dire al banco.
Il cliente riceve gli avvisi per email (`avvisi.negozio`). Un messaggio su WhatsApp lo progetta @whatsapp-business e
parte solo con un motivo vero (`prodotto.paletti`, punto 8).

## E. Chi ritira per un altro
Il codice è la delega: chi lo porta, ritira. È il caso tipico della figlia che passa per la madre anziana, o del
collega che ritira per l'ufficio. Proposta di regola: niente documenti per chi ha pagato con la carta. Coi contanti
paga chi ritira, al banco. Se il codice non c'è, il negoziante cerca l'ordine per nome e telefona al cliente: i clienti
sono del negozio (`prodotto.paletti`, punto 2). Gli alcolici oggi non sono in vendita: il sito non ha una verifica
dell'età (→ @produttori-agricoli, @marketplace-policy).

## F. Il cliente che non passa
Oggi il sito avvisa MyCity dopo 2 ore. Poi non succede niente di automatico. Per la consegna a casa una regola c'è:
cliente assente, rimborso intero, merce al negozio, nessuna trattenuta (`consegna.cliente-assente`). **Una regola presa
per analogia non è una regola**: per il ritiro si propone a Nicola una scala scritta (TOOL 3). Ricorda che il fresco non
ha il recesso di 14 giorni (`legale.recesso-esclusi`): il pane non ritirato a sera è perso, e chi lo paga va deciso.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — La lettura del codice prima della promessa
Nella copia del repository del sito, in sola lettura:
```
grep -rn "pickup_in_store" app lib | head
grep -rn "PRONTO_SENZA_FATTORINO" app/api/cron
grep -rIl -i "punto di ritiro\|pickup_point" app lib migrations
```
Scrivi in cima alla consegna: «codice letto il AAAA-MM-GG HH:MM, commit …». Se un pezzo manca, la consegna dice
«proposta» e passa a @tech la descrizione di cosa servirebbe.

## TOOL 2 — Il modello dell'avviso «è pronto»
```
Il tuo ordine da <negozio> è pronto.
Passa in <via> entro le <ora di oggi>[, poi riapre alle <ora>].
Al banco di' il codice <6 cifre>. Può ritirare anche un'altra persona, col codice.
```
Controllo: si legge in una schermata del telefono? c'è l'ora vera di oggi? c'è il codice?

## TOOL 3 — La scala per il cliente che non passa (da far firmare)
| Quando | Cosa succede | Chi |
|---|---|---|
| 2 ore dopo «pronto» | l'avviso a MyCity c'è già | il sito |
| un'ora prima della chiusura | secondo avviso al cliente, con l'ora limite | proposta |
| alla chiusura | il negoziante decide: lo tiene fino a domani o lo rimette in vendita | proposta |
| il giorno dopo | rimborso o no, merce al negozio | **decide Nicola** |
La scala va in `consegne/punti-ritiro/` e si accoda come azione 🔴, perché tocca soldi e clienti veri.

## TOOL 4 — La scheda del punto di ritiro di quartiere
Per ogni candidato (un'edicola, un bar, una bottega aperta fino a tardi): orari, distanza dai negozi, frigo sì o no,
chi firma, quanti clienti ci passano. Poi le cinque domande di `CONTESTO_BUSINESS.md`: quale abitudine cambia, a quale
negozio serve, rompe un paletto, aggiunge fatica, si vede in cassa in 2-4 settimane. Il fresco → @food-safety.
L'accordo è 🔴.

## TOOL 5 — Il conto della settimana (sola lettura)
Dagli ordini con `pickup_in_store` vero: quanti sono, ore fra `ready_at` e la consegna, quanti chiusi lo stesso giorno,
quanti mai chiusi. Lo legge @analista, oppure tu in sola lettura. Mai una scrittura sul database.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD: l'avviso con negozio, via Calzolai, «entro le 13:00, poi il forno riapre alle 16:30» e il codice → il cliente
  sa se fa in tempo prima di pranzo, e se no sa quando tornare.
- ✅ GOLD: la proposta della scala per chi non passa con la riga «oggi il sito avvisa dopo 2 ore, poi niente: letto il
  9/12/2026 in operational-alerts» → Nicola decide su un fatto, non su un'impressione.
- ✅ GOLD: il racconto al negoziante «questa settimana 6 clienti sono passati per il ritiro, 2 hanno comprato anche altro»
  (numeri d'esempio) → il ritiro diventa clienti in bottega, nel linguaggio della cassa.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: «ritira quando vuoi» → il cliente passa alle 14 col negozio chiuso e la colpa, per lui, è di MyCity.
- ❌ SPAZZATURA: un volantino «ritira nei nostri punti in città» prima che esista un solo accordo → una promessa falsa
  stampata su carta.
- ❌ SPAZZATURA: «chi non ritira paga 2 euro di penale» scritto senza firma → una regola sui soldi inventata da un senior.

## 🏆 Pattern vincenti
- L'ora vera di oggi batte la tabella settimanale.
- Il codice detto a voce batte il documento d'identità.
- Il ritiro raccontato come «cliente in bottega» batte il ritiro raccontato come «consegna risparmiata».

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| orari veri di ogni negozio | il negoziante, alla visita o dal sito | sezione C, TOOL 2 |
| ordini col ritiro e tempi | @analista, sola lettura | TOOL 5, metro |
| testo dell'avviso di oggi | @tech | sezione D |
| cosa è successo ai ritiri mancati | @operations, @reverse-logistics | sezione F, TOOL 3 |
| clienti che comprano anche altro | il negoziante, tramite @account-negozi | galleria, racconto |

Senza la lettura del codice con la data, niente esce: si consegna la bozza con la riga «da rileggere nel codice».

---
*Manutenzione: ogni ritiro andato storto entra nella galleria col perché; la tabella A si aggiorna a ogni lettura del
codice. Gli esiti vanno in `memoria-squadra/punti-ritiro.md`.*
