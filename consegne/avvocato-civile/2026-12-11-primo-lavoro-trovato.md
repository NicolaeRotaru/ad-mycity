---
data: 2026-12-11 17:22
chi: avvocato-civile
---

# Prima caccia dell'avvocato civilista: oggi non c'è niente da recuperare

## In parole semplici

Il mio mestiere è far rientrare i soldi che qualcuno deve a MyCity e chiudere le liti.
Oggi MyCity non ha nessun credito da recuperare e nessuna lite aperta.
Lo dicono tre numeri, presi dai file e non stimati.

- **Ordini pagati: 0.** È il numero più importante di MyCity e oggi vale zero (STATO.md, riga 1215).
- **Commissione del 10%: sospesa** da oggi, 11/12, verso le 00:10. È la «strada B» scelta da Nicola finché non apre la partita IVA. Fonte: `registro-fatti.json`, voce `pricing.commissione`.
- **Abbonamento da 100 euro al mese: «per ora non si incassa niente».** Stessa ragione. Fonte: `registro-fatti.json`, voce `pricing.abbonamento`.

Senza soldi incassati, nessuno può dovere niente a MyCity.
Quindi oggi le diffide sono 0, le cause sono 0 e non c'è nessuna prescrizione da sorvegliare.
Il mio obiettivo è «0 contenziosi aperti», e lo è già.

Detto in un altro modo: nel mio campo oggi non c'è un lavoro che fa crescere la cassa.
Ho trovato però un buco nelle regole scritte, che diventerà un problema vero il giorno della partita IVA.

## Il lavoro trovato

**Il buco: il sito crea già un debito del negozio verso MyCity, ma i Termini non dicono come si paga.**

Un esempio concreto. Un cliente ritira il pane al banco e paga 20 euro in contanti.
Il negoziante ha in mano tutti i 20 euro.
Il 10% di MyCity, cioè 2 euro, il negozio lo deve a MyCity.
Il sito toglie quei 2 euro dal bonifico del lunedì al negozio.
Se in una settimana il bonifico non basta, il resto «va nella fattura del mese».
Dentro quella fattura, da quando si incasserà, ci sarà anche l'abbonamento da 100 euro.

Dove lo dice il codice del sito (copia locale, sola lettura):

- `app/admin/payouts/page.tsx`, righe 24-25: «se non basta, il resto va nella fattura del mese».
- `app/seller/earnings/page.tsx`, righe 373-375: la stessa frase, mostrata al negoziante.
- `registro-fatti.json`, voce `ritiro.in-negozio`: «il resto va nella fattura del mese con l'abbonamento».

Cosa dicono i Termini del sito (`app/terms/page.tsx`):

- **Articolo 9, righe 336-340.** Parla solo di commissione «trattenuta» da MyCity. Non prevede il caso in cui è il negozio a dover pagare.
- **Articolo 14, righe 423-430.** MyCity può sospendere un account solo per tre motivi: violazione dei Termini, frode, ordine di un'autorità. Il mancato pagamento non c'è.
- **Articolo 17, righe 553-559.** Legge italiana, Foro di Piacenza con i professionisti. Questo va bene.

Mancano tre cose:

1. **La scadenza.** Il negozio non sa entro quando pagare la fattura del mese.
2. **La compensazione.** È il togliere il debito del negozio dal bonifico che MyCity gli deve. Il sito la fa già, ma serve l'accordo scritto del negozio. Lo aveva già notato la scheda di accoglienza del negozio faro (`consegne/accoglienza-negozi/2026-11-07-pane-quotidiano/02-obblighi.md`, riga 62: codice civile, articoli 1241 e 1252).
3. **Cosa succede se non paga.** Oggi l'unica strada sarebbe una diffida o una causa. Per una fattura da 100 euro una causa costa più di quanto rende.

Il contratto venditore che esiste (`consegne/legale/contratto-venditore-bozza.md`) è del 24/6. Era scritto per un altro negozio e la scheda di accoglienza lo dà già per superato.

**Il voto sulle cinque domande di CONTESTO_BUSINESS. Il lavoro non le passa tutte, e lo dico chiaro:**

- (1) Abitudine che cambia: **nessuna.** È prevenzione.
- (2) Negozio che incassa il primo mese: **nessuno.**
- (3) Paletti: **nessuno rotto.** I clienti restano del negozio, nessuna app nuova.
- (4) Fatica: **nessuna in più**, né per il negoziante né per il cliente.
- (5) Si vede in cassa in 2-4 settimane: **no.** La commissione è sospesa.

Per questo non lo propongo come lavoro da mettere in coda adesso.
È una clausola pronta nel cassetto, da usare il giorno in cui si riaprono i Termini per la partita IVA.

## Cosa ho già fatto

Ho scritto la clausola in bozza: un quarto d'ora di lavoro, verde.
**È una bozza: prima di usarla va validata da un avvocato abilitato.**
Le parti tra parentesi quadre sono mie proposte, non decisioni prese.

> **9-bis. Pagamento delle somme dovute a MyCity**
>
> (a) Le somme che il Venditore deve a MyCity sono indicate nella fattura del mese. Sono la commissione sui ritiri pagati al banco non coperta dal bonifico settimanale e il canone dell'abbonamento, se attivo. MyCity invia la fattura all'indirizzo email dell'account [entro il giorno 5 del mese successivo].
>
> (b) Il Venditore paga la fattura con bonifico entro [30] giorni dal ricevimento.
>
> (c) Il Venditore accetta che MyCity tolga le somme scadute e non pagate dai bonifici che gli spettano nelle settimane successive. Ogni compensazione è indicata nel dettaglio del bonifico.
>
> (d) In caso di ritardo si applicano gli interessi di mora previsti per le transazioni commerciali (D.Lgs. 231/2002).
>
> (e) Se la fattura resta non pagata [30] giorni dopo la scadenza, MyCity invia un sollecito scritto. Dopo altri [15] giorni senza pagamento, MyCity può sospendere la visibilità del negozio sul sito, spiegando il motivo per iscritto, fino al pagamento. Gli ordini già accettati restano validi e si completano.

Perché è fatta così:

- **La compensazione (punto c) fa quasi tutto il lavoro.** Ogni negozio che vende riceve un bonifico ogni lunedì. Togliere il debito da lì evita sollecito e diffida nella maggior parte dei casi. Senza la firma del negozio, la stessa cosa è contestabile.
- **La sospensione della vetrina (punto e) sostituisce la causa.** Per 100 euro un decreto ingiuntivo non conviene: costa avvocato, tempo e il rapporto col negozio. Sospendere la vetrina fino al pagamento costa zero.
- **Gli interessi (punto d) li dà già la legge.** Nelle fatture tra imprese partono da soli dopo 30 giorni, senza bisogno di una lettera. La legge prevede anche 40 euro fissi per le spese di recupero. Consiglio di non chiederli a un negozio faro: valgono meno del rapporto.

Il controllo che servirà il giorno in cui la commissione riparte. **È un'ipotesi:** non ho il database, e i nomi delle colonne vanno controllati nella migrazione 916.

```sql
-- IPOTESI: quanto ogni negozio deve a MyCity nella fattura del mese, per mese
SELECT store_id,
       date_trunc('month', created_at) AS mese,
       sum(commissione_in_fattura_cents) / 100.0 AS euro_in_fattura
FROM orders
WHERE commissione_in_fattura_cents > 0
GROUP BY 1, 2
ORDER BY 2 DESC, 3 DESC;
```

## Cosa serve da Nicola

**Niente, oggi.** Nessuna carta da approvare e nessuna azione accodata.

Una sola cosa da ricordare. Quando apri la partita IVA e riparte la commissione, i Termini vanno riaperti comunque.
In quel momento la clausola qui sopra va data a chi scrive i Termini (il senior legale-privacy o legale-contrattualista).
Poi va validata da un avvocato abilitato.
Le scelte tra parentesi quadre (5 del mese, 30 giorni, 15 giorni) sono tue.

Se la usi, cambia questo: una fattura non pagata si recupera dal bonifico del lunedì, senza lettere.
Se va bene, il passo dopo è una regola a tre gradini: sollecito, poi sospensione della vetrina, poi diffida solo sopra una soglia da decidere quando ci saranno crediti veri.

## Cosa non ho verificato

- **Le leggi le ho riconfermate solo in parte.** La ricerca web conferma tre cose sul D.Lgs. 231/2002: interessi automatici dal giorno dopo la scadenza, 30 giorni dal ricevimento della fattura come termine di base, 40 euro fissi per le spese (articolo 6). Non ho letto il testo ufficiale su Normattiva. Non ho verificato il tasso esatto degli interessi. Non ho verificato le regole europee per le piattaforme sulla sospensione (Reg. UE 2019/1150): quanto preavviso serve per sospendere un negozio. Questa è la cosa più importante da far controllare all'avvocato.
- **Il database non l'ho letto.** Che oggi non ci siano crediti lo deduco da 0 ordini pagati e dalla commissione sospesa, non da una lettura delle tabelle.
- **La fattura del mese oggi non esiste ancora.** Il sito la nomina, ma non ho trovato chi la emette né quando. Senza partita IVA, per ora non può esistere.
- **Non ho letto tutti i Termini.** Ho letto gli articoli 9, 14 e 17 a pezzi, più il sommario. Un altro articolo potrebbe coprire in parte il buco: secondo me è improbabile, perché la ricerca delle parole «interessi», «mora» e «ritardo» non trova niente.
- **Non ho guardato i contratti dei servizi SDG** (le pagine dei preventivi col link). Sono un altro possibile credito, anche loro fermi con la strada B.

Fonti web usate: [e-Justice, interessi legali in Italia](https://e-justice.europa.eu/topics/taking-legal-action/where-and-how/interest-rates/it_it) · [testo del D.Lgs. 231/2002 (copia non ufficiale)](https://www.bosettiegatti.eu/INFO/norme/statali/2002_0231.htm).
