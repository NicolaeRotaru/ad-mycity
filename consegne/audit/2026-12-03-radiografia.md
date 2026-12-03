---
data: 2026-12-03 22:50
tipo: radiografia-marketplace (tutto)
codice: NicolaeRotaru/mycity @ 81ae0ca, la base della sera del 2/12. Gravi riprovati anche sul main 7560b76
cartella: consegne/radiografia/2026-12-02-tutto
richiesta: «Fai partire la radiografia completa» (Nicola, 2/12 14:26). Via all'onda 1 alle 23:47 del 2/12; strada B alle 18:20 del 3/12
---

# La ricerca completa del 2/12 trova 61 difetti nuovi del sito: 53 gravi e nessun bloccante

**In due righe.** Diciotto sessioni, in quattro onde, hanno cercato i difetti del sito su dodici temi. Ne sono entrati nel registro 61: 53 gravi, 8 minori e nessuno che ferma il lancio. Il costo è stato di circa 800 $, contro i 600 attesi.

## In parole semplici

Questa è la seconda parte della radiografia completa. La prima, il ricontrollo del 2/12, guardava se i difetti già scritti erano ancora veri. Questa invece cercava difetti nuovi, sul sito com'era la sera del 2/12.

Il risultato:
- **62 difetti trovati, 61 tenuti.** Uno era lo stesso difetto visto da due sessioni.
- **53 gravi e 8 minori, nessun bloccante.** Ogni grave l'ha confermato un verificatore che non l'aveva trovato.
- **37 scartati** dai verificatori: non reggevano alla prova.
- **15 sono falle**, cioè buchi da cui qualcuno potrebbe vedere o cambiare quello che non dovrebbe. I loro dettagli restano solo nelle chat delle sessioni: nel registro c'è solo «Falla di sicurezza» col numero.

Dove stanno i gravi: 9 nelle parole del sito, 9 nei percorsi di acquisto e consegna, 6 nell'iscrizione e negli abbonamenti dei negozi. Poi 5 nella privacy, 5 nel database, 4 nei soldi e 4 negli accessi.

Qualche esempio, detto a voce:
- Chi ritira in negozio e paga in contanti legge sulla pagina dell'ordine «paghi al fattorino alla consegna».
- Il preventivo degli abbonamenti non dice mai che sul venduto resta il 10%.
- Un ritiro pagato al banco e poi rimborsato lascia i soldi al negozio. Nicola rimborsa il cliente, e nessuno riprende la parte del negozio.
- Se si archivia un negozio con ordini già pagati, il sito risponde «fatto» e quegli ordini non li prepara più nessuno.
- Il bollino DOP compare su un prodotto appena la sigla è scritta nel testo, anche se parla del vino da abbinare.

Il sito intanto è andato avanti di nove riparazioni. Il controllore finale ha riprovato lì i 14 gravi che toccano file cambiati. Uno è già riparato: il negoziante entrato gratis non legge più che l'abbonamento si paga in contanti. Un altro è riparato a metà. Gli altri 12 sono ancora veri.

## Cosa cambia per te

Il registro dei difetti aperti del sito cresce: da 310 a 374 voci. I gravi aperti passano da 32 a 86, quasi il triplo. I minori da 274 a 284, i bloccanti restano 4.

Nel registro sono entrate anche tre voci riaperte: difetti già chiusi che la radiografia ha ritrovato. E tre voci chiuse mentre la ricerca lavorava sono rimaste chiuse, con una nota.

Le due voci che hai scelto di nascondere ora nel registro sono solo «Falla di sicurezza R343» e «R344». La storia e i rami non sono stati toccati.

Il costo è andato oltre il preventivo: 799 $ contro 600 attesi, un terzo in più. Le sessioni sono costate 715 $, le regie 75 $ e il controllore finale 9 $.

## Cosa devi fare

Niente per far andare avanti il lavoro: il registro è scritto. Quando vuoi:
- Rispondi alle 30 domande che le sessioni hanno lasciato nei referti. Undici sono sul database, sei sulla privacy.
- Decidi se riscrivere anche fuori dal registro il testo delle due voci nascoste. Oggi resta nei file di questa ricerca e in una riga della bacheca delle sessioni.
- Sappi che il cambio del programma del registro è entrato nel main prima che il terzo collaudo finisse.
- Quattro voci si decidono solo guardando la produzione: la regola del ramo principale su GitHub, la chiave della posta, gli allergeni di 7 alimenti su 9, le email «pronto» e «consegnato».

## Cosa non ho verificato

- Il sito vero: tutto è stato provato su una copia, al commit della sera del 2/12.
- 271 file del sito, su 1.535, non li ha guardati nessuno. Di questi, 166 sono migrazioni del database.
- Due lotti di ricerca su 96 non sono stati fatti, tutti e due di S12. Uno l'hanno fermato i controlli di sicurezza del modello, l'altro il budget.
- Le chat di quattro sessioni dell'onda 1 e 2 non si raggiungono più. Il controllore finale ha controllato le loro falle solo nella forma.
- I 40 gravi con i file fermi sul main non li ha riprovati nessuno: una riparazione in un altro file non si vede.
- Il costo delle regie dell'onda 2 è una stima di 15,77 $: quelle sessioni non si leggono più.
- Il collaudo del cambio del programma non è finito: due collaudatori aspettano un permesso del terminale.

---

## Dettagli tecnici

- Profilo `tutto`, ultracode spento, base `81ae0ca93700328c5b55df471ea677f696b240ab`. Sessioni: S01 (ricontrollo, 13 voci) e 17 cercatrici, S02-S12c, in 4 onde più la strada B. 96 lotti di ricerca, 193 subagenti.
- Lotti non fatti: S12 L05 (fermato dai controlli di sicurezza del modello) e L08 (budget).
- Grezzo: 62 trovati, `--togli S10b-001` (= S10-007), 61 tenuti. S07-004 = S06b-003 per il CF, ma resta: `grezzo` non toglie a mano un difetto fuori dai simili.
- Riservate del grezzo: R328-R342 (7 gravi, 8 minori). Le due voci scelte da Nicola alle 20:42 sono ora R343 e R344, con `reso_riservato`: anche i rimandi a richieste di unione sono oscurati. Un `gia_noto` di un'altra voce che puntava a una delle due ora dice «(una voce riservata)».
- Sul main 7560b76 (`gravi-sul-main.txt`, `controllo-finale.json` campo `sul_main`): S10-003 già riparato con mycity#416; S10b-014 in parte con mycity#410; 12 ancora veri. Nel registro lo dice il campo `riverifica` di quei 14.
- `applica --scrivi`: 10 ricontrolli applicati, 3 note su voci chiuse nel frattempo da riparazioni del sito (una scritta nel registro da ad-mycity#1199), 3 regressioni riaperte, 0 chiusure.
- Il cambio di `applicaAlRegistro` (strada A, firmata alle 20:42): un ricontrollo su una voce in `STATI_CHIUSI` diventa la nota `riverifica_<g>_<m>` con `voce_gia_chiusa`. Prove: 65 su 65, 3 mutazioni in `cervello/mutanti.json`. Il collaudo lente A ha bocciato due volte la prova (mai il codice); il terzo giro regge: 30 mutazioni su 35 muoiono, e le vive non rompono la regola firmata. Buco dichiarato, da riparare a parte: il campo `riverifica_<g>_<m>` si sovrascrive se applica si rilancia con la stessa data. Lente B regge: montato, nessun altro programma cambia esito, e il registro scritto è quello simulato. Dopo la chiusura `applica` rilanciato sulla cartella è rosso («aggancia 0 voci» due volte): le due voci rese riservate hanno cambiato nome, e il registro è già scritto.
- Unita in main con ad-mycity#1197 alle 22:43, prima del verdetto del terzo collaudo.
- Misure: riga in `cervello/radiografia/misure.json` e `misura.json`. Totale 799,41 $ (sessioni 714,71 dai referti; regia 75,26: onda 1 4,67, onda 2 15,77 stimati, quarta 12,04, quinta 22,95, sesta 19,83 alle 22:44; CF 9,44). Preventivo atteso 599,7 $.
- Registro prima e dopo: aperte 310 → 374 (gravi 32 → 86, minori 274 → 284, bloccanti 4). Voci totali 3.683 → 3.744.
- Domande per Nicola: 30, nel campo `domande_per_nicola` dei referti (S05 11, S07 6, S12 3, S01 2, S10 2, S10b 2, S03 1, S06b 1, S09 1, S12b 1).
- Da passare a Nicola dal quaderno di regia: R319 ancora col testo vecchio nel ramo di S01; la pista di S11 sulla chiave della posta; la domanda di S09 sulla verifica d'identità (Onfido); lo strumento SendMessage dei subagenti senza guardia.
- Testo vecchio delle due voci rese riservate, in file vivi non storici: `MyCity-Vault/90-Memoria-AI/BACHECA-SESSIONI.md` (riga del 3/12 20:42) e, nella cartella della ricerca, `da-ricontrollare.txt`, `registro-compatto.txt`, `prepasso.*`, `lotti/`, `schede/`, `referti/S01.json`, `da-riservare.txt`. Non toccati: lo decide Nicola.
