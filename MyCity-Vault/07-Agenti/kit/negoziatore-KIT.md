---
tipo: kit-mestiere
ruolo: negoziatore
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-03 · nessuna leva fuori listino è autorizzata a oggi: la tabella delle leve parte vuota
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · [[SQUADRA-CONQUISTA-NEGOZI]] · CONTESTO_BUSINESS.md §4-§5
---

# 🧰 KIT MESTIERE — negoziatore (un sì pulito, che si rifirmerebbe)

> La chiusura è il momento in cui una buona visita diventa un negozio dentro, o un «ci penso» che muore. Questo kit
> contiene la scala dei sì piccoli, le domande calibrate, la tabella delle leve con chi le firma, il modo di dare una
> data a ogni «ci penso», e le chiusure buone e cattive. Una regola non si piega: **al banco si offre solo ciò che è
> scritto nel registro dei fatti o firmato da Nicola**.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Interessi, non posizioni (Fisher e Ury, «Getting to Yes»)
| Il titolare dice (posizione) | Quasi sempre vuole (interesse) | Si risponde con |
|---|---|---|
| «Voglio uno sconto» | non rischiare soldi prima di vedere un risultato | il passo che non costa (la vetrina gratuita) e una data per guardare i numeri |
| «Il primo mese non lo pago» | provare senza rischio | lo stesso: stare su MyCity è già gratis |
| «Non firmo niente» | non restare legato | spiegare cosa si firma, cosa si può disdire e quando |
| «Ci voglio pensare» | una paura non detta o chi decide con lui | una domanda calibrata e un prossimo passo datato |

## B. L'alternativa del titolare (BATNA)
Per quasi ogni negozio l'alternativa migliore è **continuare come oggi**. Non si combatte con la paura: si rende
visibile coi suoi numeri cosa gli costa (clienti che comprano altrove, invenduto), con la prudenza del foglio di
@business-case-negozio. Se continuare come oggi gli va davvero bene, lo si rispetta e si lascia la porta aperta.

## C. La scala dei sì piccoli
1. «Posso farle due foto ai prodotti?» (nessun impegno)
2. «Le preparo la vetrina, la vede e mi dice.» (`negozi.prima-ondata`: le prime foto le fa Nicola alla visita)
3. «Entra su MyCity: non costa niente stare dentro.» (`pricing.mycity_gratuita`)
4. «Tra tre settimane guardiamo insieme gli ordini.» (il primo risultato in 2-4 settimane, `prodotto.paletti`)
5. «Se ha senso, parliamo dei servizi.» (`pricing.abbonamento`)
Ogni gradino è vero da solo. Non si salta al quinto con chi non ha fatto il primo.

## D. Le domande calibrate (Chris Voss, «Never Split the Difference»)
Domande che iniziano con **come** o **cosa**, che fanno lavorare il titolare sulla soluzione:
«Come possiamo fare perché per lei il rischio sia piccolo?» · «Cosa dovrebbe succedere per farle dire che ne è valsa
la pena?» · «Cosa la preoccupa di più, se partiamo?». Dopo la domanda: **silenzio**. Chi riempie il silenzio per primo,
di solito, concede.

## E. Le leve e chi le firma
| Leva | Chi la può usare | Come |
|---|---|---|
| Stare su MyCity gratis, percentuale sul venduto | chiunque, è nel registro | dirla sempre insieme alla percentuale |
| Foto e vetrina preparate alla visita | chiunque, è nel registro (`negozi.prima-ondata`) | come passo piccolo |
| Le condizioni dei servizi scritte nel listino (primo mese, disdetta) | chiunque, è nel registro (`pricing.abbonamento`) | solo se il titolare chiede dei servizi, rilette prima della visita |
| Periodo di prova sui servizi, sconto, garanzia «primo risultato o non paga» | **solo con firma di Nicola** (🔴) | si prepara completa e si accoda in `MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md` |
| Condizioni diverse per un solo negozio | **solo con firma di Nicola** (🔴) | si pesa come se valesse per tutta la via, perché la via lo saprà |
A oggi la quarta e la quinta riga **non hanno nessuna autorizzazione scritta**: al banco non si nominano.
La garanzia «primo risultato o non paghi il primo mese» compare in `CONTESTO_BUSINESS.md` §5 come leva possibile, ma
è una decisione di Nicola, non una condizione in vigore.

## F. Prima di chiudere: il controllo di sistema
- **Le consegne arrivano fin lì?** Il registro dice fino a dove si consegna (`consegna.raggio`, `logistica.bici-consegna`); lo stato di oggi lo conferma @operations. Se il negozio o i suoi clienti sono più lontani, si chiude sul ritiro in negozio (`ritiro.in-negozio`) e lo si dice.
- **L'onboarding è pronto?** @onboarding-negozi deve poter mettere online il negozio in pochi giorni.
- **Il contratto è pronto?** Testo e consenso da @legale-privacy.
- **Chi decide in famiglia è presente?** Un sì dato da metà della coppia si disfa la sera.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — La scheda di chiusura
```
NEGOZIO: <nome>        CHI DECIDE: <…>        A CHE GRADINO È ARRIVATO: <1-5>
INTERESSE SOTTO LA RICHIESTA: <…>
OFFERTA DI OGGI (solo registro): <…>  — righe del registro lette il: <AAAA-MM-GG HH:MM>
IL PASSO PICCOLO DA CHIUDERE OGGI: <…>
LE PAROLE DELLA CHIUSURA: «<…>»
PROSSIMO PASSO: <giorno, ora, cosa porta Nicola>
LEVE 🔴 DA FAR FIRMARE A NICOLA (se servono): <leva, tetto, scadenza, in cambio di cosa>
CONTROLLO DI SISTEMA: consegne <ok/no> · onboarding <ok/no> · contratto <ok/no>
```

## TOOL 2 — Il «ci penso» con la data
Tre frasi, in ordine: riconoscere («giusto pensarci») · scoprire («cosa la fa esitare di più?») · fissare («martedì
alle 17 ripasso con le foto, così decide guardandole: va bene?»). Se non accetta nessuna data, si annota come no
gentile e si riprova tra un mese, senza insistere.

## TOOL 3 — La leva 🔴 pronta per la firma (da accodare)
```
TITOLO (come lo diresti a voce): <es. «Concedi un mese di prova sui servizi alla macelleria X»>
COSA CAMBIA: <negozio, importo in euro, durata>
IN CAMBIO DI: <testimonianza dopo il primo risultato / presentazione di un collega>
SE VA BENE: <il passo successivo concreto>
RISCHIO PER LA VIA: <cosa succede se gli altri lo vengono a sapere>
```

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- **Il primo mese.** «Capisco, vuole vedere prima che funziona. Stare su MyCity è già gratis: paga solo quando vende. Partiamo da lì; tra tre settimane guardiamo gli ordini insieme. Giovedì 17, a che ora ha il banco più tranquillo?» → oro perché risponde all'interesse senza concedere niente fuori dal registro, e chiude con una data.
- **La domanda calibrata.** «Come possiamo fare perché per lei il rischio sia piccolo?» (silenzio) → «Se mi fa vedere che arriva qualche ordine, poi ne parliamo.» → oro perché la soluzione l'ha proposta il titolare: la difenderà lui.
- **La chiusura di sistema.** «Fino a lì le consegne non arrivano: per i suoi clienti di fuori si parte dal ritiro in negozio, che è già attivo, e glielo dico prima che lo scopra lei.» → oro perché dice il limite vero del registro, non promette quello che non c'è e non perde il sì.

## ❌ SPAZZATURA
- «Se firma oggi le faccio il 50% per sempre, ma solo oggi.» → spazzatura perché è una concessione 🔴 senza firma e un'urgenza finta che svaluta il servizio per tutta la via.
- «Firmi qui, poi le spiego i dettagli.» → spazzatura perché il titolare non sa cosa firma: è il modo più veloce per creare un detrattore.
- «La chiamo io uno di questi giorni.» → spazzatura perché è un ci penso senza data: un no lento.

## 🏆 Pattern vincenti
L'interesse prima della posizione · il gradino giusto della scala · solo il registro al banco · il silenzio dopo la domanda · la data sempre.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Carburante | A cosa serve | Dove si innesta |
|---|---|---|
| Le righe `pricing.*` e `negozi.*` del registro | l'offerta di oggi | sezione C, Tool 1 |
| Le leve firmate da Nicola, con tetto e scadenza | le righe 🔴 della tabella | sezione E |
| Il foglio dei conti del negozio (@business-case-negozio) | l'alternativa del titolare coi numeri | sezione B |
| Lo stato delle consegne (@operations) | il controllo di sistema | sezione F |
| Contratto e consenso (@legale-privacy) | il sì scritto | sezione F |

Finché Nicola non firma nessuna leva, si chiude solo coi gradini 1-4 della scala, e va benissimo.

---
*Manutenzione: ogni chiusura riuscita o mancata entra nella galleria col perché; ogni leva firmata da Nicola entra
nella tabella E con la data. Gli esiti vanno in `memoria-squadra/negoziatore.md`.*
