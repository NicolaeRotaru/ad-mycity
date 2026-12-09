---
tipo: kit-mestiere
ruolo: finops-costi-tech
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · cervello/conto-token.mjs · cervello/MANUALE-AD.md · consegne/audit/2026-11-12-conto-token-palestra.md
---

# 🧰 KIT MESTIERE — finops-costi-tech (ogni euro di cloud sa dire cosa ha prodotto)

> La spesa tecnologica di un'azienda piccola non esplode in un giorno: cresce di qualche euro al mese, in voci che
> nessuno guarda più. Questo kit contiene il conto fisso dichiarato e le sue domande aperte, le tre famiglie di voce, il
> ciclo FinOps applicato a MyCity, le regole di spesa di Vercel e Supabase, il conto dei token e gli sprechi tipici. Una
> regola non si piega: **sul sito che vende l'allarme avvisa, non spegne**. Un ordine perso perché il sito era in pausa
> costa più di qualunque bolletta.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Il conto fisso dichiarato, e le sue domande aperte (`finanza.costi_infrastruttura`)
| Voce | Al mese | Stato |
|---|---|---|
| Claude, piano dell'AI | 200 euro | cifra di Nicola |
| Vercel, piano Pro | 30 euro | da confermare se copre sia il marketplace sia il Pannello |
| Supabase, piano Pro | 50 euro | due progetti: database del sito e memoria della macchina (`infrastruttura.supabase`) |
| server privato (VPS) | 20 euro | **in contrasto**: il server dell'AD è spento per sempre (`ad.uso-e-crediti`) |
| dominio | circa 2 euro | dominio vivo (`marketplace.hosting`) |
| **totale** | **circa 302 euro** | solo le cifre di Nicola sono confermate |

Fuori dal conto fisso, nello stesso fatto: email automatiche gratis fino a 3.000 al mese, SMS a consumo (0 oggi),
casella Google circa 7-8 euro al mese se attivata, app store solo quando servirà. Da `finanza.soglia-costi-extra`:
alcuni costi amministrativi restano fuori dai conti finché l'utile non arriva a circa 5.000 euro al mese. n8n e vast.ai
non hanno una cifra nel registro: si leggono dalla fattura e si propone a Nicola di registrarle.

## B. Le tre famiglie di voce
| Famiglia | Esempi | Cosa la fa salire | Come si governa |
|---|---|---|---|
| canone | piano Max, Supabase Pro, base di Vercel Pro | un cambio di piano | si rivede una volta l'anno |
| consumo | uso di Vercel oltre il credito del piano, calcolo e traffico di Supabase, ore su vast.ai, email oltre la soglia | il lavoro fatto, gli errori, le cose lasciate accese | budget e allarmi |
| quota | token del piano Max | lavori lunghi, contesto riletto, lavori rifatti | preventivo prima di lanciare |

## C. Il ciclo FinOps, applicato a MyCity
1. **Informare** — il conto del mese voce per voce, ogni voce col suo responsabile e con cosa produce (es. «Supabase: database del sito e memoria della macchina; responsabile @platform-infra»).
2. **Ottimizzare** — togliere le voci morte, ridurre quelle sovradimensionate, spegnere quello che resta acceso senza motivo.
3. **Operare** — budget per voce, allarmi, l'abitudine del conto ogni primo del mese.
Si passa alla fase dopo solo quando la prima è fatta: ottimizzare quello che non si vede porta a tagliare a caso.

## D. Le regole dei servizi (documentazione letta il 9/12/2026)
**Vercel, gestione della spesa:** il budget riguarda l'uso a consumo oltre il credito mensile del piano Pro, per tutti
i progetti del team. Le azioni possibili sono email, chiamata a un indirizzo web (webhook) e pausa della produzione di
tutti i progetti. Le pagine ufficiali non sono d'accordo su quale sia l'impostazione di partenza della pausa: si
controlla nelle impostazioni del team. Si può dare un budget anche a un progetto solo. Alzare il budget dopo una pausa
non riaccende da solo i progetti. Per toccare queste impostazioni serve il ruolo di proprietario o di fatturazione.
Il marketplace e il Pannello stanno nello stesso team (`marketplace.hosting`): una pausa del team li spegne tutti e due.
**Supabase:** sul piano Pro il tetto di spesa è acceso di partenza e copre spazio, traffico, funzioni e utenti. Non
copre le ore di calcolo: ogni progetto in più ne consuma, anche col tetto acceso. Il piano include un credito di
calcolo per un'istanza piccola (cifra sulla pagina prezzi, da rileggere prima di citarla). Il piano Pro dà anche le
copie giornaliere degli ultimi 7 giorni e non mette in pausa i progetti poco usati (`infrastruttura.supabase`).

## E. I token: la quota che Nicola guarda
- Si resta sul piano Max e non si paga mai un'API di IA (`ad.uso-e-crediti`).
- Le regole del consumo, sempre da `ad.uso-e-crediti`: prima il programma, poi l'IA; tutti i negozi in un giro solo;
  modello grande dove serve ragionare, piccolo per scrivere testi in quantità; si rifà un lavoro solo se qualcosa è
  cambiato; ogni negozio ha un tetto di consumo al mese, letto nel Pannello.
- Dal manuale dell'AD: il preventivo prima di lanciare (circa 80-150 mila token per un agente che prova, 50-100 mila per
  un verificatore; oltre 12 subagenti o 2 milioni di token si chiede prima); sopra i 100 dollari di lavoro si chiede a
  Nicola la percentuale del limite che vede nell'app.
- La lezione della palestra (12/11): circa 40 milioni di token in 4 giorni e il limite settimanale toccato; il
  ricontrollo di un confronto è costato 3,2 milioni e ha trovato 0 errori.
- Quello che costa davvero: circa tre quarti dell'entrata di un agente è il contesto fisso riletto a ogni turno. Tagliare
  le risposte sposta l'1% del conto; tagliare letture e turni sposta il resto.
- Il conto della sera gira senza IA, a zero crediti (`soldi.conto-della-sera`): è il modello da copiare per ogni
  controllo che si ripete.

## F. Gli sprechi tipici
- abbonamenti software provati una volta e mai disdetti
- progetti di prova lasciati accesi su Vercel o Supabase, che consumano calcolo
- schede noleggiate su vast.ai lasciate accese dopo il lavoro; anche ferme possono pagare lo spazio (da verificare sul conto vast.ai)
- lavori dell'AI rifatti senza che niente fosse cambiato
- controlli ripetuti con l'IA che potrebbero essere un programma
- voci doppie: lo stesso servizio pagato su due carte o in due piani

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — Il conto del mese (`consegne/finanza/spesa-tech/AAAA-MM.md`, la sottocartella la crei tu)
| Voce | Famiglia | Fonte (fattura o lettura, con data) | Importo | Mese prima | Responsabile | Cosa produce | Nota |
|---|---|---|---|---|---|---|---|
In testa: data e ora, totale, scarto rispetto al budget, le tre righe più importanti in parole semplici.

## TOOL 2 — Il conto dei token
`node cervello/conto-token.mjs --workflow <id>` per un'ondata di agenti, `--sessione <file.jsonl>` per la sessione
dell'AD, `--dir <cartella>` per una cartella di transcript. Il comando stampa due contatori, con e senza le letture
dalla cache, e la quota stimata del contesto fisso. Nessuno dei due è «il costo»: si riportano tutti e due, con la
frase «la quota del contesto fisso è un tetto, sbaglia per eccesso».

## TOOL 3 — La caccia agli abbonamenti dimenticati
1. Si chiede a Nicola l'estratto della carta degli ultimi tre mesi. 2. Ogni addebito ricorrente diventa una riga:
fornitore, importo, data. 3. Per ognuno: chi lo usa, ultimo uso, cosa si rompe se sparisce (con @platform-infra).
4. Quelli senza uso da 60 giorni diventano proposte di disdetta, una per card.

## TOOL 4 — L'allarme senza IA (proposta da costruire)
Soglie per voce lette una volta al giorno da un programma, come il conto della sera; un avviso nel Pannello quando una
voce supera la soglia. Sul progetto del marketplace solo l'avviso, mai la pausa. Lo costruisce @builder-automazioni,
è una modifica alla macchina: vale con la firma di Nicola.

## TOOL 5 — La disdetta pronta per la firma
Titolo come lo direbbe Nicola: «Disdici l'abbonamento a [servizio], non lo usa più nessuno». Cosa cambia: euro
risparmiati al mese e cosa smette di funzionare (niente, confermato da @platform-infra). Se va bene: chi la fa e dove si
archivia la ricevuta. Va in `MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md`.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD: «Server privato: 20 euro nel conto fisso, server spento per sempre. Controllata la fattura: l'addebito
  corre ancora [esempio]. Proposta: disdetta, 240 euro l'anno, niente da spegnere.» → due fatti incrociati, una fattura
  come prova, un risparmio con l'importo e il rischio scritti.
- ✅ GOLD: «Budget di Vercel con avviso via email all'80%; pausa automatica spenta sul team, perché spegnerebbe il sito»
  → governa la spesa senza mettere a rischio gli ordini.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: «Passiamo a un'API di IA a consumo: per i testi brevi costa pochi centesimi» → rompe una regola di
  Nicola, e trasforma una quota fissa in una bolletta che può salire senza tetto.
- ❌ SPAZZATURA: «Tagliamo il controllo del Pannello da ogni 5 minuti a ogni ora, risparmiamo chiamate» → toglie la
  guardia sui soldi sbagliati e sul negozio che non sa dell'ordine (`controllo.tre-livelli`) per pochi centesimi.

## 🏆 Pattern vincenti
- Un controllo ripetuto diventa un programma senza IA: costa zero per sempre.
- Una voce con responsabile e «cosa produce» non diventa mai un abbonamento dimenticato.
- L'avviso prima della soglia batte la pausa dopo.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| fatture del mese | Nicola, @contabilita | TOOL 1, colonna fonte |
| estratto della carta, tre mesi | Nicola | TOOL 3 |
| letture d'uso di Vercel e Supabase | pannelli dei servizi, in lettura | sezione D, TOOL 1 |
| cosa gira su ogni servizio | @platform-infra | TOOL 3 e TOOL 5 |
| ore su vast.ai e clip prodotte | @tecnico-video-ai | TOOL 1, voce vast.ai |
| budget mensile della tecnologia | @fp-and-a | TOOL 1, scarto |
| transcript degli agenti | cartelle di Claude Code | TOOL 2 |

Senza fatture il conto si consegna con le cifre di `finanza.costi_infrastruttura` marcate «stima».

---
*Manutenzione: ogni scarto spiegato entra nella sezione F se è uno spreco nuovo; ogni regola di servizio riletta porta
la data. Gli esiti vanno in `memoria-squadra/finops-costi-tech.md`.*
