---
tipo: kit-mestiere
ruolo: acquisti-di-gruppo
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · procurement · broker-assicurativo · marketplace-payments · business-case-negozio
---

# 🧰 KIT MESTIERE — acquisti-di-gruppo (dieci botteghe trattano come un supermercato)

> Un piccolo negozio paga quasi tutto più caro di un supermercato: sacchetti, energia, POS, assicurazioni. Non perché
> tratti male, ma perché compra poco da solo. Questo kit contiene le cinque categorie con la base da raccogliere, le
> regole del POS e dell'energia, il confine sulle polizze, quando ha senso partire, i quattro strumenti e la galleria.
> Una regola non si piega: **nessun risparmio senza la base di oggi del negozio**. Un'offerta che nessuno ha
> confrontato con la bolletta vera è pubblicità, non un risparmio.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Le cinque categorie
| Categoria | La base da raccogliere | La leva del gruppo | Il rischio tipico | Chi altro |
|---|---|---|---|---|
| sacchetti e imballaggi | pezzi all'anno, prezzo unitario, fornitore | volume su un formato unico | formati diversi che non si sommano | — |
| energia | consumo annuo, potenza, prezzo, quota fissa, scadenza | prezzo unico per tutti gli aderenti | durata lunga, penale, prezzo che cambia dopo i primi mesi | — |
| POS e commissioni | canone, commissione per tipo di carta, costo del terminale, penale | scaglione di commissione più basso | canoni nascosti, contratto legato al conto | @marketplace-payments per i pagamenti online |
| assicurazioni | cosa è assicurato, premio annuo, scadenza | solo il fabbisogno, raccolto | consigliare una polizza senza abilitazione | @broker-assicurativo |
| materiali di consumo | rotoli della cassa, guanti, carta da forno, detersivi | ordine unico mensile | piccole cifre che non valgono la fatica | — |

L'imballaggio termico delle consegne è già a carico dei negozi (`logistica.consegne-e-kit`): è il bisogno comune più
vicino a MyCity e il primo da mappare. Il kit del negozio, QR e vetrofania, è invece un acquisto di MyCity (→ @procurement).

## B. Il POS: quello che conta (fonti consultate il 9/12/2026)
- **Il costo totale** = canone mensile × 12 + commissioni (per tipo di carta) + costi fissi per transazione + terminale + penale d'uscita. Si calcola sull'estratto di tre mesi del negozio, non sul volantino.
- **Credito d'imposta sulle commissioni** — articolo 22 del decreto legge 124/2019: un credito pari al 30% delle commissioni sui pagamenti elettronici, per chi ha avuto ricavi non superiori a 400.000 euro nell'anno prima. Fonti di settore del 2026 concordano che vale ancora; il testo vigente non l'ho riletto. Lo conferma il commercialista del negozio, non tu.
- **Collegamento fra POS e registratore telematico** — obbligatorio dal 1° gennaio 2026 (articolo 2, comma 3, del decreto legislativo 127/2015, come modificato dalla legge di bilancio 2025). Secondo fonti di settore la procedura «Gestione collegamenti» sul portale Fatture e corrispettivi dell'Agenzia delle Entrate è attiva dal 5 marzo 2026. Un cambio di POS fatto dal gruppo deve tenerne conto.
I pagamenti online del marketplace sono un'altra cosa (→ @marketplace-payments).

## C. L'energia: quello che conta
- La base è la bolletta: consumo annuo in kWh, potenza impegnata, prezzo dell'energia, quota fissa, data di scadenza.
- Il riferimento pubblico per confrontare le offerte è il Portale Offerte di ARERA, l'autorità di regolazione per energia, reti e ambiente.
- Le offerte cambiano ogni mese: ogni confronto porta la data. Il prezzo fisso dei primi mesi va letto insieme a quello che viene dopo.
- Si guarda la durata e la penale d'uscita prima del prezzo.

## D. Sacchetti e imballaggi: quello che conta
- Le borse di plastica per l'asporto sono regolate dal decreto legislativo 152/2006 (articoli 226-bis e 226-ter): tipo di materiale e obbligo di farle pagare a parte. Il testo vigente non l'ho riletto: prima di un ordine di gruppo lo si verifica.
- Il formato unico fa il volume: tre misure al massimo per tutto il gruppo.
- Si guarda dove si stoccano: 2.400 sacchetti consegnati in un negozio solo sono un problema di spazio.

## E. Assicurazioni: solo preparazione
L'intermediazione assicurativa è riservata a chi è iscritto al registro unico degli intermediari tenuto dall'IVASS
(decreto legislativo 209/2005, articolo 109). Tu raccogli il fabbisogno di ogni negozio (cosa vuole assicurare, quanto
paga oggi, quando scade) e lo passi a @broker-assicurativo. Non confronti polizze, non consigli coperture, non
raccogli adesioni.

## F. Quando partire
- `CONTESTO_BUSINESS.md` mette i gruppi d'acquisto nella fase 2, «a massa critica raggiunta».
- Oggi: un negozio reale (`negozio.faro`); i tre negozi di prova non risultano nei dati (`pilot.worker-negozi`); entrano solo gli alimentari (`negozi.ingresso`).
- Proposta di questo kit, non una regola firmata: **si chiede un'offerta quando almeno cinque negozi confermati hanno la stessa base documentata** nella stessa categoria. Prima, si raccolgono le basi.
- Lo sforzo pesante va solo sui negozi confermati nel registro della realtà (cancello di allocazione del `CLAUDE.md`).

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — La scheda base del negozio (`consegne/acquisti-di-gruppo/<categoria>/basi.md`)
Una riga per negozio: categoria · quantità all'anno · prezzo o canone di oggi · fornitore · scadenza del contratto ·
penale d'uscita · fonte («fattura del …», «estratto POS di settembre, ottobre, novembre») · consenso del negoziante
(data). I documenti non si copiano nel deposito: restano al negozio, qui vanno solo i numeri.

## TOOL 2 — La richiesta d'offerta di gruppo (da accodare)
Cosa si compra (formato, quantità totale, consegna) · quanti negozi e dove (Piacenza, raggio di qualche chilometro) ·
durata richiesta, preferibilmente senza vincolo · prezzo per scaglione di aderenti · condizioni di pagamento · data
entro cui rispondere. Titolo per la coda come lo direbbe Nicola («Chiedi a tre fornitori un prezzo per i sacchetti
termici dei negozi»). Va in `MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md`: è un contatto esterno a nome di MyCity.

## TOOL 3 — La tabella del confronto per negozio
**Risparmio annuo = costo di oggi su 12 mesi − costo dell'offerta su 12 mesi − costi una tantum − penale d'uscita dal
contratto attuale.** Una colonna per negozio, una riga per voce. Il negozio con il risparmio più basso si guarda per
primo: se è negativo, quel negozio non entra, e glielo si dice.

## TOOL 4 — L'adesione pronta per la firma (da accodare)
Ogni negozio firma il suo contratto col fornitore: MyCity non firma per loro. La scheda d'adesione dice il risparmio
annuo calcolato, la durata, la penale, chi chiamare se qualcosa va storto, e se MyCity riceve qualcosa dal fornitore.
Titolo: «Proponi al forno l'offerta di gruppo per i sacchetti». Cosa cambia: il negozio paga meno da quel mese. Se va
bene: dopo tre mesi si verifica il risparmio sulla fattura vera.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD (esempio): il confronto del POS di un forno fatto sull'estratto di tre mesi, con una riga «credito d'imposta
  da confermare col commercialista» e la penale del contratto attuale messa in conto → il fornaio vede un numero solo,
  vero, e sa cosa resta da verificare.
- ✅ GOLD (esempio): la tabella dei sacchetti termici dove il negozio più piccolo risulta in perdita per i costi di
  consegna, e viene lasciato fuori con una riga di spiegazione → il gruppo resta credibile perché nessuno ci rimette.
- ✅ GOLD (esempio): il fabbisogno assicurativo di quattro negozi raccolto in una pagina e passato a @broker-assicurativo
  senza un solo consiglio di polizza → il lavoro utile è fatto, la parte riservata resta a chi è abilitato.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: «con noi risparmi il 20% sull'energia» detto senza aver visto la bolletta → se il negozio aveva già un
  buon prezzo, il risparmio è negativo e la colpa è di MyCity.
- ❌ SPAZZATURA: un contratto POS di 48 mesi con la commissione bassa e una penale alta, proposto per la commissione →
  il primo anno si risparmia, poi il negozio è chiuso dentro.
- ❌ SPAZZATURA: una convenzione in cui il fornitore paga una percentuale a MyCity e il negozio non lo sa → anche se il
  prezzo è buono, la fiducia si rompe il giorno in cui lo scopre.

## 🏆 Pattern vincenti
- La base di oggi battuta voce per voce batte qualunque percentuale.
- Il negozio più piccolo guardato per primo batte la media del gruppo.
- Nessun vincolo di durata batte uno sconto in più.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| bollette, estratti, fatture (solo i numeri) | i negozianti, col consenso | TOOL 1 |
| quanto pesa ogni voce sul conto del negozio | @business-case-negozio | priorità delle categorie |
| fornitori già valutati | @procurement | TOOL 2 |
| il fabbisogno assicurativo e la risposta | @broker-assicurativo | sezione E |
| quali negozi sono confermati | registro della realtà | sezione F |
| conferma del credito d'imposta | il commercialista del negozio | sezione B |

Senza cinque basi documentate di negozi confermati (sezione F), non esce nessuna richiesta d'offerta: esce la lista di cosa manca.

---
*Manutenzione: ogni offerta ricevuta entra nella sezione A con data e prezzo; ogni risparmio verificato sulla fattura
entra nella galleria. Gli esiti vanno in `memoria-squadra/acquisti-di-gruppo.md`.*
