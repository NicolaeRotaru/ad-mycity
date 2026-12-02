---
tipo: esempio «prima» (messaggi a Nicola che non ha capito)
data: 2026-12-02 23:40
nota: due messaggi dell'AD del 2/12 sera. Nicola, dopo il secondo: «ti stai spiegando in modo complesso, rendi più comprensibile quello che dici senza tralasciare i dettagli». si-capisce.mjs li aveva dati verdi entrambi (voto di difficoltà 2,5 il primo).
---

# Messaggio 1 (23:16, esito della rilettura)

**In due righe.** La rilettura ha chiuso 17 difetti del sito su 175 riletti, e il registro è aggiornato. Ti chiedo tre risposte corte: quali voci nascondere, i numeri per la ricerca nuova e se chiudo le sessioni finite.

## Il punto adesso

**Fatto.** La rilettura è finita e scritta nel registro. Delle 175 voci rilette, 17 non ci sono più: 3 gravi e 14 minori. Le voci aperte del sito scendono da 304 a 287: 4 bloccanti, 37 gravi e 246 minori. Il controllo finale ha riprovato le 3 chiusure gravi, e reggono. Per esempio, oggi funzionano il tasto «Bonifico fatto» e l'email «nuovo ordine» al negozio. La richiesta di unione #1172 è pronta per la tua revisione. Il costo finale è circa 81 $, contro un massimo previsto di 55 $.

**In corso.** Girano le prove automatiche sulla richiesta. Nessuna sessione lavora più.

**Tocca a te.** Tre scelte, tutte con una risposta corta.

- **Le 29 voci da nascondere o no nel registro.** Sono difetti già pubblici che toccano soldi o dati, elencati più sotto. Nasconderle toglie il testo dalla pagina di oggi, ma non dalla storia del deposito. La protezione vera è ripararle. Ti consiglio di nascondere le 9 che una persona può sfruttare apposta. Sono la 4, 6, 7, 8, 10, 22, 23, 27 e 29. Le altre 20 sono errori di conto o di regole che non si sfruttano da fuori. Rispondi «ok le 9», «tutte», «nessuna» oppure i numeri.
- **Le tre risposte per la ricerca dei difetti nuovi.** Il preventivo rifatto sul registro di oggi dice circa 729 $ attesi, fra 583 e 1.457 $. La prima onda di prova costa circa 92 $. Mi servono tre cose. La percentuale del limite settimanale che vedi nell'app. Il tetto di spesa: propongo 120 $ per la prima onda. E il sì alla soglia per passare alla seconda onda.
- **Chiudo le tre sessioni di regia e controllo?** Hanno finito, e si riaprono se servono.

**Quando vuoi.** Unire la richiesta #1172.

**Le due chiusure col database.** Il bonifico e la posizione del negozio valgono sul sito vero solo con due modifiche al database, la 916 e la 999q. La 916 è entrata il 27/11. La 999q non era fra le mancanti il 28/11, quindi dovrebbe esserci già.

## Cosa non ho verificato

Non ho guardato nel database vero se la 999q c'è: lo deduco dall'elenco delle mancanti del 28/11. Le prove automatiche della richiesta non hanno ancora finito. Nessuno ha confrontato i dettagli privati delle falle coi testi pubblici, perché i controlli di sicurezza del modello hanno fermato chi doveva farlo.

## Le 29 voci

Segnate dalle sessioni:
1. Il fattorino risulta in regola anche per i contanti incassati dopo il versamento.
2. Il negozio può chiudere un recesso senza rimborso, anche se la merce è tornata.
3. Un fattorino con patente o assicurazione scaduta continua a consegnare.
4. Il venditore può scrivere i prodotti dal browser, senza controlli né traccia.
5. Un rimborso arrivato dopo il bonifico del lunedì non si riprende mai al negozio.
6. Nome, telefono e indirizzo restano nel browser, e chi viene dopo li trova.
7. Punti fedeltà e premio invito restano al cliente anche dopo il rimborso.
8. La bozza dei dati non si cancella all'uscita dall'account.
9. Un fattorino con la pagina vecchia aperta può scrivere la posizione su un ordine annullato.
10. Un cliente può mandare un reclamo a un negozio qualunque.

Segnate dal controllo finale:
11. La «spedizione gratuita» sotto 30 € fa pagare 1 € di consegna.
12. Un annullo in un istante preciso rende al cliente 1 € in più.
13. Con credito più carta, al cliente tornano 2 € in più.
14. Col credito che copre quasi tutto, la differenza della consegna si perde.
15. Se il negozio conferma mentre parte il rimborso, MyCity perde 1 €.
16. Nei rimborsi parziali, negozio e fattorino ricevono più di quanto resta.
17. Nei resi parziali, la differenza la paga MyCity.
18. Il compenso del fattorino parte anche con un reclamo interno aperto.
19. La classifica degli inviti mostra più dati personali del necessario.
20. Se manca una posizione, il limite dei 10 km non scatta.
21. Due ordini veloci con un solo fattorino passano tutti e due.
22. Il venditore può cancellare dal browser un prodotto, senza traccia.
23. Chi ha il link può bloccare per un giorno il titolare vero.
24. Lo sconto di MyCity lo paga il negozio.
25. Sette alimenti su nove sono in vendita senza allergeni né ingredienti.
26. Se la banca rifiuta un rimborso, il negozio viene pagato due volte.
27. Una sponsorizzazione o un abbonamento rimborsati restano attivi.
28. La pagina dei resi accetta il ripensamento anche sul pane.
29. Una richiesta di informazioni della banca annulla un buono regalo, e non torna più.

---

**Dettagli tecnici**
- Richiesta https://github.com/NicolaeRotaru/ad-mycity/pull/1172, ramo `ccr-318f2b74-kzl42w` al commit `704f69a`. Il cancello del lotto è giallo per un buco dichiarato: il controllo dei tipi del Pannello non è misurato, e questo lavoro non lo tocca.
- Riga delle misure: 74,61 $ coi costi dei referti. Ogni chiusura è costata circa 4,40 $.
- Voci 1-10 da `da-riservare.txt`, voci 11-29 dal `da_riservare` di `controllo-finale.json` sul ramo `-cf`.
- Il sito è andato avanti al commit `81ae0ca`: il preventivo della ricerca è rifatto lì.

# Messaggio 2 (23:25, aggiunta sulla riservatezza)

La regista ha mandato un'aggiunta: il controllo finale le aveva scritto in ritardo, con tre note in più sulla riservatezza.

**Due le ha già sistemate.** Ha reso neutra la frase sul difetto scartato, che lasciava capire come chiudere la strada a chi lo sfrutta. Poi ha tolto dal referto per te le cifre delle due voci di conto sbagliato. Erano già nei titoli pubblici, ma così il referto non le collega alla parola «falla». La richiesta #1172 si è aggiornata da sola.

**La terza la decidi tu, insieme alle 29 voci.** In quattro punti del registro i testi della rilettura nominano una pagina, una tabella o una funzione vicina a una falla. Il controllo finale li segna «nel dubbio, da guardare». Ti propongo questo: se nascondi una voce, rendo neutro anche il testo vicino che la riguarda.

**Una cosa in più da sapere.** La vecchia frase sul difetto scartato resta nella storia del ramo pubblico, anche se adesso il testo è neutro. Cancellarla vuol dire riscrivere la storia del ramo, e lo decidi solo tu. Io non lo farei: è rimasta visibile poche ore, e riscrivere la storia di un ramo con una richiesta aperta crea più rischi di quanti ne toglie.

Le altre tre risposte del messaggio di prima restano in attesa: quali voci nascondere, i numeri per la ricerca nuova e se chiudo le sessioni finite. Se vuoi tenere la storia com'è, basta aggiungere «storia com'è».

Non ho letto i quattro testi da vicino, e nemmeno la regista. Dire se sono davvero dettagli di una falla è un giudizio, e i dettagli privati stanno solo nelle chat delle sessioni.
