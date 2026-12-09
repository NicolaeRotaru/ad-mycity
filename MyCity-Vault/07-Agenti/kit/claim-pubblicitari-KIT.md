---
tipo: kit-mestiere
ruolo: claim-pubblicitari
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · ONESTA-RULES.md · CONTESTO_BUSINESS.md
---

# 🧰 KIT MESTIERE — claim-pubblicitari (ogni promessa con la sua prova nel cassetto)

> Un claim è una promessa fatta in pubblico. Il titolare che legge «gratis», o il cittadino che legge «in 30 minuti»,
> decide su quella frase. Questo kit contiene la mappa di quale legge guarda chi legge, cosa vale come prova, la tabella
> del «gratis» per MyCity, la scala dei superlativi e dei tempi, le regole del confronto e quelle degli influencer.
> Una regola non si piega: **una promessa esce solo se la sua prova è archiviata il giorno stesso**. La prova cercata
> dopo, quando arriva la contestazione, non esiste.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Chi legge decide la legge
| Chi legge | Norma principale | Chi vigila | Esempio MyCity |
|---|---|---|---|
| titolari di attività (fra imprese) | decreto legislativo 2 agosto 2007 n. 145, pubblicità ingannevole e comparativa | AGCM | la campagna «Piacenza resta accesa» (`social.campagna-mycity`) |
| cittadini (consumatori) | Codice del Consumo, decreto legislativo 206/2005, articoli 20-27 | AGCM | un post sulla consegna, la vetrina del marketplace |
| tutti, per autodisciplina | Codice di Autodisciplina della Comunicazione Commerciale (IAP) | Giurì e Comitato di Controllo dell'IAP | qualunque pezzo |
| creator e influencer | Regolamento Digital Chart dell'IAP; Linee guida e Codice di condotta AGCOM, delibera 197/25/CONS del 23/7/2025 che modifica la 7/24/CONS | AGCOM e IAP | un creator di Piacenza che parla di MyCity |

Versioni lette il 9/12/2026 su pagine ufficiali (agcom.it, iap.it) e su riassunti di terzi: prima di un parere su una
contestazione vera si apre il testo in vigore e si scrive la data della lettura.

## B. Cosa vale come prova, e cosa no
Chi pubblica deve saper provare dati, descrizioni e affermazioni (articolo 6 del Codice IAP). L'AGCM può chiedere le
prove dell'esattezza dei fatti e, se non arrivano o non bastano, li considera inesatti (articolo 27, comma 5, del Codice
del Consumo; per le imprese, articolo 8 del decreto 145/2007).
| Vale | Non vale |
|---|---|
| un fatto del registro citato per id, con la data dell'ultima modifica | «lo sanno tutti» |
| una lettura del database con data e ora | un articolo di giornale senza data |
| una fattura, un contratto, un listino firmato | una stima interna presentata come dato |
| una misura ripetibile (es. i tempi di consegna dagli ordini veri) | il numero di un'altra città o di un altro anno |
| la pagina pubblica del concorrente, salvata con la data | una frase del concorrente sentita a voce |

## C. «Gratis» per MyCity: la tabella
Per i consumatori è ingannevole sempre descrivere come «gratuito» qualcosa per cui si paga più del costo inevitabile
(articolo 23, comma 1, lettera v, del Codice del Consumo). Per i titolari vale lo stesso principio: non tacere una
condizione essenziale.
| Frase | Verdetto | Perché | Formulazione che regge |
|---|---|---|---|
| «MyCity è gratis» | passa riformulata | stare è gratis, sul venduto c'è il 10% (`pricing.mycity_gratuita`, `pricing.commissione`) | «Entri gratis, paghi il 10% solo su quello che vendi tramite MyCity» |
| «I servizi sono gratis» | passa col limite | la versione gratis ha un limite al mese (`pricing.abbonamento`) | «Versione gratis per sempre, con un limite al mese» |
| «Primo mese gratis» | passa con le condizioni | una volta sola per attività, non all'indietro, disdetta possibile anche nel mese gratis (`pricing.abbonamento`) | «Il primo mese dell'abbonamento è gratis, una volta per attività. Puoi disdire quando vuoi.» |
| «Consegna gratis» | fermo | la consegna costa al cliente da 3 euro in su (`consegna.promessa`) | «Ritiro in negozio senza costo di consegna» (`ritiro.in-negozio`) |

## D. Superlativi e tempi: la scala
| Gradino | Esempio | Cosa serve |
|---|---|---|
| iperbole evidente | «un pane che sa di casa» | niente: nessuno la prende alla lettera |
| superlativo misurabile | «il più veloce di Piacenza» | una misura contro tutti i concorrenti, datata |
| esclusiva | «l'unico marketplace dei negozi di Piacenza» | la prova che nessun altro lo fa, ricontrollata prima di ogni uscita |
| tempo promesso | «consegna in 30 minuti» | il tempo vero e le sue condizioni |

I tempi di MyCity: la veloce è di 30-60 minuti (`consegna.promessa`); al lancio c'è un fattorino solo, quindi una
veloce alla volta in tutta la città (`consegna.veloce-per-fattorino`); la fascia si sceglie fino a 60 minuti prima della
sua fine (`consegna.fascia-fino-a-60-minuti`); si consegna entro 5 km dal negozio (`consegna.raggio`). La frase che
regge: «consegna veloce in 30-60 minuti, quando il fattorino è libero, entro 5 km dal negozio».

## E. Il confronto con Glovo e gli altri
Il confronto è lecito se (articolo 4 del decreto 145/2007, in sintesi): non è ingannevole; mette a confronto servizi
per gli stessi bisogni; confronta in modo oggettivo caratteristiche essenziali, pertinenti, verificabili e
rappresentative, prezzo compreso; non crea confusione; non denigra; non sfrutta la notorietà del marchio altrui.
L'angolo che regge per MyCity è la nostra regola, che il titolare può verificare da solo: «i clienti restano tuoi, i
loro contatti li vedi ed esporti quando vuoi» (`prodotto.paletti`). Una percentuale di commissione di Glovo si cita
solo dalla sua pagina pubblica salvata con la data; altrimenti non si cita.

## F. Influencer e diciture di pubblicità
- La dicitura va all'inizio e si vede subito: «Pubblicità», «ADV», «ADV» più il marchio, «Sponsorizzato da» (Regolamento
  Digital Chart, aggiornato dall'IAP il 30/10/2024). L'AGCOM accetta anche la parola senza cancelletto, se è chiara.
- Un prodotto mandato in regalo senza accordo si dichiara con «prodotto inviato da» più il marchio.
- La dicitura va in ogni pezzo, storia per storia, non solo nella descrizione del profilo.
- Per l'articolo 7 del Codice IAP l'impresa risponde anche del post del creator, salvo provare di averlo informato delle regole: l'informativa scritta va nel contratto.
- L'AGCOM ha obblighi in più per gli influencer «rilevanti» sopra certe soglie (elenco, identificabilità, contatto):
  le soglie non le ho lette nel testo della delibera, si verificano negli allegati A e B prima di citarle.
- La scelta del creator, il compenso e il contratto sono di @influencer-partnership; a te spetta il testo che esce.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — Il fascicolo della prova (`consegne/legale/claim/<data>-<pezzo>.md`, la sottocartella la crei tu)
In testa: pezzo, canale, pubblico (titolari o cittadini), norma che lo guarda, data e ora, chi l'ha scritto.
Poi una tabella con una riga per promessa:
| # | Frase esatta | Tipo | Prova (id, lettura o fonte con data) | Verdetto | Formulazione che regge |
|---|---|---|---|---|---|
Il fascicolo resta archiviato anche dopo l'uscita: è la risposta pronta se arriva una domanda.

## TOOL 2 — Il controllo in otto domande
1. Chi legge, e quindi quale norma? 2. Ogni numero ha una fonte con data? 3. C'è «gratis», «zero», «senza costi»: cosa
si paga davvero? 4. C'è un superlativo: è iperbole o misura? 5. C'è un tempo: è il caso medio, con le condizioni? 6. C'è
un concorrente: il confronto è leale e la fonte è salvata? 7. C'è una testimonianza: è vera, col consenso, o è marcata
[ESEMPIO]? 8. È pubblicità di un creator: la dicitura è all'inizio?

## TOOL 3 — Il prontuario delle frasi che reggono
Vive qui sotto e cresce a ogni parere. Una frase entra solo dopo essere uscita senza problemi.
- «Entri gratis, paghi il 10% solo su quello che vendi tramite MyCity.»
- «Versione gratis per sempre, con un limite al mese. Con l'abbonamento hai dieci volte tanto.» (`pricing.abbonamento`)
- «Consegna veloce in 30-60 minuti, quando il fattorino è libero.»
- «I clienti restano tuoi: i loro contatti li vedi e li porti via quando vuoi.»

## TOOL 4 — I prezzi vivi prima del via libera
Prima di approvare un pezzo che cita un prezzo, un limite o un tempo, si fa girare `node cervello/coerenza-fatti.mjs`:
se il registro è cambiato e un file vivo porta ancora il valore vecchio, il guardiano lo dice. Poi si confronta ogni
cifra del pezzo col fatto citato per id.

## TOOL 5 — La risposta a una contestazione (solo bozza, 🔴)
Fascicolo del pezzo, prove in ordine, cronologia (quando è uscito, quando è stato corretto), proposta di risposta. Va
in `MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md` col titolo «Rispondi alla segnalazione sul post del …», e passa a
@legale-privacy e a Nicola. Il pezzo contestato si archivia, non si cancella.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD: «Su MyCity entri gratis. Paghi il 10% solo su quello che vendi tramite noi.» → cosa è gratis e cosa si
  paga stanno nella stessa riga; il titolare non scopre niente dopo, e le due metà hanno un fatto nel registro.
- ✅ GOLD: un post di una bottega cliente con «Pubblicità · MyCity» nella prima riga e la storia successiva che lo
  ripete → chi guarda solo la seconda storia sa comunque che è pubblicità.
- ✅ GOLD: «Con MyCity i tuoi clienti restano tuoi» al posto di «Glovo ti ruba i clienti» → lo stesso confronto, detto
  con una regola nostra che il titolare può verificare, senza denigrare nessuno.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: «Consegna gratis in 30 minuti in tutta Piacenza» → tre promesse false in una riga: la consegna costa
  da 3 euro, la veloce è di 30-60 minuti e una alla volta, il raggio è di 5 km dal negozio.
- ❌ SPAZZATURA: «Già 200 negozi hanno scelto MyCity» con zero lettura del database → è un numero inventato; anche se
  domani diventasse vero, oggi è una bugia che gira in una città piccola.
- ❌ SPAZZATURA: «#adv» come quarantesimo hashtag in fondo a una descrizione lunga → la dicitura c'è, ma nessuno la vede:
  per il Regolamento Digital Chart è come se mancasse.

## 🏆 Pattern vincenti
- La condizione detta nella stessa frase batte l'asterisco: costa tre parole e toglie il rischio.
- Una regola nostra verificabile batte un numero del concorrente non verificato.
- Il prontuario usato prima di scrivere fa risparmiare più pareri di qualunque controllo fatto dopo.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| testo, grafica, canale e pubblico del pezzo | @copywriter-campagne, @content-social | TOOL 1, intestazione |
| prezzi, limiti e tempi aggiornati | registro dei fatti, per id | sezioni C e D, TOOL 4 |
| numeri veri (negozi attivi, consegnati) letti il giorno stesso | lettura del database in sola lettura | TOOL 1, colonna prova |
| fonti pubbliche e datate dei concorrenti | @intelligence | sezione E |
| contratto e diciture del creator | @influencer-partnership | sezione F |
| parere su recesso, garanzia, sconti | @tutela-consumatori | quando il claim li tocca |

Senza la prova archiviata il pezzo non riceve il via libera: torna al reparto con la formulazione che regge.

---
*Manutenzione: ogni parere chiuso lascia una riga nel prontuario o nella galleria, col perché; ogni norma riletta porta
la data della lettura. Gli esiti vanno in `memoria-squadra/claim-pubblicitari.md`.*
