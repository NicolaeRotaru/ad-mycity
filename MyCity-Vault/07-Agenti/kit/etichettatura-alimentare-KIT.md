---
tipo: kit-mestiere
ruolo: etichettatura-alimentare
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · food-safety · ai-copywriter · qualita-catalogo · onboarding-negozi
---

# 🧰 KIT MESTIERE — etichettatura-alimentare (in casa, il cliente legge quello che leggerebbe al banco)

> In bottega il cliente può chiedere «c'è latte?». Online non può: la scheda deve rispondere prima che lui lo chieda.
> Questo kit contiene cosa va mostrato prima dell'acquisto a distanza, i 14 allergeni, le differenze fra preimballato,
> sfuso e preparato in bottega, i nomi che la legge regola, quanto vale ogni fonte dei dati e la scheda alimentare tipo.
> Una regola non si piega: **nessuna scheda alimentare si mostra senza allergeni, e nessun allergene si dà per
> confermato se non l'ha confermato il negoziante.**
>
> Fonti lette il 9/12/2026: pagina della Commissione europea sulla vendita a distanza degli alimenti, materiali delle
> Camere di commercio, testo del Regolamento UE 1169/2011. Le norme italiane citate vanno rilette su Normattiva prima di
> finire in un documento esterno.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. La vendita a distanza (Regolamento UE 1169/2011, art. 14)
| Tipo di prodotto | Prima dell'acquisto online | Alla consegna |
|---|---|---|
| **preimballato** (confezionato dal produttore) | tutte le indicazioni obbligatorie tranne la data di scadenza, gratis, sul sito o con un mezzo chiaro | tutte, data compresa |
| **non preimballato** (sfuso al banco) | le indicazioni dell'art. 44: allergeni sempre, più quelle nazionali | le stesse |
| **imballato su richiesta** o **preimballato per la vendita diretta** (incartato in bottega) | come il non preimballato (art. 44) | le stesse |

La torta incartata dal pasticcere la mattina è «preimballata per la vendita diretta»: segue le regole dello sfuso, non
quelle dell'etichetta industriale.

## B. Le indicazioni obbligatorie (art. 9)
Denominazione · elenco degli ingredienti · allergeni · quantità di certi ingredienti quando il nome li richiama (per
esempio «alle noci») · quantità netta · data di scadenza o termine minimo di conservazione · conservazione e uso
particolari · nome e indirizzo dell'operatore responsabile (art. 8) · origine dove prevista · istruzioni se servono ·
grado alcolico sopra l'1,2% · dichiarazione nutrizionale.
**Esenzione utile:** la dichiarazione nutrizionale non serve per gli alimenti, anche artigianali, forniti direttamente
dal produttore in piccole quantità al consumatore finale o a negozi locali (Allegato V, punto 19). Copre molte botteghe:
controlla caso per caso.

## C. I 14 allergeni (Allegato II) e come si mostrano
Cereali con glutine · crostacei · uova · pesce · arachidi · soia · latte · frutta a guscio · sedano · senape · sesamo ·
anidride solforosa e solfiti sopra 10 mg per kg o per litro · lupini · molluschi.
- Nell'elenco degli ingredienti si evidenziano (art. 21): grassetto, maiuscolo o colore.
- Senza elenco degli ingredienti si scrive «Contiene: …».
- «Può contenere tracce di …» è un'informazione volontaria e non deve ingannare (art. 36): solo se il rischio è reale.

## D. Lo sfuso e la bottega, in Italia
- Il D.Lgs. 231/2017 (art. 19) fissa per i non preimballati un cartello con denominazione, ingredienti, allergeni, modo
  di conservazione per i deperibili e altre voci per casi particolari, come la pasta fresca o il prodotto decongelato.
  Il testo esatto va riletto su Normattiva prima di usarlo.
- Online quel cartello diventa la scheda: le stesse voci, prima del tasto d'ordine.
- Il «cartello degli allergeni» da stampare in bottega non è nella prima ondata (`negozi.prima-ondata`): oggi conta la scheda.

## E. Nomi e diciture regolate
- **Panettone, pandoro, colomba**: il decreto ministeriale del 22 luglio 2005 fissa cosa serve per usare il nome.
- **Senza glutine**: al massimo 20 mg per kg (Regolamento UE 828/2014).
- **Pane fresco** e **pasta fresca** hanno definizioni nazionali (regole su panifici e paste alimentari): da rileggere prima di scriverle.
- **Scadenza**: «da consumarsi entro» per i molto deperibili, «da consumarsi preferibilmente entro» per gli altri (art. 24).

## F. Quanto vale ogni fonte
| Fonte | Affidabilità | Uso |
|---|---|---|
| negoziante, con data | alta, è la fonte di verità | allergeni e prezzo (`negozi.prima-ondata`) |
| foto leggibile dell'etichetta vera | alta per i preimballati | ingredienti, peso, produttore |
| ricetta della bottega | alta per il preparato in bottega | ingredienti e allergeni, da far confermare |
| Open Food Facts dal codice a barre | media: la scrivono volontari | punto di partenza, mai conferma |
| scheda scritta dall'AD da una foto | bassa per gli allergeni | testo da verificare riga per riga |

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — La scheda alimentare tipo
Denominazione · tipo (preimballato / sfuso / preparato in bottega) · ingredienti con allergeni evidenziati · «Contiene»
· «Può contenere» solo se reale · peso o «venduto a peso» · conservazione · chi l'ha fatto · origine se prevista · fonte
di ogni riga · «allergeni confermati dal negozio il …». Le schede controllate vivono in `consegne/etichette-alimentari/`
(da creare al primo uso), una sottocartella per negozio.

## TOOL 2 — L'elenco di controllo prima di mostrare una scheda
1. Il tipo di prodotto è scritto. 2. Ci sono gli ingredienti, o il motivo per cui non servono. 3. I 14 allergeni sono
stati controllati uno per uno. 4. Sono evidenziati. 5. La conferma del negoziante ha una data. 6. Il nome non è regolato,
o i requisiti ci sono. 7. Peso e conservazione ci sono. 8. La descrizione non contraddice l'etichetta. 9. La riga del
recesso c'è: la decide @tutela-consumatori (`legale.recesso-esclusi`). 10. Nessun testo finto.

## TOOL 3 — La richiesta di conferma al negoziante
La versione corretta arriva al negozio come anteprima da approvare sul sito, dopo un avviso via app ed email
(`prodotto.paletti`). Testo breve: «Abbiamo preparato la scheda di [prodotto]. Controlla gli ingredienti e gli
allergeni: se è tutto giusto, approva.» Mandarla è un'azione da accodare.

## TOOL 4 — Il controllo a campione settimanale
Lettura in sola lettura del catalogo: schede alimentari senza allergeni, schede con allergeni non confermati, schede
nuove della settimana. Il nome della tabella e dei campi lo dà @tech. L'esito, con numeri e data, va nel quaderno.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD (esempio): la scheda di una crostata preparata in bottega con «farina di **frumento**, **burro**, **uova**,
  zucchero, confettura di albicocche · Può contenere **frutta a guscio** (si lavora nello stesso banco) · confermato
  dal negozio il …» → la traccia è spiegata, quindi è credibile.
- ✅ GOLD: un vasetto di sugo preimballato con la foto del retro, ingredienti trascritti e «da consumarsi
  preferibilmente entro: vedi confezione» → tutto prima dell'acquisto, la data alla consegna come vuole l'art. 14.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: gli allergeni presi da Open Food Facts per un prodotto che il produttore ha cambiato da poco → la
  banca dati è vecchia, la scheda sbaglia, e nessuno l'ha chiesto al negoziante.
- ❌ SPAZZATURA: «Senza glutine» su un biscotto fatto nello stesso forno del pane, senza analisi → nome regolato usato
  senza requisiti, con un rischio vero per chi è celiaco.
- ❌ SPAZZATURA: pane sfuso con la scheda vuota «perché è sfuso» → lo sfuso ha comunque allergeni e ingredienti.

## 🏆 Pattern vincenti
- La foto dell'etichetta vera prima di ogni parola scritta.
- La conferma del negoziante con la data, in fondo a ogni scheda.
- Le tracce si spiegano o non si scrivono.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| foto delle etichette e ricette della bottega | negozi, tramite @onboarding-negozi | TOOL 1, fonti |
| schede alimentari col campo allergeni | @tech, sola lettura | TOOL 4 |
| descrizioni in quantità | @ai-copywriter | TOOL 2, punto 8 |
| controllo generale del catalogo | @qualita-catalogo | TOOL 2 |
| prodotti agricoli venduti dal produttore | @produttori-agricoli | sezione B, esenzioni |

Senza la conferma del negoziante la scheda resta «da confermare» e non si propone per la vetrina.

---
*Manutenzione: ogni errore trovato entra nell'elenco di controllo del TOOL 2; ogni nome regolato nuovo entra nella
sezione E con la norma e la data di lettura. Gli esiti vanno in `memoria-squadra/etichettatura-alimentare.md`.*
