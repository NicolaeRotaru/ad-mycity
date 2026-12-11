---
tipo: fatti
data: 2026-12-11 14:40
fonte: AD digitale — database del marketplace letto in sola lettura fra le 14:35 e le 14:40 dell'11/12/2026; registro-fatti.json
---

# I fatti di oggi per la squadra conquista negozi

Questa pagina raccoglie i numeri veri letti dal database e le regole in vigore. Serve ai senior per lavorare tutti sugli stessi fatti, letti una volta sola.

## I numeri (database, 11/12/2026 tra le 14:35 e le 14:40)
- Profili venditore: 14. Approvati: 3. Di questi uno è un negozio vero (Pane Quotidiano, 5 prodotti), uno è SDG (interno), uno è una prova («PROVA - Raquel Cafè»).
- Gli altri 11 si sono iscritti fra il 27/11 e il 3/12. Tutti con 0 prodotti. Dal 3/12 nessuna iscrizione nuova: 8 giorni fermi.
- Ordini: 6 in tutto, 5 negli ultimi 30 giorni, l'ultimo l'1/12.
- Preventivi degli agenti: 12. Accettati 2 (uno è la prova). Aperti 10, gli stessi 10 del 4/12: nessuno accettato dopo la carta #321. L'ultimo preventivo nuovo è del 3/12.
- Agenti: 5 registrati, 4 attivi. Inviti agente creati: 34.
- Fila delle attività da visitare: 671 in tutto; nel segmento «fresco» 33 da visitare e 14 escluse.

## I negozi di alimentari già toccati (il cuore del lavoro)
| Negozio (id) | Dove è arrivato | Cosa manca |
|---|---|---|
| Frolla Couture (f84ba26a) | preventivo accettato il 3/12, visita fissata il 5/12 alle 10:00, 21-50 prodotti stimati | approvazione in attesa dal 3/12 (carta #320); 0 prodotti |
| Torrefazione Pelizzeni (88469da0) | iscritta il 2/12, preventivo aperto | accettare il preventivo; 0 prodotti |
| profilo 31bb7d25 | iscritto l'1/12 come «bar», preventivo aperto; il nome del profilo è quello di una persona e sembra la stessa torrefazione | capire se è un doppione |
| La forneria (3fbd9e3c) | iscritta il 3/12, preventivo aperto | accettare il preventivo; 0 prodotti |
| Te La Do Io La Merenda (bdc183ed) | iscritta il 3/12, preventivo aperto | accettare il preventivo; 0 prodotti; da capire se vende cibo |

Gli altri preventivi aperti sono di ristoranti, bar, un artigiano e una boutique: per ora non entrano (regola qui sotto). Caffè di Piacenza era una prova di Nicola, non un cliente.

## Le regole in vigore (registro-fatti.json)
- Per ora entrano solo alimentari: alimentari, panetterie, macellerie, frutta e verdura, gastronomie, pasticcerie, pescherie, bio (negozi.ingresso, 7/12).
- Stare su MyCity è gratis. La percentuale del 10% è SOSPESA finché MyCity non apre la partita IVA: oggi il bonifico del lunedì al negozio è intero (pricing.commissione, 11/12 00:10).
- Servizi SDG: versione gratis per sempre, con limiti al mese; oppure abbonamento unico da 100 euro al mese, 10 volte i limiti, primo mese gratis, disdetta con 30 giorni (pricing.abbonamento, 6/12). Oggi non si incassa niente (strada B).
- Il ritiro in negozio è acceso, gratis per il cliente (ritiro.in-negozio).
- Nicola e la macchina non vanno nei negozi a vendere: si passa da agenti, associazioni, fornitori (strategia.negozi-tramite-altri, 4/12). Le carte #315-#319 aspettano Nicola.
- Prima ondata del pannello negozio: «finito per oggi», «chiuso fino al…», prodotti da una foto o dal codice a barre. FUORI dalla prima ondata: caparra, prenotazioni, ordini che si ripetono, lista di produzione. Prezzo e allergeni li conferma sempre il negoziante. Nessun bando aperto: non si promettono contributi (negozi.prima-ondata).
- Pane Quotidiano è in attesa concordata con Nicola fino all'1/1/2027 compreso (negozi.attesa-concordata).

## Carte già in coda da non rifare
#320 approva Frolla Couture · #321 messaggio agli agenti sui 10 preventivi aperti · #316 primi tre contatti con chi porta i negozi · #317 cosa diamo a chi porta i negozi · #319 chi va agli incontri · #294 il sì di Pane Quotidiano per la vetrina.

## Aggiunta delle 14:44 (database)
- I 6 ordini sono tutti di Pane Quotidiano: 24/6, 13/11, 16/11, 21/11, 23/11, 1/12. Tutti e 6 hanno lo stato del pagamento «PENDING», cioè in attesa. Non so se sono contanti o prove: per questo al banco non si dà il numero.
