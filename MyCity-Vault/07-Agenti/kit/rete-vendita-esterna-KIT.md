---
tipo: kit-mestiere
ruolo: rete-vendita-esterna
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · consegne/strategia/2026-12-04-negozi-tramite-altri/STRATEGIA.md · consegne/vendite/2026-11-26-scheda-visita.md
---

# 🧰 KIT MESTIERE — rete-vendita-esterna (un venditore che promette troppo costa più di uno che non vende)

> Una rete di venditori a provvigione moltiplica le visite che Nicola e la macchina non possono fare. Moltiplica anche
> gli errori: ogni promessa sbagliata detta a un negoziante diventa una disdetta, e in una città piccola una voce. Questo
> kit contiene la differenza fra agente e procacciatore, gli strumenti che MyCity ha già per gli agenti, il modo di
> disegnare una provvigione, il kit del venditore e la lista delle promesse vietate. Una regola non si piega: **il
> venditore dice solo quello che c'è nel registro, e si paga su chi resta**.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Agente o procacciatore
| | Agente di commercio | Procacciatore d'affari |
|---|---|---|
| norma | codice civile, articoli 1742-1753 | nessun articolo dedicato: figura nata dalla pratica e dalle sentenze |
| come lavora | in modo stabile e continuativo, di solito in una zona | in modo occasionale, senza obbligo di promuovere |
| esclusiva | di regola sì, per zona (articolo 1743) | no |
| previdenza | Enasarco, oltre all'INPS | niente Enasarco; contributi INPS oltre una certa soglia di compensi |
| fine del rapporto | preavviso (articolo 1750) e indennità (articolo 1751) | nessuna indennità per legge |
| per iniziare | segnalazione di inizio attività alla Camera di Commercio e iscrizione al registro delle imprese (il vecchio ruolo è stato abolito dal decreto legislativo 59/2010) | partita IVA se l'attività diventa abituale |

**Enasarco:** il contributo è il 17% delle provvigioni, metà a carico dell'agente e metà di chi gli dà l'incarico, per
gli agenti persone fisiche (letto il 9/12/2026 su riassunti di terzi del febbraio 2026, non sul sito della Fondazione:
si verifica su enasarco.it). Minimi e massimi annui cambiano ogni anno; i versamenti sono trimestrali.
**Attenzione:** se un procacciatore lavora in modo stabile, un giudice può considerarlo agente, con Enasarco e
indennità arretrate. Possono valere anche gli accordi economici collettivi del settore. Tutto questo lo verifica
@consulente-lavoro prima di ogni contratto. La ritenuta d'acconto sulle provvigioni (articolo 25-bis del DPR 600/1973)
è di @contabilita.
**Il costo nascosto:** il consulente del lavoro è fra i costi sospesi finché l'utile non arriva a circa 5.000 euro al
mese, salvo un evento che lo renda obbligatorio (`finanza.soglia-costi-extra`). Una rete di agenti è un evento così.

## B. Cosa MyCity ha già per chi vende
- Chi propone i servizi di SDG si chiama **AGENTE**: in MyCity «venditore» vuol già dire negozio (`agenzia.sito-venditore`).
- Si entra solo col link d'invito che Nicola crea in Admin → Agenti: una persona, 14 giorni, ritirabile.
- Dalla pagina /agente l'agente incolla il link di Google Maps dell'attività e riceve la scheda del cliente.
- Dalla foto o dal nome di un'attività nascono la scheda per chi vende (cosa ha, cosa manca, obiezioni) e la proposta
  per il titolare (`agenzia.scheda-da-foto`); il preventivo arriva solo dopo il sì.
- Finché il sito non passa al listino del 05/12/2026, il link del preventivo dei servizi non si manda, perché mostra
  ancora le tre fasce di prima (`sdg.abbonamenti`). Un agente che lo manda promette un listino che non esiste più.
- Il negoziante che dice sì solo a MyCity, senza servizi, entra gratis e vende col 10% (`pricing.mycity_gratuita`).

## C. Come si disegna una provvigione
Principio: il venditore farà quello che lo paga di più. Quindi si paga quello che MyCity vuole davvero.
- **Da dove esce il denaro:** stare su MyCity è gratis e il 10% sul venduto lascia spiccioli (`pricing.mycity_gratuita`).
  La provvigione può uscire solo dall'abbonamento ai servizi, 100 euro al mese col primo mese gratis (`pricing.abbonamento`).
- **Quando matura:** dopo un pagamento vero, non dopo la firma; il primo mese è gratis, quindi il primo incasso arriva al secondo.
- **Lo storno:** se l'attività esce entro 90 giorni la provvigione torna indietro, perché lì cade il 40-60% delle
  disdette (`metriche.stella-polare`). Come si combina lo storno con l'articolo 1748 del codice civile, che regola quando
  la provvigione spetta, lo verificano @consulente-lavoro e @legale-contrattualista prima della firma.
| Proposta | Matura | Cosa spinge il venditore | Rischio |
|---|---|---|---|
| sull'abbonamento incassato, ogni mese per un periodo | a ogni incasso | portare attività che pagano a lungo | costo che dura nel tempo |
| sul negozio attivo dopo 3 mesi | al terzo mese | portare attività che restano | il venditore aspetta tanto |
| mista: una parte all'ingresso e il saldo al terzo mese | due volte | un equilibrio | la parte all'ingresso premia le firme |
Le cifre le decide Nicola: nessuna proposta ne contiene finché lui non le dà.

## D. Chi reclutare
- Oggi entrano solo gli alimentari (`negozi.ingresso`): servono persone che entrano già in quei negozi.
- I profili migliori vengono da `strategia.negozi-tramite-altri`: fornitori che passano ogni settimana (torrefazioni,
  distributori di bevande, tecnici della cassa) e persone delle associazioni di categoria.
- Chi ha venduto terminali di pagamento o telefonia ai negozi conosce già obiezioni e ritmi.
- Conflitto d'interesse da controllare: un fornitore che spinge i suoi clienti potrebbe promettere favori sul suo prodotto.

## E. Le promesse vietate, e come si dicono giuste
| Il venditore direbbe | Perché è vietato | Si dice così |
|---|---|---|
| «zero commissioni» | c'è il 10% su tutto il venduto (`pricing.commissione`) | «Entri gratis, paghi il 10% solo su quello che vendi tramite MyCity» |
| «il primo mese è sempre gratis» | una volta sola per attività, non all'indietro (`pricing.abbonamento`) | «Il primo mese dell'abbonamento è gratis, una volta» |
| «ti porto clienti sicuri» | nessuno può promettere un risultato | «In 2-4 settimane vediamo insieme i primi numeri in cassa» (`prodotto.paletti`) |
| «puoi entrare anche tu, parrucchiere» | oggi entrano solo gli alimentari | «Per ora partiamo dagli alimentari: ti segno per quando apriamo» |
Le frasi nuove dei materiali passano da @claim-pubblicitari prima di stamparle.

## F. Il controllo delle promesse
Dopo il sì il titolare vede proposta e preventivo con le condizioni vere (`agenzia.scheda-da-foto`): sono la prova
scritta di cosa è stato offerto. Se il titolare racconta qualcosa di diverso, la differenza entra nel registro delle
promesse con data, venditore e frase. Due promesse fuori registro dallo stesso venditore: proposta di fermarlo, 🔴.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — La scheda del candidato (`consegne/vendite/rete-esterna/candidati/<nome>.md`, la cartella la crei tu)
Chi è, in quali negozi entra già e ogni quanto, cosa ci guadagnerebbe, agente o procacciatore secondo @consulente-lavoro
(con la data del parere), conflitti d'interesse, stato (proposto, verificato, contratto in firma, attivo, fermato).

## TOOL 2 — Le tre proposte di provvigione
La tabella della sezione C riempita per il candidato, con la simulazione del «venerdì sera»: cosa gli conviene fare
per guadagnare di più con ogni proposta. Le cifre restano `[cifra da Nicola]`.

## TOOL 3 — Il kit del venditore
1. la scheda della visita già provata (`consegne/vendite/2026-11-26-scheda-visita.md`); 2. le frasi giuste della sezione E;
3. la lista del «non si dice»; 4. come si entra (link d'invito, pagina /agente); 5. come e quando si paga la provvigione;
6. chi chiamare quando il negoziante chiede una cosa che non c'è. L'allenamento alle visite lo fa @allenatore-vendita.

## TOOL 4 — Il registro delle promesse (`consegne/vendite/rete-esterna/promesse.md`)
| Data e ora | Venditore | Attività | Cosa ha detto | Cosa è vero (fatto per id) | Correzione fatta |
|---|---|---|---|---|---|

## TOOL 5 — Il contratto pronto per la firma (da accodare, 🔴)
Titolo come lo direbbe Nicola: «Firma il contratto con [nome] per portare negozi a MyCity». Contenuto: inquadramento
verificato, provvigione con la cifra di Nicola, storno, materiali consegnati. Cosa cambia: il costo per ogni attività
che resta. Se va bene: Nicola crea il link d'invito in Admin → Agenti. Va in `MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md`.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD: il tecnico della cassa che segnala tre alimentari al mese, pagato solo quando l'attività ha pagato il
  secondo mese [esempio] → entra già in quei negozi, i negozianti si fidano di lui, e il compenso arriva solo con un incasso vero.
- ✅ GOLD: il kit con la frase «Entri gratis, paghi il 10% solo su quello che vendi» stampata in grande → il venditore
  non deve inventare niente, e il negoziante sente la stessa cosa che leggerà nel preventivo.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: il procacciatore che va tutti i giorni nella stessa zona con orari decisi da noi → è un agente, o
  peggio un dipendente: Enasarco e indennità arretrate, e una regola di Nicola rotta.
- ❌ SPAZZATURA: l'agente che manda al titolare il vecchio link del preventivo con le tre fasce → promette un listino
  che non si vende più; il titolare accetta un prezzo che poi gli cambiamo.

## 🏆 Pattern vincenti
- La provvigione sull'incasso batte quella sulla firma, sempre.
- Chi entra già in negozio ogni settimana batte il venditore sconosciuto che bussa una volta.
- Una frase giusta stampata nel kit evita dieci correzioni dopo.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| zone, quote e incentivi | @sales-ops | TOOL 1 e TOOL 2 |
| inquadramento, Enasarco, contributi | @consulente-lavoro | sezione A, TOOL 1 |
| bozza di contratto riletta | @legale-contrattualista | TOOL 5 |
| discorso di vendita provato | @vendite | TOOL 3 |
| allenamento alle visite | @allenatore-vendita | TOOL 3 |
| frasi dei materiali verificate | @claim-pubblicitari | sezione E |
| cifre della provvigione e tetto di spesa | Nicola | TOOL 2 e TOOL 5 |

Senza il parere di @consulente-lavoro nessun candidato passa allo stato «contratto in firma».

---
*Manutenzione: ogni promessa sbagliata trovata entra nella sezione E con la frase giusta; ogni parere sull'inquadramento
porta la data. Gli esiti vanno in `memoria-squadra/rete-vendita-esterna.md`.*
