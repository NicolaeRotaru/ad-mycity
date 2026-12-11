**In due righe.** Le campagne di riparazione possono scrivere migrazioni nuove: ogni sessione del sito riceve tre nomi che il sito accetta (999zza, 999zzb, 999zzc…), mai quelli di un'altra sessione.
Si unisce dopo la richiesta gemella del sito.

## In parole semplici

Quando la macchina ripara il sito in più sessioni parallele, il programma della regista divide il lavoro. A ogni sessione dà anche dei «posti» per le migrazioni, cioè i nomi dei file che cambiano il database. Così due sessioni non scrivono mai due file con lo stesso nome.

Fino a oggi quei posti erano numeri da 1000 in su: 1000-1009 alla prima sessione, 1010-1019 alla seconda. Il sito però li rifiuta. Mette i file in ordine alfabetico, e «1000» viene prima di «999». Risultato: nessuna campagna poteva scrivere una migrazione.

Adesso ogni sessione riceve tre nomi che il sito accetta, uno dopo l'altro (la regola del sito è: tre cifre, una fila di «z», una lettera): per esempio la prima 999zza, 999zzb e 999zzc, la seconda 999zzd, 999zze e 999zzf. Il programma lascia liberi i sei nomi subito dopo l'ultima migrazione esistente, per chi lavora sul sito a mano nel frattempo. Con l'ultima a 999zt, la campagna parte da 999zza.

## Cosa cambia per te

- Le campagne di riparazione possono scrivere migrazioni nuove, nei nomi della loro fascia (lo avevi firmato l'11/12 alle 10:40, «sì migrazioni»). Applicarle al database resta una tua decisione, come sempre.
- La scheda di ogni sessione elenca i suoi nomi, in ordine, e spiega come si chiama il file.
- La guardia ferma una sessione che usa il nome di un'altra, un nome che il sito rifiuta, o che modifica una migrazione già esistente. Esempio: se la prima sessione scrive «999zzd_…», che è della seconda, il suo ramo diventa rosso prima dell'unione, con il motivo scritto.
- Perché sei nomi liberi: chi lavora sul sito fuori dalla campagna sceglie «la lettera dopo l'ultima» (oggi 999zu). Senza quel margine, la prima sessione della campagna e quella persona prenderebbero lo stesso nome, e la seconda unione si romperebbe.
- I piani diversi non prendono più gli stessi nomi. Chi divide dopo parte sopra le fasce già date agli altri piani del sito negli ultimi 14 giorni. Vale ovunque stiano: dentro una campagna, un'onda per cartella come il 26/11, o un livello più in basso come il 21/11. L'avevano trovato i collaudi.
- La campagna in corso dei duecento (fasce 1000-1099) continua come prima: sul suo piano il programma nuovo dà la stessa copertura e le stesse schede. Una sola differenza voluta: se una sua sessione, vedendo che il sito rifiuta 1000, ripiega da sola su un nome con la lettera, la guardia la ferma. Quel nome si scontrerebbe con le fasce delle onde dopo.

## Cosa devi fare

Unire **prima** la richiesta del sito (NicolaeRotaru/mycity, «Il sito accetta le migrazioni dopo 999zz»), **poi** questa. Al contrario, una campagna partita nel mezzo darebbe alle sessioni nomi che il sito non accetta ancora.

Una scelta prima di unire, perché il collaudo si è fermato al terzo rosso. L'ultima correzione (i piani fratelli cercati a ogni profondità) l'ho provata io, con prove e mutazioni, ma nessun collaudatore nuovo l'ha ricontrollata. Le strade sono tre. Unire così. Restringere: tenere tutto il resto, e lasciare che i nomi doppi fra piani li fermi la CI del sito all'unione. Oppure un quarto collaudo, circa 5 $.

## Cosa non ho verificato

- Non ho fatto girare una campagna vera con questo programma: ho provato `dividi`, `schede`, `copertura-prima` e `guardia-ramo` su depositi finti, e `copertura-prima` e `schede` su una copia del piano vero dei duecento.
- La campagna in corso ha ancora le fasce a numeri, che il sito rifiuta: per le sessioni R01-R10 le migrazioni restano bloccate finché la regia non divide un'onda nuova con questo programma. Non ho toccato il suo piano.
- Il margine di sei nomi l'ho stimato a occhio: dal 28/11 a oggi ne sono stati scritti a mano circa venti (999za…999zt), quindi copre circa quattro giorni. Se la campagna dura di più, il doppione lo ferma la CI del sito all'unione, non la guardia prima.
- I piani fratelli si cercano solo nella copia della macchina dove si divide. Una campagna aperta da un'altra sessione su un altro ramo non si vede: lì il doppione lo ferma la CI del sito all'unione. Lo stesso per una campagna ferma da più di 14 giorni con i rami ancora aperti.
- Una prova della macchina che usa questo programma fallisce già prima del mio lavoro, identica sul codice vecchio: non l'ho guardata oltre.

---

## Dettagli tecnici

Difetto AR-1194 (grave, aperto). Base: il ramo `claude/gallant-babbage-b7k53y` dell'AD, perché una riga del manuale della riparazione che tocco nasce lì; unita quella, questa si unisce su main. File: `cervello/riparazione-sessioni.mjs`, `cervello/test/riparazione-sessioni.test.mjs`, `cervello/mutanti.json`, `cervello/riparazione/LEGGIMI-riparatore.md`, `.claude/skills/riparazione/SKILL.md`.

- **Nomi.** `RE_NOME_MIGRAZIONE` = la regola del sito (`^\d{3}(?:z*[a-z])?_…\.sql$`). `eMigrazione` ora riconosce ogni `.sql` direttamente in `migrations/` (il sito li applica tutti); `eMigrazioneNumerata` tiene la lettura a cifre per i piani vecchi. `primoNomeDopo(m)` dà il primo nome valido dopo `m` nell'ordine dei byte, anche se `m` è un nome storto.
- **dividi.** `ultimaMigrazione` = il nome più alto fra tutti i `.sql` alla base. Si salta `RISERVA_A_MANO` = 6 nomi, si parte anche dopo la fine delle fasce di nomi delle onde prima, e `fasceDiNomi` dà `FASCIA_NOMI` = 3 nomi per sessione. `FASCIA_MIGRAZIONI` (10 numeri) non c'è più.
- **schede.** Con una fascia di nomi la scheda elenca i nomi e un esempio di file; con una fascia a numeri il testo resta quello di prima.
- **guardia-ramo** (`giudicaPercorso`). Una migrazione già esistente non si modifica, anche con la lettera. Fascia di nomi: il file sta in `migrations/`, il nome passa la regola del sito (niente `__`, niente `_` in coda, niente `.SQL`) e sta fra i due estremi. Fascia a numeri: i nomi a cifre come prima, un nome con la lettera è rosso.
- **copertura-prima** (`controllaOnda`). Fasce di nomi: rovesciate, sotto l'ultima migrazione, sovrapposte; rosso anche per un'onda che mescola numeri e nomi e per una fascia storta. Fasce a numeri: come prima, col numero più alto letto solo dai nomi a cifre.
- **piani fratelli.** `pianiVicini` cerca ogni `piano.json` sotto `consegne/riparazioni/` a qualunque profondità (oggi 27 piani in 148 cartelle; i collegamenti non si seguono), oppure sotto la campagna con `REGIA.md`. `fasceDeiFratelli` tiene i piani del sito con un'onda divisa entro `FINESTRA_FRATELLI_GIORNI` = 14 (un piano senza data conta). `dividi` parte sopra le loro fasce e si ferma se un piano o una cartella non si legge; `copertura-prima` segnala la sovrapposizione, misurando i 14 giorni dalla data dell'onda.
- **fileCheDecidono.** Una migrazione vecchia con la lettera non decide più di chi è una voce (prima due voci che citavano 999zl si scontravano).
- **Prove.** 18 casi nuovi (101 verdi): la fila dei nomi confrontata con `sort` e `LC_ALL=C` su un elenco scritto a mano, i nomi storti, le fasce, dividi su due onde, schede, copertura, guardia su un ramo vero, piano vecchio. 35 mutazioni con `"difetto": "AR-1194"`, tutte rosse: `node cervello/non-vacuita.mjs --difetti AR-1194`.
- **Piano vero.** Su una copia di `consegne/riparazioni/2026-12-11-duecento/normali` (base 4234c20 del sito) `copertura-prima` e `schede` danno uscita e file identici col programma vecchio e col nuovo.
- **Già rossa prima:** `cervello/test/collaudi-guardati-insieme.test.mjs` fallisce come file anche sul commit di partenza.
- **Collaudo.** Due collaudatori nuovi, uno per lente, hanno bocciato il primo giro per due blocchi: il conto di «Migrazioni a mano» sul sito e i piani fratelli. Più quattro minori: la fascia che parte proprio dall'ultima, i nomi con `__` o `_` in coda, l'estensione `.SQL`, il ripiego su 999zza con la fascia a numeri. Tutti corretti, con una prova e una mutazione ciascuno. Il secondo giro ha confermato le correzioni e trovato le campagne con un'onda per cartella; il terzo i piani al terzo livello. Corretti tutti e due, ma l'ultima correzione non è stata ricollaudata: al terzo rosso il manuale del collaudo vuole la scelta di Nicola, e i quattro subagenti del tetto erano finiti.
- **Già rosso prima, non mio:** il cancello del lotto segnala anche `porte-gemelle` (un'esenzione scaduta il 10/12 su `round2-applica.mjs`), uguale sul commit di partenza.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_015BmpnWfxxs7TXaJoTM6AdX
