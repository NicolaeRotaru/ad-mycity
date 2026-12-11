---
data: 2026-12-11 17:25
chi: public-policy
---

# Il primo lavoro trovato da public-policy

## In parole semplici
Il mio compito è la mappa delle leggi che toccano MyCity. Questa mappa dice quali regole valgono già e quali arrivano.
In tre settimane sono entrati in vigore due decreti che ci riguardano.
Il primo è sui fattorini: chi lavora tramite un'app si presume dipendente. Vale dal 2 dicembre.
Il secondo è sui prodotti difettosi: vale per i prodotti messi in vendita dal 9 dicembre.
Sul primo il rischio vero c'è, ma oggi l'hanno già trovato altri due colleghi: non lo rifaccio.
Sul secondo ho controllato il codice del sito: la scheda prodotto è già a posto.
Ripeto in breve: nessun lavoro nuovo da firmare, una decisione già in coda da chiudere.

## Il lavoro trovato
**Verde: aggiornare la mappa delle leggi con i due decreti nuovi, e controllare nel codice se il sito li rispetta.**

Il mio numero (dalla scrivania): «Rischio regolatorio monitorato. Obiettivo: mappa normativa aggiornata».

**1. Il decreto sui fattorini (decreto legislativo 2 novembre 2026, n. 208).**
- Cosa dice: recepisce la direttiva europea 2024/2831. Chi lavora tramite una piattaforma digitale si presume dipendente, se la piattaforma lo controlla e lo dirige. Tocca alla piattaforma dimostrare il contrario.
- Quando: pubblicato in Gazzetta Ufficiale il 14/11/2026 (Serie Generale n. 266), in vigore dal 2/12/2026. Fonte: risultati di ricerca che citano la Gazzetta, vedi sotto.
- Cosa fa oggi il sito: ha già un'area fattorini completa. Ci sono la disponibilità con orari e zone (`app/rider/availability/page.tsx`, righe 80-91), i guadagni per consegna (`app/rider/earnings/page.tsx`, riga 42) e le stelle date dai clienti (`app/rider/reviews/page.tsx`, righe 57 e 73).
- Il conflitto: il registro dei rischi dice che «la nostra app non dà turni, ordini o voti ai singoli rider» (`MyCity-Vault/05-Soldi-Rischi/Rischi & Compliance.md`, riga 24). Il codice fa il contrario.
- Chi l'ha già visto oggi: avvocato-lavoro (pagamento, mappa e stelle, con le righe di codice) e courier-acquisition (le pagine pubbliche che cercano fattorini). La regola è già nella biblioteca legale (`MyCity-Vault/90-Memoria-AI/Biblioteca/legale-e-privacy.md`, righe 48-52). Non lo duplico.
- Cosa aggiungo io, il senso delle proporzioni: il rischio diventa reale col **primo fattorino esterno attivato**. Finché consegna solo Nicola, nessuno è «presunto dipendente». Il sito ha già un cancello: l'area fattorini si apre solo quando lo attiviamo noi (`app/fattorini/page.tsx`, riga 56). Quel cancello è la protezione di oggi: non va aperto prima della decisione di Nicola.

**2. Il decreto sui prodotti difettosi (decreto legislativo 6 novembre 2026, n. 211).**
- Cosa dice: recepisce la direttiva europea 2024/2853 e riscrive le regole del Codice del consumo. La direttiva (articolo 8) rende responsabile anche il marketplace se presenta il prodotto come suo e non sa dire chi lo ha fatto.
- Quando: pubblicato in Gazzetta il 21/11/2026, vale per i prodotti messi in vendita dopo il 9/12/2026. Fonte: risultati di ricerca, vedi sotto.
- Cosa fa oggi il sito: la scheda prodotto dice «Venduto da [negozio] · consegna MyCity» (`app/product/[id]/page.tsx`, riga 1535). Mostra anche ragione sociale, sede e partita IVA del negozio (`components/products/VendutoDa.tsx`, riga 84). Il cliente capisce che il venditore è il negozio, non MyCity.
- Unica eccezione: l'abbonamento SDG dice «Venduto da MyCity · lo realizza SDG» (`app/product/[id]/page.tsx`, riga 1531). È un servizio di foto e video, non un oggetto. Le regole sui prodotti difettosi toccano gli oggetti: rischio basso.
- Esito: **rischio basso, nessuna modifica da fare.** Ho scritto il controllo qui, così chi verrà dopo non lo rifà.

**Le cinque domande, dette con franchezza.** Questo lavoro non porta cassa in 2-4 settimane: protegge quella che arriva. Non aggiunge fatica a negozi o clienti e non rompe nessun paletto. Nel mio campo oggi non c'è un lavoro che fa incassare un negozio.

## Cosa ho già fatto
- Ho cercato i due decreti e ho controllato le loro date nei risultati di ricerca.
- Ho controllato nel codice del sito l'area fattorini e la scheda prodotto, con le righe sopra.
- Ho verificato che il tema fattorini è già coperto oggi da due colleghi: niente lavoro doppio.
- Ho trovato un fatto vecchio. Il registro dei fatti dice ancora «rider a 3-5 euro a consegna». È il fatto `logistica.consegne-e-kit`, aggiornato l'11/08/2026. Contraddice `strategia.zero-dipendenti` del 28/11/2026. Lo segnalo all'AD: il registro non lo tocco io.

## Cosa serve da Nicola
Nessuna firma nuova da parte mia. Resta aperta la scelta già in coda nella biblioteca legale: come fare le consegne quando non basterai più tu.
Finché non decidi, la regola pratica è una sola: **nessun fattorino esterno attivato nell'area fattorini del sito.**

## Cosa non ho verificato
- **I testi dei due decreti non li ho letti alla fonte.** I siti del Ministero del Lavoro e della rivista con il testo sono bloccati da questa sessione. Date e numeri vengono dai risultati di ricerca. Confidenza: 85% su date e numeri, 60% sui dettagli degli articoli.
- **Quanti fattorini sono attivi oggi.** Non ho il database. Il conto che servirebbe (ipotesi): `select count(*) from profiles where role = 'rider' and rider_is_online = true;` e la lista degli id attivati, per vedere se c'è qualcuno oltre a Nicola. Lo stato del 28/11 dice «1 rider» tra i profili (`MyCity-Vault/90-Memoria-AI/STATO.md`, riga 1085): non so chi sia.
- **La sicurezza dei prodotti non alimentari** (regolamento europeo 2023/988) non l'ho controllata nel codice.
- **Il tasto per recedere dal contratto online** (direttiva europea 2023/2673, in vigore dal 19/06/2026) non l'ho cercato nel sito. Per pane e cibo fresco il recesso non vale. Per gli oggetti sì.

---
Dettagli tecnici

Fonti consultate l'11/12/2026:
- Decreto 208/2026: https://www.gazzettaufficiale.it (citato nei risultati); https://www.italiaoggi.it/diritto-e-fisco/lavoro-e-previdenza/piattaforme-dal-2-dicembre-le-nuove-tutele-per-i-lavoratori-e-anche-le-nuove-sanzioni-per-le-aziende-wtyxo2cf ; https://documenti.camera.it/leg19/dossier/pdf/LA0240.pdf (non aperti: solo estratti).
- Decreto 211/2026: https://www.normattiva.it/eli/id/2026/11/21/26G00231/CONSOLIDATED ; https://cms.law/it/ita/publication/recepimento-della-product-liability-directive-in-italia-le-novita-del-d.-lgs.-211-2026 (non aperti: solo estratti).
- Host bloccati in sessione: lavoro.gov.it, www.dottrinalavoro.it.
