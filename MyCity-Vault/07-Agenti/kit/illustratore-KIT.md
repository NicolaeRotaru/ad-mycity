---
tipo: kit-mestiere
ruolo: illustratore
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · creativi/studio-social/illustrazioni-mycity.js · kit designer · kit brand-identity
---

# 🧰 KIT MESTIERE — illustratore (un posto vero di Piacenza, disegnato in modo che lo si riconosca)

> Una mappa illustrata piace perché è più calda di una mappa vera, ma si usa solo se è vera quanto una mappa. Questo kit
> contiene i segni che fanno riconoscere Piacenza, le fonti di una mappa, il modo di semplificare senza spostare, il
> sistema delle icone, la regola dello stile e la galleria. Una regola non si piega: **ogni via, edificio e negozio che
> compare in un disegno ha una fonte scritta**. Un negozio disegnato dove non c'è manda un cliente a vuoto, e il titolare
> vero che sta due porte più in là se ne accorge per primo.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. I segni che fanno riconoscere Piacenza
- **Piazza Cavalli**: il Palazzo Gotico, col portico ad archi a sesto acuto e i merli in cima, e le due statue equestri dei Farnese.
- **Via XX Settembre**, la «Strä Dritta»: collega piazza Cavalli e piazza Duomo, ed è nota per i balconi in ferro battuto (Wikivoyage in italiano, voce Piacenza, vista il 9/12/2026).
- **Il Duomo**: la facciata romanica col rosone e il campanile con la gabbia di ferro appesa.
- **L'atmosfera**: mattoni, portici, nebbia. È la tavolozza che usano le illustrazioni di MyCity (`creativi/studio-social/illustrazioni-mycity.js`).
Disegnare bene due o tre di questi segni vale più di cento dettagli giusti a metà. Questi segni li ho da fonti di viaggio e
dalla memoria del mestiere: prima di una mappa nuova si controllano con una foto del giro a piedi.

## B. Le fonti di una mappa
- **OpenStreetMap**: dati aperti con licenza ODbL. Si possono usare anche per un disegno commerciale, scrivendo
  «© OpenStreetMap contributors» (openstreetmap.org/copyright; la pagina oggi non l'ho riletta). È la mappa che la macchina usa già per le consegne (`consegna.raggio`).
- **Google Maps**: solo per controllare, mai per ricalcare. Le condizioni aggiuntive di Google Maps e Google Earth
  (google.com/help/terms_maps, viste il 9/12/2026 da una ricerca) vietano di usarne i contenuti per farne un insieme di
  dati cartografici sostitutivo, e ne permettono la copia solo nei casi della pagina dei permessi. Il testo intero non l'ho letto.
- **Il giro a piedi**: le foto delle insegne e degli incroci. Sono la prova che il negozio c'è ancora.
- **I negozi**: si nomina come reale solo un negozio confermato nel registro delle entità
  (`MyCity-Vault/90-Memoria-AI/auto-coscienza/registro-realta.json`) o nei fatti. Esempio: Pane Quotidiano, l'unico negozio reale del marketplace (`negozio.faro`), sta in via Calzolai (`bando.cittadella-casali.stato`).

## C. Semplificare senza spostare
1. Si tiene l'ordine: quale incrocio viene prima, su quale lato della via sta il negozio.
2. Si possono accorciare le distanze, ma allora si scrive «non in scala».
3. I punti di riferimento possono essere disegnati più grandi del vero: è una scelta dichiarata, non un errore.
4. Il nord sta in alto, oppure c'è la freccia.
5. I negozi hanno un numero e una legenda. Regola di mestiere: oltre una dozzina di punti, una mappa in A5 diventa un elenco.

## D. Il sistema delle icone
- Griglia di 24×24 con 2 pixel di margine; linea dello stesso spessore in tutto il set; angoli raccordati uguali.
- Una sola prospettiva per tutto il set: di fronte oppure di tre quarti, mai mescolate.
- Un'icona, un'idea: il pane è una pagnotta, non una pagnotta con il forno e la spiga.
- Si prova a 16, 24 e 48 pixel. Quello che a 24 diventa una macchia si toglie.
- Le categorie da disegnare vengono dai fatti: le categorie del catalogo (`catalogo.categorie`) e, dal 7/12, solo le attività alimentari che entrano oggi (`negozi.ingresso`). Si disegna prima quello che serve adesso.

## E. Lo stile: tuo, coerente, non preso in prestito
- Il tratto di MyCity vive in `creativi/studio-social/illustrazioni-mycity.js`: disegni a codice, nei colori del marchio, con luoghi non riconoscibili, solo atmosfera. Le mappe sono l'opposto: luoghi veri, con fonte. Non vanno confuse.
- Il sito del Caffè di Piacenza usa disegni a un tratto (`consegne/clienti/caffe-di-piacenza/foto/disegno-cornetto.png`, `disegno-panino.png`, `disegno-cocktail.png`): è lo standard dei siti, da rispettare quando si disegna per un sito cliente.
- La regola nostra va oltre la legge: niente stili di artisti viventi riconoscibili, a mano o con un generatore. I dubbi sui diritti d'uso di un'immagine presa da altri vanno a @diritti-e-liberatorie.

## F. Dal file alla stampa e allo schermo
Si consegna sempre il vettoriale (SVG o PDF). La preparazione per la stampa e l'impaginazione sono di @designer. Le
scritte sopra il disegno devono leggersi: il contrasto lo controlla @accessibility.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — La tabella delle fonti (`fonti.md`, accanto a ogni mappa)
`luogo · fonte (OpenStreetMap / foto del … / registro delle entità) · data · chi l'ha visto · confermato sì o no`.
Un luogo con «confermato: no» si disegna senza nome o non si disegna.

## TOOL 2 — Il percorso della mappa illustrata
1. Esporta la zona da openstreetmap.org (pulsante «Esporta»). 2. Chiedi a @fotografo-sul-posto le foto della via e delle
insegne, o usa quelle del giro. 3. Schizzo della struttura: vie, incroci, piazze. 4. Punti di riferimento. 5. Negozi
verificati, numerati. 6. Ripasso nel tratto e nella tavolozza del marchio. 7. Prove in A5 e su uno schermo largo 390 pixel.
8. Attribuzione «© OpenStreetMap contributors» e, se serve, «non in scala».

## TOOL 3 — Il set di icone
Prima la lista delle icone con la fonte di ogni categoria; poi la griglia; poi tre icone di prova a 24 pixel da far
approvare a @direttore-creativo; solo dopo il set intero. Ogni icona nuova si confronta, affiancata, con le altre del set.

## TOOL 4 — Le prove a misura vera
Per ogni consegna, un foglio con: l'icona a 16, 24 e 48 pixel; la mappa in A5 e su uno schermo largo 390 pixel; la stessa
illustrazione su fondo chiaro e scuro. Il foglio va nella consegna: è la prova che regge.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD (esempio): la mappa del tratto di via XX Settembre con i balconi in ferro battuto appena accennati e il
  campanile del Duomo in fondo → chi ci passa ogni giorno la riconosce senza leggere il titolo.
- ✅ GOLD: i disegni a un tratto del Caffè di Piacenza (cornetto, panino, cocktail) accanto alle foto vere → il disegno
  racconta il carattere del posto, la foto mostra il prodotto. Ognuno fa il suo lavoro.
- ✅ GOLD (esempio): un set di otto icone delle categorie alimentari, tutte con la stessa linea e la stessa prospettiva,
  provate a 24 pixel → si possono usare nel sito, nei volantini e nelle storie senza rifarle.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: la mappa del centro con il Po disegnato a due passi da piazza Cavalli per farlo entrare nella pagina →
  bella, ma chi la segue cammina dalla parte sbagliata.
- ❌ SPAZZATURA: icone prese da tre set diversi, una piatta, una in tre quarti, una con l'ombra → sembrano di tre aziende.
- ❌ SPAZZATURA: un'illustrazione chiesta a un generatore «nello stile di» un illustratore vivente → un tratto preso, non fatto.

## 🏆 Pattern vincenti
- Due segni veri disegnati bene battono cento dettagli approssimativi.
- La legenda numerata batte i nomi scritti sopra il disegno: la mappa resta leggibile.
- Un set di icone pensato una volta batte cento icone cercate ogni volta.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| kit di marca del cliente | @brand-identity | sezione E e TOOL 2, passo 6 |
| tratto e tavolozza di MyCity | @direttore-creativo | sezione E |
| foto della via e delle insegne | @fotografo-sul-posto | TOOL 1 e TOOL 2, passo 2 |
| formato e impaginazione di stampa | @designer | sezione F |
| idea della campagna e testi | @content-social | prima dello schizzo |
| giudizio sulla bozza | @direttore-creativo | TOOL 3, prima del set intero |

Senza la foto di un'insegna, quel negozio resta un punto senza nome nella mappa.

---
*Manutenzione: ogni via disegnata entra in una raccolta di luoghi già verificati, con la data delle foto; ogni errore di
posizione lascia una riga in galleria. Gli esiti vanno in `memoria-squadra/illustratore.md`.*
