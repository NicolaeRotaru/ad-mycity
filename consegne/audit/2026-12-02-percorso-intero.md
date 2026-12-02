---
tipo: referto
data: 2026-12-02 15:45
fonte: richiesta di Nicola del 2/12/2026 alle 15:04 («ti occupi di tutto il filone»). Database vero letto alle 15:10. Giro da cliente alle 15:15
sessione: session_01R8112MHezwUBmss1oe99U5
---

# Il percorso intero, dall'agente al cliente che compra

> **In due righe.** Il percorso si ferma sempre dopo la conferma del titolare: entra, e non torna più a scrivere dati e prodotti.
> Ho riparato quello che dipendeva da noi, e ti lascio cinque scelte con la mia raccomandazione.

## In parole semplici
Questo referto segue un negozio dall'inizio alla fine del percorso, per trovare dove si ferma.
L'agente aggiunge il negozio e manda il link al titolare. Il titolare conferma e dovrebbe scrivere i suoi dati, poi orari e prodotti. Alla fine un cliente cerca e compra.
Il punto dove si ferma è uno solo. Il titolare conferma davanti all'agente e non torna più.
Esempio vero: «Te La Do Io La Merenda» ha confermato il 30/11 alle 14:35. Da allora non ha partita IVA, né orari, né prodotti.
Il lato del cliente invece regge. Sul sito vero ho cercato, aperto un negozio, messo il pesto nel carrello e sono arrivato all'indirizzo di consegna.

## Cosa cambia per te
Il titolare in verifica adesso vede cosa manca per essere approvato e lo può scrivere. È nella richiesta di unione del sito, da unire con la tua firma.
Restano cinque scelte tue, in fondo. La più importante è la prima: la vetrina che si compila da sola con quello che la scheda dell'agente ha già trovato.

## Cosa non ho verificato
L'ordine vero non l'ho fatto. Sul sito vero avrei scritto un ordine finto nel database, quindi mi sono fermato all'indirizzo di consegna.
L'iscrizione del cliente non l'ho provata fino in fondo. Il controllo anti-robot non si carica da qui, perché la rete di questa sessione lo blocca: non è un difetto del sito.
La pagina dell'agente non l'ho usata da agente. La scheda vive su n8n, e da qui non ho un account agente: ho letto il codice e i dati veri.
La palestra è ferma. Il database di prova ha 178 migrazioni su 291, e da questa sessione non si raggiunge.

## Cosa devi fare
Unire la richiesta del sito quando il collaudo è verde: il link è nel messaggio in chat.
Poi rispondere alle cinque scelte. Bastano le sigle, per esempio «A1 sì, A2 sì, A4 sì, ok 279, ok 280». Sono anche in coda fra le carte da approvare: #281 per A1, A2 e A4, #279 per A3, #280 per A5.

---

## Il percorso, passo per passo

| Passo | Cosa succede | Com'è oggi | Numeri veri (2/12, 15:10) |
|---|---|---|---|
| 1. Il negozio entra su MyCity | Dalla scheda l'agente preme «Il titolare ha detto sì?»: il negozio nasce nascosto, col link del preventivo | **Funziona.** Ma nel negozio entrano solo nome, tipo, città, indirizzo e sito. Orari, telefono, posizione sulla mappa, descrizione e foto che la scheda ha trovato restano fuori | 4 attività aggiunte dagli agenti; 3 agenti attivi su 4, 30 inviti creati |
| 2. Il link arriva al titolare | Apre il link, sceglie l'abbonamento o «Solo MyCity», mette email, codice e password, conferma | **Funziona** | 2 titolari su 4 hanno confermato (uno è la prova di Raquel Cafè). Koya e Pelizzeni hanno il link aperto |
| 3. I dati di chi firma | Entra «in verifica». Per essere approvato servono partita IVA e dati di chi firma | **Era rotto, riparato oggi.** La pagina diceva «ultimo passo: chi firma» e la partita IVA non si chiedeva da nessuna parte | Te La Do Io: 0 dati su 5. Entrato una volta, il 30/11 alle 14:35, mai più tornato. 0 avvisi ricevuti |
| 4. I dati dell'attività nella vetrina | Il titolare li controlla e li completa | **Era chiuso, aperto oggi** per orari, telefono e mappa. Logo, foto e descrizione stanno nel costruttore della vetrina, che resta chiuso finché non approvi | 0 negozi su 6 nuovi hanno orari o posizione. Pane Quotidiano sì |
| 5. I prodotti | Il titolare in verifica li può preparare | Funziona, ma nessuno lo fa | 0 prodotti su tutti i negozi aggiunti dagli agenti |
| 6. Approvazione | Nicola approva da Admin → Utenti | **Approvare un negozio vuoto lo mette online vuoto** | «PROVA - Raquel Cafè» è approvato e visibile: 0 prodotti, «Chiuso ora» a ogni ora |
| 7. Il cliente si iscrive | Email e password, o Google | Non provato fino in fondo (vedi sopra) | 7 clienti su 17 profili |
| 8. Guarda e cerca | Home, ricerca, negozi, scheda prodotto | **Funziona.** Ma in home, fra gli «Appena arrivati», i primi tre sono gli abbonamenti SDG da 300, 600 e 900 € al mese | 3 negozi in vetrina, 8 prodotti |
| 9. Compra | Carrello, cassa, contanti alla consegna | **Funziona** fino all'indirizzo: carrello 9,00 € con consegna 4,00 €, fasce orarie giuste col negozio chiuso | 6 ordini nel database, tutti su Pane Quotidiano |

## Cosa ho riparato (richiesta di unione sul sito)
Due collaudatori che non avevano costruito l'hanno provata, uno per lente. Hanno bocciato due cose, tutte e due corrette: la pagina d'attesa che non si aggiornava dopo il salvataggio, e 4 prove vecchie da rifare. Cinque difetti minori rimasti sono nel registro dei difetti del sito.

- Il titolare in verifica apre **«Dati del negozio»**: orari, telefono, posizione sulla mappa, partita IVA, dati di chi firma, dati per i bonifici.
- In cima alla pagina legge il vero. Per esempio: «Per approvarlo ci manca la partita IVA e i dati di chi firma». Prima la pagina diceva «Negozio attivo».
- La pagina d'attesa e quella della richiesta dicono **cosa manca davvero**, con la stessa regola che usi tu per approvare. Prima dicevano «ultimo passo» anche quando mancava la partita IVA.
- La partita IVA si scrive **una volta sola** anche da in verifica.
- Il tuo avviso dice «ora si può approvare» **solo se è vero**. Altrimenti dice cosa manca ancora.

## Le cinque scelte per te
Per ognuna scrivo prima cosa consiglio, poi perché.

**A1. Consiglio di far compilare la vetrina da sola, adesso.**
È la tua idea del 29/11, salvata per quando si sbloccava il limite. Orari, telefono e posizione trovati dalla scheda entrano nel negozio da soli.
Entra solo quello che è certo, come hai deciso il 28/11. Al titolare si chiede solo quello che manca.
Esempio: Te La Do Io avrebbe già orari e posizione, e gli resterebbero solo partita IVA e chi firma.
È un lavoro grosso. Lo farei in una sessione a parte, col suo preventivo prima di partire.

**A2. Consiglio che un negozio si veda solo con almeno un prodotto e gli orari.**
Oggi approvare un negozio vuoto lo mette subito in vetrina. Il cliente trova «PROVA - Raquel Cafè», chiuso, senza niente da comprare.
L'approvazione resta tua. Cambia solo il momento in cui il cliente lo vede.

**A3. Consiglio di archiviare «PROVA - Raquel Cafè».**
È un negozio di prova, e i clienti lo vedono fra i 3 negozi. Non si cancella niente.
Lo sospendi da Admin → Utenti, oppure lo faccio io se mi scrivi «ok 279».

**A4. Consiglio di togliere gli abbonamenti SDG dalle liste della home.**
Chi cerca la spesa vede per primo «Abbonamento Premium — 900 € al mese».
Gli abbonamenti restano nella pagina di SDG e in quella dei servizi per i negozi.

**A5. Consiglio di cancellare la palestra adesso.**
Il database di prova esiste dal 7/11 e costa circa 0,32 $ al giorno: finora circa 8 $. È fermo a 178 migrazioni su 291.
Per il giro con l'ordine vero la rifarei apposta. Servono tre cose: rimetterla al passo, aprire la rete di questa sessione verso di lei, e il tuo permesso sul suo ramo del sito.

---

## Dettagli tecnici
- Richiesta di unione sul sito: ramo `ccr-a1de8807-xhvzil` di `NicolaeRotaru/mycity`, commit `64962f6f` e seguenti.
- File toccati: `lib/admin/regole-approvazione.ts` (`cosaMancaAlNegozioPerLApprovazione`, `inUnaFrase`), `lib/seller/cosa-manca-alla-vetrina.ts` (nuovo), `lib/auth/decisione-portiere.ts` (`/seller/profile` in `PERCORSI_IN_REVISIONE`), `components/seller/SellerShell.tsx` (voce «Dati del negozio»), `app/seller/layout.tsx`, `app/sell/page.tsx`, `app/seller/profile/page.tsx`, `components/seller/PartitaIvaDelNegozio.tsx` (nuovo), `app/seller/partita-iva/page.tsx`, `app/api/seller/partita-iva/route.ts` (aperta a `pending` con `approval_requested_at`, anche nel filtro della scrittura), `app/api/seller/titolare/route.ts` (avviso).
- Prove: `tests/unit/il-titolare-entrato-dal-link-sa-cosa-manca-per-essere-approvato.test.ts` (nuova), `riparazione-r08-partita-iva-dopo-l-approvazione.test.ts` e `riparazione-r16-residenza-dal-profilo.test.tsx` (estese). Rosse sul codice di prima (5 prove), verdi sul nuovo.
- Permessi: aprire `/seller/profile` non allarga le scritture. La regola di `profiles` lascia già al negozio la sua riga, e il guardiano `enforce_profile_update_rules` permette i campi `store_*` a ogni stato e riserva approvazione e stato allo staff (letto sul database vero).
- Armonia: `node scripts/armonia-adozione.mjs` da 25 su 385 a 30 su 386 file.
- Numeri: query in sola lettura su `profiles`, `preventivi_con_codice`, `products`, `orders`, `agenti`, `inviti_agente`, `auth.users.last_sign_in_at`. Giro da cliente: Playwright su www.mycity-marketplace.com, telefono, senza scritture.
- Palestra: ramo Supabase `palestra` (`yilfozxodylguhcjdqvy`), 178 migrazioni fino alla 245, host non raggiungibile da questo ambiente; progetto Vercel `mycity-palestra` che costruisce solo `claude/serene-wright-7l023n`.
