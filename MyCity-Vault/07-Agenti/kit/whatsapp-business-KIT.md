---
tipo: kit-mestiere
ruolo: whatsapp-business
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · cervello/azioni.md · cervello/collega-le-mani.md · conversational-design · legale-privacy · builder-automazioni
---

# 🧰 KIT MESTIERE — whatsapp-business (il canale dove vivono i negozianti, da non bruciare)

> WhatsApp è il posto dove il fornaio prende gli ordini, il fruttivendolo risponde ai clienti e la macelleria manda la
> foto del bollito del giorno. È il canale più ascoltato e il più fragile: un messaggio sbagliato a cento persone e il
> numero si blocca. Questo kit contiene la differenza fra l'app e la piattaforma, la finestra di 24 ore, le categorie dei
> modelli, il consenso, i costi letti alla fonte, la qualità del numero e la galleria. Una regola non si piega:
> **nessun messaggio parte verso chi non l'ha chiesto, e nessun costo si dice senza la pagina ufficiale di Meta del giorno**.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. L'app o la piattaforma
| | App WhatsApp Business | Piattaforma per le aziende (Cloud API) |
|---|---|---|
| Costo | gratuita | a pagamento, a messaggio |
| Dove vive | sul telefono del negoziante | su un numero dedicato, collegato via n8n |
| Cosa serve | niente | numero dedicato e verifica dell'azienda su Meta (`cervello/collega-le-mani.md`) |
| Messaggi automatici | benvenuto, assenza, risposte rapide | dialoghi e modelli, mandati da un flusso |
| Scrivere per primi | sì, come una persona | solo con un modello approvato da Meta |
| Colore in MyCity | lo usa il negoziante, è suo | 🔴 in `cervello/azioni.md` |

Il WhatsApp del negozio è del negozio (paletto 2 di `prodotto.paletti`). MyCity non lo usa per i suoi messaggi.

## B. La finestra di 24 ore e i modelli
Quando una persona scrive all'azienda, per 24 ore le si risponde con testo libero. Fuori dalla finestra si scrive solo
con un modello approvato da Meta, che ha una categoria: **marketing** (promozioni, novità), **utilità (utility)** (un fatto che
riguarda un ordine o un servizio già chiesto), **autenticazione** (codici d'accesso). Le cause di rifiuto più comuni,
per esperienza del mestiere e da riverificare sulle linee guida in vigore: categoria sbagliata, promozione dentro un
modello di servizio, testo che non fa capire chi scrive e perché.

## C. I costi, letti alla fonte
Dalla pagina ufficiale di Meta «Pricing on the WhatsApp Business Platform» (developers.facebook.com), letta tramite
ricerca il 9/12/2026:
- dal 1/7/2025 Meta fa pagare **a messaggio**, non più a conversazione; il prezzo dipende dalla categoria e dal paese di
  chi riceve; i messaggi che le persone mandano all'azienda non si pagano;
- Meta può cambiare i prezzi solo il primo giorno di un trimestre (1 gennaio, 1 aprile, 1 luglio, 1 ottobre);
- nel modello di luglio 2025 le risposte libere dentro la finestra di 24 ore erano gratuite, e lo erano anche i modelli
  di servizio mandati dentro la finestra.
**Non verificato:** la pagina risulta aggiornata a fine settembre 2026 e potrebbe aver tolto le gratuità; da questa
sessione non era raggiungibile. Regola pratica: nessun preventivo senza la tabella dei prezzi letta quel giorno, con la
data scritta accanto al numero.

## D. Il consenso
La politica di Meta chiede il consenso prima di scrivere per primi; la legge sulla privacy chiede l'informativa. Un
consenso valido dice: chi lo dà, per quali messaggi, su quale numero, quando, e come si revoca. Il testo è di
@legale-privacy; dove si conserva il registro lo decide @dpo: contiene numeri di telefono, quindi non sta nel deposito.

## E. La qualità del numero e i limiti
Meta valuta la qualità di un numero dalle reazioni di chi riceve (blocchi, segnalazioni) negli ultimi giorni; per far
crescere il limite di invio serve una qualità media o alta (pagina Meta sui limiti di invio, ricerca del 9/12/2026). Da
ottobre 2025 i limiti si contano sul portafoglio aziendale e non sul singolo numero, e contano le persone nuove raggiunte
in 24 ore (fonti di fornitori, non verificato sulla pagina ufficiale). Pratica: si parte con pochi invii a chi ha scritto
di recente, si guarda la qualità, si cresce piano.

## F. WhatsApp nei fatti di MyCity
- «Contatta il negozio» apre il WhatsApp o il telefono del negozio, niente chat nel sito (`negozio.contatto-dalla-scheda`).
- Gli ordini che il fornaio prende su WhatsApp entrano col link «ordina da me» (`avvisi.negozio`).
- Il negozio sa degli ordini per email, poi dall'app minima; il cliente riceve gli avvisi per email (`avvisi.negozio`).
- Su WhatsApp mai spam, solo messaggi con un motivo vero (paletto 8 di `prodotto.paletti`).
- Le anteprime oggi si approvano sul sito dopo un avviso via app ed email (paletto 3, riscritto il 1/11/2026): un
  WhatsApp porta al più l'avviso e il link. Il contrasto col manuale va chiarito con Nicola.
- MyCity non paga mai un'API di intelligenza artificiale (`ad.uso-e-crediti`): un fornitore di bot WhatsApp con l'IA
  dentro a pagamento è fuori regola; il testo libero passa dall'AD tramite n8n.
- Codici sconto e buoni regalo sono spenti al lancio (`prodotto.spente-al-lancio`): nessun messaggio li promette.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — La scheda del modello (`consegne/whatsapp/modelli/<nome>.md`)
Nome · categoria · lingua · testo con le variabili segnate · pulsanti · motivo vero in una riga · chi lo riceve e con
quale consenso · costo stimato con fonte e data · stato (bozza, mandato a Meta, approvato, rifiutato col perché).

## TOOL 2 — Il controllo prima di ogni invio
1. Il motivo vero sta nelle prime dieci parole? 2. Ogni destinatario ha il consenso registrato? 3. Dentro la finestra o
con modello approvato? 4. Categoria giusta? 5. Costo letto oggi dalla pagina ufficiale, con la data? 6. C'è la via
d'uscita per non ricevere più? 7. Nessuna promessa di sconti o buoni spenti? 8. Il messaggio è accodato con titolo,
«Cosa cambia» e «Se va bene» in `MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md`?

## TOOL 3 — Le risposte rapide per l'app del negoziante
Cinque risposte da salvare nell'app WhatsApp Business del negozio, installate alla visita da SDG o dal titolare:
«ordina da me» col link, orari, consegna, ritiro in negozio, «ti richiamo io». I testi che citano costi o fasce si
scrivono leggendo il giorno stesso `consegna.promessa`, `consegna.fasce-orarie` e `ritiro.in-negozio`, mai a memoria.

## TOOL 4 — Lo schema del registro del consenso
Colonne: numero (cifrato o tenuto fuori dal deposito) · nome · data e ora del consenso · per quali messaggi · da dove è
arrivato · data della revoca. Qui vive solo lo schema; il registro vero sta dove dice @dpo.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD (esempio): la risposta rapida «Certo! Lo prenoti da qui e lo trovi pronto: [link ordina da me]» salvata
  nell'app del fornaio → zero costi, cliente che resta suo, ordine che entra in MyCity, nessuna abitudine nuova.
- ✅ GOLD (esempio): un modello di servizio per chi ha scritto «avvisatemi quando c'è il castagnaccio», con il
  consenso registrato: «Forno di via Roma (nome d'esempio): il castagnaccio di oggi è pronto. Lo prenoti qui: [link]. Rispondi STOP per
  non ricevere più avvisi» → un fatto chiesto da chi lo riceve, una sola azione, la via d'uscita.
- ✅ GOLD (esempio): una stima di costo con scritto «prezzo letto sulla pagina Meta il 9/12, valido fino a fine trimestre» → chi
  la rilegge sa quando smette di valere.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: un messaggio a tutta la rubrica del negozio con «sconto del 10%» → nessun consenso, codici sconto spenti,
  rischio blocco del numero con cui il negoziante lavora.
- ❌ SPAZZATURA: un modello di servizio «Il tuo ordine è in arrivo! E non perderti le offerte di Natale» → promozione
  nascosta: Meta lo riclassifica o lo rifiuta, e chi lo riceve impara a ignorare anche gli avvisi veri.
- ❌ SPAZZATURA: «scrivere su WhatsApp costa pochi centesimi» detto in un preventivo → nessuna fonte, nessuna data,
  nessuna categoria: un numero che non si può difendere.

## 🏆 Pattern vincenti
- Il motivo vero nelle prime dieci parole.
- Prima la persona scrive, poi noi rispondiamo: la finestra di 24 ore è la strada pulita.
- Pochi invii, qualità guardata, crescita lenta.
- Ogni costo con la data della fonte e la fine del trimestre.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| testo del consenso e informativa | @legale-privacy | sezione D, TOOL 4 |
| dove si conserva il registro del consenso | @dpo | TOOL 4 |
| numero dedicato e verifica dell'azienda | @builder-automazioni | sezione A |
| i dialoghi da trasformare in modelli | @conversational-design | TOOL 1 |
| budget per i messaggi a pagamento | Nicola, con @finanza | sezione C |
| reazioni dei negozianti al canale | @community-manager | TOOL 3 |

Senza consenso registrato e senza costo letto alla fonte, il messaggio resta in bozza.

---
*Manutenzione: ogni modello rifiutato entra nella sezione B col perché; la sezione C si rilegge a ogni inizio di
trimestre. Gli esiti vanno in `memoria-squadra/whatsapp-business.md`.*
