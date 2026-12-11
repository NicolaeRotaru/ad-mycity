---
data: 2026-12-11 17:17
chi: accessibility
colore: giallo
---

# Primo lavoro trovato: mettere la cassa sotto il controllo automatico di accessibilità

## In parole semplici

Il sito ha un controllo automatico di accessibilità. Gira a ogni modifica e diventa rosso se una pagina smette di funzionare per chi usa la tastiera o un lettore di schermo.
Oggi quel controllo guarda 4 pagine: home, ricerca, carrello, elenco negozi.
Non guarda le tre pagine in cui si compra: l'accesso, la scheda prodotto e la cassa.
Il percorso d'acquisto ha 5 tappe: ricerca, scheda prodotto, carrello, accesso, cassa. Il controllo ne copre 2 su 5.
Detto in un altro modo: se domani una modifica rompe il pulsante «Paga» per chi non usa il mouse, nessuna prova se ne accorge.

## Il lavoro trovato

**Allargare il controllo automatico alle tre tappe d'acquisto che oggi non guarda.** Si fa in due passi.

1. **Passo piccolo, subito: la pagina di accesso.** Non le servono dati veri per essere controllata. Bastano una riga nella prova e una frase corretta nella Dichiarazione di Accessibilità. Il percorso coperto passa da 2 tappe su 5 a 3 su 5.
2. **Passo medio: scheda prodotto e cassa.** Qui servono un prodotto finto e un carrello finto, preparati dentro la prova. Il percorso coperto arriva a 5 tappe su 5.

**La prova che il buco c'è** (tutto letto nel codice del sito, aggiornato all'11/12 alle 08:57):
- La prova automatica elenca 4 pagine. Fra queste non ci sono accesso, scheda prodotto e cassa (Dettagli tecnici, punto 1).
- La Dichiarazione di Accessibilità pubblica lo scrive da sola: «La scheda prodotto e il checkout **non** sono ancora coperti» (Dettagli tecnici, punto 2).
- La stessa Dichiarazione ammette che il sito non è mai stato provato con un lettore di schermo vero: né NVDA, né JAWS, né VoiceOver, né TalkBack.

**Le cinque domande di CONTESTO_BUSINESS, con onestà:**
- ① Abitudine che cambia: nessuna. È una protezione, non una funzione nuova.
- ② Negozio che incassa: lo protegge in modo indiretto. Ogni euro di Pane Quotidiano passa dalla cassa. Se la cassa si rompe per un cliente, quell'ordine è perso in silenzio.
- ③ Paletti: nessuno rotto.
- ④ Fatica in più per negoziante o cittadino: zero. Gira solo nella fabbrica del sito.
- ⑤ Si vede in cassa in 2-4 settimane: **no**. Non porta ordini nuovi. Evita di perderne.

Quindi non passa la quinta domanda. Lo propongo lo stesso per due motivi.
Primo: costa poco. Il primo passo è una riga di codice più una frase.
Secondo: protegge l'unico punto da cui passano tutti i soldi.
Se Nicola preferisce, si rimanda senza danni oggi: il resto del sito è già ben curato (vedi sotto).

## Cosa ho già fatto

- Ho letto la prova automatica, la Dichiarazione e i file della cassa, della scheda prodotto e del carrello.
- Ho controllato i difetti trovati dalla radiografia del 21 agosto sulla barra in alto: l'anello che mostra dove sei con la tastiera adesso è bianco su tutti i pulsanti della testata. È riparato.
- Ho controllato i campi dell'indirizzo in cassa: hanno l'etichetta collegata e l'errore letto ad alta voce. Va bene.
- Nei file della cassa e della scheda prodotto non ho trovato pulsanti finti fatti con un riquadro cliccabile. Non ho trovato neanche l'anello della tastiera tolto senza un sostituto.
- Ho preparato il testo esatto del primo passo (Dettagli tecnici, punto 3). Non l'ho applicato: il codice del sito non è mio da toccare.

## Cosa serve da Nicola

**Titolo: Dai il via al controllo automatico sulla pagina di accesso e sulla cassa**

Cosa cambia: la pagina di accesso entra subito nel controllo automatico, scheda prodotto e cassa entro una settimana. Una modifica che rompe l'acquisto per chi usa tastiera o lettore di schermo diventa rossa prima di arrivare online. La Dichiarazione pubblica dirà 5 pagine invece di 4: resta vera.

Se va bene: @frontend-dev applica il primo passo in un ramo separato del sito, @qa lo verifica. Io preparo il pezzo di prova con prodotto e carrello finti per il secondo passo.

## Cosa non ho verificato

- **Non ho fatto girare la prova.** Nel sito non sono installati gli strumenti (manca la cartella `node_modules`). Non so se la pagina di accesso oggi passa il controllo: potrebbe diventare rossa al primo giro. Sarebbe una scoperta utile, non un guasto della proposta.
- **Non ho letto la prova che confronta la Dichiarazione con l'elenco delle pagine.** So che pretende che le due cose coincidano. Non so con quale frase esatta: la riga corretta del punto 3 è un'ipotesi da far confermare a @frontend-dev.
- **Il secondo passo è un'ipotesi.** Non so ancora come preparare un carrello finto (non ho cercato dove il sito lo salva). Non so come far vedere una scheda prodotto senza un database vero.
- **Nessuna pagina aperta in un browser, nessun lettore di schermo usato.** Tutto è letto nel codice. Fiducia: 90% che il buco ci sia (lo dice la Dichiarazione stessa), 60% che il primo passo passi al primo giro.
- **Quanti clienti usano tastiera o lettore di schermo: non lo so.** Il dato non è nel database. Servirebbe un'analisi delle visite, che oggi non abbiamo.
- **Obbligo di legge.** Non ho verificato se MyCity rientra fra le microimprese esentate dall'European Accessibility Act per i servizi. È una lettura giuridica: spetta a @legale-privacy, non a me.

---

## Dettagli tecnici

1. **Elenco delle pagine controllate** — `tests/e2e/11-a11y-percorso-acquisto.spec.ts:57-62`, nel repo del sito, commit `4234c20` (2026-12-11 08:57 UTC): `home /`, `ricerca /search?q=pane`, `carrello /cart`, `negozi /stores`. La prova gira nel lavoro `a11y` di `.github/workflows/ci.yml:1010` («non si spegne mai»), con un'app costruita su variabili finte.
2. **Dichiarazione di Accessibilità** — `app/accessibility/page.tsx:88-92` («quattro pagine (home, ricerca, carrello, negozi) … La scheda prodotto e il checkout non sono ancora coperti») e `:113-117` («quattro pagine su decine»). Ultima revisione: `LAST_UPDATED = '2026-09-08'` (riga 36). Il legame fra le due cose è imposto da `tests/unit/la-dichiarazione-di-accessibilita-dice-il-vero.test.ts` (commento in spec `:46-55`).
3. **Primo passo, diff proposto (da applicare in un ramo, owner @frontend-dev, verifica @qa):**

```ts
// tests/e2e/11-a11y-percorso-acquisto.spec.ts — PAGINE
const PAGINE = [
  { nome: 'home', url: '/' },
  { nome: 'ricerca', url: '/search?q=pane' },
  { nome: 'carrello', url: '/cart' },
  { nome: 'negozi', url: '/stores' },
  { nome: 'accesso', url: '/sign-in?returnTo=/checkout' },
];
```

```tsx
// app/accessibility/page.tsx — le due frasi che nominano le pagine (formato esatto da confermare sulla prova unitaria)
Controllo automatico <code>axe-core</code> su cinque pagine
(home, ricerca, carrello, negozi, accesso): nessuna violazione grave. …
// e in «Contenuti non accessibili»: «il controllo copre oggi cinque pagine su decine»
// + LAST_UPDATED / LAST_UPDATED_IN_PAROLE alla data del rilascio
```

4. **Secondo passo, piano (ipotesi da verificare):** la cassa non richiede l'accesso per essere mostrata. Il rinvio a `/sign-in?returnTo=/checkout` scatta solo dentro i gestori dell'invio (`app/checkout/page.tsx:1027-1030` e `:1182-1184`). Basta quindi un carrello pre-caricato nel browser prima della visita. La scheda prodotto richiede invece una risposta finta del database, preparata nella prova (es. `page.route` di Playwright sulle chiamate REST). Criteri WCAG protetti: 2.1.1 Tastiera, 2.4.7 Focus visibile, 4.1.2 Nome-ruolo-valore, 1.4.3 Contrasto, 1.3.1 Struttura dei campi.
5. **Metro del mio numero:** tappe del percorso d'acquisto sotto controllo automatico, oggi **2 su 5**, dopo il passo 1 **3 su 5**, dopo il passo 2 **5 su 5**. La «% di componenti conformi» del foglio obiettivi (fermo dal 1/9) non ha ancora una misura di partenza: questa la sostituisce in modo verificabile.
