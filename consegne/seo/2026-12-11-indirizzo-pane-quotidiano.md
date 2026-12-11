---
data: 2026-12-11 12:22
autore: seo
lavoro: t-929ea1
colore: giallo
negozio: Pane Quotidiano (unico negozio reale del marketplace)
---

# Un indirizzo solo per Pane Quotidiano

## In parole semplici
Google mette un negozio nella mappa solo se trova lo stesso indirizzo dappertutto.
Oggi sul marketplace Pane Quotidiano ha il CAP 29100, che è il vecchio CAP unico di tutta Piacenza.
Le altre botteghe della stessa via, nelle schede trovate online, usano 29121.
Il CAP giusto è quasi certamente 29121, ma per il civico 25 nessuna fonte aperta da qui lo dice in modo diretto.
In breve: correggere si può, ma prima serve una conferma dal negozio, un minuto di lavoro.

## Cosa cambia per te
Se l'indirizzo è uguale ovunque, Google si fida di più della scheda del negozio.
Esempio: chi cerca «pane via Calzolai Piacenza» ha più probabilità di vedere Pane Quotidiano nei tre risultati con la mappa.
Oggi il marketplace dice 29100 e le schede vicine dicono 29121: per Google sono due segnali che non combaciano.

## Cosa devi fare
- Alla prossima telefonata o visita chiedi al negozio che CAP c'è su scontrino, fattura o visura camerale.
- Se dice 29121, cambia il campo «indirizzo del negozio» dal pannello admin con la riga canonica qui sotto.
- Poi chiedi al titolare di scrivere lo stesso indirizzo sulla scheda Google, se la scheda esiste ed è sua.
L'ultimo passo è il più importante: la scheda Google pesa più del sito sulla mappa.

## Cosa non ho verificato
- Il CAP del civico 25 preciso. Le due schede con 29121 sono dei civici 6 e 14, lette solo nei riassunti della ricerca web.
- Nessuna pagina l'ho aperta davvero: tuttocitta.it e distanzechilometriche.net sono bloccati dalla rete di questa sessione.
- Il cerca-CAP ufficiale di Poste Italiane non l'ho provato.
- La scheda Google di Pane Quotidiano non l'ho vista. La ricerca web di questa sessione non trova nessuna scheda del negozio con quel nome.
- Se il negozio ha un sito suo, una pagina Facebook o Instagram: nel vault non c'è traccia, e Instagram da qui è bloccato.

---

## L'indirizzo canonico proposto
**Via Calzolai, 25 – 29121 Piacenza (PC)**

Stato: proposta forte, non ancora confermata per il civico 25.
Diventa definitiva con una sola conferma del negozio (scontrino, fattura o visura).
Se il negozio dice un altro CAP, vale quello del negozio e questa riga si corregge.

## Le prove sul CAP, una per una

| Fonte | Cosa dice | L'ho aperta davvero? |
|---|---|---|
| [Cylex, Il The delle 5](https://www.cylex-italia.it/piacenza/il-the-delle-5-13773567.html) | Via Calzolai 6, CAP 29121 | No, solo il riassunto della ricerca web |
| [Virgilio aziende, spaccio Serafini](https://aziende.virgilio.it/prosciuttificio/piacenza-pc/icserafini-pc-4a51ca05-b06d-4981-a2a3-1c808b50285c) | Via Calzolai 14, CAP 29121 | No, solo il riassunto della ricerca web |
| [Distanze chilometriche, via Calzolai](https://distanzechilometriche.net/mappa/piacenza/via-calzolai/) | La via sta nei CAP 29121–29122 del comune | No: sito bloccato dalla rete della sessione |
| [Tuttocittà, via Calzolai](https://www.tuttocitta.it/mappa/piacenza/via-calzolai) | Il riassunto dice che la pagina non riporta il CAP | No: sito bloccato dalla rete della sessione |
| Ricerca «Pane Quotidiano via Calzolai Piacenza» | Nessuna scheda del negozio trovata | Ricerca web, non Google |
| Database del marketplace, letto dall'AD alle 12:22 | «Via Calzolai, 25, 29100 Piacenza PC»; campi CAP e città d'impresa vuoti | Sì, dall'AD |

Forza della prova: **media**.
Due schede su due della stessa via dicono 29121, e nessuna fonte trovata dice 29122 per un civico preciso.
L'intervallo di Distanze chilometriche sembra l'intervallo dell'intero comune, non della via: è un'ipotesi mia.
Il 29100 invece è il CAP generico vecchio di Piacenza: non identifica la zona, quindi va tolto comunque.

## I quattro posti

| Posto | Cosa c'è oggi | Cosa va scritto | Chi lo può cambiare |
|---|---|---|---|
| Marketplace (campo `store_address`) | Il testo letto dall'AD, col CAP 29100 | La riga canonica qui sopra | Nicola dal pannello admin, oppure il negoziante dalla sua area venditore |
| Scheda Google del negozio | Non verificata (vedi «Cosa non ho verificato») | La riga canonica, col nome identico all'insegna | Solo chi ne è proprietario. Nel vault la rivendicazione della scheda col fornaio è ancora aperta |
| Sito | Il negozio non ha un sito suo nel vault. La pagina del negozio su MyCity prende il testo dal campo del marketplace | Si sistema da sola quando cambia il campo. In più va corretto il codice dei dati per Google (sotto) | Il campo: Nicola. Il codice: @frontend-dev, in un ramo separato |
| Social | Del negozio: nessun profilo registrato nel vault. Le bozze MyCity scrivono «Via Calzolai» senza CAP | Niente da correggere ora. Se il negozio ha un profilo, lo stesso indirizzo | Il titolare per i suoi profili; Nicola per quelli di MyCity |

Nota sul sito di MyCity: una consegna del 7/11 proponeva `postalCode: 29100` nei dati per Google.
Con questa verifica quel numero diventa 29121, dopo la conferma del negozio.
File: `consegne/accoglienza-negozi/2026-11-07-pane-quotidiano/07-google-e-ricerca.md`, riga 54. Non l'ho modificato.

## Il difetto nei dati per Google (proposta, codice non toccato)
La pagina del negozio manda a Google un indirizzo scritto male.
Mette via, civico, CAP e città tutti nel campo «via», e il campo CAP resta vuoto.
Google così fatica a capire in che zona sta il negozio: il CAP è uno dei pezzi che confronta con la scheda Maps.

**Dettagli tecnici**

Oggi in `app/store/[id]/page.tsx` righe 100-106: `PostalAddress` con `streetAddress` = stringa intera di `store_address`, `addressLocality: 'Piacenza'`, senza `postalCode`, `addressRegion`, `addressCountry`.

Correzione proposta per @frontend-dev, in un ramo, colore giallo:
1. Se `business_address` e `business_zip` sono pieni, usare quelli.
2. Altrimenti spezzare `store_address`: CAP = primo gruppo di 5 cifre (`/\b(\d{5})\b/`); via = il testo prima del CAP, senza la virgola finale.
3. Output atteso per Pane Quotidiano dopo la correzione del campo:
   `streetAddress: "Via Calzolai, 25"`, `postalCode: "29121"`, `addressLocality: "Piacenza"`, `addressRegion: "PC"`, `addressCountry: "IT"`.
4. Se nel testo il CAP non c'è, non inventarlo: niente `postalCode`.
5. Collaudo: Rich Results Test sulla pagina del negozio, zero avvisi sull'indirizzo.

Altri due punti minori:
- `app/layout.tsx:223`: il `PostalAddress` di MyCity non ha CAP. Va aggiunto solo quando c'è un indirizzo vero dell'azienda; non lo conosco.
- `components/LocationPill.tsx:14`: un commento cita «Piacenza 29100». È solo un commento, non va a Google; da allineare quando si tocca il file.

Metrica di successo: entro 4 settimane dalla correzione, il Rich Results Test non segnala avvisi sull'indirizzo.
La scheda Google e il marketplace dicono lo stesso CAP. La posizione nella mappa per «pane Piacenza centro» (il negozio vende pane, dal registro dei fatti) la misura Search Console, che oggi non abbiamo.
