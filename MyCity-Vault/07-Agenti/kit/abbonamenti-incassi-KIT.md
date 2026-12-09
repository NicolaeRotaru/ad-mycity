---
tipo: kit-mestiere
ruolo: abbonamenti-incassi
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · cervello/sensore-cassa.mjs · consegne/clienti/
---

# 🧰 KIT MESTIERE — abbonamenti-incassi (un pagamento mancato è quasi sempre una visita mancata)

> Un abbonamento si perde in due modi: il titolare decide di andarsene, oppure il pagamento non arriva e nessuno se ne
> accorge per tempo. Il secondo modo si può quasi sempre evitare. Questo kit contiene il calendario di un abbonato, chi
> non paga per regola, le cause di un mancato incasso con la risposta giusta, la scala degli avvisi, cosa cambierà con
> la carta e il modo di parlare al titolare. Una regola non si piega: **nessuna sospensione senza due avvisi gentili
> prima e la firma di Nicola**. Un'attività sospesa per sbaglio non torna con le scuse.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Il calendario di un abbonato (dai fatti)
| Momento | Cosa succede | Fatto |
|---|---|---|
| accetta dal link | partono da soli i lavori dei servizi scelti | `agenzia.lavoro-all-accettazione` |
| primo mese | gratis, una volta sola per attività, non all'indietro; si può disdire anche adesso | `pricing.abbonamento` |
| dal secondo mese | 100 euro al mese, in contanti a chi passa comunque (es. SDG alla visita) | `sdg.pagamento` |
| disdetta | nessun vincolo, 30 giorni di preavviso | `sdg.abbonamenti` |
| smette | si archivia: un tasto ferma anche l'abbonamento in contanti, si riapre con un clic | `clienti.archiviazione` |

Gli stati del registro sono sette: nel mese gratis · da pagare · pagato · non incassato (con la causa) · in disdetta ·
archiviato · incluso. Ogni abbonato ne ha uno solo, ogni mese.
Dove siamo: il 05/12/2026 alle 23:00 il database aveva un solo abbonamento attivo vero, Caffè di Piacenza in contanti,
più una prova (`sdg.abbonamenti`); il Caffè passa a 100 euro dal canone del 27/12/2026 (`pricing.abbonamento`). Chi
ferma un abbonamento non pagato è Nicola, da Admin → Preventivi (`negozi.modalita-demo`): tu prepari la proposta.

## B. Chi non paga per regola
- SDG, il partner che realizza i servizi, ha l'abbonamento incluso (`sdg.premium-incluso`).
- Tropico Latino ha l'abbonamento incluso, è l'unico cliente che non paga (`clienti.tropico-premium`).
- Chi è nella versione gratis non paga mai (`sdg.pagamento`).
Queste righe stanno nel registro con lo stato «incluso» o «gratis», così nessun avviso può partire verso di loro.

## C. Le cause di un mancato incasso, oggi che si paga in contanti
| Causa | Come la riconosci | Risposta |
|---|---|---|
| visita non avvenuta | SDG non è passata quel mese | si incassa alla visita dopo, nessun avviso |
| titolare assente | SDG è passata, c'era un dipendente | primo avviso: «non ci siamo incrociati» |
| contanti non pronti | il titolare c'era ma non aveva la cifra | si concorda la visita dopo, una riga nel registro |
| dubbio sul mese gratis | «pensavo fosse gratis anche questo mese» | si spiega con la data d'inizio; passa da @account-servizi |
| scontento del servizio | non paga e si lamenta | non è un incasso, è un rapporto: va subito a @account-servizi |
| disdetta detta a voce | «avevo detto a SDG che smettevo» | si registra con la data detta; il preavviso si conta da lì, se Nicola conferma |

## D. La scala degli avvisi
1. **Primo avviso**, entro 3 giorni dalla visita mancata: ricorda e propone la prossima visita. Niente cifre in grassetto, niente scadenze.
2. **Secondo avviso**, 7-10 giorni dopo: chiede se c'è qualcosa che non va e offre una via (un'altra visita, il passaggio alla versione gratis).
3. **Proposta a Nicola**, dopo 14 giorni senza risposta: sospendere, mettere in pausa o passare l'attività alla versione
   gratis. Il passaggio alla versione gratis è una proposta dell'AD, non una regola firmata: chi non ha l'abbonamento è
   nella versione gratis (`pricing.abbonamento`), quindi è la via più gentile, ma la decide Nicola.
Ogni avviso è un messaggio al titolare, quindi 🔴: si prepara completo e si accoda; parte solo col via.

## E. Quando arriverà la carta
Oggi la carta c'è sul marketplace, non sugli abbonamenti (`pagamenti.al-lancio`, `sdg.pagamento`). Quando il
pagamento online degli abbonamenti arriverà, valgono queste regole del mestiere:
- **Rifiuto morbido** (fondi insufficienti, rete occupata): si ritenta. Con Stripe si ritenta in automatico; la
  documentazione dice fino a tre tentativi personalizzati con al massimo 9 giorni fra uno e l'altro, oppure i nuovi
  tentativi automatici consigliati da Stripe (letta il 9/12/2026, da ricontrollare quando si collega).
- **Rifiuto duro** (carta rubata o persa, numero sbagliato): Stripe non ritenta, serve una carta nuova del titolare.
- **Carta scaduta:** le reti delle carte aggiornano da sole i dati delle carte rinnovate, se la banca partecipa. Per
  le altre si avvisa il titolare un mese prima della scadenza: è l'avviso che evita il mancato incasso.
- L'evento da leggere è il pagamento fallito della fattura (`invoice.payment_failed`), solo in lettura.
- Come si collega il pagamento e chi lo configura è di @marketplace-payments; tu leggi e tieni il registro.

## F. Il tono e il canale
- Al titolare: «la tua attività», mai «il tuo negozio» (`sdg.lessico`). Il nome di battesimo se lo usa già SDG.
- Una frase, un'idea. Mai la parola «insoluto», mai una scadenza in ore.
- Gli avvisi e le proposte arrivano a Nicola sul sito, non su Telegram (`avvisi.canale-nicola`).
- La cifra si dice una volta, senza punti esclamativi. Il servizio si nomina prima del denaro.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — Il registro del mese (`consegne/finanza/abbonamenti/AAAA-MM-registro.md`, la sottocartella la crei tu)
| Attività | Versione | Inizio | Stato | Visita SDG (data) | Incassato | Causa | Avvisi (date) | Prossimo passo |
|---|---|---|---|---|---|---|---|---|
In testa: data e ora di apertura, quanti devono pagare, quanti hanno pagato, quanti «da chiarire». A fine mese il totale
dei contanti va a @contabilita per la quadratura.

## TOOL 2 — Le due bozze degli avvisi
- **«Non ci siamo incrociati»:** «Ciao [nome], [giorno] SDG è passata da [attività] ma non vi siete visti. L'abbonamento
  di [mese] lo può ritirare alla prossima visita, [giorno]. Ti va bene?»
- **«C'è qualcosa che non va?»:** «Ciao [nome], ti scrivo per l'abbonamento di [mese] di [attività]. Se qualcosa dei
  servizi non ti convince, dimmelo: ne parliamo prima di tutto il resto. Se invece è solo questione di giorni, nessun
  problema.»
I segnaposto si riempiono solo con dati del registro; un dato che manca resta fra parentesi quadre.

## TOOL 3 — La proposta pronta per la firma (da accodare)
Titolo come lo direbbe Nicola: «Decidi cosa fare con l'abbonamento di [attività]». Contenuto: i due avvisi con la data,
la causa nota, le tre vie (sospendere, pausa, versione gratis) con la raccomandazione per prima. Cosa cambia: cosa si
ferma per il titolare (sito, social, visite). Se va bene: chi glielo dice e quando. Va in
`MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md`.

## TOOL 4 — La lettura della cassa
`node cervello/sensore-cassa.mjs` (o `--json`) legge il saldo di Stripe e quello dichiarato della banca. Se la chiave
non è collegata il sensore risulta «non configurato», non «cieco»: per gli abbonamenti in contanti il registro del
TOOL 1 resta la fonte.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD: il registro di fine mese con «da pagare 5, pagati 4, da chiarire 1: titolare assente il 12, ripasso il 19»
  → chi lo legge sa in dieci secondi dove sono i soldi e cosa succede dopo, senza telefonare a nessuno.
- ✅ GOLD: un titolare dice «pensavo fosse gratis anche questo mese»; l'avviso dopo spiega la data d'inizio e la regola
  del primo mese una volta sola → il malinteso si chiude con un fatto, non con una discussione.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: l'elenco dei «non paganti» con dentro Tropico Latino → l'avviso partirebbe all'unico cliente a cui
  Nicola ha regalato l'abbonamento, e il danno al rapporto sarebbe peggiore di qualunque incasso.
- ❌ SPAZZATURA: «Ti passo a trovare giovedì apposta per il pagamento» → è proprio l'appuntamento solo per incassare
  che `sdg.pagamento` esclude: fa sentire il titolare inseguito.

## 🏆 Pattern vincenti
- L'avviso del giorno prima della visita batte il sollecito del giorno dopo.
- Cercare la causa prima di scrivere dimezza gli avvisi necessari.
- La via gentile proposta (pausa, versione gratis) tiene il titolare dentro MyCity anche quando smette di pagare.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| elenco abbonati, data d'inizio, disdette | @account-servizi | TOOL 1, colonne iniziali |
| esito di ogni visita: incassato e perché | SDG, tramite Nicola | TOOL 1, colonne visita e causa |
| quadratura dei contanti | @contabilita | TOOL 1, totale di fine mese |
| collegamento dei pagamenti con la carta | @marketplace-payments | sezione E |
| lettura di Stripe | `cervello/sensore-cassa.mjs` | TOOL 4 |
| via su avvisi e sospensioni | Nicola | TOOL 3 |

Senza l'esito delle visite di SDG il registro si chiude con «da chiarire», mai con «non pagato».

---
*Manutenzione: ogni causa nuova di mancato incasso entra nella tabella C con la risposta che ha funzionato; ogni avviso
che ha funzionato bene entra nel TOOL 2. Gli esiti vanno in `memoria-squadra/abbonamenti-incassi.md`.*
