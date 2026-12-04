---
tipo: quaderno-di-bordo
data: 2026-12-02 15:05
fonte: AD digitale, su «chiudi i gravi del sito» di Nicola (2026-12-02 ~14:50)
stato: campagna chiusa il 3/12 alle 22:20. Restano due migrazioni da applicare, dopo «ok migrazioni».
---

# Riparazione dei gravi del sito — 2/12/2026

> **In due righe.** Questo quaderno racconta la campagna che ripara i difetti gravi del sito prima del lancio. Il 3/12 Nicola ha fatto unire altre tre riparazioni, e ha lasciato fuori il voto senza Google.

## In parole semplici
Questo è il quaderno di bordo della campagna «chiudi i gravi del sito». Il 2 dicembre Nicola ha chiesto di riparare i difetti gravi del sito prima del lancio. Le riparazioni sono andate in tre ondate. In ogni ondata una squadra lavorava su un gruppo di file, e un collaudo separato provava a romperne il lavoro.

## Cosa cambia per te
Sono unite sul sito vero quattro richieste, con nove riparazioni gravi:
- L'email «nuovo ordine» va in coda se la posta è spenta, invece di perdersi.
- La foto del reso non resta salvata nel telefono del cliente per un anno.
- Il rimborso che arriva dopo il bonifico del lunedì diventa un debito del negozio, e Nicola riceve un avviso.
- L'ordine accettato e mai segnato «Pronto» passa a Nicola. Il sito non lo annulla da solo.
- La posizione del negozio non viene confermata da una ricerca arrivata in ritardo.
- Le foto nuove dei resi vanno nel deposito privato.
- L'email «nuovo ordine» va in coda anche se il sito non legge l'indirizzo del negozio.
- Il modulo del prodotto dice cosa manca per salvare un alimento, e «Esaurito» si salva.
- Una recensione segnalata si nasconde senza cancellarla, dopo «ok migrazioni».

Esempio: un cliente spende 23 euro, e il lunedì il negozio riceve i suoi 18. Il martedì il cliente riceve indietro 11,50 euro. I 9 euro del negozio finiscono fra i suoi debiti.

## Cosa devi fare
- Dire «ok migrazioni» per la tabella dei debiti dei negozi. Senza, il rimborso passa lo stesso, ma il debito non viene scritto.
- Dire «ok migrazioni» anche per la casella «nascosta» delle recensioni.

## Cosa non ho verificato
- Nessuna riparazione è stata provata sul sito vero: solo con le prove automatiche.
- Sul sito, ogni unione va online subito, senza aspettare le prove automatiche. Accendere quell'attesa è uno dei passi di Nicola.

## Cosa resta fuori
- A Nicola, non codice: identità legale, documento fiscale della consegna, passi di sicurezza del rilascio, chiave della posta di supporto, primo giro a mano dei lavori a orario.
- Le voci riservate, 24 in tutto, si guardano solo in una sessione privata.
- Le foto vecchie dei resi restano nel deposito pubblico. Spostarle vuol dire modificare dati veri, quindi va proposto a parte.
- Il costo di listino: la prima ondata circa 18 dollari, la seconda 28, la terza 21.
- La sessione intera è arrivata a 70 dollari di listino.

---

**Dettagli tecnici**
- Unita mycity#405: `cbe7964`. Chiusure in `chiusure-405/`.
- Unita mycity#411: `832c321`. La migrazione `999zl` non è applicata. Chiusure in `chiusure-411/`.
- Unita mycity#415: `1a535c1`. Chiusure in `chiusure-415/`.
- La posizione del negozio era già `gia_riparato_prima` dal ricontrollo del 2/12 22:59.
- Ondata 1: `esito-ondata-1.json`, run `wf_f88b0a14-a8e`.
- Ondata 2: `esito-ondata-2.json`, run `wf_7b780cf6-35c`.
- Ondata 3: `esito-ondata-3.json`, run `wf_5a66b57d-5c9`.
- Piano dei pacchetti: `piano-pacchetti.json`. Perimetro: `perimetro.json`.
- Ramo fermo dell'email: `fix/ondata-2-lib-stripe-webhook-ordini-ts` @ `6b693f4`.
- Ramo fermo degli allergeni: `fix/ondata-2-lib-products-prontoperlavendita-ts` @ `ff47e0f`.
- Ramo fermo delle recensioni: `fix/ondata-3-app-api-admin-segnalazioni-accogli-route` @ `10ea201`.
- Ramo fermo del voto: `fix/ondata-3-lib-agenzia-rapporto-ts` @ `0fd5f3a`.
- Recensioni: la migrazione è rinumerata `999zo` nel commit `2ff3aec`. Su main `999zm` e `999zn` sono già prese.
- Recensioni, dopo la migrazione: `npm run db:types`, poi `npm run verify` una volta, poi la copertura.
- Ondata 2: prima di unire i due rami, `npm run verify` completo con loro dentro.
- Voto: la frase scartata fa cadere la bozza in `lib/agenzia/sito-dell-ordine-ad.ts:283`.
- Voto, per riprendere: togliere la sola frase, e lasciare la categoria degli alberghi.
- Minore 3644: serve `assigned_at` su orders, cioè una migrazione.
- Su mycity `RILASCIO_DOPO_CI` non vale 1.
- mycity#418: ramo `ccr-6472e7d5-oketeb`, 10 cherry-pick puliti sopra main `7560b76`.
- In più `2ff3aec`, che rinumera la migrazione in 999zo.
- In più `1574621`, che aggiorna la prova del lotto.
- mycity#418 unita come `aa6954b`. Chiusure in `chiusure-418/`: 6 voci gravi.
- Memoria: ad-mycity#1174 unita (`3d0316a`).
