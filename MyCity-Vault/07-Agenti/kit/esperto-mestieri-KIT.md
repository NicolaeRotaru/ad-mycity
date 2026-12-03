---
tipo: kit-mestiere
ruolo: esperto-mestieri
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-03 · schede di partenza: orari e dolori da confermare negozio per negozio
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · [[SQUADRA-CONQUISTA-NEGOZI]] · CONTESTO_BUSINESS.md §6
---

# 🧰 KIT MESTIERE — esperto-mestieri (la giornata vera di ogni bottega)

> Ogni mestiere ha il suo orologio, la sua stagione e il suo dolore più caro. Questo kit tiene una scheda per
> mestiere, scritta come la scriverebbe un agente di commercio che entra in quei negozi da vent'anni: quando passare,
> cosa gli fa perdere soldi, cosa proporre per primo, cosa non promettere. Le schede sono di partenza: ogni visita di
> Nicola le corregge.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Le quattro famiglie di mestieri e il loro primo valore
Dal calendario di ingresso (`strategia.segmenti-onboarding` nel registro dei fatti) e da `CONTESTO_BUSINESS.md` §6:
| Famiglia | Mestieri | Dolore più caro | Cosa gli servirebbe |
|---|---|---|---|
| **Fresco** | frutta e verdura, panetterie, gastronomie, macellerie | invenduto deperibile, ore morte | recupero dell'invenduto, richiamo dei clienti, ordini con una data (non ci sono ancora) |
| **Servizi su appuntamento** | estetiste, parrucchieri, ottiche | buchi in agenda, appuntamenti saltati | appuntamenti con promemoria (non ci sono ancora), recupero dei clienti persi |
| **Regali** | enoteche, fiorai, cartolerie, pasticcerie | stagionalità, picchi concentrati | ordini per le ricorrenze, regali aziendali |
| **Tutti gli altri** | bar, ristoranti, artigiani (`strategia.cliente-core`) | dipende: si chiede | la vetrina e il ritiro in negozio, poi si vede |
La quarta colonna è il bisogno del mestiere, non il listino di MyCity. Cosa si può proporre oggi lo dice `negozi.prima-ondata`:
prenotazioni, caparra e busta di fine giornata sono fuori dalla prima ondata, quindi si ascoltano ma non si promettono.
Oggi si parte dal fresco vicino al negozio faro (`negozi.ingresso`): le schede del fresco sono le più curate.

## B. L'orologio: quando si passa e quando no
Regola generale: **mai nell'ora di punta, mai nella settimana più piena della stagione, sempre in un'ora morta**.
Un titolare interrotto mentre serve ascolta la metà e ricorda il fastidio. Le ore indicate nelle schede (sezione E)
sono tipiche: le note di Nicola dopo ogni visita le sostituiscono con quelle vere di quel negozio.

## C. Scontrino, margine e cosa regge la consegna
- Uno scontrino di pochi euro (il pane del giorno, il caffè) **non regge una consegna singola**: lì si propone il ritiro in negozio o l'ordine grande (il vassoio, la spesa della settimana).
- Un prodotto deperibile o fragile (gelato, pane caldo, fiori recisi) regge solo vicino e in fretta: prima di proporlo si sente @operations.
- Il margine **non si indovina e non si inventa**: si chiede al titolare o si scrive «da chiedere». Il conto lo fa @business-case-negozio.

## D. Il gergo come lasciapassare
Usare la parola del mestiere dice «so cosa fai». Esempi: il **banco** e il **retrobottega**; i **panettoni** e le **colombe**
delle feste; l'**agenda** dell'estetista e i **buchi** in agenda; la **resa** e l'invenduto; il **taglio** in macelleria; la
**composizione** del fiorista. Una parola sbagliata dice il contrario: «e-commerce», «omnicanale», «digital» non si
dicono a nessun mestiere.

## E. Le schede mestiere (una per tipo di attività)
**Panetteria / forno.** Ore piene: dall'apertura a metà mattina, e un picco prima di pranzo. Ore morte: primo
pomeriggio. Stagione: Natale (panettoni), Pasqua (colombe). Dolore: il pane che avanza la sera, le
telefonate per gli ordini. Proporre per primo: gli ordini dal sito col ritiro in negozio, che tolgono fila e
telefonate sotto le feste; «finito per oggi» con un tocco quando il pane è finito. Non promettere: la consegna del
pane del giorno, le ordinazioni con data, la torta su prenotazione (non ci sono ancora).

**Macelleria.** Ore piene: venerdì e sabato, le mattine prima dei festivi. Ore morte: martedì e mercoledì pomeriggio.
Stagione: Natale, Pasqua, la stagione delle grigliate. Dolore: il foglio dove segna i tagli chiesti per le feste, il
cliente giovane che compra al supermercato. Proporre per primo: gli ordini dal sito col ritiro in negozio, e la lista dei suoi
clienti da scaricare. Non promettere: le prenotazioni dei tagli con data e la caparra (non ci sono ancora), consegne
senza catena del freddo (→ @food-safety).

**Frutta e verdura.** Ore piene: mattina presto e sabato. Ore morte: metà pomeriggio, dopo la riapertura (molti chiudono dalle 13 alle 16:30: si controlla l'orario di quel negozio). Stagione: tutto l'anno, coi
prodotti di stagione come aggancio. Dolore: l'invenduto che deperisce in due giorni. Proporre per primo: la cassetta
mista di stagione ordinata dal sito, col ritiro in negozio o la consegna nella fascia scelta. Non promettere: la busta di fine
giornata, la cassetta che torna da sola ogni settimana, i richiami ai clienti (non ci sono ancora), prezzi fissi online su
merce che cambia ogni giorno.

**Gastronomia.** Ore piene: prima di pranzo e prima di cena, la domenica mattina. Ore morte: metà pomeriggio.
Stagione: feste, pranzi della domenica. Dolore: piatti pronti invenduti, cliente che non passa più perché lavora.
Proporre per primo: il vassoio ordinato dal sito e il ritiro in negozio. Non promettere: i piatti prenotati per un
giorno preciso (non ci sono ancora), tempi di consegna da piattaforma.

**Pasticceria.** Ore piene: domenica mattina, vigilie. Ore morte: lunedì e martedì pomeriggio. Stagione: Natale,
Pasqua, festa della mamma, matrimoni e comunioni. Dolore: gli ordini concentrati in pochi giorni, le telefonate. Proporre
per primo: gli ordini dal sito col ritiro in negozio per quello che è in vetrina. Non promettere: le torte con una
data di ritiro lontana (non ci sono ancora), consegne di dolci fragili lontano.

**Estetista / parrucchiere.** Ore piene: sabato, sera dopo il lavoro, i giorni prima delle feste. Ore morte: metà
mattina nei giorni feriali. Stagione: prima dell'estate, prima di Natale. Dolore: buchi in agenda, appuntamenti
saltati, clienti che spariscono. Proporre per primo: la vetrina col listino e la lista delle clienti da richiamare. Non
promettere: la prenotazione con promemoria (non c'è ancora), di «riempire l'agenda» senza un numero vero.

**Fiorista.** Ore piene: vigilie di San Valentino, festa della mamma, Ognissanti, sabato mattina. Ore morte: lunedì.
Dolore: i picchi concentrati e i fiori invenduti. Proporre per primo: gli ordini delle ricorrenze con ritiro o
consegna vicina. Non promettere: consegne di fiori recisi in ore lunghe.

**Enoteca.** Ore piene: venerdì sera, sabato, dicembre. Ore morte: mattina dei giorni feriali. Dolore: la stagionalità
di Natale, la concorrenza dei grandi siti. Proporre per primo: le confezioni regalo, i regali aziendali. Non
promettere: consegne di alcolici senza le regole di vendita (→ @marketplace-policy).

**Bar.** Ore piene: colazione e pausa pranzo. Ore morte: metà pomeriggio. Dolore: lo scontrino basso, le ore vuote del
pomeriggio. Proporre per primo: la vetrina, e i vassoi per gli uffici ordinati dal sito con la consegna nella fascia scelta. Non promettere: la
consegna del singolo caffè.

## F. Le tre domande da esperto per un mestiere nuovo
Quando arriva un mestiere che il kit non ha (ottica, ferramenta, calzolaio): «Qual è il giorno più pieno e quello
più vuoto?» · «Cosa le avanza o le resta fermo più spesso?» · «Cosa le chiedono i clienti che lei oggi non riesce a
dare?». Dalle tre risposte nasce la scheda nuova, da aggiungere qui sotto la sezione E.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — Il foglio mestiere per una visita
```
NEGOZIO: <nome, via>          MESTIERE ESATTO: <es. gastronomia con laboratorio>
QUANDO PASSARE: <giorno e ora morta> — QUANDO NO: <ore e giorni pieni>
STAGIONE ADESSO: <cosa sta arrivando nelle prossime 4 settimane>
DOLORE PIÙ CARO: <uno>
PRODOTTO DA METTERE PER PRIMO: <quello che regge ritiro o consegna>
UNA FRASE NEL SUO GERGO: «<…>»
COSA NON PROMETTERE: <…>
```

## TOOL 2 — Il controllo «regge?» prima di proporre un prodotto
Tre domande: lo scontrino copre la consegna o serve il ritiro? Il prodotto viaggia senza rovinarsi? Ci sono regole
sanitarie o di vendita da rispettare? Una risposta incerta = si chiede a @operations o @food-safety prima della visita.

## TOOL 3 — Il calendario delle finestre (si guarda a inizio mese)
Le finestre dicono **quando** un mestiere ascolta, non cosa vendergli: si propone solo quello che c'è nella prima
ondata (`negozi.prima-ondata`). Ordinazioni con una data, prenotazioni e caparra non ci sono ancora.
| Mese | Mestieri che ascoltano di più | Cosa proporre |
|---|---|---|
| novembre-dicembre | panetterie, pasticcerie, macellerie, enoteche, fiorai | ordini dal sito col ritiro, per quello che è già in vetrina; i regali delle feste |
| gennaio-febbraio | fiorai (San Valentino), estetiste (ripresa) | ricorrenze, recupero clienti |
| marzo-aprile | pasticcerie e macellerie (Pasqua), estetiste | ordini dal sito col ritiro sotto Pasqua |
| maggio-giugno | fiorai (festa della mamma), estetiste (estate) | ricorrenze, agenda piena prima delle ferie |
| settembre-ottobre | fresco, servizi su appuntamento | rientro, richiamo dei clienti |

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- **Fornaio a dicembre.** «Passa nell'ora morta del pomeriggio, dopo aver controllato l'orario di quel forno: molti riaprono alle 16:30 o alle 17. Apri dalla fila dei panettoni: "quanta gente aspetta al banco a dicembre? Chi ordina dal sito paga prima e passa solo a ritirare".» → oro perché l'ora, il prodotto e il dolore sono quelli veri della stagione, e propone solo ciò che c'è già.
- **Macelleria a metà settimana.** «Mercoledì pomeriggio. Apri dal foglio delle feste: "il cappone glielo chiedono già adesso, e lei lo segna su un foglio?". Poi proponi solo l'ordine dal sito col ritiro in negozio.» → oro perché parte da un gesto che il macellaio fa già, e non promette le prenotazioni con data, che non ci sono ancora.
- **Estetista.** «Martedì alle 11. Apri dai buchi: "quante clienti non vede da più di tre mesi?"» → oro perché fa contare a lei il dolore, invece di dirglielo.

## ❌ SPAZZATURA
- «Il bar riceverà ordini a domicilio di caffè e cornetti.» → spazzatura perché lo scontrino non regge la consegna: il barista capisce subito che non conosci il suo mestiere.
- «Passare sabato mattina dal macellaio per presentare MyCity.» → spazzatura perché è l'ora più piena della settimana: la visita lascia solo fastidio.
- «Il settore panificazione ha margini del 40%.» → spazzatura perché è un numero senza fonte, e il fornaio sa il suo margine meglio di noi.

## 🏆 Pattern vincenti
L'ora morta · il dolore della stagione · il prodotto che regge · la parola del mestiere · la promessa piccola e vera.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Carburante | A cosa serve | Dove si innesta |
|---|---|---|
| Note di Nicola su orari e banco | ore vere al posto di quelle tipiche | sezione E, Tool 1 |
| Scontrino e prodotti più venduti, dal titolare | cosa regge la consegna | sezione C, Tool 2 |
| Prodotti che vendono sul marketplace (@analista) | il prodotto da mettere per primo | Tool 1 |
| Recensioni dei negozi della categoria | dolori e lodi ricorrenti | sezione E |
| Eventi e mercati di Piacenza (@intelligence) | le finestre locali | Tool 3 |

Finché manca, la scheda resta quella tipica e porta la scritta «da confermare alla visita».

---
*Manutenzione: dopo ogni visita la scheda del mestiere si corregge con un dettaglio vero; a inizio mese si guarda il
Tool 3. Gli esiti vanno in `memoria-squadra/esperto-mestieri.md`.*
