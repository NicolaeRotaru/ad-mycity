---
data: 2026-12-02 23:03
tipo: radiografia-marketplace (ricontrollo)
codice: NicolaeRotaru/mycity @ bcd636b (main del 2/12)
cartella: consegne/radiografia/2026-12-02-ricontrollo
richiesta: «Fai partire la radiografia completa» (Nicola, 2/12 14:26). Via alle 14:35. «Si al controllo» alle 22:09
---

# Il ricontrollo del 2/12 chiude 17 difetti del sito, e fra quelli aperti trova 29 voci da nascondere

**In due righe.** Tre sessioni hanno riletto sul codice 175 difetti aperti del registro: 17 su 175 non ci sono più. Nessun difetto nuovo, ma il costo è stato circa 75 $ contro i 43 $ attesi.

## In parole semplici

Il ricontrollo è il primo passo della radiografia completa che hai chiesto. Prima di cercare difetti nuovi, guarda se quelli già scritti nel registro sono ancora veri. Serviva adesso, perché dal 26/11 nel sito sono entrate circa 180 riparazioni.

Un programma ha guardato per primo 223 difetti aperti con un file preciso. Ne ha tenuti aperti 48, perché i loro file non sono cambiati. Gli altri 175 li hanno riletti tre sessioni.

Il risultato, voce per voce:
- **17 chiusi su 175**, cioè 3 gravi e 14 minori. Ogni chiusura grave l'ha riprovata il controllore finale, che non l'aveva trovata.
- **103 su 175 ancora veri.**
- **40 cambiati**, cioè ancora lì ma in un'altra forma.
- **15 su 175 non verificabili** da qui, perché serve il sito vero.

Un esempio di chiusura: il tasto «Bonifico fatto» del pannello dei bonifici oggi funziona. Un altro: la posizione del negozio non si può più salvare lontano da Piacenza.

Detto in altro modo: le voci aperte del sito passano da 304 a 287. I gravi scendono da 40 a 37, i minori da 260 a 246, i bloccanti restano 4.

## Cosa cambia per te

Il registro è aggiornato su 175 voci. La lista degli aperti si accorcia di 17 su 304, poco più di una su venti.

Due chiusure valgono sul sito vero solo a una condizione. Il bonifico vuole la migrazione 916 applicata al database di produzione. La guardia sulla posizione vuole la migrazione 999q, che è scritta come «la applica Nicola». Nel codice sono chiuse; in produzione lo sono solo se quelle due migrazioni ci sono.

Il costo è andato oltre il preventivo: circa 75 $ contro un massimo di 55 $. Vuol dire circa 4,40 $ per ogni difetto chiuso, contro 1,44 $ del 26/11. La sessione delle voci gravi è costata 22 $ contro 5 $ previsti.

## Cosa devi fare

Niente, per far andare avanti il lavoro. Quando vuoi:
- Mi dici, voce per voce, se nascondere nel registro i titoli di 29 voci che sono falle. Falla vuol dire che qualcuno potrebbe vedere, cambiare o pagare quello che non dovrebbe.
- Delle 29, dieci le hanno segnate le sessioni. Le altre 19 le ha trovate il controllore finale, e due sono di soldi («1 € in più», «2 € in più»). Io non le ho nascoste da sola: lo decidi tu.
- Guardi e unisci la richiesta di unione.
- Controlli che le migrazioni 916 e 999q siano applicate in produzione.

## Cosa non ho verificato

- Nessuna sessione aveva lo sforzo massimo (ultracode): era previsto sulle voci gravi, ma non si è acceso.
- I dettagli delle falle stanno solo nelle chat delle sessioni. Il controllore finale non li ha confrontati coi testi pubblici: il suo aiutante è stato fermato dai controlli di sicurezza.
- I 15 non verificabili comprendono 3 gravi. Dipendono da GitHub, dalla posta e dai pagamenti veri, che da qui non si toccano.
- Un difetto è stato scartato nel dubbio: dipende da un'impostazione del database vero. Se l'esito è contrario, torna grave.
- I 48 difetti tenuti aperti dal programma non li ha riletti nessuno.
- Il costo della regia seconda è una stima di 5 $, e quello del controllore finale (10,3 $) viene dai token.

---

## Dettagli tecnici

- Sessioni: S01 (22 gravi, 7 subagenti, 21,60 $ nel referto), S01b (120 minori, 19,98 $), S01c (33 minori, 7,77 $). `get_session` all'archiviazione dice 22,57 · 24,41 · 9,09, cioè 56,07 $ invece di 49,35.
- Regia 14,96 $ (AD 3,87 · regia prima 6,09 · regia seconda 5,00 stimati). Controllore finale 10,3 $, 3 agenti. Totale della riga: 74,61 $; con i costi di `get_session` circa 81 $.
- Preventivo 34,11 · 42,64 · 55,43 $. Chiusure attese circa 31, ottenute 17.
- Riga delle misure in `cervello/radiografia/misure.json`; `misura.json`, `controllo-finale.json` e `da-riservare.txt` nella cartella. Le 19 del CF sono in `controllo-finale.json`, campo `da_riservare`.
- `piano.json`: S01 corretto a `ultracode: false` (con `ultracode_previsto: true`) prima della misura, perché il prossimo preventivo «con ultracode» non parta da un numero misurato senza.
- Comandi verdi: `valida-referto` (3), `doppioni`, `grezzo`, `conti`, `copertura-dopo` (CF), `misura --scrivi`, `applica --scrivi`.
- Il grezzo ha 0 difetti: il digest non è stato lanciato e il grezzo non è stato copiato in `consegne/audit/`, come il 26/11. Il registro l'ha aggiornato `applica`.
- Bonifico e posizione: campo `sul_sito_vero` in `riverifica_2_12` del registro (migrazioni 916 e 999q).
- Il prepasso aveva tenuto aperte 48 voci; S01-001 scartato (controllo nella chat di S01).
