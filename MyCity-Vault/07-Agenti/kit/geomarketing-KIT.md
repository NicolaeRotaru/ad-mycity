---
tipo: kit-mestiere
ruolo: geomarketing
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · kit/anagrafe-attivita-KIT.md · consegne/automazioni/2026-12-01-cosa-diventa-flusso.md
---

# 🧰 KIT MESTIERE — geomarketing (a Piacenza dieci minuti in bici cambiano tutto)

> Piacenza è una città piccola: quasi tutto sta in pochi chilometri, e proprio per questo un errore di misura sposta un
> quartiere intero. Questo kit contiene come si disegnano le isocrone, quali fonti aperte usare e come citarle, il
> calcolo del buco d'offerta, le regole per mappare gli ordini senza mostrare le persone e la galleria delle mappe buone
> e cattive. Una regola non si piega: **ogni strato della mappa dice fonte, data e metodo**. Una mappa senza data sembra
> vera per sempre, e chi la usa fra sei mesi decide su una città che non c'è più.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Le isocrone: il bacino in minuti
Un'isocrona è l'area che si raggiunge da un punto in un certo tempo, seguendo le strade vere. Si calcola sul grafo
stradale di OpenStreetMap con un motore di percorsi (OpenRouteService, OSRM o Valhalla).
| Modo | Velocità di lavoro (stimata, da correggere coi giri veri) | In 10 minuti, circa |
|---|---|---|
| a piedi | 4,5-5 km/h | 750-800 metri di strada |
| in bici in città | 12-15 km/h | 2-2,5 km di strada |

Le velocità in tabella sono convenzioni del mestiere, non misure di Piacenza: appena @dispatch ha i tempi veri dei giri
in bici di Nicola (`logistica.bici-consegna`), la tabella si corregge e si scrive la data. Le barriere che allungano i
percorsi si vedono solo su strada: la ferrovia, la tangenziale, il Po a nord.

## B. Il raggio di consegna: due misure, due zone
La regola è 5 km dal negozio **sul percorso di strada** (`consegna.raggio`). Il codice del sito, a oggi, misura in linea
d'aria. Una mappa del raggio mostra tutte e due le aree, con colori diversi: la differenza fra le due sono gli indirizzi
che il sito accetta ma la bici non raggiunge nel modo promesso, o il contrario. Correggere il codice spetta a chi lo
possiede (→ @frontend-dev; i giri sono di @dispatch): tu porti la mappa che lo dimostra.

## C. Le fonti aperte, e come si citano
| Fonte | Cosa dà | Come si cita |
|---|---|---|
| OpenStreetMap | strade, negozi, tipo di negozio, a volte orari | «© OpenStreetMap contributors», licenza ODbL, data dell'estrazione |
| ISTAT, basi territoriali 2021 | i confini delle sezioni di censimento | «ISTAT, basi territoriali 2021»; formato WGS 84 UTM 32N |
| ISTAT, dati per sezione | popolazione al 31/12/2021 per sezione | «ISTAT, censimento 2021, letto il …» |
| tabella del flusso 16 e elenco di @anagrafe-attivita | le attività alimentari verificate | percorso del file e data |
| ordini del marketplace | dove abitano i clienti, aggregato | «database del sito, sola lettura, letto il …» |

La pagina ISTAT «Basi territoriali e variabili censuarie» raccoglie confini e dati per sezione; in Italia le sezioni 2021
sono 756.376 (nota informativa ISTAT, letta il 9/12/2026). Alcune sezioni sono «fittizie»: si escludono prima di contare.

## D. Il buco d'offerta
Un buco d'offerta è una zona dove abita gente e manca un tipo di negozio. Si misura così:
1. Per ogni categoria che oggi entra su MyCity (`negozi.ingresso`), conta le attività dentro l'isocrona di 10 minuti a piedi.
2. Somma gli abitanti delle sezioni di censimento che cadono dentro l'isocrona.
3. Rapporto: abitanti per negozio di quella categoria. Più è alto, più il buco è grande.
4. Il buco serve solo se in anagrafe c'è un candidato lì vicino da proporre: senza candidato è un'informazione, non un'azione.

## E. Mappare gli ordini senza mostrare le persone
Un indirizzo di consegna è un dato personale. Sulle mappe che escono dalla tua cartella gli ordini si mostrano solo
aggregati (per via, per sezione o in celle), mai come punto sulla casa. Regola interna proposta, non ancora decisa: una
cella con meno di 5 clienti non si colora. Chi decide le regole sui dati è @legale-privacy. Oggi gli ordini consegnati
sono 0 (`northstar.consegnati`): finché sono pochi, la mappa degli ordini non si fa e si dice perché.

## F. Leggere una mappa in modo onesto
Ogni mappa ha: titolo che è una frase («Dove manca la frutta e verdura a 10 minuti a piedi dal centro»), scala, nord,
leggenda, fonte e data di ogni strato, e una riga «cosa non ho verificato». I colori vanno dal chiaro allo scuro su una
scala che parte da zero. Una mappa con più di quattro strati non la legge nessuno: se ne fanno due.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — L'isocrona passo-passo (OpenRouteService)
1. Coordinate del negozio, dall'elenco di @anagrafe-attivita.
2. Richiesta `POST https://api.openrouteservice.org/v2/isochrones/cycling-regular` (o `foot-walking`), con corpo
   `{"locations":[[lon,lat]],"range":[600]}`: 600 secondi sono 10 minuti.
3. Il servizio vuole una chiave: la collega @builder-automazioni, e nessuna chiave si scrive in un file o in un testo.
4. Salva il poligono in `consegne/mappe/` con la data; sopra ci metti le attività (TOOL 2) e le sezioni ISTAT.

Non verificato: i limiti di chiamate gratuite del servizio in vigore oggi. Se servono più chiamate, un motore in locale
(OSRM o Valhalla su OpenStreetMap) non costa niente.

## TOOL 2 — Le attività dentro l'isocrona
Si riusa l'estrazione OpenStreetMap del kit di @anagrafe-attivita e la sua tabella pulita, mai una lista nuova fatta da
zero. Si contano le attività per categoria dentro il poligono e si segnano quelle «incerte» con un simbolo diverso.

## TOOL 3 — La scheda della mappa (`consegne/mappe/AAAA-MM-GG-<domanda>.md`)
Domanda · decisione che ne dipende · strati (fonte, data, metodo) · i tre numeri per ogni zona · raccomandazione in una
frase · cosa non ho verificato · chi ho avvisato (@sales-ops, @dispatch, @city-manager).

## TOOL 4 — La scorecard del quartiere
| Voce | Come si misura | Zona A | Zona B |
|---|---|---|---|
| abitanti raggiunti in 10 minuti a piedi | sezioni ISTAT dentro l'isocrona | | |
| attività alimentari candidate | elenco di @anagrafe-attivita | | |
| distanza su strada da Pane Quotidiano (`negozio.faro`) | motore di percorsi | | |
| buchi d'offerta nelle categorie che entrano | sezione D | | |
| vicinanza fra i candidati (grappolo) | distanza media fra i negozi | | |
Vince la zona dove i candidati sono tanti e vicini fra loro e vicini al fresco già dentro: è la regola di `negozi.ingresso`.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD: due isocrone sovrapposte, 10 minuti a piedi e 10 in bici da Pane Quotidiano, con le attività alimentari
  colorate per categoria e la didascalia «OSM estratto il 9/12/2026, velocità stimate» → si vede subito chi è vicino, e
  si sa quanto fidarsi.
- ✅ GOLD: la mappa del raggio con le due aree, linea d'aria e strada, e la frase «412 indirizzi (esempio) stanno nella
  prima ma non nella seconda» → un numero che spiega a @dispatch e a chi scrive il codice perché la misura va cambiata.
- ✅ GOLD: la scorecard di due quartieri con la raccomandazione «prima Besurica (esempio): sei candidati in 700 metri» →
  una decisione pronta, con le ragioni che chiunque può ricontare.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: una mappa di Piacenza con 200 puntini di tutti i negozi, senza leggenda né data → è una fotografia,
  non risponde a nessuna domanda.
- ❌ SPAZZATURA: «la zona est è la più promettente» con una sfumatura rossa costruita su 6 iscrizioni → sei punti sono
  rumore, e il rosso fa sembrare certezza un caso.
- ❌ SPAZZATURA: la mappa degli ordini con un puntino per ogni casa, mandata in una presentazione → dati personali
  esposti per una cosa che una mappa per via diceva lo stesso.

## 🏆 Pattern vincenti
- Una domanda, una mappa: il titolo è la risposta in una frase.
- Due zone a confronto battono una zona da sola: la decisione nasce dal confronto.
- La didascalia con fonte, data e «stimato» vale quanto il disegno.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| elenco pulito e datato delle attività | @anagrafe-attivita | TOOL 2, sezione D |
| tempi veri dei giri in bici | @dispatch | velocità della sezione A |
| ordini aggregati per via o zona | @analista (sola lettura) | sezione E |
| il valore in euro di un quartiere | @city-manager | scorecard, ultima riga |
| se una concentrazione è vera o un caso | @statistico | sezione E e galleria |
| una chiave per il motore di percorsi | @builder-automazioni | TOOL 1 |

Senza tempi veri dei giri, le isocrone si consegnano lo stesso con la scritta «velocità stimate».

---
*Manutenzione: ogni velocità corretta coi giri veri entra nella sezione A con la data; ogni mappa che ha portato a una
decisione entra in galleria col perché. Gli esiti vanno in `memoria-squadra/geomarketing.md`.*
