---
tipo: kit-mestiere
ruolo: analisi-clienti
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-08 · nato con l'assunzione firmata da Nicola l'8/12 («aggiungi tutti i dipendenti utili») · il fatto `agenzia.rapporto-imprenditore` va ancora riletto sulle due versioni del 05/12
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · registro-fatti `agenzia.analisi-standard` · `agenzia.rapporto-imprenditore`
---

# 🧰 KIT MESTIERE — analisi-clienti (il titolare sa cosa fare lunedì mattina)

> Il titolare di un bar o di un'estetica non legge un rapporto di trenta pagine. Legge la prima, cerca il suo nome e
> quello del vicino, e si chiede «e quindi?». Questo kit contiene la forma dello standard di SDG, il conto dei
> concorrenti e delle domande per versione, le fonti che si possono usare e quelle no, il modo di passare dai numeri
> alle mosse, e la galleria dei rapporti buoni e cattivi. Una regola non si piega: **nel rapporto non entrano prezzi
> dei concorrenti, voti, testi di recensioni o nomi di persona** (parere legale del 26/11), e ogni numero ha fonte e data.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Quanto si fa per versione (`pricing.abbonamento`, firmato il 06/12/2026 alle 23:05)
| | Versione gratis | Abbonamento (100 € al mese) |
|---|---|---|
| Rapporti | 1 al mese | 1 a settimana |
| Concorrenti | 6 | 8 |
| Domande del titolare | 1 | 10 |

Le parti del rapporto per versione (`agenzia.rapporto-imprenditore`) sono ancora scritte sulle tre fasce di prima:
la proposta dell'AD, da confermare con Nicola, legge il Business sulla versione gratis e il Premium sull'abbonamento.
Finché Nicola non conferma, nel rapporto si scrive «proposta» accanto alle parti, e il contrasto si segnala.

## B. La forma dello standard di SDG (`agenzia.analisi-standard`, Nicola 28/11/2026)
1. **Sintesi** in cinque righe: dove sta l'attività oggi e le mosse.
2. **Numeri chiave** con la fonte accanto a ognuno.
3. **Il mercato**: la zona, chi ci passa, cosa cambia nei prossimi mesi (cantieri, eventi, stagioni).
4. **I concorrenti** coi punti forti e deboli, senza prezzi e senza voti.
5. **Forze, debolezze, opportunità, minacce**, una riga ciascuna, legata a un fatto.
6. **I clienti tipo**: chi entra, quando, perché.
7. **La presenza online**: scheda Google, sito, social, vetrina MyCity.
8. **Cosa fare, in ordine, con la settimana**.
9. **Le fonti**, con la data in cui sono state lette.

## C. Le fonti: cosa si può usare e come (parere legale del 26/11, bozza)
| Fonte | Si usa | Non si usa |
|---|---|---|
| Google Places | si salva solo il `place_id`; la scheda si mostra col riquadro ufficiale in diretta | copiare voti, recensioni, foto nel rapporto |
| TripAdvisor | spenta finché non arriva un sì scritto | tutto |
| DataForSEO | solo i temi delle recensioni («attesa», «parcheggio») | i testi e i voti |
| siti e social pubblici dei concorrenti | cosa offrono, orari, quanto spesso pubblicano | dati personali, foto di persone |
| ISTAT, Camera di Commercio, Comune di Piacenza | numeri della zona e del settore, con l'anno | numeri senza anno |

Quando una fonte non si può usare, il rapporto lo dice in una riga, non riempie il buco con una stima.

## D. Dai numeri alle mosse: la regola del «coi servizi che ha già»
Una mossa vale se il titolare la può fare **coi servizi della sua versione**, senza spendere altro. Esempi di
passaggio: il concorrente vicino pubblica storie ogni giorno e lui no → una storia al giorno, che la versione gratis
già comprende; la scheda Google ha gli orari vecchi → un aggiornamento della scheda, che è già nel conto; il quartiere
cerca «colazione senza glutine» e lui la fa ma non lo dice → una riga sul sito e un contenuto. Si consigliano da 1 a 3
mosse, non dieci: dieci mosse sono nessuna mossa.

## E. Le domande del titolare
Ogni domanda si scrive in una riga, con la data in cui l'ha fatta. Una domanda è una cosa a cui si risponde con dati:
«conviene aprire la domenica?», «quanto pesa il passaggio della stazione?». Non è una domanda il «come va?»: quello
è il lavoro di @account-servizi. Una domanda che chiede soldi veri (un affitto, un prestito, un assunto) si prepara
coi dati e si passa a @business-case-negozio per il conto in euro.

## F. Prima di consegnare: il controllo di sistema
1. Ogni numero ha fonte e data, e i numeri vecchi più di un anno lo dicono.
2. Nessun prezzo di concorrente, voto, testo di recensione o nome di persona.
3. I concorrenti sono veri, vicini o davvero in concorrenza sul web, e non più del limite della versione.
4. Le mosse sono da 1 a 3, ognuna legata a un servizio che l'attività ha già.
5. La parola è «la tua attività» (`sdg.lessico`), mai «il tuo negozio».
6. Il rapporto si legge in cinque minuti: se serve di più, la sintesi deve bastare da sola.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — La tabella dei concorrenti (`consegne/clienti/<attività>/analisi/concorrenti.md`)
Una riga per concorrente: nome, distanza o canale (vicino, web, social), cosa offre, orari, presenza online, punto
forte, punto debole, fonte e data. Si parte dai vicini a piedi (entro 500 metri), poi i più cercati sul web per lo
stesso servizio a Piacenza. La tabella si aggiorna, non si rifà: ogni rapporto dice cosa è cambiato dall'ultimo.

## TOOL 2 — Il rapporto del mese o della settimana (`consegne/clienti/<attività>/analisi/AAAA-MM-GG.md`)
Le nove parti della forma B, con in cima: versione, concorrenti usati su quanti ne spettano, domande risposte su
quante ne spettano, data dei dati. Lo standard nel codice del sito è `lib/agenzia/analisi-standard.ts` nel repository
del marketplace: se il rapporto scritto e il codice non coincidono, si segnala la differenza invece di sceglierne uno.

## TOOL 3 — Il riquadro del mestiere (@esperto-mestieri)
Prima di scrivere le mosse si chiede a @esperto-mestieri come lavora quel tipo di attività: orari morti, stagioni,
margini. Un'estetica e un forno hanno ore morte opposte, e una mossa giusta per uno è sbagliata per l'altro.

## TOOL 4 — La consegna pronta per la firma (da accodare)
Il rapporto al titolare lo porta @account-servizi, dentro la pagina del mese. Tu prepari: titolo come lo direbbe
Nicola («Manda al Caffè di Piacenza il rapporto di dicembre»), cosa cambia (il titolare riceve le 2 mosse del mese),
se va bene (fra due settimane si guarda se le ha fatte). In `AZIONI-IN-ATTESA.md`, col link al rapporto.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD: «I due bar a meno di 200 metri pubblicano storie ogni giorno; la tua attività una a settimana (profili
  pubblici, letti l'8/12). La mossa: una storia al giorno dalla colazione, già compresa nella tua versione» → un fatto
  con la fonte, il confronto che il titolare capisce da solo, una mossa che non costa niente in più.
- ✅ GOLD: una sintesi di cinque righe che finisce con «Lunedì: aggiorna l'orario di Natale sulla scheda Google;
  martedì: approva le tre storie» → il titolare sa cosa fare e in che giorno, senza leggere il resto.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: «Il concorrente X ha 4,6 stelle e vende il cappuccino a 1,60 €, tu sei a 4,2 e lo vendi a 1,80 €» →
  copia voti e prezzi che il parere legale vieta, e mette il titolare contro il vicino invece che davanti a una mossa.
- ❌ SPAZZATURA: dodici mosse in elenco, da «rifai il logo» a «apri un e-commerce» → nessuna è legata ai servizi che
  ha, metà costano soldi veri, e il titolare non ne fa nessuna perché non sa da quale partire.

## 🏆 Pattern vincenti
- Un confronto coi vicini veri vale più di una media del settore italiano.
- Ogni rapporto dice cosa è cambiato dall'ultimo: è così che il titolare vede che qualcuno lo segue.
- Le mosse con il giorno della settimana vengono fatte; quelle senza giorno no.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| il `place_id` della scheda Google dell'attività | scheda del cliente | forma B, presenza online |
| le domande del titolare, scritte | @account-servizi, dalla visita o dal messaggio | sezione E |
| l'elenco dei vicini a piedi | giro a piedi di SDG o mappa pubblica | TOOL 1 |
| i social e il sito dei concorrenti | profili pubblici | TOOL 1 |
| la conferma di Nicola sulle parti per versione | Nicola | sezione A |

Senza il `place_id` il rapporto esce lo stesso, con la riga «scheda Google non collegata» nella presenza online.

---
*Manutenzione: ogni mossa che il titolare ha fatto e che ha portato un risultato entra nella galleria col perché.
Ogni fonte nuova passa prima dal parere legale ed entra in C con la data. Gli esiti vanno in
`memoria-squadra/analisi-clienti.md`.*
