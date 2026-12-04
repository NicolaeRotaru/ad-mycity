## Le regole di questa campagna (valgono SOPRA il foglio qui sopra e la scheda, dove li contraddicono)

- **Niente ultracode, anche con i gravi.** Lavori con `effort` xhigh: non aspettare `is_ultracode_active`. Il preventivo è misurato senza ultracode.
- **Il tempo conta.** Nicola ha chiesto il minor tempo possibile. Manda il piano entro 10 minuti dall'apertura e lancia i lotti tutti insieme in primo piano.
- **Niente migrazioni nuove**, anche se la scheda ti dà una fascia. Se una voce chiede una migrazione, resta `parziale` con l'SQL esatto nella nota del referto: le migrazioni hanno un'onda a parte, alla fine, coi nomi `999zr` e seguenti (`999zp` e `999zq` le ha prese main del sito: AD, 2026-12-05 00:48).
- **La base** è main del sito @ `aa6954b43ffa1b7f02044f0c3b88fd163b3a1398` (mycity#418). Comanda il codice della base, non la scheda.
- **Il registro** è quello di main di ad-mycity: nessuna copia a parte.
- **Il limite di spesa** è scritto nell'ultima riga del messaggio. Leggi `usage.cost_usd` con `get_session` (senza id) prima di ogni lotto. Al 70% del limite non apri lotti nuovi: chiudi quello in corso e consegni.
- **Niente id di altre voci nei messaggi di commit** (`guardia-ramo` li ferma, e serve una firma di Nicola).
- **Mai** gli strumenti del database vero, della messa online o di Stripe, né tu né i tuoi subagenti: mettilo nel mandato di ogni subagente.
- **Al massimo 6 subagenti** se hai solo minori, 8 se hai gravi o bloccanti. Workflow vietato.
