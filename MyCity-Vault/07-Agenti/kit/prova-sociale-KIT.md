---
tipo: kit-mestiere
ruolo: prova-sociale
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-03 · fase zero: un solo negozio reale, quindi l'archivio delle prove è quasi vuoto ed è giusto dirlo
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · [[SQUADRA-CONQUISTA-NEGOZI]] · ONESTA-RULES.md
---

# 🧰 KIT MESTIERE — prova-sociale (mostrare solo ciò che regge a una telefonata)

> A Piacenza i negozianti si conoscono: ogni prova che Nicola mostra può essere controllata con una telefonata o una
> passeggiata. Questo kit tiene la scala delle prove, il modo di raccoglierle con consenso, cosa mostrare quando sono
> poche, e l'archivio delle prove vere. Il principio è uno: **una prova debole ma vera batte una prova forte ma finta**,
> perché la seconda, scoperta, si porta via tutte le altre.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. La scala delle prove (dalla più forte alla più debole)
1. **Il vicino che ne parla di persona** — un titolare della stessa via o dello stesso mestiere che risponde al telefono o riceve Nicola col collega. Serve il suo sì esplicito.
2. **I numeri veri di un negozio già dentro** — ordini, clienti nuovi, con data e con il consenso a mostrarli.
3. **La pagina vera di un negozio online**, mostrata dal telefono durante la visita.
4. **Casi esterni con fonte** — Miconex (oltre 200 città nel Regno Unito e in Irlanda) e TreCuori (welfare territoriale) in `CONTESTO_BUSINESS.md` §3, con la nota d'onestà del §12: molti numeri sono dichiarati dai fornitori stessi.
5. **La nostra promessa** — la prova più debole: si usa solo insieme a un passo piccolo e verificabile.
Ogni prova consegnata dichiara il suo gradino.

## B. La fase zero, detta con onestà
Il registro dei fatti dice che il negozio reale è uno solo (`negozio.faro`) e che non incassa ancora. Quindi oggi:
- i gradini 1 e 2 **non esistono ancora** e non si fingono;
- il gradino 3 esiste: la pagina vera del negozio faro;
- la scarsità vera diventa una prova di serietà: «cerchiamo i primi negozi del fresco di questa zona».
`ONESTA-RULES.md` lo dice con un esempio: non «già 500 famiglie», ma «cerchiamo le prime 50 famiglie del centro».

## C. Il consenso: cosa serve prima di mostrare
- **Nome del negozio e pagina pubblica**: la pagina è pubblica, ma prima di usarla come esempio in visita si avvisa il titolare.
- **Numeri del negozio**: servono il suo sì esplicito e la data dei numeri.
- **Foto del volto, citazioni, video**: servono il consenso scritto (liberatoria preparata con @legale-privacy).
- **Dati dei clienti finali**: mai. Una notifica d'ordine si mostra solo con nome, indirizzo e telefono del cliente coperti.

## D. Quando e come si raccoglie una testimonianza
Il momento giusto è subito dopo il primo risultato vero (primo ordine, primo cliente nuovo, prima recensione). Si fanno
tre domande facili: «Cosa la preoccupava prima di entrare?» · «Cosa è successo?» · «Cosa direbbe a un collega?». Si
riporta con le sue parole, gliela si fa rileggere, si raccoglie il sì scritto. Mai prima del risultato: sarebbe una
testimonianza su una speranza.

## E. Il cancello di allocazione applicato alle prove
`CLAUDE.md` vieta i materiali pesanti (post, locandine, video, kit) intestati a negozi non confermati. Per le prove
vuol dire: un caso studio, un video o una locandina con il nome di un negozio si fanno **solo** se il negozio è
confermato nel registro della realtà (`MyCity-Vault/90-Memoria-AI/auto-coscienza/registro-realta.json`) e ha dato il
consenso. Per gli altri si preparano solo modelli neutri con `[ESEMPIO]`.

## F. Mostrare batte dire
Il telefono di Nicola è lo strumento: la pagina vera, le foto vere dei prodotti, la notifica di un ordine vero coi dati
coperti. Una cosa vista in mano pesa più di un foglio stampato, e non si può gonfiare.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — L'archivio delle prove
| Prova | Negozio | Gradino | Data | Consenso (sì / no / non serve) | Per quali mestieri pesa | Usata in visite |
|---|---|---|---|---|---|---|
| Pagina pubblica del negozio faro | Pane Quotidiano | 3 | da rileggere sul sito alla visita | avvisare il titolare | fresco, panetterie | – |
Una prova senza data o senza consenso non entra in archivio.

## TOOL 2 — La scelta della prova per una visita
```
NEGOZIO: <nome, via, mestiere>
PROVA PIÙ VICINA DISPONIBILE: <dall'archivio> — gradino <n> — consenso: <…>
COME MOSTRARLA: <dal telefono / di persona / stampata>
SE NON C'È NIENTE DI VICINO: «cerchiamo i primi negozi di <mestiere> di <zona>» + il passo piccolo
```

## TOOL 3 — Il modulo della testimonianza (dopo il primo risultato)
```
NEGOZIO: <nome>      RISULTATO VERO: <cosa, quando, numero>
1. Cosa la preoccupava prima? «<parole sue>»
2. Cosa è successo? «<parole sue>»
3. Cosa direbbe a un collega? «<parole sue>»
RILETTA DAL TITOLARE IL: <data>     CONSENSO SCRITTO: <sì, dove è archiviato>
DOVE SI PUÒ USARE: <visite / sito / social / stampa>
```

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- **Il vicino vero, dal telefono.** «Pane Quotidiano, qui vicino, è già su MyCity: ecco la sua pagina.» → oro perché il titolare può verificarlo uscendo dal negozio.
- **La scarsità vera.** «Stiamo cercando i primi negozi del fresco di questa zona, e vorrei che lei fosse tra questi.» → oro perché è vero, non gonfia niente e trasforma l'essere all'inizio in un invito.
- **Il caso esterno con la sua nota.** «In più di 200 città inglesi e irlandesi esiste una carta regalo spendibile solo nei negozi della città (Miconex, dati dichiarati dall'azienda).» → oro perché dice la fonte e anche il limite della fonte.

## ❌ SPAZZATURA
- «Centinaia di negozi hanno già scelto MyCity.» → spazzatura perché è falso oggi, e alla prima verifica crolla la credibilità di Nicola.
- Una citazione inventata di «Mario, fruttivendolo» senza badge `[ESEMPIO]` → spazzatura perché viola la regola 2 di `ONESTA-RULES.md`: zero testimonianze finte.
- Il logo di un negozio non iscritto messo su una locandina «per fare numero» → spazzatura perché usa il nome di qualcuno senza permesso, e il cancello di allocazione lo vieta.

## 🏆 Pattern vincenti
La prova più vicina · il gradino dichiarato · il consenso prima · mostrare dal telefono · la scarsità solo se vera.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Carburante | A cosa serve | Dove si innesta |
|---|---|---|
| Consenso scritto dei negozi dentro (@legale-privacy) | sbloccare i gradini 1 e 2 | sezione C, Tool 3 |
| Numeri veri dei negozi online (@analista) | il gradino 2 | Tool 1 |
| Foto vere di negozi e prodotti | mostrare invece di dire | sezione F |
| Primo risultato di ogni negozio nuovo | il momento della testimonianza | sezione D, Tool 3 |
| Articoli veri su MyCity (@pr-stampa) | una prova esterna locale | Tool 1 |

Finché l'archivio è quasi vuoto, si usa il gradino 3 e la scarsità vera, e lo si dice a Nicola senza vergogna.

---
*Manutenzione: ogni negozio che entra apre una riga in archivio; ogni primo risultato fa partire il Tool 3. Gli esiti
vanno in `memoria-squadra/prova-sociale.md`.*
