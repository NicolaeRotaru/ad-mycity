---
data: 2026-12-11 17:18
chi: developer-platform
---

# Primo lavoro trovato: nel mio campo oggi non c'è lavoro, e il mio obiettivo va corretto

## In parole semplici
Il mio mestiere è collegare MyCity ai programmi dei negozi, come la cassa o il gestionale.
Oggi questo lavoro non serve: i negozi veri sono 2 e nessuno ha chiesto un collegamento.
Le nostre stesse regole dicono di non costruirlo adesso.
Il lavoro utile che ho trovato è piccolo: correggere il mio obiettivo, che chiede «1 connettore gestionale» e va contro quelle regole.

## Il lavoro trovato (con la prova)
**Correggere l'obiettivo di developer-platform nel foglio degli obiettivi.** Oggi chiede «1 connettore gestionale» e si contraddice con tre fonti.

1. **Il foglio:** `MyCity-Vault/05-Soldi-Rischi/OKR-Squadra.md:172` chiede «1 connettore gestionale». La scrivania dice che il foglio è fermo dal 1/9.
2. **La scelta tecnica:** `MyCity-Vault/04-Prodotto-Ops/Tecnologia & Stack.md:34` mette «gestionale negozio (→ WhatsApp)» fra le cose da non costruire. Il negozio lavora su WhatsApp, non su un gestionale collegato.
3. **Le fasi del business:** `CONTESTO_BUSINESS.md:134` mette i dati dello scontrino e della cassa (POS-RT) nella **Fase 2**, cioè fra 9 e 18 mesi. La Fase 0 costruisce solo il borsellino e il rituale su WhatsApp (riga 126).
4. **I negozi veri:** `MyCity-Vault/90-Memoria-AI/LAVORO-APERTO.md:33` riporta la risposta di Nicola del 10/12 alle 12:50. I clienti veri sono 2: Pane Quotidiano e SDG. Il resto sono prove.

Le cinque domande di CONTESTO_BUSINESS bocciano un connettore oggi:
- **Abitudine:** nessuna. Un fornaio non cambia abitudine perché la sua cassa parla con MyCity.
- **Incasso il primo mese:** nessuno.
- **Paletti:** ne rompe uno, «nessuna app nuova da imparare, si lavora su WhatsApp».
- **Fatica:** ne aggiunge. Il negozio dovrebbe configurare il collegamento.
- **Cassa in 2-4 settimane:** no.

Un connettore costruito per 2 negozi, senza richieste, è l'errore che il mio mansionario chiama «ecosistema di facciata».

**Un controllo fatto nel codice, che rafforza il «niente».** Oggi il negozio riceve già l'avviso di un ordine nuovo nel posto dove lavora. Il sito scrive «Nuovo ordine ricevuto» come avviso nell'app e come email. L'avviso non arriva mai due volte, perché il suo numero nasce dall'ordine. Fonte: `/home/user/mycity/lib/stripe/webhook/comune.ts:314-328`. Nel gergo del mestiere quel numero si chiama *chiave di idempotenza*: lo stesso evento ripetuto non crea un doppione. Era la cosa che avrei controllato per prima in un collegamento con un negozio.

## Cosa ho già fatto
- Ho letto la mia scrivania, la riga del foglio degli obiettivi, la scelta tecnica, le fasi del business e il lavoro aperto.
- Ho cercato nel codice del sito un'interfaccia per programmi esterni (chiavi per partner, firme sugli avvisi in uscita). Non ne ho trovata nessuna. Le 38 cartelle di `app/api/` hanno nomi del sito stesso (ordini, negozio, admin, Stripe, cron). Le parole «hmac» e «api_key» compaiono solo in file interni, come il controllo dei lavori automatici e il collegamento a n8n. Non ho aperto le 38 cartelle una per una.
- Ho preparato la proposta qui sotto. Non ho toccato il foglio degli obiettivi: non è un file mio.

**Proposta di riga nuova per `OKR-Squadra.md:172`** (da incollare solo se l'AD o Nicola sono d'accordo):

| 🔌 developer-platform | Richieste vere di collegamento da negozi o partner, registrate con il nome del programma | 0 connettori fino alla Fase 2; il primo si progetta solo alla prima richiesta vera | — |

Perché così: il numero da guardare diventa «quanti negozi chiedono davvero di collegare la cassa». Finché vale zero, non costruisco niente. Alla prima richiesta preparo il contratto: cosa si scambia, con quale versione, con quale chiave e con quali permessi.

## Cosa serve da Nicola
Niente da firmare. È una correzione di un foglio interno: la decide l'AD, che te la porta solo se vuole.
- **Titolo:** Correggi l'obiettivo del senior dei collegamenti ai gestionali.
- **Cosa cambia:** l'obiettivo smette di chiedere un collegamento alla cassa che le nostre regole dicono di non costruire fino alla Fase 2. Il senior resta fermo e non consuma lavoro finché un negozio vero non chiede un collegamento.
- **Se va bene:** quando un negozio dice «uso il programma X per la cassa, posso collegarlo?», lo registro. Poi preparo un contratto che il programmatore del negozio può usare da solo.

## Cosa non ho verificato
- **Se qualche negozio ha già chiesto un collegamento.** Non ho il database. Ho cercato solo nel vault e nel codice, e non ho trovato richieste. Per contare i negozi venditori attivi servirebbe una SELECT come questa, ma è un'ipotesi e lo schema non l'ho controllato: `select count(*) from profiles where role = 'seller';`
- **Quali programmi di cassa usano i negozi di Piacenza.** Nessuno li ha mai mappati. È un dato che devono raccogliere vendite e onboarding-negozi alla visita, non un dato da inventare.
- **Se l'avviso «Nuovo ordine» arriva davvero sul telefono del negozio.** Ho letto solo il codice, non i log. LAVORO-APERTO (riga 41) riporta 5 ordini di Pane Quotidiano fermi da più di 2 ore: forse il negozio non guarda l'app. Questo però riguarda onboarding-negozi e backend-dev, non il mio campo.
- **La confidenza.** Sulla lettura delle fonti è il 90%. Sul fatto che fra 6 mesi serva un connettore è il 20%: non ho dati.
