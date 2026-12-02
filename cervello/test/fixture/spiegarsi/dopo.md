---
tipo: esempio «dopo» (il messaggio che Nicola ha preso come modello)
data: 2026-12-02 23:40
nota: riscrittura degli stessi due messaggi di prima.md, su richiesta di Nicola. Dopo averlo letto ha scritto: «apri una nuova sessione, continuiamo in quella e modifica la regola che usi per spiegarmi». Stessi fatti e stessi numeri di prima.md: non manca niente, cambia solo come è detto.
---

Hai ragione. Riprendo tutto da capo, con parole semplici.

## Il punto adesso

**Fatto.** Ho finito di ricontrollare i difetti del sito che erano già nell'elenco.
- Ne ho ricontrollati 175. Ne ho tolti 17 dall'elenco, perché nel frattempo sono stati riparati: 3 gravi e 14 piccoli.
- Due esempi: il tasto «Bonifico fatto» adesso funziona, e anche l'email che avvisa il negozio di un nuovo ordine.
- Le 3 riparazioni gravi le ha provate una seconda volta una sessione diversa, e reggono.
- Nell'elenco restavano 304 difetti aperti, ora sono 287: 4 bloccano il lancio, 37 sono gravi, 246 sono piccoli.
- Ho speso circa 81 $. Ti avevo detto massimo 55 $. Ho sbagliato la stima perché ogni difetto grave ha chiesto una prova in più.
- Il lavoro è pronto da approvare su GitHub: è la richiesta #1172.

**In corso.** Niente. Stanno solo girando le prove automatiche sulla richiesta #1172.

**Tocca a te.** Quattro domande. Puoi rispondere con una parola ciascuna.

**1. Vuoi nascondere alcuni difetti dall'elenco pubblico?**
- L'elenco dei difetti è pubblico su GitHub: chiunque può leggerlo.
- 29 difetti riguardano soldi o dati delle persone. Uno che li legge potrebbe approfittarne.
- Per esempio il numero 23: chi ha il link di un negozio può bloccare il proprietario vero per un giorno.
- Nasconderli toglie la frase dalla pagina di oggi. Ma GitHub conserva tutte le versioni vecchie, quindi chi cerca bene la trova ancora. L'unica protezione vera è ripararli.
- Ti consiglio di nasconderne 9: quelli che una persona può usare apposta per guadagnarci o fare danni. Sono il 4, 6, 7, 8, 10, 22, 23, 27 e 29.
- Gli altri 20 sono errori di calcolo, per esempio 1 € di troppo restituito al cliente. Nessuno li può sfruttare da fuori.
- Rispondi «ok le 9», «tutte», «nessuna» oppure i numeri che vuoi.

**2. Vuoi pulire anche quattro frasi vicine?**
- In quattro punti dell'elenco, le note della rilettura nominano una pagina o una parte del database vicina a uno di questi difetti.
- Ti propongo questo: per ogni difetto che nascondi, riscrivo in modo neutro anche la frase vicina che lo riguarda.
- Rispondi «sì» oppure «no».

**3. Vuoi cancellare una frase dalla storia di GitHub?**
- Per qualche ora una frase spiegava come chiudere la strada a chi sfrutta un difetto. Adesso è già riscritta in modo neutro.
- Però GitHub conserva anche la versione vecchia.
- Per toglierla del tutto bisogna riscrivere la storia del lavoro, e può farlo solo chi ha il tuo permesso.
- Io non lo farei: è rimasta visibile poche ore, e riscrivere la storia di un lavoro ancora da approvare rischia di rompere qualcosa.
- Rispondi «lascia com'è» oppure «cancella».

**4. Chiudo le tre sessioni che hanno finito?**
- Sono la regista, la regista di riserva e la sessione che ha fatto la seconda prova. Hanno finito.
- Se servono di nuovo si riaprono.
- Rispondi «sì» oppure «no».

**Quando vuoi. La ricerca dei difetti nuovi.** Mi avevi detto di partire anche con questa. Per farlo mi servono tre numeri da te:
1. **Quanto hai già usato questa settimana.** Lo vedi nell'app, in percentuale. Mi serve perché la ricerca costa molto.
2. **Quanto posso spendere.** La ricerca intera costa circa 729 $, ma può andare da 583 a 1.457 $. Ti propongo di partire solo con un primo pezzo di prova da circa 92 $, con un limite di 120 $.
3. **Quando vado avanti.** Propongo questo: il secondo pezzo parte solo se il primo è costato al massimo il doppio del previsto e ha trovato almeno un difetto grave vero.

Una frase basta, per esempio: «sono al 30%, limite 120, ok la regola».

**Una cosa da sapere sul database.** Due riparazioni, il bonifico e la posizione del negozio, funzionano sul sito vero solo se il database ha due aggiornamenti, il 916 e il 999q. Il 916 c'è dal 27/11. Il 999q il 28/11 non era fra quelli mancanti, quindi dovrebbe esserci già.

## Cosa non ho verificato

- **Il 999q nel database vero.** Non ho guardato direttamente se c'è: lo deduco dall'elenco di quelli mancanti del 28/11.
- **Le prove automatiche** su GitHub non hanno ancora finito.
- **Le quattro frasi della domanda 2.** Nessuno le ha confrontate con le spiegazioni complete dei difetti. Quelle spiegazioni stanno solo nelle chat delle sessioni, e il sistema ha bloccato chi doveva leggerle. Quindi non so se le quattro frasi rivelano davvero qualcosa.

## I 29 difetti, numerati

Trovati durante la rilettura:
1. Il fattorino risulta in regola anche per i contanti incassati dopo il versamento.
2. Il negozio può chiudere un reso senza rimborsare, anche se la merce è tornata.
3. Un fattorino con patente o assicurazione scaduta continua a consegnare.
4. Il venditore può modificare i prodotti dal browser, senza controlli e senza lasciare traccia.
5. Un rimborso arrivato dopo il bonifico del lunedì non viene mai ripreso dal negozio.
6. Nome, telefono e indirizzo restano salvati nel browser, e chi usa lo stesso computer dopo li trova.
7. I punti fedeltà e il premio invito restano al cliente anche dopo il rimborso.
8. I dati scritti a metà non si cancellano quando si esce dall'account.
9. Un fattorino con la pagina vecchia aperta può segnare la posizione su un ordine annullato.
10. Un cliente può mandare un reclamo a un negozio qualunque, anche uno da cui non ha comprato.

Trovati dalla seconda prova:

11. La «spedizione gratuita» sotto i 30 € fa pagare comunque 1 € di consegna.
12. Se il cliente annulla in un momento preciso, gli torna 1 € in più.
13. Se il cliente paga metà con il credito e metà con la carta, gli tornano 2 € in più.
14. Se il credito copre quasi tutto l'ordine, la parte della consegna si perde.
15. Se il negozio conferma mentre parte il rimborso, MyCity perde 1 €.
16. Nei rimborsi parziali, negozio e fattorino ricevono più di quello che resta del pagamento.
17. Nei resi parziali, la differenza la paga MyCity invece del negozio.
18. Il fattorino viene pagato anche quando c'è un reclamo interno ancora aperto.
19. La classifica degli inviti mostra più dati personali del necessario.
20. Se manca la posizione del negozio o del cliente, il limite dei 10 km non funziona.
21. Due ordini veloci con un solo fattorino libero vengono accettati tutti e due.
22. Il venditore può cancellare un prodotto dal browser senza lasciare traccia.
23. Chi ha il link di un negozio può bloccare il proprietario vero per un giorno.
24. Lo sconto offerto da MyCity lo paga il negozio.
25. Sette alimenti su nove sono in vendita senza allergeni né ingredienti.
26. Se la banca rifiuta un rimborso, il negozio viene pagato due volte.
27. Una sponsorizzazione o un abbonamento rimborsati restano attivi.
28. La pagina dei resi accetta il ripensamento anche su prodotti freschi come il pane.
29. Se la banca chiede solo informazioni su un buono regalo, il buono si annulla e non torna più.

---

**Dettagli tecnici**
- Richiesta https://github.com/NicolaeRotaru/ad-mycity/pull/1172, ramo `ccr-318f2b74-kzl42w`, ultimo commit `98b653a`.
- Il controllo finale del lavoro è giallo per un solo motivo: il controllo dei tipi del Pannello non è stato misurato. Questo lavoro non tocca il Pannello.
- Costo per ogni difetto tolto: circa 4,40 $. Nella riga delle misure risultano 74,61 $, perché lì valgono i costi scritti nei referti.
- I difetti da 1 a 10 vengono da `da-riservare.txt`, quelli da 11 a 29 da `controllo-finale.json`, sul ramo `-cf`. Le quattro frasi della domanda 2 sono nel campo `riservatezza` dello stesso file, e nel registro sotto `riverifica_2_12`.
- Il preventivo della ricerca è rifatto sul sito di oggi, commit `81ae0ca`.
