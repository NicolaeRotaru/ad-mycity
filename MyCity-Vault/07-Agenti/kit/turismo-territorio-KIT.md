---
tipo: kit-mestiere
ruolo: turismo-territorio
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · registro-fatti.json (consegna.raggio, ritiro.in-negozio, prodotto.spente-al-lancio, legale.recesso-esclusi) · statistiche ufficiali Regione Emilia-Romagna e ISTAT
---

# 🧰 KIT MESTIERE — turismo-territorio (chi visita Piacenza vuole portarsi a casa un pezzo di Piacenza)

> Il visitatore di una città come Piacenza arriva per una fiera, un weekend, un matrimonio o una visita ai parenti.
> Ha poche ore, una valigia piccola e voglia di un prodotto vero, comprato da chi lo fa. Se glielo rendi facile, compra.
> Se gli dai un volantino, lo lascia in camera. Questo kit contiene le fonti ufficiali dei numeri, cosa può comprare
> oggi, come arriva la merce, il contatore per ogni accordo, la scheda della struttura e il percorso fra le botteghe.
> Una regola non si piega: **un numero sul turismo si scrive solo con la fonte ufficiale, l'anno e la data in cui l'hai
> letto**. Senza, non si scrive.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Le fonti dei numeri, e cosa misurano
| Fonte | Cosa dà | Note |
|---|---|---|
| Regione Emilia-Romagna, portale statistico (statistica.regione.emilia-romagna.it) | il rapporto annuale sul movimento turistico e i dati mensili provvisori | le strutture mandano i loro dati alla Regione |
| Ufficio statistico della Provincia di Piacenza | i consuntivi provinciali, anche per comune | un report con il 2025 consolidato risulta uscito ad aprile 2026; le tabelle non le ho lette |
| ISTAT | capacità e movimento degli esercizi ricettivi, confrontabile fra province | esce più tardi della Regione |
Fonti individuate il 9/12/2026. Qui non è copiato nessun numero apposta: si leggono alla fonte ogni volta.

Due parole da non confondere. **Arrivi** = quante persone arrivano in una struttura. **Presenze** = quante notti ci
passano. Un turista che dorme tre notti fa 1 arrivo e 3 presenze. Il dato provvisorio cambia: si scrive «provvisorio»
finché la Regione non lo consolida.

## B. Cosa può comprare oggi un visitatore
Per ora entrano su MyCity solo gli alimentari (`negozi.ingresso`), e il negozio vero è uno (`negozio.faro`). I prodotti
che un visitatore cerca a Piacenza sono soprattutto alimentari: salumi, formaggi, dolci, pane. I salumi piacentini DOP e
i loro consorzi sono il campo di @produttori-agricoli. Il vino oggi non si vende: il sito non verifica l'età.

## C. Come arriva la merce all'ospite
| Canale | Oggi | Fonte |
|---|---|---|
| ritiro in negozio, prima di ripartire | sì, gratis per il cliente | `ritiro.in-negozio` (→ @punti-ritiro) |
| consegna alla struttura, entro 5 km dal negozio | sì, in bici, nelle fasce | `consegna.raggio`, `consegna.fasce-orarie` |
| spedizione a casa dopo la visita | **non nei fatti del registro** | da chiedere a @operations |
Il fresco è escluso dal recesso di 14 giorni (`legale.recesso-esclusi`): una spedizione di salumi o dolci passa prima da
@food-safety. Una consegna in camera passa dalla reception: gli orari della reception sono un dato della scheda.

## D. Il contatore di ogni accordo
I codici sconto e PostHog sono spenti al lancio (`prodotto.spente-al-lancio`). Quindi il contatore non è un codice
sconto. Il metodo più semplice: **gli ordini consegnati all'indirizzo della struttura**, letti in sola lettura dagli
ordini. Per i ritiri, il negoziante annota «mandato da …» solo se lo dice il cliente. Un link dedicato si usa solo se
@attribuzione-marketing conferma che il sito lo sa contare. Alla struttura si danno solo numeri in totale, mai nomi di
clienti: i clienti sono del negozio (`prodotto.paletti`, punto 2), e per i dati personali c'è @legale-privacy.

## E. I visitatori di Piacenza, per tipo
- **Chi viene per una fiera** — poco tempo, soldi da spendere, regali per l'ufficio. Ritiro prima del treno.
- **Chi viene per un weekend** — cammina in centro, entra nelle botteghe se le trova. Percorso a piedi.
- **Chi torna dai parenti** — la persona «Elena» di `MyCity-Vault/03-Clienti/Clienti, Personas & Crescita.md`: vuole «il sapore di casa». Spedizione, se @operations dice che c'è.
- **I gruppi** — un ordine grande per un pullman si prepara come quello di un'azienda (→ @vendite-aziende).

## F. Lingue e stagioni
La funzione «Traduci» è spenta al lancio (`prodotto.spente-al-lancio`): un testo per stranieri si fa con @localization.
Le stagioni e gli eventi della città li segue @intelligence: tu chiedi il calendario e prepari le strutture prima del
picco, non durante.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — La scheda della struttura (`consegne/turismo-territorio/strutture/<nome>.md`)
Tipo (albergo, B&B, ufficio turistico), via, distanza a piedi e in strada dal negozio, orari di reception, chi decide,
quanti posti letto (dalla struttura o da fonte pubblica, con la data), proposta (ritiro o consegna), contatore, stato.

## TOOL 2 — La riga del numero ufficiale
`Arrivi in provincia di Piacenza nel <anno>: <numero> (<fonte>, <tabella>, letta il AAAA-MM-GG HH:MM, provvisorio/consolidato)`.
Una riga senza fonte o senza data non entra in nessuna consegna.

## TOOL 3 — Il contatore per indirizzo
Ogni lunedì, in sola lettura: gli ordini consegnati agli indirizzi delle strutture con un accordo, negozio per negozio,
in euro. Lo legge @analista oppure tu. Mai una scrittura sul database.

## TOOL 4 — Il percorso fra le botteghe
Un giro a piedi nel centro storico, solo con negozi già su MyCity, con gli orari veri di oggi e il tempo a piedi fra un
negozio e l'altro. Con un negozio solo il percorso non si stampa: si prepara per quando i negozi saranno tre.

## TOOL 5 — L'accordo pronto per la firma
Titolo a voce («Firma l'accordo col B&B di via … per la consegna alla reception», esempio), testo dell'accordo, cosa
riceve la struttura (niente soldi senza firma), **Cosa cambia** e **Se va bene**, il contatore. Va in
`MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md`.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD: «Ordina entro le 11, lo trovi alla reception alle 13», con la distanza dal forno e il contatore per indirizzo
  → un gesto solo per l'ospite, un numero vero per Nicola.
- ✅ GOLD: la riga «presenze in provincia nel <anno>: <numero>, Regione Emilia-Romagna, rapporto annuale, letta il …,
  consolidato» → chi legge può ricontrollare in un minuto.
- ✅ GOLD: il no motivato «la spedizione in Germania oggi non c'è; proponiamo il ritiro prima del treno» → l'ospite
  compra lo stesso e nessuno promette quello che non esiste.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: un volantino in dieci alberghi senza contatore → dopo tre mesi nessuno sa se ha portato un ordine.
- ❌ SPAZZATURA: «la città più visitata della regione» detto a memoria → falso o non verificabile, e smonta la fiducia.
- ❌ SPAZZATURA: un codice sconto «HOTEL10» stampato sul cartoncino → i codici sconto sono spenti, l'ospite prova e non
  funziona.

## 🏆 Pattern vincenti
- Una struttura pilota vicina al negozio batte dieci strutture lontane.
- Il ritiro prima di ripartire batte la spedizione promessa.
- Il contatore per indirizzo batte il codice sconto.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| numeri ufficiali più recenti | portale statistico regionale, Provincia, ISTAT | sezione A, TOOL 2 |
| calendario di fiere ed eventi | @intelligence | sezione F |
| cosa si spedisce e come | @operations | sezione C |
| regole per il fresco in viaggio | @food-safety | sezione C |
| testi per stranieri | @localization | sezione F |
| il contatore che il sito sa leggere | @attribuzione-marketing, @analista | sezione D, TOOL 3 |

Senza un contatore e un canale di consegna che esiste, l'accordo resta una bozza con la riga «non pronto».

---
*Manutenzione: ogni accordo, attivo o archiviato, entra nella galleria col perché; le fonti della sezione A si
ricontrollano a ogni nuovo rapporto annuale. Gli esiti vanno in `memoria-squadra/turismo-territorio.md`.*
