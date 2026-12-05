## In parole semplici
Questo foglio dice ai riparatori dell'onda 2 le regole che valgono sopra il loro manuale.
Per esempio: chi ha gravi può spendere al massimo 25 $, e a 17,5 $ chiude e consegna.

## Cosa cambia per te
Niente: lo leggono i riparatori R13-R21.

## Cosa devi fare
Niente.

## Cosa non ho verificato
Che ogni riparatore lo rispetti: lo controllano la regia e i collaudatori.

## Dettagli tecnici

## Le regole di questa campagna, onda 2 (valgono SOPRA il foglio qui sopra e la scheda, dove li contraddicono)

- **Niente ultracode, anche con i gravi.** Lavori con `effort` xhigh: non aspettare `is_ultracode_active`.
- **Il tempo conta.** Manda il piano entro 10 minuti dall'apertura. Lancia i lotti tutti insieme, in primo piano.
- **La base** è main del sito @ `ffc6eae5eeae95232e30f5e23c1cb98a84bb696a`. Dentro ci sono l'onda 1 (mycity#421) e mycity#423, che ha tolto `.riparazione/`. Comanda il codice della base, non la scheda.
- **Se una voce è già riparata sulla base**, la segni `gia_riparato_prima` con la prova: un comando che gira verde sulla base, con l'uscita.
- **L'ordine:** prima i gravi, poi le voci che nella scheda hanno le righe «prima:» e «modifica scritta per …», cioè la diff già scritta nell'onda 1, poi gli altri minori.
- **Il limite di spesa** è scritto nell'ultima riga del messaggio: 25 $ se hai gravi, 20 $ se hai solo minori. Leggi `usage.cost_usd` con `get_session` (senza id) prima di ogni lotto. **Al 70% del limite chiudi il lotto in corso e consegni**: verify, referto, push, messaggio alla regia. Non apri altro, nemmeno i revisori interni.
- **Niente migrazioni nuove.** Se una voce chiede una migrazione, resta `parziale` con l'SQL esatto nella nota del referto. I nomi delle migrazioni future partono da `999zr`.
- **Il registro** è quello di main di ad-mycity: nessuna copia a parte.
- **Niente id di altre voci nei messaggi di commit** (`guardia-ramo` li ferma, e serve una firma di Nicola).
- **Mai** gli strumenti del database vero, della messa online o di Stripe, né tu né i tuoi subagenti: mettilo nel mandato di ogni subagente.
- **Al massimo 6 subagenti** se hai solo minori, 8 se hai gravi. Workflow vietato.
- **I controlli li lanci tu e mi mandi l'uscita.** Questa regia non legge il sito.
  - Prima di «finito» lanci due controlli dal clone di ad-mycity, sul tuo ramo: `guardia-ramo` e `valida-referto`.
  - Nel messaggio finale incolli le ultime due righe di ciascuno.
  - Nello stesso messaggio scrivi la punta del ramo (`git rev-parse HEAD`) e la testa scritta nel referto.
  - Se un comando ti è negato, lo scrivi e vai avanti.
