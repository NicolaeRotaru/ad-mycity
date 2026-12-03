---
tipo: dati-vetrina
data: 2026-12-03 12:20
cliente: Frolla Couture
adesione: Solo MyCity, senza abbonamento ai servizi. Scelta del titolare, detta da Nicola il 2026-12-03 alle 11:53
stato: aperto
---

# Frolla Couture — i dati per la vetrina

Questa pagina serve a riempire la vetrina di un negozio nuovo con i dati che si trovano già in giro.
Così il titolare non li deve riscrivere.

**In parole semplici.** Frolla Couture è una panetteria e pasticceria in centro a Piacenza. Il titolare entra
su MyCity solo col negozio, senza servizi. Qui sotto ci sono i dati pubblici che ho trovato, con quanto
fidarsi di ognuno. I prodotti li inserisce Nicola stasera. La partita IVA arriva dopo.

**Cosa cambia per te.** Quando il negozio nasce dal pulsante «Sì, aggiungi», il sito oggi riempie da solo
nome, tipo, città, indirizzo e posizione. Telefono, orari e descrizione restano vuoti. Li trovi qui, pronti.

**Cosa devi fare.** Iscrivere il negozio coi sette passi in fondo. Poi chiedere al titolare se gli orari
sono giusti. Esempio: un elenco dice che il pomeriggio riapre alle 16:30, un altro alle 17.

**Cosa non ho verificato.** Non ho aperto Google Maps, Facebook o Instagram del negozio: da qui la rete li
blocca. Gli orari vengono da elenchi pubblici, non dal negozio. Non so se ha un sito suo.

## I dati, uno per uno

| Dato | Valore | Quanto fidarsi | Da dove |
|---|---|---|---|
| Nome | Frolla Couture | certo | il link della mappa mandato da Nicola |
| Tipo | panetteria e pasticceria | certo | elenchi pubblici e recensioni |
| Indirizzo | Via Felice Frasi 8/F, 29121 Piacenza | certo | il link della mappa |
| Posizione | 45.0512085, 9.6947985 | certo | il link della mappa |
| Telefono del negozio | 0523 337540 | quasi certo: uguale su più elenchi | Pagine Bianche, elenchi locali |
| Orari | lun–sab 8–13 e 16:30–19:30, giovedì solo mattina, domenica chiuso | da confermare: i siti non sono d'accordo | Pagine Bianche, il più diffuso |
| Sito | non trovato | — | — |
| Social | Facebook attivo (luglio 2026), indirizzo non letto | da controllare | nota della squadra vendite, 18/7 |
| Recensioni | 4,2 su 5 con 61 recensioni su Restaurant Guru, 4,3 su 5 su DovePasticcio | per la descrizione, non per la vetrina | Restaurant Guru, DovePasticcio |
| Forma dell'impresa | ditta individuale | certo | elenco imprese pubblico |
| Partita IVA | dopo | — | sta nel registro delle imprese, sotto il nome della ditta |

## La descrizione proposta (da confermare dal titolare)

> Panetteria e pasticceria artigianale nel centro di Piacenza, in via Felice Frasi. Pane di più farine,
> focacce, pizze e dolci di frolla: dai classici alle scelte senza zucchero o vegane.

Viene dalle recensioni pubbliche. Prima di metterla in vetrina il titolare la legge e dice se va bene.

## Come nasce la vetrina, col processo di oggi

1. Pagina dell'agente → casella «Link di Google Maps» → incolla `https://maps.app.goo.gl/q9aGMwxf3oqPGomj9` → «Analizza».
2. Nelle scelte: **su MyCity sì**, **nessun abbonamento**. Poi «Sì, aggiungi».
3. Il sito crea il negozio nascosto col suo link. L'AD completa tipo, indirizzo e sito entro 2 minuti.
4. Nicola manda il link al titolare su WhatsApp. Il titolare apre, conferma «Solo MyCity» ed entra.
5. Da lì il negozio compare in Admin → «Prodotti da inserire». Stasera i prodotti si inseriscono da lì.
6. La partita IVA la scrive lo staff da Admin → Utenti → scheda del negozio (riparazione #412 del 3/12).
7. Nicola approva: il negozio si vede sul marketplace e vende col 10% sui prodotti venduti tramite MyCity.

---

## Dettagli tecnici

- Link risolto il 2026-12-03 alle 12:00: `google.com/maps/place/Frolla+Couture,+Via+Felice+Frasi,+8%2FF,+29121+Piacenza+PC/@45.0512085,9.6947985`, luogo `0x4780dd592706138d:0x236507082519952d`.
- Nel database vero, in sola lettura alle 12:05, le migrazioni si fermano alla `999zk`. Mancano `999zl`, `999zm`, `999zn`.
  Senza la `999zm` il «Solo MyCity» si scrive lo stesso, col segno di prima (`visibile_senza_abbonamento`).
  Senza la `999zn` la pagina «Prodotti da inserire» non salva le risposte su quanti prodotti e quando passare.
- «Prodotti da inserire» elenca solo i preventivi `accettato` senza abbonamento (`app/api/admin/prodotti-da-inserire/route.ts:49-53`):
  il negozio compare dopo la conferma del titolare dal link.
- Già in memoria come prospect: `registro-realta.json` (onda 2, luglio), orari in `consegne/intelligence/2026-10-30-orari-negozi-piacenza.md`.
- Fonti web: paginebianche.it (scheda Frolla Couture), restaurantguru.com/Frolla-Couture-Piacenza, dovepasticcio.it (dettaglio 231), tripadvisor (d13222960).
