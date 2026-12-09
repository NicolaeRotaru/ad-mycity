---
tipo: kit-mestiere
ruolo: vendite-aziende
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · registro-fatti.json (metriche.stella-polare, negozio.faro, prodotto.spente-al-lancio) · CONTESTO_BUSINESS.md (denaro vincolato)
---

# 🧰 KIT MESTIERE — vendite-aziende (un'azienda vale come duecento clienti)

> Un'azienda che compra i regali di Natale nei negozi di Piacenza sposta in un giorno la spesa di duecento persone.
> È il «denaro vincolato» di `CONTESTO_BUSINESS.md`: soldi che arrivano già destinati alla città. Ma un'offerta
> sbagliata brucia due rapporti insieme: quello con l'azienda e quello con il negozio che non riesce a preparare.
> Questo kit contiene cosa si può vendere oggi, le tre regole fiscali da non confondere, il calendario, l'ordine grande,
> il pagamento e gli strumenti per un'offerta che si consegna. Una regola non si piega: **nessun prodotto entra
> nell'offerta senza la conferma scritta del negozio che lo fa**, con quantità, prezzo e data.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Cosa si può vendere oggi a un'azienda
| Cosa | Oggi | Perché |
|---|---|---|
| cesti e sacchetti con prodotti dei negozi | sì | sono ordini normali, col 10% (`pricing.commissione`) |
| regali ai dipendenti in merce | sì, con la regola fiscale confermata | sezione B |
| buoni o carte regalo | **no** | spenti al lancio (`prodotto.spente-al-lancio`, `calendario.novembre-regali`) |
| carta regalo valida in più negozi | **no** | va vista da un legale (`prodotto.paletti`, punto 7) |
| vino e alcolici nel cesto | non ora | il sito non verifica l'età (→ @produttori-agricoli, @marketplace-policy) |
| prodotti di negozi non ancora su MyCity | **no** | oggi il negozio vero è uno (`negozio.faro`) |

Per ora entrano su MyCity solo gli alimentari (`negozi.ingresso`): pane, dolci, salumi, formaggi, frutta. Il cesto si
compone con quello. Lo stesso fatto dice che «gli uffici e le aziende vicine partono subito dopo l'apertura»: sei tu.

## B. Tre regole fiscali diverse (da non confondere mai)
1. **Regalo ai clienti dell'azienda** (la strenna classica). È una spesa dell'azienda con regole sue su costo e IVA.
   Non l'ho verificata: la spiega il @commercialista.
2. **Beni dati ai dipendenti** (il cesto al personale). Sono fringe benefit, art. 51, comma 3, del TUIR. La soglia
   ordinaria è 258,23 euro. Per il 2025, 2026 e 2027 la Legge di Bilancio 2025 (L. 207/2024, art. 1, commi 390-391)
   la porta a 1.000 euro, e a 2.000 euro per chi ha figli a carico, con una dichiarazione del dipendente.
   **È una soglia, non una franchigia:** se si supera, diventa tassato tutto, non solo la parte in più.
   Fonti secondarie consultate il 9/12/2026 (informazionefiscale.it, leggioggi.it, fiscoetasse.com); il testo su
   Normattiva non l'ho letto. Ogni offerta porta la riga «da confermare col commercialista dell'azienda».
3. **Welfare con un piano aziendale** (servizi e buoni scelti dal dipendente). Ha regole sue, dentro lo stesso art. 51.
   Non l'ho verificato, e oggi non si vende comunque: i buoni sono spenti.

## C. Il calendario
Di solito le aziende scelgono le strenne fra settembre e ottobre e le vogliono a fine novembre o nella prima metà di
dicembre (esperienza di mestiere, non un dato misurato). Il 9 dicembre restano gli ordini piccoli e veloci: uno studio,
un ufficio, un negozio di vicinato. Novembre, il mese dei regali, quest'anno è stato saltato per scelta di Nicola
(`calendario.novembre-regali`). Le finestre da preparare adesso: Pasqua 2027 e il Natale dopo, con le schede pronte a
settembre.

## D. L'ordine grande diviso fra le botteghe
- Il sito ha il carrello con più negozi (`migrations/042_multi_seller_checkout.sql`).
- La consegna costa 3 euro di base, più 1 euro per ogni negozio in più (`consegna.promessa`).
- Si consegna in bici fino a 5 km dal negozio (`consegna.raggio`). Il tetto deciso è 5 ordini per fascia (`consegna.capienza`).
- Cento cesti in un giorno non passano da qui: si pianificano con @operations prima di firmare.
- In alternativa l'azienda ritira in negozio: è gratis per lei (`ritiro.in-negozio`, → @punti-ritiro).

## E. Pagamento e fattura
Al lancio si paga in contanti alla consegna o con la carta, che resta spenta finché Nicola non accende l'interruttore
(`pagamenti.al-lancio`). Un'azienda di solito paga con bonifico, dopo la fattura. Nei fatti del registro questa strada
non c'è. Prima dell'offerta si chiede a @contabilita e a @marketplace-payments come si fa, e decide Nicola. Un pagamento
fuori dai canali del sito rompe il paletto 7.

## F. Il circuito del welfare che c'è già in città
Piacenza Pay di 360Welfare porta crediti welfare nei negozi della provincia, ma non fa vendita online (scheda 15 di
`consegne/strategia/2026-12-04-negozi-tramite-altri/A-moltiplicatori-piacenza.md`, fonte Piacenza24). È un vicino da
conoscere, non un nemico: un contatto con loro passa da @relazioni-istituzionali, non da te.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — La scheda dell'azienda (`consegne/vendite-aziende/<azienda>/scheda.md`)
Nome, via e distanza dal negozio, numero di dipendenti con la fonte (Registro imprese tramite @registro-imprese, sito
dell'azienda), chi decide, occasione (clienti, dipendenti, evento), budget detto, data di consegna voluta.

## TOOL 2 — Il foglio delle conferme dei negozi
| Prodotto | Negozio | Quantità | Prezzo | Pronto il | Confermato da | Quando |
|---|---|---|---|---|---|---|
Una riga vuota nella colonna «Confermato da» blocca l'offerta.

## TOOL 3 — La prova del giorno di consegna
1. Chi prepara cosa, in quale negozio, entro che ora. 2. Ritiro dell'azienda o consegna, e in quante fasce.
3. Pagamento: quale strada, decisa da chi. 4. Piano B se un negozio non ce la fa. 5. Chi avvisa l'azienda.

## TOOL 4 — L'offerta pronta per la firma
Titolo come lo direbbe Nicola («Manda allo studio di via Roma l'offerta per 30 sacchetti di Natale», esempio), testo
completo dell'offerta, importo, data, **Cosa cambia** (ogni negozio incassa X) e **Se va bene** (i negozi preparano, si
consegna il giorno Y). Va in `MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md`.

## TOOL 5 — La lista delle aziende vicine
Le aziende entro 5 km dai negozi aperti, in ordine di dipendenti e di vicinanza, con la fonte di ogni numero. Serve per
il primo giro dopo l'apertura e per Pasqua.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD: «30 sacchetti da Pane Quotidiano per uno studio (esempio), quantità confermate dal forno, ritiro in negozio
  il 19/12» → un solo negozio, nessuna consegna da incastrare, un conto semplice per il forno. (Prima di firmare si
  controlla se il forno può già incassare: `negozio.faro`.)
- ✅ GOLD: la riga fiscale «beni ai dipendenti: soglia 1.000 euro, 2.000 con figli a carico, L. 207/2024; superata la
  soglia è tassato tutto; da confermare col vostro commercialista» → l'azienda si fida perché non le si vende un'illusione.
- ✅ GOLD: il no motivato «i buoni welfare oggi non li facciamo; possiamo farvi i cesti con i prodotti del forno» → il
  cliente resta, il paletto pure.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: «100 cesti con i prodotti delle migliori botteghe del centro» quando le botteghe dentro sono una → al
  primo ordine vero salta tutto.
- ❌ SPAZZATURA: «regali esentasse fino a 2.000 euro a dipendente» → vale solo con figli a carico, e superata la soglia è
  tassato tutto.
- ❌ SPAZZATURA: l'offerta mandata il 15 dicembre per consegne il 18, senza aver sentito il forno → il forno non ce la fa
  e l'azienda ricorda il nome di MyCity per il motivo sbagliato.

## 🏆 Pattern vincenti
- Pochi prodotti confermati battono un cesto ricco e incerto.
- La regola fiscale con fonte e data batte lo slogan «esentasse».
- Ordini piccoli a dicembre e lista pronta a settembre battono la corsa dell'ultimo minuto.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| disponibilità di dicembre di ogni negozio | il negoziante | TOOL 2 |
| soglie del welfare e omaggi, confermati | @commercialista | sezione B |
| strada del pagamento per un'azienda | @contabilita, @marketplace-payments, firma di Nicola | sezione E |
| piano della consegna grande | @operations | TOOL 3 |
| prezzo del cesto | @pricing-scientist | TOOL 4 |
| dati camerali delle aziende | @registro-imprese | TOOL 1, TOOL 5 |

Senza conferme dei negozi e strada del pagamento, si consegna la bozza con la riga «non pronta per l'azienda».

---
*Manutenzione: ogni offerta, firmata o no, entra nella galleria col perché; le soglie della sezione B si ricontrollano a
ogni nuova Legge di Bilancio. Gli esiti vanno in `memoria-squadra/vendite-aziende.md`.*
