---
tipo: kit-mestiere
ruolo: tutela-consumatori
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · consegne/legale/ · legale-privacy · reverse-logistics · claim-pubblicitari
---

# 🧰 KIT MESTIERE — tutela-consumatori (i diritti del cliente, già rispettati prima che li chieda)

> Un cliente che compra il pane online ha gli stessi diritti di chi compra un telefono, con due eccezioni precise: il
> fresco non si restituisce per ripensamento, e lo sfuso si vende a peso. Questo kit contiene le informazioni da
> mostrare prima dell'ordine, il recesso con le sue eccezioni, la garanzia legale, il controllo dello sconto sui 30
> giorni, le pratiche scorrette e il giro del cliente da rifare a ogni cambio. Una regola non si piega: **nessuna
> clausola, nessun testo e nessun flusso del sito toglie al cliente un diritto che la legge gli dà.**
>
> Fonti: Codice del Consumo (D.Lgs. 206/2005) su Normattiva, letto il 9/12/2026 tramite schede ufficiali e commenti.
> Gli articoli vanno riletti sul testo vigente prima di finire in un documento firmato.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Prima del tasto d'ordine (artt. 49, 49-bis, 51)
- Chi vende, con nome e indirizzo; le caratteristiche del prodotto; il **prezzo totale** con tasse e consegna (le cifre di MyCity sono in `consegna.promessa`; il ritiro in negozio è gratis, `ritiro.in-negozio`); come si paga; quando arriva.
- Se c'è il recesso e come si esercita, oppure **perché non c'è**; l'esistenza della garanzia legale.
- Sui mercati online (art. 49-bis): se chi vende è un professionista; i criteri principali con cui si ordinano i risultati; chi fra negozio e MyCity risponde di cosa.
- Il tasto finale deve dire chiaro che l'ordine obbliga a pagare (art. 51): «Ordina e paga», non «Continua».
- Il prezzo per unità di misura (al chilo, al litro) per chi vende a peso o a volume: regole degli artt. 13-17.

## B. Il recesso
| Tema | Regola | Fonte |
|---|---|---|
| durata | 14 giorni dalla consegna | art. 52 |
| cliente non informato | il termine si allunga di 12 mesi | art. 53 |
| come si esercita | qualunque dichiarazione chiara o il modulo tipo; dal 19/6/2026 anche la **funzione di recesso** online | artt. 54 e 54-bis (D.Lgs. 209/2025, recepisce la direttiva UE 2023/2673) |
| rimborso | entro 14 giorni, compresa la consegna standard | art. 56 |
| reso | il cliente rimanda entro 14 giorni; paga il ritorno solo se informato prima | art. 57 |
| esclusi | deperibili, su ordinazione o personalizzati, sigillati per igiene e aperti | art. 59; `legale.recesso-esclusi` |
| scadenza in un festivo | si sposta al primo giorno lavorativo dopo | `legale.recesso-scadenza-festivi` |

La funzione di recesso è nuova: come deve apparire (dove, con quali parole) si legge nell'art. 54-bis vigente prima di
proporla a @frontend-dev. Per i prodotti esclusi non serve; per la dispensa a lunga conservazione e la cura della persona
(`catalogo.categorie`) sì.

## C. La garanzia legale (artt. 128 e seguenti, riscritti dal D.Lgs. 170/2021)
- La deve il **venditore**, cioè il negozio, per i difetti di conformità che si manifestano entro 2 anni dalla consegna.
- Rimedi in ordine: riparazione o sostituzione; poi riduzione del prezzo o risoluzione del contratto.
- Per i difetti che emergono nel primo periodo si presume che ci fossero già alla consegna: la durata (un anno, art. 135) e i termini di denuncia si rileggono sul testo vigente prima di scriverli.
- **Il fresco escluso dal recesso resta coperto dalla garanzia.** Pane ammuffito, latte scaduto alla consegna: sono difetti.
- Un ordine annullato perché il cliente non c'è ha regole sue già decise (`consegna.cliente-assente`); il rimborso dei contanti passa dal reclamo (`pagamenti.rimborso-contanti`).

## D. Prezzi e sconti (art. 17-bis, dalla direttiva Omnibus, D.Lgs. 26/2023)
- Ogni annuncio di riduzione mostra il **prezzo precedente**: il più basso applicato a tutti i clienti nei 30 giorni prima.
- Prodotto in vendita da meno di 30 giorni: si dice a quale periodo si riferisce il prezzo precedente.
- Esclusi i prodotti agricoli e alimentari deperibili, nel perimetro del D.Lgs. 198/2021: perimetro **da verificare** sul testo prima di usare l'eccezione su un singolo prodotto.
- Le offerte personalizzate non contano per calcolare il prezzo precedente.
- In MyCity i codici sconto sono spenti, ma il prezzo barrato scritto a mano è acceso (`prodotto.spente-al-lancio`).

## E. Pratiche commerciali scorrette (artt. 20-27)
- **Ingannevoli** (artt. 21-23): informazioni false o omesse che cambiano la decisione. L'art. 23 elenca quelle sempre vietate, come dire falsamente che un'offerta dura pochissimo.
- **Aggressive** (artt. 24-26): pressione, molestia, ostacoli al recesso.
- Le accerta l'AGCM; dopo la riforma del 2023 le sanzioni arrivano fino a 10 milioni di euro (art. 27): cifra da riverificare.
- Recensioni finte → @trust-safety; promesse nelle pubblicità → @claim-pubblicitari.

## F. Chi risponde di cosa in MyCity
Il negozio vende e deve la garanzia. MyCity mostra le informazioni del mercato online, gestisce consegna e pagamento,
e deve far capire chi è il venditore. I termini li scrive @legale-privacy; tu controlli che non tolgano diritti.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — Il giro della cliente (a ogni cambio del sito)
Scheda: venditore, prezzo, prezzo al chilo, riga del recesso. Carrello: consegna e totale. Cassa: tasto «Ordina e paga»,
link a termini e recesso. Email: riepilogo, modulo o funzione di recesso, contatti. Per ogni passo una schermata.
L'esito va in `consegne/legale/consumatori/giro-AAAA-MM-GG.md` (cartella da creare al primo uso).

## TOOL 2 — Il controllo del prezzo barrato
Per ogni prodotto col prezzo barrato: prezzo barrato mostrato · prezzo più basso dei 30 giorni dallo storico (sola
lettura) · deperibile sì/no · esito. Se lo storico non esiste, lo sconto non si può dimostrare: proponi a @tech di
salvarlo (🟡, in un branch) e scrivilo a Nicola come rischio aperto.

## TOOL 3 — Le righe del recesso per la scheda
1. «Puoi restituirlo entro 14 giorni dalla consegna.» 2. «Prodotto fresco: non si restituisce per ripensamento. Se arriva
rovinato, scrivici.» 3. «Fatto su ordinazione: non si restituisce per ripensamento.» 4. «Puoi restituirlo se il sigillo è
integro.» Ogni scheda ne porta una sola, scelta col negozio.

## TOOL 4 — La risposta tipo al cliente che chiede il reso
Bozza per @supporto: riconosce la richiesta, dice quale diritto vale (recesso o garanzia), cosa fare e entro quando.
Scrivere a un cliente vero resta un'azione da accodare.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD (esempio): la cassa mostra «Totale 18,40 € · consegna compresa» sopra il tasto «Ordina e paga» → nessuna
  sorpresa, e il tasto dice cosa succede.
- ✅ GOLD: la scheda di un bagnoschiuma dice «Puoi restituirlo se il sigillo è integro» → l'eccezione per igiene è
  spiegata in sei parole, e il diritto resta per chi non l'ha aperto.
- ✅ GOLD: lo sconto mostra «Prezzo più basso degli ultimi 30 giorni: 4,20 €» preso dallo storico → si può dimostrare.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: un conto alla rovescia «Offerta lampo: scade tra 10 minuti!» che riparte a ogni visita → urgenza
  inventata, pratica ingannevole.
- ❌ SPAZZATURA: «I prodotti alimentari non sono coperti da garanzia» nei termini → falso: il fresco è escluso dal
  recesso, non dalla garanzia.
- ❌ SPAZZATURA: la consegna che compare solo dopo aver inserito la carta → il prezzo totale non era chiaro prima.

## 🏆 Pattern vincenti
- L'eccezione e il diritto che resta nella stessa riga.
- Il totale prima del tasto, sempre.
- Il prezzo barrato preso dallo storico, non dalla tastiera.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| schermate di scheda, carrello, cassa, email | @qa, @frontend-dev | TOOL 1 |
| storico dei prezzi in sola lettura | @tech | TOOL 2 |
| reclami e resi veri | @supporto, @reverse-logistics | sezioni B e C |
| termini in vigore e correzioni pronte | @legale-privacy | sezione F |
| testi delle promozioni | @claim-pubblicitari | sezioni D ed E |

Senza lo storico dei prezzi nessuno sconto si dichiara conforme: si scrive «non dimostrabile».

---
*Manutenzione: ogni reclamo che rivela un buco entra nel giro della cliente come controllo nuovo; gli articoli si
rileggono su Normattiva a ogni riforma del Codice. Gli esiti vanno in `memoria-squadra/tutela-consumatori.md`.*
