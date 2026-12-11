---
tipo: consegna
data: 2026-12-11 14:50
reparto: vendite
fonte: AD digitale con la squadra conquista negozi (negoziatore, esperto-mestieri, business-case-negozio, gestione-obiezioni, prova-sociale); database letto in sola lettura l'11/12 fra le 14:35 e le 14:44
---

# Conquistare i negozi: il piano di dicembre

**In due righe.** Il negozio più facile da conquistare è quello che ha già detto quasi sì. Quattro alimentari sono a un passo, fermi da 8 giorni con 0 prodotti: il piano li porta online prima del 18 dicembre.

## In parole semplici
Nicola l'11/12 alle 14:34 ha scritto alla squadra: «conquistate i negozi».
Il collo di bottiglia oggi non è trovare negozi nuovi. Undici attività si sono iscritte fra il 27/11 e il 3/12, e hanno tutte 0 prodotti.
Quattro di queste sono alimentari, cioè gli unici negozi che oggi possono entrare. Una ha già accettato il preventivo il 3/12 e aspetta l'approvazione da 8 giorni.
Il piano fa tre mosse: sbloccare la pasticceria, far ripassare gli agenti dagli altri tre entro il 17/12, rimandare a gennaio chi a dicembre non ha tempo.

## Cosa cambia per te
Esempio concreto: Frolla Couture, pasticceria, ha detto sì il 3/12. Se la approvi entro lunedì 14/12, martedì 15 l'agente ripassa e mette online i 5 dolci che vende di più.
Venerdì 18/12 la macchina conta i negozi veri con almeno un prodotto online. Oggi è uno solo, Pane Quotidiano. L'obiettivo è 2 o 3: è una stima, non una promessa.
Gli agenti entrano con una pagina tascabile: le 7 obiezioni di dicembre, la frase giusta per ogni mestiere e il conto onesto in euro.

## Cosa devi fare
1. Approva Frolla Couture, dalla pagina admin degli utenti (carta #320, in coda dal 4/12).
2. Leggi e firma il messaggio agli agenti per il ripasso dei quattro alimentari (carta nuova #340). Si unisce alla #321, che scadeva il 12/12.
3. Rispondi alle due domande sulla partita IVA che gli agenti si sentiranno fare al banco (carta nuova #341).

## Cosa non ho verificato
- Se la visita del 5/12 a Frolla Couture c'è stata: nel database c'è solo l'appuntamento.
- Se Te La Do Io La Merenda vende cibo da negozio: una scheda web vecchia la dice pizzeria da asporto. È un'ipotesi.
- I 6 ordini di sempre sono tutti di Pane Quotidiano e hanno tutti il pagamento «in attesa». Non so quanti siano prove: per questo il numero non si usa come prova al banco.
- Le percentuali delle piattaforme di consegna vengono da una ricerca web. Il sito gamberorosso.it non si apre da questa sessione.
- Nessuna frase della pagina tascabile è stata ancora provata in una visita vera.

## Le tre mosse
**Prima mossa, entro lunedì 14/12: la pasticceria.** Approvazione, poi 5 dolci con la foto il 15/12. Prezzo e allergeni li conferma sempre la titolare. Foglio 01.
**Seconda mossa, dal 15 al 17/12: gli altri tre.** Torrefazione Pelizzeni il 15, La forneria il 16, Te La Do Io La Merenda il 17. A ognuno si chiede un sì piccolo: il preventivo accettato dal suo telefono al banco, poi 5 prodotti. Alla torrefazione si chiede anche quale dei due profili usa: l'altro si archivia, mai si cancella.
**Terza mossa, dopo l'Epifania: chi a dicembre non ha tempo.** Le macellerie si prendono a gennaio, quando il banco è calmo: una visita sotto Natale brucia il contatto. Gli altri negozi solidi dell'analisi del 7/12 vanno in fila dopo i quattro.

## Cosa si promette e cosa no
Si promette solo quello che il sito fa oggi. Il cliente ordina dal telefono e passa a ritirare, gratis. Il prodotto finito si segna «esaurito» con un tocco.
Non si promettono prenotazioni per la vigilia, caparre, giorno e ora del ritiro, ordini che si ripetono, contributi. Non ci sono.
Stare su MyCity è gratis. La percentuale del 10% è sospesa finché MyCity non apre la partita IVA: si dice «oggi», perché ripartirà.
Il consiglio a tutti è entrare con la versione gratis. L'abbonamento da 100 euro al mese si spiega solo se il titolare lo chiede.

## I fogli della squadra
| Foglio | Cosa c'è |
|---|---|
| 01 Chiusura dei quattro alimentari | negozio per negozio: dove si è fermato, il sì piccolo, chi e quando |
| 02 Natale nei mestieri | forno, torrefazione, salumeria, macelleria: il dolore, l'ora della visita, la frase |
| 03 Il conto della bottega | quanto spende e quanto incassa, come formula da riempire coi numeri del negozio |
| 04 Obiezioni di dicembre | 7 obiezioni con la risposta vera e il passo piccolo; 3 frasi da non dire |
| 05 Prove vere | cosa si può mostrare oggi senza gonfiare, e come nasce la prima prova vera |

**Dettagli tecnici**
- Numeri: `profiles` (14 venditori, 3 approvati, 11 con 0 prodotti), `preventivi_con_codice` (12: 2 accettati di cui 1 prova, 10 aperti), `agenti` (4 attivi), `orders` (6, tutti `c0b240c0`, `payment_status` PENDING), `clienti_da_visitare` (fresco: 33 da visitare). Letti l'11/12 14:35-14:44. Dettaglio in `00-fatti-di-oggi.md`.
- Id: Frolla Couture `f84ba26a`, Torrefazione Pelizzeni `88469da0`, doppione probabile `31bb7d25`, La forneria `3fbd9e3c`, Te La Do Io La Merenda `bdc183ed`.
- Correzioni dell'AD ai fogli dei senior (segnate nei fogli): 01 orario di visita allineato al 02; 02 «finito per oggi» chiude il negozio intero, il prodotto si segna esaurito (`StoreHoursEditor.tsx:35-40`, `app/seller/products/page.tsx:54`); 03 domanda sull'abbonamento ristretta al mese gratis, perché il registro (`sdg.pagamento`) dice già che oggi si usa senza pagare; 04 il numero degli ordini tolto dalle risposte.
- Carte: #320, #321, #330, #294 già in coda; nuove #340 e #341. La carta proposta dal foglio 05 (chiedere a Pane Quotidiano il permesso di citarlo ai vicini) non è accodata: Pane Quotidiano è in attesa concordata fino all'1/1/2027, va col riavvio della #294 ed è segnata in `LAVORO-APERTO.md`.
- Controllato nel codice del sito (`mycity` a `4234c20`): ritiro in negozio acceso (`app/api/orders/cod/route.ts:537-542`), «Pronto per il ritiro» (`lib/order-status.ts:45`).
