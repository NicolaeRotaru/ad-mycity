---
tipo: consegna
data: 2026-12-11 17:14
autore: negoziatore
fonte: database del marketplace letto dall'AD il 2026-12-11 17:02 e 17:06 (sola lettura: richieste di approvazione e preventivi); registro-fatti.json (pricing.mycity_gratuita, pricing.commissione, negozi.ingresso, negozi.prima-ondata); codice del sito ../mycity (app/seller/layout.tsx, lib/auth/decisione-portiere.ts, app/api/seller/schede-dalle-foto/route.ts, app/preventivo/[codice]/) letto il 2026-12-11 17:05-17:12
---

# Una firma sola: due mail che chiedono un gesto ai tre alimentari iscritti

**In parole semplici.** Tre alimentari iscritti hanno 0 prodotti. La macchina può chiedere loro un solo gesto con una mail. Scrivere a un negozio vero è un'azione rossa: serve la tua firma, una volta.

**Cosa cambia per Nicola.** Firmi una volta due testi e un perimetro: 3 negozi, due mail, un promemoria, fino al 31/12/2026. Poi nessuno va in negozio.

**Cosa deve fare.** Leggere le due mail (sezione 2) e firmare la carta (sezione 3). Decidere a parte su Te La Do Io La Merenda (sezione 4). Restano tue l'approvazione di Frolla Couture (carta #320) e quella delle schede.

**Cosa non ho verificato.** Non ho controllato l'indirizzo web del sito né che la mail arrivi davvero. Non so quanti risponderanno: nessun dato. Il controllo del server sulla pagina delle foto va confermato da tech o qa.

---

## 1. La mappa del minimo

«Conquistare» qui vuol dire una cosa: un negozio con prodotti online che vende. Oggi 0 su 4.

Il controllo dell'AD nel database (17:06) dice questo. Solo Frolla Couture ha mandato la richiesta di approvazione, il 3/12. Gli altri tre hanno il preventivo ancora aperto, 1 ciascuno, e nessuna richiesta mandata. Per loro la pagina «Manda le foto» non si apre: il sito la mostra solo a chi è in verifica.

### Cosa NON si può togliere mai

- **Il titolare conferma il preventivo e scrive i suoi dati.** Partita IVA e dati di chi firma: è un contratto, nessuno lo fa al posto suo.
- **Il titolare fa e manda le foto.** Tu e la macchina non entrate nei negozi a vendere: regola firmata.
- **Il titolare conferma prezzo e allergeni.** Per legge sugli alimenti (regolamento europeo 1169/2011) l'informazione al cliente è di chi vende.
- **Il titolare può dire no.** Una mail più un promemoria, poi silenzio.

### Cosa si toglie con UNA firma di Nicola, una volta sola

- **Scrivere ai 3 negozi** con i due testi della sezione 2, fino al 31/12/2026.

### Cosa si toglie con una modifica del sito (da preparare, non da fare)

- **L'invio dal sito** delle due mail e del promemoria dopo 7 giorni. Lo prepara builder-automazioni.
- **La tua approvazione delle schede:** potrebbe bastare la conferma del titolare. Firma a parte.
- **La tua approvazione del negozio:** potrebbe farla una regola scritta (alimentare, dati completi, partita IVA). Firma a parte.

### Negozio per negozio

**Frolla Couture** (f84ba26a, pasticceria). Richiesta mandata il 3/12, preventivo accettato.
- Macchina, con la firma: mail A, le 5 foto.
- Persone: tu approvi il negozio (carta #320). Lei manda le foto e conferma prezzo e allergeni.

**Torrefazione Pelizzeni** (88469da0) e **La forneria** (3fbd9e3c). Preventivo aperto, nessuna richiesta.
- Macchina, con la firma: mail B, il link al loro preventivo.
- Persone, in quest'ordine: il titolare conferma il preventivo; scrive partita IVA e dati di chi firma; manda le foto; conferma prezzo e allergeni. Tu approvi il negozio e le schede.
- Il profilo 31bb7d25 sembra un doppione della torrefazione: fuori dal perimetro. Non si cancella: si archivia se confermi.

**Te La Do Io La Merenda** (bdc183ed). Fuori dalla firma: vedi sezione 4.

---

## 2. I messaggi che partono da soli

### Mail A, solo per Frolla Couture

**Oggetto:** Frolla Couture: grazie del sì, ora ci mandi 5 foto

**Corpo:**

Buongiorno,

il 3 dicembre ha accettato la proposta di MyCity: grazie. Ora manca un passo nostro, l'approvazione del negozio, e uno suo.

Il suo è un gesto solo, dal telefono, in due minuti: fotografi i 5 dolci che vende di più e li carichi qui: {link alla pagina Manda le foto}.

Le schede le scriviamo noi. Prima che vadano online, lei conferma prezzo e allergeni.

Stare su MyCity è gratis. La percentuale sul venduto oggi è sospesa: il bonifico le arriva intero.

Se ha cambiato idea, risponda «no» e non le scriviamo più.

Il gruppo di MyCity

### Mail B, per Torrefazione Pelizzeni e La forneria

**Oggetto:** {nome negozio}: il suo preventivo MyCity aspetta un tocco

**Corpo:**

Buongiorno,

{nome negozio} è iscritto a MyCity e il suo preventivo è ancora aperto.

Le chiediamo un gesto solo, dal telefono: apra questo link e tocchi «Confermo»: {link al suo preventivo}.

Poi il sito le chiede la partita IVA e i dati di chi firma. Servono per approvare il negozio: fino ad allora non vende. Dopo, ci manda le foto e le schede le scriviamo noi. Prezzo e allergeni li conferma lei.

Stare su MyCity è gratis. La percentuale sul venduto oggi è sospesa. I clienti restano suoi.

Se non le interessa, risponda «no» e non le scriviamo più.

Il gruppo di MyCity

### Il promemoria

Dopo 7 giorni, solo a chi non ha fatto il gesto, parte la stessa mail con una riga in cima: «Le riscriviamo una volta sola, poi non insistiamo.»

Non c'è, apposta: sconti, caparre, prenotazioni per le feste, contributi, date di apertura, urgenze finte.

---

## 3. La carta per Nicola (testo proposto, la mette in coda l'AD)

**Titolo:** Firma una volta le due mail che chiedono un gesto a tre alimentari iscritti

**Contenuto:**
Il sito manda una mail a 3 alimentari iscritti con 0 prodotti. Ognuna chiede un gesto solo dal telefono. I testi sono quelli della consegna 02-una-firma-sola.md, sezione 2, senza cambiare una parola.
- Mail A a Frolla Couture (f84ba26a): 5 foto nella pagina «Manda le foto».
- Mail B a Torrefazione Pelizzeni (88469da0) e La forneria (3fbd9e3c): aprire il loro preventivo e toccare «Confermo».
- Canale: solo email dal sito (Resend), all'indirizzo d'iscrizione.
- Invii: una mail, più un promemoria dopo 7 giorni solo a chi non ha fatto il gesto.
- Scadenza: 31/12/2026 alle 23:59.
Cosa NON autorizza: scrivere ad altri negozi, compresi Te La Do Io La Merenda, il doppione 31bb7d25 e Pane Quotidiano. Cambiare i testi. WhatsApp o telefono. Sconti o promesse fuori listino. Approvare un negozio (Frolla resta sulla carta #320). Mettere online una scheda.

**Cosa cambia:** Entro un giorno dalla firma, 3 alimentari ricevono una mail. Frolla Couture: 5 foto. Torrefazione e forneria: confermare il preventivo, poi i dati per l'approvazione. Nessuno va in negozio. Il 7° giorno un solo promemoria. Il 31/12 la firma scade.

**Se va bene:** Frolla manda le foto: la macchina scrive le schede, lei conferma prezzo e allergeni, tu approvi la carta #320 e le schede. Torrefazione e forneria passano in verifica: poi foto e la stessa strada.

---

## 4. Decisione a parte: Te La Do Io La Merenda

Secondo l'esperto-mestieri sembra pizza al taglio e focacceria da asporto. La fonte sono riassunti web, pagine non aperte: è un'ipotesi. Per ora entrano solo alimentari.

La domanda per te: «Entra solo con le teglie intere da ritirare, sì o no?» Finché non rispondi, non le scriviamo.

---

## 5. La risposta onesta a «senza che nessuno debba fare niente»

Tu e gli agenti potete non fare niente, tranne una firma oggi e i clic di approvazione che il sito già ti chiede.
Il titolare invece fa i suoi gesti: conferma, dati, foto, prezzo e allergeni. Nessuna macchina li può togliere: sono contratto e legge.
La mail non garantisce un sì: chi non risponde dopo il promemoria resta fermo, e non insistiamo.

---

Dettagli tecnici

- Pagina foto per chi è in verifica: `lib/auth/decisione-portiere.ts` riga 263 (`PERCORSI_IN_REVISIONE` con `/seller/products`), `app/seller/layout.tsx` riga 294 (`isPending && richiestaInviata`).
- Pagina del preventivo: `app/preventivo/[codice]/page.tsx` e `ConfermaAbbonamento.tsx` (contiene «Confermo»). Il codice del preventivo è già nel database, letto dall'AD.
- `app/api/seller/schede-dalle-foto/route.ts`: nessun controllo `is_approved` trovato con grep. Da confermare.
- Contrasto nel registro: `ritiro.in-negozio` (1/11) dice ancora «MyCity prende comunque il 10%»; `pricing.commissione` (11/12) lo sospende. Vale la più recente.
- Revisioni: legale-privacy sui testi; builder-automazioni per invio e promemoria.
